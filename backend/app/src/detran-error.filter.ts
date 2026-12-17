import type {
  ArgumentsHost,
  ExceptionFilter,
  NestModule,
} from '@nestjs/common';
import { Catch, HttpException, Logger, Module } from '@nestjs/common';
import { ApplicationConfig, ModuleRef } from '@nestjs/core';
import { StynxError, StynxErrorFilter } from '@stynx-nyx/core';

import { DetranError, detranErrorBody } from '@detran/shared';

import { isPortalRoutePath } from './detran-runtime.js';

export const asDetranHttpException = (exception: DetranError): HttpException =>
  new HttpException(detranErrorBody(exception), exception.status);

@Catch(DetranError)
export class DetranErrorFilter implements ExceptionFilter<DetranError> {
  private readonly logger = new Logger(DetranErrorFilter.name);

  catch(exception: DetranError, host: ArgumentsHost): void {
    if (!(exception instanceof DetranError)) throw exception;
    // Same levels as StynxErrorFilter, which this filter takes over from.
    if (exception.status >= 500)
      this.logger.error(exception.message, exception.stack);
    else this.logger.warn(exception.message);
    const response = host.switchToHttp().getResponse<{
      status(code: number): { json(body: Record<string, unknown>): void };
    }>();
    response.status(exception.status).json(detranErrorBody(exception));
  }
}

/**
 * Source conflicts of the STYNX public tenancy on `@PublicTenantRoute()` routes,
 * answered on Portal paths with the DETRAN code: Host vs `X-Tenant-Id`
 * (OD-R22-37/49) and Host vs verified claim (OD-R22-47).
 */
const PORTAL_TENANT_CONFLICT_CODES: ReadonlySet<string> = new Set([
  'TENANCY:CONFLICT:host-header',
  'TENANCY:CONFLICT:host-claim',
]);

/**
 * Only translates the conflicts above on `/v1/portal/*`; every other
 * `StynxError` goes unchanged to the published `StynxErrorFilter`.
 */
@Catch(StynxError)
export class DetranPortalTenantConflictFilter implements ExceptionFilter<StynxError> {
  private readonly platform: StynxErrorFilter;

  constructor(
    moduleRef: ModuleRef,
    private readonly detran: DetranErrorFilter,
  ) {
    this.platform = new StynxErrorFilter(moduleRef);
  }

  catch(exception: StynxError, host: ArgumentsHost): void {
    const request = host
      .switchToHttp()
      .getRequest<{ originalUrl?: string; url?: string }>();
    if (
      PORTAL_TENANT_CONFLICT_CODES.has(exception.code) &&
      isPortalRoutePath(request.originalUrl ?? request.url ?? '')
    ) {
      this.detran.catch(
        new DetranError('PORTAL.SESSION_TENANT_MISMATCH', {
          status: 403,
          context: {},
          cause: exception,
        }),
        host,
      );
      return;
    }
    this.platform.catch(exception, host);
  }
}

/**
 * Nest tries the last registered global filter first, and several STYNX modules
 * each register the catch-all `StynxErrorFilter` as `APP_FILTER`, in an order the
 * imports of `AppModule` do not control. `configure` runs after every
 * `APP_FILTER` is registered and before the routes are built, so these filters
 * are always the last ones, `DetranErrorFilter` ahead of the conflict filter. Added
 * from a provider constructor they would be the first and never run.
 */
@Module({ providers: [DetranErrorFilter, DetranPortalTenantConflictFilter] })
export class DetranErrorFilterModule implements NestModule {
  constructor(
    private readonly applicationConfig: ApplicationConfig,
    private readonly filter: DetranErrorFilter,
    private readonly tenantConflictFilter: DetranPortalTenantConflictFilter,
  ) {}

  configure(): void {
    this.applicationConfig.addGlobalFilter(this.tenantConflictFilter);
    this.applicationConfig.addGlobalFilter(this.filter);
  }
}

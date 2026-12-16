import type {
  ArgumentsHost,
  ExceptionFilter,
  NestModule,
} from '@nestjs/common';
import { Catch, HttpException, Logger, Module } from '@nestjs/common';
import { ApplicationConfig } from '@nestjs/core';

import { DetranError } from '@detran/shared';

const body = (exception: DetranError) => ({
  code: exception.code,
  status: exception.status,
  message: exception.message,
  messageKey: exception.messageKey,
  ...(exception.requestId ? { requestId: exception.requestId } : {}),
  context: exception.context,
});

export const asDetranHttpException = (exception: DetranError): HttpException =>
  new HttpException(body(exception), exception.status);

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
    response.status(exception.status).json(body(exception));
  }
}

/**
 * Nest tries the last registered global filter first, and several STYNX modules
 * each register the catch-all `StynxErrorFilter` as `APP_FILTER`, in an order the
 * imports of `AppModule` do not control. `configure` runs after every
 * `APP_FILTER` is registered and before the routes are built, so this filter is
 * always the last one. Added from a provider constructor it was the first and
 * never ran.
 */
@Module({ providers: [DetranErrorFilter] })
export class DetranErrorFilterModule implements NestModule {
  constructor(
    private readonly applicationConfig: ApplicationConfig,
    private readonly filter: DetranErrorFilter,
  ) {}

  configure(): void {
    this.applicationConfig.addGlobalFilter(this.filter);
  }
}

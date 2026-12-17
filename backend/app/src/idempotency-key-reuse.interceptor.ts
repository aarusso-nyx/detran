// ADR-0069: reusing an `Idempotency-Key` with a different body answers 409 with the
// error code of the route's domain catalogue. `@stynx-nyx/idempotency` accepts one
// `fingerprintMismatchCode` per application, so the code is chosen here, by route.
import {
  ConflictException,
  Injectable,
  Module,
  type CallHandler,
  type ExecutionContext,
  type NestInterceptor,
} from '@nestjs/common';
import { ApplicationConfig } from '@nestjs/core';
import { catchError, throwError, type Observable } from 'rxjs';

import { DetranError } from '@detran/shared';

/** Message the STYNX kernel documents for a key reused with a different body. */
const KERNEL_MESSAGE = 'IDEMPOTENT_KEY_REUSE_DIFFERENT_BODY';

/**
 * Route prefix → catalogue code; the first match wins. Routes left out (PEC:
 * `/v1/ch`, `/v1/admin`, `/v1/audit`) have no error catalogue and keep the generic
 * 409 body of the kernel until OD-S4-001 is decided.
 */
const CATALOGUE_CODES: readonly (readonly [prefix: string, code: string])[] = [
  ['/v1/inf/rait', 'RAIT.IDEMPOTENCY_REPLAY'],
  ['/v1/inf/infraction', 'RAIT.IDEMPOTENCY_REPLAY'],
  ['/v1/inf/notification', 'RAIT.IDEMPOTENCY_REPLAY'],
  ['/v1/inf/collection', 'RAIT.IDEMPOTENCY_REPLAY'],
  ['/v1/ops/parameters', 'RAIT.IDEMPOTENCY_REPLAY'],
  ['/v1/inf', 'TEAT.IDEMPOTENCY_REPLAY'],
  ['/v1/ops', 'TEAT.IDEMPOTENCY_REPLAY'],
  ['/v1/est', 'BOAT.IDEMPOTENCY_REPLAY'],
  ['/v1/dashboard', 'DASH.IDEMPOTENCY_REPLAY'],
  ['/v1/portal', 'PORTAL.IDEMPOTENT_KEY_REUSE_DIFFERENT_BODY'],
];

export function idempotencyReuseCode(path: string): string | undefined {
  // Express matches routes case-insensitively.
  const route = path.toLowerCase();
  return CATALOGUE_CODES.find(
    ([prefix]) => route === prefix || route.startsWith(`${prefix}/`),
  )?.[1];
}

@Injectable()
export class IdempotencyKeyReuseInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<{
      path: string;
      headers: Record<string, string | string[] | undefined>;
    }>();
    return next.handle().pipe(
      catchError((error: unknown) => {
        const code =
          error instanceof ConflictException && error.message === KERNEL_MESSAGE
            ? idempotencyReuseCode(request.path)
            : undefined;
        if (!code) return throwError(() => error);
        return throwError(
          () =>
            new DetranError(code, {
              status: 409,
              context: { key: request.headers['idempotency-key'] },
              cause: error,
            }),
        );
      }),
    );
  }
}

@Injectable()
class IdempotencyKeyReuseInterceptorRegistrar {
  constructor(
    applicationConfig: ApplicationConfig,
    interceptor: IdempotencyKeyReuseInterceptor,
  ) {
    applicationConfig.addGlobalInterceptor(interceptor);
  }
}

@Module({
  providers: [
    IdempotencyKeyReuseInterceptor,
    IdempotencyKeyReuseInterceptorRegistrar,
  ],
})
export class IdempotencyKeyReuseInterceptorModule {}

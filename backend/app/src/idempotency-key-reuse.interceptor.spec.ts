import {
  ConflictException,
  type CallHandler,
  type ExecutionContext,
} from '@nestjs/common';
import { firstValueFrom, of, throwError } from 'rxjs';
import { describe, expect, it } from 'vitest';

import {
  IdempotencyKeyReuseInterceptor,
  idempotencyReuseCode,
} from './idempotency-key-reuse.interceptor.js';

const KERNEL_MESSAGE = 'IDEMPOTENT_KEY_REUSE_DIFFERENT_BODY';

function run(path: string, handler: CallHandler['handle']): Promise<unknown> {
  const context = {
    switchToHttp: () => ({
      getRequest: () => ({ path, headers: { 'idempotency-key': 'key-1' } }),
    }),
  } as unknown as ExecutionContext;
  return firstValueFrom(
    new IdempotencyKeyReuseInterceptor().intercept(context, {
      handle: handler,
    }),
  );
}

describe('IdempotencyKeyReuseInterceptor (ADR-0069)', () => {
  it.each([
    ['/v1/inf/ait/aits/1/finalize', 'TEAT.IDEMPOTENCY_REPLAY'],
    ['/V1/INF/AIT/aits/1/finalize', 'TEAT.IDEMPOTENCY_REPLAY'],
    ['/v1/ops/offline-sync/sync-batches', 'TEAT.IDEMPOTENCY_REPLAY'],
    ['/v1/ops/parameters/key', 'RAIT.IDEMPOTENCY_REPLAY'],
    ['/v1/inf/rait/schedules', 'RAIT.IDEMPOTENCY_REPLAY'],
    ['/v1/inf/infraction/infractions/1', 'RAIT.IDEMPOTENCY_REPLAY'],
    ['/v1/inf/notification/notices', 'RAIT.IDEMPOTENCY_REPLAY'],
    ['/v1/inf/collection/payments', 'RAIT.IDEMPOTENCY_REPLAY'],
    ['/v1/est/crash/records/1/close', 'BOAT.IDEMPOTENCY_REPLAY'],
    ['/v1/dashboard/alerts/1/ack', 'DASH.IDEMPOTENCY_REPLAY'],
    [
      '/v1/portal/identity/preferences',
      'PORTAL.IDEMPOTENT_KEY_REUSE_DIFFERENT_BODY',
    ],
  ])('answers %s with %s', async (path, code) => {
    await expect(
      run(path, () => throwError(() => new ConflictException(KERNEL_MESSAGE))),
    ).rejects.toMatchObject({ code, status: 409, context: { key: 'key-1' } });
  });

  it.each([
    '/v1/ch/admin/process-parameters/x',
    '/v1/admin/users/1',
    '/v1/opsx',
  ])('keeps the kernel error on %s, which has no catalogue', async (path) => {
    const error = new ConflictException(KERNEL_MESSAGE);
    expect(idempotencyReuseCode(path)).toBeUndefined();
    await expect(run(path, () => throwError(() => error))).rejects.toBe(error);
  });

  it('leaves other conflicts and successful responses untouched', async () => {
    const other = new ConflictException('ALREADY_CLOSED');
    await expect(
      run('/v1/inf/ait/aits', () => throwError(() => other)),
    ).rejects.toBe(other);
    await expect(run('/v1/inf/ait/aits', () => of('ok'))).resolves.toBe('ok');
  });
});

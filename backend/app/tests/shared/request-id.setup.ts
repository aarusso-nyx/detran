// STYNX 3.x (core SM-15, D-014) rejects every non-probe HTTP request without a
// client-minted UUIDv7 `X-Request-Id` with 400 `REQUEST_ID_INVALID`; the
// platform never synthesises one (ADR-0063). Real DETRAN web clients send it
// through the STYNX Angular `requestIdInterceptor`. This setup makes the HTTP
// test clients behave the same way: a request that does not set the header
// gets a fresh UUIDv7, and a test that sets one (valid or not) keeps it.
import http from 'node:http';
import { syncBuiltinESMExports } from 'node:module';
import { generateRequestId } from '@stynx-nyx/core';
import { Test } from 'supertest';

type HeaderAware = {
  get(field: string): string | undefined;
  set(field: string, value: string): unknown;
};
type Marked = { detranRequestId?: true };

// supertest: every request is sent through `end` (`then` calls it too).
const supertest = Test.prototype as unknown as HeaderAware & {
  end(...args: unknown[]): unknown;
};
const originalEnd = supertest.end;
if (!(originalEnd as Marked).detranRequestId) {
  const end = function (this: HeaderAware, ...args: unknown[]) {
    if (this.get('X-Request-Id') === undefined)
      this.set('X-Request-Id', generateRequestId());
    return originalEnd.apply(this, args);
  };
  (end as Marked).detranRequestId = true;
  supertest.end = end;
}

// node:http: the SSE tests read streams with `http.get` on the real server.
type RequestArgs = Parameters<typeof http.request>;
function withRequestId(args: RequestArgs): RequestArgs {
  const [first, second, ...rest] = args;
  const options = (
    typeof first === 'object' && !(first instanceof URL)
      ? first
      : typeof second === 'object'
        ? second
        : undefined
  ) as http.RequestOptions | undefined;
  if (!options) {
    return [
      first,
      { headers: { 'x-request-id': generateRequestId() } },
      ...(second === undefined ? [] : [second]),
      ...rest,
    ] as unknown as RequestArgs;
  }
  const headers = (options.headers ?? {}) as Record<string, unknown>;
  const present = Object.keys(headers).some(
    (name) => name.toLowerCase() === 'x-request-id',
  );
  if (!present)
    options.headers = {
      ...(headers as http.OutgoingHttpHeaders),
      'x-request-id': generateRequestId(),
    };
  return args;
}
const httpModule = http as unknown as Marked & {
  request: (...args: RequestArgs) => http.ClientRequest;
  get: (...args: RequestArgs) => http.ClientRequest;
};
if (!httpModule.detranRequestId) {
  const request = httpModule.request;
  httpModule.request = (...args: RequestArgs) =>
    request(...withRequestId(args));
  httpModule.get = (...args: RequestArgs) => {
    const outgoing = httpModule.request(...args);
    outgoing.end();
    return outgoing;
  };
  httpModule.detranRequestId = true;
  syncBuiltinESMExports();
}

import {
  ServiceUnavailableException,
  type ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PublicTenantRoute } from '@detran/shared';
import { StynxAuthGuard } from '@stynx-nyx/auth';
import { describe, expect, it } from 'vitest';

import { DetranStynxAuthContextGuard } from './app.module.js';

const TENANT = '00000000-0000-7000-8000-00000000a001';
const ACTOR = '00000000-0000-4000-8000-0000b0000005';

@PublicTenantRoute({ optionalAuth: true })
class ManifestationsController {
  submit(): void {}
}

const CLAIMS = {
  sub: ACTOR,
  sid: 'sessao-1',
  tenantId: TENANT,
  expiresAt: Math.floor(Date.now() / 1000) + 600,
  permissions: ['portal:manifestation:create'],
  roles: ['cidadao'],
  claims: {},
};

type Request = { headers: Record<string, string> } & Record<string, unknown>;

/** Guard DETRAN sobre o `StynxAuthGuard` publicado, com o validador do caso. */
function subject(validate: () => Promise<unknown>) {
  const reflector = new Reflector();
  const inner = new StynxAuthGuard(
    {
      get: () => {
        throw new Error('sem lista de revogação');
      },
    } as never,
    reflector,
    { validate } as never,
    undefined as never,
  );
  return new DetranStynxAuthContextGuard(reflector, inner, {} as never);
}

function execution(request: Request): ExecutionContext {
  return {
    getClass: () => ManifestationsController,
    getHandler: () => ManifestationsController.prototype.submit,
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
}

const bearer = (): Request => ({
  headers: { authorization: 'Bearer a.b.c' },
});

describe('OD-P30 — autenticação oportunista do perfil de produção', () => {
  it('dado token com todas as claims quando P3 então identifica o principal (controle positivo)', async () => {
    const request = bearer();
    const guard = subject(async () => CLAIMS);
    expect(await guard.canActivate(execution(request))).toBe(true);
    expect(request['principal']).toMatchObject({ id: ACTOR });
  });

  it.each(['permissions', 'roles', 'sid', 'tenantId'] as const)(
    'dado token de assinatura válida sem a claim %s quando P3 então segue anônima, sem identidade parcial',
    async (claim) => {
      const request: Request = { ...bearer(), principal: { id: 'anterior' } };
      const { [claim]: _omitted, ...claims } = CLAIMS;
      const guard = subject(async () => claims);
      expect(await guard.canActivate(execution(request))).toBe(true);
      expect(request['publicTenantRoute']).toBe(true);
      for (const key of ['principal', 'user', 'actor', 'stynxClaims'])
        expect(request[key]).toBeUndefined();
    },
  );

  it('dada falha de infraestrutura na verificação quando P3 então propaga, sem virar anônima', async () => {
    const guard = subject(async () => {
      throw new ServiceUnavailableException('jwks indisponivel');
    });
    await expect(guard.canActivate(execution(bearer()))).rejects.toThrow(
      ServiceUnavailableException,
    );
  });
});

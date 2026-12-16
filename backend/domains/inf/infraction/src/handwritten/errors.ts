// Erro de domínio do agregado da infração. `code` existe em
// docs/framework/arch/rait-error-catalog.md (§3.9 e §3.12), `status` segue a
// família da §2 e `context` carrega só ids, tokens canônicos e números (§1 regra
// 4; CODESTYLE §Backend). `DetranError` deriva o `messageKey` do código (§1 regra
// 3) e leva o erro ao `DetranErrorFilter`, que serializa o envelope da §1.
import { DetranError } from '@detran/shared';

export interface RaitErrorOptions {
  status: number;
  context?: Record<string, unknown>;
  /** Texto de fallback em pt-BR (catálogo §1 regra 3). */
  message?: string;
  cause?: unknown;
}

export class RaitError extends DetranError {
  constructor(code: string, options: RaitErrorOptions) {
    super(code, options);
    this.name = 'RaitError';
  }
}

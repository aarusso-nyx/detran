import { describe, expect, it } from 'vitest';

import {
  featureEnvName,
  loadSenatranConfig,
  senatranConnectionId,
} from './config.js';

describe('SENATRAN provider configuration', () => {
  it('defaults to the fully enabled mock provider except reserved RENAVAM', () => {
    const config = loadSenatranConfig({});
    expect(config.provider).toBe('mock');
    expect(config.baseUrl).toBe('http://localhost:3000');
    expect(config.features).toEqual({
      renainf: true,
      renaest: true,
      renach: true,
      sne: true,
      cdt: true,
      'wsdenatran-read': true,
      renavam: false,
    });
    expect(config.retry.maxAttempts).toBe(3);
  });

  it('rejects an unknown provider', () => {
    expect(() => loadSenatranConfig({ SENATRAN_PROVIDER: 'local' })).toThrow(
      'must be mock or real',
    );
  });

  it('fails closed when real credentials are absent', () => {
    expect(() => loadSenatranConfig({ SENATRAN_PROVIDER: 'real' })).toThrow(
      'SENATRAN_REAL_BASE_URL',
    );
  });

  it('derives explicit feature flag names per real surface', () => {
    expect(featureEnvName('wsdenatran-read')).toBe(
      'SENATRAN_REAL_ENABLE_WSDENATRAN_READ',
    );
    expect(featureEnvName('renaest')).toBe('SENATRAN_REAL_ENABLE_RENAEST');
  });

  it('identifies a connection by provider and endpoint, without credentials', () => {
    const real = senatranConnectionId({
      provider: 'real',
      baseUrl: 'https://user:secret@senatran.example/v2/',
    });
    expect(real).toBe('senatran-rest@1/real/https://senatran.example/v2');
    expect(
      senatranConnectionId({
        provider: 'real',
        baseUrl: 'https://senatran.example/v2',
      }),
    ).toBe(real);
    expect(
      senatranConnectionId({
        provider: 'mock',
        baseUrl: 'https://senatran.example/v2',
      }),
    ).not.toBe(real);
  });

  it('gives a different id when only the scheme changes, and ignores default ports', () => {
    const https = senatranConnectionId({
      provider: 'real',
      baseUrl: 'https://senatran.example/v2',
    });
    expect(
      senatranConnectionId({
        provider: 'real',
        baseUrl: 'http://senatran.example/v2',
      }),
    ).toBe('senatran-rest@1/real/http://senatran.example/v2');
    expect(
      senatranConnectionId({
        provider: 'real',
        baseUrl: 'http://senatran.example/v2',
      }),
    ).not.toBe(https);
    expect(
      senatranConnectionId({
        provider: 'real',
        baseUrl: 'HTTPS://Senatran.Example:443/v2',
      }),
    ).toBe(https);
    expect(
      senatranConnectionId({
        provider: 'real',
        baseUrl: 'http://senatran.example:80/v2',
      }),
    ).toBe('senatran-rest@1/real/http://senatran.example/v2');
    expect(
      senatranConnectionId({
        provider: 'real',
        baseUrl: 'https://senatran.example:8443/v2',
      }),
    ).toBe('senatran-rest@1/real/https://senatran.example:8443/v2');
  });
});

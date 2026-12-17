import '@angular/compiler';
import { ChangeDetectorRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  BrowserTestingModule,
  platformBrowserTesting,
} from '@angular/platform-browser/testing';
import { provideStynxI18nTesting } from '@stynx-nyx/angular-i18n/testing';
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';
import { StynxIntlDatePipe } from '../src/index.js';

beforeAll(() =>
  TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting()),
);
afterEach(() => TestBed.resetTestingModule());

/**
 * O `stynxIntlDate` até o STYNX 3.0 mostrava o dia anterior para `YYYY-MM-DD` a
 * oeste de UTC. Nenhum app do detran contorna isso; estes casos seguram a correção.
 */
const ZONES = [
  ['UTC', 0],
  ['America/Sao_Paulo', 180],
  ['America/Manaus', 240],
] as const;

describe('stynxIntlDate com data civil', () => {
  const previousZone = process.env.TZ;
  let pipe: StynxIntlDatePipe;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideStynxI18nTesting({ 'pt-BR': {} }),
        StynxIntlDatePipe,
        {
          provide: ChangeDetectorRef,
          useValue: { markForCheck: () => undefined },
        },
      ],
    });
    pipe = TestBed.inject(StynxIntlDatePipe);
  });

  afterAll(() => {
    if (previousZone === undefined) delete process.env.TZ;
    else process.env.TZ = previousZone;
  });

  it.each(ZONES)(
    'dado fuso %s quando formata data sem hora então o dia não muda',
    (zone, offsetMinutes) => {
      process.env.TZ = zone;
      // Sem isto o caso passaria em UTC sem provar nada.
      expect(new Date('2026-01-01T12:00:00Z').getTimezoneOffset()).toBe(
        offsetMinutes,
      );
      expect(pipe.transform('2026-01-01')).toBe('01/01/2026');
      expect(pipe.transform('2026-12-31')).toBe('31/12/2026');
      expect(pipe.transform('2028-02-29')).toBe('29/02/2028');
      expect(pipe.transform('2026-01-01', { dateStyle: 'medium' })).toBe(
        '1 de jan. de 2026',
      );
      expect(pipe.transform('2026-02-30')).toBe('');
    },
  );

  it('dado instante quando formata então usa o fuso do navegador', () => {
    process.env.TZ = 'America/Manaus';
    expect(pipe.transform('2026-01-01T02:00:00Z')).toBe('31/12/2025');
  });
});

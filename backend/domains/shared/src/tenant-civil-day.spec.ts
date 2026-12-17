import { describe, expect, it } from 'vitest';

import { civilDayIn, tenantTimeZone } from './tenant-civil-day.js';

describe('dia civil no fuso do tenant (ADR-0070)', () => {
  it.each([
    ['2026-12-29T03:59:59.000Z', 'America/Manaus', '2026-12-28'],
    ['2026-12-29T04:00:00.000Z', 'America/Manaus', '2026-12-29'],
    ['2026-12-28T23:59:59-04:00', 'America/Manaus', '2026-12-28'],
    ['2026-12-29T02:59:59.000Z', 'America/Sao_Paulo', '2026-12-28'],
  ])('dado %s em %s então o dia é %s', (instant, timeZone, day) => {
    expect(civilDayIn(instant, timeZone)).toBe(day);
    expect(civilDayIn(new Date(instant), timeZone)).toBe(day);
  });

  it('dado tenant sem fuso quando lido então falha em vez de supor UTC', async () => {
    const tx = { query: async () => ({ rows: [] }) };
    await expect(tenantTimeZone(tx, 'tenant-1')).rejects.toThrow(/fuso/u);
  });
});

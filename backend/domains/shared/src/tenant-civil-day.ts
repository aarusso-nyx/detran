interface TenantTimeZoneReader {
  query(
    sql: string,
    values?: readonly unknown[],
  ): Promise<{ rows: Record<string, unknown>[] }>;
}

/** Fuso IANA do tenant (`auth.tenants.timezone`, obrigatório no DDL). */
export async function tenantTimeZone(
  tx: unknown,
  tenantId: string,
): Promise<string> {
  const result = await (tx as TenantTimeZoneReader).query(
    'select timezone from auth.tenants where id = $1',
    [tenantId],
  );
  const timeZone = result.rows[0]?.timezone;
  if (typeof timeZone !== 'string' || !timeZone.trim())
    throw new Error('Tenant sem fuso horário (auth.tenants.timezone)');
  return timeZone;
}

/** Dia civil (`AAAA-MM-DD`) de um instante num fuso (ADR-0070). */
export function civilDayIn(instant: Date | string, timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date(instant));
  const part = (type: string) =>
    parts.find((item) => item.type === type)!.value;
  return `${part('year')}-${part('month')}-${part('day')}`;
}

import pg from 'pg';

const DATE_OID = 1082;
const DATE_ARRAY_OID = 1182;
const TEXT_ARRAY_OID = 1009;

/**
 * Delivers Postgres `date` as the `YYYY-MM-DD` text the contracts declare
 * (`format: date`, ADR-0070). By default `pg` builds a `Date` at the process's
 * local midnight, which serializes as an instant and lands on the previous day
 * for a reader west of UTC. `timestamptz` and `timestamp` keep the default.
 *
 * The parser table is process-wide, so it also covers the pools STYNX creates.
 */
export function installCivilDateParser(): void {
  pg.types.setTypeParser(DATE_OID, (value: string) => value);
  pg.types.setTypeParser(
    DATE_ARRAY_OID as never,
    pg.types.getTypeParser(TEXT_ARRAY_OID as never) as never,
  );
}

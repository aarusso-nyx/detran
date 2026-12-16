#!/usr/bin/env bash
# Provisions the disposable non-owner login that test and CI app/reader pools
# use under STYNX 3.x (ADR-0067 item 1).
#
# STYNX >= 1.5.7 (ADR-OUTBOX-0003 D1) refuses an app pool whose `current_user`
# is not the configured app role, or whose `session_user` behind `SET ROLE` is
# a superuser or BYPASSRLS role. Logging in as `postgres` with
# `options=-c role=role_app_backend` is therefore refused at startup. This
# script creates (idempotently) a LOGIN role that is a plain member of
# `role_app_backend` (DDL 01), so app/reader URLs become
#   postgresql://detran_app_login:detran_app_login@host:port/db?options=-c%20role%3Drole_app_backend
#
# Test fixture only: the credentials are as disposable as the CI service
# `postgres:postgres`. Non-local profiles already require distinct owner, app
# and reader principals (detranDataOptions).
set -euo pipefail

db_host=${DB_HOST:-localhost}
db_port=${DB_PORT:-5432}
db_user=${DB_USER:-postgres}
db_name=${DB_NAME:-detran}
login=${DETRAN_APP_LOGIN:-detran_app_login}
password=${DETRAN_APP_LOGIN_PASSWORD:-detran_app_login}
export PGPASSWORD=${DB_PASSWORD:-}

[[ "$login" =~ ^[a-z_][a-z0-9_]*$ ]] || { echo "invalid DETRAN_APP_LOGIN identifier" >&2; exit 2; }
[[ "$login" != "$db_user" ]] || { echo "DETRAN_APP_LOGIN must differ from the owner DB_USER" >&2; exit 2; }

psql -v ON_ERROR_STOP=1 -X -q \
  -h "$db_host" -p "$db_port" -U "$db_user" -d "$db_name" \
  -v login="$login" -v password="$password" <<'SQL'
SET client_min_messages = warning;
SELECT format(
  CASE WHEN EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname = :'login')
    THEN 'ALTER ROLE %I LOGIN NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE NOINHERIT PASSWORD %L'
    ELSE 'CREATE ROLE %I LOGIN NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE NOINHERIT PASSWORD %L'
  END,
  :'login', :'password') \gexec
SELECT format('GRANT role_app_backend TO %I', :'login') \gexec
SQL
echo "app login ${login} is a NOSUPERUSER NOBYPASSRLS member of role_app_backend"

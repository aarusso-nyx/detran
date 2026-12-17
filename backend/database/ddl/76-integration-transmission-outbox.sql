-- ADR-0073 — as três filas de transmissão nacional (RENACH e RENAEST) passam do
-- `integration.outbox` para o outbox do STYNX (DDL 19). Nada é apagado: a linha
-- antiga fica congelada, com a referência do evento que a sucedeu, e o evento
-- herda id, chave de idempotência, payload, created_at, tentativas e estado.
-- O cursor do pacote exige created_at em milissegundos; o valor com
-- microssegundos continua na linha antiga.
--
-- Conexão da entrega já iniciada (ADR-0064 §5): quem aplica declara qual
-- conexão SENATRAN estava em uso, por exemplo
--   PGOPTIONS='-c detran.legacy_senatran_connection=senatran-rest@1/real/https://host/path'
-- Sem a declaração, todo item já tentado fica preso em `legacy:unrecorded` e só
-- sai com `integration.reconcile_delivery_connection`.

ALTER TABLE integration.outbox ADD COLUMN IF NOT EXISTS migrated_event_id uuid;

CREATE UNIQUE INDEX IF NOT EXISTS ux_integration_outbox_migrated_event
  ON integration.outbox (tenant_id, migrated_event_id)
  WHERE migrated_event_id IS NOT NULL;

CREATE OR REPLACE FUNCTION integration.is_transmission_topic(p_topic text)
RETURNS boolean
LANGUAGE sql IMMUTABLE PARALLEL SAFE
AS $$
  SELECT p_topic IN (
    'ch.renach.exam-result',
    'SINISTRO_TRANSMISSAO_PENDENTE',
    'SINISTRO_RETIFICACAO_PENDENTE'
  )
$$;

-- Conexão fixada por item: o primeiro registro é gravado antes do primeiro
-- envio; só uma reconciliação registrada o substitui. Trilha append-only.
CREATE TABLE IF NOT EXISTS integration.delivery_connection (
  seq bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tenant_id uuid NOT NULL,
  event_id uuid NOT NULL,
  connection_id text NOT NULL CHECK (length(btrim(connection_id)) BETWEEN 1 AND 512),
  source text NOT NULL
    CHECK (source IN ('first-delivery', 'legacy-cutover', 'reconciliation')),
  actor_id uuid,
  reason text,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  CONSTRAINT fk_integration_delivery_connection_event
    FOREIGN KEY (tenant_id, event_id) REFERENCES outbox.events (tenant_id, id),
  CONSTRAINT ck_integration_delivery_connection_reconciliation
    CHECK (source <> 'reconciliation'
      OR (actor_id IS NOT NULL AND reason IS NOT NULL AND length(btrim(reason)) > 0))
);

CREATE UNIQUE INDEX IF NOT EXISTS ux_integration_delivery_connection_first
  ON integration.delivery_connection (tenant_id, event_id)
  WHERE source <> 'reconciliation';

CREATE INDEX IF NOT EXISTS ix_integration_delivery_connection_event
  ON integration.delivery_connection (tenant_id, event_id, seq DESC);

SELECT auth.create_rls_policy('integration', 'delivery_connection');

CREATE OR REPLACE FUNCTION integration.guard_delivery_connection()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog
AS $$
DECLARE
  table_owner oid;
  acting_role oid;
BEGIN
  IF TG_OP <> 'INSERT' THEN
    RAISE EXCEPTION 'integration.delivery_connection is append-only'
      USING ERRCODE = '42501';
  END IF;
  SELECT c.relowner INTO table_owner FROM pg_class c WHERE c.oid = TG_RELID;
  SELECT r.oid INTO acting_role FROM pg_roles r WHERE r.rolname = current_user;
  IF NEW.source <> 'first-delivery' AND acting_role IS DISTINCT FROM table_owner THEN
    RAISE EXCEPTION 'only the table owner records a % connection', NEW.source
      USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END
$$;

DROP TRIGGER IF EXISTS guard_delivery_connection ON integration.delivery_connection;
CREATE TRIGGER guard_delivery_connection
  BEFORE INSERT OR UPDATE OR DELETE ON integration.delivery_connection
  FOR EACH ROW EXECUTE FUNCTION integration.guard_delivery_connection();

-- Reconciliação explícita de um item cujo desfecho no provedor original já foi
-- apurado. Operação do dono do banco; a aplicação não tem EXECUTE.
CREATE OR REPLACE FUNCTION integration.reconcile_delivery_connection(
  p_tenant_id uuid, p_event_id uuid, p_connection_id text, p_actor_id uuid, p_reason text
) RETURNS bigint
LANGUAGE plpgsql
SET search_path = pg_catalog
AS $$
DECLARE
  previous_tenant text := current_setting('app.tenant_id', true);
  delivery_status text;
  recorded bigint;
BEGIN
  PERFORM set_config('app.tenant_id', p_tenant_id::text, true);
  SELECT d.status INTO delivery_status
    FROM outbox.event_delivery d
   WHERE d.tenant_id = p_tenant_id AND d.event_id = p_event_id
   FOR UPDATE;
  IF delivery_status IS NULL THEN
    RAISE EXCEPTION 'Transmission % was not found for tenant %', p_event_id, p_tenant_id
      USING ERRCODE = 'P0002';
  END IF;
  IF delivery_status NOT IN ('PENDING', 'ERROR') THEN
    RAISE EXCEPTION 'Transmission % is %; only PENDING or ERROR can be reconciled',
      p_event_id, delivery_status USING ERRCODE = '55000';
  END IF;
  INSERT INTO integration.delivery_connection
    (tenant_id, event_id, connection_id, source, actor_id, reason)
  VALUES (p_tenant_id, p_event_id, p_connection_id, 'reconciliation', p_actor_id, p_reason)
  RETURNING seq INTO recorded;
  PERFORM set_config('app.tenant_id', coalesce(previous_tenant, ''), true);
  RETURN recorded;
END
$$;

REVOKE ALL ON FUNCTION integration.reconcile_delivery_connection(uuid, uuid, text, uuid, text)
  FROM PUBLIC, role_app_backend;

-- Transferência. Idempotente: só linhas sem `migrated_event_id`. O bloqueio e o
-- gatilho abaixo entram na mesma transação do apply.sh, então nenhuma escrita
-- da versão anterior escapa entre a cópia e o congelamento.
LOCK TABLE integration.outbox, integration.delivery_attempt IN SHARE ROW EXCLUSIVE MODE;

DO $cutover$
DECLARE
  previous_role text := current_setting('app.role', true);
  previous_row_security text := current_setting('row_security');
  declared_connection text :=
    nullif(btrim(current_setting('detran.legacy_senatran_connection', true)), '');
  in_flight bigint;
  moved bigint;
  held bigint;
BEGIN
  -- Com FORCE RLS, um dono sem BYPASSRLS leria zero linhas em silêncio.
  -- `row_security = off` transforma esse caso em erro.
  PERFORM set_config('row_security', 'off', true);
  PERFORM set_config('app.role', 'owner', true);

  SELECT count(*) INTO in_flight
    FROM integration.outbox legacy
   WHERE integration.is_transmission_topic(legacy.topic)
     AND legacy.migrated_event_id IS NULL
     AND legacy.status = 'processing'
     AND legacy.dispatched_at > clock_timestamp() - interval '15 minutes';
  IF in_flight > 0 THEN
    RAISE EXCEPTION '% transmission(s) still in flight in the previous version', in_flight
      USING ERRCODE = '55000',
            HINT = 'Stop the previous instances and wait for the 15 minute lease before applying.';
  END IF;

  INSERT INTO outbox.events
    (id, tenant_id, entity, entity_id, idempotency_key, payload, metadata, created_at)
  SELECT legacy.id, legacy.tenant_id, legacy.topic, legacy.aggregate_id,
         legacy.idempotency_key, legacy.payload,
         jsonb_build_object('aggregateType', legacy.aggregate_type),
         date_trunc('milliseconds', legacy.created_at)
    FROM integration.outbox legacy
   WHERE integration.is_transmission_topic(legacy.topic)
     AND legacy.migrated_event_id IS NULL;

  -- `legacy_id` fica nulo: ele amarra a entrega ao cutover da tabela legada do
  -- próprio pacote, que o DETRAN nunca usou.
  INSERT INTO outbox.event_delivery
    (tenant_id, event_id, status, attempts, lease_until, next_attempt_at, last_error, updated_at)
  SELECT legacy.tenant_id, legacy.id,
         CASE legacy.status
           WHEN 'pending' THEN 'PENDING'
           WHEN 'error' THEN 'ERROR'
           WHEN 'acked' THEN 'ACKED'
           WHEN 'processing' THEN 'SENT'
         END,
         legacy.attempts,
         CASE WHEN legacy.status = 'processing'
           THEN coalesce(legacy.dispatched_at, legacy.updated_at) + interval '15 minutes' END,
         CASE WHEN legacy.status IN ('pending', 'error') THEN legacy.available_at END,
         legacy.last_error,
         legacy.updated_at
    FROM integration.outbox legacy
   WHERE integration.is_transmission_topic(legacy.topic)
     AND legacy.migrated_event_id IS NULL;

  INSERT INTO outbox.event_attempts
    (tenant_id, event_id, attempt_ordinal, provider, protocol, request_sha256,
     response_sha256, result, error, leased_at, completed_at, legacy_state)
  SELECT attempt.tenant_id, attempt.outbox_id, attempt.attempt_number, 'SENATRAN',
         attempt.provider_protocol, attempt.request_sha256, attempt.response_sha256,
         CASE attempt.status WHEN 'error' THEN 'ERROR' ELSE 'SENT' END,
         CASE WHEN attempt.status = 'error' THEN attempt.provider_message END,
         attempt.started_at, attempt.completed_at, to_jsonb(attempt)
    FROM integration.delivery_attempt attempt
    JOIN integration.outbox legacy
      ON legacy.tenant_id = attempt.tenant_id AND legacy.id = attempt.outbox_id
   WHERE integration.is_transmission_topic(legacy.topic)
     AND legacy.migrated_event_id IS NULL;

  -- Tentativa reclamada cujo desfecho a versão anterior não chegou a gravar.
  INSERT INTO outbox.event_attempts
    (tenant_id, event_id, attempt_ordinal, provider, result, leased_at, legacy_state)
  SELECT legacy.tenant_id, legacy.id, legacy.attempts, 'SENATRAN', 'CLAIMED',
         legacy.dispatched_at, jsonb_build_object('status', legacy.status, 'ledger', 'absent')
    FROM integration.outbox legacy
   WHERE integration.is_transmission_topic(legacy.topic)
     AND legacy.migrated_event_id IS NULL
     AND legacy.status = 'processing'
     AND legacy.attempts > 0
  ON CONFLICT (tenant_id, event_id, attempt_ordinal) DO NOTHING;

  INSERT INTO outbox.event_acks
    (tenant_id, event_id, status, raw_sha256, identity_verified, hmac_verified,
     verification_source, received_at)
  SELECT legacy.tenant_id, legacy.id, 'ACKED',
         (SELECT attempt.response_sha256
            FROM integration.delivery_attempt attempt
           WHERE attempt.tenant_id = legacy.tenant_id AND attempt.outbox_id = legacy.id
             AND attempt.status = 'acked'
           ORDER BY attempt.attempt_number DESC LIMIT 1),
         false, false, 'legacy-migration',
         coalesce(legacy.completed_at, legacy.updated_at)
    FROM integration.outbox legacy
   WHERE integration.is_transmission_topic(legacy.topic)
     AND legacy.migrated_event_id IS NULL
     AND legacy.status = 'acked';

  INSERT INTO integration.delivery_connection
    (tenant_id, event_id, connection_id, source, reason)
  SELECT legacy.tenant_id, legacy.id,
         coalesce(declared_connection, 'legacy:unrecorded'), 'legacy-cutover',
         CASE WHEN declared_connection IS NULL
           THEN 'connection of the previous attempts was not declared at cutover'
           ELSE 'connection declared by the operator at cutover' END
    FROM integration.outbox legacy
   WHERE integration.is_transmission_topic(legacy.topic)
     AND legacy.migrated_event_id IS NULL
     AND legacy.attempts > 0
     AND legacy.status <> 'acked';
  GET DIAGNOSTICS held = ROW_COUNT;

  -- Eventos novos nunca podem ordenar antes dos transferidos.
  INSERT INTO outbox.tenant_clock (tenant_id, last_ms)
  SELECT legacy.tenant_id,
         greatest(0, ceil(extract(epoch FROM max(legacy.created_at)) * 1000)::bigint)
    FROM integration.outbox legacy
   WHERE integration.is_transmission_topic(legacy.topic)
     AND legacy.migrated_event_id IS NULL
   GROUP BY legacy.tenant_id
  ON CONFLICT (tenant_id) DO UPDATE
    SET last_ms = greatest(outbox.tenant_clock.last_ms, excluded.last_ms);

  UPDATE integration.outbox legacy
     SET migrated_event_id = legacy.id
   WHERE integration.is_transmission_topic(legacy.topic)
     AND legacy.migrated_event_id IS NULL;
  GET DIAGNOSTICS moved = ROW_COUNT;

  IF EXISTS (
    SELECT FROM integration.outbox legacy
      LEFT JOIN outbox.event_delivery delivery
        ON delivery.tenant_id = legacy.tenant_id
       AND delivery.event_id = legacy.migrated_event_id
     WHERE integration.is_transmission_topic(legacy.topic)
       AND delivery.event_id IS NULL
  ) THEN
    RAISE EXCEPTION 'Transmission cutover left a row without its event';
  END IF;

  IF moved > 0 THEN
    RAISE NOTICE 'transmission cutover: % moved, % already attempted (connection %)',
      moved, held, coalesce(declared_connection, 'legacy:unrecorded, held');
  END IF;

  PERFORM set_config('app.role', coalesce(previous_role, ''), true);
  PERFORM set_config('row_security', previous_row_security, true);
END
$cutover$;

-- A versão anterior da aplicação falha fechada em vez de transmitir duas vezes:
-- não enfileira estes tópicos no legado nem reclama uma linha transferida.
CREATE OR REPLACE FUNCTION integration.guard_transmission_outbox()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF integration.is_transmission_topic(NEW.topic) THEN
      RAISE EXCEPTION 'Topic % is delivered by the STYNX outbox (ADR-0073)', NEW.topic
        USING ERRCODE = '55000';
    END IF;
    RETURN NEW;
  END IF;
  IF OLD.migrated_event_id IS NOT NULL THEN
    RAISE EXCEPTION 'integration.outbox row % is frozen history (ADR-0073)', OLD.id
      USING ERRCODE = '55000';
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END
$$;

DROP TRIGGER IF EXISTS guard_transmission_outbox ON integration.outbox;
CREATE TRIGGER guard_transmission_outbox
  BEFORE INSERT OR UPDATE OR DELETE ON integration.outbox
  FOR EACH ROW EXECUTE FUNCTION integration.guard_transmission_outbox();

CREATE OR REPLACE FUNCTION integration.guard_transmission_attempt()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog
AS $$
DECLARE
  target uuid := CASE WHEN TG_OP = 'INSERT' THEN NEW.outbox_id ELSE OLD.outbox_id END;
BEGIN
  IF EXISTS (
    SELECT FROM integration.outbox legacy
     WHERE legacy.id = target AND legacy.migrated_event_id IS NOT NULL
  ) THEN
    RAISE EXCEPTION 'Attempts of transmission % are frozen history (ADR-0073)', target
      USING ERRCODE = '55000';
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END
$$;

DROP TRIGGER IF EXISTS guard_transmission_attempt ON integration.delivery_attempt;
CREATE TRIGGER guard_transmission_attempt
  BEFORE INSERT OR UPDATE OR DELETE ON integration.delivery_attempt
  FOR EACH ROW EXECUTE FUNCTION integration.guard_transmission_attempt();

-- Leitura única das duas trilhas no vocabulário que as telas já usam. A linha
-- transferida aparece só pelo evento que a sucedeu.
CREATE OR REPLACE VIEW integration.outbox_item
WITH (security_invoker = true) AS
  SELECT legacy.id, legacy.tenant_id, legacy.topic, legacy.aggregate_type,
         legacy.aggregate_id, legacy.idempotency_key, legacy.status, legacy.attempts,
         legacy.last_error, legacy.available_at, legacy.dispatched_at,
         legacy.completed_at, legacy.created_at
    FROM integration.outbox legacy
   WHERE legacy.migrated_event_id IS NULL
  UNION ALL
  SELECT event.id, event.tenant_id, event.entity, event.metadata ->> 'aggregateType',
         event.entity_id, event.idempotency_key,
         CASE delivery.status
           WHEN 'PENDING' THEN 'pending'
           WHEN 'SENT' THEN 'processing'
           WHEN 'SENT_UNRESOLVED' THEN 'processing'
           WHEN 'ACKED' THEN 'acked'
           WHEN 'ERROR' THEN 'error'
           WHEN 'RETIRED' THEN 'retired'
         END,
         delivery.attempts, delivery.last_error,
         coalesce(delivery.next_attempt_at,
                  CASE WHEN delivery.status = 'PENDING' THEN event.created_at
                       ELSE delivery.updated_at END),
         (SELECT max(attempt.leased_at) FROM outbox.event_attempts attempt
           WHERE attempt.tenant_id = event.tenant_id AND attempt.event_id = event.id),
         CASE WHEN delivery.status = 'ACKED' THEN
           (SELECT min(ack.received_at) FROM outbox.event_acks ack
             WHERE ack.tenant_id = event.tenant_id AND ack.event_id = event.id
               AND ack.status = 'ACKED')
         END,
         event.created_at
    FROM outbox.events event
    JOIN outbox.event_delivery delivery
      ON delivery.tenant_id = event.tenant_id AND delivery.event_id = event.id;

GRANT SELECT ON integration.outbox_item TO role_app_backend;

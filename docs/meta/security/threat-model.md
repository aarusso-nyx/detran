# DETRAN threat model

Architect assessment for C5, baseline `92be0db44f9cc111ec9369f2fb81c5f6bd1efa1c`.
The structured source is [threat-model.json](threat-model.json).
This engineering assessment describes threats and existing controls; it is not a production security certification.

## Assets, actors and flows

Tenant-scoped personal and health records, administrative decisions, authentication material,
transaction state and audit/evidence integrity are the protected assets. Browsers, anonymous
clients, citizens, staff, webhook senders, external national providers and contributors cross
different trust boundaries. An authenticated actor can still attempt access outside their
tenant, agency, identity, purpose or assigned case.

The request flow is apps/client → authenticated NestJS composition root → contextual policy →
tenant transaction → domain schema. Callback traffic has a separate raw-body signature boundary.
National integration follows domain → SENATRAN adapter → mock/real provider. Build artifacts and
proof claims cross a separate contributor → CI → protected verifier trust boundary.

## Threats and existing controls

| Boundary    | Threat / negative example                                                    | Existing control and reproducible evidence source                                                                                                                                                         | Remaining limitation                                                                   |
| ----------- | ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| TB-HTTP     | Missing principal, forbidden mutation, different tenant/agency/purpose       | [policy guard](../../../backend/domains/shared/src/policy.guard.ts), [policy matrix](../../../backend/domains/shared/src/policy.ts), their adjacent specs and `verify:decorators` / `verify:role-catalog` | Metadata and role census are structural; they do not prove every contextual decision.  |
| TB-DATA     | Cross-tenant read/write, owner-role bypass, partial transaction              | [ADR-0002](../adr/ADR-0002-unified-backend-modular-monolith.md), `INV-DATA-001`, BOAT contract and portal/INF RLS integration suites                                                                      | Named tests have bounded coverage; production DB grants are unobserved.                |
| TB-CALLBACK | Changed body/signature, expired timestamp, invalid tenant or absent secret   | [RenachWebhookGuard](../../../backend/app/src/renach-webhook.guard.ts) and its unit suite; raw body enabled in `backend/app/src/main.ts`                                                                  | Time-window checks alone do not establish persistent deduplication or secret rotation. |
| TB-SENATRAN | Direct bypass, duplicate retry, provider contract drift                      | [ADR-0003](../adr/ADR-0003-senatran-adapter-sole-boundary.md), adapter errors/idempotency/HTTP suites and boundary checker                                                                                | Mock evidence cannot qualify real payloads or operational resilience.                  |
| TB-PROOFS   | Stale claim, forged evidence, untrusted verifier, unrelated run cancellation | Required CI, governed proof verification, protected-tag exact-tree verification and pinned verifier controls                                                                                              | A local model is not remote CI success or production key-custody evidence.             |

## Personal data and unresolved decisions

The system stores personal data; no absence declaration or dummy SQL registry is justified.
[LGPD RAIT](lgpd-rait.md) explicitly retains draft legal findings, DT-052 validation and DT-060
institutional uncertainty. C4 records classification and source gaps; this model does not
ratify a draft, prescribe a legal basis, assign retention, grant access or authorize a product
mitigation. Detailed public-route review and contextual controls belong to the C3 representation.

PII in error/audit/log payloads, nominal export, free-text submissions, callback replay and
privileged infrastructure access remain review surfaces. A mitigation is only verified when
its actual scoped test or operational evidence passes on the candidate. Listed paths are test
references, not fresh execution results; candidate-bound results belong to the active round.

## STYNX 3.1.0 review (2026-12-16)

Source review of `backend/app/src/app.module.ts` and `detran-runtime.ts` for
[ADR-0067](../adr/ADR-0067-stynx-3x-adoption.md), against TB-HTTP and TB-CALLBACK:

- **Unchanged:** `ProvisioningPolicyGuard` still requires a principal, tenant membership and
  the command's roles or `agent_id`/`device_id` claims, and delegates every other path to
  `DetranPolicyErrorGuard`. `seedPortalPublicRequest` and the opportunistic-auth cleanup on
  `POST /v1/portal/manifestations` are also unchanged.
- **Narrowed:** the former tenancy patch also seeded a missing request context for
  authenticated requests. Only the portal public bypass remains
  (`bypassTenancyForPortalPublicRequests`). It triggers on `request.portalPublic`, which only
  the server sets, for `/v1/portal/*`. Every other request goes to the published STYNX
  interceptor, which validates membership.
- **New public surface:** `/healthz` and `/readyz` are public in STYNX 3.1.0 as well as in the
  DETRAN guards. Outside `local-sandbox` and `test`, a failing `/readyz` returns only
  `{ status: 'error' }`.
- **New exception:** the server mints `X-Request-Id` when it is absent on the RENACH and
  toxicology callbacks and on `GET /v1/ops/stream`. `RenachWebhookGuard` and the normal
  authentication of the stream still apply; a malformed id is still rejected.

### Portal public tenancy (WP-S9, 2026-12-16)

The last local tenancy bypass is gone (ADR-0067, WP-S9 amendment). Against TB-HTTP:

- **Tenant selection:** only the Host selects the tenant of a public Portal route. A caller can
  no longer choose it with `X-Tenant-Id`; a different header or verified claim answers 403.
- **Identity:** the STYNX guard clears any identity on the request before it authenticates. Only
  a verified principal with active membership in the Host tenant reaches the handler.
- **Rate limit:** a forged, unverified JWT cannot move the count of a public route to another
  tenant; it is always counted in the Host tenant. The window key is rebuilt from the Host
  tenant too, so changing the forged `tenant_id` on each request does not open a new window.
- **Trusted input:** the Host header. The proxy must pass only the hostnames it serves.

## National transmission outbox review (2026-12-16)

Source review of the RENACH and RENAEST transmissions for
[ADR-0073](../adr/ADR-0073-national-transmissions-on-stynx-outbox.md), against TB-DATA,
TB-CALLBACK and TB-SENATRAN:

- **Duplicate delivery to another provider:** the connection is committed to
  `integration.delivery_connection` before the first request, and a retry that resolves to
  another connection stops before the adapter. The application role can only record a first
  delivery; reconciliation is an owner-only function that needs an actor and a reason.
- **Tenant isolation:** the package tables and `delivery_connection` force RLS, and
  `integration.outbox_item` runs with the caller's rights. The owner connection is used only by
  the package's storage check at bootstrap, never on the request path.
- **Personal data:** an attempt records the protocol, connection, provider code and SHA-256 of
  the request. Request and response bytes are not kept. Provider error messages are stored, as
  before, and stay a review surface. The RENACH callback body (key, status, protocol, message)
  is now kept in `outbox.event_acks`; only its hash was kept before.
- **False evidence:** a synchronous answer is recorded with `hmac_verified = false`. Only the
  callback route, behind `RenachWebhookGuard`, records an HMAC-verified acknowledgement.
- **Remaining limitation:** when the provider accepts a request and its answer is lost, the
  retry carries the same idempotency key on the same connection. Deduplication is then the
  provider's, which mock evidence cannot prove.

## Measurement compatibility

DEVAI 2.6.3 recognizes the structured `boundaries` record. The source-bound
`INV-RBAC-001` and `INV-API-001` declarations were approved by
[ADR-0056](../adr/ADR-0056-source-bound-security-invariants.md). They preserve the
existing AUTH invariant and approved helper behavior. Their presence is distinct
from executable native standing: [ADR-0057](../adr/ADR-0057-partial-security-governance-delivery.md)
defers all nine additional native bindings together.

The scoped revalidation of main `1115f58960679291744e93a3fb59feb35d849cbb`
recognizes two security signals (threat model and RBAC) and both robustness signals
(error-semantics invariant and contract). The security result remains REVIEW:
the sensor still requires a native SQL PII registry. Supplemental sourced PII
metadata does not satisfy that predicate. No SQL registry, legal basis, retention
period or absence-of-personal-data declaration is invented. See the
[continuation register](https://github.com/aarusso-nyx/detran/blob/71d24465e539fe2755692c18c527793445b7cbba/docs/meta/security/c5-c8-continuation.md) for raw evidence and limits.

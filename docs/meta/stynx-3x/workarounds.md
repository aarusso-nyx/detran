# STYNX 3.x — inventário de contornos e pontos de adoção (WP-S2)

**Papel:** Auditor (leitura). **Orquestra:** [`stynx-3x`](../agents/orchestra/stynx-3x.md), WP-S2.
**Base lida:** `main` em `82cef744` mais o PR #246 (`claude/project-thread-f7c3vd`, STYNX 3.1.0);
STYNX `stynx-nyx/stynx` em `9bbc942a` (3.2.0). Data: 2026-12-16.

Cada linha diz o que o STYNX 3.x corrigiu ou passou a oferecer, o que o detran faz hoje (com o
arquivo) e o WP que fecha o item. "Sem contorno" quer dizer que não há código local a remover, só
uma decisão ou um teste a acrescentar.

| #   | Defeito ou recurso STYNX 3.x                                                                                                       | Estado no detran                                                                                                                                                                                                                                                                                                                                                           | WP           |
| --- | ---------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| 1   | `@stynx-nyx/idempotency` repete respostas 4xx (padrão `persistClientErrors: true`)                                                 | `detranPipelineOptions().idempotency` (`backend/app/src/detran-runtime.ts`) não passa a opção: um retry corrigido depois de um 4xx recebe o 4xx antigo. Decisão Q4: `persistClientErrors: false`.                                                                                                                                                                          | S4           |
| 2   | Reuso de chave com corpo diferente: 422 sem `code` (OD-T45); 3.1.0 oferece `fingerprintMismatchStatus` e `fingerprintMismatchCode` | O contrato de comando declara o 422 como a única resposta sem `code.enum` (`x-kernel: idempotency`). Decisão Q3: 409 com código do catálogo. Muda contrato público: schemas, `packages/api-clients`, testes de contrato.                                                                                                                                                   | S4           |
| 3   | Idempotência no handler do Portal                                                                                                  | `PortalIdempotencyService` (`backend/domains/portal/requests/src/handwritten/idempotency.service.ts`) com `@NoIdempotent()` (R-0009 CTG-0002 A4(a)) é uma segunda implementação, com tabela própria. Avaliar se as opções do 3.1.0 a tornam dispensável; sem troca às cegas.                                                                                               | S4 (avaliar) |
| 4   | `StynxAuthGuard` confiava no `tenant_id` do token (#428); 3.1.0 consulta `tenancy.tenants`                                         | Já ativo pelo #246: o padrão é `DatabaseTenantDirectory`, e `backend/database/ddl/02-auth.sql` expõe `tenancy.tenants` como view de `auth.tenants`. `DetranTenantMembershipVerifier` continua exigindo vínculo ativo (mais forte). Falta teste e2e que prove 403 `TENANT_ACCESS_DENIED` para tenant inexistente.                                                           | S3           |
| 5   | `audience` aceita lista (Cognito e JWT STYNX)                                                                                      | `STYNX_COGNITO_AUDIENCE` e `STYNX_SESSION_AUDIENCE` são um valor cada. Sem contorno; usar lista só se houver mais de um app client por pool.                                                                                                                                                                                                                               | S3           |
| 6   | `/healthz` e `/readyz` públicos sob guard global (#429); `readinessDetails`                                                        | Feito no #246 (`detranHealthOptions`, `'omit'` fora dos perfis locais).                                                                                                                                                                                                                                                                                                    | —            |
| 7   | `X-Request-Id` obrigatório (SM-15); `requestId.mintWhenAbsent`                                                                     | #246 libera 3 rotas (webhooks RENACH e toxicologia, SSE do TEAT web). Falta confrontar com os demais chamadores: os outros 3 streams SSE, apps móveis e o Expo do TYX Talão (ADR-0068).                                                                                                                                                                                    | S5, S10      |
| 8   | Contexto de tenant montado antes dos guards                                                                                        | Feito. #246 retirou o ramo de ordenação do shim; o WP-S9 trocou `bypassTenancyForPortalPublicRequests` por `publicTenant` + `@PublicTenantRoute` (ADR-0067, emenda WP-S9).                                                                                                                                                                                                 | S9           |
| 9   | `stynxIntlDate` deslocava `YYYY-MM-DD` um dia a oeste de UTC                                                                       | Nada a remover: nenhum app contornava o pipe. `fixtureDateTime` (`preview-reader.ts`) fica: converte fixtures da prévia (D-06), não contorna o pipe. Coberto por teste em UTC, -03:00 e -04:00 no kit, no RAIT e no portal. Resta a API, que manda data civil como instante: ver WP-S8 abaixo.                                                                             | S8           |
| 10  | `stynx migrate --migrations-dir` (#423)                                                                                            | O detran aplica DDL próprio por `backend/database/apply.sh` (69 arquivos, ordem fixa) e não usa migrações de plataforma do STYNX. Sem contorno; S7 avalia se vale trocar.                                                                                                                                                                                                  | S7           |
| 11  | `nestjs-cls` linkado em duplicidade (pec)                                                                                          | Só aparece em `backend/domains/dashboard/monitor/tests/support/real-database.ts`, resolvido a partir do pacote `core` (`requireFromCore`). Sem contorno de runtime.                                                                                                                                                                                                        | —            |
| 12  | Outbox STYNX (#320: papel SQL configurável, destinos nomeados, `RETIRED`)                                                          | Transmissões próprias: `pec-renach-transmission.service.ts`, `boat-renaest-transmission.service.ts`, `teat-integrations.service.ts` em `backend/app/src/`.                                                                                                                                                                                                                 | S11          |
| 13  | SSE `StynxEventStreamService`                                                                                                      | 4 streams próprios: `dashboard-stream.service.ts`, `portal-stream.service.ts`, `teat-stream.service.ts`, `handwritten/rait/rait-stream.service.ts`.                                                                                                                                                                                                                        | S10          |
| 14  | Offline-sync CTG9 (#317)                                                                                                           | `backend/domains/ops/offline-sync` + `18-ops-offline-sync.sql`. Decisão Q5: vai para a W5 da convergência.                                                                                                                                                                                                                                                                 | W5           |
| 15  | Assinatura LTA (#318)                                                                                                              | `@stynx-nyx/signature` só como peer de `pdf`. Decisão Q6: espera provedor e custódia (OD-C3-001).                                                                                                                                                                                                                                                                          | S13 (adiado) |
| 16  | Worklist STYNX                                                                                                                     | `backend/domains/inf/rait-worklist` próprio. Fora do escopo aprovado; registrar no relatório de adoção.                                                                                                                                                                                                                                                                    | S14          |
| 17  | `auth.ensure_sessions_partition` (migrações 0023/0024 do `@stynx-nyx/data`), chamada pelo espelho de sessões antes de cada insert  | Faltava no DDL do detran: `POST /sessions` respondia 500 fora dos perfis locais, desde antes do 3.x. Corrigido: função em `11-auth-functions.sql`, permissão e partições do mês atual e do seguinte em `20-rls-policies.sql`, e2e em `session-partitions.e2e.spec.ts`. A retenção do 0024 (90 dias) não foi portada: nada a chama em runtime e o prazo é decisão do Owner. | —            |

## Consequência para a orquestra

- S3 encolhe para testes (itens 4 e 5): o #428 já está em vigor pelo #246.
- S4 é o maior item de contrato da onda 2 (itens 1–3) e precisa de revisão de nível grande.
- S8 encolhe para testes de data civil (item 9).
- S5 vira o confronto da lista de `mintWhenAbsent` com todos os chamadores (item 7).

## WP-S5 — chamadores sem X-Request-Id

**Papel:** Engineer. **Base:** `claude/stynx-3x-s1-pin-320` em `c9289145` (STYNX 3.2.0). Data: 2026-12-16.
Os códigos HTTP vêm de pedidos reais ao `AppModule` no perfil `test`, com `fetch` nativo e sem o
cabeçalho. "Na lista" quer dizer presente em `detranRequestIdOptions()`.

| Chamador                                                                     | Rota                                                                   | Envia o cabeçalho?          | Na lista           | Sem o cabeçalho         |
| ---------------------------------------------------------------------------- | ---------------------------------------------------------------------- | --------------------------- | ------------------ | ----------------------- |
| TEAT web, `EventSource` nativo (`apps/teat/web/src/app/core/sse.service.ts`) | `GET /v1/ops/stream`                                                   | Não consegue                | Sim                | Id gerado pelo servidor |
| Portal, dashboard e RAIT web, SSE por `HttpClient`                           | `GET /v1/portal/stream`, `/v1/dashboard/stream`, `/v1/inf/rait/stream` | Sim, pelo interceptor STYNX | Não                | 400                     |
| Webhook RENACH                                                               | `POST /v1/ch/transmissions/callbacks/renach`                           | Não (sistema externo)       | Sim                | Id gerado pelo servidor |
| Webhook de toxicologia                                                       | `POST /v1/ch/transmissions/callbacks/toxicology`                       | Não (sistema externo)       | Sim                | Id gerado pelo servidor |
| SEFAZ                                                                        | Nenhuma de entrada: o detran é o cliente (`packages/sefaz-adapter`)    | Não se aplica               | Não                | Não se aplica           |
| Apps web e `apps/teat/mobile` (inclui a extensão BOAT)                       | `/v1/*`                                                                | Sim, pelo interceptor STYNX | Não                | 400                     |
| Upload do Portal, `fetch` nativo (`portal.client.ts`)                        | URL assinada do storage, fora do backend                               | Não se aplica               | Não                | Não se aplica           |
| Sondas de orquestrador                                                       | `GET /healthz`, `/readyz`                                              | Não                         | Isentas pelo STYNX | 200                     |
| Coletor de métricas e leitores externos (nenhum no repositório)              | `GET /metrics`, `/info`, `/.well-known/jwks.json`                      | Depende do coletor          | Não                | 400                     |
| TYX Campo, Expo (fora deste repositório, ADR-0068)                           | `/v1/*`                                                                | A confirmar no app          | Não                | 400                     |

Nas rotas da lista, um cabeçalho presente e malformado continua recusado com 400.

- **A lista não muda.** O TEAT web é o único que abre `EventSource` nativo. O `provideHttpClient()`
  próprio de cada app não descarta o interceptor do STYNX: os interceptors funcionais se somam.
- **SSE do TEAT fora dos perfis locais.** O `EventSource` nativo também não envia `Authorization`, e
  o `StynxAuthGuard` só lê o token desse cabeçalho. O id gerado resolve o 400, não o 401. A troca do
  transporte é do WP-S10.
- **Métricas.** Um coletor que não envia UUIDv7 recebe 400 em `/metrics`. Liberar a rota ou
  configurar o coletor é decisão de operação, a tomar quando houver um coletor.

## WP-S8 — data civil e textos do STYNX nos apps web

**Papel:** Engineer-frontend. **Base:** `main` em `f461f3d8` (STYNX 3.2.0). Data: 2026-12-16.

**Data civil no pipe.** `stynxIntlDate` mostra `2026-01-01` como 01/01/2026 em UTC,
`America/Sao_Paulo` e `America/Manaus` (`packages/ui/test/civil-date.spec.ts` e os specs de
`deadline-chip` no RAIT e `deadline-card` no portal).

**Pendência resolvida pela ADR-0070 (seção seguinte) — a API não mandava `AAAA-MM-DD`.** Os contratos declaram `due_on` e `ceiling_on` como
`format: date`, mas `GET /v1/inf/rait/deadlines` e `GET /v1/inf/rait/clocks` respondem com
instante: `"due_on": "2026-12-28T00:00:00.000Z"` com o processo em UTC e
`"2026-12-28T04:00:00.000Z"` em `America/Manaus`. O driver `pg` converte a coluna `date` em `Date`
na meia-noite do processo. Com a API em UTC, um navegador em -03:00 ou -04:00 mostra
**27/12/2026**, um dia antes do prazo legal. O pipe trata instante como instante, e está certo; a
correção é do backend (entregar a coluna `date` como texto), não um contorno nos apps. As demais
rotas com colunas `date` não foram medidas.

**`provideStynxDefaults`.** Há uma só chamada, em `provideDetranAuthenticatedApp`
(`packages/ui/src/lib/bootstrap.ts`), e as opções que os apps passam conferem com os tipos do
3.2.0. Os catálogos dos apps são ICU válido, mas nenhum trazia as chaves que os componentes STYNX
traduzem, e a tela mostrava `ui.pagination.next` ou `ui.confirmDialog.cancel` no lugar do texto. O
kit agora junta os catálogos pt-BR dos pacotes STYNX por baixo do catálogo do app, que continua
prevalecendo. "Próxima" e "Página" ficam no kit porque o 3.2.0 os publica sem acento.

## WP-S8 — data civil na API

**Papel:** Engineer. **Base:** `main` em `f461f3d8`. Data: 2026-12-16.
A correção do `stynxIntlDate` (item 9) só vale para `AAAA-MM-DD`, e a API mandava instante: 133 dos
135 campos `format: date` com valor. O backend passa a entregar a coluna `date` como texto
([ADR-0070](../adr/ADR-0070-postgres-date-as-civil-date-text.md)). O STYNX 3.2.0 não tem opção para o
conversor de tipos do `pg`, por isso ele é instalado em `backend/app/src/pg-civil-date.ts`; sai se o
STYNX passar a oferecer a opção. Medição por rota e guardas afetadas:
[civil-dates-api.md](civil-dates-api.md).

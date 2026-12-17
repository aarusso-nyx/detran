# Datas civis na API — medição e correção (WP-S8, parte de backend)

**Papel:** Engineer e Inspector. **Orquestra:** [`stynx-3x`](../agents/orchestra/stynx-3x.md).
**Base:** `main` em `f461f3d8`. Data: 2026-12-16. Decisão: [ADR-0070](../adr/ADR-0070-postgres-date-as-civil-date-text.md).

## Resultado

Os contratos em `docs/framework/contracts/` declaram `format: date` em 355 campos de resposta de
192 operações. Foram medidos os `GET`, com pedidos reais ao `AppModule` no perfil `test`, num banco
descartável com a seed e uma linha sintética em cada tabela vazia que tem coluna `date`.

| Medição                      | Campos com valor | Errados (instante) | Certos |
| ---------------------------- | ---------------- | ------------------ | ------ |
| Antes                        | 135              | 133                | 2      |
| Depois, processo em `-04:00` | 135              | 0                  | 135    |

As escritas (`POST`, `PATCH`, `DELETE`) não foram medidas uma a uma; leem as mesmas colunas pelo
mesmo driver. O teste permanente é `backend/app/tests/e2e/civil-dates.e2e.spec.ts`.

## Guardas que passaram a valer

Estas regras já estavam no código, mas comparavam texto com um objeto `Date` e nunca davam o
resultado escrito. Lido no código; com teste só onde indicado.

| Guarda                                                                       | Antes                                | Agora                              |
| ---------------------------------------------------------------------------- | ------------------------------------ | ---------------------------------- |
| Decisão do RAIT após o T-DEC (`RAIT.EXTINCTION_DECISION_LATE`)               | nunca recusava                       | recusa após o vencimento (teste)   |
| Infração: recurso, renúncia e extinção (`RAIT.INFRACTION_TIMER_EXPIRED`)     | o prazo nunca constava como vencido  | vencido depois do `due_on` (teste) |
| Aceite ou recusa de item do lote (`RAIT.BATCH_CLAIM_EXPIRED`)                | nunca recusava                       | recusa após `claim_due_on`         |
| Etilômetro com calibração vencida (`TEAT.ALCOHOL_BREATHALYZER_NOT_VERIFIED`) | aceitava                             | recusa                             |
| Certificado do medidor de velocidade (`TEAT.AIT_EQUIPMENT_REQUIRED`)         | recusava sempre                      | recusa só se vencido               |
| Nova vigência de parâmetro tem de avançar                                    | nunca recusava                       | recusa data igual ou anterior      |
| Exame médico: validade pela idade                                            | recusava sempre a data de nascimento | calcula                            |
| Retenção de prontuário: menor de idade                                       | nunca constava como menor            | calcula                            |

As três do RAIT e da infração usam "hoje" no fuso do tenant (`rait-deadline-engine.md` §5), para não
recusar à noite, no último dia do prazo.

## "Hoje" no fuso do tenant

Estes pontos do RAIT e da infração usavam o dia em UTC e mudavam de dia às 20h ou 21h locais. Passam
a usar o dia no fuso do tenant (`rait-deadline-engine.md` §5):

- varredura de prazos da infração, que marcava o prazo como vencido na noite do último dia;
- caso: pendência de conteúdo, escala de análise e de assinatura, início do T-REM10 e varredura do motor;
- lote: mandato do relator e do membro do colegiado;
- sessão: publicação da ata, vigência de parâmetro, dias úteis da convocação e data da próxima sessão
  no pedido de vista (uma sessão às 21h contava como do dia seguinte).

No TEAT, por decisão do Owner (DT-136, OD-T74), também seguem o fuso do tenant a validade do etilômetro,
a do certificado do medidor de velocidade e a janela de reimpressão do AIT.

Os testes de banco estão no mesmo `civil-dates.e2e.spec.ts`; os dos comandos de caso, em
`rait-case-behavioral-matrix.spec.ts`.

## Pendências

- `committedOn` no evento `AIT_INTEGRADO` continua no dia UTC, como fixa o C-0001-32. A decisão
  DT-136 não trata dele.
- CH, parâmetros gerais (`ops.parameter` fora do RAIT) e a transmissão RENAEST ainda comparam
  vigências com o dia em UTC. Nenhuma regra escrita fixa o fuso para eles.

## Medição por rota (antes da correção)

| Rota                                              | Campos                                                                                                                 | Resposta                              |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| `/v1/ch/billing/exam-prices`                      | `effective_from`, `effective_to`, `published_at`                                                                       | instante                              |
| `/v1/ch/billing/exam-prices/{id}`                 | `effective_from`, `effective_to`, `published_at`                                                                       | instante                              |
| `/v1/ch/exams/medical`                            | `inaptitude_until`, `statutory_valid_until`, `valid_until`                                                             | instante                              |
| `/v1/ch/exams/medical/{id}`                       | `inaptitude_until`, `statutory_valid_until`, `valid_until`                                                             | instante                              |
| `/v1/ch/exams/psych-instruments`                  | `valid_from`, `valid_to`                                                                                               | instante                              |
| `/v1/ch/exams/psych-instruments/{id}`             | `valid_from`, `valid_to`                                                                                               | instante                              |
| `/v1/ch/exams/psychological`                      | `inaptitude_until`, `valid_until`                                                                                      | instante                              |
| `/v1/ch/exams/psychological/{id}`                 | `inaptitude_until`, `valid_until`                                                                                      | instante                              |
| `/v1/ch/patients`                                 | `birth_date`                                                                                                           | instante                              |
| `/v1/ch/patients/{id}`                            | `birth_date`                                                                                                           | instante                              |
| `/v1/ch/registration-block-notices`               | `inaptitude_until`                                                                                                     | instante                              |
| `/v1/ch/registration-block-notices/{id}`          | `inaptitude_until`                                                                                                     | instante                              |
| `/v1/ch/restrictions/codes`                       | `effective_from`, `effective_to`                                                                                       | instante                              |
| `/v1/ch/restrictions/codes/{id}`                  | `effective_from`, `effective_to`                                                                                       | instante                              |
| `/v1/ch/retention/cases`                          | `eligible_after`                                                                                                       | instante                              |
| `/v1/ch/retention/cases/{id}`                     | `eligible_after`                                                                                                       | instante                              |
| `/v1/ch/scheduling/professional-schedules`        | `valid_from`, `valid_to`                                                                                               | não medido: campo nulo ou lista vazia |
| `/v1/ch/scheduling/professional-schedules/{id}`   | `valid_from`, `valid_to`                                                                                               | não medido: lista vazia               |
| `/v1/dashboard/alerts`                            | `ceilingOn`                                                                                                            | `AAAA-MM-DD`                          |
| `/v1/dashboard/alerts/{id}`                       | `ceilingOn`                                                                                                            | não medido: HTTP 400                  |
| `/v1/dashboard/alerts/{id}/incident`              | `ceilingOn`, `ceilingReachedOn`                                                                                        | não medido: exige parâmetro           |
| `/v1/dashboard/duties/{id}/cycles`                | `deadlineOn`                                                                                                           | não medido: exige parâmetro           |
| `/v1/dashboard/duties/{id}/cycles/{period}`       | `deadlineOn`                                                                                                           | não medido: exige parâmetro           |
| `/v1/inf/alcohol/breathalyzers`                   | `calibration_valid_until`, `last_calibration_at`                                                                       | instante                              |
| `/v1/inf/alcohol/breathalyzers/{id}`              | `calibration_valid_until`, `last_calibration_at`                                                                       | instante                              |
| `/v1/inf/collection/collection-documents`         | `valid_until`                                                                                                          | instante                              |
| `/v1/inf/collection/collection-documents/{id}`    | `valid_until`                                                                                                          | instante                              |
| `/v1/inf/collection/payments`                     | `paid_on`                                                                                                              | instante                              |
| `/v1/inf/collection/payments/{id}`                | `paid_on`                                                                                                              | instante                              |
| `/v1/inf/infraction/infractions`                  | `committed_on`                                                                                                         | instante                              |
| `/v1/inf/infraction/infractions`                  | `known_on`                                                                                                             | não medido: campo nulo ou lista vazia |
| `/v1/inf/infraction/infractions/{id}`             | `committed_on`                                                                                                         | instante                              |
| `/v1/inf/infraction/infractions/{id}`             | `known_on`                                                                                                             | não medido: campo nulo ou lista vazia |
| `/v1/inf/infraction/timers`                       | `due_on`, `raw_due_on`, `started_on`                                                                                   | instante                              |
| `/v1/inf/infraction/timers`                       | `ceiling_on`                                                                                                           | não medido: campo nulo ou lista vazia |
| `/v1/inf/infraction/timers/{id}`                  | `due_on`, `raw_due_on`, `started_on`                                                                                   | instante                              |
| `/v1/inf/infraction/timers/{id}`                  | `ceiling_on`                                                                                                           | não medido: campo nulo ou lista vazia |
| `/v1/inf/normative/agency-parameters`             | `valid_from`                                                                                                           | instante                              |
| `/v1/inf/normative/agency-parameters`             | `valid_to`                                                                                                             | não medido: campo nulo ou lista vazia |
| `/v1/inf/normative/agency-parameters/{id}`        | `valid_from`                                                                                                           | instante                              |
| `/v1/inf/normative/agency-parameters/{id}`        | `valid_to`                                                                                                             | não medido: campo nulo ou lista vazia |
| `/v1/inf/normative/catalogs`                      | `published_at`, `valid_from`                                                                                           | instante                              |
| `/v1/inf/normative/catalogs`                      | `valid_to`                                                                                                             | não medido: campo nulo ou lista vazia |
| `/v1/inf/normative/catalogs/{id}`                 | `valid_from`                                                                                                           | instante                              |
| `/v1/inf/normative/catalogs/{id}`                 | `published_at`, `valid_to`                                                                                             | não medido: campo nulo ou lista vazia |
| `/v1/inf/normative/document-templates`            | `valid_from`                                                                                                           | instante                              |
| `/v1/inf/normative/document-templates/{id}`       | `valid_from`                                                                                                           | instante                              |
| `/v1/inf/normative/metrological-tables`           | `valid_from`                                                                                                           | instante                              |
| `/v1/inf/normative/metrological-tables`           | `valid_to`                                                                                                             | não medido: campo nulo ou lista vazia |
| `/v1/inf/normative/metrological-tables/{id}`      | `valid_from`                                                                                                           | instante                              |
| `/v1/inf/normative/metrological-tables/{id}`      | `valid_to`                                                                                                             | não medido: campo nulo ou lista vazia |
| `/v1/inf/normative/mobile-packages`               | `valid_until`                                                                                                          | instante                              |
| `/v1/inf/normative/mobile-packages/sync-metadata` | `packagesvalid_until`                                                                                                  | instante                              |
| `/v1/inf/normative/mobile-packages/{id}`          | `valid_until`                                                                                                          | não medido: campo nulo ou lista vazia |
| `/v1/inf/notification/acknowledgements`           | `effective_on`                                                                                                         | instante                              |
| `/v1/inf/notification/acknowledgements/{id}`      | `effective_on`                                                                                                         | instante                              |
| `/v1/inf/notification/notices`                    | `dispatched_on`, `printed_deadline_on`                                                                                 | instante                              |
| `/v1/inf/notification/notices/{id}`               | `dispatched_on`, `printed_deadline_on`                                                                                 | instante                              |
| `/v1/inf/rait/agenda-items`                       | `view_due_on`                                                                                                          | não medido: campo nulo ou lista vazia |
| `/v1/inf/rait/agenda-items/{id}`                  | `view_due_on`                                                                                                          | não medido: campo nulo ou lista vazia |
| `/v1/inf/rait/attendance`                         | `institutional_valid_from`, `institutional_valid_to`, `mandate_ends_on_snapshot`, `mandate_starts_on_snapshot`         | não medido: campo nulo ou lista vazia |
| `/v1/inf/rait/attendance/{id}`                    | `institutional_valid_from`, `institutional_valid_to`, `mandate_ends_on_snapshot`, `mandate_starts_on_snapshot`         | não medido: campo nulo ou lista vazia |
| `/v1/inf/rait/batches`                            | `week_start`                                                                                                           | não medido: campo nulo ou lista vazia |
| `/v1/inf/rait/batches/{id}`                       | `week_start`                                                                                                           | não medido: lista vazia               |
| `/v1/inf/rait/capacity-plans`                     | `period_end`, `period_start`                                                                                           | instante                              |
| `/v1/inf/rait/capacity-plans/{id}`                | `period_end`, `period_start`                                                                                           | instante                              |
| `/v1/inf/rait/cases`                              | `cetran_received_on`, `judge_body_received_on`                                                                         | não medido: campo nulo ou lista vazia |
| `/v1/inf/rait/cases/{id}`                         | `cetran_received_on`, `judge_body_received_on`                                                                         | não medido: campo nulo ou lista vazia |
| `/v1/inf/rait/clocks`                             | `ceiling_on`, `started_on`                                                                                             | instante                              |
| `/v1/inf/rait/clocks/{id}`                        | `ceiling_on`, `started_on`                                                                                             | instante                              |
| `/v1/inf/rait/communications`                     | `effective_on`, `next_deadline_on`                                                                                     | não medido: campo nulo ou lista vazia |
| `/v1/inf/rait/communications/{id}`                | `effective_on`, `next_deadline_on`                                                                                     | não medido: lista vazia               |
| `/v1/inf/rait/deadlines`                          | `due_on`, `raw_due_on`, `started_on`                                                                                   | instante                              |
| `/v1/inf/rait/deadlines/{id}`                     | `due_on`, `raw_due_on`, `started_on`                                                                                   | instante                              |
| `/v1/inf/rait/holidays`                           | `holiday_on`                                                                                                           | instante                              |
| `/v1/inf/rait/holidays/{id}`                      | `holiday_on`                                                                                                           | instante                              |
| `/v1/inf/rait/inquiries`                          | `answered_on`, `due_on`                                                                                                | não medido: campo nulo ou lista vazia |
| `/v1/inf/rait/inquiries/{id}`                     | `answered_on`, `due_on`                                                                                                | não medido: lista vazia               |
| `/v1/inf/rait/jeton-sheets`                       | `period_end`, `period_start`                                                                                           | instante                              |
| `/v1/inf/rait/jeton-sheets/{id}`                  | `period_end`, `period_start`                                                                                           | instante                              |
| `/v1/inf/rait/pending-contents`                   | `due_on`                                                                                                               | não medido: campo nulo ou lista vazia |
| `/v1/inf/rait/pending-contents/{id}`              | `due_on`                                                                                                               | não medido: lista vazia               |
| `/v1/inf/rait/pool-members`                       | `mandate_ends_on`, `mandate_starts_on`                                                                                 | instante                              |
| `/v1/inf/rait/pool-members`                       | `institutional_valid_from`, `institutional_valid_to`                                                                   | não medido: campo nulo ou lista vazia |
| `/v1/inf/rait/pool-members/{id}`                  | `institutional_valid_from`, `institutional_valid_to`, `mandate_ends_on`, `mandate_starts_on`                           | não medido: campo nulo ou lista vazia |
| `/v1/inf/rait/quality-samples`                    | `period_end`, `period_start`                                                                                           | instante                              |
| `/v1/inf/rait/quality-samples/{id}`               | `period_end`, `period_start`                                                                                           | instante                              |
| `/v1/inf/rait/reconciliations`                    | `window_from`, `window_to`                                                                                             | instante                              |
| `/v1/inf/rait/reconciliations/{id}`               | `window_from`, `window_to`                                                                                             | instante                              |
| `/v1/inf/rait/redirects`                          | `origin_protocolled_on`                                                                                                | não medido: campo nulo ou lista vazia |
| `/v1/inf/rait/redirects/{id}`                     | `origin_protocolled_on`                                                                                                | não medido: lista vazia               |
| `/v1/inf/rait/schedule-slots`                     | `slot_on`                                                                                                              | instante                              |
| `/v1/inf/rait/schedule-slots/{id}`                | `slot_on`                                                                                                              | instante                              |
| `/v1/inf/rait/schedules`                          | `period_end`, `period_start`                                                                                           | instante                              |
| `/v1/inf/rait/schedules/{id}`                     | `period_end`, `period_start`                                                                                           | instante                              |
| `/v1/inf/rait/suspension-acts`                    | `ends_on`, `starts_on`                                                                                                 | instante                              |
| `/v1/inf/rait/suspension-acts/{id}`               | `ends_on`, `starts_on`                                                                                                 | instante                              |
| `/v1/inf/speed/certificates`                      | `issued_on`, `valid_until`                                                                                             | não medido: HTTP 404                  |
| `/v1/inf/speed/certificates/{id}`                 | `issued_on`, `valid_until`                                                                                             | não medido: lista vazia               |
| `/v1/ops/field/agents`                            | `credential_valid_until`                                                                                               | instante                              |
| `/v1/ops/field/agents/{id}`                       | `credential_valid_until`                                                                                               | instante                              |
| `/v1/ops/field/application-versions`              | `valid_from`                                                                                                           | instante                              |
| `/v1/ops/field/application-versions`              | `valid_to`                                                                                                             | não medido: campo nulo ou lista vazia |
| `/v1/ops/field/application-versions/{id}`         | `valid_from`                                                                                                           | instante                              |
| `/v1/ops/field/application-versions/{id}`         | `valid_to`                                                                                                             | não medido: campo nulo ou lista vazia |
| `/v1/ops/field/homologations`                     | `descricao_publicada_em`, `issued_at`, `laudo_emitido_em`, `laudo_valido_ate`, `senatran_notificado_em`, `valid_until` | instante                              |
| `/v1/ops/field/homologations`                     | `senatran_prazo_notificacao`                                                                                           | não medido: campo nulo ou lista vazia |
| `/v1/ops/field/homologations/{id}`                | `descricao_publicada_em`, `issued_at`, `laudo_emitido_em`, `laudo_valido_ate`, `senatran_notificado_em`, `valid_until` | instante                              |
| `/v1/ops/field/homologations/{id}`                | `senatran_prazo_notificacao`                                                                                           | não medido: campo nulo ou lista vazia |
| `/v1/ops/field/measurement-instruments`           | `initial_verification_at`, `last_verification_at`, `verification_valid_until`                                          | instante                              |
| `/v1/ops/field/measurement-instruments/{id}`      | `initial_verification_at`, `last_verification_at`, `verification_valid_until`                                          | instante                              |
| `/v1/ops/field/team-agents`                       | `valid_from`, `valid_to`                                                                                               | instante                              |
| `/v1/ops/field/team-agents/{id}`                  | `valid_from`, `valid_to`                                                                                               | instante                              |
| `/v1/ops/mobile-bootstrap`                        | `catalog.measurementInstrumentsverificationValidUntil`, `normativePackage.validUntil`                                  | não medido: HTTP 403                  |
| `/v1/ops/parameters`                              | `effective_from`                                                                                                       | instante                              |
| `/v1/ops/parameters`                              | `effective_to`                                                                                                         | não medido: campo nulo ou lista vazia |
| `/v1/ops/parameters/{id}`                         | `effective_from`                                                                                                       | instante                              |
| `/v1/ops/parameters/{id}`                         | `effective_to`                                                                                                         | não medido: campo nulo ou lista vazia |
| `/v1/ops/snapshots/people`                        | `birth_date`                                                                                                           | não medido: campo nulo ou lista vazia |
| `/v1/ops/snapshots/people/{id}`                   | `birth_date`                                                                                                           | não medido: campo nulo ou lista vazia |
| `/v1/ops/snapshots/person-documents`              | `valid_until`                                                                                                          | instante                              |
| `/v1/ops/snapshots/person-documents/{id}`         | `valid_until`                                                                                                          | instante                              |
| `/v1/portal/exams`                                | `boardDueOn`, `validUntil`                                                                                             | não medido: HTTP 403                  |
| `/v1/portal/exams/{id}`                           | `boardDueOn`, `validUntil`                                                                                             | não medido: lista vazia               |
| `/v1/portal/identity/me`                          | `representationsvalidUntil`                                                                                            | não medido: HTTP 403                  |
| `/v1/portal/identity/representations`             | `validUntil`                                                                                                           | não medido: HTTP 403                  |
| `/v1/portal/inbox`                                | `availableOn`, `deadline.dueOn`, `fictitiousAcknowledgementOn`, `readOn`                                               | não medido: HTTP 403                  |
| `/v1/portal/manifestations`                       | `deadlines.agencyDueOn`                                                                                                | não medido: HTTP 403                  |
| `/v1/portal/requests`                             | `nextAction.dueOn`                                                                                                     | não medido: HTTP 403                  |
| `/v1/portal/requests/{id}/decision`               | `publishedOn`                                                                                                          | não medido: exige parâmetro           |
| `/v1/portal/services`                             | `effectiveFrom`                                                                                                        | `AAAA-MM-DD`                          |
| `/v1/portal/services/{serviceKey}`                | `effectiveFrom`                                                                                                        | não medido: exige parâmetro           |

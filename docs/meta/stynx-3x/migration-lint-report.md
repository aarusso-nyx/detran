# `migration-linter` 3.2.0 sobre o DDL do detran (WP-S6)

**Papel:** Inspector (só observação). **Orquestra:** [`stynx-3x`](../agents/orchestra/stynx-3x.md), WP-S6.
**Base:** `c9289145` (`claude/stynx-3x-s1-pin-320`). Data: 2026-12-16.
Nenhum DDL, gate ou `package.json` mudou. Tornar uma regra obrigatória é a decisão Q7 do Owner, regra
por regra; as recomendações abaixo são a entrada para ela.

## Comando

Na raiz do repositório, com `NODE_AUTH_TOKEN` para o GitHub Packages:

```bash
pnpm --silent dlx @stynx-nyx/migration-linter@3.2.0 backend/database/ddl --format=json
```

```bash
pnpm --silent dlx @stynx-nyx/migration-linter@3.2.0 backend/database/ddl --format=json --lgpd
```

As duas execuções leram 68 arquivos, sem erro de parser, e saíram com código 1 (há achados).

## Resumo

Nenhum achado aponta um defeito de isolamento ou uma perda de dados. O linter supõe migrações STYNX
datadas, com soft delete e RLS escrita por extenso; o detran aplica arquivos `NN-nome.sql` ordenados e
idempotentes (`backend/database/apply.sh`) e cria a RLS por função. Por isso 886 dos 932 achados não
descrevem o detran. Restam 46 a tratar: 10 anotações de `SECURITY DEFINER` e 36 de dados pessoais.

| Regra       | Sem `--lgpd` | Com `--lgpd` | O que pede                                    | Recomendação                           |
| ----------- | -----------: | -----------: | --------------------------------------------- | -------------------------------------- |
| LINT001     |          271 |          271 | RLS e política no mesmo arquivo da tabela     | Não aplicável; manter `verify:rls-ddl` |
| LINT002     |          271 |          271 | Tabela `archive.*` de soft delete             | Não aplicável                          |
| LINT003     |           27 |           27 | `ALTER TABLE` pareado com o arquivo morto     | Não aplicável                          |
| LINT004     |          306 |          306 | Anotação `@softdelete_fk` na FK               | Não aplicável                          |
| LINT005     |           11 |           11 | Anotação `@destructive` em comando destrutivo | Não aplicável como está                |
| LINT006     |           10 |           10 | Anotação `@security-definer-approved`         | Corrigir antes, depois gate            |
| LINT012     |            — |           36 | Anotação `@pii` com base legal e retenção     | Corrigir antes (depende do Owner)      |
| LINT007–011 |            0 |            0 | Ver "Regras sem achado"                       | Só LINT011 é candidata a gate          |
| LINT013     |            0 |            0 | Migração aplicada não muda                    | Não aplicável                          |
| **Total**   |      **896** |      **932** |                                               |                                        |

Nenhuma regra com achados pode virar gate agora. O CLI 3.2.0 não tem opção para ligar regras uma a uma (só
`--format`, `--fix-suggestions`, `--lgpd`, `--base-dir` e `--manifest`): um gate parcial precisa filtrar a
saída JSON por `code`.

## Achados por regra

Os caminhos são relativos a `backend/database/ddl/`.

### LINT001 — RLS na mesma migração

**Recomendação: não aplicável.** A regra só reconhece `ENABLE ROW LEVEL SECURITY` e `CREATE POLICY`
literais no arquivo que cria a tabela. O detran chama `auth.create_rls_policy(schema, tabela)`
(`11-auth-functions.sql:45`), que liga e força a RLS e cria `tenant_isolation`, às vezes em outro
arquivo (`20-rls-policies.sql`).

Cruzei as 271 tabelas com o DDL: 269 têm a chamada e 2 não têm, `portal.public_hostname` e
`portal.brand_profile` (`19-portal-platform.sql:6` e `:19`), que são isentas por desenho em
`tools/check-rls-ddl.ts`. O gate próprio, `pnpm verify:rls-ddl`, dá o mesmo resultado (269 cobertas, 2
isentas) e já roda em `pnpm check`. O cruzamento é estático; não consultei o catálogo de um banco.

<details>
<summary>LINT001: 271 achados em 53 arquivos</summary>

- `02-auth.sql` (7): `02-auth.sql:24`, `02-auth.sql:32`, `02-auth.sql:48`, `02-auth.sql:66`, `02-auth.sql:96`, `02-auth.sql:118`, `02-auth.sql:132`
- `03-audit.sql` (1): `03-audit.sql:1`
- `04-integration-storage.sql` (7): `04-integration-storage.sql:1`, `04-integration-storage.sql:23`, `04-integration-storage.sql:43`, `04-integration-storage.sql:62`, `04-integration-storage.sql:80`, `04-integration-storage.sql:92`, `04-integration-storage.sql:111`
- `13-ops-agency.sql` (3): `13-ops-agency.sql:5`, `13-ops-agency.sql:21`, `13-ops-agency.sql:37`
- `13-ops-field-operations.sql` (13): `13-ops-field-operations.sql:5`, `13-ops-field-operations.sql:25`, `13-ops-field-operations.sql:49`, `13-ops-field-operations.sql:75`, `13-ops-field-operations.sql:95`, `13-ops-field-operations.sql:116`, `13-ops-field-operations.sql:135`, `13-ops-field-operations.sql:154`, `13-ops-field-operations.sql:173`, `13-ops-field-operations.sql:189`, `13-ops-field-operations.sql:212`, `13-ops-field-operations.sql:265`, `13-ops-field-operations.sql:292`
- `15-ops-parameter.sql` (1): `15-ops-parameter.sql:5`
- `16-ops-snapshots.sql` (5): `16-ops-snapshots.sql:5`, `16-ops-snapshots.sql:23`, `16-ops-snapshots.sql:43`, `16-ops-snapshots.sql:63`, `16-ops-snapshots.sql:91`
- `17-ops-evidence.sql` (7): `17-ops-evidence.sql:5`, `17-ops-evidence.sql:37`, `17-ops-evidence.sql:55`, `17-ops-evidence.sql:73`, `17-ops-evidence.sql:93`, `17-ops-evidence.sql:115`, `17-ops-evidence.sql:141`
- `18-ops-offline-sync.sql` (7): `18-ops-offline-sync.sql:5`, `18-ops-offline-sync.sql:24`, `18-ops-offline-sync.sql:87`, `18-ops-offline-sync.sql:115`, `18-ops-offline-sync.sql:140`, `18-ops-offline-sync.sql:172`, `18-ops-offline-sync.sql:197`
- `19-portal-platform.sql` (2): `19-portal-platform.sql:6`, `19-portal-platform.sql:19`
- `21-ops-provisioning.sql` (8): `21-ops-provisioning.sql:5`, `21-ops-provisioning.sql:27`, `21-ops-provisioning.sql:64`, `21-ops-provisioning.sql:97`, `21-ops-provisioning.sql:120`, `21-ops-provisioning.sql:140`, `21-ops-provisioning.sql:156`, `21-ops-provisioning.sql:178`
- `30-inf-normative.sql` (8): `30-inf-normative.sql:5`, `30-inf-normative.sql:25`, `30-inf-normative.sql:53`, `30-inf-normative.sql:72`, `30-inf-normative.sql:95`, `30-inf-normative.sql:113`, `30-inf-normative.sql:132`, `30-inf-normative.sql:151`
- `30-ops-example.sql` (1): `30-ops-example.sql:5`
- `31-inf-ait.sql` (9): `31-inf-ait.sql:5`, `31-inf-ait.sql:65`, `31-inf-ait.sql:94`, `31-inf-ait.sql:112`, `31-inf-ait.sql:131`, `31-inf-ait.sql:155`, `31-inf-ait.sql:174`, `31-inf-ait.sql:195`, `31-inf-ait.sql:219`
- `32-inf-measures.sql` (9): `32-inf-measures.sql:5`, `32-inf-measures.sql:19`, `32-inf-measures.sql:57`, `32-inf-measures.sql:89`, `32-inf-measures.sql:111`, `32-inf-measures.sql:137`, `32-inf-measures.sql:157`, `32-inf-measures.sql:172`, `32-inf-measures.sql:189`
- `33-inf-alcohol.sql` (6): `33-inf-alcohol.sql:5`, `33-inf-alcohol.sql:57`, `33-inf-alcohol.sql:75`, `33-inf-alcohol.sql:101`, `33-inf-alcohol.sql:123`, `33-inf-alcohol.sql:141`
- `34-inf-rait-case.sql` (19): `34-inf-rait-case.sql:5`, `34-inf-rait-case.sql:64`, `34-inf-rait-case.sql:89`, `34-inf-rait-case.sql:112`, `34-inf-rait-case.sql:142`, `34-inf-rait-case.sql:173`, `34-inf-rait-case.sql:195`, `34-inf-rait-case.sql:224`, `34-inf-rait-case.sql:243`, `34-inf-rait-case.sql:271`, `34-inf-rait-case.sql:296`, `34-inf-rait-case.sql:314`, `34-inf-rait-case.sql:332`, `34-inf-rait-case.sql:357`, `34-inf-rait-case.sql:387`, `34-inf-rait-case.sql:415`, `34-inf-rait-case.sql:439`, `34-inf-rait-case.sql:459`, `34-inf-rait-case.sql:483`
- `35-inf-rait-worklist.sql` (15): `35-inf-rait-worklist.sql:5`, `35-inf-rait-worklist.sql:24`, `35-inf-rait-worklist.sql:48`, `35-inf-rait-worklist.sql:122`, `35-inf-rait-worklist.sql:161`, `35-inf-rait-worklist.sql:180`, `35-inf-rait-worklist.sql:236`, `35-inf-rait-worklist.sql:257`, `35-inf-rait-worklist.sql:314`, `35-inf-rait-worklist.sql:343`, `35-inf-rait-worklist.sql:374`, `35-inf-rait-worklist.sql:396`, `35-inf-rait-worklist.sql:414`, `35-inf-rait-worklist.sql:435`, `35-inf-rait-worklist.sql:459`
- `36-inf-rait-session.sql` (10): `36-inf-rait-session.sql:5`, `36-inf-rait-session.sql:52`, `36-inf-rait-session.sql:104`, `36-inf-rait-session.sql:180`, `36-inf-rait-session.sql:200`, `36-inf-rait-session.sql:220`, `36-inf-rait-session.sql:258`, `36-inf-rait-session.sql:290`, `36-inf-rait-session.sql:336`, `36-inf-rait-session.sql:365`
- `37-inf-speed.sql` (3): `37-inf-speed.sql:5`, `37-inf-speed.sql:24`, `37-inf-speed.sql:45`
- `38-inf-infraction.sql` (3): `38-inf-infraction.sql:5`, `38-inf-infraction.sql:51`, `38-inf-infraction.sql:89`
- `39-inf-rait-org.sql` (8): `39-inf-rait-org.sql:5`, `39-inf-rait-org.sql:21`, `39-inf-rait-org.sql:51`, `39-inf-rait-org.sql:82`, `39-inf-rait-org.sql:119`, `39-inf-rait-org.sql:149`, `39-inf-rait-org.sql:180`, `39-inf-rait-org.sql:209`
- `40-ch-clinical-network.sql` (3): `40-ch-clinical-network.sql:5`, `40-ch-clinical-network.sql:26`, `40-ch-clinical-network.sql:56`
- `41-ch-patients.sql` (1): `41-ch-patients.sql:5`
- `42-ch-encounters.sql` (2): `42-ch-encounters.sql:5`, `42-ch-encounters.sql:31`
- `43-ch-exams.sql` (3): `43-ch-exams.sql:5`, `43-ch-exams.sql:25`, `43-ch-exams.sql:51`
- `44-ch-reports.sql` (7): `44-ch-reports.sql:5`, `44-ch-reports.sql:44`, `44-ch-reports.sql:75`, `44-ch-reports.sql:93`, `44-ch-reports.sql:131`, `44-ch-reports.sql:165`, `44-ch-reports.sql:201`
- `45-ch-biometrics.sql` (4): `45-ch-biometrics.sql:5`, `45-ch-biometrics.sql:28`, `45-ch-biometrics.sql:48`, `45-ch-biometrics.sql:93`
- `46-ch-scheduling.sql` (2): `46-ch-scheduling.sql:5`, `46-ch-scheduling.sql:31`
- `47-ch-restrictions.sql` (2): `47-ch-restrictions.sql:5`, `47-ch-restrictions.sql:23`
- `48-ch-retention.sql` (3): `48-ch-retention.sql:5`, `48-ch-retention.sql:31`, `48-ch-retention.sql:51`
- `49-ch-process-blocks.sql` (1): `49-ch-process-blocks.sql:5`
- `50-ch-telehealth.sql` (1): `50-ch-telehealth.sql:5`
- `51-ch-billing.sql` (5): `51-ch-billing.sql:5`, `51-ch-billing.sql:30`, `51-ch-billing.sql:64`, `51-ch-billing.sql:88`, `51-ch-billing.sql:114`
- `52-ch-clinical-controls.sql` (1): `52-ch-clinical-controls.sql:5`
- `53-ch-inconsistencies.sql` (1): `53-ch-inconsistencies.sql:5`
- `54-ch-operational-controls.sql` (1): `54-ch-operational-controls.sql:5`
- `55-ch-juntas.sql` (5): `55-ch-juntas.sql:5`, `55-ch-juntas.sql:35`, `55-ch-juntas.sql:59`, `55-ch-juntas.sql:78`, `55-ch-juntas.sql:112`
- `56-ch-toxicology.sql` (2): `56-ch-toxicology.sql:5`, `56-ch-toxicology.sql:38`
- `57-inf-collection.sql` (4): `57-inf-collection.sql:5`, `57-inf-collection.sql:43`, `57-inf-collection.sql:70`, `57-inf-collection.sql:105`
- `58-inf-rait-integration.sql` (1): `58-inf-rait-integration.sql:5`
- `59-inf-notification.sql` (3): `59-inf-notification.sql:5`, `59-inf-notification.sql:42`, `59-inf-notification.sql:61`
- `60-portal-complaints.sql` (1): `60-portal-complaints.sql:5`
- `61-portal-identity.sql` (4): `61-portal-identity.sql:5`, `61-portal-identity.sql:24`, `61-portal-identity.sql:49`, `61-portal-identity.sql:68`
- `62-portal-requests.sql` (7): `62-portal-requests.sql:5`, `62-portal-requests.sql:41`, `62-portal-requests.sql:58`, `62-portal-requests.sql:80`, `62-portal-requests.sql:100`, `62-portal-requests.sql:117`, `62-portal-requests.sql:134`
- `63-portal-inbox.sql` (4): `63-portal-inbox.sql:5`, `63-portal-inbox.sql:40`, `63-portal-inbox.sql:57`, `63-portal-inbox.sql:82`
- `64-portal-citizen-service.sql` (3): `64-portal-citizen-service.sql:5`, `64-portal-citizen-service.sql:36`, `64-portal-citizen-service.sql:55`
- `65-portal-projections.sql` (7): `65-portal-projections.sql:5`, `65-portal-projections.sql:35`, `65-portal-projections.sql:54`, `65-portal-projections.sql:73`, `65-portal-projections.sql:92`, `65-portal-projections.sql:111`, `65-portal-projections.sql:126`
- `70-est-crash.sql` (12): `70-est-crash.sql:5`, `70-est-crash.sql:58`, `70-est-crash.sql:78`, `70-est-crash.sql:103`, `70-est-crash.sql:126`, `70-est-crash.sql:150`, `70-est-crash.sql:167`, `70-est-crash.sql:183`, `70-est-crash.sql:200`, `70-est-crash.sql:218`, `70-est-crash.sql:240`, `70-est-crash.sql:257`
- `71-dashboard-crashes.sql` (2): `71-dashboard-crashes.sql:5`, `71-dashboard-crashes.sql:26`
- `72-integration-renaest-mirror.sql` (2): `72-integration-renaest-mirror.sql:5`, `72-integration-renaest-mirror.sql:28`
- `75-boat-renaest-job.sql` (3): `75-boat-renaest-job.sql:1`, `75-boat-renaest-job.sql:21`, `75-boat-renaest-job.sql:33`
- `80-dashboard.sql` (22): `80-dashboard.sql:5`, `80-dashboard.sql:60`, `80-dashboard.sql:87`, `80-dashboard.sql:117`, `80-dashboard.sql:150`, `80-dashboard.sql:188`, `80-dashboard.sql:216`, `80-dashboard.sql:238`, `80-dashboard.sql:267`, `80-dashboard.sql:300`, `80-dashboard.sql:330`, `80-dashboard.sql:347`, `80-dashboard.sql:382`, `80-dashboard.sql:403`, `80-dashboard.sql:442`, `80-dashboard.sql:475`, `80-dashboard.sql:499`, `80-dashboard.sql:524`, `80-dashboard.sql:551`, `80-dashboard.sql:581`, `80-dashboard.sql:610`, `80-dashboard.sql:642`

</details>

### LINT002 — tabela de arquivo do soft delete

**Recomendação: não aplicável.** Nenhum arquivo do DDL tem `deleted_at` ou schema `archive`: o detran não
adota o soft delete do STYNX. A saída oferecida, `@no_soft_delete: <motivo>`, exigiria 271 anotações com
o mesmo motivo. Reavaliar só se o soft delete for adotado.

<details>
<summary>LINT002: 271 achados em 53 arquivos</summary>

- `02-auth.sql` (7): `02-auth.sql:24`, `02-auth.sql:32`, `02-auth.sql:48`, `02-auth.sql:66`, `02-auth.sql:96`, `02-auth.sql:118`, `02-auth.sql:132`
- `03-audit.sql` (1): `03-audit.sql:1`
- `04-integration-storage.sql` (7): `04-integration-storage.sql:1`, `04-integration-storage.sql:23`, `04-integration-storage.sql:43`, `04-integration-storage.sql:62`, `04-integration-storage.sql:80`, `04-integration-storage.sql:92`, `04-integration-storage.sql:111`
- `13-ops-agency.sql` (3): `13-ops-agency.sql:5`, `13-ops-agency.sql:21`, `13-ops-agency.sql:37`
- `13-ops-field-operations.sql` (13): `13-ops-field-operations.sql:5`, `13-ops-field-operations.sql:25`, `13-ops-field-operations.sql:49`, `13-ops-field-operations.sql:75`, `13-ops-field-operations.sql:95`, `13-ops-field-operations.sql:116`, `13-ops-field-operations.sql:135`, `13-ops-field-operations.sql:154`, `13-ops-field-operations.sql:173`, `13-ops-field-operations.sql:189`, `13-ops-field-operations.sql:212`, `13-ops-field-operations.sql:265`, `13-ops-field-operations.sql:292`
- `15-ops-parameter.sql` (1): `15-ops-parameter.sql:5`
- `16-ops-snapshots.sql` (5): `16-ops-snapshots.sql:5`, `16-ops-snapshots.sql:23`, `16-ops-snapshots.sql:43`, `16-ops-snapshots.sql:63`, `16-ops-snapshots.sql:91`
- `17-ops-evidence.sql` (7): `17-ops-evidence.sql:5`, `17-ops-evidence.sql:37`, `17-ops-evidence.sql:55`, `17-ops-evidence.sql:73`, `17-ops-evidence.sql:93`, `17-ops-evidence.sql:115`, `17-ops-evidence.sql:141`
- `18-ops-offline-sync.sql` (7): `18-ops-offline-sync.sql:5`, `18-ops-offline-sync.sql:24`, `18-ops-offline-sync.sql:87`, `18-ops-offline-sync.sql:115`, `18-ops-offline-sync.sql:140`, `18-ops-offline-sync.sql:172`, `18-ops-offline-sync.sql:197`
- `19-portal-platform.sql` (2): `19-portal-platform.sql:6`, `19-portal-platform.sql:19`
- `21-ops-provisioning.sql` (8): `21-ops-provisioning.sql:5`, `21-ops-provisioning.sql:27`, `21-ops-provisioning.sql:64`, `21-ops-provisioning.sql:97`, `21-ops-provisioning.sql:120`, `21-ops-provisioning.sql:140`, `21-ops-provisioning.sql:156`, `21-ops-provisioning.sql:178`
- `30-inf-normative.sql` (8): `30-inf-normative.sql:5`, `30-inf-normative.sql:25`, `30-inf-normative.sql:53`, `30-inf-normative.sql:72`, `30-inf-normative.sql:95`, `30-inf-normative.sql:113`, `30-inf-normative.sql:132`, `30-inf-normative.sql:151`
- `30-ops-example.sql` (1): `30-ops-example.sql:5`
- `31-inf-ait.sql` (9): `31-inf-ait.sql:5`, `31-inf-ait.sql:65`, `31-inf-ait.sql:94`, `31-inf-ait.sql:112`, `31-inf-ait.sql:131`, `31-inf-ait.sql:155`, `31-inf-ait.sql:174`, `31-inf-ait.sql:195`, `31-inf-ait.sql:219`
- `32-inf-measures.sql` (9): `32-inf-measures.sql:5`, `32-inf-measures.sql:19`, `32-inf-measures.sql:57`, `32-inf-measures.sql:89`, `32-inf-measures.sql:111`, `32-inf-measures.sql:137`, `32-inf-measures.sql:157`, `32-inf-measures.sql:172`, `32-inf-measures.sql:189`
- `33-inf-alcohol.sql` (6): `33-inf-alcohol.sql:5`, `33-inf-alcohol.sql:57`, `33-inf-alcohol.sql:75`, `33-inf-alcohol.sql:101`, `33-inf-alcohol.sql:123`, `33-inf-alcohol.sql:141`
- `34-inf-rait-case.sql` (19): `34-inf-rait-case.sql:5`, `34-inf-rait-case.sql:64`, `34-inf-rait-case.sql:89`, `34-inf-rait-case.sql:112`, `34-inf-rait-case.sql:142`, `34-inf-rait-case.sql:173`, `34-inf-rait-case.sql:195`, `34-inf-rait-case.sql:224`, `34-inf-rait-case.sql:243`, `34-inf-rait-case.sql:271`, `34-inf-rait-case.sql:296`, `34-inf-rait-case.sql:314`, `34-inf-rait-case.sql:332`, `34-inf-rait-case.sql:357`, `34-inf-rait-case.sql:387`, `34-inf-rait-case.sql:415`, `34-inf-rait-case.sql:439`, `34-inf-rait-case.sql:459`, `34-inf-rait-case.sql:483`
- `35-inf-rait-worklist.sql` (15): `35-inf-rait-worklist.sql:5`, `35-inf-rait-worklist.sql:24`, `35-inf-rait-worklist.sql:48`, `35-inf-rait-worklist.sql:122`, `35-inf-rait-worklist.sql:161`, `35-inf-rait-worklist.sql:180`, `35-inf-rait-worklist.sql:236`, `35-inf-rait-worklist.sql:257`, `35-inf-rait-worklist.sql:314`, `35-inf-rait-worklist.sql:343`, `35-inf-rait-worklist.sql:374`, `35-inf-rait-worklist.sql:396`, `35-inf-rait-worklist.sql:414`, `35-inf-rait-worklist.sql:435`, `35-inf-rait-worklist.sql:459`
- `36-inf-rait-session.sql` (10): `36-inf-rait-session.sql:5`, `36-inf-rait-session.sql:52`, `36-inf-rait-session.sql:104`, `36-inf-rait-session.sql:180`, `36-inf-rait-session.sql:200`, `36-inf-rait-session.sql:220`, `36-inf-rait-session.sql:258`, `36-inf-rait-session.sql:290`, `36-inf-rait-session.sql:336`, `36-inf-rait-session.sql:365`
- `37-inf-speed.sql` (3): `37-inf-speed.sql:5`, `37-inf-speed.sql:24`, `37-inf-speed.sql:45`
- `38-inf-infraction.sql` (3): `38-inf-infraction.sql:5`, `38-inf-infraction.sql:51`, `38-inf-infraction.sql:89`
- `39-inf-rait-org.sql` (8): `39-inf-rait-org.sql:5`, `39-inf-rait-org.sql:21`, `39-inf-rait-org.sql:51`, `39-inf-rait-org.sql:82`, `39-inf-rait-org.sql:119`, `39-inf-rait-org.sql:149`, `39-inf-rait-org.sql:180`, `39-inf-rait-org.sql:209`
- `40-ch-clinical-network.sql` (3): `40-ch-clinical-network.sql:5`, `40-ch-clinical-network.sql:26`, `40-ch-clinical-network.sql:56`
- `41-ch-patients.sql` (1): `41-ch-patients.sql:5`
- `42-ch-encounters.sql` (2): `42-ch-encounters.sql:5`, `42-ch-encounters.sql:31`
- `43-ch-exams.sql` (3): `43-ch-exams.sql:5`, `43-ch-exams.sql:25`, `43-ch-exams.sql:51`
- `44-ch-reports.sql` (7): `44-ch-reports.sql:5`, `44-ch-reports.sql:44`, `44-ch-reports.sql:75`, `44-ch-reports.sql:93`, `44-ch-reports.sql:131`, `44-ch-reports.sql:165`, `44-ch-reports.sql:201`
- `45-ch-biometrics.sql` (4): `45-ch-biometrics.sql:5`, `45-ch-biometrics.sql:28`, `45-ch-biometrics.sql:48`, `45-ch-biometrics.sql:93`
- `46-ch-scheduling.sql` (2): `46-ch-scheduling.sql:5`, `46-ch-scheduling.sql:31`
- `47-ch-restrictions.sql` (2): `47-ch-restrictions.sql:5`, `47-ch-restrictions.sql:23`
- `48-ch-retention.sql` (3): `48-ch-retention.sql:5`, `48-ch-retention.sql:31`, `48-ch-retention.sql:51`
- `49-ch-process-blocks.sql` (1): `49-ch-process-blocks.sql:5`
- `50-ch-telehealth.sql` (1): `50-ch-telehealth.sql:5`
- `51-ch-billing.sql` (5): `51-ch-billing.sql:5`, `51-ch-billing.sql:30`, `51-ch-billing.sql:64`, `51-ch-billing.sql:88`, `51-ch-billing.sql:114`
- `52-ch-clinical-controls.sql` (1): `52-ch-clinical-controls.sql:5`
- `53-ch-inconsistencies.sql` (1): `53-ch-inconsistencies.sql:5`
- `54-ch-operational-controls.sql` (1): `54-ch-operational-controls.sql:5`
- `55-ch-juntas.sql` (5): `55-ch-juntas.sql:5`, `55-ch-juntas.sql:35`, `55-ch-juntas.sql:59`, `55-ch-juntas.sql:78`, `55-ch-juntas.sql:112`
- `56-ch-toxicology.sql` (2): `56-ch-toxicology.sql:5`, `56-ch-toxicology.sql:38`
- `57-inf-collection.sql` (4): `57-inf-collection.sql:5`, `57-inf-collection.sql:43`, `57-inf-collection.sql:70`, `57-inf-collection.sql:105`
- `58-inf-rait-integration.sql` (1): `58-inf-rait-integration.sql:5`
- `59-inf-notification.sql` (3): `59-inf-notification.sql:5`, `59-inf-notification.sql:42`, `59-inf-notification.sql:61`
- `60-portal-complaints.sql` (1): `60-portal-complaints.sql:5`
- `61-portal-identity.sql` (4): `61-portal-identity.sql:5`, `61-portal-identity.sql:24`, `61-portal-identity.sql:49`, `61-portal-identity.sql:68`
- `62-portal-requests.sql` (7): `62-portal-requests.sql:5`, `62-portal-requests.sql:41`, `62-portal-requests.sql:58`, `62-portal-requests.sql:80`, `62-portal-requests.sql:100`, `62-portal-requests.sql:117`, `62-portal-requests.sql:134`
- `63-portal-inbox.sql` (4): `63-portal-inbox.sql:5`, `63-portal-inbox.sql:40`, `63-portal-inbox.sql:57`, `63-portal-inbox.sql:82`
- `64-portal-citizen-service.sql` (3): `64-portal-citizen-service.sql:5`, `64-portal-citizen-service.sql:36`, `64-portal-citizen-service.sql:55`
- `65-portal-projections.sql` (7): `65-portal-projections.sql:5`, `65-portal-projections.sql:35`, `65-portal-projections.sql:54`, `65-portal-projections.sql:73`, `65-portal-projections.sql:92`, `65-portal-projections.sql:111`, `65-portal-projections.sql:126`
- `70-est-crash.sql` (12): `70-est-crash.sql:5`, `70-est-crash.sql:58`, `70-est-crash.sql:78`, `70-est-crash.sql:103`, `70-est-crash.sql:126`, `70-est-crash.sql:150`, `70-est-crash.sql:167`, `70-est-crash.sql:183`, `70-est-crash.sql:200`, `70-est-crash.sql:218`, `70-est-crash.sql:240`, `70-est-crash.sql:257`
- `71-dashboard-crashes.sql` (2): `71-dashboard-crashes.sql:5`, `71-dashboard-crashes.sql:26`
- `72-integration-renaest-mirror.sql` (2): `72-integration-renaest-mirror.sql:5`, `72-integration-renaest-mirror.sql:28`
- `75-boat-renaest-job.sql` (3): `75-boat-renaest-job.sql:1`, `75-boat-renaest-job.sql:21`, `75-boat-renaest-job.sql:33`
- `80-dashboard.sql` (22): `80-dashboard.sql:5`, `80-dashboard.sql:60`, `80-dashboard.sql:87`, `80-dashboard.sql:117`, `80-dashboard.sql:150`, `80-dashboard.sql:188`, `80-dashboard.sql:216`, `80-dashboard.sql:238`, `80-dashboard.sql:267`, `80-dashboard.sql:300`, `80-dashboard.sql:330`, `80-dashboard.sql:347`, `80-dashboard.sql:382`, `80-dashboard.sql:403`, `80-dashboard.sql:442`, `80-dashboard.sql:475`, `80-dashboard.sql:499`, `80-dashboard.sql:524`, `80-dashboard.sql:551`, `80-dashboard.sql:581`, `80-dashboard.sql:610`, `80-dashboard.sql:642`

</details>

### LINT003 — `ALTER TABLE` em tabela com soft delete

**Recomendação: não aplicável**, pelo mesmo motivo da LINT002.

<details>
<summary>LINT003: 27 achados em 2 arquivos</summary>

- `35-inf-rait-worklist.sql` (15): `35-inf-rait-worklist.sql:83`, `35-inf-rait-worklist.sql:84`, `35-inf-rait-worklist.sql:85`, `35-inf-rait-worklist.sql:86`, `35-inf-rait-worklist.sql:87`, `35-inf-rait-worklist.sql:88`, `35-inf-rait-worklist.sql:150`, `35-inf-rait-worklist.sql:214`, `35-inf-rait-worklist.sql:215`, `35-inf-rait-worklist.sql:216`, `35-inf-rait-worklist.sql:217`, `35-inf-rait-worklist.sql:218`, `35-inf-rait-worklist.sql:283`, `35-inf-rait-worklist.sql:284`, `35-inf-rait-worklist.sql:285`
- `36-inf-rait-session.sql` (12): `36-inf-rait-session.sql:37`, `36-inf-rait-session.sql:86`, `36-inf-rait-session.sql:137`, `36-inf-rait-session.sql:138`, `36-inf-rait-session.sql:139`, `36-inf-rait-session.sql:140`, `36-inf-rait-session.sql:141`, `36-inf-rait-session.sql:142`, `36-inf-rait-session.sql:143`, `36-inf-rait-session.sql:144`, `36-inf-rait-session.sql:145`, `36-inf-rait-session.sql:243`

</details>

### LINT004 — FK para pai com soft delete

**Recomendação: não aplicável**, pelo mesmo motivo da LINT002.

<details>
<summary>LINT004: 306 achados em 42 arquivos</summary>

- `02-auth.sql` (5): `02-auth.sql:70`, `02-auth.sql:100`, `02-auth.sql:122`, `02-auth.sql:123`, `02-auth.sql:137`
- `04-integration-storage.sql` (1): `04-integration-storage.sql:27`
- `13-ops-agency.sql` (2): `13-ops-agency.sql:47`, `13-ops-agency.sql:48`
- `13-ops-field-operations.sql` (17): `13-ops-field-operations.sql:90`, `13-ops-field-operations.sql:109`, `13-ops-field-operations.sql:110`, `13-ops-field-operations.sql:147`, `13-ops-field-operations.sql:166`, `13-ops-field-operations.sql:167`, `13-ops-field-operations.sql:234`, `13-ops-field-operations.sql:235`, `13-ops-field-operations.sql:236`, `13-ops-field-operations.sql:237`, `13-ops-field-operations.sql:238`, `13-ops-field-operations.sql:282`, `13-ops-field-operations.sql:283`, `13-ops-field-operations.sql:284`, `13-ops-field-operations.sql:304`, `13-ops-field-operations.sql:305`, `13-ops-field-operations.sql:306`
- `16-ops-snapshots.sql` (3): `16-ops-snapshots.sql:38`, `16-ops-snapshots.sql:109`, `16-ops-snapshots.sql:110`
- `17-ops-evidence.sql` (6): `17-ops-evidence.sql:49`, `17-ops-evidence.sql:68`, `17-ops-evidence.sql:107`, `17-ops-evidence.sql:108`, `17-ops-evidence.sql:135`, `17-ops-evidence.sql:155`
- `18-ops-offline-sync.sql` (5): `18-ops-offline-sync.sql:44`, `18-ops-offline-sync.sql:104`, `18-ops-offline-sync.sql:105`, `18-ops-offline-sync.sql:189`, `18-ops-offline-sync.sql:219`
- `30-inf-normative.sql` (5): `30-inf-normative.sql:48`, `30-inf-normative.sql:67`, `30-inf-normative.sql:88`, `30-inf-normative.sql:89`, `30-inf-normative.sql:166`
- `31-inf-ait.sql` (15): `31-inf-ait.sql:47`, `31-inf-ait.sql:48`, `31-inf-ait.sql:86`, `31-inf-ait.sql:107`, `31-inf-ait.sql:124`, `31-inf-ait.sql:125`, `31-inf-ait.sql:146`, `31-inf-ait.sql:147`, `31-inf-ait.sql:148`, `31-inf-ait.sql:169`, `31-inf-ait.sql:190`, `31-inf-ait.sql:210`, `31-inf-ait.sql:211`, `31-inf-ait.sql:212`, `31-inf-ait.sql:233`
- `32-inf-measures.sql` (14): `32-inf-measures.sql:42`, `32-inf-measures.sql:43`, `32-inf-measures.sql:44`, `32-inf-measures.sql:79`, `32-inf-measures.sql:80`, `32-inf-measures.sql:81`, `32-inf-measures.sql:105`, `32-inf-measures.sql:106`, `32-inf-measures.sql:129`, `32-inf-measures.sql:130`, `32-inf-measures.sql:149`, `32-inf-measures.sql:150`, `32-inf-measures.sql:151`, `32-inf-measures.sql:202`
- `33-inf-alcohol.sql` (12): `33-inf-alcohol.sql:39`, `33-inf-alcohol.sql:40`, `33-inf-alcohol.sql:41`, `33-inf-alcohol.sql:42`, `33-inf-alcohol.sql:93`, `33-inf-alcohol.sql:94`, `33-inf-alcohol.sql:95`, `33-inf-alcohol.sql:115`, `33-inf-alcohol.sql:116`, `33-inf-alcohol.sql:117`, `33-inf-alcohol.sql:137`, `33-inf-alcohol.sql:154`
- `34-inf-rait-case.sql` (27): `34-inf-rait-case.sql:48`, `34-inf-rait-case.sql:49`, `34-inf-rait-case.sql:50`, `34-inf-rait-case.sql:83`, `34-inf-rait-case.sql:106`, `34-inf-rait-case.sql:135`, `34-inf-rait-case.sql:165`, `34-inf-rait-case.sql:166`, `34-inf-rait-case.sql:189`, `34-inf-rait-case.sql:217`, `34-inf-rait-case.sql:238`, `34-inf-rait-case.sql:264`, `34-inf-rait-case.sql:291`, `34-inf-rait-case.sql:307`, `34-inf-rait-case.sql:308`, `34-inf-rait-case.sql:325`, `34-inf-rait-case.sql:326`, `34-inf-rait-case.sql:348`, `34-inf-rait-case.sql:349`, `34-inf-rait-case.sql:350`, `34-inf-rait-case.sql:379`, `34-inf-rait-case.sql:409`, `34-inf-rait-case.sql:432`, `34-inf-rait-case.sql:433`, `34-inf-rait-case.sql:453`, `34-inf-rait-case.sql:475`, `34-inf-rait-case.sql:497`
- `35-inf-rait-worklist.sql` (22): `35-inf-rait-worklist.sql:41`, `35-inf-rait-worklist.sql:80`, `35-inf-rait-worklist.sql:81`, `35-inf-rait-worklist.sql:147`, `35-inf-rait-worklist.sql:148`, `35-inf-rait-worklist.sql:175`, `35-inf-rait-worklist.sql:212`, `35-inf-rait-worklist.sql:251`, `35-inf-rait-worklist.sql:280`, `35-inf-rait-worklist.sql:281`, `35-inf-rait-worklist.sql:333`, `35-inf-rait-worklist.sql:334`, `35-inf-rait-worklist.sql:335`, `35-inf-rait-worklist.sql:362`, `35-inf-rait-worklist.sql:363`, `35-inf-rait-worklist.sql:364`, `35-inf-rait-worklist.sql:365`, `35-inf-rait-worklist.sql:389`, `35-inf-rait-worklist.sql:390`, `35-inf-rait-worklist.sql:408`, `35-inf-rait-worklist.sql:453`, `35-inf-rait-worklist.sql:475`
- `36-inf-rait-session.sql` (16): `36-inf-rait-session.sql:82`, `36-inf-rait-session.sql:83`, `36-inf-rait-session.sql:84`, `36-inf-rait-session.sql:134`, `36-inf-rait-session.sql:135`, `36-inf-rait-session.sql:193`, `36-inf-rait-session.sql:194`, `36-inf-rait-session.sql:214`, `36-inf-rait-session.sql:241`, `36-inf-rait-session.sql:274`, `36-inf-rait-session.sql:311`, `36-inf-rait-session.sql:312`, `36-inf-rait-session.sql:352`, `36-inf-rait-session.sql:353`, `36-inf-rait-session.sql:394`, `36-inf-rait-session.sql:395`
- `37-inf-speed.sql` (4): `37-inf-speed.sql:39`, `37-inf-speed.sql:71`, `37-inf-speed.sql:72`, `37-inf-speed.sql:73`
- `38-inf-infraction.sql` (3): `38-inf-infraction.sql:37`, `38-inf-infraction.sql:81`, `38-inf-infraction.sql:114`
- `39-inf-rait-org.sql` (11): `39-inf-rait-org.sql:107`, `39-inf-rait-org.sql:108`, `39-inf-rait-org.sql:109`, `39-inf-rait-org.sql:110`, `39-inf-rait-org.sql:139`, `39-inf-rait-org.sql:140`, `39-inf-rait-org.sql:141`, `39-inf-rait-org.sql:170`, `39-inf-rait-org.sql:171`, `39-inf-rait-org.sql:172`, `39-inf-rait-org.sql:203`
- `40-ch-clinical-network.sql` (3): `40-ch-clinical-network.sql:47`, `40-ch-clinical-network.sql:48`, `40-ch-clinical-network.sql:74`
- `41-ch-patients.sql` (2): `41-ch-patients.sql:25`, `41-ch-patients.sql:26`
- `42-ch-encounters.sql` (6): `42-ch-encounters.sql:20`, `42-ch-encounters.sql:21`, `42-ch-encounters.sql:22`, `42-ch-encounters.sql:63`, `42-ch-encounters.sql:64`, `42-ch-encounters.sql:65`
- `43-ch-exams.sql` (5): `43-ch-exams.sql:44`, `43-ch-exams.sql:45`, `43-ch-exams.sql:70`, `43-ch-exams.sql:71`, `43-ch-exams.sql:72`
- `44-ch-reports.sql` (17): `44-ch-reports.sql:34`, `44-ch-reports.sql:35`, `44-ch-reports.sql:69`, `44-ch-reports.sql:87`, `44-ch-reports.sql:118`, `44-ch-reports.sql:119`, `44-ch-reports.sql:120`, `44-ch-reports.sql:121`, `44-ch-reports.sql:152`, `44-ch-reports.sql:153`, `44-ch-reports.sql:154`, `44-ch-reports.sql:155`, `44-ch-reports.sql:156`, `44-ch-reports.sql:192`, `44-ch-reports.sql:193`, `44-ch-reports.sql:218`, `44-ch-reports.sql:219`
- `45-ch-biometrics.sql` (13): `45-ch-biometrics.sql:22`, `45-ch-biometrics.sql:43`, `45-ch-biometrics.sql:76`, `45-ch-biometrics.sql:77`, `45-ch-biometrics.sql:78`, `45-ch-biometrics.sql:79`, `45-ch-biometrics.sql:80`, `45-ch-biometrics.sql:81`, `45-ch-biometrics.sql:118`, `45-ch-biometrics.sql:119`, `45-ch-biometrics.sql:120`, `45-ch-biometrics.sql:121`, `45-ch-biometrics.sql:122`
- `46-ch-scheduling.sql` (6): `46-ch-scheduling.sql:24`, `46-ch-scheduling.sql:25`, `46-ch-scheduling.sql:53`, `46-ch-scheduling.sql:54`, `46-ch-scheduling.sql:55`, `46-ch-scheduling.sql:56`
- `47-ch-restrictions.sql` (4): `47-ch-restrictions.sql:35`, `47-ch-restrictions.sql:36`, `47-ch-restrictions.sql:37`, `47-ch-restrictions.sql:38`
- `48-ch-retention.sql` (3): `48-ch-retention.sql:25`, `48-ch-retention.sql:46`, `48-ch-retention.sql:71`
- `49-ch-process-blocks.sql` (1): `49-ch-process-blocks.sql:22`
- `50-ch-telehealth.sql` (3): `50-ch-telehealth.sql:28`, `50-ch-telehealth.sql:29`, `50-ch-telehealth.sql:30`
- `51-ch-billing.sql` (8): `51-ch-billing.sql:54`, `51-ch-billing.sql:55`, `51-ch-billing.sql:56`, `51-ch-billing.sql:83`, `51-ch-billing.sql:107`, `51-ch-billing.sql:108`, `51-ch-billing.sql:123`, `51-ch-billing.sql:124`
- `52-ch-clinical-controls.sql` (3): `52-ch-clinical-controls.sql:23`, `52-ch-clinical-controls.sql:24`, `52-ch-clinical-controls.sql:25`
- `53-ch-inconsistencies.sql` (1): `53-ch-inconsistencies.sql:31`
- `54-ch-operational-controls.sql` (1): `54-ch-operational-controls.sql:23`
- `55-ch-juntas.sql` (10): `55-ch-juntas.sql:27`, `55-ch-juntas.sql:28`, `55-ch-juntas.sql:54`, `55-ch-juntas.sql:71`, `55-ch-juntas.sql:72`, `55-ch-juntas.sql:104`, `55-ch-juntas.sql:105`, `55-ch-juntas.sql:132`, `55-ch-juntas.sql:133`, `55-ch-juntas.sql:134`
- `56-ch-toxicology.sql` (4): `56-ch-toxicology.sql:31`, `56-ch-toxicology.sql:55`, `56-ch-toxicology.sql:56`, `56-ch-toxicology.sql:57`
- `57-inf-collection.sql` (6): `57-inf-collection.sql:31`, `57-inf-collection.sql:34`, `57-inf-collection.sql:63`, `57-inf-collection.sql:96`, `57-inf-collection.sql:97`, `57-inf-collection.sql:126`
- `59-inf-notification.sql` (4): `59-inf-notification.sql:30`, `59-inf-notification.sql:33`, `59-inf-notification.sql:56`, `59-inf-notification.sql:77`
- `61-portal-identity.sql` (2): `61-portal-identity.sql:42`, `61-portal-identity.sql:85`
- `62-portal-requests.sql` (6): `62-portal-requests.sql:32`, `62-portal-requests.sql:53`, `62-portal-requests.sql:75`, `62-portal-requests.sql:94`, `62-portal-requests.sql:112`, `62-portal-requests.sql:149`
- `63-portal-inbox.sql` (5): `63-portal-inbox.sql:30`, `63-portal-inbox.sql:31`, `63-portal-inbox.sql:52`, `63-portal-inbox.sql:77`, `63-portal-inbox.sql:92`
- `64-portal-citizen-service.sql` (2): `64-portal-citizen-service.sql:29`, `64-portal-citizen-service.sql:49`
- `70-est-crash.sql` (17): `70-est-crash.sql:72`, `70-est-crash.sql:96`, `70-est-crash.sql:97`, `70-est-crash.sql:119`, `70-est-crash.sql:120`, `70-est-crash.sql:141`, `70-est-crash.sql:143`, `70-est-crash.sql:144`, `70-est-crash.sql:162`, `70-est-crash.sql:179`, `70-est-crash.sql:195`, `70-est-crash.sql:212`, `70-est-crash.sql:234`, `70-est-crash.sql:253`, `70-est-crash.sql:282`, `70-est-crash.sql:283`, `70-est-crash.sql:284`
- `75-boat-renaest-job.sql` (6): `75-boat-renaest-job.sql:8`, `75-boat-renaest-job.sql:10`, `75-boat-renaest-job.sql:13`, `75-boat-renaest-job.sql:27`, `75-boat-renaest-job.sql:30`, `75-boat-renaest-job.sql:46`

</details>

### LINT005 — comando destrutivo

**Recomendação: não aplicável como está.** Li os 11 achados e nenhum apaga dados. A regra reage à palavra
`TRUNCATE` em comandos que a proíbem:

- `19-rait-priority-enforce.sql:25`: `REVOKE UPDATE, DELETE, TRUNCATE`.
- `19-rait-priority-enforce.sql:242` e os 8 achados de `35-…` e `36-…`: gatilhos `BEFORE TRUNCATE` que
  protegem linhas imutáveis.
- `19-rait-priority-verify.sql:1`: `has_table_privilege(…, 'TRUNCATE')`.

Anotar esses comandos como destrutivos registraria uma aprovação falsa. A regra serviria ao detran se o
STYNX deixasse de contar `REVOKE`, gatilhos e texto entre aspas; é um pedido a fazer ao STYNX.

<details>
<summary>LINT005: 11 achados em 4 arquivos</summary>

- `19-rait-priority-enforce.sql` (2): `19-rait-priority-enforce.sql:25`, `19-rait-priority-enforce.sql:242`
- `19-rait-priority-verify.sql` (1): `19-rait-priority-verify.sql:1`
- `35-inf-rait-worklist.sql` (2): `35-inf-rait-worklist.sql:498`, `35-inf-rait-worklist.sql:506`
- `36-inf-rait-session.sql` (6): `36-inf-rait-session.sql:430`, `36-inf-rait-session.sql:438`, `36-inf-rait-session.sql:446`, `36-inf-rait-session.sql:454`, `36-inf-rait-session.sql:462`, `36-inf-rait-session.sql:470`

</details>

### LINT006 — `SECURITY DEFINER` sem aprovação

**Recomendação: corrigir antes, depois gate.** É a regra com melhor relação entre custo e ganho. As 10
funções fixam `search_path`, então falta só a anotação `-- @security-definer-approved: <nome>/<ticket>`.
Quem aprova e com qual ticket é decisão do Architect. Na mesma revisão, vale olhar `audit.write`
(`12-audit-functions.sql:22`), a única cujo `search_path` inclui `public`.

<details>
<summary>LINT006: 10 achados em 4 arquivos</summary>

- `11-auth-functions.sql` (1): `11-auth-functions.sql:12`
- `12-audit-functions.sql` (1): `12-audit-functions.sql:22`
- `19-rait-priority-enforce.sql` (4): `19-rait-priority-enforce.sql:53`, `19-rait-priority-enforce.sql:80`, `19-rait-priority-enforce.sql:96`, `19-rait-priority-enforce.sql:134`
- `75-boat-renaest-job.sql` (4): `75-boat-renaest-job.sql:58`, `75-boat-renaest-job.sql:82`, `75-boat-renaest-job.sql:130`, `75-boat-renaest-job.sql:170`

</details>

### LINT012 — dados pessoais sem anotação (só com `--lgpd`)

**Recomendação: corrigir antes.** São 36 colunas reconhecidas pelo nome. A anotação `-- @pii:` exige base
legal e retenção, que são valores jurídicos: precisam de resposta do Owner (questão em
`docs/meta/knowledge-base/open-decisions-rait.md` ou equivalente do domínio) e não devem ser inventados
para passar no linter. Como a detecção é por nome, a lista não prova que as demais colunas estão livres de
dados pessoais.

| Local                           | Coluna                 |
| ------------------------------- | ---------------------- |
| `02-auth.sql:8`                 | `contact_email`        |
| `02-auth.sql:9`                 | `contact_phone`        |
| `02-auth.sql:37`                | `email`                |
| `02-auth.sql:137`               | `email`                |
| `03-audit.sql:8`                | `ip_address`           |
| `16-ops-snapshots.sql:12`       | `cpf`                  |
| `16-ops-snapshots.sql:14`       | `birth_date`           |
| `16-ops-snapshots.sql:30`       | `document_number`      |
| `32-inf-measures.sql:164`       | `document_number`      |
| `32-inf-measures.sql:179`       | `address`              |
| `34-inf-rait-case.sql:73`       | `document_number`      |
| `34-inf-rait-case.sql:74`       | `contact_email`        |
| `34-inf-rait-case.sql:155`      | `birth_date`           |
| `40-ch-clinical-network.sql:16` | `address`              |
| `40-ch-clinical-network.sql:17` | `contact_email`        |
| `40-ch-clinical-network.sql:18` | `contact_phone`        |
| `40-ch-clinical-network.sql:34` | `document_cpf`         |
| `40-ch-clinical-network.sql:39` | `email`                |
| `40-ch-clinical-network.sql:40` | `phone`                |
| `40-ch-clinical-network.sql:68` | `ip_address`           |
| `41-ch-patients.sql:12`         | `national_id`          |
| `41-ch-patients.sql:15`         | `birth_date`           |
| `41-ch-patients.sql:18`         | `contact_email`        |
| `41-ch-patients.sql:19`         | `contact_phone`        |
| `41-ch-patients.sql:20`         | `address`              |
| `56-ch-toxicology.sql:13`       | `driver_cpf`           |
| `61-portal-identity.sql:10`     | `cpf_hash`             |
| `61-portal-identity.sql:30`     | `represented_cpf_hash` |
| `63-portal-inbox.sql:65`        | `email`                |
| `63-portal-inbox.sql:66`        | `phone`                |
| `65-portal-projections.sql:11`  | `subject_cpf_hash`     |
| `65-portal-projections.sql:59`  | `subject_cpf_hash`     |
| `65-portal-projections.sql:79`  | `subject_cpf_hash`     |
| `65-portal-projections.sql:98`  | `subject_cpf_hash`     |
| `70-est-crash.sql:86`           | `document_number`      |
| `70-est-crash.sql:247`          | `subject_cpf`          |

## Regras sem achado

Zero achados não quer dizer conformidade em todas elas:

| Regra   | Por que deu zero                                                                                                          | Recomendação                                        |
| ------- | ------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| LINT007 | Só examina o papel `stynx_app`; o detran usa `role_app_backend`.                                                          | Não aplicável enquanto o papel não for configurável |
| LINT008 | Depende de soft delete e das anotações dele.                                                                              | Não aplicável                                       |
| LINT009 | Idem.                                                                                                                     | Não aplicável                                       |
| LINT010 | O prefixo reconhecido termina em `_`; os arquivos são `NN-nome.sql`, e os prefixos repetidos (13, 19, 30) não são vistos. | Não aplicável; a ordem é a de `apply.sh`            |
| LINT011 | Sem achado nas políticas literais, as únicas que ela lê. Não examina o corpo de `auth.create_rls_policy`.                 | Candidata a gate agora, com ganho pequeno           |
| LINT013 | Não foi exercitada: exige `--base-dir` ou `--manifest`. Os arquivos do detran são idempotentes e editados no lugar.       | Não aplicável                                       |

## Próximos passos sugeridos

1. Architect: aprovar e anotar as 10 funções da LINT006; depois, gate só para ela e, se quiser, LINT011.
2. Owner: definir base legal e retenção das 36 colunas da LINT012.
3. STYNX: pedir papel configurável na LINT007, menos falsos positivos na LINT005 e reconhecimento de
   função auxiliar de RLS na LINT001.
4. Se o WP-S7 trocar o DDL por migrações datadas, repetir esta medição: LINT010 e LINT013 passam a valer.

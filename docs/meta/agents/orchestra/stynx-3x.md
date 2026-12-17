# Orquestra `stynx-3x` — adoção do STYNX 3.2.0

**Autoridade:** Architect. **Estado:** aprovado pelo Owner em 2026-12-16 ("plano aceito. Prossiga"),
com Q1–Q7 nas recomendações da §6; execução iniciada na mesma data. Em 2026-12-17, S0–S10 estão em
`main`, o S11 (outbox) espera merge, e S12 e S13 ficaram fora por Q5 e Q6. Resultado:
[relatório de adoção](../../stynx-3x/adoption-report.md). As tabelas abaixo são o plano original.
**Precede:** as absorções do TEAT, do PECAM e do mock Renainf
([plano de convergência](../../convergence-teat-mobile-pecam-plan.md), §4.5 e onda W0). A tela
do PECAM (F5) continua depois do STYNX e do TYX, como o Owner decidiu em 2026-12-16.

Este plano segue o formato de [`waves.md`](waves.md) (ondas, frentes, WPs, dependências, maestro e
locks). O protocolo de rodadas do DEVAI não existe mais ([ADR-0063](../../adr/ADR-0063-remove-devai.md)):
cada WP vira um PR comum, com os checks do `package.json` raiz e os checks obrigatórios do GitHub.

## 1. Ponto de partida (fatos verificados em 2026-12-16)

| Item                           | Estado                                                                                                                                                                                                                                                                                                                                   |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pin em `main`                  | `tools/stynx-version.json` = 1.5.3; 26 dos 47 pacotes `@stynx-nyx/*` em uso (`core` e `data` em 51 manifests).                                                                                                                                                                                                                           |
| PR #246                        | Adota 3.1.0 (ADR-0067), substitui o rascunho #233. CI verde em `969c67c3` (foundation, backend-kernel, invariant-suites, boat-documents-real, senatran-mock, senatran-mock-tests); `pnpm check` 46/46; lockfile regenerado; login não-owner `detran_app_login` no CI; `requestId.mintWhenAbsent` em 3 rotas; `readinessDetails: 'omit'`. |
| STYNX 3.2.0                    | Tags `@stynx-nyx/*@3.2.0` em `stynx-nyx/stynx` `9bbc942a`. Delta 3.1.0 → 3.2.0 só de ferramentas: `stynx api-docs write`, `stynx public-api-baselines write`, `list-routes` lendo `@RequireRoles`/`@RequirePermissions` (#422, #425); `migration-linter` com identificadores entre aspas, prefixo `YYYYMMDD_NN_`, saída 64 (#426, #427). |
| Quebras 1.5.3 → 3.x            | Backend só ESM (SM-01; o detran já é `"type": "module"` + NodeNext); `X-Request-Id` obrigatório (SM-15); app não pode logar como owner (`appRoleName`); contexto de tenant montado antes dos guards; `StynxAuthGuard` recusa tenant inexistente (#428).                                                                                  |
| Programa STYNX                 | ADR-PROGRAM-0001 (D1–D7): só a linha 3.x tem suporte; DETRAN adota primeiro, TEAT depois; o guia de migração 1.5 → 3.x é escrito a partir da adoção do DETRAN; os pedidos #317 (offline-sync), #318 (assinatura LTA) e #320 (outbox), rastreados em #319, fecham com aceite do DETRAN em 3.x.                                            |
| Capacidades não adotadas       | O detran tem implementação própria de outbox (transmissões RENACH, RENAEST, SEFAZ), `ops/offline-sync`, `inf/rait-worklist` e 4 streams SSE. A R-0022 (`codex/detran-r22-adoption-160`) começou a troca e está parada (OD-C3-001); o backlog manda salvar por fatia (R-0034), nunca em bloco.                                            |
| PRs abertos que disputam locks | #248 (TYX UI: `packages/ui`, apps), #250 (inventário W1: `tools/`), #211 (RAIT S2; descartado em 2026-12-16, DT-137). #244 e #249 reivindicam o mesmo número ADR-0064.                                                                                                                                                                   |
| Ambiente                       | O container de nuvem recebe 401 do GitHub Packages: `pnpm install` completo e regeneração do lockfile rodam no Mac do Owner (Remote Control) ou no CI.                                                                                                                                                                                   |

## 2. O que "adotar" significa aqui

- **Nível A — pin.** Todo o grupo fixo em 3.2.0, lockfile, docs e manuais atualizados, todos os checks verdes.
- **Nível B — usar o 3.x.** Tirar os contornos locais de defeitos que o 3.x corrigiu, decidir as opções
  novas (idempotência, auth, health) e adotar as ferramentas que o 3.x publica.
- **Nível C — convergir capacidades.** Trocar implementações próprias pelas do STYNX onde o STYNX já
  entrega o contrato (tenancy pública, SSE, outbox, offline-sync, assinatura), fechando #317/#318/#320.

## 3. Ondas e frentes

| Onda | Frente              | WPs               | Depende de                       | Maestro  | Locks principais                                                                           |
| ---- | ------------------- | ----------------- | -------------------------------- | -------- | ------------------------------------------------------------------------------------------ |
| 0    | `stynx-310`         | WP-S0             | aprovação do Owner               | Opus 5.5 | todos os `package.json`, `pnpm-lock.yaml`, `ci.yml`, `app.module.ts`                       |
| 1    | `stynx-320-pin`     | WP-S1             | `stynx-310`                      | Opus 5.5 | os mesmos da onda 0, `AGENTS.md`, `docs/meta/agents/*`, ADR-0067                           |
| 2    | `stynx-runtime`     | WP-S2, S3, S4, S5 | `stynx-320-pin`                  | Sol 6    | `backend/app/src/detran-runtime.ts`, `app.module.ts`, `backend/domains/shared`             |
| 2    | `stynx-tooling`     | WP-S6, S7         | `stynx-320-pin`                  | Opus 5.5 | `tools/contracts`, `tools/rls-ddl`, DDL (só leitura no S6), `eslint.config`, `tsconfig*`   |
| 2    | `stynx-web`         | WP-S8             | `stynx-320-pin`, merge do #248   | Opus 5.5 | `packages/ui`, `apps/*/web`                                                                |
| 3    | `stynx-tenancy-sse` | WP-S9, S10        | `stynx-runtime`                  | Sol 6    | `app.module.ts`, `backend/app/src/*-stream.service.ts`, `backend/domains/portal/*`         |
| 3    | `stynx-outbox`      | WP-S11            | `stynx-runtime`, `stynx-tooling` | Opus 5.5 | transmissões RENACH/RENAEST/SEFAZ, DDL de outbox, `packages/senatran-adapter` (só chamada) |
| 4    | `stynx-offline`     | WP-S12            | `stynx-outbox`; decisão Q5       | Sol 6    | `backend/domains/ops/offline-sync`, contrato do TYX Talão (ADR-0068)                       |
| 4    | `stynx-signature`   | WP-S13            | decisão Q6 (provedor/custódia)   | Opus 5.5 | `@stynx-nyx/signature`, `pdf`, PEC/BOAT documentos                                         |
| 5    | `stynx-close`       | WP-S14            | ondas 0–3 (4 se aprovada)        | Opus 5.5 | `docs/meta/*`, `waves.md`                                                                  |

Regras herdadas de `waves.md`: nunca duas frentes ativas com lock no mesmo módulo; a segunda a mesclar
rebaseia sobre `main`; reviewer sempre da outra família pela ponte `tools/orchestra/bridge.sh`, nível
grande quando a frente muda DDL, política ou contrato. As três frentes da onda 2 têm locks disjuntos e
podem correr juntas. `app.module.ts` é o lock mais disputado: `stynx-runtime` e `stynx-tenancy-sse`
são sequenciais por isso.

## 4. Pacotes de trabalho

Cada WP declara o papel (AGENTS.md §Working), lista os checks que roda e entrega um PR. Nenhum WP
enfraquece teste, asserção ou limiar; achado novo de ferramenta vira item de backlog ou ADR, nunca
limiar rebaixado.

### Onda 0 — `stynx-310`

**WP-S0 — integrar o 3.1.0 (#246).** Engineer. Atualizar o #246 com `main` (o #245 entrou depois do
último CI), rodar CI de novo, mesclar com merge commit (como o PR pede) e fechar o #233.
Gates: checks obrigatórios + backend-kernel + invariant-suites. _Ação do Owner: aprovar o merge._

### Onda 1 — `stynx-320-pin`

**WP-S1 — pin 3.2.0.** Engineer + Architect. `tools/stynx-version.json`, os manifests, o override
`@stynx-nyx/pdf@3.2.0>handlebars`, lockfile (no Mac ou no CI), adenda à ADR-0067 (sem ADR nova:
3.2.0 só muda ferramentas), `AGENTS.md`, `CODESTYLE.md`, `README.md`, manuais e perfis de agente que
ainda citam 1.4.0/1.5.3. Confirmar no registry que os 47 pacotes 3.2.0 existem antes de começar.
Gates: `pnpm check`, `pnpm ci:backend-kernel:local`, `pnpm test:invariants`, CI.

### Onda 2 — `stynx-runtime` (nível B, backend)

- **WP-S2 — inventário de contornos.** Auditor. Script ou lista em `docs/meta/stynx-3x/workarounds.md`
  com cada contorno local de defeito STYNX (idempotência que repete 4xx, audiência única, sondas de
  health, tenant do token, `stynx migrate`, `nestjs-cls`) e o WP que o remove. Entrada de S3–S5 e S8.
- **WP-S3 — auth.** Engineer + Inspector. Montar o `TenantDirectory` (#428) e provar 403
  `TENANT_ACCESS_DENIED` para tenant inexistente; `audience` como lista onde há Cognito + sessão;
  `AuthContextGuard` com `@Public()`. Testes de RLS e de tenant cruzado no tier HTTP.
- **WP-S4 — idempotência.** Architect + Engineer. Aplicar a decisão do Owner em OD-T45 (409 ou 422,
  `fingerprintMismatchStatus`/`fingerprintMismatchCode`) e em `persistClientErrors`. Muda contrato
  público: atualiza `docs/framework/schemas` e os clientes em `packages/api-clients`.
- **WP-S5 — health, request id e i18n.** Engineer. Revisar a lista de rotas de
  `mintWhenAbsent` contra o inventário de chamadores externos (webhooks, `EventSource`, apps móveis,
  incluindo o Expo do TYX Talão); tirar shims de health e de sondagem de locale que o 3.1.0 tornou
  desnecessários.

### Onda 2 — `stynx-tooling` (nível B, ferramentas)

- **WP-S6 — `migration-linter` em modo observação.** Inspector. Rodar `@stynx-nyx/migration-linter`
  (com `--lgpd`) sobre o DDL do detran, registrar os achados e propor regras a tornar gate. Sem
  alterar DDL nesta WP.
- **WP-S7 — CLI e configurações compartilhadas.** Engineer. Avaliar trocar geradores locais de
  OpenAPI e baseline pública por `stynx api-docs write` / `public-api-baselines write`, e o
  inventário de rotas por `stynx list-routes` (cruza com `verify:decorators` e o catálogo de
  papéis); avaliar `@stynx-nyx/tsconfig` e `@stynx-nyx/eslint-config`; avaliar `stynx migrate
--migrations-dir` contra o runner de migrações do detran. Só troca o que der resultado idêntico
  ou mais estrito, provado por diff.

### Onda 2 — `stynx-web` (nível B, frontends)

- **WP-S8 — Angular.** Engineer-frontend. Tirar os contornos de data civil (`stynxIntlDate`
  corrigido no 3.1.0) dos apps (RAIT web e outros apontados pelo S2), conferir `provideStynxDefaults`
  e catálogos ICU. Abre só depois do merge do #248 (TYX UI), que tem lock em `packages/ui`.

### Onda 3 — `stynx-tenancy-sse` e `stynx-outbox` (nível C)

- **WP-S9 — tenancy pública.** Architect + Engineer. Substituir o último shim
  (`bypassTenancyForPortalPublicRequests`) por `@PublicTenantRoute`, retomando o CTG-0003 e as
  OD-R22-37/47/49/62/63 e C-03-18/19 da R-0022. Reaproveita fatias de `orchestra/stynx-sse-tenancy`
  por cherry-pick, cada uma com seu teste.
- **WP-S10 — SSE.** Engineer + Inspector. Os 4 streams (`dashboard`, `portal`, `teat`, `rait`) sobre
  `StynxEventStreamService` (fatia TASK-0007 da R-0022), com testes de tenant e reconexão.
- **WP-S11 — outbox STYNX (#320).** Architect (DDL, ADR) + Engineer + Inspector. Transmissões
  RENACH, RENAEST e SEFAZ passam para `@stynx-nyx/outbox` com papel SQL configurável (UPS-OBX-10),
  destinos nomeados (UPS-OBX-11), armazenamento do consumidor e o verificador de storage; tratamento
  de `RETIRED`. O adapter SENATRAN continua o único caminho para a base nacional (ADR-0003).
  Migração dos registros pendentes sem apagar histórico. Fecha o lado detran do #320.
  Entregue pela [ADR-0073](../../adr/ADR-0073-national-transmissions-on-stynx-outbox.md): RENACH e
  RENAEST migrados. SEFAZ não tinha transmissão a migrar, porque o backend só consulta pagamento.

### Onda 4 — capacidades com dependência externa (condicionais)

- **WP-S12 — offline-sync CTG9 (#317).** Troca `ops/offline-sync` por `@stynx-nyx/offline-sync`
  (migrações 0004–0008, numeração CTG9, importação verificada). Toca o contrato do TYX Talão (Expo,
  ADR-0068) e a onda W5 da convergência. Ver Q5.
- **WP-S13 — assinatura LTA (#318).** Âncoras TSA de arquivo e prontidão B-LTA por perfil. Depende
  de provedor e custódia reais (OD-C3-001); sem isso não há aceite. Ver Q6.

### Onda 5 — `stynx-close`

**WP-S14 — fechamento.** Architect. Relatório de adoção (`docs/meta/stynx-3x/adoption-report.md`)
com o que mudou, as decisões e as divergências encontradas; esse relatório é a entrada do guia de
migração 1.5 → 3.x que o STYNX escreve no próprio repositório (D3) e do re-baseline dos pedidos (D2).
O detran não edita o repositório STYNX (AGENTS.md, regra 1): defeitos achados viram issue no STYNX.
Linha no histórico de `waves.md`; libera as absorções.

## 5. Gates por WP

| Gate                                               | Quando                                         |
| -------------------------------------------------- | ---------------------------------------------- |
| `pnpm check` (ou os scripts afetados)              | todo WP                                        |
| `pnpm ci:backend-kernel:local`                     | todo WP de backend                             |
| `pnpm test:invariants`                             | S0, S1, S3, S4, S9, S11, S12                   |
| `verify:stynx-pin` + `test:stynx-pin`              | S0, S1                                         |
| `verify:senatran-boundary`/`-contracts`            | S11, S12                                       |
| CI obrigatório + backend-kernel + invariant-suites | todo PR antes do merge                         |
| Revisão da outra família (bridge)                  | todo WP; nível grande em S4, S9, S11, S12, S13 |
| Modelo de ameaça (`docs/meta/security/`)           | S3, S5, S9, S11                                |

## 6. Decisões do Owner (aceitas como recomendadas em 2026-12-16)

| #   | Questão                                                                             | Recomendação (opinião)                                                                                                                              |
| --- | ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Q1  | Mesclar o #246 em 3.1.0 e depois só trocar o pin, ou refazer o #246 já em 3.2.0     | _Mesclar o #246 como está: está verde e o delta para 3.2.0 é só de ferramentas._                                                                    |
| Q2  | Escopo desta orquestra: níveis A+B, ou A+B+C                                        | _A+B mais S9–S11 (tenancy, SSE, outbox): são caminho de requisição que os ports do TEAT e do PECAM vão usar; portar antes evita portar duas vezes._ |
| Q3  | OD-T45: reuso de chave de idempotência com corpo diferente responde 409 ou 422      | _409 com código do catálogo: é o padrão HTTP para conflito de estado e o STYNX agora suporta sem contorno._                                         |
| Q4  | `persistClientErrors: false` (retry corrigido após 4xx passa a executar)            | _Sim: é o defeito que motivou a opção; o comportamento atual bloqueia correção legítima._                                                           |
| Q5  | Offline-sync (S12) nesta orquestra ou dentro da W5 da convergência (TYX Talão)      | _Dentro da W5: o contrato do Expo é o consumidor real e decide a forma._                                                                            |
| Q6  | Assinatura LTA (S13) espera provedor/custódia (OD-C3-001)?                          | _Sim, fica fora até haver provedor; o #318 continua aberto no STYNX._                                                                               |
| Q7  | Tornar `migration-linter`, `eslint-config` e `tsconfig` do STYNX gates obrigatórios | _Só depois do relatório do S6/S7, regra por regra._                                                                                                 |

## 7. Riscos

- **Lockfile e registry.** Toda frente que muda dependência regenera o lockfile fora do container de
  nuvem; duas frentes nunca mudam `package.json` ao mesmo tempo.
- **Colisão com PRs abertos.** #248 trava `packages/ui`; #244 e #249 usam o mesmo número de ADR
  (0064) e um dos dois precisa renumerar antes do merge.
- **Clientes que não mandam `X-Request-Id`.** O Expo do TYX Talão e integrações externas novas falham
  com 400 até entrarem na lista de `mintWhenAbsent` ou mandarem o header.
- **Salvamento da R-0022.** São 85 commits sobre uma base antiga e com DEVAI; só cherry-pick de fatia
  com teste próprio.

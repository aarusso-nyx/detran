# Convergência de detran-teat, teat-mobile-expo e pecam em detran — inventário e plano

Papel (AGENTS.md): **Architect**. Este documento é inventário e plano; não aceita
decisão do Owner. As decisões em aberto estão na seção 5 e só valem depois de registradas no
ledger (`docs/meta/decisions/`) ou num ADR.

Data do levantamento: 2026-12-16. Base: `detran@71d24465` (main), `detran-teat@c73bc50` (main),
`pecam@f137ae0` (main). `teat-mobile-expo` não foi lido (seção 2.3).

## 1. Resumo

- O port do TEAT para `detran` (W3.1, PR #7, 2026-08-24; matriz de paridade de UX copiada de
  `detran-teat@8880f429`, 2026-09-01) ficou para trás. Desde `8880f429` o `detran-teat` recebeu
  **580 commits** e **≈ 438 mil linhas** em `domain/`, `apps/`, `database/` e `tests/` (2.177
  arquivos), 97 % de Mark Mesquita. O congelamento do ADR-0004 nunca entrou em vigor para o TEAT.
- O `detran` não tem um port "atrasado" do TEAT: tem uma **reescrita** (sem arquivo idêntico) que
  depois evoluiu pelo orquestrador (RAIT, Portal, dashboard, BOAT) e foi entregue como _build_ de
  homologação de UI/workflows (ADR-0033, R-0013). Os dois repositórios implementaram o mesmo corpus
  (RAIT e Portal) em paralelo. Convergir é, portanto, **reconciliar duas implementações**, não
  aplicar um diff.
- O `pecam` (NestJS + React, stage em EC2) nunca entrou no plano de port; o `detran` não o menciona.
  Ele cobre parte do mesmo domínio que `backend/domains/ch` (port do `pec`), com outro desenho e com
  operação real em stage.
- Proposta: portar **por módulo, re-baseando** cada módulo do `detran` no estado atual da origem
  (não por diff), dentro das regras do `detran` (ADR-0001…0004), com parity checklist por módulo e
  congelamento por módulo na origem. Ondas na seção 6.

## 2. Fatos levantados

### 2.1 detran-teat desde o último ponto de sincronização (`8880f429` → `c73bc50`)

| Módulo de origem (`domain/…`)      | Arquivos | +linhas | Rotas hoje | Destino no detran                                   |
| ---------------------------------- | -------: | ------: | ---------: | --------------------------------------------------- |
| `appeals-administrative-appeals`   |      239 |  74.959 |        266 | `inf/rait-*`, `inf/collection`, `inf/notification`  |
| `ops-mobile-operations`            |      155 |  25.389 |         88 | `ops/field`, `ops/provisioning`                     |
| `integration-traffic-integrations` |       92 |  22.264 |         54 | `packages/senatran-adapter`, `inf/rait-integration` |
| `shared` (api/web/db)              |      140 |  22.522 |          — | `backend/domains/shared`, `packages/ui`             |
| `offline-offline-sync`             |       94 |  17.590 |         50 | `ops/offline-sync`                                  |
| `ait-ait-lifecycle`                |       96 |  12.953 |         50 | `inf/ait`                                           |
| `normative-normative-catalog`      |       84 |  10.678 |         53 | `inf/normative`                                     |
| `evidence-evidence-custody`        |       66 |   8.362 |         49 | `ops/evidence`                                      |
| `alcohol-alcohol-procedure`        |       53 |   6.956 |         41 | `inf/alcohol`                                       |
| `reporting-bi-reporting`           |       29 |   4.790 |         21 | sem destino (dashboard?)                            |
| `agency-traffic-agency-context`    |       58 |   4.400 |         43 | `ops/agency`, `ops/parameter`                       |
| `measures-administrative-measures` |       54 |   4.222 |         53 | `inf/measures`                                      |
| `snapshots-external-snapshots`     |       40 |   2.931 |         22 | `ops/snapshots`                                     |
| `crash-crash-records`              |       28 |   1.929 |         32 | `est/crash`                                         |
| `auditgov-audit-governance`        |       23 |   1.455 |         18 | sem destino próprio (audit STYNX)                   |
| `apps/rait` (console)              |       77 |  23.344 |          — | `apps/rait/web`                                     |
| `apps/web` (retaguarda)            |       67 |  11.239 |          — | `apps/teat/web`                                     |
| `apps/portal`                      |       33 |  11.247 |          — | `apps/portal/web`                                   |
| `apps/api` (host)                  |       28 |   1.485 |         13 | `backend/app`                                       |
| `database/`                        |       98 |  57.339 |          — | `backend/database/ddl` (schema por domínio)         |

Rotas contadas por decorador NestJS (`@Get/@Post/…`): 853 no `detran-teat`, 1.010 no `detran`. Os
desenhos de URL divergem (`/v1/ait-lifecycle/aits/:id/transmission-queue` × `/v1/inf/ait/aits/:id/queue-transmission`);
pela cauda do caminho só ~190 rotas casam, o que confirma a reescrita e torna inútil uma
comparação mecânica rota a rota. A paridade tem de ser medida por capacidade (caso de uso, regra,
transição de estado), como o `pec-porting-report.md` fez para o PEC.

Cobertura do corpus no código (ids distintos citados em `.ts`, fora de `docs/`):

|             | UC-RAIT | RN-RAIT | UC-PORTAL | UC-TEAT | RN-TEAT |
| ----------- | ------: | ------: | --------: | ------: | ------: |
| detran      |      39 |      33 |        18 |       3 |      20 |
| detran-teat |      32 |      39 |        13 |      10 |      42 |

Decisões do `detran-teat` posteriores ao port que mudam comportamento (amostra; todas em
`detran-teat/DESIGN-DECISIONS.md`): D-017/D-019 (recepção e aceite do auto de campo), D-021…D-048
(RAIT e Portal, rodadas R1–R6, colegiado), D-054/D-055 (consulta pela API; conexão com cada base
configurada por tela, credencial só no cofre), D-056/ADR-0013 (um ambiente por órgão), D-058/D-067/
D-068/D-075/D-076/D-083 (GETRAN-AM como canal das bases nacionais; RENAINF 411/412/413/420; lote
diário), D-072 (relatórios de fiscalização), D-073/D-074 ("ver como"), D-080 (DEVAI sai do repo;
pisos de cobertura e mutação em `quality-floors.json`), D-081 (o app só fala com o backend),
D-084…D-087 (provisionamento offline por KMS, issue #71), D-088…D-090 (Portaria SENATRAN 997/2022:
registro legal sem edição, auto sem veículo/estrangeiro, veículo sem placa), D-091 (corpus =
`detran/docs` em `71d24465`).

### 2.2 pecam

API NestJS com 62 rotas em 10 áreas, 26 tabelas (`app.*`, `auth.*`), 14 migrações, 25 ADRs em
`docs/dev/adr`, frontend Vite/React com 10 páginas, Cognito com afiliações, stage em EC2 + S3/
CloudFront operado por scripts (`scripts/release-api.sh`), simuladores de SEARCH/RENACH, SEFAZ, ICP e
biometria em `mock/`. 219 commits (Mark Mesquita, Antonio, Stanley-Maloney), último em 2026-11-30.

Mapeamento preliminar para `backend/domains/ch` (port do `pec`):

| pecam (`src/…`)                                     | Rotas | Destino provável em `ch`                    | Observação                                                         |
| --------------------------------------------------- | ----: | ------------------------------------------- | ------------------------------------------------------------------ |
| `attendance` (atendimento, validação de pagamento)  |     7 | `encounters`, `billing`, `biometrics`       | biometria do candidato e do profissional por atendimento           |
| `medical`, `psychological` (laudos com versões)     |    13 | `exams`, `clinical-reports`                 | seções tipadas, `:rectify`, `:finalize`, ADR-0005/0021             |
| `directory` (clínicas, profissionais, escalas)      |    17 | `clinical-network`, `scheduling`            | aprovação de escala (ADR-0023), arquivamento de clínica (ADR-0022) |
| `supervision` (penalidades, autorizações, exceções) |    11 | `operational-controls`, `clinical-controls` | métricas calculadas na leitura (ADR-0024)                          |
| `documents` (S3 presign, versões)                   |     5 | `ch/documents` + storage STYNX              | falha suave sem S3 (ADR-0021)                                      |
| `auth` (sessão, afiliação, break-glass, geo)        |     8 | STYNX auth/sessions/tenancy                 | ADR-0014, ADR-0019: confrontar com o modelo de papéis do detran    |
| `integrations`, `integrity`, `audit`                |     2 | `packages/*-adapter`, audit STYNX           | SEARCH/RENACH, SEFAZ, ICP passam a ser drivers (frente 3)          |

O frontend React não entra como código: a Clínica no detran é Angular sobre `@detran/ui`
(`apps/pec/web` hoje só tem README).

### 2.3 teat-mobile-expo

O app de campo real é `aarusso-nyx/teat-mobile-expo` (lido em `7ba7f53`, 2026-12-13): Expo 57,
React Native 0.86, app `0.7.3`, ~90 mil linhas em `src/`, 24 ADRs próprios, 508 commits (97 % de
Mark Mesquita), sem CI (o gate é local e versionado em `docs/testing/TEST-REPORT.md`). Recebe OTA
servido pela retaguarda (`detran-teat` ADR-0010) e gera um APK por órgão e ambiente (ADR-017 do app).

O app fala só com a API do TEAT (ADR-016/ADR-020 do app) e usa os caminhos do `detran-teat`:
`/v1/offline-sync/*` (17 caminhos), `/v1/mobile-bootstrap`, `/v1/mobile-devices/*`,
`/v1/mobile-device-activations`, `/v1/mobile-device-attestation`, `/v1/normative-catalog/*`,
`/v1/evidence-custody/*`, `/v1/ait-lifecycle/*`, `/v1/geo/*`, `/v1/external-queries/*`. O
`detran` publica essas capacidades sob `/v1/ops/*` e `/v1/inf/*`. Pela DT-135 o app segue como está,
então o backend do `detran` precisa servir o contrato do app (camada de compatibilidade de rotas ou
rotas com os mesmos caminhos), provado por teste de contrato contra o cliente
`src/api/teat-backend-client.ts`.

No `detran`, `apps/teat/mobile` é Angular/Capacitor, entregue como _build_ de homologação com dados
sintéticos (ADR-0033); o caminho de produção está fechado (issues #108–#112).

## 3. Mapa de produtos TYX (nomes de exibição)

Conforme o glossário que a frente TYX registra no `detran` (ADR-0066,
`docs/framework/glossary/tyx-products.md`, PR #248) e as decisões do Owner de 2026-12-16:
retaguarda web do TEAT e DASHBOARD → **TYX Central**; app de campo do TEAT → dividido em **TYX
Talão** (autuação, antes "TYX Campo") e **TYX Informe** (registro de sinistro, junto com o BOAT);
RAIT → **TYX Pauta**; pec/pecam → **TYX Clínica**; Portal → **TYX Portal**. Diretórios e pacotes
não são renomeados nesta frente; apps novos usam o nome de produto e a chave de rota (`central`,
`pauta`, `campo` para o Talão até o kit TYX publicar a renomeação, `informe`, `atlas`, `portal`,
`clinica`).

Nota: o pedido original fala em "teat, rait ⇒ TYX Campo, TYX Pauta"; pelo mapeamento acima a
retaguarda web vai para Central e só o app vai para Talão (e, na parte de sinistro, para Informe).
O Talão não registra sinistro.

## 4. Regras do detran que o port tem de impor (não são decisões em aberto)

1. **RLS no caminho da requisição (ADR-0002).** A API do `detran-teat` usa `role: 'owner'` em ~180
   pontos com `teat_owner` em BYPASSRLS (constatado no próprio ADR-0013 do teat). Todo repositório
   portado passa a contexto de tenant; nenhuma leitura de requisição com papel dono.
2. **Bases nacionais só pelo adapter (ADR-0003).** `GetranHttpClient`, o renderizador RENAINF EV01
   (411/412/413/420), as consultas RENAVAM/RENACH e as "fichas de conexão" (D-055) entram em
   `packages/senatran-adapter` como _drivers_. Isso é a mesma peça da frente 3 (driver/adapter por
   configuração) e da frente 2 (RENAINF-MOCK): as três frentes têm de compartilhar o contrato.
3. **Pacotes de workspace com dependências explícitas (ADR-0001)**, schema por domínio.
4. **Checks do repositório.** O `detran` também saiu do DEVAI (ADR-0063, #243), assim como o
   `detran-teat` (D-080): os gates são scripts do `package.json` raiz. Os pisos de cobertura e
   mutação do teat (`quality-floors.json`) devem vir junto como pisos por módulo, sem rebaixar o
   piso que o código já cumpre na origem.
5. **STYNX.** O teat está em `@stynx-nyx/*` 1.0.x/Angular 21; o `detran` em 1.5.3/Angular 22 e a
   frente 1 leva a ≥ 3.1.0. Os ports devem cair **depois** da adoção do 3.x no `detran`, para não
   portar duas vezes.

## 5. Decisões do Owner necessárias

| #   | Questão                                                                                             | Opções                                                                                                                                                                                                                                       | Recomendação (opinião)                                                                                                                                           |
| --- | --------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| O1  | Congelamento do `detran-teat` e do `pecam` enquanto o port acontece                                 | (a) congelar tudo já; (b) congelar por módulo quando o port do módulo entra; (c) rodar em paralelo e ressincronizar                                                                                                                          | **Decidido (Owner, 2026-12-16, DT-134): (b).** Cada módulo congela na origem no merge do seu port; o trabalho novo do módulo passa para o detran.                |
| O2  | App de campo (TYX Talão): Expo/React Native atual ou Angular/Capacitor do detran                    | (a) manter o Expo e o detran servir o contrato dele; (b) evoluir o `apps/teat/mobile` Angular e aposentar o Expo                                                                                                                             | **Decidido (Owner, 2026-12-16, DT-135, ADR-0068): (a).** O Expo segue como TYX Talão; o detran serve o contrato dele.                                            |
| O3  | Base de cada módulo duplicado (RAIT/Pauta, Portal, AIT, campo): qual implementação prevalece        | (a) a do detran, completando com a origem; (b) a da origem, adaptada ao kernel do detran; (c) decidir por módulo pela paridade com o corpus                                                                                                  | _(c), com a regra-padrão "prevalece quem cobre mais UC/RN com teste"; pelos números, appeals, integrations, offline e mobile-operations tendem a vir da origem._ |
| O4  | Topologia multi-órgão: um ambiente por órgão (teat ADR-0013) ou tenants num banco (detran ADR-0002) | (a) adotar ADR-0013 no detran (RLS continua como 2ª barreira); (b) manter multi-tenant compartilhado                                                                                                                                         | _(a) é compatível com ADR-0002 dentro do ambiente e só muda a implantação; precisa de ADR no detran._                                                            |
| O5  | Acesso ao `teat-mobile-expo`                                                                        | —                                                                                                                                                                                                                                            | **Resolvido (2026-12-16):** o repositório é `aarusso-nyx/teat-mobile-expo` e está acessível.                                                                     |
| O6  | Divisão do app de campo em TYX Talão e TYX Informe (Owner, 2026-12-16): como entregar               | (a) dois apps (dois APKs) do mesmo repositório Expo, com o runtime offline/sync/provisionamento compartilhado; (b) o Informe nasce de outra base (BOAT) e o Expo perde o fluxo de sinistro; (c) um só APK com módulos habilitados por perfil | _(a): o runtime crítico (store cifrado, fila, numeração, OTA) já é comum aos dois fluxos; (c) contraria a decisão de ter dois produtos. Pendente._               |

## 6. Plano em ondas

Cada onda é uma série de PRs no `detran`, um por módulo, cada um com parity checklist (capacidades,
DDL, testes, decisões D-0xx absorvidas) em `docs/meta/convergence/<módulo>.md`, no formato do
`pec-porting-report.md`. Nenhum repositório é arquivado sem OK do Antonio.

| Onda | Escopo                                                                                                                                                                                                                                    | Depende de      |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| W0   | Este plano; decisões O1–O6; adoção do STYNX ≥ 3.1 (frente 1); contrato de driver/adapter (frente 3)                                                                                                                                       | —               |
| W1   | Inventário mecânico gerado por script ([convergence/](convergence/README.md): rotas, tabelas, ids do corpus, decisões por módulo, contrato do app Expo). A paridade por capacidade é feita no relatório de cada port, nas ondas seguintes | W0              |
| W2   | Fundação: `agency-context` (instalação, órgão em contexto, marca → tokens TYX), `auditgov`, `snapshots`, `shared` (tenant scope, idempotência D-050)                                                                                      | W1              |
| W3   | Integrações: GETRAN-AM, RENAINF EV01, fichas de conexão e cofre como drivers do `senatran-adapter` (junto com frentes 2 e 3)                                                                                                              | W2, frente 3    |
| W4   | Núcleo de fiscalização: `normative`, `ait` (D-088…D-090), `alcohol`, `measures`, `evidence`                                                                                                                                               | W2, W3          |
| W5   | Talão: `ops-mobile-operations`, `offline-sync`, provisionamento KMS (D-084…D-087), OTA; contrato do TYX Talão                                                                                                                             | W4              |
| W6   | TYX Pauta e Portal: `appeals` (266 rotas) contra `inf/rait-*` e `portal/*`, por capacidade                                                                                                                                                | W4, O3          |
| W7   | `crash` → `est/crash` (TYX Informe, incl. o registro de sinistro que sai do app de campo, conforme O6), `reporting-bi` → dashboard/Atlas                                                                                                  | W4, O6          |
| W8   | Frentes web: retaguarda e dashboard → TYX Central (`apps/teat/web`, `apps/dashboard`), console RAIT → TYX Pauta, Portal                                                                                                                   | W4–W6, frente 5 |
| W9   | pecam → `ch` (backend) e TYX Clínica em `apps/pec/web` (Angular)                                                                                                                                                                          | W2, W3          |
| W10  | Assinatura de paridade, congelamento formal, migração dos ambientes de stage (teat AWS, pecam EC2), arquivamento com OK do Antonio                                                                                                        | todas           |

_Opinião sobre esforço:_ W6 e W5 concentram mais de metade do volume; W9 é independente das ondas do
TEAT depois de W3 e pode correr em paralelo.

## 7. Riscos

- **Alvo móvel.** Com O1 = (b), cada módulo ainda não portado continua divergindo; cada semana do teat aumenta o delta (média de
  ~39 commits/semana entre setembro e dezembro).
- **Duas verdades no RAIT/Portal.** Sem O3, o port pode apagar comportamento decidido no teat
  (D-040…D-091) ou no detran (rodadas do orquestrador).
- **Stage vivo.** O teat e o pecam têm stage com dados e aparelhos reais; a troca de backend exige
  migração de dados e de usuários Cognito, fora do escopo de qualquer PR de código.
- **Bases nacionais reais.** O teat já fala com o GETRAN de certificação; o port não pode apontar o
  detran para produção sem decisão registrada.

# STYNX 3.x — relatório de adoção (WP-S14)

**Papel:** Architect. **Orquestra:** [`stynx-3x`](../agents/orchestra/stynx-3x.md), WP-S14.
**Base lida:** `main` em `d1a79dea`. Data: 2026-12-17.
**Estado:** níveis A e B concluídos. No nível C, tenancy pública e SSE concluídos; **outbox (WP-S11)
pendente de merge**. Este relatório só fecha a orquestra depois que a [seção do outbox](#outbox--pendente)
for finalizada.

É a entrada do guia de migração 1.5 → 3.x que o STYNX escreve no próprio repositório e do re-baseline
dos pedidos #317, #318 e #320 (ADR-PROGRAM-0001, D2 e D3).

## Resultado

O detran saiu do STYNX 1.5.3 para o 3.2.0: 24 pacotes `@stynx-nyx/*` em 59 manifests, todos no mesmo
pin (`tools/stynx-version.json`). Os contornos locais de tenancy pública, idempotência e
enquadramento SSE saíram.

| WP  | Entrega                                                      | PR           | Registro                                                                                                  | Estado       |
| --- | ------------------------------------------------------------ | ------------ | --------------------------------------------------------------------------------------------------------- | ------------ |
| S0  | Pin 3.1.0, login não-owner, `X-Request-Id`, health público   | #246         | [ADR-0067](../adr/ADR-0067-stynx-3x-adoption.md)                                                          | mesclado     |
| S1  | Pin 3.2.0                                                    | #252         | ADR-0067, emenda                                                                                          | mesclado     |
| S2  | Inventário de contornos                                      | #253         | [workarounds.md](workarounds.md)                                                                          | mesclado     |
| S3  | Prova do 403 para tenant inexistente                         | #253         | `tenant-directory.e2e.spec.ts`                                                                            | mesclado     |
| S4  | Idempotência: 409 com código do domínio, 4xx não é repetido  | #256         | [ADR-0069](../adr/ADR-0069-idempotency-409-and-client-error-retry.md)                                     | mesclado     |
| S5  | Inventário de chamadores sem `X-Request-Id`                  | #253         | [workarounds.md](workarounds.md)                                                                          | mesclado     |
| S6  | `migration-linter` em observação                             | #254         | [migration-lint-report.md](migration-lint-report.md)                                                      | mesclado     |
| S7  | Avaliação da CLI e das configurações                         | #259         | [cli-evaluation.md](cli-evaluation.md)                                                                    | mesclado     |
| S8  | Textos pt-BR, datas civis nos apps e na API, "hoje" do órgão | #260, #262   | [ADR-0070](../adr/ADR-0070-postgres-date-as-civil-date-text.md), [civil-dates-api.md](civil-dates-api.md) | mesclado     |
| S9  | Tenancy pública do Portal                                    | #263         | ADR-0067, emenda                                                                                          | mesclado     |
| S10 | Quatro streams SSE no `StynxEventStreamService`              | #264         | [ADR-0072](../adr/ADR-0072-sse-on-stynx-event-stream.md)                                                  | mesclado     |
| S11 | Transmissões nacionais no outbox do STYNX                    | ainda sem PR | ADR-0073                                                                                                  | **pendente** |
| S12 | Offline-sync (#317)                                          | —            | Q5: onda W5 da convergência                                                                               | fora         |
| S13 | Assinatura LTA (#318)                                        | —            | Q6: espera provedor e custódia (OD-C3-001)                                                                | fora         |
| —   | Partições de `auth.sessions`; envelope de erro de domínio    | #255, #258   | [workarounds.md](workarounds.md), item 17; OD-T62                                                         | mesclado     |

Os PRs #249, #255, #256, #257 e #260 entraram pelo PR de integração #261; #262 e #264, pelo #265.

## O que mudou para quem consome a API

| Mudança                                                                    | Antes                                 | Agora                                       |
| -------------------------------------------------------------------------- | ------------------------------------- | ------------------------------------------- |
| Pedido sem `X-Request-Id` (exceto sondas e três rotas em `mintWhenAbsent`) | aceito                                | 400                                         |
| `Idempotency-Key` reutilizada com corpo diferente                          | 422 sem código                        | 409 com o código do domínio (o PEC não tem) |
| Nova tentativa com a mesma chave depois de um 4xx                          | repetia o erro antigo                 | executa                                     |
| Token de tenant inexistente                                                | 500 ou 404                            | 403 `TENANT_ACCESS_DENIED`                  |
| Campo `format: date`                                                       | instante, podia aparecer um dia antes | `AAAA-MM-DD`                                |
| Rota pública do Portal com Host não cadastrado                             | o `X-Tenant-Id` bastava               | 421 `PORTAL.TENANT_UNRESOLVED`              |
| Manifestação com credencial de outro tenant                                | anônima, 201                          | 403, nada gravado                           |
| Nome do evento SSE do RAIT                                                 | `case`                                | `rait.case.changed`                         |
| Erros de domínio                                                           | sem `status` no corpo                 | `code`, `status` e `messageKey`             |

Os demais efeitos no SSE estão na ADR-0072. As regras que estavam inertes por comparar texto com
`Date` e passaram a agir estão em [civil-dates-api.md](civil-dates-api.md).

## Antes de implantar

1. Cadastrar cada hostname público em `portal.public_hostname` e configurar o proxy para repassar o
   Host original. Sem isso, as rotas públicas do Portal respondem 421.
2. Usar logins distintos para dono, aplicação e leitura. O STYNX recusa a subida se a aplicação entrar
   como dono do banco.
3. Garantir que todo cliente fora deste repositório, como o Expo do TYX Talão, envie `X-Request-Id` em
   UUIDv7. Um coletor de `/metrics` também recebe 400 sem ele.
4. Outbox: seguir o procedimento da ADR-0073 quando ela entrar.

## Divergências entre o plano e o que foi encontrado

- **Ferramentas do STYNX não substituíram as do detran (S7).** `list-routes` aprovou um controller que
  `verify:decorators` reprova, e `api-docs write` não gerou nenhuma operação igual entre 901 comuns.
- **O `migration-linter` não descreve o DDL do detran (S6).** Dos 932 achados com `--lgpd`, 886 não se
  aplicam; restam 46 anotações a tratar. Nenhuma regra com achados pode virar gate agora.
- **Datas (S8).** O plano previa só tirar contornos nos apps. Não havia contorno a tirar, e o defeito
  estava também na API: 133 dos 135 campos medidos saíam como instante.
- **Sessões.** Faltava `auth.ensure_sessions_partition` no DDL; `POST /sessions` respondia 500 fora dos
  perfis locais desde antes do 3.x (#255).

## Outbox — pendente

O WP-S11 está implementado em branch própria e ainda não foi mesclado; o merge depende da aprovação
explícita do Owner, porque transfere dados no banco. Nada nesta seção vale para `main` ainda. A decisão
ficará na ADR-0073 e a mudança do CI que vai no mesmo PR, na ADR-0074.

A finalizar depois do merge: número do PR, resultado da verificação e o que foi transferido. O #320 só
pode receber o aceite do detran nesse momento.

## O que continua aberto

| Item                                                                                                                    | Onde está registrado                        |
| ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| Analista e relator do RAIT recebem por SSE eventos de casos que não são deles; falta o predicado de pool (OD-R22-53)    | ADR-0072, Consequências                     |
| O TEAT web usa `EventSource` nativo, que não envia o token; fora dos perfis locais deve receber 401 (lido, não testado) | [workarounds.md](workarounds.md), WP-S5     |
| 409 do PEC sem código de catálogo                                                                                       | OD-S4-001                                   |
| 403 `TENANT_ACCESS_DENIED` sem `code` e `status` no corpo                                                               | OD-T62                                      |
| CH, parâmetros fora do RAIT e transmissão RENAEST ainda comparam vigências com o dia em UTC                             | [civil-dates-api.md](civil-dates-api.md)    |
| 85 operações do código fora de qualquer contrato, 80 delas do PEC                                                       | [cli-evaluation.md](cli-evaluation.md)      |
| Quais regras e opções do STYNX tornar obrigatórias (Q7)                                                                 | [cli-evaluation.md](cli-evaluation.md) e S6 |
| Retenção das partições de sessão: o prazo é decisão do Owner                                                            | [workarounds.md](workarounds.md), item 17   |
| `inf/rait-worklist` continua próprio; adotar a worklist do STYNX ficou fora do escopo aprovado                          | [workarounds.md](workarounds.md), item 16   |

## Entrada para o guia de migração 1.5 → 3.x

Na ordem em que o detran precisou resolver:

1. Criar um login de aplicação sem superuser, sem `BYPASSRLS` e membro do papel da aplicação, e
   configurar `appRoleName`. Ajustar CI e testes, que costumam entrar como `postgres`.
2. Listar os chamadores que não conseguem enviar `X-Request-Id` (webhooks externos e `EventSource`
   nativo) e liberar só essas rotas em `requestId.mintWhenAbsent`.
3. Conferir se o DDL próprio tem tudo o que os pacotes chamam em runtime, como
   `auth.ensure_sessions_partition`. Quem não usa as migrações do STYNX não recebe essas funções.
4. Decidir `fingerprintMismatchStatus`, `fingerprintMismatchCode` e `persistClientErrors`. O código é
   um só por aplicação; um catálogo por domínio exige um interceptor próprio, como na ADR-0069.
5. Registrar o filtro de exceção da aplicação depois do filtro catch-all do STYNX, para que ele seja
   consultado primeiro.
6. Trocar contornos de tenancy por `publicTenant` e `@PublicTenantRoute`, com teste de conflito entre
   Host, cabeçalho e token. A chave do rate limit precisa vir do Host, não de um JWT não verificado.
7. Trocar SSE próprio por `StynxEventStreamService`, com cursor em texto: um `Date` de JavaScript perde
   os microssegundos e repete ou pula linhas.
8. Medir os campos `format: date` da API. O STYNX não configura o conversor do driver `pg`.

## Sugestões para o STYNX

O detran não edita o repositório STYNX (AGENTS.md, regra 1). Nenhuma issue foi aberta para estes pontos:

- opção de conversores de tipo do `pg` ao criar os pools;
- `fingerprintMismatchCode` por rota;
- CLI que reconheça decoradores próprios do consumidor (`@Public`, `@Resource`, `@Action`);
- `migration-linter` com seleção de regras por linha de comando;
- `require-idempotent-route-decorator` que aceite decoradores compostos;
- acentos nos catálogos pt-BR ("Próxima", "Página").

## Pedidos do programa

Conferidos em 2026-12-17; os quatro continuam abertos no STYNX.

| Pedido | Situação do lado detran                       |
| ------ | --------------------------------------------- |
| #317   | aceite na W5 da convergência, com o TYX Talão |
| #318   | espera provedor e custódia                    |
| #320   | aceite depois do merge do WP-S11              |
| #319   | rastreador dos três; fecha por último         |

## Verificação

Os checks obrigatórios ficaram verdes no #261, no #263 e no #265, que levou #262 e #264. O CI da `main`
em `d1a79dea` ainda rodava quando este relatório foi escrito. O WP-S14 só altera documentação.

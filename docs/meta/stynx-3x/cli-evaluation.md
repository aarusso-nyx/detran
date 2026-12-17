# STYNX 3.x — avaliação da CLI e das configurações compartilhadas (WP-S7)

**Papel:** Engineer. **Orquestra:** [`stynx-3x`](../agents/orchestra/stynx-3x.md), WP-S7.
**Base:** `main` em `1cb25836`; `@stynx-nyx/cli`, `@stynx-nyx/tsconfig` e `@stynx-nyx/eslint-config`
3.2.0 publicados. Data: 2026-12-16.

**Resultado: nenhuma troca.** Nenhuma ferramenta do STYNX produz a mesma saída, nem uma
estritamente mais rigorosa, que a do detran. Nenhum código mudou. Os testes rodaram em uma cópia
fora do repositório.

| Ferramenta do STYNX                | Equivalente no detran                                       | Veredito                                                |
| ---------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------- |
| `stynx list-routes`                | `verify:decorators`                                         | manter o do detran                                      |
| `stynx api-docs write`             | `contracts:openapi`, `contracts:check`, `contracts:clients` | manter o do detran                                      |
| `stynx public-api-baselines write` | nenhum                                                      | não se aplica hoje                                      |
| nenhuma                            | `verify:role-catalog`                                       | não se aplica: a CLI não tem verbo para papéis          |
| `@stynx-nyx/tsconfig`              | um `tsconfig.json` por pacote                               | manter o do detran; duas opções valem um pacote próprio |
| `@stynx-nyx/eslint-config`         | `eslint.config.mjs` e os dos apps                           | manter o do detran; algumas regras valem adoção avulsa  |

## `stynx list-routes` × `verify:decorators`

| Medida                                            | detran                        | STYNX                              |
| ------------------------------------------------- | ----------------------------- | ---------------------------------- |
| Rotas lidas                                       | 1010                          | 1000 (4 de 331 controllers falham) |
| Resultado na `main`                               | OK                            | `FAIL`                             |
| Rotas com permissão reconhecida                   | exige `@Resource` e `@Action` | 0                                  |
| Controller sem `@Resource` e sem `@Audit` (teste) | reprova, 2 erros              | `PASS`                             |

Os quatro controllers falham porque usam o `@Public` de `@detran/shared`, e a CLI só reconhece o do
STYNX. Ela também não conhece `@Resource`, `@Action` nem `@Audit`. Trocar enfraqueceria o gate.

## `stynx api-docs write` × geradores de contrato

A CLI não gera o documento a partir do código atual. Ela para, nesta ordem, em:

1. `@Public` de `@detran/shared` nos quatro controllers acima;
2. 22 rotas declaradas duas vezes (o controller escrito à mão registrado antes do gerado), que ela
   trata como colisão;
3. 13 tipos que o leitor dela não resolve, como interfaces genéricas e com assinatura de índice.

Para poder comparar, contornei os três pontos na cópia, inclusive alterando o motor da CLI. Nas 901
operações comuns aos dois lados:

| Medida                                         | detran                                 | STYNX                      |
| ---------------------------------------------- | -------------------------------------- | -------------------------- |
| Operações idênticas                            | —                                      | 0                          |
| `operationId` iguais                           | —                                      | 0                          |
| Corpo de requisição sem tipo                   | 0 de 322                               | 249 de 394                 |
| Resposta 200 sem tipo                          | 0                                      | 361                        |
| Operações com `If-Match`                       | 35                                     | 0                          |
| Códigos de erro                                | por operação (409, 412, 422, 428 etc.) | sempre 400, 401, 403 e 404 |
| `enum` / `maxLength` / `x-pii` / `x-retention` | 1985 / 1810 / 283 / 242                | 43 / 0 / 0 / 0             |

O detran deriva o contrato dos blueprints; a CLI deriva do TypeScript e não lê as restrições nem os
códigos dos catálogos. A troca também renomearia todas as operações dos clientes gerados.

**O que a comparação mostrou sobre o detran:**

- 85 operações declaradas no código não estão em nenhum contrato: 80 do PEC (`/v1/ch` e
  `/v1/admin`), 2 de `/v1/audit`, 2 de `/v1/portal/complaints` e o `PUT /v1/ops/parameters/{key}`.
- `BP-OPS-EXAMPLE-001.openapi.json` publica caminhos com barra dupla (`/v1//example-records`).

## `stynx public-api-baselines write`

O detran não tem baseline de API pública, então não há o que trocar. Dos pacotes em `packages/`, só
`@detran/ui` não é privado. O comando funciona nele e grava um hash de um único arquivo `.d.ts`; um
hash diferente diz que algo mudou, sem dizer o quê. Todos os consumidores ficam neste repositório e o
`typecheck` deles já quebra com uma mudança incompatível. Reavaliar se o pacote for publicado.

## `@stynx-nyx/tsconfig`

Os presets não são um superconjunto do que o detran usa:

| Opção                                                                                    | detran            | Presets do STYNX |
| ---------------------------------------------------------------------------------------- | ----------------- | ---------------- |
| `target`                                                                                 | ES2023            | ES2022           |
| `experimentalDecorators`                                                                 | ligado            | ausente          |
| `emitDecoratorMetadata` (injeção do Nest)                                                | ligado no backend | ausente          |
| `noImplicitOverride`, `noPropertyAccessFromIndexSignature`, `noFallthroughCasesInSwitch` | ligados nos apps  | ausentes         |
| `isolatedModules`                                                                        | só nos apps       | ligado           |
| `noUncheckedIndexedAccess`                                                               | desligado         | ligado           |
| `exactOptionalPropertyTypes`                                                             | desligado         | ligado           |

Erros novos ao ligar cada opção, em quatro pacotes do backend:

| Pacote          | `noUncheckedIndexedAccess` | `exactOptionalPropertyTypes` | `isolatedModules` |
| --------------- | -------------------------- | ---------------------------- | ----------------- |
| `backend/app`   | 343                        | 135                          | 0                 |
| `inf/ait`       | 5                          | 58                           | 0                 |
| `ops/parameter` | 7                          | 2                            | 0                 |
| `shared`        | 3                          | 2                            | 0                 |

`noUncheckedIndexedAccess` e `exactOptionalPropertyTypes` são ganhos reais de rigor, mas pedem
correção de código, pacote a pacote. `isolatedModules` não gerou erro nesses quatro.

## `@stynx-nyx/eslint-config`

O perfil do STYNX tem mais regras (98 contra 24 no backend, 112 contra 41 no RAIT web), mas não
contém todas as do detran. Faltam nele:

- nos dois lados: `no-var`, `prefer-const`, `prefer-rest-params` e `prefer-spread`;
- no RAIT web: os seletores com prefixo do app e as regras próprias `rait/no-client-deadline-math` e
  `rait/no-static-token-i18n-key`.

Violações ao rodar o perfil do STYNX como está:

| Alvo                    | Principais resultados                                                                                  |
| ----------------------- | ------------------------------------------------------------------------------------------------------ |
| `backend/app`           | 135 `no-unsafe-type-assertion`, 32 das demais `no-unsafe-*`, 6 `require-idempotent-route-decorator`    |
| `backend/.../parameter` | 14 `no-unsafe-type-assertion`, 1 `require-idempotent-route-decorator`                                  |
| `backend/.../ait`       | 119 `no-unsafe-type-assertion`, 36 das demais `no-unsafe-*`, 33 `require-idempotent-route-decorator`   |
| `apps/rait/web`         | mais de 3.800 `no-unsafe-*`; parte pode vir de `@detran/ui` não estar compilado quando a medição rodou |

`stynx/require-idempotent-route-decorator` acusa rotas que já são idempotentes: o `@Action` do detran
aplica `Idempotent()`, e a regra só procura o decorador do STYNX. `boundaries/dependencies` depende de
uma lista de permissões que o detran não tem. Candidatas a adoção avulsa: `no-misused-promises` e
`stynx/no-authored-cjs`.

## Decisão que fica para o Owner (Q7 da orquestra)

Recomendação: não tornar obrigatórios os perfis do STYNX como estão. Se houver interesse em mais
rigor, começar por `isolatedModules` e `no-misused-promises` e tratar `noUncheckedIndexedAccess` como
trabalho próprio, pacote a pacote.

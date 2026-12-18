---
id: ADR-0075
title: One client per installation; the Portal tenant comes from configuration
type: adr
status: active
date: '2026-12-17'
authority: Architect
supersedes: []
superseded_by: null
---

# ADR-0075: Um cliente por instalação; o tenant do Portal vem da configuração, não do Host

## Status

Aceita em 2026-12-17. A premissa é do Owner, na mesma data: cada instalação atende um único cliente
e tem um único hostname público. Substitui em parte a emenda de 2026-12-16 da
[ADR-0067](ADR-0067-stynx-3x-adoption.md) (tenancy pública do Portal), no ponto em que o Host
escolhe o tenant. **A implementação está pendente** e é acompanhada pela issue #268; até ela entrar,
`main` continua com o comportamento da ADR-0067.

## Contexto

`portal.public_hostname` mapeia hostname público para tenant. Veio do `platform.public_hostname` do
repositório de origem, desenhado para vários órgãos na mesma instalação, cada um com o seu endereço.
As rotas públicas `/v1/portal/*` (`brand`, `services`, `manifestations`) não têm sessão, então o
tenant delas é lido do cabeçalho `Host` e procurado nessa tabela.

O Owner fixou em 2026-12-17 que essa topologia não existe no produto: há um cliente por instalação e
um hostname por instalação. Com isso a tabela guarda no máximo uma linha útil e passa a custar mais
do que entrega:

- **Não tem RLS, por desenho**, porque é lida antes de existir contexto de tenant. O papel da
  aplicação tem escrita nela, e nada limita um remapeamento de hostname (#268).
- **É lida com o papel dono**, em `PortalHostnameDirectory.reload()`, uma exceção à ADR-0002.
- **Só é carregada na subida.** Cadastrar ou desabilitar um hostname exige reiniciar as instâncias
  (OD-P22 nunca teve fonte para o intervalo de recarga).
- **Cria um requisito de implantação frágil.** O proxy precisa repassar o `Host` original e cada
  variante precisa estar cadastrada. Um erro derruba todas as rotas públicas com 421, que para o
  cidadão não se distingue de serviço fora do ar.
- **Dado operacional vira dado de banco.** O endereço da instalação é configuração de implantação e
  hoje exige um `INSERT` manual depois do DDL.

## Decisão

1. **`portal.public_hostname` deixa de existir.** A tabela, o `PortalHostnameDirectory`, a leitura
   com papel dono e a flag `DETRAN_PORTAL_HOST_RESOLUTION` são removidos. `RLS_EXEMPT_BY_DESIGN`
   fica só com `portal.brand_profile`.
2. **O tenant do Portal é configuração da instalação.** Uma variável obrigatória fora dos perfis
   locais (nome de trabalho: `DETRAN_PORTAL_TENANT_ID`) nomeia o tenant das rotas públicas. A
   aplicação recusa a subida se ela faltar ou não corresponder a um tenant ativo. Nos perfis locais
   o padrão continua `LOCAL_TENANT_ID`.
3. **O Host não escolhe mais o tenant.** O `resolveHost` de
   `StynxTenancyModule.forRoot({ publicTenant })` devolve o tenant configurado para todo caminho
   `/v1/portal/*` e `undefined` para os demais, como hoje.
4. **Conferência opcional do Host.** Quando a instalação declara o seu hostname público (nome de
   trabalho: `DETRAN_PORTAL_PUBLIC_HOST`), um `Host` diferente responde 421
   `PORTAL.TENANT_UNRESOLVED`. Sem a declaração, o `Host` não é examinado. O código de erro e o
   status ficam os mesmos do contrato atual.
5. **O que não muda.** `X-Tenant-Id` diferente do tenant do Portal em rota pública responde 403
   `PORTAL.SESSION_TENANT_MISMATCH`. Cidadão verificado de outro tenant recebe 403 na manifestação.
   Tenant inativo responde 403 `TENANT_ACCESS_DENIED`. O limite de taxa das rotas públicas é contado
   no tenant do Portal. O ator nominal continua o da ADR-0067.
6. **`portal.brand_profile` fica.** É dado de produto, uma linha para o tenant do Portal, lido sem
   sessão. A concessão ao papel da aplicação passa a ser só `SELECT` (#268).

## Consequências

- **Sai um pré-requisito de implantação.** O item 1 de "Antes de implantar" do relatório de adoção
  (cadastrar o hostname e repassar o Host) é trocado por definir uma variável. Trocar o endereço da
  instalação não toca o banco.
- **Um erro de configuração aparece na subida**, não na primeira requisição de um cidadão.
- **Vários órgãos com endereços distintos na mesma instalação deixam de ser possíveis** sem uma nova
  ADR. É a consequência direta da premissa do Owner.
- **Contrato.** `portal-route-contract.md` §5 e §11 e `portal-frontends.md` passam a descrever o
  tenant por configuração. Nenhum cliente muda: o tenant nunca foi enviado pelo navegador.
- **Testes a reescrever na implementação:** `portal-public-tenancy.e2e.spec.ts`,
  `portal-identity.e2e.spec.ts`, `portal-rls.integration.spec.ts`, `tools/rls-ddl/tests` e o seed
  `70-fixtures-portal.sql`. Os casos de Host não mapeado viram casos de Host diferente do declarado.
- **Banco já aplicado.** A remoção é um `DROP TABLE` idempotente no DDL; não há dado a preservar,
  porque o conteúdo passa a ser a configuração.

## Ponto aberto: o que é um tenant

**Fechado em 2026-12-17** pela [ADR-0076](ADR-0076-tenant-is-an-accredited-entity.md): o tenant é o
credenciado. O texto abaixo é o registro de como a pergunta surgiu.

Esta decisão vale para qualquer resposta, porque só depende de haver um tenant do Portal por
instalação. Mas a premissa do Owner veio acompanhada de "os tenants são as clínicas e,
eventualmente, outros credenciados", e os registros vigentes dizem outra coisa:

- [ADR-0002](ADR-0002-unified-backend-modular-monolith.md): "Tenancy (UF DETRANs)".
- [ADR-0064](ADR-0064-configurable-integration-drivers.md), decisão Q-a de 2026-12-16: "o tenant é
  esse DETRAN".
- O DDL: `ch.clinic` é uma linha dentro de um tenant (`tenant_id`, código e CNPJ únicos por tenant),
  e o tenant das fixtures é "DETRAN-AM".

Se as clínicas forem tenants, falta dizer a que tenant pertencem os dados que não são de clínica
(Portal, infrações, sinistros, operações de campo) e como a clínica deixa de ser linha de `ch`. A
pergunta está em OD-A75-001 e não é decidida aqui.

## Alternativas descartadas

- **Manter a tabela e só tirar a escrita do papel da aplicação.** Resolve o risco da #268, mas mantém
  o requisito do proxy, a leitura com papel dono e a recarga só na subida, para guardar uma linha.
- **RLS por tenant na tabela.** Não funciona: a consulta acontece para descobrir o tenant.
- **Ler `X-Forwarded-Host`.** Troca um cabeçalho frágil por outro, forjável fora de um proxy
  confiável.

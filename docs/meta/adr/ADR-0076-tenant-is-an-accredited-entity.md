---
id: ADR-0076
title: A tenant is an accredited legal entity; the DETRAN is the master tenant
type: adr
status: active
date: '2026-12-17'
authority: Architect
supersedes: []
superseded_by: null
---

# ADR-0076: Tenant é um credenciado com CNPJ próprio; o DETRAN é o tenant-mestre

## Status

Aceita em 2026-12-17. A definição e as quatro respostas que a completam (OD-A76-001 a 004) são do
Owner, na mesma data, e fecham a OD-A75-001. Substitui em parte a
[ADR-0002](ADR-0002-unified-backend-modular-monolith.md) ("Tenancy (UF DETRANs)") e precisa a
decisão Q-a da [ADR-0064](ADR-0064-configurable-integration-drivers.md): o DETRAN continua sendo um
tenant, o tenant-mestre, e os órgãos de trânsito continuam sendo escopos de agência dentro dele.
**Nenhum código, DDL ou teste muda aqui.** A migração do modelo pede plano próprio; até lá `main`
continua com um tenant por instalação.

## Decisão do Owner

> TENANT é um dos usuários de personalidade jurídica independente do DETRAN, credenciado para
> prestar ou intermediar serviços com o público, como por exemplo clínicas de avaliação médica e
> psicológica; municípios e companhias de trânsito, no caso de Informe; CFCs, emplacadoras,
> depósitos, etc.

Junto com a [ADR-0075](ADR-0075-portal-tenant-from-installation-config.md), o vocabulário fica:

| Termo             | Significado                                                                                               |
| ----------------- | --------------------------------------------------------------------------------------------------------- |
| Instalação        | Uma implantação do produto, com um hostname público. Atende um cliente.                                   |
| Cliente           | O DETRAN daquela instalação.                                                                              |
| Tenant-mestre     | O tenant do próprio DETRAN, um por instalação. Guarda o que é do órgão e é o tenant do Portal.            |
| Tenant            | Pessoa jurídica distinta do DETRAN, credenciada para prestar ou intermediar serviços. Um CNPJ, um tenant. |
| Credenciamento    | O vínculo que dá ao tenant um único tipo de serviço: clínica, CFC, emplacadora, depósito.                 |
| Escopo de agência | Município ou companhia de trânsito, dentro do tenant-mestre (`traffic_agency_id`). Não é tenant.          |

## O que o repositório tem hoje

Medido em `main` (`783baf70`):

- **Um tenant por instalação, e ele é o DETRAN.** As fixtures têm um tenant, "DETRAN-AM". Todas as
  tabelas de domínio levam `tenant_id` e RLS por tenant (66 arquivos de DDL), então hoje a RLS
  separa instalações que nunca dividem um banco, e não separa credenciados.
- **A clínica é uma linha.** `ch.clinic` tem `tenant_id`, e código e CNPJ únicos por tenant.
  `clinic_id` aparece 38 vezes no DDL como escopo dentro do tenant. A separação entre clínicas é
  feita por política de aplicação, não por RLS.
- **O órgão autuador é um escopo.** `traffic_agency_id` e as tabelas `ops.agency_*` aparecem 101
  vezes no DDL como recorte dentro do tenant, como a ADR-0064 Q-a registrou em 2026-12-16.
- **CFC, emplacadora e depósito não existem** como entidade em nenhum domínio.
- **A documentação do PEC já fala como o Owner.** `APP.md` descreve o Gestor DETRAN como "único
  ator com alcance cross-tenant" e o Admin Clínica com "troca de tenant no escopo da clínica". O
  porte para cá achatou isso num tenant só.
- **`auth.memberships` já é N para N** entre usuário e tenant, o que a definição nova exige.

## Consequências

- **A RLS passa a ter trabalho real.** O isolamento entre credenciados vira garantia de banco em
  vez de filtro de aplicação. É o ganho principal.
- **O dado do cidadão atravessa tenants.** Um condutor faz exame numa clínica, é autuado no
  tenant-mestre e consulta tudo no Portal. As projeções do Portal e do Dashboard e a supervisão do
  DETRAN passam a ler mais de um tenant, o que hoje não existe sob RLS.
- **Tamanho.** É uma mudança de modelo de dados com migração, concentrada em `ch`. Não cabe em
  correção pontual e precisa de plano, ensaio e ADR própria.

## Respostas do Owner (2026-12-17)

1. **OD-A76-001: o DETRAN é o tenant-mestre.** Cada instalação tem um tenant do próprio DETRAN. Ele
   guarda o que é do órgão (Portal, julgamento do RAIT, painéis, parâmetros) e é o "tenant do
   Portal" da ADR-0075.
2. **OD-A76-002: um CNPJ, um tenant.** Um CNPJ não pode ter mais de um tipo de credenciamento.
   Tipos diferentes são CNPJs diferentes e, portanto, tenants diferentes.
3. **OD-A76-003: municípios e companhias de trânsito continuam sendo escopo de agência**, não
   tenants. A fiscalização feita pelo próprio DETRAN fica no tenant-mestre. Esta resposta prevalece
   sobre a menção a municípios na definição citada acima, e mantém o recorte por
   `traffic_agency_id` da ADR-0064 Q-a.
4. **OD-A76-004: um credenciado não enxerga nada do cidadão atendido por outro**, salvo regra
   expressa por tipo de serviço.

## O que as respostas implicam para a migração

- **O tenant de hoje vira o tenant-mestre.** O tenant único de cada instalação já é o DETRAN. Nada
  do que é do órgão muda de dono: Portal, RAIT, infrações, sinistros, campo e painéis ficam onde
  estão.
- **A mudança se concentra em `ch` (PEC).** Cada clínica passa de linha de `ch.clinic` a tenant, e
  os dados clínicos passam a pertencer ao tenant da clínica. `clinic_id` (38 ocorrências no DDL)
  muda de papel; `traffic_agency_id` (101) não muda.
- **`auth.tenants` ganha o que falta:** CNPJ obrigatório e único para credenciados, tipo de
  credenciamento e a marca de tenant-mestre, um por instalação.
- **CFC, emplacadora e depósito** entram como tenants novos quando os seus domínios existirem.
- **Leitura entre tenants fica restrita a dois casos:** a supervisão do DETRAN, a partir do
  tenant-mestre, e as projeções do Portal e do Dashboard. Fora deles, só por regra expressa de tipo
  de serviço.
- **Dado de referência e integrações nacionais** (parâmetros, catálogo normativo, conexões da
  ADR-0064) ficam no tenant-mestre. O item transmitido ao RENACH é da clínica; a conexão é da
  instalação.

## Alternativas descartadas

- **Manter "tenant é o DETRAN" e chamar o credenciado por outro nome.** Contraria a decisão do Owner
  e mantém o isolamento entre credenciados fora do banco.
- **Tornar tenants os municípios e as companhias de trânsito.** Descartada pelo Owner na resposta
  3: seguem como escopo de agência no tenant-mestre.

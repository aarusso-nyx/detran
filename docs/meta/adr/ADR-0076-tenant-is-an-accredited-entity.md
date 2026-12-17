---
id: ADR-0076
title: A tenant is an accredited legal entity, not the DETRAN
type: adr
status: active
date: '2026-12-17'
authority: Architect
supersedes: []
superseded_by: null
---

# ADR-0076: Tenant é um credenciado com personalidade jurídica própria, não o DETRAN

## Status

Aceita em 2026-12-17 quanto à definição, que é do Owner e fecha a OD-A75-001. Substitui em parte a
[ADR-0002](ADR-0002-unified-backend-modular-monolith.md) ("Tenancy (UF DETRANs)") e a decisão Q-a
da [ADR-0064](ADR-0064-configurable-integration-drivers.md) ("o tenant é esse DETRAN e os órgãos de
trânsito são os escopos de agência"). **Nenhum código, DDL ou teste muda aqui.** A migração do
modelo depende das perguntas OD-A76-001 a 004 e de um plano próprio; até lá `main` continua com um
tenant por instalação.

## Decisão do Owner

> TENANT é um dos usuários de personalidade jurídica independente do DETRAN, credenciado para
> prestar ou intermediar serviços com o público, como por exemplo clínicas de avaliação médica e
> psicológica; municípios e companhias de trânsito, no caso de Informe; CFCs, emplacadoras,
> depósitos, etc.

Junto com a [ADR-0075](ADR-0075-portal-tenant-from-installation-config.md), o vocabulário fica:

| Termo          | Significado                                                                                   |
| -------------- | --------------------------------------------------------------------------------------------- |
| Instalação     | Uma implantação do produto, com um hostname público. Atende um cliente.                       |
| Cliente        | O DETRAN daquela instalação. Não é um tenant entre os outros.                                 |
| Tenant         | Pessoa jurídica distinta do DETRAN, credenciada para prestar ou intermediar serviços.         |
| Credenciamento | O vínculo que dá ao tenant um tipo de serviço: clínica, CFC, emplacadora, depósito, autuador. |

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

- **A RLS passa a ter trabalho real.** O isolamento entre clínicas, e entre municípios autuadores,
  vira garantia de banco em vez de filtro de aplicação. É o ganho principal.
- **O DETRAN precisa de um lugar.** O STYNX exige `tenantId` em toda transação do caminho da
  requisição, e há dados que não são de nenhum credenciado: Portal, julgamento do RAIT, painéis,
  parâmetros, catálogo normativo. A ADR-0075 já fala em "tenant do Portal"; quem ele é está na
  OD-A76-001.
- **`clinic_id` e `traffic_agency_id` mudam de papel.** Onde hoje recortam dentro do tenant, passam
  a coincidir com o tenant ou a desaparecer. São 139 ocorrências no DDL, mais blueprints,
  contratos e políticas.
- **O dado do cidadão atravessa tenants.** Um condutor faz exame numa clínica, é autuado por um
  município e consulta tudo no Portal. As projeções do Portal e do Dashboard, e a supervisão do
  DETRAN, passam a ler vários tenants, o que hoje não existe sob RLS.
- **Dado de referência deixa de ser por tenant.** Parâmetros, tabelas normativas e catálogo de
  papéis valem para a instalação inteira.
- **Integrações nacionais.** As conexões da ADR-0064 e o outbox da ADR-0073 são por tenant. Com
  tenant igual a credenciado, a conexão com RENACH ou RENAEST é da instalação e o item transmitido é
  do credenciado.
- **Tamanho.** É uma mudança de modelo de dados em todos os domínios, com migração. Não cabe em
  correção pontual e precisa de plano, ensaio e ADRs por domínio.

## Perguntas abertas ao Owner

Registradas em `open-decisions-rait.md`:

- **OD-A76-001.** A que tenant pertencem os dados do próprio DETRAN? A proposta do Architect é um
  tenant reservado do órgão por instalação, que não é credenciado, guarda o que é do DETRAN e é o
  "tenant do Portal" da ADR-0075.
- **OD-A76-002.** Uma pessoa jurídica com dois credenciamentos (por exemplo, clínica e CFC) é um
  tenant com dois tipos ou são dois tenants?
- **OD-A76-003.** Os órgãos autuadores (municípios, companhias de trânsito) deixam de ser
  `traffic_agency_id` dentro de um tenant e passam a ser tenants? E a fiscalização feita pelo
  próprio DETRAN, fica no tenant do órgão?
- **OD-A76-004.** O que um credenciado enxerga do cidadão atendido por outro credenciado? A proposta
  é nada, salvo regra expressa por tipo de serviço.

## Alternativas descartadas

- **Manter "tenant é o DETRAN" e chamar o credenciado por outro nome.** Contraria a decisão do Owner
  e mantém o isolamento entre credenciados fora do banco.
- **Mudar o modelo já, sem as respostas.** As quatro perguntas mudam o desenho de tabelas em todos os
  domínios.

# 01 — Brief e regra de isenção

## O que deve ser construído

Um **serviço simulador (mock) do RENAINF** — o módulo de infrações de trânsito do Sistema RENAVAM,
operado pelo SERPRO — que responda, com o mesmo protocolo e as mesmas regras do sistema real, a
**todas** as consultas, transações e trocas de arquivo descritas no _Manual RENAINF (Transacional),
Usuário DETRAN, versão 11.5.0, junho/2026_ (250 páginas, em `fonte/`).

O simulador existe para que sistemas estaduais (de órgão autuador e de DETRAN) possam ser
**desenvolvidos e homologados** contra ele antes de chegarem ao ambiente do SERPRO. Ele faz o papel
de tudo o que está do outro lado da linha:

- a **BINIT** (base nacional de infrações), que recebe, critica, registra e responde;
- a **BIN** e a **BINCO** (bases de veículos e de condutores), que a BINIT consulta;
- o **SNE**, a **CDT**/Portal e a **SENATRAN**, que disparam eventos para dentro do RENAINF;
- as **outras UFs** (órgão autuador de outro estado, UF de jurisdição do veículo, UF de habilitação
  do condutor, UF de arrecadação), que recebem e confirmam as transações propagadas;
- o **processamento batch** do SERPRO (arquivos PA, CO/CD/CE, MC, CS, BT e de imagens).

O sistema em teste — chamado aqui **SUT** — pode ocupar **qualquer** dos papéis de UF (item 5 de
`02-dominio.md`). O simulador tem de servir a todos eles, inclusive a dois ao mesmo tempo.

## Regra de isenção (inegociável)

O simulador vale como referência de homologação **porque** é construído a partir do manual, por
quem não conhece os sistemas que serão testados contra ele. Portanto:

1. **A única fonte normativa é o PDF** em `fonte/Manual-Renainf-Transacional-v11.5.0-20260616.pdf`.
   Tudo o mais neste pacote é derivado dele. **Em divergência entre qualquer arquivo deste pacote e
   o PDF, vale o PDF** — e a divergência deve ser registrada (§6 de `11-plano-de-trabalho.md`).
2. **Nenhum código, contrato, esquema, teste ou simulador pré-existente** dos produtos que usarão
   este mock pode ser lido, copiado ou usado como referência. Se a equipe implementadora tiver
   acesso a algum repositório desses produtos, deve ignorá-lo. Este pacote foi preparado para ser
   suficiente sozinho.
3. **Onde o manual cala, contradiz-se ou erra**, o simulador não adivinha em silêncio: segue uma
   **decisão escrita** em `05-decisoes-do-mock.md`, identificada (`D-…`), justificada e — quando há
   mais de uma leitura defensável — **configurável por perfil**. Decisão nova que a equipe precise
   tomar segue o mesmo rito.
4. **Nada de conveniência para o SUT.** O simulador não relaxa crítica, não aceita campo fora de
   posição, não "entende o que o cliente quis dizer". Um mock leniente homologa defeito.
5. **Toda regra implementada aponta para a sua origem**: um identificador de item do manual
   (`TR416-CONS-07`), uma página, um código de retorno ou uma decisão `D-…`. Regra sem origem não
   entra.

## O que o pacote contém

| Caminho               | Conteúdo                                                                                                                                                                                   | Natureza                                |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------- |
| `fonte/`              | O PDF, o texto de cada página (`paginas/p001…p250.txt`), os capítulos gerais transcritos (`capitulos/`) e 43 figuras recortadas (`figuras/`), entre elas a matriz e o fluxograma de pertinência | **normativo** (PDF) e transcrição literal |
| `transacoes/`         | Um arquivo por transação (`TR-401.md` … `TR-959.md`): objetivo, fluxo, consistências, observações, layouts e códigos de retorno, com identificador e página em cada item                     | transcrição literal                     |
| `arquivos-batch/`     | Um arquivo por tipo de arquivo batch (`ARQ-PA.md` …)                                                                                                                                       | transcrição literal                     |
| `dados/`              | Os mesmos conteúdos em JSON/CSV para consumo por programa: layouts, dicionário, códigos de retorno, tabelas, pertinência, fluxos, errata                                                    | derivado mecânico e derivado manual     |
| `especificacao/`      | Este conjunto de documentos (01 a 12): o que o manual não diz e o mock precisa — transporte, decisões, arquitetura, controle, dados-semente, conformidade, plano                            | **prescritivo para o mock**             |
| `conformidade/`       | Catálogo de casos de teste e vetores de mensagem                                                                                                                                           | prescritivo para o mock                 |
| `anexos/`             | Tabelas oficiais fornecidas à parte (Tabela de Infrações, Tabela de Órgãos Autuadores)                                                                                                     | normativo, quando presentes             |

Ordem de leitura recomendada: `README.md` → 01 → 02 → 03 → 04 → 05 → 06 → 07 → 08 → 09 → 10 → 11 → 12, e
só então os capítulos de `transacoes/` conforme o pacote de trabalho.

## Três camadas de verdade — não as misture

- **Literal** (`fonte/`, `transacoes/`, `arquivos-batch/`, `dados/layouts/`, `dados/dicionario.json`,
  `dados/codigos-retorno.json`, `dados/tabelas.json`): o que o manual diz, com os erros do manual.
- **Efetivo** (`dados/layouts-efetivos/`, `dados/errata-layouts.json`, `dados/grupos-repetidos.json`,
  `dados/fluxos.json`, `dados/pertinencia.json`): o literal mais correções e interpretações
  **declaradas**. É o que o código consome.
- **Convenção do mock** (`especificacao/`): o que o manual não define e foi decidido para que o
  simulador exista (HTTP, relógio, mundos, contrapartes simuladas, dados-semente).

O relatório de conformidade do simulador (§8 de `10-conformidade.md`) deve dizer, para cada
comportamento, de qual camada ele vem.

## Limites conhecidos

- O manual **não descreve o transporte** (rede, sessão, autenticação, codificação de caracteres).
  O transporte do mock é convenção (`03-protocolo.md`); adaptadores devem isolar essa camada.
- Não há informação sobre o **ambiente de homologação do SERPRO**. Passar no mock **não** substitui
  a homologação oficial; reduz o que sobra para ela.
- O **Manual Batch RENAINF** e os manuais do **RENAVAM** e do **RENACH** não estão disponíveis. O que
  depende deles está listado em `12-lacunas-e-pendencias.md` e é coberto por dados sintéticos ou por
  _stub_ declarado.
- A **Tabela de Infrações** e a **Tabela de Órgãos Autuadores** são anexos do pacote (`anexos/`). Se
  ainda não estiverem na pasta quando a implementação começar, usar a semente mínima de
  `08-dados-de-referencia-e-semente.md` e trocar pelos anexos sem alterar código.

## Critério de aceitação do produto

O simulador está pronto quando:

1. todas as mensagens de largura fixa de `dados/layouts-efetivos/` são codificadas e decodificadas sem perda;
2. todas as transações de `dados/fluxos.json` marcadas `ativa` respondem conforme o capítulo
   correspondente, e as demais respondem como `05-decisoes-do-mock.md` manda;
3. o catálogo de `conformidade/` passa integralmente, em um único contêiner, a partir de uma base
   vazia;
4. cada crítica implementada tem origem rastreável e teste;
5. o relatório de divergências em relação ao manual está escrito e vazio de itens não decididos.

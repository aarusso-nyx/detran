# Pacote de especificação — simulador (mock) do RENAINF

Este pacote contém **tudo** o que uma equipe precisa para construir, sem nenhum outro contexto, um
serviço que simule o RENAINF — consultas, transações, eventos e arquivos batch — a partir do
_Manual RENAINF (Transacional), Usuário DETRAN, versão 11.5.0 (junho/2026)_ do SERPRO.

**Regra que governa tudo:** o simulador é implementado **a partir do manual**, não de código ou de
simuladores existentes. O PDF em `fonte/` é a única fonte normativa; **em divergência com qualquer
arquivo deste pacote, vale o PDF**. Leia `especificacao/01-brief-e-isencao.md` antes de qualquer
coisa.

## Por onde começar

| Ordem | Documento                                             | Para quê                                                             |
| ----: | ----------------------------------------------------- | -------------------------------------------------------------------- |
|     1 | `especificacao/01-brief-e-isencao.md`                 | o que construir, a regra de isenção, critério de aceitação           |
|     2 | `especificacao/02-dominio.md`                         | o que é o RENAINF: sistemas, chaves, ciclo de vida, papéis de UF     |
|     3 | `especificacao/03-protocolo.md`                       | a mensagem de largura fixa (normativo) e o transporte HTTP (convenção) |
|     4 | `especificacao/04-pertinencia-e-exigibilidade.md`     | em que ordem os comandos são aceitos; quando a multa é exigível      |
|     5 | `especificacao/05-decisoes-do-mock.md`                | o que o manual não diz ou diz errado, e o que o simulador faz        |
|     6 | `especificacao/06-arquitetura-e-stack.md`             | PostgreSQL + Node.js + Next.js em um contêiner; modelo de dados      |
|     7 | `especificacao/07-api-de-controle-e-cenarios.md`      | mundos, relógio, robôs, gatilhos, falhas, inspeção, cenários         |
|     8 | `especificacao/08-dados-de-referencia-e-semente.md`   | tabelas, anexos oficiais, BIN/BINCO/SNE sintéticos                   |
|     9 | `especificacao/09-arquivos-batch.md`                  | PA, CO/CD/CE, MC, CS, BT, imagens                                    |
|    10 | `especificacao/10-conformidade.md`                    | catálogo de testes e relatório                                       |
|    11 | `especificacao/11-plano-de-trabalho.md`               | pacotes de trabalho, papéis, definição de pronto                     |
|    12 | `especificacao/12-lacunas-e-pendencias.md`            | documentos ausentes e perguntas ao SERPRO                            |

## Mapa do pacote

```
fonte/
  Manual-Renainf-Transacional-v11.5.0-20260616.pdf   ← NORMATIVO
  paginas/p001.txt … p250.txt        texto de cada página (pdftotext -layout)
  capitulos/CAP-*.md                 capítulos gerais transcritos (visão geral, exigibilidade, rateio, repasse,
                                     pontuação, melhores práticas, histórico de versões, dicionário, códigos, tabelas)
  figuras/                           43 figuras: 39 de fluxo (transações e arquivos) e 4 de pertinência (fluxograma e matriz)
transacoes/TR-401.md … TR-959.md     32 capítulos de transação, com identificador e página em cada item
arquivos-batch/ARQ-*.md              6 capítulos de arquivo batch
dados/
  layouts/                           132 layouts LITERAIS (com os erros do manual)
  layouts-efetivos/                  os mesmos com a errata aplicada, tamanho total e grupos repetidos  ← o código lê estes
  errata-layouts.json                34 erros do manual e a correção adotada
  grupos-repetidos.json              10 retornos de tamanho variável
  dicionario.json                    209 verbetes do dicionário de dados
  codigos-retorno.json               402 códigos de retorno, com explicação e onde são usados
  tabelas.json                       25 tabelas do apêndice
  codigos-comunicacao.json           códigos de 2 posições da parte fixa (p. 244–246), transcritos à mão
  transacoes/*.json                  cada capítulo em JSON (itens com id, mensagens, códigos)
  pertinencia.json                   matriz 16×15, exceções, fluxograma e regra de exigibilidade (transcrição MANUAL de imagens)
  fluxos.json                        quem envia o quê a quem, por transação
  cruzamento-layout-dicionario.json  elementos sem verbete e divergências layout × dicionário
  rastreabilidade-itens.csv          825 itens identificados do manual (id, página, texto), inclusive notas de layout
  indice.json                        índice dos capítulos
especificacao/01…12                  PRESCRITIVO para o simulador
conformidade/
  vetores-codec.json                 129 vetores de mensagem (construídos; os 2 layouts CSV de imagens ficam de fora)
  casos-por-codigo-de-retorno.json   659 casos (um por código de cada transação/arquivo)
  casos-por-item-do-manual.json      772 casos (um por item identificado)
  casos-matriz-de-pertinencia.json   240 casos (um por célula)
semente/minima/*.csv                 dados sintéticos mínimos (participantes, órgãos, infrações, veículos, condutores)
anexos/                              tabelas oficiais (a fornecer; tratadas como existentes)
  FONTES-COMPLEMENTARES.md           o que já foi localizado, pendências reavaliadas, roteiro de pesquisa
  complementares/                    MBFT (infrações), CTB, resoluções e portarias, municípios, WS Denatran — ver PROCEDENCIA.md
```

## Identificadores

| Forma              | Significa                                                                                          |
| ------------------ | -------------------------------------------------------------------------------------------------- |
| `TR416-CONS-07`    | 7º item de **Consistências** do capítulo da transação 416 (também `OBJ`, `FLX`, `OBS`; `NLAY` = nota de layout, `NCOD` = nota da tabela de códigos, `NOUT` = outras) |
| `ARQ-PA-CONS-01`   | idem, capítulo do arquivo PA                                                                       |
| `CAP-08`           | capítulo geral (`fonte/capitulos/CAP-08-melhores-praticas.md`)                                     |
| `TR412-RT02`       | layout da mensagem RT02 da 412 (`dados/layouts-efetivos/TR412-RT02.json`)                          |
| `ERR-nn`           | item da errata de layouts                                                                          |
| `D-PROT-nn`, `D-LAY-nn`, `D-NEG-nn`, `D-ARQ-nn` | decisão do mock (doc. 05)                                             |
| `DIV-nn`           | divergência entre matriz, fluxograma e texto (doc. 04)                                             |
| `P-nn`             | lacuna ou pendência (doc. 12)                                                                      |
| `WP-nn`            | pacote de trabalho (doc. 11)                                                                       |
| `CT-…`             | caso de teste (doc. 10 e `conformidade/`)                                                          |

## Natureza de cada parte

- **Literal** — transcrição do manual, mecânica, com página em cada item. Pode conter erro de
  extração: confira no PDF o que for implementar.
- **Efetivo** — literal + correções declaradas. É o que o código consome.
- **Prescritivo** — convenções e decisões para o simulador existir; não descreve o SERPRO.

## Avisos

1. As páginas 247–250 (fluxograma e matriz de pertinência) são **imagens**; `dados/pertinencia.json`
   foi transcrito à mão e deve ser reconferido antes de implementar (WP-02).
2. O transporte HTTP, o relógio controlável, os mundos, os robôs e a API de controle **não existem
   no RENAINF real**. Um adaptador deve isolar o transporte.
3. Passar no simulador não substitui a homologação no SERPRO.
4. Nenhum dado real de pessoa ou veículo pode ser carregado no simulador.
5. As tabelas oficiais de Infrações e de Órgãos Autuadores entram em `anexos/`; enquanto não
   estiverem lá, valem as amostras sintéticas de `semente/minima/`.

## Como este pacote foi produzido

Extração por coordenadas do PDF (`pdftotext -tsv`), classificação por tipografia (capítulo, seção,
cabeçalho de tabela, célula), montagem dos layouts por âncoras de coluna e validação de
contiguidade de posições — que revelou a maior parte dos 34 erros da errata. Matriz, fluxograma e figuras de fluxo
foram lidos visualmente. Os documentos de `especificacao/` foram escritos a partir desse material e
do PDF, sem consulta a nenhuma base de código.

# 12 — Lacunas e pendências

> Fontes oficiais já localizadas que reduzem estas pendências, a reavaliação de cada uma e o roteiro de
> pesquisa estão em `anexos/FONTES-COMPLEMENTARES.md`.

O que o manual não traz, o que depende de documento que não temos, e as perguntas a levar ao
SERPRO/SENATRAN. Cada item diz como o simulador se comporta **enquanto** a resposta não vem.

## 1. Documentos ausentes

| Id    | Documento                                              | O que depende dele                                                                                   | Enquanto não chega                                           |
| ----- | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| P-01  | **Tabela de Infrações** (oficial)                      | existência, desdobramento, responsável, pontos, faixa de valor, medição, vigência, auto-suspensiva   | amostra sintética (doc. 08); **previsto** em `anexos/`       |
| P-02  | **Tabela de Órgãos Autuadores** (oficial)              | existência, UF, delegação de repasse, integração direta                                              | amostra sintética; **previsto** em `anexos/`                 |
| P-03  | **Manual Batch RENAINF**                               | versões batch das transações (modalidade 5); demais arquivos                                         | fora do escopo (`D-ARQ-05`)                                  |
| P-04  | Manual do **RENAVAM**                                  | transação 959 (layout com erro, `ERR-04`); 912; estrutura da BIN; tabelas de marca/modelo, tipo, cor | BIN sintética; 959 pelo capítulo deste manual                |
| P-05  | Manual do **RENACH**                                   | 407, 425, 437; estrutura da BINCO; regras de bloqueio                                                | só o que está nos capítulos (`D-NEG-24`)                     |
| P-06  | Especificação de **transporte** e de segurança da rede | sessão, autenticação, codificação, tempos, retransmissão                                             | convenção HTTP do doc. 03, parte B                           |
| P-07  | Roteiro e ambiente de **homologação do SERPRO**        | massa de dados, casos exigidos, critérios                                                            | catálogo do doc. 10                                          |
| P-08  | Tabela de **municípios** (TOM), de **clientes**, de **bancos**, de **países do veículo** | críticas de existência                                                                       | amostras/aceitação ampla (doc. 08 §2)                        |
| P-09  | Tabela de **Delegação do Repasse Financeiro**          | 362; A43                                                                                             | coluna na tabela de órgãos                                   |

## 2. Transações e mensagens sem definição

| Id    | Item                                                                                               | Situação                                                               |
| ----- | -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| P-10  | Transação **417** (informa ocorrência à UF de habilitação do real infrator)                        | citada na matriz (p. 250) e no dicionário (p. 177); sem capítulo       |
| P-11  | Transação **912** (consulta à base estadual)                                                       | citada nas p. 12, 78, 193, 212–213; sem capítulo. Layout obtido do Manual RENAVAM de 2019, cópia não oficial (`anexos/complementares/renavam/TR-912.json`) |
| P-12  | EV02 das 418, 420 e 421                                                                            | o manual dá um layout único "EV01/EV02"; assumido idêntico             |
| P-13  | Mensagens da base nas 430/431/432 "através de um EV01"                                             | mesmo layout do EV01 da origem; assumido                               |
| P-14  | Relatório sumário do arquivo CO; envio mensal da Tabela de Infrações                               | sem layout                                                             |
| P-15  | Nome do arquivo de **retorno** de imagens                                                          | `D-ARQ-07`                                                             |

## 3. Perguntas ao SERPRO

Protocolo

1. Qual a codificação de caracteres das mensagens e dos arquivos (EBCDIC na origem? ISO-8859-1 nos
   _gateways_)? Há restrição a minúsculas e acentos? (`D-PROT-01`)
2. Nas mensagens originadas pela base (EV02 e EV01 das 415/418/419/423/432), `UF-origem-transação` é
   `BR`? O sequencial é o da base? (`D-PROT-03`)
3. "Para algumas transações quando a Chave se repetir…": quais transações? O conteúdo é comparado?
   (`D-PROT-05`)
4. As posições 33–34 da parte fixa seguem a tabela de comunicação das p. 244–246? (`D-PROT-12`)
5. Há ordem definida entre as críticas quando mais de uma se aplica? (`D-PROT-11`)
6. O limite de 535 bytes vale para o RT07 da 408 (920 bytes com 17 ocorrências)? (`D-PROT-10`)
7. Quantas vezes e com que intervalo a base reenvia uma assíncrona não respondida? (`D-PROT-08`)
8. Qual código de comunicação é devolvido para parte fixa inválida, tamanho divergente e transação
   desativada (430/431)? (`D-PROT-02`, `D-NEG-11`)

Pertinência e regras

9. Matriz × texto: 416-02 sem NA (`Ea`); 414 só com NA (`Ic`); janela da 418 (linha P × fluxograma
   × texto). Qual prevalece? (`D-NEG-04`, `06`, `07`)
10. Como ler a coluna b (defesa em trânsito) da matriz? (`D-NEG-27`)
11. Qual código de retorno a base devolve quando o comando não é pertinente e não há código
    específico — em particular, comandos sobre **registro cancelado**? (`D-NEG-02`)
12. A célula `Db`, em vermelho: o que mudou?
13. O quadro de exceções cita a coluna "p"; é "o"?
14. Tipos de ocorrência 17, 18, 20 e 21: origens e UFs permitidas? Origens 6 (CONTRAN) e 7
    (SENATRAN): em quais tipos? (`D-NEG-05`)
15. Tolerância da 414: R$ 0,50 ou R$ 0,005? (`D-NEG-10`)
16. Código de retorno para placa amarela na 411? (`D-NEG-14`)
17. O código 274 (real infrator com suspensão/cancelamento ativo) existe na tabela geral mas não na
    lista da 418: é devolvido pela 418?
18. 433: qual o limite "XX" de registros de histórico? (`D-NEG-21`)
19. 418 fluxo 2: as UFs respondem com RT02 ou com RT01/RT02? (`D-NEG-20`)
20. 422 e 432: as figuras divergem do texto quanto a origem e siglas. Vale o texto? (`D-NEG-19`)
21. 405: a figura mostra EV02/RT03; a consulta propaga algo? (`D-NEG-18`)

Layouts (errata — `dados/errata-layouts.json`)

22. Confirmar as 28 correções de posição/tamanho/formato, em especial:
    `ERR-04` (959-EV01, CPF de 11 em 10 posições), `ERR-11` e `ERR-12` (bloco SNE duplicado nas
    421-RT02/RT03 e 423-EV01), `ERR-18` (registros do arquivo CS com 51, 78 e 59 posições),
    `ERR-21` (435-RT02: nota diz 19 bytes por ocorrência, layout soma 21), `ERR-27` (959-RT03: nota diz 46,
    layout soma 43), `ERR-17` (header do arquivo CS).
23. 213 elementos de layout sem verbete no dicionário (parte deles são os `-t6`, que o preâmbulo da p. 170 dispensa de verbete) e 79 divergências de tamanho/formato entre
    layout e dicionário (`dados/cruzamento-layout-dicionario.json`): o layout prevalece? (`D-LAY-02`)
24. 425 e 437: posições e obrigatoriedade dos campos. (`D-PROT-07`)

Arquivos

25. Fim de linha e codificação dos arquivos texto; registros do BT com tamanhos diferentes.
26. "Data previamente determinada" da geração dos arquivos CD/CE; periodicidade do CS.
27. A observação da pandemia (+180 dias no vencimento do boleto de repasse) continua em vigor?

## 4. Limites do próprio pacote

| Id    | Limite                                                                                                         | Mitigação                                             |
| ----- | -------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| P-20  | Matriz e fluxograma de pertinência são **imagens**; a transcrição é manual                                     | WP-02 (dupla conferência) antes de implementar        |
| P-21  | Tabela de Códigos de Retorno da Comunicação de Dados (p. 244–246): transcrita à mão em `dados/codigos-comunicacao.json` | conferir com as páginas antes de usar |
| P-22  | 68 códigos de retorno sem texto de explicação no capítulo (só a mensagem)                                      | a mensagem é a regra; marcar na matriz de críticas    |
| P-23  | Fluxos (`dados/fluxos.json`) montados à mão a partir de texto e figuras                                        | cada ficha de transação reconfere o seu fluxo         |
| P-24  | Tabelas compostas das p. 240–243 (tipo × origem, tipo × UF) saíram com células fundidas em `dados/tabelas.json` | usar a versão do capítulo 416 (`transacoes/TR-416.md`) e o PDF |
| P-25  | Os dois layouts CSV do arquivo de imagens foram refeitos à mão (p. 166); `FotoBase64` tem tamanho "Indeterminado" | conferir no PDF; a tabela em `arquivos-batch/ARQ-IMG.md` ainda mostra a extração original |
| P-26  | Vetores de conformidade são construídos, não capturados                                                        | substituir por capturas reais quando houver           |
| P-27  | Semente `minima` de infrações e órgãos usa códigos em formato real com valores ilustrativos                    | trocar pelos anexos oficiais                          |
| P-28  | Não há, pronta, a condição exata de cada código de retorno nem o mapa de preenchimento dos campos de retorno | é o trabalho das fichas (WP-05); o pacote entrega a matéria-prima identificada |
| P-29  | `dados/elemento-tabela.json` (qual tabela valida cada campo tabelado) não existe | WP-03 |
| P-37  | O manual cita a Portaria DENATRAN 59/2007 para o código do órgão autuador; ela foi revogada pela Portaria SENATRAN 354/2022, cujo Anexo V é a tabela vigente (5.623 códigos) | usar `anexos/complementares/portaria-354-2022/` |
| P-38  | Código de município: 4 posições no manual, 5 no Anexo III da Portaria 354/2022 | vale o manual (4) |
| P-30  | Rateio com desconto de 20%/40% ou com juros: base de cálculo dos 5% e significado de `Valor-repasse` na 414 (283/284); conteúdo do arquivo `.CE` | a Portaria DENATRAN 2/2018 (Anexos IV–VI) diz 5% sobre o **valor arrecadado** e dá a composição dos R$ 6,35 e R$ 13,30; o `.CE` segue sem fonte |
| P-31  | Calendário do repasse: "fora do prazo" (ERRO 4), "período de consolidação" (A85), data dos CD/CE, periodicidade do CS | padrão pela Portaria DENATRAN 2/2018: arquivo até o dia 10, consolidação até o dia 11, pagamento até o dia 20, registro até o último dia útil; continuam parâmetros do mundo |
| P-32  | Comando de pontuação/cancelamento à UF de habilitação: imediato (417) ou no próximo PA? | próximo PA |
| P-33  | Tipo-Registro 3 ("Informação") do arquivo PA não tem regra | doc. 09, rotina `pa`, passo 6 |
| P-34  | Formato do Código-RENAINF (tem dígito verificador?) | sequência simples de 11 dígitos |
| P-36  | Resposta da UF à 423 (e às 415/419): quem emite os 14 códigos da 423 (ex.: 038, Resposta-OA inválida), o que a base grava da resposta e o efeito sobre a 414 posterior | ficha da 423 (WP-05); até lá a base valida a resposta e, se inválida, trata como "retorno não esperado" |
| P-35  | As tabelas de layout em `transacoes/*.md` e `arquivos-batch/*.md` são a extração original; correções posteriores (413-EV02, grupos, CSV de imagens, errata) estão só em `dados/` | para layout, ler `dados/layouts-efetivos/`; para texto, os `.md` |

## 5. Como uma pendência se fecha

Chegou a resposta ou o documento: (1) arquivar a evidência em `anexos/`; (2) atualizar a decisão
`D-…` correspondente — se a resposta contraria a decisão, a decisão muda e o perfil antigo vira
`legado-<data>`; (3) atualizar casos de conformidade; (4) registrar em `registro/decisoes.md`.

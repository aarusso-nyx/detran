# 10 — Conformidade

Como se prova que o simulador faz o que o manual diz. O catálogo está em `conformidade/`; este
documento o explica e acrescenta os casos que não saem mecanicamente do manual.

## 1. O que há em `conformidade/`

| Arquivo                               | Casos | Como foi feito                                                              | O que falta a equipe fazer                                   |
| ------------------------------------- | ----: | --------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `vetores-codec.json`                  |   129 | um vetor por layout efetivo de largura fixa, gerado por um codificador independente          | nada — só passar                                             |
| `casos-por-codigo-de-retorno.json`    |   659 | um por (transação/arquivo, código de retorno) listado no manual              | preencher `preparo` e `entrada` (WP-05, WP-10)               |
| `casos-por-item-do-manual.json`       |   772 | um por item identificado (fluxo, consistência, observação, **nota de layout e de tabela de códigos**)              | classificar e, se regra, escrever o caso                     |
| `casos-matriz-de-pertinencia.json`    |   240 | um por célula da matriz, com preparo mínimo e esperado nos dois perfis       | fixar o código de retorno das células `N` sem código         |
| §3 a §7 deste documento               |   ~80 | escritos à mão                                                              | transcrever para o executor                                  |

**Os vetores não foram capturados do sistema real.** São construídos a partir dos layouts; provam
que o codec lê e escreve os layouts como estão no manual (com a errata), não que o SERPRO envia
aqueles valores. Vetores reais, quando existirem, entram em `conformidade/capturados/` e passam a
prevalecer.

## 2. Regras do catálogo

1. **Identificador estável**: `CT-…`. Caso removido deixa o id reservado.
2. **Origem obrigatória**: item do manual, página, código de retorno ou decisão `D-…`.
3. **Independência**: cada caso cria o seu mundo, fixa o relógio, monta o estado por comandos (doc.
   07, regra de ouro) e confere **bytes** do retorno — não só o código.
4. **Dois perfis**: todo caso de pertinência roda em `padrao` e em `matriz-estrita`; os demais, em
   `padrao`.
5. **Negativo também é caso**: para cada crítica, um caso em que ela **não** dispara por pouco
   (data no limite, valor na tolerância, último dia do prazo).
6. **Cobertura exigida**: 100% dos layouts de largura fixa; 100% dos códigos de retorno de cada transação **ou**
   justificativa escrita de por que o código é inalcançável; 100% das células da matriz; 100% dos
   itens classificados.

## 3. Protocolo

| Id            | Caso                                                                                       | Esperado                                                           | Origem              |
| ------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ | ------------------- |
| CT-PROT-01    | corpo com 36 bytes                                                                         | HTTP 400                                                           | doc. 03 B.2         |
| CT-PROT-02    | sequencial `000000`                                                                        | parte fixa com comunicação 49                                      | CAP-08; D-PROT-02   |
| CT-PROT-03    | código de transação `999`                                                                  | comunicação 03                                                     | D-PROT-02           |
| CT-PROT-04    | modalidade `1`; condicionalidade `3`                                                       | comunicação 04                                                     | D-PROT-02           |
| CT-PROT-05    | `Tamanho-transação` ≠ tamanho real (a mais e a menos)                                      | comunicação 53                                                     | D-PROT-02           |
| CT-PROT-06    | dia juliano `000` e `367`                                                                  | comunicação 49                                                     | dicionário p. 180   |
| CT-PROT-07    | UF-origem-transmissão ≠ UF da credencial                                                   | HTTP 403                                                           | doc. 03 B.3         |
| CT-PROT-08    | mesma chave e mesmo conteúdo, 411                                                          | mesmo RT02 e mesmo Código-RENAINF; uma só infração                 | CAP-08; D-PROT-05   |
| CT-PROT-09    | mesma chave, conteúdo diferente                                                            | comunicação 05; nada registrado                                    | D-PROT-05           |
| CT-PROT-10    | mesmo sequencial em dias julianos diferentes                                               | duas transações distintas                                          | CAP-08              |
| CT-PROT-11    | mesmo sequencial em códigos de transação diferentes                                        | duas transações distintas                                          | dicionário p. 192   |
| CT-PROT-12    | campo `N` opcional em brancos e em zeros                                                   | mesmo resultado                                                    | CAP-08; D-PROT-04   |
| CT-PROT-13    | campo `N` obrigatório em brancos                                                           | código "inválido/não informado" do campo                           | consistência 2 de cada transação |
| CT-PROT-14    | campo `AN` com minúsculas e acentos                                                        | aceito; devolvido conforme D-PROT-01                               | D-PROT-01           |
| CT-PROT-15    | duas críticas simultâneas (tabela no 2º campo e formato no 3º)                             | vence a de formato do 3º campo: formato de todos os campos antes de tabela | D-PROT-11 |
| CT-PROT-16    | retorno: UF-origem-transação, sequencial, código e dia juliano                             | idênticos aos do envio                                             | doc. 03 B.4         |
| CT-PROT-17    | retorno: UF-origem-transmissão `BR`, destino = UF de origem, tamanho do retorno            | —                                                                  | doc. 03 B.4         |
| CT-PROT-18    | retorno com grupo repetido de 0, 1, 2, máximo e máximo+1 ocorrências                       | tamanho pela fórmula; 003 acima do máximo                          | `dados/grupos-repetidos.json` |
| CT-PROT-19    | espelho JSON e largura fixa do mesmo pedido                                                | `bruto` idêntico byte a byte                                       | doc. 03 B.6         |
| CT-PROT-20    | CNPJ numérico e CNPJ alfanumérico, DV certo e errado                                       | aceita / 923 (ou o código do campo)                                | p. 204, 226–227     |
| CT-PROT-21    | placa cinza de veículo já convertido para Mercosul; placa amarela                          | registrada em cinza; recusada                                      | D-NEG-14            |

## 4. Assíncrono

| Id          | Caso                                                                                              | Esperado                                                                   | Origem                |
| ----------- | ------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | --------------------- |
| CT-ASS-01   | 412 interestadual; UF de jurisdição responde RT03 com 000                                         | data de aceite gravada; aparece na 401                                     | `TR412-FLX-04`        |
| CT-ASS-02   | 412 **estadual**                                                                                  | nenhum EV02                                                                | `TR412-FLX-05`        |
| CT-ASS-03   | 412 estadual de órgão **integrado diretamente**                                                   | EV02 emitido                                                               | idem; D-NEG-09        |
| CT-ASS-04   | UF de jurisdição **não integrada**                                                                | nenhum EV02; aceite em branco                                              | D-NEG-09              |
| CT-ASS-05   | parte fixa do EV02                                                                                | origem `BR`, modalidade 3, sequencial da base                              | D-PROT-03             |
| CT-ASS-06   | UF não responde                                                                                   | 3 reenvios após o envio inicial; fica no _restart_                                              | CAP-08; D-PROT-08     |
| CT-ASS-07   | UF responde alterando o sequencial                                                                | "retorno não esperado"; reenvio                                            | CAP-08                |
| CT-ASS-08   | UF responde com código não permitido a ela                                                        | idem                                                                       | CAP-08; D-NEG-23      |
| CT-ASS-09   | UF responde 266 à 412 (duplicidade)                                                               | transação finalizada; aceite gravado                                       | obs. 2 dos códigos da 412 |
| CT-ASS-10   | 414 registrada pela UF de jurisdição                                                              | EV02 ao órgão autuador; RT03                                               | `TR414-FLX-06`        |
| CT-ASS-11   | 416-01 protocolada em outra UF                                                                    | EV02 ao órgão autuador                                                     | `TR416-FLX-05`        |
| CT-ASS-12   | 410 de uma 413 pendente; UF destino responde                                                      | RT02 da 410 **depois** da resposta; aceite gravado                         | `TR410-FLX-03`, `OBS-10` |
| CT-ASS-13   | 410; UF destino não responde                                                                      | RT01 com 085                                                               | `TR410-FLX-04`        |
| CT-ASS-14   | 410 de 414/416 com `Ocorrência-Transação` = 0; de 412 com ≠ 0                                     | 404                                                                        | `TR410-CONS-03/04`    |
| CT-ASS-15   | 410: indicador de exigibilidade no reenvio                                                        | valor **atual**, não o da época                                            | `TR410-OBS-05`        |
| CT-ASS-16   | rotina BT com pendências                                                                          | arquivo gerado; aceite = data do processamento; _restart_ vazio            | `ARQ-BT-FLX-03/04`    |
| CT-ASS-17   | transferência de veículo com 3 infrações (uma paga, uma suspensa, uma aberta)                     | 415 só para a aberta: EV01 à nova UF, EV02 à antiga                        | `TR415-FLX-02/03`     |
| CT-ASS-18   | transferência com o mesmo possuidor, infração sem NP / com NP                                     | 419 só para a sem NP                                                       | `TR419-FLX-02`        |
| CT-ASS-19   | indicação de real infrator pela CDT                                                               | 418 EV01 ao órgão autuador e à jurisdição                                  | `TR418-FLX-05..07`    |
| CT-ASS-20   | pedido de linha digitável pelo SNE                                                                | 423 EV01 ao órgão autuador; a linha vem no RT01                            | `TR423-FLX-*`         |
| CT-ASS-21   | 416-07 por determinação judicial (SENATRAN)                                                       | EV02 ao órgão autuador com origem 7 e UF `BR`                              | capítulo 416          |
| CT-ASS-22   | retorno da 411 perdido; nova 411 com condicionalidade 2 / com condicionalidade 1                  | RT02 com os dados da infração já cadastrada / 330                          | `TR411-NCOD-02`; D-NEG-28 |

## 5. Exigibilidade e pontuação

| Id          | Estado                                                               | Consulta em                    | Indicador | Origem   |
| ----------- | -------------------------------------------------------------------- | ------------------------------ | :-------: | -------- |
| CT-EXI-01   | só 411 + 412                                                         | qualquer                       |     0     | p. 6 (1) |
| CT-EXI-02   | NP de multa                                                          | no dia do vencimento           |     0     | p. 6 (2) |
| CT-EXI-03   | NP de multa                                                          | vencimento + 1 dia             |     1     | p. 6     |
| CT-EXI-04   | NP de **advertência**                                                | vencimento + 1 dia             |     0     | p. 6 (1) |
| CT-EXI-05   | CT-EXI-03 + pagamento                                                | depois                         |     0     | p. 6 (3) |
| CT-EXI-06   | CT-EXI-05 + estorno do pagamento (Tipo-lançamento 2)                 | depois                         |     1     | p. 6 (3) |
| CT-EXI-07   | CT-EXI-03 + 416-06                                                   | depois                         |     0     | p. 6 (4) |
| CT-EXI-08   | CT-EXI-07 + 416-08 correspondente                                    | depois                         |     1     | p. 6 (4) |
| CT-EXI-09   | CT-EXI-03 + 416-07                                                   | depois                         |     0     | p. 6 (4) |
| CT-EXI-10   | CT-EXI-03 + 416-10 (recurso) **sem** suspensão                       | depois                         |     1     | doc. 04 §6 |
| CT-EXI-11   | CT-EXI-03 + 416-10 + 416-11 (recurso deferido)                       | depois                         |     1     | CAP-08 "IMPORTANTE" |
| CT-EXI-12   | CT-EXI-03 + 422                                                      | depois                         |     0     | p. 6 (5) |
| CT-EXI-13   | CT-EXI-12 + cancelamento da desvinculação                            | depois                         |     1     | p. 6 (5) |
| CT-EXI-14   | NP de multa; relógio cruza o vencimento sem nenhuma transação        | antes / depois                 |   0 / 1   | p. 6: nenhuma mensagem é emitida |
| CT-PON-01   | NP vencida há 29 / 30 dias; rotina `pa`                              | —                              | não sai / sai tipo 1 | `ARQ-PA-CONS-01` |
| CT-PON-02   | pontuada; depois 416-06; rotina `pa`                                 | —                              | tipo 2    | p. 9     |
| CT-PON-03   | infração de condutor sem condutor nem 418                            | —                              | infrator = possuidor | p. 9 |
| CT-PON-04   | 418 depois de gerado o PA                                            | —                              | 343       | p. 9     |

## 6. Rateio e repasse

| Id          | Caso                                                                                       | Esperado                                                            | Origem            |
| ----------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------- | ----------------- |
| CT-RAT-01   | multa de R$ 195,23 paga na UF de jurisdição (interestadual)                                | FUNSET 9,76 · DENATRAN 6,35 · DETRAN 13,30 · órgão autuador 165,82  | p. 7; truncamento `ARQ-CO-CD-CONS-06` |
| CT-RAT-02   | a mesma, repasse **intraestadual**                                                         | FUNSET 9,76 · DENATRAN 0,00 · DETRAN 13,30 · órgão 172,17           | p. 7; `ARQ-CO-CD-OBS-05` |
| CT-RAT-03   | paga pela notificação do órgão autuador                                                    | FUNSET 9,76 · órgão 185,47                                          | p. 7              |
| CT-REP-01   | CO consistente → ARQ.2 com 000 → CD → 432 → 408                                            | cadeia completa                                                     | p. 8              |
| CT-REP-02   | CO com um registro tipo 3 de valor errado                                                  | conjunto inteiro recusado (`A37` na capa, código próprio no registro) | diagnóstico CO  |
| CT-REP-03   | CO com nome fora do padrão / header ≠ nome / UF errada / fora do prazo / > 99.999 infrações | ERRO 1 a 5                                                         | `ARQ-CO-CD-OBS-19` |
| CT-REP-04   | 432 com valor diferente do repasse; 432 em duplicidade; exclusão de 432 inexistente         | 347; 345; 346/271                                                   | códigos da 432    |
| CT-REP-05   | exclusão de boleto com 432 registrada                                                      | `A38`                                                               | diagnóstico CO    |

Conferir CT-RAT-01: 5% de 195,23 = 9,7615 → **9,76** (truncado); 195,23 − 9,76 − 6,35 − 13,30 = 165,82.

## 7. Cenários de ponta a ponta

Os onze cenários do doc. 07 §9, cada um como um caso `CT-CEN-nn` que confere **todas** as mensagens
trocadas, na ordem, e o estado final pela inspeção. São a demonstração de aceitação do produto.

## 8. Executor e relatório

`npm run conformidade` (ou equivalente) sobe o contêiner, executa o catálogo e produz
`relatorio-de-conformidade.json` + `.html`:

- por caso: passou / falhou / não aplicável, perfil, origem, mensagens trocadas;
- cobertura: layouts, códigos de retorno por transação, células da matriz, itens do manual;
- lista de **códigos inalcançáveis** com justificativa;
- lista de emissões do código reservado `990` (deve ser vazia);
- as chaves de perfil em vigor e a versão da errata.

Um SUT é homologado contra o simulador com o mesmo executor apontado para ele nos papéis que
ocupa: o executor faz o resto do mundo agir e confere o que o SUT envia e responde.

## 9. Verificação independente

Antes da entrega, alguém que **não** escreveu o módulo confere, para cada transação, três coisas
contra o **PDF** (não contra este pacote): um layout escolhido ao acaso, campo a campo; três
consistências; três códigos de retorno. Divergência encontrada no pacote é corrigida no pacote e
registrada.

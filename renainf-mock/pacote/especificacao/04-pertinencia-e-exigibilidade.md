# 04 — Pertinência e exigibilidade

O coração do simulador: **em que ordem os comandos são aceitos** e **quando a multa é exigível**.
As quatro páginas que definem isso (247–250) são **imagens** no PDF; foram transcritas à mão para
`dados/pertinencia.json`. As figuras estão em `fonte/figuras/pertinencia_p-247.png` … `p-250.png`.
**Antes de implementar, a equipe deve reconferir a transcrição contra as figuras** (pacote de
trabalho WP-02) — é o único conteúdo normativo do pacote que não pôde ser extraído por programa.

## 1. Como a base guarda a situação

Não há campo de situação. Para cada infração a base guarda os **registros** feitos por cada
comando, cada um _ativo_ ou _cancelado por erro_ (Tipo-lançamento 2), com datas, origem, número de
processo e data de aceite. A "situação" consultada pela matriz é o **último comando registrado**.
O simulador deve:

1. manter o histórico completo de registros por infração (nada é apagado);
2. derivar dele os **predicados** abaixo;
3. decidir a pertinência pela regra do §2.

Predicados mínimos (nomes sugeridos):

| Predicado                    | Verdadeiro quando existe registro ativo de…                                |
| ---------------------------- | -------------------------------------------------------------------------- |
| `registroCancelado`          | 420, ou cancelamento automático por 120 dias sem NA (arquivo CS)           |
| `temNA` / `temNP`            | 412 / 413 (NP cancelada pelo órgão autuador deixa de contar)               |
| `npDeMulta`                  | 413 com Tipo-penalidade 1                                                  |
| `defesaEmTransito`           | 416-01                                                                     |
| `defesaEmJulgamento`         | 416-02 sem 416-03/04 posterior                                             |
| `defesaDeferida` / `defesaIndeferida` | 416-03 / 416-04                                                   |
| `advertencia…`               | idem para 416-13..16                                                       |
| `pagamentoAtivo`             | 414 com Tipo-lançamento 1 não estornada                                    |
| `suspensaoAtiva`             | 416-06 sem 416-08 de mesma origem e número de processo                     |
| `cancelamentoMultaAtivo`     | 416-07 sem 416-08 correspondente                                           |
| `recursoEmJulgamento(origem, processo)` | 416-10 sem 416-11/12 de mesma origem e processo                 |
| `autuacaoCancelada`          | 416-20 sem 416-21                                                          |
| `desvinculada`               | 422 ativa                                                                  |
| `realInfratorRegistrado`     | 418 ativa                                                                  |
| `pontuada`                   | já saiu em arquivo PA como pontuação                                       |

## 2. Regra de decisão

Três fontes dizem se um comando é pertinente, e **não concordam sempre**: (a) as consistências e os
códigos de retorno do capítulo da transação; (b) o fluxograma; (c) a matriz. Ordem adotada
(`D-NEG-01`):

1. **O texto do capítulo manda** — consistências (`TRnnn-CONS-nn`), observações e a lista de códigos
   de retorno da transação. Se há um código de retorno específico para a recusa (ex.: 257, 259,
   260, 261, 263, 264, 265, 273, 361, 374), a condição desse código é a regra.
2. **A matriz decide o que o texto não cobre** — célula `N` sem código específico ⇒ recusa com o
   código genérico definido em `D-NEG-02`.
3. **O fluxograma é conferência**, não regra; onde ele diverge dos outros dois, a divergência está
   listada no §5 e tem decisão.

O perfil `matriz-estrita` (doc. 05) inverte 1 e 2 para quem queira testar contra a leitura literal
da matriz.

## 3. A matriz (p. 250)

Linha = transação comandada; coluna = **último comando registrado na BINIT**. `S` pertinente, `N`
não pertinente, `S/N` depende (quadro de exceções). Fonte de máquina: `dados/pertinencia.json`.

| Comandada ↓ / Último →       | a Reg | b DefTr | c NA | d CancReg | e DefJulg | f DefDef | g DefInd | h NP | i Pagto | j Susp | k Canc | l Reat | m Rec | n RecDef | o RecInd |
| ---------------------------- | :---: | :-----: | :--: | :-------: | :-------: | :------: | :------: | :--: | :-----: | :----: | :----: | :----: | :---: | :------: | :------: |
| **A** Registro (411)         |   N   |    N    |  N   |     S     |     N     |    N     |    N     |  N   |    N    |   N    |   N    |   N    |   N   |    N     |    N     |
| **B** Defesa Trânsito (416-01) |  S   |    S    |  S   |     N     |     S     |    S     |    S     |  S   |    S    |   S    |   S    |   S    |   S   |    S     |    S     |
| **C** Notif. Autuação (412)  |   S   |    S    |  N   |     N     |     S     |    S     |    S     |  N   |    N    |   N    |   N    |   N    |   N   |    N     |    N     |
| **D** Canc. Reg. Infr. (420) |   S   |    S    | S/N  |     N     |     N     |    N     |    N     |  N   |    N    |   N    |   N    |   N    |   N   |    N     |    N     |
| **E** Defesa Julgamento (416-02) | S |    S    |  S   |     N     |     N     |    N     |    N     |  N   |    N    |   N    |   N    |   N    |   N   |    N     |    N     |
| **F** Defesa Deferida (416-03) | N   |    N    |  N   |     N     |     S     |    N     |    N     |  N   |    N    |   N    |   N    |   N    |   N   |    N     |    N     |
| **G** Defesa Indeferida (416-04) | N |    N    |  N   |     N     |     S     |    N     |    N     |  N   |    N    |   N    |   N    |   N    |   N   |    N     |    N     |
| **H** Notif. Penal. (413)    |   N   |    S    |  S   |     N     |     N     |    N     |    S     |  N   |    N    |   N    |   N    |   N    |   N   |    N     |    N     |
| **I** Pagamento (414)        |   N   |    S    |  N   |     N     |     N     |    N     |    N     |  S   |   S¹    |   S    |   S    |   S    |   S   |    S     |    S     |
| **J** Suspensão (416-06) (\*) |  N   |    S    |  N   |     N     |     N     |    N     |    N     |  S   |    S    |   S    |   N    |   S    |   S   |    S     |    S     |
| **K** Canc. Multa (416-07) (\*) | N  |    S    |  N   |     N     |     N     |    N     |    N     |  S   |    S    |   S    |   S    |   S    |   S   |    S     |    S     |
| **L** Reativação (416-08) (\*) | N   |    S    |  N   |     N     |     N     |    N     |    N     |  N   |   S/N   |  S/N   |  S/N   |  S/N   |  S/N  |   S/N    |   S/N    |
| **M** Recurso (416-10)       |   N   |    S    |  N   |     N     |     N     |    N     |    N     |  S   |    S    |   S    |   S    |   S    |   S   |    S     |    S     |
| **N** Recurso Defer. (416-11) | N    |    S    |  N   |     N     |     N     |    N     |    N     |  N   |   S/N   |  S/N   |  S/N   |  S/N   |  S/N  |   S/N    |   S/N    |
| **O** Recurso Indef. (416-12) | N    |    S    |  N   |     N     |     N     |    N     |    N     |  N   |   S/N   |  S/N   |  S/N   |  S/N   |  S/N  |   S/N    |   S/N    |
| **P** Real Infrator (418)    |   N   |    N    |  N   |     N     |     N     |    N     |    N     |  S   |    S    |   N    |   N    |   S    |   S   |    S     |    S     |

**Exceções** (quadro "Especificação das exceções"):

| Células                       | `S` quando                                               | `N` quando                                      |
| ----------------------------- | -------------------------------------------------------- | ----------------------------------------------- |
| `Dc`                          | não houver registro de defesa da autuação para a infração | houver registro de defesa da autuação          |
| `Li` até `Lp`                 | houver suspensão ou cancelamento correspondente ativo    | não houver                                      |
| `Ni` até `Np`, `Oi` até `Op`  | houver recurso correspondente                            | não houver                                      |
| `Ii` ¹                        | condicionalidade 2, desde que registro diferente         | —                                               |

**Notas da figura**

- "OBS.: Linhas B, E, F, G, I, J, K, L, M, N, O: Para os comandos de cancelamento de registro por
  erro, deverá existir registro correspondente ativos (transações 414 e 416)".
- "(\*) Será comandada automaticamente a informação dessas ocorrências à UF de habilitação do Real
  Infrator quando o mesmo estiver registrado na infração (transação 417)" — linhas J, K, L.
- Em destaque (amarelo) na figura — "alteram o indicador de exigibilidade quando S": as colunas h–l
  nas linhas A–L, e as linhas H–L nas colunas a, c, d, e, f, g. **Não** estão em amarelo a coluna b,
  as colunas m–o e as linhas M–P.
- A célula `Db` está em vermelho; o manual não explica.
- O quadro cita a coluna "p", que não existe; ler "até a coluna o".

**O que a matriz não cobre** (decidir pelo capítulo): 416 tipos 09, 13–18, 20, 21; 421; 422; 434;
425; 432; e todo `Tipo-lançamento = 2`. Também não cobre o efeito de colunas que não existem
(último comando = 418, 421, 422…): para a matriz, esses comandos **não mudam a coluna**
(`D-NEG-03`).

## 4. O fluxograma (p. 247–249), por comando

| Comando                      | Aceita quando                                                                       |
| ---------------------------- | ----------------------------------------------------------------------------------- |
| 420 Cancela registro         | registro não cancelado, sem NP e sem defesa                                         |
| 412 Notif. autuação          | ainda não há NA                                                                     |
| 413 Notif. penalidade        | não há NP; não há defesa deferida nem em julgamento; há NA                          |
| 414 Pagamento                | há NP                                                                               |
| 416-06 Suspensão             | multa não cancelada e há NP                                                         |
| 416-07 Cancelamento          | há NP                                                                               |
| 416-08 Reativação            | há suspensão ou cancelamento ativo                                                  |
| 416-01 Defesa em trânsito    | sempre (no fluxograma; ver DIV-08)                                                  |
| 416-02 Defesa em julgamento  | não há defesa em julgamento e não há NP                                             |
| 416-10 Recurso               | há NP                                                                               |
| 416-11/12 Resultado do recurso | há recurso correspondente                                                         |
| 416-03/04 Resultado da defesa | há defesa correspondente                                                           |
| 418 Real infrator            | há NA, não há NP e a multa não está suspensa nem cancelada                          |
| 431 Infrações repassadas     | penalidade paga (414) e repasse registrado (430) — transações desativadas           |

Defeitos da própria figura (registrados em `dados/pertinencia.json`): na 416-06 (p. 247) o losango
"Já Canc." tem duas saídas "Não" e o "Já Notif. Penal." não tem saída "Não" — a linha acima é a
leitura coerente com a célula `Jk` = N; resultado de recurso e de defesa passam pelo mesmo losango
"Existe Recur/Defes. Corresp.".

## 5. Divergências entre matriz, fluxograma e texto

| Id       | Assunto                                   | Matriz              | Fluxograma        | Texto do capítulo                                                         | Decisão      |
| -------- | ----------------------------------------- | ------------------- | ----------------- | ------------------------------------------------------------------------- | ------------ |
| DIV-01   | Defesa em julgamento (416-02) sem NA      | `Ea` = S            | não testa NA      | recusa: só com NA (consistências da 416; tabela "sem NA = N"; código 361) | `D-NEG-04`   |
| DIV-02   | Pagamento (414) só com NA                 | `Ic` = N            | exige NP          | aceita se a origem é o órgão autuador (`TR414-CONS-04`); 259 só critica quando a UF de pagamento não é a do OA | `D-NEG-06` |
| DIV-03   | Real infrator (418)                       | só **depois** da NP (linha P) | só **antes** da NP | da NA até a geração do arquivo de pontuação (p. 9; consistências da 418; códigos 342, 343) | `D-NEG-07` |
| DIV-04   | Pagamento sobre pagamento                 | `Ii` = S            | —                 | 308 "já registrada como paga", não criticado com condicionalidade 2       | `D-NEG-08`   |
| DIV-05   | NP após defesa em trânsito                | `Hb` = S            | exige NA          | exige NA (257), salvo infração 5002-0                                     | texto        |
| DIV-06   | Tipos 17, 18, 20, 21 e origens 6 e 7      | ausentes            | ausentes          | tipos na tabela da 416 (p. 96) e na Tabela de Tipo de Ocorrência (p. 242); o dicionário só tem 01–16, mas traz as origens 6 e 7 (p. 193) | `D-NEG-05`   |
| DIV-07   | Coluna b (último = defesa em trânsito)    | quase toda `S`      | —                 | a 416-01 é aceita em qualquer estágio; as demais críticas continuam valendo | `D-NEG-27`   |
| DIV-08   | 416-01 e 416-13 sem NA                    | `Ba` = S            | sempre aceita     | `TR416-CONS-05` diz "em qualquer momento", mas a tabela da p. 96 marca tipos 01 e 13 "sem NA = N" | `D-NEG-32`   |
| DIV-09   | 420 com defesa em trânsito                | `Db` = S (vermelho) | recusa com defesa | recusa com qualquer registro de defesa (`TR420-CONS-03`; código 268)      | texto        |
| DIV-10   | 412 após defesa (colunas e, f, g)         | `Ce/Cf/Cg` = S      | recusa se há NA   | defesa pressupõe NA; nova NA é duplicidade (`TR412-CONS-03`; 266)         | texto        |

## 6. Indicador de exigibilidade (p. 6)

`1` exigível, `0` não exigível. **Exigível se, e somente se, todas valem:**

1. existe registro de Notificação de Penalidade **de multa**;
2. data da consulta **>** data de vencimento da NP (vencimento para pagamento com desconto);
3. não há registro ativo de pagamento;
4. não há ocorrência ativa de suspensão ou cancelamento da multa;
5. não há registro ativo de desvinculação de multa.

Consequências para o simulador:

- O indicador é **calculado no instante de cada mensagem** que o carrega (retornos de 401, 402,
  412, 413…, EV02, e nos reenvios da 410 — "valor atual", `TR410-OBS-05`), com o **relógio do
  mundo**. Nada é gravado.
- **Nenhuma transação é emitida** quando a multa passa a exigível só pelo vencimento. Caso de teste
  obrigatório: avançar o relógio através do vencimento e consultar antes e depois.
- Só 416-06, 416-07 e 416-08 alteram a condição 4. Defesa e recurso são informativos, com uma
  exceção: **defesa deferida (416-03) cancela a autuação**. Recurso deferido (416-11) **não**
  cancela a multa (`CAP-08`, "IMPORTANTE").
- NP de advertência por escrito nunca torna exigível (condição 1).
- Infração desvinculada continua existindo e recebendo eventos; apenas deixa de ser exigível e não
  é exigível (`TR402-OBS-03`) e não deve ser exibida em consultas públicas (`TR422-OBS-02`).
- Infração registrada com o indicador de vínculo do veículo = "N" **nunca é exigível** e a UF de
  jurisdição **nunca é informada** (nenhum EV02 de 412, 413…) — `TR411-NLAY-06..08`.

## 7. Aptidão para pontuação (p. 9; `ARQ-PA`)

Apta quando: não suspensa nem cancelada **e** decorridos 30 dias do vencimento da NP. Infrator:
o condutor do auto; senão o real infrator (418); senão, em infração de condutor, o possuidor.
Suspensão ou cancelamento depois de pontuada ⇒ registro de **cancelamento de pontuação** no próximo
arquivo PA; reativação ⇒ nova pontuação. Detalhe em doc. 09.

# 02 — Domínio

Resumo do que o RENAINF é e de como as peças se relacionam. Não substitui os capítulos; serve para
que quem nunca viu o sistema leia os capítulos sabendo onde está. Referências entre colchetes são
identificadores de `transacoes/` ou páginas do manual.

## 1. Sistemas

| Sigla       | O que é                                                                                                  | No mock                                   |
| ----------- | -------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| **RENAINF** | Registro Nacional de Infrações de Trânsito; módulo do Sistema RENAVAM (p. 4–5)                           | o próprio simulador                       |
| **BINIT**   | base nacional onde as infrações ficam registradas; é quem recebe e responde as transações                | núcleo do simulador                       |
| **BIN**     | base nacional de veículos (RENAVAM); dá a UF de jurisdição, os dados do veículo e do possuidor           | tabela sintética (doc. 08)                |
| **BINCO**   | base nacional de condutores (RENACH); dá os dados de habilitação                                         | tabela sintética (doc. 08)                |
| **SNE**     | Sistema de Notificação Eletrônica; adesões dão desconto de 40%; pedido de linha digitável do usuário dispara a 423                          | estado sintético + gatilhos (doc. 07)     |
| **CDT**     | Carteira Digital de Trânsito / Portal; origem de indicação de real infrator e de pedido de boleto        | gatilhos (doc. 07)                        |
| **SENATRAN**| órgão máximo executivo de trânsito (o manual ainda diz DENATRAN em vários trechos); registra ocorrências por determinação judicial | gatilhos (doc. 07) |
| **SERPRO**  | operador; faz o processamento batch e a troca de arquivos (AutoSCP/SFG)                                  | módulo batch (doc. 09)                    |

## 2. A infração e as suas chaves

Uma infração é identificada, em quase todas as transações, pela **chave do auto**:

`Código-órgão-autuador` (6 N) + `Número-auto-infração` (10 AN) + `Código-infração` (4 N),

e, depois de registrada, também pelo **`Código-RENAINF`** (11 N), gerado pela BINIT na 411
(dicionário, p. 175). Várias transações exigem os dois e criticam a coerência entre eles.

Outras entidades: órgão autuador (Tabela de Órgãos Autuadores), veículo (placa, RENAVAM, chassi —
BIN), possuidor/proprietário/arrendatário, condutor/infrator (BINCO), notificações (de autuação e
de penalidade), pagamentos, ocorrências, real infrator, desvinculação, repasse financeiro.

A placa `SEMPLACA` é um valor reservado: infrações sem veículo (exame toxicológico vencido); várias
transações a excluem expressamente.

## 3. Ciclo de vida

```
411 Registra infração ──► 412 Notificação da Autuação (NA) ──► 413 Notificação da Penalidade (NP) ──► 414 Pagamento
        │                        │                                   │
        └─► 420 Cancela registro │                                   ├─► 416-06/07/08 suspensão, cancelamento, reativação
                                 ├─► 416-01..04 defesa da autuação   ├─► 416-09..12 recurso
                                 ├─► 416-13..16 advertência por escrito
                                 ├─► 418 real infrator               ├─► 422 desvinculação
                                 └─► 421 prazos / edital, 434 atualização da NA
```

- Não existe campo "situação da infração" no protocolo. **A situação é a sequência de comandos
  registrados**; o que pode vir a seguir é dado pela **matriz de pertinência** (doc. 04).
- A UF de jurisdição só fica sabendo da infração na **412**; a 411 não é propagada.
- Cancelamentos "por erro" usam `Tipo-lançamento = 2` na própria transação (414, 416, 418, 422, 413,
  432) e exigem o registro original ativo. A 432 tem ainda o tipo 3 ("problema com o boleto").
- O manual se contradiz em dois pontos gerais, resolvidos pelos capítulos: a tabela Entidades ×
  Transações (p. 18) marca a 411 como repassada à UF de jurisdição, mas o capítulo diz que não
  (`D-NEG-29`); a p. 9 diz que o arquivo de pontuação é mensal, o capítulo do PA (p. 150) e a v. 10.9
  dizem diário (`D-NEG-30`).
- **Exigibilidade** (indicador 0/1 devolvido em várias mensagens) é calculada, não comandada
  (doc. 04, §3).
- **Pontuação**: a multa fica apta 30 dias depois do vencimento da NP, se não suspensa/cancelada; é
  entregue à UF de habilitação por **arquivo** (PA), não por transação (p. 9; `ARQ-PA`).

## 4. Tipos de ocorrência (416)

01–04 defesa da autuação (em trânsito, em julgamento, deferida, indeferida); 06, 07, 08 suspensão,
cancelamento e reativação de multa/pontuação; 09–12 recurso (em trânsito, em julgamento, deferido,
indeferido); 13–16 solicitação de penalidade de advertência por escrito; 17/18 dívida ativa e
regularização; 20/21 cancelamento e reativação da autuação. A tabela completa, com origens e UFs
permitidas, está em `transacoes/TR-416.md` e em `dados/tabelas.json` (p. 240–243). O dicionário de
dados lista só 01–16 (ver `D-NEG-05`).

## 5. Papéis de UF

O mesmo DETRAN pode ocupar vários papéis, conforme a infração. O simulador decide o papel **por
infração**, comparando a UF que transmite com os dados registrados.

| Papel                              | Como se determina                                               | Envia                                                   | Recebe da base                                      |
| ---------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------- | --------------------------------------------------- |
| **UF do órgão autuador (OA)**      | UF do órgão autuador na Tabela de Órgãos Autuadores             | 411, 412, 413, 414, 416, 418, 420, 421, 422, 425, 434   | EV02 de 414/416/422 vindos de outra UF; 418 (CDT), 419, 423, 432 |
| **UF de jurisdição do veículo**    | UF do registro do veículo na BIN à época / atual                | 414, 416 (01, 09, 13), 422                              | EV02 de 412, 413, 414, 416, 418, 420, 421, 422; 415 |
| **UF de protocolo** (defesa/recurso)| UF diferente da do OA que protocolou defesa ou recurso          | 416 tipos 01, 09, 13                                    | —                                                   |
| **UF de habilitação do infrator**  | UF da CNH do infrator na BINCO                                  | —                                                       | arquivo PA; (transação 417, sem layout no manual)   |
| **UF de arrecadação**              | UF que registrou o pagamento (414)                              | 432                                                     | arquivos CD/CE; consulta 408                        |
| **UF do órgão favorecido**         | órgão autuador, ou o DETRAN da sua UF por delegação de repasse  | arquivo CO                                              | 432 propagada; arquivo CO de retorno; MC            |

Órgãos federais (DNIT, PRF) enviam diretamente arquivos de repasse (p. 8). A regra geral de
propagação: **não há EV02 quando a infração é estadual** (UF do OA = UF de jurisdição), salvo órgão
autuador integrado diretamente (`CAP-08`, último item; ver `D-NEG-09`).

## 6. Classes de transação

| Classe                         | Transações                                              |
| ------------------------------ | ------------------------------------------------------- |
| Consulta à BINIT               | 401, 402, 403, 404, 405, 408, 409, 433, 435, 436; 406 (legado) |
| Consulta a sistemas vizinhos   | 407 e 437 (RENACH), 959 (RENAVAM/BIN)                   |
| Atualização do ciclo de vida   | 411, 412, 413, 414, 416, 418, 420, 421, 422, 434, 425   |
| Evento originado pela base     | 415, 418 (fluxo 2), 419, 423, e a propagação da 432     |
| Financeira                     | 432; 430 e 431 **desativadas**                          |
| Operacional                    | 410 (reenvio)                                           |
| Citadas sem layout             | 417, 912                                                |

Detalhe de quem envia o quê a quem: `dados/fluxos.json`.

## 7. Arquivos batch

| Arquivo        | Sentido                                 | Periodicidade        | Conteúdo                                                        |
| -------------- | --------------------------------------- | -------------------- | --------------------------------------------------------------- |
| **PA**         | SERPRO → UF de habilitação              | diária               | multas aptas a pontuar e cancelamentos de pontuação             |
| **CO**         | UF do órgão favorecido ⇄ SERPRO         | mensal               | cobrança de repasse (boletos/GRUs + infrações) e seu diagnóstico |
| **CD** / **CE**| SERPRO → UF de arrecadação              | mensal               | cobranças consistentes agrupadas (interestadual / estadual)     |
| **MC**         | SERPRO → UF do órgão autuador           | mensal (início do mês) | pagamentos registrados na UF de jurisdição e ainda não repassados |
| **CS**         | SERPRO → UF de jurisdição               | periódica            | infrações canceladas por 120 dias sem NA                        |
| **BT**         | SERPRO → UF de destino                  | dia 10 de cada mês   | transações pendentes no _restart_                               |
| **IMG**        | UF do órgão autuador ⇄ SERPRO           | sob demanda          | imagens das infrações (JSON ou CSV) e retorno                   |

## 8. Dinheiro

Rateio (p. 7): 5% FUNSET; quando arrecadada pelo DETRAN de jurisdição, mais R$ 6,35 ao DENATRAN
(não nos repasses intraestaduais) e R$ 13,30 ao DETRAN de jurisdição; o restante ao órgão autuador.
Valores resultantes de cálculo são **truncados** em duas casas (`ARQ-CO-CD-CONS-06`). O fluxo de
repasse por arquivo substituiu as transações 430/431 (p. 8).

## 9. Vocabulário mínimo

`EV01` envio da origem; `RT01` retorno com crítica; `RT02` retorno de sucesso; `EV02` envio da base
a uma UF relacionada; `RT03` confirmação dessa UF. **Parte fixa**: os 37 primeiros bytes de toda
mensagem. **Data de aceite**: data em que a UF relacionada confirmou o recebimento. **Restart**:
fila de transações assíncronas ainda sem aceite. **Condicionalidade**: 1 executa sem restrição, 2
executa mesmo com restrição. **UF integrada**: UF que troca transações em linha com o RENAINF.

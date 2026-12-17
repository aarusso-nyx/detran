# 03 — Protocolo

Duas partes: **A** o que o manual define (mensagem de largura fixa) e **B** o que o manual não
define e este pacote convenciona (transporte). A parte A é normativa; a parte B é convenção do
mock e pode ser trocada sem tocar na parte A.

---

# Parte A — A mensagem (normativo)

## A.1 Estrutura

Toda mensagem é uma cadeia de caracteres de **largura fixa**: 37 posições de **parte fixa** seguidas
da parte específica da transação. Os layouts estão em `dados/layouts-efetivos/<id>.json`
(`pos_ini`, `pos_fim`, `tamanho`, `obrigatorio`, `tabelado`, `formato`, `decimais`, `elemento`,
`obs`, `grupo`). Posições começam em 1. **Uma posição = um byte** (ver `D-PROT-01`).

## A.2 Parte fixa (37 posições) — dicionário, p. 173–202

| Pos.  | Tam. | Fmt | Elemento                          | Regra                                                                                              |
| ----- | ---- | --- | --------------------------------- | -------------------------------------------------------------------------------------------------- |
| 1–6   | 6    | N   | Número-sequencial-transação       | sequencial **por código de transação**, reiniciado em 1 a cada dia, atribuído por quem gera; > 0   |
| 7–9   | 3    | N   | Código-transação                  | pertencer ao conjunto de transações válidas                                                        |
| 10    | 1    | N   | Código-modalidade-processamento   | 1 vídeo · 2 telex · 3 CPU assíncrona · 4 CPU síncrona · 5 lote                                     |
| 11–21 | 11   | N   | Código-identificação-cliente      | ≠ 0; pertencer à Tabela de Clientes                                                                |
| 22–23 | 2    | AN  | UF-origem-transação               | UF que **iniciou** a transação; não se altera nunca; `BR` quando a origem é a base                 |
| 24–25 | 2    | AN  | UF-origem-transmissão             | UF que está enviando neste momento; `BR` quando é a base                                           |
| 26–27 | 2    | AN  | UF-destino-transmissão            | UF para a qual se transmite; `BR` quando é a base                                                  |
| 28    | 1    | N   | Tipo-condicionalidade-transação   | 1 executa sem restrição (default) · 2 executa com restrição                                        |
| 29–32 | 4    | N   | Tamanho-transação                 | tamanho em bytes da mensagem enviada; > 0                                                          |
| 33–34 | 2    | N   | Código-retorno-execução           | 2 N, tabelado (p. 194). O manual não diz qual tabela; o mock usa a de **comunicação de dados** das p. 244–246 (`D-PROT-12`) |
| 35–37 | 3    | N   | Dia-juliano                       | dia do ano informado por quem originou; 1 a 366                                                    |

O resultado de negócio vem no **`Código-retorno-execução` de 3 posições** (38–40) que abre a parte
específica de todo retorno.

## A.3 Tipos de mensagem

| Sigla    | Sentido                    | Papel                                                                 |
| -------- | -------------------------- | --------------------------------------------------------------------- |
| **EV01** | origem → base              | pedido                                                                |
| **RT01** | base → origem              | recusa: `Código-retorno-execução` ≠ 000 e eco dos identificadores     |
| **RT02** | base → origem              | aceite (000, ou código de aviso previsto, ex.: 003, 249, 251)         |
| **EV02** | base → UF relacionada      | propagação assíncrona do que foi registrado                           |
| **RT03** | UF relacionada → base      | confirmação do EV02                                                   |

Algumas transações usam os mesmos nomes com outro sentido (retornos por `Tipo-Consulta` na 408;
RT03 como "vários registros" nas 402, 403, 959; EV01 originado pela base nas 415, 418, 419, 423 e
na propagação da 432). O que vale é `dados/fluxos.json` + o capítulo.

**A mensagem não carrega a sigla.** Distingue-se o tipo pelo contexto (pedido ou resposta), pelo
código de retorno e pelo tamanho. O transporte do mock acrescenta a sigla num cabeçalho (B.3) —
conveniência, não protocolo.

## A.4 Codificação de campos

| Formato | Regra                                                                                                                               |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `N`     | dígitos, alinhado à direita, zeros à esquerda. `Decimais = 2` ⇒ valor em centavos sem separador (`0019516` = 195,16)                |
| `AN`    | alinhado à esquerda, brancos à direita                                                                                              |
| `A`     | letras; mesma regra de `AN` (só aparece nas 425/437)                                                                                |
| datas   | `AAAAMMDD` (8 N); hora `HHMM` (4 N); data-hora `AAAAMMDDHHMMSS` (14 N). Campos `…-t6` (consultas) têm 6 posições, `AAMMDD` (preâmbulo do dicionário, p. 170)              |

- **Numérico não obrigatório pode vir em branco** (espaços) — `CAP-08`, primeiro item. O mock
  **aceita** brancos ou zeros como "não informado" na entrada e **emite brancos em alguns campos
  numéricos opcionais** nas saídas, de propósito, para exercitar o SUT (`D-PROT-04`).
- Campo obrigatório ausente, não numérico onde `N`, ou fora de tabela onde `tabelado` ⇒ crítica
  própria do campo (o código "… inválido/não informado" da lista da transação).
- **Grupos repetidos**: dez retornos têm um grupo que se repete _n_ vezes e tamanho variável
  (`dados/grupos-repetidos.json`). `Tamanho-transação` reflete o tamanho real.
- O formato "NA" que aparece em dois layouts é erro de digitação de "AN" (`ERR-24`, `ERR-25`).
- **REDEFINES**: na 433 a mesma área carrega placa **ou** documento (`ERR-22`).
- Layouts **sequenciais** (425, 437, arquivo IMG em CSV) não têm posições no manual; o mock calcula
  as posições pela soma dos tamanhos, na ordem (`D-PROT-07`).

## A.5 Regras de ciclo (CAP-08, p. 10)

1. **Sequencial zerado não é acatado.**
2. **Chave repetida** — (Dia-juliano, Número-sequencial-transação, Código-transação, UF-origem-transação):
   "para algumas transações" devolve os dados da transação já registrada. Funciona como
   idempotência (ver `D-PROT-05` para o alcance).
3. **Transação assíncrona deve ser sempre respondida**, sem alterar UF-origem-transação,
   Código-transação, Número-sequencial-transação e Dia-juliano.
4. **A UF relacionada só pode recusar com os códigos sinalizados** como "código de retorno esperado
   da UF…" na tabela de códigos de cada transação; os demais são críticas da base.
5. **Retorno não esperado ⇒ reenvio** pela base; a 410 permite pedir reenvio; o que continuar
   pendente no dia 10 sai no arquivo BT e é dado como aceito.
6. **Data de aceite**: gravada quando a UF relacionada confirma; aparece nas consultas.
7. **Sem EV02 para infração estadual**, salvo órgão integrado diretamente.

## A.6 Códigos de retorno

`dados/codigos-retorno.json` traz os 402 códigos do capítulo (mensagem, explicação, página e em
quais transações aparecem). Cada capítulo de transação lista **os seus** códigos e marca os que a
UF relacionada pode devolver. Códigos alfanuméricos (`A01`…) são do diagnóstico de arquivos batch.
Os códigos de 2 posições da parte fixa estão na tabela das p. 244–246 (`dados/codigos-comunicacao.json`). A tabela tem três colunas de código, por ambiente (estadual,
_gateway_, BIN); o mock usa a coluna **ambiente BIN** (00–09, 13, 50–59) e o `49` do _gateway_ para erro de
parte fixa. A mesma tabela informa o **tamanho máximo de mensagem: 535 bytes** (código 23/43/53).

---

# Parte B — O transporte do mock (convenção)

O manual não diz como os bytes trafegam. No ambiente real é a rede do RENAVAM; aqui é **HTTP**, com
o corpo sendo exatamente a mensagem da parte A. Um adaptador bem feito troca só esta camada.

## B.1 Endereçamento

Todos os caminhos são prefixados por um **mundo** — uma base isolada, com relógio e dados próprios
(doc. 07): `/m/{mundo}/…`. O mundo `padrao` existe sempre.

| Método e caminho                              | Uso                                                                                  |
| --------------------------------------------- | ------------------------------------------------------------------------------------ |
| `POST /m/{mundo}/transacao`                   | enviar um **EV01**; a resposta HTTP traz o retorno (RT01/RT02/RT03…)                 |
| `GET  /m/{mundo}/pendentes?uf=XX&espera=30`   | modo **fila**: retirar a próxima mensagem que a base tem para a UF `XX`              |
| `POST /m/{mundo}/pendentes/{id}/resposta`     | modo fila: entregar a resposta (RT03, RT01, RT02) à mensagem `{id}`                  |
| `POST /m/{mundo}/json/transacao/{codigo}`     | espelho JSON (B.6) — **não normativo**                                               |
| `POST /m/{mundo}/util/decodificar` · `/codificar` | converter mensagem ⇄ JSON sem executar nada                                      |
| `…/arquivos/…`                                | troca de arquivos batch (doc. 09)                                                    |
| `…/controle/…`                                | relógio, sementes, gatilhos, inspeção (doc. 07)                                      |

## B.2 Corpo e codificação

- `Content-Type: text/plain; charset=ISO-8859-1`. O corpo é a mensagem, **sem** quebra de linha
  final, sem BOM, sem compressão.
- O mock rejeita no nível de transporte (HTTP 400, corpo JSON `{erro, detalhe}`) apenas o que não
  é uma mensagem: corpo com menos de 37 bytes, `charset` diferente, byte fora de ISO-8859-1
  imprimível. **Qualquer outra coisa é respondida com mensagem RENAINF e HTTP 200**, inclusive
  recusas de negócio.
- Erro na parte fixa: HTTP 200, eco da parte fixa recebida com **`49`** nas posições 33–34 ("Erro de
  dados na parte fixa da transação", p. 246) e nada mais (`D-PROT-02`).

## B.3 Cabeçalhos

| Cabeçalho                    | Sentido | Obrig. | Significado                                                                                   |
| ---------------------------- | ------- | ------ | --------------------------------------------------------------------------------------------- |
| `Authorization: Bearer <t>`  | →       | sim    | credencial do **participante** (uma por UF/órgão integrado; doc. 08). 401 se ausente/inválida |
| `X-Renainf-Mensagem`         | ← e →   | não    | sigla da mensagem (`EV01`, `RT02`…). Na resposta o mock sempre envia; no pedido é ignorada     |
| `X-Renainf-Layout`           | ←       | —      | id do layout usado na resposta (`TR412-RT02`)                                                 |
| `X-Renainf-Origem-Regra`     | ←       | —      | em recusas: origem da crítica (`TR412-CONS-03`, `D-NEG-02`…) — para depuração                 |
| `X-Renainf-Id`               | ←       | —      | identificador interno da troca, para consultar no painel e na API de controle                 |

A credencial identifica a UF que transmite; o mock confere com `UF-origem-transmissão` (24–25) e
recusa divergência com HTTP 403. **Nenhum cabeçalho `X-Renainf-*` de resposta é necessário para
operar**; um SUT que dependa deles está errado.

## B.4 Ciclo síncrono

```
SUT ── POST /transacao  (EV01) ──►  mock
SUT ◄── 200  (RT01 | RT02 | RT03…) ──  mock
```

O retorno repete a parte fixa do pedido com: `UF-origem-transmissão = BR`,
`UF-destino-transmissão = UF de origem`, `Tamanho-transação` do retorno, comunicação `00`;
`UF-origem-transação`, sequencial, código e dia juliano **inalterados**.

## B.5 Ciclo assíncrono (base → SUT)

Mensagens que a base origina para uma UF — EV02 de 412/413/414/416/418/420/421/422, EV01/EV02 da
415, EV01 das 418 (fluxo 2), 419, 423 e da propagação da 432, e os reenvios da 410 — entram na
**fila de saída** daquela UF. Parte fixa dessas mensagens (`D-PROT-03`): `UF-origem-transação = BR`,
`UF-origem-transmissão = BR`, `UF-destino-transmissão = UF destinatária`, modalidade `3`,
sequencial próprio da base (por código de transação, diário), dia juliano do relógio do mundo.

Entrega, por participante (configurável na API de controle):

- **Webhook (padrão)** — o mock faz `POST {url_do_participante}` com a mensagem no corpo e os
  cabeçalhos de B.3. **O corpo da resposta HTTP é a resposta RENAINF** (RT03, ou RT01/RT02 onde o
  capítulo diz). HTTP ≠ 200, tempo esgotado (padrão 30 s) ou corpo que não seja o retorno esperado
  contam como **não respondida**.
- **Fila** — o SUT retira com `GET /pendentes` (resposta 200 com a mensagem e `X-Renainf-Id`, ou 204
  se não há nada dentro de `espera` segundos) e responde com `POST /pendentes/{id}/resposta`.

Tratamento da resposta pela base:

| Resposta da UF                                                        | Efeito                                                             |
| --------------------------------------------------------------------- | ------------------------------------------------------------------ |
| retorno com 000                                                       | grava **data de aceite**; sai do _restart_                         |
| retorno com código marcado "finaliza a transação" no capítulo (ex.: 266, 258, 190) | idem                                                  |
| retorno com outro código marcado "esperado da UF"                     | permanece pendente; registra o código; **reenvia** (política abaixo) |
| retorno com código **não** permitido à UF, identificadores alterados, tamanho errado | "retorno não esperado": permanece pendente; reenvia |
| sem resposta                                                          | permanece pendente; reenvia                                        |

Política de reenvio (`D-PROT-08`): o envio inicial mais até 3 reenvios, com intervalo configurável (padrão 60 s de
**relógio do mundo**); depois fica no _restart_ até uma 410, um gatilho de controle ou o arquivo BT.

**A resposta síncrona ao originador não espera a UF relacionada** — exceto na 410, em que a base
espera a UF destino antes de devolver RT02 ou RT01 com 085 (`TR410-FLX-03..05`).

## B.6 Espelho JSON (não normativo)

Para depuração e para clientes que ainda não codificam largura fixa. Gerado **mecanicamente** de
`dados/layouts-efetivos/`; não tem regra própria.

```jsonc
// POST /m/padrao/json/transacao/412
{
  "parteFixa": { "numeroSequencialTransacao": 12, "codigoModalidadeProcessamento": 4,
                 "codigoIdentificacaoCliente": "00000000013", "ufOrigemTransacao": "AM",
                 "tipoCondicionalidadeTransacao": 1, "diaJuliano": 338 },
  "campos": { "codigoOrgaoAutuador": "202010", "numeroAutoInfracao": "A000000001", "…": "…" }
}
// resposta
{ "mensagem": "RT02", "layout": "TR412-RT02", "parteFixa": {…}, "campos": {…},
  "bruto": "000012412400000000013AMBRAM1…", "origemRegra": null }
```

- Nome do campo = elemento do layout em _camelCase_ sem acentos (`Código-órgão-autuador` →
  `codigoOrgaoAutuador`); a tabela de nomes é publicada em `GET /m/{mundo}/util/layouts`.
- Valores `N` como número (ou string, se houver zeros significativos à esquerda — a tabela diz
  qual), `AN` como string sem brancos à direita, decimais como string `"195.16"`.
- O mock monta a mensagem, **executa o mesmo caminho** do endpoint normativo e devolve as duas
  formas. Nenhuma validação é feita só no JSON.
- Toda resposta JSON traz o cabeçalho `X-Renainf-Nao-Normativo: 1`.

## B.7 O que o SUT **não** pode esperar do transporte

Sessão, ordenação global entre UFs, entrega exatamente-uma-vez (reenvios acontecem — trate a chave
de A.5 item 2), nem que o mock esteja sempre disponível (a API de controle injeta indisponibilidade
e os códigos de comunicação 50, 55 e 56 — doc. 07).

# 07 — API de controle e cenários

O protocolo (doc. 03) é o que o SUT usa. A **API de controle** é o que quem **testa** usa para
montar a situação, fazer o resto do mundo agir e ver o que aconteceu. É toda convenção do mock,
em JSON, sob `/controle` (global) e `/m/{mundo}/controle` (por mundo), protegida por
`Authorization: Bearer $RENAINF_ADMIN_TOKEN`.

**Regra de ouro:** a API de controle **nunca altera regra**. Ela cria dados, move o relógio e faz
outros atores enviarem mensagens **pelo mesmo caminho** que o SUT usaria. Não existe "forçar
estado" — para pôr uma infração em certa situação, enviam-se os comandos que levam a ela.

## 1. Mundos

Um mundo é uma base isolada: dados, relógio, perfil, filas e arquivos próprios. Serve para rodar
suítes em paralelo e repetir cenários do zero.

| Método e caminho                         | Efeito                                                                            |
| ---------------------------------------- | --------------------------------------------------------------------------------- |
| `POST /controle/mundos`                  | `{ id, perfil?, semente?, relogio? }` → cria                                      |
| `GET /controle/mundos` · `GET …/{id}`    | lista / descreve (perfil efetivo, relógio, contagens)                             |
| `POST /controle/mundos/{id}/reiniciar`   | apaga o estado e recarrega a semente                                              |
| `DELETE /controle/mundos/{id}`           | remove (o `padrao` só reinicia)                                                   |
| `PUT /m/{mundo}/controle/perfil`         | troca chaves de perfil (doc. 05)                                                  |

## 2. Relógio

| Método e caminho                              | Efeito                                                                        |
| --------------------------------------------- | ----------------------------------------------------------------------------- |
| `GET /m/{mundo}/controle/relogio`             | `{ agora, modo, diaJuliano }`                                                 |
| `PUT /m/{mundo}/controle/relogio`             | `{ agora: "2026-07-01T09:00:00-03:00", modo: "fixo" \| "corrente" }`          |
| `POST /m/{mundo}/controle/relogio/avancar`    | `{ dias?, horas?, ate? , rodarBatch?: boolean }` — avança; com `rodarBatch`, executa as rotinas que venceriam no intervalo, na ordem e na data certas |

`fixo`: o tempo só anda por comando (padrão para testes). `corrente`: anda com o relógio real a
partir do instante definido. O relógio nunca volta.

## 3. Participantes e robôs

Cada UF (e cada órgão integrado diretamente) é um participante. Um participante é **operado pelo
SUT** ou por um **robô**.

`PUT /m/{mundo}/controle/participantes/{uf}`:

```json
{ "operador": "sut",   "entrega": "webhook", "webhookUrl": "http://sut:3000/renainf/entrada",
  "integrada": true,   "tempoLimiteS": 30 }
```

```json
{ "operador": "robo",  "integrada": true,
  "comportamento": { "padrao": "aceita",
                     "regras": [ { "transacao": "413", "vezes": 2, "acao": "nao-responde" },
                                 { "transacao": "414", "acao": "recusa", "codigo": "190" },
                                 { "transacao": "416", "acao": "retorno-invalido" },
                                 { "transacao": "*",   "acao": "atrasa", "segundos": 120 } ] } }
```

Ações do robô: `aceita` (000), `recusa` (com um código **permitido à UF** naquela transação — o
mock recusa a configuração se não for), `nao-responde`, `retorno-invalido` (altera identificador ou
usa código não permitido), `atrasa`. `vezes` limita a regra às _n_ primeiras mensagens.

Por padrão todas as UFs são robôs que aceitam; o teste declara quais o SUT opera.

## 4. Atores: fazer outra parte agir

`POST /m/{mundo}/controle/atores/{uf}/transacao` — envia um EV01 **em nome** da UF `{uf}` (que deve
ser robô). Corpo: a mensagem em largura fixa (`text/plain`) ou o espelho JSON. O mock preenche
sequencial e dia juliano se omitidos, processa pelo caminho normal e devolve o retorno. Use para:

- registrar infração, NA e NP como **órgão autuador de outra UF** contra um veículo da UF do SUT
  (o SUT recebe os EV02 como UF de jurisdição);
- registrar **pagamento na UF de jurisdição** de uma infração do SUT (o SUT recebe EV02 da 414);
- protocolar **defesa/recurso em outra UF** (416-01, 09, 13);
- registrar a **432** como UF de arrecadação.

## 5. Gatilhos: eventos que nascem fora das UFs

`POST /m/{mundo}/controle/gatilhos/{nome}`

| Gatilho                         | Corpo (resumo)                                                        | O que a base faz                                                                          | Origem no manual          |
| ------------------------------- | --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | ------------------------- |
| `transferencia-veiculo`         | `{ placa, novaUf, mesmoPossuidor, novoEndereco? }`                    | atualiza a BIN; gera 415 (EV01 à nova UF, EV02 à antiga) e, se mesmo possuidor, 419 ao OA. Depois da transferência, estorno de pagamento, reativação ou cancelamento de desvinculação também geram 415 (`TR415-OBS-01`) | `TR415-FLX-*`, `TR419-FLX-*` |
| `indicacao-real-infrator-cdt`   | `{ codigoRenainf, infrator: {…} }`                                    | registra e dispara 418 (EV01) ao OA e à UF de jurisdição                                  | `TR418-FLX-05..07`        |
| `solicitacao-linha-digitavel`   | `{ codigoRenainf, canal: "SNE" \| "CDT", desconto: 20 \| 40 }`        | dispara 423 (EV01) ao OA                                                                  | `TR423-FLX-*`             |
| `senatran-judicial`             | `{ codigoRenainf, comando: "416-07" \| "416-08" \| "422", processo }` | registra com origem 7, UF `BR`; informa os órgãos autuadores (EV02)                       | capítulos 416 e 422       |
| `adesao-sne`                    | `{ alvo: "veiculo" \| "pessoa" \| "orgao", chave, situacao, instante }` | altera o estado SNE usado nas 412/413/421/423/433                                       | capítulo 433              |
| `autorizacao-especial-418`      | `{ codigoRenainf, infrator }`                                         | cria a autorização que permite a 418 fora do prazo                                        | códigos 343, 419          |
| `alteracao-bin` / `alteracao-binco` | dados do veículo / condutor                                        | edita as bases sintéticas (baixa, restrição RFB, leilão, segunda CNH para o mesmo CPF…)   | códigos 041, 231, 249, 318, 405, 406 |

## 6. Rotinas batch

`POST /m/{mundo}/controle/batch/{rotina}/executar` com `rotina` ∈ `pa`, `cs`, `mc`, `bt`,
`repasse-validar` (CO), `repasse-consolidar` (CD/CE), `imagens`. Resposta: arquivos gerados e
contagens. Detalhe no doc. 09.

## 7. Falhas

`POST /m/{mundo}/controle/falhas`:

```json
{ "tipo": "comunicacao", "codigo": "50", "transacao": "411", "uf": "AM", "vezes": 1 }
```

Tipos: `comunicacao` (devolve só a parte fixa com o código de comunicação: 50 tempo esgotado, 55
sistema remoto sobrecarregado, 56 nodo inativo), `http` (503), `atraso` (segura a resposta),
`perde-retorno` (**processa** e não devolve — o caso da observação 2 dos códigos da 411: a infração
fica registrada e o SUT precisa enviar nova 411 com **condicionalidade 2** para receber o RT02 —
`D-NEG-28`). Os códigos 244 e 340 **não** são falhas injetáveis: são regra de negócio (UF de
jurisdição não integrada com resposta inconsistente; 420 ainda no _restart_).

## 8. Inspeção

| Caminho                                           | Devolve                                                                                         |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `GET …/controle/infracoes/{codigoRenainf}`        | dados, **linha do tempo de registros**, predicados, coluna da matriz, exigibilidade agora, aptidão a pontuar, pendências |
| `GET …/controle/infracoes?orgao=&auto=&placa=`    | busca                                                                                           |
| `GET …/controle/trocas?uf=&transacao=&desde=`     | mensagens trocadas (bruto + decodificado + origem da regra)                                     |
| `GET …/controle/pendencias?uf=`                   | _restart_                                                                                       |
| `GET …/controle/arquivos`                         | arquivos batch                                                                                  |
| `GET …/controle/exigibilidade/{codigoRenainf}?em=`| o cálculo, condição por condição, numa data                                                     |
| `GET …/controle/pertinencia/{codigoRenainf}`      | para cada comando: aceitaria agora? por qual regra/código?                                      |

A inspeção é para o **testador**. Um SUT que a consulte para decidir comportamento invalida a
homologação.

## 9. Cenários

Um cenário é um roteiro declarativo, versionado em `cenarios/*.json`, executável por
`POST /m/{mundo}/controle/cenarios/{nome}/executar` (cria o estado e para) ou pelo executor de
conformidade (cria o estado **e confere**).

```json
{ "nome": "interestadual-ate-np-vencida",
  "descricao": "Infração de órgão de SP sobre veículo do AM, com NA e NP; relógio após o vencimento.",
  "relogio": "2026-07-01T09:00:00-03:00",
  "participantes": { "AM": "sut", "SP": "robo" },
  "passos": [
    { "ator": "SP", "transacao": "411", "campos": { "…": "…" }, "espera": { "mensagem": "RT02", "codigo": "000" }, "guarda": { "renainf": "codigoRenainf" } },
    { "ator": "SP", "transacao": "412", "campos": { "codigoRenainf": "$renainf", "…": "…" }, "espera": { "codigo": "000" },
      "propaga": [ { "para": "AM", "mensagem": "EV02", "respostaEsperada": "RT03" } ] },
    { "avancar": { "dias": 31 } },
    { "ator": "SP", "transacao": "413", "campos": { "…": "…" }, "espera": { "codigo": "000" } },
    { "avancar": { "ate": "$vencimentoNP + 1d" } },
    { "inspeciona": "exigibilidade", "espera": { "indicador": 1 } }
  ] }
```

Cenários que devem vir prontos (a lista completa está no catálogo de conformidade):

1. ciclo feliz estadual (sem EV02) e interestadual (com EV02), até o pagamento;
2. cada papel do SUT: órgão autuador; UF de jurisdição; UF de protocolo; UF de habilitação (PA); UF
   de arrecadação (432, CD); órgão favorecido (CO, MC);
3. defesa deferida; defesa indeferida seguida de NP; advertência por escrito;
4. recurso com suspensão (416-06) e reativação (416-08); cancelamento (416-07);
5. real infrator pelo órgão e pela CDT; fora do prazo, com e sem autorização especial;
6. desvinculação e cancelamento da desvinculação; determinação judicial da SENATRAN;
7. transferência de veículo de UF (415 + 419);
8. assíncronas não respondidas → reenvio → 410 → BT;
9. perda de retorno da 411 e nova 411 com condicionalidade 2;
10. 120 dias sem NA → CS;
11. repasse completo: 414 na jurisdição → MC → CO → diagnóstico → CD → 432 → 408.

## 10. O que a API de controle **não** tem

Editar registros de infração; marcar transação como aceita sem resposta; mudar código de retorno de
uma crítica; desligar uma consistência individual (isso é chave de perfil documentada, ou não
existe).

# 09 — Arquivos batch

O manual descreve seis trocas de arquivo (p. 150–168). Os capítulos transcritos estão em
`arquivos-batch/`; os layouts em `dados/layouts-efetivos/ARQ-*.json`. Este documento diz como o
simulador as realiza. Decisões: `D-ARQ-01` … `D-ARQ-07` (doc. 05).

## 1. Canal de troca

No ambiente real os arquivos trafegam por **AutoSCP (SFG)**, que este pacote não reproduz. No
simulador há dois canais equivalentes, sobre o mesmo armazenamento:

| Canal     | Enviar ao "SERPRO"                                             | Receber do "SERPRO"                                            |
| --------- | -------------------------------------------------------------- | -------------------------------------------------------------- |
| **HTTP**  | `PUT /m/{mundo}/arquivos/{uf}/entrada/{nome}` (corpo = arquivo) | `GET /m/{mundo}/arquivos/{uf}/saida` (lista) · `GET …/saida/{nome}` |
| **Pasta** | gravar em `/dados/arquivos/{mundo}/{uf}/entrada/`              | ler de `/dados/arquivos/{mundo}/{uf}/saida/`                   |

- `{uf}` é a caixa do participante (UF, ou sigla do órgão federal/integrado). Autenticação: a
  credencial do participante (doc. 03, B.3).
- O **nome do arquivo é exatamente o do manual** e é validado. Um arquivo de entrada só é
  processado quando a rotina correspondente roda (§3); até lá fica em `recebido`.
- Arquivos texto: ISO-8859-1, um registro por linha, `CRLF` (`D-ARQ-02`). Registros de largura fixa,
  completados com brancos.
- Ambiente no nome: o simulador usa sempre a letra de **homologação** (`H`), salvo perfil
  `ambienteArquivo = P`.

## 2. Os arquivos

| Arq.        | Nome (homologação)                                   | Sentido                         | Registros                                              | Tam. | Capítulo            |
| ----------- | ---------------------------------------------------- | ------------------------------- | ------------------------------------------------------ | ---- | ------------------- |
| **PA**      | `K3249.K29822XX.HAAMMDD.PA` (XX = UF de habilitação) | base → UF de habilitação        | header 0 · multa 1 (inclusão) / 2 (exclusão) / 3 (informação) · trailer 9 | 272  | `ARQ-PA.md`         |
| **CO** ARQ.1| `K3244.K29822XX.HAAMMDD.VHHMM.CO` (XX = UF do órgão favorecido) | UF do favorecido → base | header 0 · boleto 1 **ou** GRU 2 · infração 3 · trailer 9 | 328 | `ARQ-CO-CD.md`     |
| **CO** ARQ.2| `K3249.K29822XX.HAAMMDD.VHHMM.CO`                    | base → UF do favorecido         | o mesmo arquivo, com `Código-Retorno-Execução` (326–328) preenchido | 328 | idem          |
| **CD** ARQ.3| `K3249.K29822YY.HAAMMDD.VHHMM.CD` (YY = UF de arrecadação) | base → UF de arrecadação  | cobranças consistentes, infrações **interestaduais**   | 328  | idem                |
| **CE** ARQ.4| `K3249.K29822YY.HAAMMDD.VHHMM.CE`                    | base → UF de arrecadação        | idem, infrações **estaduais**                          | 328  | idem                |
| **MC**      | `K3249.K29822XX.HAAMMDD.MC` (XX = UF do órgão autuador) | base → UF do órgão autuador  | header · pagamento · trailer                           | 51   | `ARQ-MC.md`         |
| **CS**      | `K3249.K29822XX.HAAMMDD.CS`                          | base → UF de jurisdição         | header · infração cancelada · trailer                  | 51/78/59 no manual; linhas completadas até 78 (`D-ARQ-04`) | `ARQ-CS.md` |
| **BT**      | `K3249.K29822XX.HAAMMDD.BT` (XX = UF de destino)     | base → UF de destino            | header (23) · transação (568) · trailer (13)           | variável | `ARQ-BT.md`     |
| **IMG**     | `K3244.H33211UF.DAAMMDD.VHHMM.TIMG.R0000`            | UF do órgão autuador → base     | JSON **ou** CSV; até 3 fotos por infração; ≤ 100 MB    | —    | `ARQ-IMG.md`        |
| IMG retorno | (o manual não dá o nome — `D-ARQ-07`)                | base → UF do órgão autuador     | JSON/CSV com códigos de retorno por infração           | —    | idem                |

`D-ARQ-07` — nome do arquivo de retorno de imagens: o mesmo nome do envio com `K3249` no lugar de
`K3244` (analogia com o par ARQ.1/ARQ.2 do repasse). Perguntar ao SERPRO.

O arquivo **BT** não tem registros de mesmo tamanho (23, 568 e 13 no manual): gravar cada um com o
seu tamanho. O campo `Transação` (535) leva a mensagem pendente tal como seria transmitida,
completada com brancos.

## 3. Rotinas

Cada rotina roda por comando (`POST …/controle/batch/{rotina}/executar`) ou quando o relógio do
mundo cruza a sua data, se o avanço for feito com `rodarBatch` (doc. 07). É idempotente por
(rotina, data do mundo): rodar duas vezes no mesmo dia não duplica arquivo.

### `pa` — pontuação (diária)

1. Seleciona as multas que **se tornaram aptas** desde a última execução: NP de multa registrada,
   não suspensa nem cancelada, `agora ≥ vencimento da NP + 30 dias`, ainda não pontuada
   (`ARQ-PA-CONS-01`). Gera registro **tipo 1** para a UF de habilitação do infrator.
2. Seleciona as multas **já pontuadas** que receberam suspensão (416-06), cancelamento (416-07) ou
   cancelamento da NP desde então: registro **tipo 2** (cancelamento da pontuação).
   Reativação (416-08) de multa despontuada volta a gerar tipo 1.
3. Infrator: condutor do auto → real infrator (418) → possuidor, em infração de condutor (p. 9).
   Condutores com CNH na BINCO e também com PGU (`ARQ-PA-CONS-02`).
4. Um arquivo por UF de habilitação com registros a enviar; marca `pontuacao`.
5. A partir da geração, a 418 e a 421 passam a ser recusadas para a infração (343, 337).
6. Infração 7730-2: pontuação automática suspensa, "mas manteremos o processamento para reanálise"
   (`ARQ-PA-OBS-03`). O layout tem o Tipo-Registro **3 = Informação** (p. 151), sem regra escrita:
   o mock gera tipo 3 para a 7730-2 apta e nunca tipo 1 (decisão; pendência P-33).

### `cs` — cancelamento por falta de NA (periódica)

Para cada infração **sem NA**, aplica as críticas de `ARQ-CS-CONS-01..07`; se a autuação tem mais de
120 dias, **cancela o registro** e inclui no arquivo CS da UF de jurisdição. Depois disso a
infração se comporta como cancelada (coluna d da matriz). 7730-2 excluída (`ARQ-CS-OBS-03`).

### `mc` — multas pagas e não repassadas (mensal, início do mês)

Pagamentos (414, Tipo-lançamento 1, ativos) lançados até o último dia do mês anterior, com UF de
pagamento ≠ UF do órgão autuador e **sem repasse registrado** (`ARQ-MC-CONS-01..04`). Um arquivo
por UF do órgão autuador.

### `repasse-validar` — diagnóstico do arquivo CO (mensal)

Para cada ARQ.1 em `recebido`:

1. recusa do **arquivo inteiro** pelos motivos de `ARQ-CO-CD-OBS-19` (ERRO 1 a 5) e pelos códigos
   "Arquivo Rejeitado" da tabela de diagnóstico;
2. crítica registro a registro com os códigos `A01`…`A87` (`arquivos-batch/ARQ-CO-CD.md`, tabela
   "Cód. Retorno Execução do Diagnóstico");
3. consistências `ARQ-CO-CD-CONS-01..10`: rateio conferido com a regra da p. 7, **truncando** em 2
   casas; soma dos registros tipo 3 = valor do repasse da capa; infração paga pela UF de
   arrecadação; sem duplicidade; multas pagas a partir de 01/09/2008;
4. conjunto (capa + infrações) com qualquer registro inconsistente é recusado por inteiro (`A37`);
5. grava os conjuntos consistentes em `repasse`; devolve o ARQ.2 com o código em cada registro
   (`000` nos consistentes).

Exclusão (Tipo-lançamento 2): só posições 1–52 preenchidas; recusada se já há 432 registrada (`A38`).

### `repasse-consolidar` — arquivos CD e CE (mensal, "data previamente determinada")

Agrupa os conjuntos aceitos e ainda não enviados por **UF de arrecadação**; um arquivo `.CD`
(interestaduais) e um `.CE` (estaduais) por UF. A UF de arrecadação paga e registra a **432**; a
consulta **408** passa a mostrar o repasse.

### `bt` — pendentes no _restart_ (dia 10)

Para cada UF com pendências: grava no arquivo as mensagens ainda sem aceite, **marca a data de
aceite com a data do processamento** e as retira do _restart_ (`ARQ-BT-FLX-03..04`).

### `imagens` — processamento de arquivos de imagem

Para cada arquivo IMG recebido: valida formato (JSON ou CSV com vírgula), tamanho (≤ 100 MB),
existência da infração, tipo e conteúdo Base64 de cada foto, repetição de tipo, ausência de foto,
notificação já emitida (181 — o manual não diz se NA ou NP; o mock usa a NA); códigos na tabela do capítulo. Grava as imagens aceitas e gera o retorno.
Arquivo acima do limite: **nenhum retorno** é gerado (`ARQ-IMG-CONS-07`).

## 4. O que **não** é coberto

- Versões **batch das transações** (modalidade 5) e demais arquivos do "Manual Batch RENAINF" —
  indisponível (`D-ARQ-05`; doc. 12).
- O relatório sumário que acompanha o ARQ.2 ("Acompanha um relatório sumário da operação",
  `ARQ-CO-CD-FLX-03`): sem layout no manual; o simulador o oferece só em JSON pela API de controle.
- Envio mensal da Tabela de Infrações (histórico de versões, p. 17): sem layout.

## 5. Testes obrigatórios

Para cada arquivo: (a) codificação/decodificação de todos os tipos de registro; (b) nome válido e
cada forma de nome inválido; (c) header/trailer coerentes e cada incoerência; (d) um cenário de
ponta a ponta do doc. 07 §9; (e) reexecução idempotente; (f) relógio: nada sai antes da data.

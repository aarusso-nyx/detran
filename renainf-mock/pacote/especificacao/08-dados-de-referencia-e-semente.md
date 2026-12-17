# 08 — Dados de referência e semente

O RENAINF critica quase tudo contra tabelas e contra bases vizinhas. O manual traz parte dessas
tabelas, cita outras sem trazê-las, e depende de bases (BIN, BINCO, SNE, RENACH) que não descreve.
Este documento diz de onde vem cada dado no simulador.

## 1. Três origens

| Origem                         | O que é                                                              | Onde está                         | Pode mudar?                                   |
| ------------------------------ | -------------------------------------------------------------------- | --------------------------------- | --------------------------------------------- |
| **Tabelas do manual**          | 25 tabelas do apêndice (p. 231–244) e domínios do dicionário         | `dados/tabelas.json`, `dados/dicionario.json` | não — são o manual                 |
| **Anexos oficiais**            | Tabela de Infrações e Tabela de Órgãos Autuadores                    | `anexos/` (ver `anexos/README.md`) | substituíveis por versão mais nova, sem código |
| **Semente sintética**          | tudo o que não é público nem está no manual: veículos, condutores, participantes, municípios, adesões SNE | `semente/minima/*.csv` e semente `completa` gerada | à vontade                     |

**Dado sintético nunca é dado real.** Nomes "… SINTETICO nnn", CPFs e CNPJs gerados (com dígito
verificador válido), placas e RENAVAMs inventados. É proibido carregar no simulador dado de pessoa
ou veículo real — inclusive em relatos de defeito.

## 2. Tabelas do manual

Carregadas de `dados/tabelas.json` na partida. Uso: toda coluna `tabelado = X` dos layouts é
validada contra a tabela correspondente. A correspondência **elemento → tabela** não está escrita
no manual; faz parte do WP-03 montá-la (`dados/elemento-tabela.json`), a partir do nome do elemento
e do verbete do dicionário. Casos sem tabela no manual:

| Elemento tabelado                              | Tabela                                           | Fonte no mock                                   |
| ---------------------------------------------- | ------------------------------------------------ | ----------------------------------------------- |
| `UF-…`                                         | Tabela de UFs (27 siglas + `BR`)                 | constante                                       |
| `Código-município-…` (4 N)                     | tabela de municípios (TOM)                       | `semente/…/municipios.csv` (amostra sintética)  |
| tipo, espécie, carroceria, categoria de veículo | tabelas do RENAVAM                               | `anexos/complementares/renavam/tabela-classificacao-veiculos.json` e `tabela-categorias.json` (cópia não oficial de 2019): a BIN sintética só gera combinações válidas; na **entrada**, aceitar qualquer valor numérico (o manual RENAINF não manda criticar) |
| restrições RENAJUD e de origem externa         | tabelas do RENAVAM                               | `anexos/complementares/renavam/tabelas-restricoes.json`, para valores da BIN sintética |
| `Código-marca-modelo`, cor, `código-restrição-1..4` | tabelas do RENAVAM, sem fonte localizada    | aceitar qualquer valor numérico; a BIN sintética devolve valores fixos |
| `Código-banco-pagamento`                       | tabela de bancos                                 | aceitar 3 dígitos ≠ 000                         |
| `Código-identificação-cliente`                 | Tabela de Clientes                               | `participantes.csv`                             |
| `Código-país-veículo`                          | o manual não traz; a Tabela de Codificação de Países (p. 238) é declarada para CNH estrangeira | usar a da p. 238 por aproximação (pendência P-08) |

A Tabela de Unidades de Medida (p. 243–244) traz **faixas** por unidade (ex.: km/h 20 a 500); várias
estão como "?" no manual — nessas não há crítica de faixa.

## 3. Anexos oficiais

Tratados como **existentes e normativos**. Formato interno fixo (CSV, UTF-8, cabeçalho na primeira
linha); se o anexo oficial vier em outro formato, escreve-se um **conversor** para o formato
interno — o formato interno não muda.

### 3.1 Tabela de Infrações — `infracoes.csv`

| Coluna              | Uso no simulador                                                                                          |
| ------------------- | --------------------------------------------------------------------------------------------------------- |
| `codigo_infracao` (4) + `desdobramento` (1) | existência (155, 369); a combinação deve existir (dicionário, p. 173)             |
| `descricao`         | consultas                                                                                                 |
| `responsavel`       | infração de **condutor** ou de **proprietário**: decide possuidor × condutor, a 418 (344) e a pontuação   |
| `pontos`            | arquivo PA; 407; 435                                                                                      |
| `valor_minimo`, `valor_maximo` | "valor da infração fora da faixa" (412) na 411 e na 421                                        |
| `exige_medicao`, `unidade_medida` | obrigatoriedade e coerência de medição real / limite / medição considerada (176, 177, 225, 226, 277) |
| `auto_suspensiva`   | 425 / 437                                                                                                 |
| `vigencia_inicio`, `vigencia_fim` | "infração fora de vigência" (411)                                                           |

### 3.2 Tabela de Órgãos Autuadores — `orgaos-autuadores.csv`

| Coluna                           | Uso                                                                                         |
| -------------------------------- | ------------------------------------------------------------------------------------------- |
| `codigo_orgao_autuador` (6)      | existência (152)                                                                            |
| `uf`                             | UF do órgão autuador: 157, 233, 174; papel da UF em cada infração                           |
| `esfera`, `codigo_municipio`     | consultas; 861 (órgão competente da mesma UF)                                               |
| `integrado_diretamente`          | exceção do "sem EV02 para infração estadual" (`D-NEG-09`)                                   |
| `orgao_favorecido_por_delegacao` | Tabela de Delegação do Repasse Financeiro (362; arquivo CO: A43)                            |
| `aderente_repasse`               | A74                                                                                         |
| `cnpj`, dados bancários          | 406; arquivos de repasse                                                                    |

As tabelas oficiais de códigos de infração (Anexo IV) e de órgãos autuadores (Anexo V) da Portaria
SENATRAN 354/2022 estão em `anexos/complementares/portaria-354-2022/`; `orgaos-autuadores.csv` e a
lista de códigos válidos de `infracoes.csv` saem delas. Para os demais campos de infração, `infracoes.csv` pode ser **gerado** a partir de
`anexos/complementares/mbft/fichas.json` e do art. 258 do CTB (ver `anexos/complementares/PROCEDENCIA.md`
e as ressalvas de lá: sem unidade de medida, sem vigência, sem o 5002-0), e `municipios.csv` a partir de
`anexos/complementares/municipios/municipios-siafi.csv`. O conversor é parte do WP-04.

Enquanto os anexos oficiais não estiverem em `anexos/`, a partida usa
`semente/minima/infracoes.csv` e `orgaos-autuadores.csv` — **amostras sintéticas** com códigos no
formato real e valores apenas ilustrativos. Com os anexos presentes, eles **substituem** essas duas
amostras; o resto da semente continua.

## 4. Bases vizinhas sintéticas

### BIN (veículos) — `veiculos.csv`, `veiculos-historico.csv`

Um veículo tem dados fixos e uma **linha do tempo** de (UF de jurisdição, possuidor, comprador com
comunicação de venda, arrendatário, restrição RFB, leilão). A linha do tempo existe porque a 411
busca o **possuidor à época da infração** e a 413 o **possuidor atual**; a 415/419 nascem de mudança
nessa linha (gatilho `transferencia-veiculo`). A 959 lê `principal_condutor`.

A semente deve conter, no mínimo, um veículo para cada situação que alguma crítica distingue:

| Situação                                                        | Para exercitar                         |
| --------------------------------------------------------------- | -------------------------------------- |
| placa nacional (cinza) e placa Mercosul; o mesmo veículo nos dois formatos | `D-NEG-14`, 041             |
| placa inexistente na BIN                                        | 041                                    |
| veículo baixado                                                 | 318                                    |
| veículo de UF **não integrada**                                 | ausência de EV02; 244                  |
| possuidor pessoa jurídica (CNPJ numérico e CNPJ alfanumérico)   | `D-LAY-04`; 5002-0                     |
| comunicação de venda ativa; arrendamento; restrição RFB; leilão | ordem de escolha do possuidor; 405, 406, 410 |
| veículo transferido de UF depois da infração                    | 415, 419                               |
| veículo com principal condutor (um e vários)                    | 959; observações das 402/413           |
| veículo estrangeiro (código de país)                            | 163, 164, 237                          |
| `SEMPLACA`                                                      | só com a infração 7820-0; regras próprias nas 402, 403, 411, 412, 413, 415, 418, 419, 422 (v. 11.3) |

### BINCO (condutores) — `condutores.csv`

CPF, nome, registro da CNH, UF de habilitação, modelo (Tabela de Modelo de Carteira de Habilitação,
p. 240), categoria, situação. Casos mínimos: condutor de cada UF operada no teste; condutor com PGU
(modelo sem foto); **dois registros para o mesmo CPF** (código 249); registro inexistente (231);
condutor cuja UF de habilitação atual difere da informada (251).

### SNE — `sne_adesao`

Adesões de veículo, de pessoa (possuidor, possuidor à época, principal condutor, infrator) e de
órgão autuador, com data/hora e histórico — alimentam o grupo "Indicadores de Adesão ao SNE" de
vários retornos e a 433. Criadas pelo gatilho `adesao-sne`.

### RENACH — `bloqueio_renach` e prontuário

Para 425/437 (bloqueios) e 407 (quantitativo de infrações por código no prontuário). O prontuário
da 407 é **derivado** das infrações pontuadas no próprio mundo.

## 5. Participantes

`participantes.csv`: uma linha por UF — código-identificação-cliente, integrada (Tabela de Indicador
de UF Integrada: 1/2), operador padrão (`robo`), credencial. Na semente mínima AP e RR nascem **não
integradas**, para que existam os dois casos. Órgãos federais (PRF, DNIT) e órgãos integrados
diretamente são participantes próprios, associados à sua linha de `orgaos-autuadores.csv`.

As credenciais da semente são **valores de teste**, sem valor fora do contêiner; cada instalação
pode trocá-las pela API de controle.

## 6. Semente `minima` × `completa`

- **`minima`** (`semente/minima/`, neste pacote): poucas dezenas de linhas, legíveis; cobre os
  exemplos dos documentos. Não cobre todas as situações do §4.
- **`completa`** (WP-04): gerada por programa determinístico (semente aleatória fixa), cobrindo
  **todas** as linhas das tabelas do §4, ao menos 3 órgãos por esfera e 5 UFs, 200+ veículos e
  condutores. O gerador é parte da entrega; o resultado é versionado.

## 7. Regras para dados de teste

1. Identificadores estáveis: os cenários referem-se a `placa`, `cpf`, `codigo_orgao_autuador` da
   semente pelo valor; mudar a semente `minima` quebra cenários — acrescentar, não alterar.
2. Toda infração nasce por **411**; não há carga direta de infrações (doc. 07, regra de ouro).
3. Um mundo novo tem zero infrações.
4. Datas da semente são anteriores a `2026-01-01`; os cenários fixam o relógio em 2026.

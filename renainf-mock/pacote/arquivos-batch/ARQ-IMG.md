# Arquivo com Imagens de Infrações

> Fonte: Manual RENAINF (Transacional) v. 11.5.0, a partir da p. 165. Transcrição mecânica do PDF; em divergência, vale o PDF.

## Objetivo

Gravar no sistema Renainf as imagens das infrações quando existirem. `[ARQ-IMG-OBJ-01 · p. 165]`

## Fluxo de dados

Os arquivos serão transmitidos pela UF do Orgão Autuador utilizando a ferramenta AutoSCP (SFG). `[ARQ-IMG-FLX-01 · p. 165]`

## Consistências

- 1. As imagens deverão ser enviadas após o registro da infração no sistema Renainf (transação 411) `[ARQ-IMG-CONS-01 · p. 165]`

- 2. Cada infração poderá ter até três (3) imagens `[ARQ-IMG-CONS-02 · p. 165]`

- 3. A foto 1 é a principal foto da infração. `[ARQ-IMG-CONS-03 · p. 165]`

- 4. Na transação 411, o Auto de Infração com imagem deverá ser registrado com o tipo-auto-infração 3 – Eletrônico com Imagem `[ARQ-IMG-CONS-04 · p. 165]`

- 5. Os arquivos poderão ser enviados em dois formatos: JSON ou CSV. `[ARQ-IMG-CONS-05 · p. 165]`

- 6. No arquivo com formato CSV, deve-se utilizar o caractere vírgula como separador dos campos do layout descrito a seguir. `[ARQ-IMG-CONS-06 · p. 165]`

- 7. Tamanho máximo de 100MB por arquivo. Caso exceda, poderá não ser enviado o arquivo de retorno.(Este item é apenas para informar o erro que ocorre no processo batch, e retorna um erro apenas.) `[ARQ-IMG-CONS-07 · p. 165]`

## Lay-outs

## Observações

- 1. Nome do Arquivo `[ARQ-IMG-OBS-01 · p. 165]`

- K3244.X33211UF.DAAMMDD.VHHMM.TIMG.R0000 `[ARQ-IMG-OBS-02 · p. 165]`

- Onde: `[ARQ-IMG-OBS-03 · p. 165]`

- K3244 : Constante para o arquivo de envio X : Ambiente (P - Produção, H – Homologação). 33211 : Constante, é o código de serviço. UF : Sigla da UF do Detran, ou sigla do órgão autuador. `[ARQ-IMG-OBS-04 · p. 165]`

- D : Constante para o arquivo de envio AAMMDD : Data formato Ano, Mês e Dia V : Constante para o arquivo de envio HHMM : Hora formato hora e minuto TIMG : Constante, identificando que se trata de um arquivo de imagens de infração. 0000 : Número de referência DETRAN. `[ARQ-IMG-OBS-05 · p. 166]`

## Leiaute de envio do arquivo CSV

<a id="arq-img-leiaute-de-envio-do-arquivo-csv"></a>
**Mensagem `ARQ-IMG-LEIAUTE-DE-ENVIO-DO-ARQUIVO-CSV`** — Leiaute de envio do arquivo CSV (p. 166)

| Pos. inicial | Pos. final | Tam. | Obrig. | Tabelado | Formato | Dec. | Elemento de dados | Obs. | Pág. |
|---:|---:|---:|:--:|:--:|:--:|:--:|---|:--:|---:|
|  |  | 6 | X | X | N |  | Código-orgão-autuador |  | 166 |
|  |  | 10 | X |  | AN |  | Número-auto-infração |  | 166 |
|  |  | 4 | X | X | N |  | Código-infração |  | 166 |
|  |  | 11 |  | X | N |  | Número-Renainf | 2 | 166 |
|  |  | 1 | X | X | N |  | Tipo-Foto | 1 | 166 |
| | | | | | | | **Indeterminado X AN FotoBase64** | | |
|  |  | 1 |  | X | N |  | Tipo-Foto | 1 | 166 |
| | | | | | | | **Indeterminado AN FotoBase64** | | |
|  |  | 1 |  | X | N |  | Tipo-Foto | 1 | 166 |

Obs.:   1 – Seguencial, para primeira imagen 1, para segunda 2 e para terceira 3. `[ARQ-IMG-NLAY-01 · p. 166]`

- 2 – Número-Renainf poderá ser informado com 00000000000. `[ARQ-IMG-NLAY-02 · p. 166]`

## Leiaute de Retorno do arquivo CSV

<a id="arq-img-leiaute-de-retorno-do-arquivo-csv"></a>
**Mensagem `ARQ-IMG-LEIAUTE-DE-RETORNO-DO-ARQUIVO-CSV`** — Leiaute de Retorno do arquivo CSV (p. 166)

| Pos. inicial | Pos. final | Tam. | Obrig. | Tabelado | Formato | Dec. | Elemento de dados | Obs. | Pág. |
|---:|---:|---:|:--:|:--:|:--:|:--:|---|:--:|---:|
|  |  | 6 | X | X | N |  | Código-orgão-autuador |  | 166 |
|  |  | 10 | X |  | AN |  | Número-auto-infração |  | 166 |
|  |  | 4 | X | X | N |  | Código-infração |  | 166 |
|  |  | 11 |  |  | N Códigos | de Retorno | Número-Renainf |  | 166 |
|  |  | 3 |  | X |  |  | Código-Retorno-Execução | 1 | 166 |

Obs.:   1 – Poderá se repetir dependendo da quantidade de erros com a infração `[ARQ-IMG-NLAY-03 · p. 166]`

  Exemplo de Envio de Arquivo (formato JSON): `[ARQ-IMG-NLAY-04 · p. 166]`

  { "infracoes": [ { `[ARQ-IMG-NLAY-05 · p. 166]`

    "codigoOrgaoAutuador": "000100", "numeroAutoInfracao": "RBT0000001", "codigoInfracao": "5177", "renainf": "00290792410", "fotos": [ { `[ARQ-IMG-NLAY-06 · p. 166]`

      "tipoFoto": "1", "fotoBase64": "/9j/4AAQSkZJRgABAQEASABIAAD/4QCARXhpZgAA" }, { "tipoFoto": "2", "fotoBase64": "/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAMCAgMCAg==" } `[ARQ-IMG-NLAY-07 · p. 166]`

    ] `[ARQ-IMG-NLAY-08 · p. 167]`

    }, { "codigoOrgaoAutuador": "000100", "numeroAutoInfracao": "RBT0000002", "codigoInfracao": "5002", "renainf": "00290792428", "fotos": [ `[ARQ-IMG-NLAY-09 · p. 167]`

    { "tipoFoto": "1", "fotoBase64": "/9j/4AAQSkZJRgABAQEASABIAAD/4QCARXhpZgAA" }, { "tipoFoto": "2", "fotoBase64": "/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAMCAgMCAg==" } `[ARQ-IMG-NLAY-10 · p. 167]`

    ] `[ARQ-IMG-NLAY-11 · p. 167]`

    } `[ARQ-IMG-NLAY-12 · p. 167]`

    ] `[ARQ-IMG-NLAY-13 · p. 167]`

  } `[ARQ-IMG-NLAY-14 · p. 167]`

  Exemplo de Arquivo de Resposta (formato JSON): `[ARQ-IMG-NLAY-15 · p. 167]`

  { "infracoes": [ { `[ARQ-IMG-NLAY-16 · p. 167]`

    "codigoOrgaoAutuador": "000100", "numeroAutoInfracao": "RBT0000001", "codigoInfracao": "5177", "renainf": "00290792410", "codigosRetorno": ["151", "154"] }, { "codigoOrgaoAutuador": "000100", "numeroAutoInfracao": "RBT0000002", "codigoInfracao": "5002", "renainf": "00290792428", "codigosRetorno": ["151", "154"] } `[ARQ-IMG-NLAY-17 · p. 167]`

    ] `[ARQ-IMG-NLAY-18 · p. 167]`

  } `[ARQ-IMG-NLAY-19 · p. 167]`

## Tabela Códigos de Retorno

| Código | Mensagem | Obs. | Pág. |
|---|---|---|---|
| 151 | Órgão Autuador inválido ou não Informado |  | 167 |
| 154 | Código de Infração Invalido ou não informado |  | 167 |
| 180 | Infração não cadastrada |  | 167 |
| 181 | Notificação já emitida por este órgão | 1 | 167 |
| 444 | Tipo-Foto Inválido |  | 168 |
| 445 | Foto-Base64 inválida |  | 168 |
| 446 | Foto já existente |  | 168 |
| 448 | Renainf inválido |  | 168 |
| 449 | Número do Auto de Infração inválido |  | 168 |
| 450 | Infração possui tipo de foto repetido |  | 168 |
| 451 | Nenhuma foto enviada |  | 168 |
| ERR | Erro de Comunicação | 2 | 168 |

### Observação

1 - Não permitir recebimento de fotos/imagens com NOTIFICAÇÃO JÁ EMITIDA. 2 - Ocorrido um erro interno de comunicação, enviar novamente. `[ARQ-IMG-NCOD-01 · p. 168]`


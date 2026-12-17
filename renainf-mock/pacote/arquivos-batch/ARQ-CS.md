# Arquivo com Informações de Multas canceladas por falta de Notificação de Autuação - CS.

> Fonte: Manual RENAINF (Transacional) v. 11.5.0, a partir da p. 161. Transcrição mecânica do PDF; em divergência, vale o PDF.

## Objetivo

Cancelar e gerar arquivo periodicamente da base de dados do RENAINF as infrações que estão sem registro de notificação de autuação por mais de 120 dias `[ARQ-CS-OBJ-01 · p. 161]`

## Fluxo de dados

Os arquivos serão transmitidos aos DETRANS de jurisdição utilizando a ferramenta AutoSCP (SFG). `[ARQ-CS-FLX-01 · p. 161]`

## Consistências

- Para cada Auto de infração sem Notificação de Autuação (Data NA igual 00000000), serão feitas as críticas abaixo, caso a infração atenda a todas as críticas a mesma será cancelada. `[ARQ-CS-CONS-01 · p. 161]`

  - O Auto está incompleto; `[ARQ-CS-CONS-02 · p. 161]`

  - O Auto está duplicado; `[ARQ-CS-CONS-03 · p. 161]`

  - A UF do Órgão Autuador está correta; `[ARQ-CS-CONS-04 · p. 161]`

  - A data de atuação da infração está em formato correto; `[ARQ-CS-CONS-05 · p. 161]`

  - A autuação foi feita a mais de 120 dias; `[ARQ-CS-CONS-06 · p. 161]`

  - O Auto de infração realmente está sem NA. `[ARQ-CS-CONS-07 · p. 161]`

## Observações

- O arquivo tem formato Texto (txt). `[ARQ-CS-OBS-01 · p. 161]`

- Padrão de nomes de arquivos Homologação: K3249.K29822XX.HAAMMDD.CS Produção: K3249.K29822XX.PAAMMDD.CS `[ARQ-CS-OBS-02 · p. 161]`

- o processamento de Cancelamento de infração 7730-2 está suspenso a partir de abril/2026 pela Deliberação FreeFlow 277/2026 `[ARQ-CS-OBS-03 · p. 161]`

## Leiaute de envio do arquivo

### Layout Registro HEADER

<a id="arq-cs-layout-registro-header"></a>
**Mensagem `ARQ-CS-LAYOUT-REGISTRO-HEADER`** — Layout Registro HEADER (p. 162)

| Pos. inicial | Pos. final | Tam. | Obrig. | Tabelado | Formato | Dec. | Elemento de dados | Obs. | Pág. |
|---:|---:|---:|:--:|:--:|:--:|:--:|---|:--:|---:|
| 1 | 1 | 1 | X |  | AN |  | Tipo-Registro (0=Header) |  | 162 |
| 2 | 33 | 32 | X |  | AN |  | Identificação-Arquivo |  | 162 |
| 34 | 51 | 10 | X |  | AN |  | Filler (brancos) |  | 162 |

### Layout Registro TRAILER

<a id="arq-cs-layout-registro-trailer"></a>
**Mensagem `ARQ-CS-LAYOUT-REGISTRO-TRAILER`** — Layout Registro TRAILER (p. 162)

| Pos. inicial | Pos. final | Tam. | Obrig. | Tabelado | Formato | Dec. | Elemento de dados | Obs. | Pág. |
|---:|---:|---:|:--:|:--:|:--:|:--:|---|:--:|---:|
| 1 | 1 | 1 | X |  | AN |  | Tipo-Registro (9 = Trailer) |  | 162 |
| 2 | 33 | 32 | X |  | AN |  | Identificação-arquivo |  | 162 |
| 34 | 41 | 8 | X |  | N |  | Total-registros-Cancelados |  | 162 |
| 42 | 49 | 8 | X |  | N |  | Total-registros- tipo 1 |  | 162 |
| 50 | 59 | 10 | X |  | AN |  | Filler (brancos) |  | 162 |

### Layout Registro – Dados Registros Cobrança

<a id="arq-cs-layout-registro-dados-registros-cobranca"></a>
**Mensagem `ARQ-CS-LAYOUT-REGISTRO-DADOS-REGISTROS-COBRANCA`** — Layout Registro – Dados Registros Cobrança (p. 162)

| Pos. inicial | Pos. final | Tam. | Obrig. | Tabelado | Formato | Dec. | Elemento de dados | Obs. | Pág. |
|---:|---:|---:|:--:|:--:|:--:|:--:|---|:--:|---:|
| 1 | 1 | 1 | X | X | N |  | Tipo-Registro |  | 162 |
| 2 | 36 | 35 | X | X | AN |  | Identificação-arquivo |  | 162 |
| 37 | 42 | 6 | X | X | N |  | Código-órgão-autuador |  | 162 |
| 43 | 52 | 10 | X |  | AN |  | Número-auto-infração |  | 162 |
| 53 | 56 | 4 | X | X | N |  | Código-infração |  | 162 |
| 57 | 58 | 2 | X |  | N |  | UF-Órgão-Autuador |  | 162 |
| 59 | 68 | 10 | X |  | N |  | Placa |  | 162 |
| 69 | 70 | 2 | X | X | AN |  | UF-Jurisdição |  | 162 |
| 71 | 78 | 8 | X |  | N |  | Data-Execução (AAAAMMDD) |  | 162 |


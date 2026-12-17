# Arquivo com Transações Pendentes no Restart - BT

> Fonte: Manual RENAINF (Transacional) v. 11.5.0, a partir da p. 163. Transcrição mecânica do PDF; em divergência, vale o PDF.

## Objetivo

Enviar arquivo contendo as transações pendentes no restart aos DETRANs de destino dessas transações. `[ARQ-BT-OBJ-01 · p. 163]`

## Fluxo de dados

O arquivo contém as transações RENAINF pendentes de aceite pelo DETRAN de destino. `[ARQ-BT-FLX-01 · p. 163]`

O arquivo será gerado no dia 10 de cada mês e transmitido ao DETRAN pela ferramenta AutoSCP (SFG). `[ARQ-BT-FLX-02 · p. 163]`

A data de aceite na BINIT, das transações contidas no arquivo, será atualizada com a data de processamento deste procedimento. `[ARQ-BT-FLX-03 · p. 163]`

As transações gravadas no arquivo serão automaticamente retiradas do restart. `[ARQ-BT-FLX-04 · p. 163]`

## Consistências

- N/A. `[ARQ-BT-CONS-01 · p. 163]`

## Observações

- 1. O arquivo tem formato Texto (txt). `[ARQ-BT-OBS-01 · p. 163]`

- 2. Padrão de nomes de arquivos: Homologação: K3249.K29822XX.HAAMMDD.BT Produção: K3249.K29822XX.PAAMMDD.BT onde: XX: UF de destino `[ARQ-BT-OBS-02 · p. 163]`

## Lay-outs

### Arquivo com transações pendentes no restart

### Layout Registro HEADER

<a id="arq-bt-layout-registro-header"></a>
**Mensagem `ARQ-BT-LAYOUT-REGISTRO-HEADER`** — Layout Registro HEADER (p. 164)

| Pos. inicial | Pos. final | Tam. | Obrig. | Tabelado | Formato | Dec. | Elemento de dados | Obs. | Pág. |
|---:|---:|---:|:--:|:--:|:--:|:--:|---|:--:|---:|
| 1 | 1 | 1 | X | X | N |  | Tipo-Registro (0=Header) |  | 164 |
| 2 | 9 | 8 | X | X | AN |  | Grupo-Processamento |  | 164 |
| 10 | 21 | 12 | X |  | AN |  | Data-Hora-Processamento |  | 164 |
| 22 | 23 | 2 | X | X | AN |  | UF-Destino-Arquivo |  | 164 |

### Layout Registro TRAILLER

<a id="arq-bt-layout-registro-trailler"></a>
**Mensagem `ARQ-BT-LAYOUT-REGISTRO-TRAILLER`** — Layout Registro TRAILLER (p. 164)

| Pos. inicial | Pos. final | Tam. | Obrig. | Tabelado | Formato | Dec. | Elemento de dados | Obs. | Pág. |
|---:|---:|---:|:--:|:--:|:--:|:--:|---|:--:|---:|
| 1 | 1 | 1 | X | X | N |  | Tipo-Registro (9 = Trailer) |  | 164 |
| 2 | 2 | 1 | X |  | N |  | Quantidade-Header |  | 164 |
| 3 | 12 | 10 | X |  | N |  | Quantidade-Registros-Gravados |  | 164 |
| 13 | 13 | 1 | X |  | N |  | Quantidade-Trailler |  | 164 |

### Layout Registro – Transação

<a id="arq-bt-layout-registro-transacao"></a>
**Mensagem `ARQ-BT-LAYOUT-REGISTRO-TRANSACAO`** — Layout Registro – Transação (p. 164)

| Pos. inicial | Pos. final | Tam. | Obrig. | Tabelado | Formato | Dec. | Elemento de dados | Obs. | Pág. |
|---:|---:|---:|:--:|:--:|:--:|:--:|---|:--:|---:|
| 1 | 1 | 1 | X | X | N |  | Tipo-Registro (1 = Transação) |  | 164 |
| 2 | 3 | 2 | X | X | AN |  | UF-Destino-Transação |  | 164 |
| 4 | 33 | 30 | X |  | AN |  | Identificador-Processo |  | 164 |
| 34 | 568 | 535 | X |  | AN |  | Transação |  | 164 |


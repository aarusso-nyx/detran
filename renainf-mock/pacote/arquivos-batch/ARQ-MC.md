# Arquivo com Informações de Multas pagas e não repassadas - MC

> Fonte: Manual RENAINF (Transacional) v. 11.5.0, a partir da p. 159. Transcrição mecânica do PDF; em divergência, vale o PDF.

## Objetivo

Extrair do sistema RENAINF mensalmente as informações de Registro Pagamentos (a partir de 01/09/2008) realizados no DETRANS de Jurisdição e não Repassados, no mês anterior ao processamento do arquivo `[ARQ-MC-OBJ-01 · p. 159]`

## Fluxo de dados

Os arquivos serão transmitidos aos DETRANS do órgão autuador , no início de cada mês, utilizando a ferramenta AutoSCP (SFG). `[ARQ-MC-FLX-01 · p. 159]`

## Consistências

- A Data Lançamento do pagamento da infração deve ser maior que 01/09/2008 e menor que o último dia do mês anterior ao processamento. `[ARQ-MC-CONS-01 · p. 159]`

- O Tipo de Lançamento tem que ser igual a 1, ou seja, existe um pagamento. `[ARQ-MC-CONS-02 · p. 159]`

- A UF de Pagamento deve ser diferente da UF do Órgão Autuador. `[ARQ-MC-CONS-03 · p. 159]`

- Não existir registro de Repasse Financeiro para a infração. `[ARQ-MC-CONS-04 · p. 159]`

## Observações

- O arquivo tem formato Texto (txt). `[ARQ-MC-OBS-01 · p. 159]`

- Padrão de nomes de arquivos Homologação: K3249.K29822XX.HAAMMDD.MC Produção: K3249.K29822XX.PAAMMDD.MC `[ARQ-MC-OBS-02 · p. 159]`

## Leiaute de envio do arquivo

### Layout Registro HEADER

<a id="arq-mc-layout-registro-header"></a>
**Mensagem `ARQ-MC-LAYOUT-REGISTRO-HEADER`** — Layout Registro HEADER (p. 159)

| Pos. inicial | Pos. final | Tam. | Obrig. | Tabelado | Formato | Dec. | Elemento de dados | Obs. | Pág. |
|---:|---:|---:|:--:|:--:|:--:|:--:|---|:--:|---:|
| 1 | 1 | 1 | X |  | AN |  | Tipo-Registro (0=Header) |  | 159 |
| 2 | 33 | 32 | X |  | AN |  | Identificação-Arquivo |  | 159 |
| 34 | 51 | 10 | X |  | AN |  | Filler (brancos) |  | 159 |

### Layout Registro TRAILER

<a id="arq-mc-layout-registro-trailer"></a>
**Mensagem `ARQ-MC-LAYOUT-REGISTRO-TRAILER`** — Layout Registro TRAILER (p. 160)

| Pos. inicial | Pos. final | Tam. | Obrig. | Tabelado | Formato | Dec. | Elemento de dados | Obs. | Pág. |
|---:|---:|---:|:--:|:--:|:--:|:--:|---|:--:|---:|
| 1 | 1 | 1 | X |  | AN |  | Tipo-Registro (9 = Trailer) |  | 160 |
| 2 | 33 | 32 | X |  | AN |  | Identificação-arquivo |  | 160 |
| 34 | 41 | 8 | X |  | N |  | Total-registros-tipo 1 |  | 160 |
| 42 | 51 | 10 | X |  | AN |  | Filler (brancos) |  | 160 |

### Layout Registro – Dados Registros Cobrança

<a id="arq-mc-layout-registro-dados-registros-cobranca"></a>
**Mensagem `ARQ-MC-LAYOUT-REGISTRO-DADOS-REGISTROS-COBRANCA`** — Layout Registro – Dados Registros Cobrança (p. 160)

| Pos. inicial | Pos. final | Tam. | Obrig. | Tabelado | Formato | Dec. | Elemento de dados | Obs. | Pág. |
|---:|---:|---:|:--:|:--:|:--:|:--:|---|:--:|---:|
| 1 | 1 | 1 | X | X | N |  | Tipo-Registro |  | 160 |
| 2 | 3 | 2 | X | X | AN |  | UF-órgão-autuador |  | 160 |
| 4 | 9 | 6 | X | X | N |  | Código-órgão-autuador |  | 160 |
| 10 | 19 | 10 | X |  | AN |  | Número-auto-infração |  | 160 |
| 20 | 23 | 4 | X | X | N |  | Código-infração |  | 160 |
| 24 | 31 | 8 | X |  | N |  | Data-pagamento-infração (AAAAMMDD) |  | 160 |
| 32 | 39 | 8 | X |  | N |  | Data-lançamento (AAAAMMDD) |  | 160 |
| 40 | 41 | 2 | X | X | AN |  | UF-pagamento |  | 160 |
| 42 | 48 | 7 | X |  | N |  | Valor-multa-pago (9999999) |  | 160 |
| 49 | 51 | 3 | X |  | N |  | Seqüencial-Pagamento |  | 160 |


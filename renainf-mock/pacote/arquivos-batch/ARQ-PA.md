# Arquivo com Informações da Multa para Pontuação do Infrator - PA

> Fonte: Manual RENAINF (Transacional) v. 11.5.0, a partir da p. 150. Transcrição mecânica do PDF; em divergência, vale o PDF.

## Objetivo

Informar a existência de multa de trânsito à UF de habilitação do infrator para registro na base de dados estadual e pontuação. `[ARQ-PA-OBJ-01 · p. 150]`

## Fluxo de dados

Os arquivos contêm as informações das multas RENAINF que se tornaram aptas para pontuação ou cancelamento da pontuação, Os arquivos serão transmitidos aos DETRANS de habilitação, diariamente, utilizando a ferramenta AutoSCP. `[ARQ-PA-FLX-01 · p. 150]`

## Consistências

- A multa para constar neste arquivo não pode estar suspensa ou cancelada e deve ter decorrido o prazo de vencimento da notificação de penalidade mais 30 dias. `[ARQ-PA-CONS-01 · p. 150]`

- O registro de informação da infração para pontuação será gerado para os condutores cadastrados na BINCO (modelo de habilitação com foto) e também para os condutores possuidores de PGU (modelo sem foto). `[ARQ-PA-CONS-02 · p. 150]`

## Observações

- O arquivo tem formato Texto (txt). `[ARQ-PA-OBS-01 · p. 150]`

- Padrão de nomes de arquivos Homologação: K3249.K29822XX.HAAMMDD.PA Produção: K3249.K29822XX.PAAMMDD.PA `[ARQ-PA-OBS-02 · p. 150]`

- o processamento de Pontuação Automática de infração 7730-2 está suspenso a partir de abril/2026 pela Deliberação FreeFlow 277/2026, mas manteremos o processamento para reanálise da pontuação `[ARQ-PA-OBS-03 · p. 150]`

## Lay-outs

### Arquivo Informações da Infração

### Layout Registro HEADER

<a id="arq-pa-layout-registro-header"></a>
**Mensagem `ARQ-PA-LAYOUT-REGISTRO-HEADER`** — Layout Registro HEADER (p. 150)

| Pos. inicial | Pos. final | Tam. | Obrig. | Tabelado | Formato | Dec. | Elemento de dados | Obs. | Pág. |
|---:|---:|---:|:--:|:--:|:--:|:--:|---|:--:|---:|
| 1 | 1 | 1 | X | X | AN |  | Tipo-Registro (0=Header) |  | 150 |
| 2 | 33 | 32 | X | X | AN |  | Identificação-Arquivo |  | 150 |
| 34 | 272 | 239 |  |  | AN |  | Filler (brancos) |  | 151 |

### Layout Registro TRAILER

<a id="arq-pa-layout-registro-trailer"></a>
**Mensagem `ARQ-PA-LAYOUT-REGISTRO-TRAILER`** — Layout Registro TRAILER (p. 151)

| Pos. inicial | Pos. final | Tam. | Obrig. | Tabelado | Formato | Dec. | Elemento de dados | Obs. | Pág. |
|---:|---:|---:|:--:|:--:|:--:|:--:|---|:--:|---:|
| 1 | 1 | 1 | X | X | AN |  | Tipo-Registro (9 = Trailer) |  | 151 |
| 2 | 33 | 32 | X | X | AN |  | Identificação-Arquivo |  | 151 |
| 34 | 41 | 8 | X |  | N |  | Total-registros-tipo 1 |  | 151 |
| 42 | 49 | 8 | X |  | N |  | Total-registros-tipo 2 |  | 151 |
| 50 | 57 | 8 | X |  | N |  | Total-registros |  | 151 |
| 58 | 272 | 215 |  |  | AN |  | Filler (brancos) |  | 151 |

### Layout Registro – Dados da Multa

<a id="arq-pa-layout-registro-dados-da-multa"></a>
**Mensagem `ARQ-PA-LAYOUT-REGISTRO-DADOS-DA-MULTA`** — Layout Registro – Dados da Multa (p. 151)

| Pos. inicial | Pos. final | Tam. | Obrig. | Tabelado | Formato | Dec. | Elemento de dados | Obs. | Pág. |
|---:|---:|---:|:--:|:--:|:--:|:--:|---|:--:|---:|
| 1 | 1 | 1 | X | X | AN |  | Tipo-Registro (1 = Inclusão; 2 = exclusão; 3 Informação) | - | 151 |
| 2 | 33 | 32 | X | X | AN |  | Identificação-Arquivo |  | 151 |
| 34 | 39 | 6 | X | X | N |  | Código-orgão-autuador |  | 151 |
| 40 | 49 | 10 | X |  | AN |  | Número-auto-infração |  | 151 |
| 50 | 53 | 4 | X | X | N |  | Código-infração |  | 151 |
| 54 | 54 | 1 |  | X | N |  | filler |  | 151 |
| 55 | 56 | 2 | X | X | AN |  | UF-órgão-autuador |  | 151 |
| 57 | 64 | 8 | X |  | N |  | Data-validade (AAAAMMDD) |  | 151 |
| 65 | 74 | 10 | X |  | AN |  | Placa-veiculo | 2 | 151 |
| 75 | 76 | 2 |  | X | AN |  | UF-jurisdição-veículo |  | 151 |
| 77 | 156 | 80 | X |  | AN |  | Local-ocorrência-infração |  | 151 |
| 157 | 164 | 8 | X |  | N |  | Data-infração (AAAAMMDD) |  | 151 |
| 165 | 168 | 4 | X |  | N |  | Hora-infração (HHMM) |  | 151 |
| 169 | 172 | 4 | X | X | N |  | Código-município-infração |  | 151 |
| 173 | 173 | 1 | X | X | N |  | Tipo-auto-Infração |  | 151 |
| 174 | 182 | 9 |  |  | N | 2 | Medição-real |  | 151 |
| 183 | 191 | 9 |  |  | N | 2 | Limite-permitido |  | 151 |
| 192 | 200 | 9 |  |  | N | 2 | Medição-considerada |  | 151 |
| 201 | 202 | 2 |  | X | N |  | Unidade-medida |  | 151 |
| 203 | 209 | 7 | X |  | N | 2 | Valor-auto-integral-infração |  | 151 |
| 210 | 210 | 1 | X | X | N |  | Indicador-pontuação |  | 151 |
| 211 | 250 | 40 | X |  | AN |  | Nome-infrator |  | 151 |
| 251 | 251 | 1 | X | X | N |  | Modelo-habilitação-infrator |  | 151 |
| 252 | 262 | 11 | X |  | N |  | Número-registro-CNH-infrator |  | 151 |
| 263 | 264 | 2 | X | X | AN |  | UF-expedição-CNH-infrator |  | 151 |
| 265 | 272 | 8 |  |  | N |  | Data-apresentação |  | 151 |


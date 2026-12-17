# Arquivo Repasse Financeiro – (CO/CD)

> Fonte: Manual RENAINF (Transacional) v. 11.5.0, a partir da p. 152. Transcrição mecânica do PDF; em divergência, vale o PDF.

## Objetivo

Informar ao DETRAN de arrecadação das Infrações, os valores e códigos de barras dos boletos/GRUs gerados pelos órgãos autuadores para repasse dos valores arrecadados. `[ARQ-CO-CD-OBJ-01 · p. 152]`

## Fluxo de dados

Mensalmente, o DETRAN do órgão autuador (ou o DNIT ou a PRF) transmite para o SERPRO, usando a ferramenta AutoSCP (SFG), o arquivo com os dados da cobrança dos repasses financeiros (ARQ.1). `[ARQ-CO-CD-FLX-01 · p. 152]`

O SERPRO verifica a consistência das informações, registrando no RENAINF apenas os conjuntos consistentes de boletos/GRUs e informações das infrações utilizadas no seu computo. `[ARQ-CO-CD-FLX-02 · p. 152]`

O SERPRO devolve ao DETRAN do órgão autuador (ou ao DNIT ou a PRF) o arquivo cobrança de repasse financeiro acrescentando o código de retorno da crítica de cada registro (ARQ.2). Acompanha um relatório sumário da operação. `[ARQ-CO-CD-FLX-03 · p. 152]`

O SERPRO agrupa os conjuntos consistentes de boletos/GRUs e informações das infrações, recebidos dos diversos órgãos autuadores, em novos arquivos de cobrança de repasse financeiro e na data previamente determinada, transmite esses arquivos (ARQ.3 e ARQ.4) aos DETRANs de arrecadação das multas, de modo que cada DETRAN de arrecadação recebe apenas um arquivo de repasse financeiro por mês para cada tipo, .CD para infrações interestaduais e .CE para infrações estaduais. `[ARQ-CO-CD-FLX-04 · p. 152]`

## Consistências

  - 1. A UF origem do arquivo deve ser a UF de jurisdição do órgão autuador. `[ARQ-CO-CD-CONS-01 · p. 152]`

  - 2. Todos os dados serão consistidos quanto ao formato, à obrigatoriedade e a existência em tabela, quando tabelados. `[ARQ-CO-CD-CONS-02 · p. 152]`

  - 3. Não é permitido o registro de informação de repasse em duplicidade. `[ARQ-CO-CD-CONS-03 · p. 152]`

  - 4. Não é permitido o registro de repasse com quantidade de infrações repassadas igual a zero. `[ARQ-CO-CD-CONS-04 · p. 152]`

  - 5. O registro de pagamento da infração tem que ter sido feito pela UF de arrecadação. `[ARQ-CO-CD-CONS-05 · p. 152]`

  - 6. O rateio da infração tem que estar consistente. Os valores resultantes de cálculos devem ser truncados para ter apenas duas (2) casas decimais. `[ARQ-CO-CD-CONS-06 · p. 152]`

  - 7. O valor do repasse tem que estar correto. `[ARQ-CO-CD-CONS-07 · p. 152]`

  - 8. O conjunto boleto/GRU e informações das infrações têm que estar completo. `[ARQ-CO-CD-CONS-08 · p. 152]`

  - 9. Uma infração somente pode participar de mais de um rateio, ou mais de uma vez no mesmo rateio, se a mesma tiver sido registrada no Renainf várias vezes (transação 414). O número máximo de vezes que aparecer em rateios tem que ser igual ao número de registros da 414. `[ARQ-CO-CD-CONS-09 · p. 153]`

- 10. Somente as multas pagas a partir de 01/setembro/2008 podem participar desta sistemática de rateio. `[ARQ-CO-CD-CONS-10 · p. 153]`

## Observações

- 1. Por motivo da Pandemia de Covid 19, será adicionado 180 dias para vencimento de Boleto de Repasse Financeiro. (Não será acatado data de vencimento do boleto inferior a 180 dias.) `[ARQ-CO-CD-OBS-01 · p. 153]`

- 2. Quando este procedimento for implantado, as transações 430 e 431 serão desativadas. `[ARQ-CO-CD-OBS-02 · p. 153]`

- 3. Este procedimento não pode ser utilizado para repasse dos pagamentos registrados antes da sua implantação. `[ARQ-CO-CD-OBS-03 · p. 153]`

- 4. Os arquivos são formato TXT. `[ARQ-CO-CD-OBS-04 · p. 153]`

- 5. Para repasses intraestaduais, órgãos de mesma UF, não haverá arrecadação da parte relativa ao Denatran, de R$ 6,35. `[ARQ-CO-CD-OBS-05 · p. 153]`

- 6. Padrão de nomes de arquivos (identificação do arquivo): 1-) Arquivos de Cobrança do Órgão Autuador - CO Homologação: Arq.1: K3244.K29822XX.HAAMMDD.VHHMM.CO Arq.2: K3249.K29822XX.HAAMMDD.VHHMM.CO Produção: Arq.1: K3244.K29822XX.PAAMMDD.VHHMM.CO Arq.2: K3249.K29822XX.PAAMMDD.VHHMM.CO 2-) Arquivo de Cobrança para o DETRAN de Arrecadação – CD Homologação: Arq.3: K3249.K29822YY.HAAMMDD.VHHMM.CD Produção: Arq.3: K3249.K29822YY.PAAMMDD.VHHMM.CD 3-) Arquivo de Cobrança para o DETRAN de Arrecadação Estadual – CE Homologação: Arq.4: K3249.K29822YY.HAAMMDD.VHHMM.CE Produção: Arq.4: K3249.K29822YY.PAAMMDD.VHHMM.CE 4-) Codificação: - XX é a UF do órgão favorecido (órgão autuador ou Detran com delegação); - YY é a UF do DETRAN de arrecadação da infração; - AAMMDD é data da geração do arquivo (Ano, Mês e Dia); - HHMM é a hora da geração do arquivo (Hora e Minuto); - Demais caracteres presentes no nome do arquivo são “constantes”. `[ARQ-CO-CD-OBS-06 · p. 153]`

- - Classificação: Os arquivos devem apresentar a seguinte ordenação: `[ARQ-CO-CD-OBS-07 · p. 153]`

- 1) Registro Header (Tipo 0) iniciando o Arquivo; `[ARQ-CO-CD-OBS-08 · p. 153]`

- 2) Conjunto BOLETO/GRU (individualizado pela IDENTIFICAÇÃO-REPASSE/CÓDIGO-ORGÃO): `[ARQ-CO-CD-OBS-09 · p. 153]`

- 2.1) Capa de BOLETO/GRU - Único Registro tipo 1 ou 2 iniciando o conjunto; `[ARQ-CO-CD-OBS-10 · p. 154]`

- 2.2) Detalhes Infração - Um ou vários Registros tipo 3 sucedendo a capa de BOLETO/GRU ou nenhum se o TIPO-LANÇAMENTO do BOLETO/GRU = 2 (Exclusão). `[ARQ-CO-CD-OBS-11 · p. 154]`

- 3) Repetição .... Conjunto BOLETO/GRU: `[ARQ-CO-CD-OBS-12 · p. 154]`

- 3.1) Capa de BOLETO/GRU; `[ARQ-CO-CD-OBS-13 · p. 154]`

- 3.2) Detalhes Infração. ... ... `[ARQ-CO-CD-OBS-14 · p. 154]`

- 4) Registro TRAILER (Tipo 9) finalizando o Arquivo. `[ARQ-CO-CD-OBS-15 · p. 154]`

- - O valor repasse nos registros tipos 1 e 2, correspondem ao somatório do valor-multa- repasse dos registros tipo 3 associados. `[ARQ-CO-CD-OBS-16 · p. 154]`

- - Tipo-lançamento: 1- inclusão; 2- exclusão. `[ARQ-CO-CD-OBS-17 · p. 154]`

- Para exclusão de Boleto ou GRU, os registros tipos 1 e 2 formatados nos arquivos K3244 ... CO e K3249 ... CO devem estar preenchidos somente das posições 1 a 52. E, para os arquivos K3249 ... CD e K3249 ... CE as posições 53 a 328 apresentam os dados originais do Boleto/GRU recebidos na inclusão, para fins de controle de qualidade do DETRAN. `[ARQ-CO-CD-OBS-18 · p. 154]`

- - O Arquivo de Cobrança do Órgão Autuador – CO, pode ser recusado com os seguintes sufixos: ERRO 1 – Identificação externa do arquivo fora do padrão; ERRO 2 – Identificação externa diferente da identificação interna (Heaader); ERRO 3 – UF de transmissão diferente da UF da identificação do arquivo; ERRO 4 – Arquivo enviado fora do prazo; ERRO 5 – Arquivo excede contador de infrações (limite 99.999 por boleto/GRU); `[ARQ-CO-CD-OBS-19 · p. 154]`

## Lay-outs

### Arquivo Cobrança de Repasse Financeiro

### Layout Registro HEADER

<a id="arq-co-cd-layout-registro-header"></a>
**Mensagem `ARQ-CO-CD-LAYOUT-REGISTRO-HEADER`** — Layout Registro HEADER (p. 154)

| Pos. inicial | Pos. final | Tam. | Obrig. | Tabelado | Formato | Dec. | Elemento de dados | Obs. | Pág. |
|---:|---:|---:|:--:|:--:|:--:|:--:|---|:--:|---:|
| 1 | 1 | 1 | X | X | AN |  | Tipo de Registro (0=Header) |  | 154 |
| 2 | 33 | 32 | X | X | AN |  | Identificação do Arquivo |  | 154 |
| 34 | 325 | 292 |  |  | AN |  | Preencher com 0 (zero) |  | 154 |
| 326 | 328 | 3 |  | X | AN |  | Código-Retorno-Execução |  | 154 |

### Layout Registro TRAILER

<a id="arq-co-cd-layout-registro-trailer"></a>
**Mensagem `ARQ-CO-CD-LAYOUT-REGISTRO-TRAILER`** — Layout Registro TRAILER (p. 154)

| Pos. inicial | Pos. final | Tam. | Obrig. | Tabelado | Formato | Dec. | Elemento de dados | Obs. | Pág. |
|---:|---:|---:|:--:|:--:|:--:|:--:|---|:--:|---:|
| 1 | 1 | 1 | X | X | AN |  | Tipo de Registro (9 = Trailer) |  | 154 |
| 2 | 33 | 32 | X | X | AN |  | Identificação do Arquivo |  | 154 |
| 34 | 52 | 19 |  |  | N |  | Preencher com 9 |  | 154 |
| 53 | 60 | 8 | X |  | N |  | Total-registros-tipo 1 |  | 154 |
| 61 | 68 | 8 | X |  | N |  | Total-registros-tipo 2 |  | 154 |
| 69 | 76 | 8 | X |  | N |  | Total-registros-tipo 3 |  | 154 |
| 77 | 84 | 8 | X |  | N |  | Total-registros |  | 154 |
| 85 | 325 | 241 |  |  | AN |  | Filler (brancos) |  | 155 |
| 326 | 328 | 3 |  | X | AN |  | Código-Retorno-Execução |  | 155 |

### Layout Registro – Dados do Bloqueto

<a id="arq-co-cd-layout-registro-dados-do-bloqueto"></a>
**Mensagem `ARQ-CO-CD-LAYOUT-REGISTRO-DADOS-DO-BLOQUETO`** — Layout Registro – Dados do Bloqueto (p. 155)

| Pos. inicial | Pos. final | Tam. | Obrig. | Tabelado | Formato | Dec. | Elemento de dados | Obs. | Pág. |
|---:|---:|---:|:--:|:--:|:--:|:--:|---|:--:|---:|
| 1 | 1 | 1 | X | X | AN |  | Tipo-Registro (Boleto= 1) |  | 155 |
| 2 | 33 | 32 | X |  | AN |  | Identificação do Arquivo |  | 155 |
| 34 | 35 | 2 | X | X | AN |  | UF-Órgão-Favorecido |  | 155 |
| 36 | 41 | 6 | X | X | AN |  | Código-orgão-favorecido | 1 | 155 |
| 42 | 51 | 10 | X |  | AN |  | Identificação-repasse |  | 155 |
| 52 | 52 | 1 | X | X | N |  | Tipo-lançamento | 2 | 155 |
| 53 | 54 | 2 | X | X | AN |  | UF-DETRAN-Arrecadação |  | 155 |
| 55 | 57 | 3 | X | X | N |  | Código-Banco-destino-repasse |  | 155 |
| 58 | 67 | 10 | X |  | N | 2 | Valor-Repasse |  | 155 |
| 68 | 75 | 8 | X |  | N |  | Data-Vencimento (AAAAMMDD) | 3 | 155 |
| 76 | 92 | 17 | X |  | AN |  | Nosso-Número |  | 155 |
| 93 | 136 | 44 | X |  | N |  | Código-Barras |  | 155 |
| 137 | 141 | 5 | X |  | N |  | Quantidade-infrações-repasse |  | 155 |
| 142 | 261 | 120 |  |  | AN |  | Observações |  | 155 |
| 262 | 275 | 14 | X |  | AN |  | CNPJ-Favorecido |  | 155 |
| 276 | 325 | 50 |  |  | AN |  | Filler |  | 155 |
| 326 | 328 | 3 |  | X | AN |  | Código-Retorno-Execução |  | 155 |

### Layout Registro – Dados da GRU

<a id="arq-co-cd-layout-registro-dados-da-gru"></a>
**Mensagem `ARQ-CO-CD-LAYOUT-REGISTRO-DADOS-DA-GRU`** — Layout Registro – Dados da GRU (p. 155)

| Pos. inicial | Pos. final | Tam. | Obrig. | Tabelado | Formato | Dec. | Elemento de dados | Obs. | Pág. |
|---:|---:|---:|:--:|:--:|:--:|:--:|---|:--:|---:|
| 1 | 1 | 1 | X | X | AN |  | Tipo-Registro (GRU= 2) |  | 155 |
| 2 | 33 | 32 | X | X | AN |  | Identificação do Arquivo |  | 155 |
| 34 | 35 | 2 | X | X | AN |  | UF-órgão-autuador |  | 155 |
| 36 | 41 | 6 | X | X | AN |  | Código-órgão-autuador |  | 155 |
| 42 | 51 | 10 | X |  | AN |  | Identificação-repasse |  | 155 |
| 52 | 52 | 1 | X | X | N |  | Tipo-lançamento | 2 | 155 |
| 53 | 54 | 2 | X | X | AN |  | UF-DETRAN-arrecadação |  | 155 |
| 55 | 68 | 14 | X |  | AN |  | CNPJ-DETRAN-arrecadação |  | 155 |
| 69 | 112 | 44 | X |  | AN |  | Nome-Unidade-Favorecida |  | 155 |
| 113 | 117 | 5 | X |  | N |  | Código-Recolhimento |  | 155 |
| 118 | 118 | 1 | X |  | AN |  | DV-Código-Recolhimento |  | 155 |
| 119 | 135 | 17 | X |  | N |  | Número-Referência |  | 155 |
| 136 | 137 | 2 | X |  | N |  | Mês-Competência |  | 155 |
| 138 | 141 | 4 | X |  | N |  | Ano-Competência |  | 155 |
| 142 | 149 | 8 |  |  | N |  | Data-Vencimento (AAAAMMDD) |  | 155 |
| 150 | 160 | 11 | X |  | N |  | UG-Gestão |  | 155 |
| 161 | 170 | 10 | X |  | N | 2 | Valor-Principal |  | 155 |
| 171 | 180 | 10 |  |  | N | 2 | Valor-descontos-Abatimento |  | 155 |
| 181 | 190 | 10 |  |  | N | 2 | Valor-Outras-Deduções |  | 155 |
| 191 | 200 | 10 | X |  | N | 2 | Valor-Repasse |  | 155 |
| 201 | 205 | 5 | X |  | N |  | Quantidade-infrações-repasse |  | 155 |
| 206 | 325 | 120 |  |  | AN |  | Observações |  | 155 |
| 328 | 328 | 3 |  | X | AN |  | Código-Retorno-Execução |  | 155 |

### Layout Registro – Dados Da Infração

<a id="arq-co-cd-layout-registro-dados-da-infracao"></a>
**Mensagem `ARQ-CO-CD-LAYOUT-REGISTRO-DADOS-DA-INFRACAO`** — Layout Registro – Dados Da Infração (p. 156)

| Pos. inicial | Pos. final | Tam. | Obrig. | Tabelado | Formato | Dec. | Elemento de dados | Obs. | Pág. |
|---:|---:|---:|:--:|:--:|:--:|:--:|---|:--:|---:|
| 1 | 1 | 1 | X | X | AN |  | Tipo-Registro (Infração= 3) |  | 156 |
| 2 | 33 | 32 | X | X | AN |  | Identificação do Arquivo |  | 156 |
| 34 | 35 | 2 | X | X | AN |  | UF-órgão-autuador |  | 156 |
| 36 | 41 | 6 | X | X | AN |  | Código-órgão-autuador |  | 156 |
| 42 | 51 | 10 | X |  | AN |  | Identificação-repasse |  | 156 |
| 52 | 52 | 1 |  | X | N |  | Tipo-lançamento (igual a 1) |  | 156 |
| 53 | 54 | 2 | X | X | AN |  | UF-DETRAN-arrecadação |  | 156 |
| 55 | 64 | 10 | X |  | AN |  | Número-auto-infração |  | 156 |
| 65 | 68 | 4 | X | X | N |  | Código-infração |  | 156 |
| 69 | 79 | 11 | X |  | N |  | Código-RENAINF |  | 156 |
| 80 | 88 | 9 | X |  | N | 2 | Valor-Multa-pago |  | 156 |
| 89 | 97 | 9 | X |  | N | 2 | Valor-FUNSET |  | 156 |
| 98 | 106 | 9 | X |  | N | 2 | Valor-DETRAN |  | 156 |
| 107 | 115 | 9 | X |  | N | 2 | Valor-DENATRAN |  | 156 |
| 116 | 124 | 9 | X |  | N | 2 | Valor-Multa-Repasse |  | 156 |
| 125 | 325 | 201 |  |  | AN |  | Filler (brancos) |  | 156 |
| 326 | 328 | 3 |  | X | AN |  | Código-Retorno-Execução |  | 156 |

Observações

- 1. Órgão favorecido: órgão autuador ou DETRAN com delegação. `[ARQ-CO-CD-NLAY-01 · p. 156]`

- 2. Tipo-lançamento: 1 – inclusão; 2 – exclusão. Para exclusão de boleto ou GRU, o registro deve ser preenchido da posição 1 a 52. `[ARQ-CO-CD-NLAY-02 · p. 156]`

- 3. O campo Data-Vencimento passa a ser obrigatório. `[ARQ-CO-CD-NLAY-03 · p. 156]`

## Cód. Retorno Execução do Diagnóstico do Arquivo Repasse Financeiro

| Código | Mensagem | Pág. |
|---|---|---|
| 000 | Bloqueto/GRU ou dados da infração consistentes – Arquivo Aceito | 156 |
| A01 | Tipo de registro inválido/não informado | 156 |
| A02 | Tipo de lançamento inválido/não informado | 156 |
| A03 | Identificação do arquivo inválido/não informado | 156 |
| A04 | Identificação do arquivo diferente da informada no header | 156 |
| A05 | Data de geração do arquivo inválida/não informada - arquivo recusado | 156 |
| A06 | Data de geração do arquivo maior do que a data do processamento - arquivo recusado | 156 |
| A07 | Hora de geração do arquivo inválida/não informada - arquivo recusado | 156 |
| A08 | O código de retorno não está em “branco” | 156 |
| A09 | UF do Órgão Autuador/Favorecido inválida/não informada | 156 |
| A10 | UF do Órgão Autuador/Favorecido diferente da informada no header | 156 |
| A11 | Órgão Autuador/Favorecido inválido/não informado | 156 |
| A12 | Órgão Autuador/Favorecido não cadastrado | 156 |
| A13 | Órgão Favorecido não pode ser a PRF ou o DNIT | 156 |
| A14 | Órgão Autuador deve ser a PRF ou o DNIT | 156 |
| A15 | Identificação do repasse inválida/ não informada | 156 |
| A16 | Identificação de repasse não registrada | 156 |
| A17 | Identificação do repasse já registrada | 156 |
| A18 | UF do DETRAN de Arrecadação da infração igual à UF do órgão Autuador/Favorecido | 157 |
| A19 | UF do DETRAN de Arrecadação da infração inválida/não informada | 157 |
| A20 | CNPJ inválido/não informado | 157 |
| A21 | do CNPJ inválido | 157 |
| A22 | Nome da Unidade Favorecida não informado | 157 |
| A23 | Código de recolhimento inválido/não informado | 157 |
| A24 | do código de recolhimento inválido/não informado | 157 |
| A25 | Número de referência inválido/não informado | 157 |
| A26 | Mês de competência inválido/não informado | 157 |
| A27 | Ano de competência inválido/não informado | 157 |
| A28 | UG-Gestão inválida/não informada | 157 |
| A29 | Código do banco destino do repasse inválido/não informado | 157 |
| A30 | Nosso Número não informado | 157 |
| A31 | Código de barras inválido/não informado | 157 |
| A32 | DV do código de barra inválido | 157 |
| A33 | Data de vencimento inválida | 157 |
| A34 | Valor do repasse inválido/não informado | 157 |
| A35 | Valor do repasse divergente do apurado nas infrações do conjunto | 157 |
| A36 | Quantidade de infrações repassadas inválida/não informada | 157 |
| A37 | Bloqueto/GRU recusado – há inconsistência no conjunto de infrações | 157 |
| A38 | Cancelamento de Bloqueto/GRU com repasse registrado | 157 |
| A40 | UF do Órgão Autuador inválida/não informada | 157 |
| A41 | Órgão autuador/favorecido não pertence à UF indicada no nome do arquivo | 157 |
| A43 | Órgão autuador diferente do órgão beneficiário e sem delegação | 157 |
| A44 | Número do auto de infração não informado | 157 |
| A45 | Código da infração inválido/não informado | 157 |
| A46 | Código RENAINF inválido/não informado | 157 |
| A47 | UF do DETRAN de Arrecadação diferente do Bloqueto/GRU | 157 |
| A48 | Infração não registrada como paga | 157 |
| A49 | Registro de infração em duplicidade | 157 |
| A50 | Infração já registrada em outro repasse | 157 |
| A51 | Multa inexistente no RENAINF | 157 |
| A52 | Multa não pertence a um veículo da UF do DETRAN de arrecadação | 157 |
| A53 | Valor do repasse incorreto no registro tipo 3 | 157 |
| A54 | Valor recolhido para o FUNSET inválido/não informado | 157 |
| A55 | Valor recolhido para o DETRAN inválido/não informado | 157 |
| A56 | Valor recolhido para o DENATRAN inválido/não informado | 157 |
| A57 | Valor recolhido para o DENATRAN incorreto | 157 |
| A58 | Valor recolhido para o DETRAN incorreto | 157 |
| A59 | Valor recolhido para o FUNSET incorreto | 157 |
| A60 | Valor principal informado não é numérico | 157 |
| A61 | Valor desconto abatimento informado não é numérico | 157 |
| A62 | Valor outras deduções informado não é numérico | 157 |
| A63 | Valor da multa inválido/não informado | 157 |
| A64 | Valor da multa não existe no RENAINF | 157 |
| A65 | Quantidade de infrações do repasse diverge da informada no registro de dados do Bloqueto/GRU | 157 |
| A66 | Total de registros diferente do informado no trailler | 157 |
| A67 | Total de registros inválido/não informado | 157 |
| A68 | Total de registros tipo 1 diferente do informado no trailler | 157 |
| A69 | Total de registros tipo 1 inválido / não informado | 157 |
| A70 | Total de registros tipo 2 diferente do informado no trailler | 158 |
| A71 | Total de registros tipo 2 inválido / não informado | 158 |
| A72 | Total de registros tipo 3 diferente do informado no trailler | 158 |
| A73 | Total de registros tipo 3 inválido / não informado | 158 |
| A74 | Órgão autuador não aderente ao Módulo de Repasse Financeiro do RENAINF | 158 |
| A75 | Há registros do tipo GRU e Boleto no mesmo arquivo – Arquivo Rejeitado | 158 |
| A76 | Arquivo já recebido e aceito anteriormente – Arquivo Rejeitado | 158 |
| A77 | Duplicidade de header – Arquivo Rejeitado | 158 |
| A78 | Localização de trailer inválida. Deve ser o último registro – Arquivo Rejeitado | 158 |
| A79 | Duplicidade de trailer – Arquivo Rejeitado | 158 |
| A80 | Ausência de trailer – Arquivo Rejeitado | 158 |
| A81 | Ausência de Boleto/GRU – Arquivo Rejeitado | 158 |
| A82 | Formato inválido em campos de registros – Arquivo Rejeitado | 158 |
| A83 | Existência de tipo de registro inválido – Arquivo Rejeitado | 158 |
| A84 | Data de pagamento da multa fora do limite para uso deste processo | 158 |
| A85 | Pagamento de multa recusado para o período de consolidação dos repasses | 158 |
| A86 | Dados informados indevidamente; informar somente os dados para exclusão. | 158 |


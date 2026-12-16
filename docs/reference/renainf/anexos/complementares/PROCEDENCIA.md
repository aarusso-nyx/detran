# Procedência dos documentos complementares

Copiados em 05/12/2026. São **apoio** ao manual, não o substituem: em divergência sobre o
comportamento do RENAINF, vale o manual (`fonte/`). O uso de cada um e o que ainda falta estão em
`anexos/FONTES-COMPLEMENTARES.md`.

| Arquivo | O que é | Natureza |
| --- | --- | --- |
| `mbft/mbft-2022-anexo-res-contran-985.pdf` · `.txt` | Manual Brasileiro de Fiscalização de Trânsito, anexo da Res. CONTRAN 985/2022 (830 p.); o `.txt` é a camada de texto do PDF | oficial |
| `mbft/res-contran-985-2022.pdf` | Resolução que aprova o MBFT | oficial |
| `mbft/res-contran-1003-2023.pdf` | Resolução que altera o MBFT; o anexo é imagem, sem texto | oficial |
| `mbft/fichas.json` | 415 fichas do MBFT em JSON, com as alterações das Res. 1.003/2023, 1.009/2024 e 1.013/2024 | **derivado** — extração de terceiros; ver ressalvas |
| `mbft/amendments.json` | transcrição dos anexos (publicados como imagem) das três resoluções de alteração, com o que ficou ilegível | **derivado** |
| `mbft/metrological-tables.json` | tabelas de valores referenciais de medição (Res. CONTRAN 432/2013, Anexo I; 798/2020, Anexo III) | **derivado** |
| `legislacao/ctb-lei-9503-consolidada.txt` · `.html` | Código de Trânsito Brasileiro consolidado (Planalto), como capturado em ago/2026 | oficial |
| `legislacao/res-contran-918-2022.pdf` | multas, notificações, arrecadação e repasse | oficial |
| `legislacao/res-contran-931-2022-sne.pdf` · `.txt` | Sistema de Notificação Eletrônica | oficial |
| `legislacao/res-contran-900-2022.pdf` | defesa prévia e recursos | oficial |
| `legislacao/portaria-senatran-997-2022.pdf` · `.txt` | talão eletrônico; exige o Código RENAINF nas notificações | oficial |
| `legislacao/portaria-senatran-139-2025.pdf` · `.txt` | acesso aos sistemas da SENATRAN | oficial |
| `legislacao/convenio-detran-pr-224-2022.pdf` · `.txt` | convênio DETRAN-PR × município: exemplo real de rateio; cita a "Portaria 02/2018", Anexos II e V | público; exemplo, não norma nacional |
| `municipios/municipios-siafi.csv` | Lista de municípios do SIAFI (Tesouro Nacional): `siafi;cnpj;nome;uf;ibge`, sem cabeçalho, 5.589 linhas | oficial, de outro órgão |
| `ws-denatran/ws-denatran-api-doc-v1-2018.pdf` | WS Denatran – API-Doc v1 (SERPRO, 2018): interface REST de consulta | oficial, antiga |

## Obtidos na pesquisa online (05/12/2026)

| Arquivo | O que é | Natureza |
| --- | --- | --- |
| `portaria-354-2022/portaria-senatran-354-2022.pdf` | Portaria SENATRAN 354/2022 (campos mínimos do AIT; revoga a Portaria DENATRAN 59/2007 e outras) — gov.br | oficial |
| `portaria-354-2022/portaria-354-2022-anexos-consolidado-jan2023.pdf` · `.txt` | Anexos I a VI, versão publicada em jan/2023 (135 p.): **Anexo IV – Tabela de códigos de enquadramento** (439 código+desdobramento), **Anexo V – Tabela de codificação dos órgãos autuadores**, Anexo VI – países. O `.txt` é a camada de texto | oficial |
| `portaria-354-2022/portaria-354-2022-anexos-abr2022.pdf` | os mesmos anexos na versão original de abr/2022 (235 p.) | oficial, superada |
| `portaria-354-2022/orgaos-autuadores-anexo-v.csv` | 5.623 linhas `codigo,nome` extraídas do Anexo V (o código 111200 aparece duas vezes na fonte) | **derivado** do `.txt`; conferir com o PDF |
| `renainf-normas/res-contran-932-2022-renainf.pdf` · `.txt` | Res. CONTRAN 932/2022 — organização e funcionamento do RENAINF (revoga 637/2016 e 677/2017) | oficial |
| `renainf-normas/serpro-apresentacao-renainf-sne-radar-forum-municipios.pdf` | apresentação do SERPRO ao Fórum Nacional dos Municípios (ANTP): lista de transações e arquivos batch, SNE, RADAR | público; sem layouts |

## Manual RENAVAM (fornecido em 05/12/2026)

| Arquivo | O que é | Natureza |
| --- | --- | --- |
| `renavam/manual-renavam-usuario-detran-2019-05-31-copia-nao-oficial.pdf` · `.txt` | "Manual de Sistema RENAVAM – Manual de Usuário DETRAN", versão de 31/05/2019, 598 p. (PDF gerado por conversor; baixado de site de compartilhamento) | conteúdo do SERPRO em **cópia não oficial** e de 2019 — usar como referência, confirmar com a versão oficial |
| `renavam/TR-912.json` · `TR-912-texto-extraido.txt` | transcrição da seção 6.12 (transação 912) | **derivado** |
| `renavam/TR-911.json`, `TR-913.json`, `TR-941.json`, `TR-942.json`, `TR-959.json` | fluxo, layouts e códigos de retorno dessas transações, por extração automática com verificação de contiguidade das posições | **derivado** — conferir com o PDF antes de usar |
| `renavam/tabela-categorias.json`, `tabela-classificacao-veiculos.json`, `tabelas-restricoes.json` | Tabela de Categorias (p. 32), Tabela de Classificação de Veículos (p. 33–37: tipo × 1º dígito da marca × espécie × carrocerias possíveis) e as seis tabelas de restrição (Código Origem, Tipo Origem, Tipo, Estado, Indicador RENAJUD, Tipos RENAJUD — p. 38–41, 47, 51, 67–69) | **derivado** — a classificação foi transcrita visualmente (a extração automática embaralha as células); ver `observacoes` em cada arquivo |
| `renavam/tabela-mensagens-retorno.json`, `tabelas-motivos.json` | Tabela de Mensagens de Retorno do RENAVAM (p. 52–59; 328 linhas, 327 códigos de 000 a 906) e as sete tabelas de motivo (p. 60–66) | **derivado** — extração automática das mensagens, com uma linha recomposta à mão; são códigos do **RENAVAM**, não do RENAINF |
| `renavam/tabelas-alteracoes-csv.json`, `tabela-regras-de-para.json`, `tabela-tribunais.json`, `tabelas-diversas.json` | as demais tabelas do capítulo 2: alterações de características e CSV (p. 23–27, 44), regras “De × Para” (p. 28–31), tribunais (p. 70–72), correção de chassi/RENAVAM, estado da estampagem, etapa e estado da transação, indicador de integração de estado, indicador de recall (p. 45–50) e o arquivo de controle (p. 22) | **derivado** — extração automática validada por contagem de colunas; com isso **todas as 28 tabelas** do manual RENAVAM estão transcritas |
| `renavam/dicionario-de-dados.json` | Dicionário de Dados do RENAVAM (apêndice 8.2, p. 535–585): 365 verbetes, 410 nomes de dado, com tamanho, formato, descrição, críticas e valores; inclui a comparação com `dados/dicionario.json` | **derivado** — extração automática; três verbetes com células deslocadas no manual foram recompostos e marcados |

O RENAVAM usa a mesma parte fixa de 37 posições, a mesma tabela de códigos de comunicação e o mesmo
ciclo EV01/RT01/RT02 do RENAINF. O manual traz também as transações 911, 913, 941, 942 e 959 e as
tabelas de categorias, classificação de veículos e restrições. **Não** traz marca/modelo, cor nem
municípios.

## Arquivos complementares da busca de 05/12/2026

| Arquivo local | Conteúdo verificado | Origem |
| --- | --- | --- |
| [Índice dos municípios integrados ao SNT](municipios/snt/INDICE.md) | Página nacional (2.128 municípios na consulta), 24 relações estaduais em HTML e duas em XLSX (RS e SP). As 26 relações são as vinculadas pela página nacional. O índice registra a origem de cada arquivo. | [Municipalização — SENATRAN](https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-Senatran/municipalizacao-senatran/) |
| [Integração dos municípios ao SNT](municipios/snt/integracao-municipios-snt.pdf) | Apresentação oficial (32 p.) sobre procedimentos para integração municipal. | [SENATRAN](https://www.gov.br/transportes/pt-br/assuntos/transito/arquivos-senatran/integralizacao-dos-municipios.pdf/view) |
| [Retificação de 16/05/2022](portaria-354-2022/portaria-354-2022-retificacao-2022-05-16.pdf) · [Retificação de 08/11/2024](portaria-354-2022/portaria-354-2022-retificacao-2024-11-08.pdf) | Retificações do Anexo V da Portaria SENATRAN 354/2022. O PDF consolidado de janeiro de 2023, já arquivado, foi conferido por SHA-256 com o download oficial. O CSV derivado permanece na versão registrada acima. | [Retificação de 2022](https://www.gov.br/transportes/pt-br/assuntos/transito/arquivos-senatran/portarias/2022/Portaria3542022R.pdf/@@display-file/file) · [Retificação de 2024](https://www.gov.br/transportes/pt-br/assuntos/transito/arquivos-senatran/portarias/2022/Portaria3542022R2.pdf/@@display-file/file) · [Anexos I a VI](https://www.gov.br/transportes/pt-br/assuntos/transito/arquivos-senatran/portarias/2022/Portaria3542022AnexoN4.pdf/@@display-file/file) |
| [Acórdão TCU 1799/2026, relatório, voto e instrução](renaest/acordao-tcu-1799-2026-relatorio-voto-instrucao.pdf) | Expediente oficial remetido ao Congresso (190 p.). A peça 65 é citada nas p. 29 e 114 do PDF. A bibliografia na p. 183 identifica o Manual RENAEST de abril de 2021, versão 1.5.2, do SERPRO. | [Senado Federal](https://legis.senado.gov.br/sdleg-getter/documento/download/999c65c7-8abf-4491-9ab1-325169e46ef9?disposition=inline) |
| [Resolução CONTRAN 808/2020](renaest/res-contran-808-2020-renaest.pdf) | Cópia institucional do DOU (5 p.). Os arts. 3º e 4º referenciam o Manual do Sistema RENAEST e a metodologia de registro e envio. | [SECOM-MT](https://www.secom.mt.gov.br/documents/9895421/10093064/Resolu%C3%A7%C3%A3o%2Bn%C2%BA%2B808%2Bdo%2BCONTRAN.pdf/fea0e275-2ee3-61dd-d304-5bc8efaf1dea) |
| [Edital republicado do Pregão Presencial 60/2023 — Carapicuíba](renainf-normas/carapicuiba-pregao-presencial-60-2023-edital.pdf) | O Anexo I, p. 117 do PDF, atribui ao SERPRO o Manual RENAINF BATCH e exige envio e retorno por arquivos K para as transações 411, 412, 413, 414, 416, 418, 420 e 422. O edital e a lista pública de anexos não disponibilizam o manual. | [Pregão, processo 47341/2023](https://www.carapicuiba.sp.gov.br/portal/editais/0/1/2627/) · [PDF republicado](https://www.carapicuiba.sp.gov.br/editais/bc590fe7f1ed3cac888dd1810b7a1112.pdf) |
| [Edital 007/2023 — DETRAN-RR](renainf-normas/detran-rr-edital-007-2023.pdf) | A seção 2.12.9 (p. 51) descreve atividades de processamento batch do RENAINF, incluindo batimento e pontuação. | [DETRAN-RR](https://www.detran.rr.gov.br/wp-content/uploads/2023/07/EDITAL-DE-LICITACAO-007-23-ALTERADO.pdf) |

### Acesso às cópias citadas

- **RENAVAM.** A [prévia pública](https://pdfcoffee.com/manual-renavam-atual-062019-pdf-free.html)
  exibe a edição de 31/05/2019 e exige reCAPTCHA para baixar o PDF pela página. A edição integral
  de 598 páginas já consta da seção anterior. A seção 6.12 e a transação 912 foram conferidas no
  arquivo local.
- **RENACH.** O [espelho do manual de novembro de 2015](https://pt.scribd.com/document/649407448/Anexo-Do-Relatorio-Ou-Informacao-Tecnica-555690-2021-08)
  tem leitura indexada e exige conta para obter o arquivo pelo botão de download. O
  [relatório do DETRAN-SE](https://www.detran.se.gov.br/download.asp?id=3252&tipo=transparencia#page=11)
  menciona o manual v8.1 e respondeu HTTP 403 na tentativa de baixar o PDF.
- **RENAEST.** A [ficha pública do processo TC 021.469/2025-3](https://conecta-tcu.apps.tcu.gov.br/tvp/79175389)
  avisa que há peças sem acesso automático. Abrir a aba **Peças** redirecionou à autenticação.
  Para obter a peça 65, o fluxo indicado pelo TCU é
  [Solicitar acesso aos autos, peças e informações processuais](https://portal.tcu.gov.br/carta-de-servicos/servicos-processuais/vista-e-copia-de-processos).
  O expediente público acima contém a referência à peça. O arquivo da peça 65 segue pendente.
- **Manual Batch RENAINF.** O edital de Carapicuíba identifica o título, a autoria e as transações
  exigidas, mas a busca no processo público e nas fontes indexadas não encontrou o PDF nacional.
  O [Manual RENAINF Prefeituras SP v8.6](https://pt.scribd.com/document/619777426/Manual-RENAINF-Prefeituras-Versao-8-6)
  registra leiautes históricos da PRODESP e exige conta para download. O endereço antigo do
  [Manual Prefeituras SP v5.3 na EMDEC](https://www.emdec.com.br/eficiente/repositorio/Licitacoes/24371.pdf#page=12)
  respondeu 404, embora a pesquisa ainda indexe trechos. A
  [apresentação do SERPRO sobre a modalidade Batch](https://files.antp.org.br/forum-nacional/102a-reuniao/apresentacao-fnm-serpro.pdf#page=7)
  foi conferida por SHA-256 com a cópia já arquivada.

### Diligência no processo de Carapicuíba 47.341/2023 (05/12/2026)

Consultei os nove arquivos publicados no [Pregão Presencial 60/2023](https://www.carapicuiba.sp.gov.br/portal/editais/0/1/2627/).
O Manual RENAINF BATCH é citado pelo edital e pelo Contrato 79/2023. Os nove PDFs não têm
arquivos incorporados. As atas identificam dois documentos internos úteis para localizar
eventuais anexos técnicos da contratação.

| Arquivo local | Conteúdo verificado | Origem |
| --- | --- | --- |
| [Contrato 79/2023](renainf-normas/carapicuiba-contrato-79-2023.pdf) | A p. 73 do PDF repete a exigência de envio e retorno dos arquivos K de acordo com o Manual RENAINF BATCH do SERPRO. | [Prefeitura de Carapicuíba](https://www.carapicuiba.sp.gov.br/editais/8569705ac1a8df7b1af9d2987eb95394.pdf#page=73) |
| [Ata de avaliação técnica](renainf-normas/carapicuiba-ata-avaliacao-tecnica-pregao-60-2023.pdf) | Cita o Memorando nº 867/SMTT/2023, referente à avaliação da documentação de qualificação técnica. | [Prefeitura de Carapicuíba](https://www.carapicuiba.sp.gov.br/editais/79dc505a57d92d0641719eb097e8256c.pdf) |
| [Aprovação da prova de conceito](renainf-normas/carapicuiba-aprovacao-prova-conceito-pregao-60-2023.pdf) | Cita a Comunicação Interna nº 987/SMTT/2023 e o parecer da equipe técnica sobre as amostras e a prova de conceito. | [Prefeitura de Carapicuíba](https://www.carapicuiba.sp.gov.br/editais/a751c1f1850aa2251c09502493f0ff32.pdf) |

A [ata do TCESP, p. 51](https://www.tce.sp.gov.br/sites/default/files/atas/2024_09_17_segunda_26so.pdf#page=51)
confirma o processo **TC-000606.989.24-2**, que julgou o pregão e o contrato.
A [API pública de tramitação](https://www.tce.sp.gov.br/api-tramitacao-processos-numero-xml/60698924)
retornou movimentação, sem link para o manual ou para a íntegra dos autos. O manual e os
dois documentos internos citados pelas atas não foram localizados nas publicações consultadas.

## Ressalvas

- O Anexo IV da Portaria 354 **é** a tabela de códigos do RENAINF e prevalece sobre `mbft/fichas.json`
  para existência de código, infrator, gravidade/pontos e órgão competente. Traz o **5002-0** e 27
  outros códigos que o MBFT não tem; não traz 7790-0, 7803-0, 7811-0 e 7820-0 (posteriores a
  jan/2023 — ver Portarias SENATRAN que alteram o Anexo IV). Continua sem valor em R$, unidade de
  medida e vigência.

- **`fichas.json` não é a Tabela de Infrações do RENAINF.** É o MBFT estruturado. Usar só os campos
  que reproduzem a ficha: `framing_code` (`745-50` = código 7455, desdobramento 0), `article`,
  `description`, `severity`, `penalty`, `points_label`, `infrator`, `competencia`, `status`,
  `amended_by`, `pages`. Os campos `approach_class`, `required_fields`, `required_instrument`,
  `movement_required`, `requires_*`, `allows_no_approach` e `curation_notes` são **curadoria de
  terceiros**, não texto oficial: ignorar.
- Não há valor em reais, unidade de medida nem vigência. Valor = art. 258 do CTB × multiplicador de
  `penalty`. O código **5002-0** não existe no MBFT.
- Res. CONTRAN 1.012/2024 e 1.031/2026 não estão aplicadas.
- Antes de usar um código de `fichas.json`, conferir a ficha no PDF pelas páginas de `pages`.
- A lista do SIAFI foi adotada como tabela de municípios de 4 dígitos por equivalência conferida em
  amostra; a tabela da SENATRAN continua pendente.
- O WS Denatran descreve **outra interface**; serve para nomes de campo e exemplos, não para o
  protocolo de largura fixa.
- Os resumos e anotações que acompanhavam esses documentos na origem **não** foram copiados.

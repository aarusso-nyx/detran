# Fontes complementares e roteiro de pesquisa

Situação em 05/12/2026. Este arquivo diz **que documentos oficiais, além do manual, ajudam a fechar
as pendências de `especificacao/12-lacunas-e-pendencias.md`**, quais já foram localizados e o que
ainda precisa ser procurado. Vale a mesma regra de isenção do pacote: só entram **documentos e
tabelas de origem oficial ou pública**; código, contratos inferidos e anotações de outros projetos
não são fonte.

## 1. Documentos já localizados — copiados para `anexos/complementares/` (ver `PROCEDENCIA.md` lá)

| Documento | O que resolve | Limite |
| --- | --- | --- |
| **Manual Brasileiro de Fiscalização de Trânsito** — anexo da Res. CONTRAN 985/2022 (830 p.; ~412 fichas), com as alterações das Res. 1.003/2023, 1.009/2024 e 1.013/2024 | Tabela de Infrações (P-01): código e desdobramento (`745-50` = 7455-0), descrição, amparo legal, gravidade, multiplicador da multa, infrator (condutor / proprietário / PF-PJ), competência, pontuação | não traz valor em R$, unidade de medida nem vigência; **5002-0 não consta** (multa por não identificação do condutor, sem ficha); 7820-0 só na versão com as alterações; Res. 1.012/2024 e 1.031/2026 não aplicadas; o anexo da 1.003/2023 é imagem |
| **CTB** (Lei 9.503/1997 consolidada) | valores por gravidade (art. 258: 293,47 / 195,23 / 130,16 / 88,38), pontos (art. 259), responsável (art. 257), NA/NP e prazos (arts. 280–290), SNE (282-A), descontos (284), FUNSET 5% (320) | — |
| **Res. CONTRAN 918/2022** | NA/NP, prazos, real infrator, descontos de 20%/40%, juros SELIC, FUNSET 5%, informação à SENATRAN até o dia 20 | não fala do RENAINF, de R$ 6,35 / R$ 13,30 nem do calendário de repasse; art. 21 conflita com a Lei 14.599/2023 |
| **Res. CONTRAN 931/2022** (SNE) e **900/2022** (defesa e recurso) | regras de adesão, ciência eletrônica, desconto de 40%; formulários e prazos de defesa/recurso | só regra jurídica, sem interface |
| **Portaria SENATRAN 997/2022** (talão eletrônico) e **139/2025** (acesso aos sistemas) | obrigação do Código RENAINF nas notificações; SERPRO como operador; requisitos de acesso (certificado ICP-Brasil) | não definem formato do Código RENAINF nem ambiente de homologação |
| **Lista de municípios do SIAFI** (Tesouro Nacional; 5.589 linhas: código de 4 dígitos, CNPJ, nome, UF, IBGE) | tabela de municípios de 4 dígitos (P-08) | a fonte é o Tesouro, não a SENATRAN; a equivalência com a "Tabela do DENATRAN"/TOM foi conferida por amostra, não por inteiro |
| **WS Denatran – API-Doc v1** (SERPRO, 2018; 117 p.) | nomes de campos e modelos JSON de consultas de veículo, condutor e infração; hosts e exigência de certificado | interface REST de **consulta**, distinta do protocolo transacional; sem tabelas de código; antiga |
| Convênio DETRAN-PR × município (224/2022) | exemplo real de rateio; aponta a norma que rege o repasse interestadual: **Portaria 02/2018, Anexos II e V** ("procedimentos financeiros do RENAINF") | a portaria em si não foi localizada |

Uso no pacote: MBFT + CTB permitem montar `infracoes.csv` com valor derivado da gravidade e do
multiplicador; `exige_medicao`, `unidade_medida`, `auto_suspensiva` e vigência continuam sem fonte
(derivar do texto da ficha é trabalho manual e fica marcado como **inferido**).

## 2. Pendências reavaliadas

| Pendência | Situação |
| --- | --- |
| Tabela de Infrações | **em boa parte resolvida** pelo MBFT + CTB; faltam unidade de medida, vigência, 5002-0 e a tabela oficial de códigos do RENAINF para conferência |
| Tabela de municípios | **resolvida na prática** (SIAFI), com ressalva de origem |
| Regras jurídicas de prazo, desconto, FUNSET | **resolvidas** (CTB, 918, 931, 900) |
| Tabela de Órgãos Autuadores | **resolvida** quanto a código e nome (§5); faltam esfera, município e dados bancários |
| Manual Batch RENAINF; versões anteriores do manual | **aberta** (sabe-se que existe a v. 11.3.0, de março/2024) |
| Manuais RENAVAM/BIN e RENACH/BINCO; transações 912 e 417; tabelas de veículo | **aberta** |
| Bancos, países de veículo, clientes | **aberta** (bancos e países têm fonte pública provável) |
| Rateio: R$ 6,35 / R$ 13,30, base com desconto, calendário, conteúdo do `.CE` | **quase resolvida** pela Portaria DENATRAN 2/2018 (§5); falta o `.CE` |
| Código RENAINF (dígito verificador), AutoSCP/SFG, amostras reais de mensagens e arquivos | **aberta** |
| Ambiente de homologação do SERPRO | **aberta** |
| Interface realmente usada pelos produtos | **nova** — ver §3 |

## 3. Ponto novo: gateway estadual

Há indício de que ao menos um DETRAN acessa as bases nacionais por um **gateway estadual com API
própria** (contratos Swagger "RENAINF 1.4.x", "RENAVAM 1.9.x", "RENACH 1.19.x"), e não pelo
protocolo de largura fixa diretamente. Se os adaptadores dos produtos falarem com esse gateway, o
simulador precisa de uma **fachada adicional** com esse contrato, sobre o mesmo núcleo. Decisão do
contratante; exige os contratos Swagger, que não são públicos.

## 4. Roteiro de pesquisa online

Em ordem de valor para o simulador.

1. **Tabela de códigos de infração do RENAINF** — Portaria SENATRAN 354/2022 e seus anexos (campos
   mínimos do AIT e tabela de enquadramentos); antecessoras Portaria DENATRAN 59/2007 e 03/2016;
   planilhas "tabela de infrações/enquadramentos" publicadas por DETRANs, DER, PRF e DNIT (costumam
   trazer infrator, gravidade, valor e órgão competente); o código **5002-0**.
2. **Tabela de Órgãos Autuadores** — lista da SENATRAN de órgãos e municípios integrados ao SNT com
   código de 6 dígitos; dados abertos (dados.gov.br, portal de serviços da SENATRAN); listas de
   DETRANs e de sistemas de multas municipais.
3. **Norma financeira do RENAINF** — "Portaria 02/2018" (DENATRAN/SENATRAN), Anexos II e V; Res.
   CONTRAN que organizam o RENAINF e o repasse (637/2016, 677/2017 e antecessoras 155/2004,
   576/2016); origem dos valores R$ 6,35 e R$ 13,30; calendário mensal de repasse; GRU-FUNSET.
4. **Manual Batch RENAINF** e outras versões do manual transacional (v. 11.3.0 e anteriores; histórico
   ajuda a datar regras) — sites de DETRANs, empresas estaduais de TI (Celepar, Prodesp, Procergs,
   Prodemge, Prodam) e anexos de editais.
5. **Manuais RENAVAM/BIN e RENACH/BINCO** do SERPRO — transações 912 e 417, pontuação e bloqueios;
   tabelas de marca/modelo, tipo, espécie, carroceria, categoria, cor e restrições.
6. **Editais e termos de referência** de sistemas de processamento de multas (pregões municipais e
   estaduais): frequentemente anexam layouts, tabelas e exemplos de arquivos do RENAINF.
7. **Código RENAINF** — regra de formação e dígito verificador; **AutoSCP / SFG** do SERPRO
   (transferência de arquivos, nomes `K3244`/`K3249`).
8. **APIs atuais do SERPRO/SENATRAN** — versões novas do WSDenatran, catálogo de APIs do SERPRO
   (consulta SENATRAN, SNE, CDT), documentação de homologação e de credenciamento.
9. **Alterações recentes** — Res. CONTRAN 1.012/2024 e 1.031/2026 (MBFT); texto legível do anexo da
   1.003/2023; Deliberação CONTRAN 277/2026 (_free flow_, infração 7730-2); Lei 14.599/2023 e Lei
   14.071/2020 (prazos, pontuação, desconto).
10. **Tabelas auxiliares públicas** — bancos (BACEN/FEBRABAN, código de compensação); países
    (tabela usada pelo RENAVAM); TOM da Receita Federal, para conferir a lista do SIAFI por inteiro.
11. **Repositórios públicos** — buscas por `renainf`, `EV01 RT02`, `BINIT`, `K3249`, nomes de campos
    do dicionário; servem para achar **documentos e amostras**, não para copiar código.
12. **Material de treinamento e apresentações** do SERPRO/SENATRAN/DETRANs sobre RENAINF (fluxos de
    repasse, SNE, real infrator pela CDT), e respostas a pedidos pela Lei de Acesso à Informação.

O que a pesquisa pública provavelmente **não** resolve e depende de ofício à SENATRAN/SERPRO ou ao
gateway estadual: Tabela de Órgãos Autuadores completa, Manual Batch, manuais RENAVAM/RENACH,
ambiente e massa de homologação, contratos do gateway.

## 5. Resultado da pesquisa online (05/12/2026)

Arquivos obtidos estão em `anexos/complementares/` (ver `PROCEDENCIA.md`). Do que foi só lido, fica
o endereço.

### Resolvido ou muito reduzido

| Tópico | Achado | Fonte |
| --- | --- | --- |
| Tabela de Infrações | **Portaria SENATRAN 354/2022, Anexo IV**: 439 códigos com desdobramento, descrição resumida, artigo, infrator, gravidade com pontos e órgão competente; inclui o 5002-0. Alterado pelas Portarias SENATRAN 1.230/2022, 1.477/2022 e 4/2023 (cria o 6068-5) e por outras posteriores | gov.br — obtido |
| Tabela de Órgãos Autuadores | **Portaria 354/2022, Anexo V**: 5.623 códigos de 6 dígitos (0xxxxx federais, 1UUxxx DETRAN/DER por UF, 2xxxxx prefeituras). O manual do RENAINF ainda cita a Portaria 59/2007, revogada por esta | gov.br — obtido |
| Países | Portaria 354/2022, Anexo VI (11 códigos: Argentina 10 … Outros 99) — para veículo e condutor estrangeiros | gov.br — obtido |
| Norma que organiza o RENAINF | **Res. CONTRAN 932/2022** (vigente; revogou 637/2016 e 677/2017): registro obrigatório, Código RENAINF nas notificações, dedução de FUNSET e custos operacionais, repasse por boleto, informação até o dia 20 | gov.br — obtido |
| Rateio e calendário | **Portaria DENATRAN 2/2018** (revogou a 74/2008), Anexos IV a VI: 5% FUNSET sobre o **valor arrecadado**; R$ 6,35 ao DENATRAN (3,00 gestão + 3,35 infraestrutura) e R$ 13,30 ao DETRAN de registro do veículo (11,00 operação e tarifa + 2,30 defesas e recursos), só quando a multa é de outro órgão; arquivo de rateio **até o dia 10**, lotes consistentes aos arrecadadores **até o dia 11**, pagamento **até o dia 20** (ou dia útil seguinte), registro do pagamento até o último dia útil do mês; pagamento de multa registrado em 1 dia útil; boleto de repasse com vencimento de até 180 dias; custos não devolvidos se a multa é cancelada | legisweb.com.br/legislacao/?id=355281 — lido, não obtido; buscar o texto no DOU de 10/01/2018 |
| Município | a Portaria 354 manda usar a TOM da Receita Federal; no Anexo III o código de município tem 5 posições, no manual do RENAINF tem 4 | gov.br — obtido |
| Alterações do MBFT | Res. CONTRAN 1.031/2026 cria as fichas 516-91, 516-92, 757-91, 757-92 | gov.br/transportes/.../resolucoes/resolucao10312026.pdf |

Efeito nas pendências: a Tabela de Órgãos Autuadores e o código 5002-0 deixam de estar em aberto; o
rateio passa a ter base de cálculo ("valor arrecadado") e calendário (dias 10, 11 e 20) com fonte.
Seguem sem fonte: `.CE`, unidade de medida por infração, vigência, esfera e município de cada órgão
(o Anexo V só dá código e nome), dados bancários.

### Encontrado, mas incompleto

- **Manual RENAVAM (SERPRO), versão de 31/05/2019** — cópia não oficial em pdfcoffee.com
  ("Manual - Renavam Atual 062019"). O sumário confirma a transação **912 – Consulta base estadual
  por placa**, a parte fixa de 37 posições e uma tabela de códigos de retorno da comunicação; o
  corpo da 912 não foi lido. Vale obter o arquivo inteiro.
  Tentativa de 05/12/2026: a página só expõe uma prévia (sumário, introdução, transações 230–237 e
  trechos do dicionário); a seção 6.12 (912) não está nela, e o arquivo completo exige passar por
  uma verificação "não sou robô" — precisa ser baixado por uma pessoa. Uma cópia mais antiga
  (v. 8.0, julho/2011, em docplayer.com.br, "Ministério das Cidades") tem a mesma seção, mas o
  endereço não respondeu. Da prévia, úteis para o simulador: a interface "APLIC456" como camada de
  comunicação entre a BIN e as bases estaduais; mensagens da BIN à UF com UF de origem `BR`,
  confirmadas pela UF mantendo sequencial e origem e trocando só a UF de transmissão (mesma regra do
  RENAINF); códigos de retorno do RENAVAM que citam o RENAINF (600, 601, 604: multa ou infração
  exigível).
  **Atualização:** o arquivo foi fornecido e a 912 lida — ver `complementares/renavam/TR-912.json`.
  Na 912 quem **responde** é a base estadual da UF de jurisdição: EV01 de 44 posições (parte fixa +
  placa de 7), RT01 (001, 003, 056), RT02 de 498 posições com veículo, proprietário e endereço, RT03
  com até 7 veículos de mesma placa. O mesmo manual confirma que as posições 33–34 da parte fixa
  seguem a tabela de comunicação (verbete `CÓDIGO-RETORNO-TRANSAÇÃO`) e repete, na 959, o mesmo
  erro de posições do CPF apontado em `ERR-04` — o erro é da origem, não deste manual.
  Também lidas e transcritas (`complementares/renavam/TR-9xx.json`):
  - **911** – consulta à base estadual por chassi: par da 912 (EV01 de 58 posições; RT02 idêntico ao
    da 912, 498 posições; RT03 com até 8 veículos; códigos 001, 003, 055). Respondida pela base
    estadual.
  - **913** – consulta por código RENAVAM, respondida pela **BIN**: EV01 de 48; se houver de 2 a 8
    veículos, RT03 e novo envio EV02 (88 posições) escolhendo um; RT02 de 448 posições; códigos 000,
    001, 003, 017, 018, 019, 048, 065.
  - **941 / 942** – consulta à base estadual por chassi / por placa **sem endereço do
    proprietário**, para entidades com "software de resposta audível": o solicitante envia à BIN,
    que repassa à UF de jurisdição; EV01 leva a UF de jurisdição; RT02 de 428 posições; códigos
    001, 003, 055 ou 056, 075 (UF de jurisdição inválida), 085 (sem conexão com a UF).
  - **959** – consulta principal condutor: RT02 (238) e RT03 **idênticos** aos do manual do
    RENAINF; o EV01 tem o mesmo erro de posições; códigos 000, 001, 003, 023, 056, 065, 077, 209,
    223; "Versão 1.0.0 – em discussão". Pesquisa por chassi, placa ou RENAVAM (ao menos um);
    estado 0 = todos, 1 = só ativos.
  Os tamanhos de RT03 que o manual dá em prosa não batem com as posições (911: 125 × 129; 912: 139
  × 143; 913: 131 × 133).
- **Serviço de registro de código de órgão autuador** (gov.br): pedido pelo SUPER com o Anexo II
  da Portaria 2/2018; prazo de até 120 dias; contato cgsie@transportes.gov.br. Não publica lista.
- **Acesso e homologação**: o serviço "Acessar os sistemas informatizados" da SENATRAN prevê etapa
  de homologação com entrega da documentação técnica; a Portaria 2/2018, art. 5º, manda pedir
  acesso ao "ambiente de testes do RENAINF". Sem procedimento público detalhado.
- **Deliberação CONTRAN 277/2026** (_free flow_): confirmada por fontes secundárias; nenhuma cita o
  código 7730-2. Ler o texto oficial.
- **DETRAN-MG, "Portfólio RENAINF" (2020)** e **DETRAN-RJ/SEFAZ-RJ, "Anexo Técnico Sistemas
  DETRAN"** (cita arquivo de cobrança e repasse enviado ao SERPRO): não abriram (certificado; bloqueio
  de IP). Tentar de outra rede.
- **CETRAN-GO**, tabela de órgãos e municípios integrados: fora do ar na consulta.

### Não encontrado

Manual Batch RENAINF; versões anteriores do manual transacional; cópia integral do manual do RENACH e leiaute da transação 417;
regra do dígito verificador do Código RENAINF; AutoSCP/SFG (a página de suporte do SERPRO só lista
"Connect:Direct"); tabelas de marca/modelo, cor, espécie em arquivo; editais com layouts; repositórios
públicos com layouts (a busca no GitHub não trouxe nada útil); documentação atual do WSDenatran.
Estes dependem de ofício à SENATRAN/SERPRO ou do gateway estadual.

## 6. Arquivamento e verificação de acesso (05/12/2026)

- **SNT.** Arquivadas a lista da SENATRAN e as 26 relações estaduais que ela vincula. O Anexo V da
  Portaria 354/2022 foi conferido com a fonte oficial e as duas retificações foram arquivadas.
- **RENACH.** Identificado um espelho público da edição de novembro de 2015. A obtenção do PDF
  depende de conta no site. O leiaute da 417 segue pendente.
- **RENAEST.** Arquivado o expediente público do TCU que identifica o Manual RENAEST v1.5.2
  (abril de 2021) como peça 65 do TC 021.469/2025-3. A aba de peças exige autenticação.
- **Batch RENAINF.** O edital republicado do Pregão 60/2023 de Carapicuíba, p. 117, atribui ao SERPRO
  o Manual RENAINF BATCH e identifica as transações de envio e retorno em arquivos K. O edital
  está arquivado. A cópia do manual nacional e os leiautes da modalidade 5 seguem pendentes.

[Arquivos locais, fontes e acesso aos documentos](complementares/PROCEDENCIA.md#arquivos-complementares-da-busca-de-05122026).

  **Tabelas de veículo lidas** (`complementares/renavam/`):
  - `tabela-categorias.json` — 12 categorias (01 PARTICULAR … 12 ACORDO DE COOPERAÇÃO INTERNACIONAL).
  - `tabela-classificacao-veiculos.json` — 20 tipos (2 a 26; faltam 1, 9, 12, 15, 16, 24), 5 espécies
    (1 Passageiro, 2 Carga, 3 Misto, 5 Tração, 6 Especial), 162 códigos de carroceria (101–271 e
    999 = Nenhuma) e 348 combinações tipo × espécie × carroceria; inclui o 1º dígito do código de
    marca/modelo admitido por tipo. Imperfeições do manual anotadas em `observacoes`.
  - `tabelas-restricoes.json` — Tipo Origem (01 Detran, 02 Financeiras), Código Origem (27 UFs +
    138 códigos COMPE de 2019), Tipo Restrição (só `001000`), Estado Restrição (1 a 5), Indicador
    de Restrição RENAJUD (0/1/2) e Tipos de Restrição RENAJUD (1 a 4).
  - **Continua sem fonte:** o domínio de `código-restrição-1..4` (2 N) dos retornos de veículo —
    o manual usa o campo e não traz a tabela; as tabelas de marca/modelo, cor e municípios do
    RENAVAM também não estão no manual.

  **Mensagens de retorno e motivos lidos** (`complementares/renavam/`):
  - `tabela-mensagens-retorno.json` — 327 códigos de retorno do RENAVAM (000 a 906; o 661 vem
    repetido no manual). Servem para os retornos das transações 911, 912, 913, 941, 942 e 959;
    **não** substituem os códigos de retorno do RENAINF. Citam o RENAINF: 600 (multa ativa
    exigível), 601 (infração e/ou multa ativa exigível) e 604 (veículo baixado na BIN com infração
    e/ou multa); 046 e 525 (veículo com débito de multas) e 521 (código débito multas inválido).
  - `tabelas-motivos.json` — motivos de cancelamento de comunicação de venda (1–6), de cancelamento
    de emissão de CRV (1–3), de correção do código RENAVAM (1–2), de emissão de CRLV (1–4), de
    emissão de CRV (01–16 e 20, com a transação que atualiza), de evento (01–02) e de exclusão de
    principal condutor (01–06).

  **Demais tabelas lidas** (`complementares/renavam/`) — com elas, as 28 tabelas do capítulo 2 do
  manual RENAVAM estão transcritas:
  - `tabelas-diversas.json` — **Indicador de Integração de Estado** (1 não integrado; 2 integrado e
    disponível; 3 integrado e não disponível; 4 integrado e veículo não existe na UF), **Etapa e
    Estado da Transação** (recepção, validação, processamento, transmissão, expedição → APLIC 456),
    correção de chassi/RENAVAM, estado da estampagem (Emplaca), indicador de recall e o layout do
    arquivo de controle (parte fixa + cinco data-horas + etapa/estado).
  - `tabelas-alteracoes-csv.json` — 105 alterações de características (7 sem CSV, 2 inativas, 90
    com CSV, 6 de CSV sem autorização prévia); tipos M, T, F, S, P.
  - `tabela-regras-de-para.json` — 97 regras (F01, M01–M60, P01, S01, T01–T34) com os tipos de
    veículo de origem e a regra de cada um dos 12 atributos após a alteração, mais a legenda.
  - `tabela-tribunais.json` — 105 tribunais e conselhos (falta o TRE-CE no manual).
  - O manual **não traz** tabelas de combustível, cor, marca/modelo, municípios nem o domínio de
    `código-restrição-1..4`, embora as use.

  **Dicionário de Dados lido** (`complementares/renavam/dicionario-de-dados.json`, apêndice 8.2,
  p. 535–585): 365 verbetes / 410 nomes de dado, com tamanho, formato, descrição, críticas e valores.
  - Em comum com o dicionário do RENAINF (209 elementos): 34 nomes; 5 divergem — `NÚMERO-PROCESSO`
    (20 AN × 30 A), `NÚMERO-SEQUENCIAL-TRANSAÇÃO` (6 × **4**, embora a parte fixa do próprio
    RENAVAM use 6 posições) e as três UFs da parte fixa (AN × alfabético). Vale o RENAINF.
  - Úteis ao mock: `NÚMERO-SEQUENCIAL-TRANSAÇÃO` "por código de transação, inicializado diariamente
    em 1"; `DIA-JULIANO` de 1 a 366; modalidades 1 vídeo, 2 telex, 3 CPU assíncrona, 4 CPU síncrona,
    5 lote; condicionalidade 3 (confirmação, só roubo/furto); `CÓDIGO-RENAVAM` com dígito
    verificador módulo 11 (pesos 2 a 9, cíclicos); dígitos de CPF/CNPJ; formatos de placa.
  - O dicionário **confirma que não traz** as tabelas de restrição (`CÓDIGO-RESTRIÇÃO`, 2 N: "tabela
    de natureza de restrições … preconizada pelo DENATRAN"), marca/modelo, cor, combustível,
    municípios e clientes: remete todas a tabelas externas do DENATRAN.

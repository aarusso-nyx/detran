# Dicionário de Dados

> Fonte: Manual RENAINF (Transacional) v. 11.5.0, a partir da p. 170. Transcrição mecânica do PDF; em divergência, vale o PDF.

    Observação:

  Os campos de data dentro do Sistema RENAINF são definidos com tamanho de 8 dígitos, no formato AAAAMMDD. Entretanto, nas transações de consulta os campos de data são apresentados com o tamanho de 6 dígitos, no formato AAMMDD, para possibilitar a inclusão de maior quantidade de informação nessas transações. Para auxiliar na diferenciação desses campos, foi incluído o sufixo “- t6” no nome do elemento de dados das transações de consulta. Esses elementos de dados não estão listados neste Dicionário de Dados pois se referem ao mesmo elemento de dado listado sem o referido sufixo.

A

  ANO-COMPETÊNCIA     Tamanho: 4     Formato: NUMÉRICO

  Descrição:  Ano controlado pelo órgão autuador. Críticas: É obrigatório e numérico

  ARGUMENTO-PESQUISA     Tamanho: 14     Formato: ALFANUMÉRICO

  Descrição:  Identificação do CNH (modelo Renach ou PGU), CPF ou CNPJ objeto da pesquisa. Críticas: Campo alfanumérico, devendo se alinhado à esquerda.

B

  BAIRRO-IMÓVEL-POSSUIDOR     Tamanho: 20     Formato: ALFANUMÉRICO

  Descrição:  Nome do bairro do imóvel do possuidor do veículo.

| Críticas: | Pág. |
|---|---|

C

  CEP-IMÓVEL-POSSUIDOR     Tamanho: 8     Formato: ALFANUMÉRICO

  Descrição:  Código de endereçamento Postal (CEP) do imóvel do proprietário do veículo. Críticas: Alfabético, no formato NNNNNCCC, sendo:

      NNNNN - Código básico do CEP, numérico e maior do que zero. CCC - complemento do CEP. Quando informado, deve ser numérico e quando não informado, deve estar em branco.

  CNPJ-CORRENTISTA     Tamanho: 14     Formato: ALFANUMÉRICO Descrição:  Número do CNPJ do titular da conta-corrente do órgão autuador para crédito da arrecadação. Críticas: Deve ter o formato AAAAAAAAAAAAAA, sendo:

      13a. posição = dígito verificador módulo 11 das 12 primeiras posições 14a. posição = dígito verificador módulo 11 das 13 primeiras posições. O dígito verificador do CNPJ é calculado seguindo a regra descrita ao final deste manual:

  CNPJ-DETRAN-ARRECADAÇÃO     Tamanho: 14     Formato: ALFANUMÉRICO

  Descrição:  Número do CNPJ do Detran de arrecadação da multa. Críticas: Deve ter o formato AAAAAAAAAAAAAA, sendo:

      13a. posição = dígito verificador módulo 11 das 12 primeiras posições 14a. posição = dígito verificador módulo 11 das 13 primeiras posições.

  CNPJ-FAVORECIDO     Tamanho: 14     Formato: ALFANUMÉRICO

  Descrição:  Número do CNPJ do órgão cedente do boleto. Críticas: Deve ter o formato AAAAAAAAAAAAAA, sendo:

      13a. posição = dígito verificador módulo 11 das 12 primeiras posições 14a. posição = dígito verificador módulo 11 das 13 primeiras posições.

  CÓDIGO-AGÊNCIA     Tamanho: 5     Formato: ALFANUMÉRICO Descrição:  Código da agência do órgão autuador para crédito da arrecadação.

| Críticas: | Pág. |
|---|---|

CÓDIGO-AGÊNCIA-DESTINO-REPASSE     Tamanho: 5     Formato: ALFANUMÉRICO Descrição:  Código da agência (com dígito verificador) do órgão autuador para a qual foi repassado o valor devido das

      multas arrecadadas pela UF de jurisdição do veículo.

Críticas: Campo obrigatório.

CÓDIGO-AGÊNCIA-ORIGEM-REPASSE     Tamanho: 5     Formato: ALFANUMÉRICO

Descrição:  Código da agência (com dígito verificador) da UF de jurisdição do veículo que arrecadou multas a partir da

      qual está sendo repassado o valor devido ao órgão autuador.

Críticas: Campo obrigatório.

CÓDIGO-AGÊNCIA-PAGAMENTO     Tamanho: 5     Formato: ALFANUMÉRICO

Descrição:  Código da Agencia, com dígito verificador, na qual foi realizado o pagamento da infração.

| Críticas: | Pág. |
|---|---|

CÓDIGO-BANCO     Tamanho: 3     Formato: NUMÉRICO Descrição:  Código do banco do órgão autuador para crédito da arrecadação. Críticas: Numérico.

CÓDIGO-BANCO-DESTINO-REPASSE     Tamanho: 3     Formato: NUMÉRICO

Descrição:  Código do banco (sem dígito verificador) do órgão autuador no qual vai ser depositado o valor devido das

      multas arrecadadas pela UF de jurisdição do veículo.

Críticas: Campo obrigatório, formato numérico, validado contra tabela de bancos do Renainf.

CÓDIGO-BANCO-ORIGEM-REPASSE     Tamanho: 3     Formato: NUMÉRICO

Descrição:  Código do banco (sem dígito verificador) da UF de jurisdição do veículo que arrecadou multas a partir do

      qual está sendo repassado o valor devido ao órgão autuador.

Críticas: Campo obrigatório, formato numérico.

CODIGOS-BANCOS     Tamanho: 45     Formato: NUMÉRICO

Descrição:  Relação de bancos onde o boleto enviado pelo órgão autuador poderá ser pago, pode ser enviados até 15

      bancos, a relação apresentada ao usuário SNE.

Críticas: Obrigatório, Numérico.

CÓDIGO-BANCO-PAGAMENTO     Tamanho: 3     Formato: NUMÉRICO

Descrição:  Código do Banco no qual foi realizado o pagamento da infração. Críticas: Numérico.

CÓDIGO-BARRAS     Tamanho: 44     Formato: NUMÉRICO

Descrição:  Código de barras do boleto de cobrança do repasse financeiro. Críticas: É obrigatório e numérico. O DV é calculado segundo a seguinte regra de negócio:

      Calculo do Dígito Verificador do Código de Barras: Utilizar o módulo 11, descrito abaixo, considerando os 43 dígitos que compõem o código de barras, já excluída a 5ª posição (é o próprio DV): a) Multiplicar cada um, iniciando-se da direita para a esquerda e pela sequência de 2 a 9, ou seja; 2, 3, 4, 5, 6, 7, 8, 9, 2, 3, 4, ... e assim por diante; b) Somar o resultado de cada produto obtido na multiplicação do item anterior, obtendo-se um total “X”; c) Dividir o total “X” por 11 (Y = X/11) e determinar o resto da divisão (R); d) Calcular o DV (Dígito Verificador Geral) através da expressão DV = 11 – R. Observação: Utilizar o dígito 1 para os restos: 0, 10 ou 1 (zero, dez, um).

CÓDIGO-CARROCERIA-VEÍCULO     Tamanho: 3     Formato: NUMÉRICO Descrição:  Código que identifica a carroceria do veículo.

      Ex: carroceria aberta, fechada, ambulância, bombeiro...

Críticas: Numérico. Pertencer à tabela de carroceria de veículos do Sistema RENAVAM.

CÓDIGO-CATEGORIA-VEÍCULO     Tamanho: 2     Formato: NUMÉRICO

Descrição:  Código que identifica a categoria do veículo. Críticas: Numérico. Pertencer à tabela de categorias de veículos do Sistema RENAVAM. Valores: Valores: Ex: Particular, Aluguel, Oficial ...

CÓDIGO-COR-VEÍCULO     Tamanho: 2     Formato: NUMÉRICO

Descrição:  Código que identifica a cor predominante do veículo. Críticas: Numérico. Pertencer a tabela de cores de veículos do Sistema RENAVAM.

CÓDIGO-DESDOBRAMENTO-INFRAÇÃO     Tamanho: 1     Formato: NUMÉRICO

Descrição:  Código de desdobramento da infração. Críticas: É obrigatório, numérico e a combinação infração e desdobramento deve existir na Tabela de Infrações do

      RENAINF.

CÓDIGO-ESPÉCIE-VEÍCULO     Tamanho: 1     Formato: NUMÉRICO

Descrição:  Código que identifica a espécie do veículo. Críticas: Numérico. Pertencer a tabela de espécies de veículos do Sistema RENAVAM. Valores: Ex: passageiro, carga, corrida...

CÓDIGO-IDENTIFICAÇÃO-CLIENTE     Tamanho: 11     Formato: NUMÉRICO

Descrição:  Código para identificação do cliente, fornecido pelo DENATRAN, para controle de acesso ao Projeto

      RENAVAM.

Críticas: Numérico, diferente de zero. Deve pertencer a Tabela de Clientes do Sistema RENAVAM, preconizada pelo

      DENATRAN.

CÓDIGO-IDENTIFICAÇÃO-DEPÓSITO     Tamanho: 20     Formato: ALFANUMÉRICO

Descrição:  Código de identificação do depósito informado no repasse ao órgão autuador dos valores devidos de

      multas arrecadadas pela UF de jurisdição do veículo.

| Críticas: | Pág. |
|---|---|

CÓDIGO-INFRAÇÃO     Tamanho: 4     Formato: NUMÉRICO

Descrição:  Código da infração de trânsito, conforme Tabela de Infrações do DENATRAN. Críticas: É obrigatório, numérico e deve existir em Tabela de Infrações do RENAINF.

CÓDIGO-LINHA-DIGITAL     Tamanho: 50     Formato: NUMÉRICO

Descrição:  Linha digitável do código de barra para pagamento. Críticas: Numérico.

CÓDIGO-MARCA-MODELO     Tamanho: 6     Formato: NUMÉRICO

Descrição:  Código que identifica a marca/modelo de um veículo. Críticas: Numérico. Deve pertencer à Tabela de Marca/Modelo de veículos do Sistema RENAVAM, preconizada pelo

      DENATRAN.

CÓDIGO-MODALIDADE-PROCESSAMENTO     Tamanho: 1     Formato: NUMÉRICO

Descrição:  Código identificador da modalidade de processamento informado pelo usuário que originou a transação. Críticas: Numérico. Valores: 1 – Vídeo (para aqueles que tenham terminais ligados diretos à BIN)

      - 2 – Telex

      - 3 – CPU assíncrona (transações CPU x CPU que não exigem resposta imediata)

      - 4 – CPU síncrona (transações CPU x CPU que exigem resposta REAL-TIME)

      - 5 – LOTE (para processamento batch)

CÓDIGO-MUNICÍPIO-EMPLACAMENTO     Tamanho: 4     Formato: NUMÉRICO

Descrição:  Código que identifica o município onde o veículo está licenciado. Críticas: Numérico. Deve pertencer a Tabela de Municípios do Sistema RENAVAM.

CÓDIGO-MUNICÍPIO-IMÓVEL-POSSUIDOR     Tamanho: 4     Formato: NUMÉRICO

Descrição:  Código do município do endereço do possuidor do veículo, conforme Tabela do DENATRAN. Críticas: Numérico. Deve pertencer a Tabela de Municípios do Sistema RENAVAM.

CÓDIGO-MUNICÍPIO-INFRAÇÃO     Tamanho: 4     Formato: NUMÉRICO

Descrição:  Código do município onde ocorreu a infração de trânsito, conforme Tabela do DENATRAN. Críticas: Numérico. Deve pertencer a Tabela de Municípios do Sistema RENAVAM.

CÓDIGO-ORGÃO-AUTUADOR     Tamanho: 6     Formato: NUMÉRICO Descrição:  Código do Órgão Autuador, conforme Tabela do DENATRAN. Críticas: Numérico. Deve pertencer a Tabela de Órgãos Autuadores do DENATRAN.

CÓDIGO-ÓRGÃO-AUTUADOR-COMPETENTE     Tamanho: 6     Formato: NUMÉRICO Descrição:  Código do Órgão Competente, responsável por notificações, análise de defesa/recursos e cobrança de

      multa.

Críticas: obrigatório, pertencer a tabela de órgão autuador do sistema Renainf

CÓDIGO-ORGÃO-FAVORECIDO     Tamanho: 6     Formato: NUMÉRICO

Descrição:  Código do órgão autuador favorecido pelo repasse. O órgão favorecido é o próprio órgão autuador ou o

      órgão delegado

Críticas: O código do órgão favorecido é obrigatório e deve pertencer a tabela de Órgãos autuadores do DENATRAN.

CÓDIGO-PAÍS     Tamanho: 2     Formato: NUMÉRICO

Descrição:  Código que identifica o País do veículo. Críticas: Deve pertencer a tabela de países definida pelo Contran (Resolução nº 01/98 de 23/01/1998).

CÓDIGO-RECOLHIMENTO     Tamanho: 5     Formato: NUMÉRICO

Descrição:  Código controlado pelo órgão autuador. Críticas: É obrigatório e numérico.

CÓDIGO-RENAINF     Tamanho: 11     Formato: NUMÉRICO

Descrição:  Código de registro da infração de trânsito no RENAINF, gerado automaticamente na BINIT na efetivação do

      registro da infração.

| Críticas: | Pág. |
|---|---|

CÓDIGO-RENAVAM     Tamanho: 11     Formato: NUMÉRICO

Descrição:  Código que identifica a inscrição do veículo no Registro Nacional de Veículos Automotores. Críticas: Numérico. Dígito verificador válido.

CÓDIGO-RESTRIÇÃO-1     Tamanho: 2     Formato: NUMÉRICO

Descrição:  Código que identifica o tipo de restrição a que o veículo está sujeito (1ª restrição). Críticas: Numérico. Deve pertencer a Tabela de Restrições do DENATRAN. Valores: Ex.: alienação fiduciária, arrendamento...

CÓDIGO-RESTRIÇÃO-2     Tamanho: 2     Formato: NUMÉRICO

Descrição:  Código que identifica o tipo de restrição a que o veículo está sujeito (2ª restrição). Críticas: Numérico. Deve pertencer a Tabela de Restrições do DENATRAN. Valores: Ex.: alienação fiduciária, arrendamento...

CÓDIGO-RESTRIÇÃO-3     Tamanho: 2     Formato: NUMÉRICO Descrição:  Código que identifica o tipo de restrição a que o veículo está sujeito (3ª restrição). Críticas: Numérico. Deve pertencer a Tabela de Restrições do DENATRAN. Valores: Ex.: alienação fiduciária, arrendamento...

CÓDIGO-RESTRIÇÃO-4     Tamanho: 2     Formato: NUMÉRICO

Descrição:  Código que identifica o tipo de restrição a que o veículo está sujeito (4ª restrição). Críticas: Numérico. Deve pertencer a Tabela de Restrições do DENATRAN. Valores: Ex.: alienação fiduciária, arrendamento...

CÓDIGO-RETORNO-COMUNICAÇÃO     Tamanho: 3     Formato: NUMÉRICO

Descrição:  Identifica o resultado da comunicação entre os sistemas. Críticas: Numérico. Código válido de acordo com a Tabela de Códigos de retorno da Comunicação de Dados do

      Sistema RENAVAM.

CÓDIGO-RETORNO-EXECUÇÃO     Tamanho: 3     Formato: NUMÉRICO

Descrição:  Identifica o resultado da execução de uma transação. Críticas: Numérico. Código válido de acordo com os códigos de retorno de execução definidos para a transação.

CÓDIGO-RETORNO-TRANSAÇÃO     Tamanho: 2     Formato: NUMÉRICO

Descrição:  Código que identifica o resultado da transmissão de uma transação. No caso de cancelamento na

      aplicação, o código de retorno poderá ser “01” ou “06”.

Críticas: Numérico. Valores: 01 – Cancelamento ocorrido no gerenciador

      - 06 – Cancelamento ocorrido no aplicativo Demais códigos, conforme relacionados na Tabela de Códigos de Retorno da Comunicação de Dados.

CÓDIGO-TIPO-VEÍCULO     Tamanho: 2     Formato: NUMÉRICO

Descrição:  Código de identifica o tipo de veículo. Críticas: Numérico. Pertencer à tabela de tipos de veículos do Sistema RENAVAM. Valores: Ex: Automóvel, ônibus, moto...

CÓDIGO-TRANSAÇÃO     Tamanho: 3     Formato: NUMÉRICO

Descrição:  Código que identifica a transação no Projeto RENAVAM. Críticas: Numérico. Pertencer ao conjunto de transações válidas.

COMPLEMENTO-IMÓVEL-POSSUIDOR     Tamanho: 20     Formato: ALFANUMÉRICO Descrição:  Especifica o complemento do endereço do possuidor, como por exemplo: Sala, apartamento, andar, etc.

| Críticas: | Pág. |
|---|---|

D

  DATA-ACEITE-UF-HABILITAÇÃO     Tamanho: 8     Formato: NUMÉRICO Descrição:  Data em que a UF de habilitação do condutor pontuado recebeu a transação gerada na BINIT (417, 418). Críticas: Numérico. Data válida no formato AAAAMMDD.

  DATA-ACEITE-UF-JURISDIÇÃO     Tamanho: 8     Formato: NUMÉRICO Descrição:  Data em que a UF de jurisdição do veículo autuado recebeu a transação gerada na BINIT (412, 413, 416). Críticas: Numérico. Data válida no formato AAAAMMDD.

  DATA-ACEITE-REGISTRO-UF-RELACIONADA     Tamanho: 8     Formato: NUMÉRICO

  Descrição:  Data em que a UF relacionada a infração de trânsito recebeu a transação de registro de pagamento gerada

      na BINIT (414).

  Críticas: Numérico. Data válida no formato AAAAMMDD.

  DATA-ACEITE-CANCELAMENTO-UF-RELACIONADA     Tamanho: 8     Formato: NUMÉRICO

  Descrição:  Data em que a UF relacionada a infração de trânsito recebeu a transação de cancelamento de pagamento

      gerada na BINIT (414).

  Críticas: Numérico. Data válida no formato AAAAMMDD.

  DATA-ADESÃO-SNE     Tamanho: 8     Formato: NUMÉRICO

  Descrição:  Data de adesão do veículo ao SNE Críticas: É obrigatório e numérico, Valores: - “00000000” – Veículo sem adesão ou adesão cancelada no SNE.

      Data válida no formato (AAAAMMDD) indica veículo com adesão ativa.

  DATA-APRESENTAÇÃO     Tamanho: 8     Formato: NUMÉRICO

  Descrição:  Data da apresentação do infrator. Críticas: Numérico. Data válida no formato AAAAMMDD.

  DATA-CADASTRAMENTO-INFRAÇÃO     Tamanho: 8     Formato: NUMÉRICO

  Descrição:  Data do registro da infração no sistema RENAINF. Críticas: Numérico. Data válida no formato AAAAMMDD.

  DATA-CANCELAMENTO-REGISTRO     Tamanho: 8     Formato: NUMÉRICO

  Descrição:  Data em que ocorreu o cancelamento do registro. Críticas: Numérico. Data válida no formato AAAAMMDD.

  DATA-CRÉDITO-ÓRGÃO-AUTUADOR     Tamanho: 8     Formato: NUMÉRICO

  Descrição:  Data prevista para crédito do pagamento ao órgão autuador. Críticas: Numérico. Data válida no formato AAAAMMDD. Deve ser maior ou igual a data do pagamento e menor ou

      igual a data do pagamento + 10 dias.

  DATA-EMISSÃO-NOTIFICAÇÃO-412     Tamanho: 8     Formato: NUMÉRICO

  Descrição:  Data em que a Notificação da Autuação foi emitida. Críticas: Numérico. Data válida no formato AAAAMMDD.

  DATA-EMISSÃO-NOTIFICAÇÃO-413     Tamanho: 8     Formato: NUMÉRICO

  Descrição:  Data em que a Notificação de Penalidade foi emitida. Críticas: Numérico. Data válida no formato AAAAMMDD.

  DATA-FIM-CONSULTA     Tamanho: 8     Formato: NUMÉRICO

  Descrição:  Data final da faixa de dados da consulta. Críticas: Numérico. Data válida no formato AAAAMMDD.

  DATA-GERAÇÃO-REGISTRO     Tamanho: 8     Formato: NUMÉRICO

  Descrição:  Data em que a transação 415 foi gerada. Críticas: Numérico. Data válida no formato AAAAMMDD.

  DATA-INFRAÇÃO     Tamanho: 8     Formato: NUMÉRICO

  Descrição:  Data em que ocorreu a infração de trânsito. Críticas: Numérico. Data válida no formato AAAAMMDD, menor ou igual a data corrente.

  DATA-INÍCIO-CONSULTA     Tamanho: 8     Formato: NUMÉRICO

  Descrição:  Data inicial da faixa de dados da consulta. Críticas: Numérico. Data válida no formato AAAAMMDD.

  DATA-LIMITE-DEFESA-AUTUAÇÃO     Tamanho: 8     Formato: NUMÉRICO

  Descrição:  Data limite para o proprietário entrar com a defesa da autuação.

  Críticas: Numérico. Data válida no formato AAAAMMDD. Deve ser maior ou igual a data da emissão da notificação

      da autuação mais 15 dias.

  DATA-NOTIFICAÇÃO-POR-EDITAL     Tamanho: 8     Formato: NUMÉRICO

  Descrição:  Data em que foi publicada a notificação por edital. Críticas: Numérico. Data válida no formato AAAAMMDD.

  DATA-OCORRÊNCIA     Tamanho: 8     Formato: NUMÉRICO

  Descrição:  Data da ocorrência registrada. Críticas: Numérico. Data válida no formato AAAAMMDD.

  DATA-OPÇÃO-PAGAMENTO-COM-DESCONTO     Tamanho: 8     Formato: NUMÉRICO

  Descrição:  Data de solicitação do boleto para pagamento da infração através do SNE. Críticas: É obrigatório e numérico, Valores: - Data válida no formato (AAAAMMDD).

  DATA-PAGAMENTO-INFRAÇÃO     Tamanho: 8     Formato: NUMÉRICO Descrição:  Data em que foi paga a infração. Críticas: Numérico. Data válida no formato AAAAMMDD.

  DATA-POSTAGEM     Tamanho: 8     Formato: NUMÉRICO

  Descrição:  Data de postagem da Notificação nos correios. Críticas: Numérico. Data válida no formato AAAAMMDD.

  DATA-REGISTRO-CANCELAMENTO     Tamanho: 8     Formato: NUMÉRICO

  Descrição:  Data em que o cancelamento foi registrado na BINIT. Críticas: Numérico. Data válida no formato AAAAMMDD.

  DATA-REGISTRO-OCORRÊNCIA     Tamanho: 8     Formato: NUMÉRICO

  Descrição:  Data em que a ocorrência foi registrada na BINIT. Críticas: Numérico. Data válida no formato AAAAMMDD.

  DATA-REGISTRO-PAGAMENTO     Tamanho: 8     Formato: NUMÉRICO

  Descrição:  Data em que o pagamento foi registrado na BINIT. Críticas: Numérico. Data válida no formato AAAAMMDD.

  DATA-REGISTRO-REATIVAÇÃO     Tamanho: 8     Formato: NUMÉRICO Descrição:  Data em que a reativação da multa/pontuação foi registrada na BINIT. Críticas: Numérico. Data válida no formato AAAAMMDD.

  DATA-REPASSE     Tamanho: 8     Formato: NUMÉRICO

  Descrição:  Data em que foi efetuado o repasse ao órgão autuador do valor devido de multas arrecadadas pela UF de

      jurisdição do veículo.

  Críticas: Campo obrigatório, formato numérico. Data válida no formato AAAAMMDD, anterior ou igual a data atual.

  DATA-SITUAÇÃO-ENTREGA     Tamanho: 8     Formato: NUMÉRICO

  Descrição:  Data da situação de entrega da notificação. Críticas: Numérico. Data válida no formato AAAAMMDD.

  DATA-ÚLTIMA-ATUALIZAÇÃO     Tamanho: 8     Formato: NUMÉRICO Descrição:  Data da última atualização do dado consultado. Críticas: Numérico. Data válida no formato AAAAMMDD.

  DATA-VENCIMENTO     Tamanho: 8     Formato: NUMÉRICO Descrição:  Data de vencimento do pagamento do repasse (opcional). Críticas: Numérico. Data válida no formato AAAAMMDD.

  DATA-VENCIMENTO-BOLETO-SNE     Tamanho: 8     Formato: NUMÉRICO

  Descrição:  Data de vencimento do boleto enviado pelo OA ao SNE. Críticas: Numérico.

  DATA-VENCIMENTO-NOTIFICAÇÃO     Tamanho: 8     Formato: NUMÉRICO

  Descrição:  Data de vencimento da notificação para pagamento com desconto. Críticas: Numérico. Data válida no formato AAAAMMDD.

  DATA-VALIDADE     Tamanho: 8     Formato: NUMÉRICO

  Descrição:  Data de validade da multa. É a data da infração mais 1 ano. Críticas: Numérico. Data válida no formato AAAAMMDD.

  DIA-JULIANO     Tamanho: 3     Formato: NUMÉRICO

  Descrição:  Número que identifica um dia sequencialmente dentro do ano, informado pelo CPD que originou a

      transação.

  Críticas: Numérico. Maior que zero e menor que 367.

  DV-CÓDIGO-RECOLHIMENTO     Tamanho: 1     Formato: ALFANUMÉRICO Descrição:  DV do código de recolhimento. Críticas: Obrigatório.

H

  HORA-ADESÃO-SNE     Tamanho: 4     Formato: NUMÉRICO Descrição:  Hora de adesão do veículo ao SNE Críticas: É obrigatório e numérico, Valores: - “0000” – Veículo sem adesão ou adesão cancelada no SNE.

      Hora válida no formato (HHMM) indica veículo com adesão ativa.

  HORA-GERAÇÃO-REGISTRO     Tamanho: 6     Formato: NUMÉRICO

  Descrição:  Hora em que a transação 415 foi gerada. Críticas: Numérico. Hora válida no formato HHMMSS.

  HORA-INFRAÇÃO (HHMM)     Tamanho: 4     Formato: NUMÉRICO

  Descrição:  Hora em que ocorreu a infração de trânsito. Críticas: Numérico. Hora válida no formato HHMM.

I

  IDENTIFICAÇÃO-ARQUIVO     Tamanho: 32     Formato: ALFANUMÉRICO

  Descrição:  É o nome externo do arquivo, usado para sua identificação pela ferramenta AutoSCP (SFG) nos

      procedimentos de remessa e recepção entre o SERPRO e os DETRANs. Obedece o seguinte padrão: Knnnn.K29822xx.aAAMMDD.pp

  Críticas: Campo obrigatório e alfanumérico Valores: Knnnn – A constante “K” identifica o ambiente operacional Q-Ware.

      A variável “nnnn” identifica a origem do arquivo. “3244” significa origem DETRAN e “3249” significa origem SERPRO. K29822xx – A constante “K29822” identifica o sistema RENAINF. A variável “xx” é a sigla da UF do DETRAN ou do órgão federal. aAAMMDD – A variável “a” identifica o ambiente operacional no SERPRO. “H” é homologação e “P” é produção.

      A variável “AAMMDD” é a data invertida de geração do arquivo. pp – A variável “pp” identifica o processo. “PA” é o processo de pontuação automática. No processo de repasse financeiro, “CO” significa arquivo de cobrança do órgão autuador e “CD” significa de cobrança para o DETRAN de arrecadação. “BT” é o processo de Baixa de transações pendentes no restart. “MC” significa arquivo de multas arrecadadas na UF de jurisdição e não cobradas pelo órgão autuador.

  IDENTIFICAÇÃO-REPASSE     Tamanho: 10     Formato: ALFANUMÉRICO

  Descrição:  Código que identifica o repasse. É controlado pelo órgão favorecido. A identificação do repasse deve ser

      único para cada boleto/GRU emitido pelo órgão favorecido, mas pode ser repetido para órgãos favorecidos diferentes.

  Críticas: Obrigatório. Código deve conter letras ou números.

      Os seguintes caracteres especiais também são aceitos: - (traço ou sinal de menos), / (barra), . (ponto) e : (dois pontos). O campo dever ser informado/formatado em maiúsculo. Alinhamento à esquerda (preenchimento da esquerda para a direita) Não serão aceitos caracteres em branco:

      - -> iniciando o campo

      - -> entre caracteres significativos (brancos intermediários) Só serão aceitos caracteres em branco no final do campo. Campo obrigatório e alfanumérico

  INDICADOR-ALTERAÇÃO-DATA-NA-NP-VA     Tamanho: 1     Formato: NUMÉRICO

  Descrição:  Indica o prazo que está sendo alterado pela transação 421. Críticas: Numérico e obrigatório. Valores: 1 = data limite da defesa

      2 = data vencimento da notificação de penalidade 3 = Valor infração

  INDICADOR-ADESÃO-SNE     Tamanho: 1     Formato: NUMÉRICO

  Descrição:  Indicador de adesão do veículo ao SNE Críticas: É obrigatório e numérico, Valores: 0 – Veículo sem adesão ao SNE,

      - 1 – Veículo com adesão ao SNE ativa

      - 2 – Veículo com adesão ao SNE cancelada

  INDICADOR-ADESÃO-OA-SNE     Tamanho: 1     Formato: NUMÉRICO Descrição:  Indicador de adesão do Órgão Autuador ao SNE Críticas: É obrigatório e numérico, Valores: 0 – Órgão Autuador sem adesão ao SNE,

      - 1 – Órgão Autuador com adesão ao SNE ativa

  INDICADOR-ARGUMENTO     Tamanho: 1     Formato: NUMÉRICO

  Descrição:  Indica a classificação do argumento-pesquisa. Críticas: Numérico. Valores: 1 = CPF

      2 = CNPJ 3 = CNH modelo com foto (Renach) 4 = CNH modelo sem foto (PGU)

  INDICADOR-ASSINATURA-AUTO     Tamanho: 1     Formato: NUMÉRICO

  Descrição:  Indica se um auto de infração foi assinado pelo condutor. Críticas: Numérico. Valor válido. Valores: 1 = Assinado

      2 = Não Assinado

  INDICADOR-ENVOLVIMENTO-INFRAÇÃO     Tamanho: 1     Formato: NUMÉRICO Descrição:  Indica a forma de envolvimento na infração para o CNH modelo Renach, CNH modelo PGU, CNPJ ou CPF

      indicado na consulta.

  Críticas: Numérico. Valores: 1 = Como proprietário do veículo

      2 = Como arrendatário 3 = Como infrator constante no AIT 4 = Como infrator indicado 5 = Como principal condutor

  INDICADOR-ESTADO-REGISTRO     Tamanho: 1     Formato: NUMÉRICO

  Descrição:  Indica o estado do registro de ocorrência.

| Críticas: | Pág. |
|---|---|

Valores: 1= registro normal

      2= registro cancelado

INDICADOR-EXIGIBILIDADE     Tamanho: 1     Formato: NUMÉRICO

Descrição:  Indica se a infração deve ou não ser cobrada pela UF de jurisdição.

| Críticas: | Pág. |
|---|---|

Valores: 0 = Não exigível

      1 = Exigível

INDICADOR-NOTIFICAÇÃO-POR-EDITAL     Tamanho: 1     Formato: NUMÉRICO Descrição:  Indica que foi realizada a notificação de autuação ou de penalidade por edital.

| Críticas: | Pág. |
|---|---|

Valores: 1 = Não

      2 = Sim

INDICADOR-PAGAMENTO-DESCONTO-20%-40%     Tamanho: 1     Formato: NUMÉRICO

Descrição:  Indica o valor de desconto para pagamento da infração solicitado pelo usuário do SNE Críticas: É obrigatório e numérico, Valores: 0 – Sem desconto (para infrações pagas após o vencimento da penalidade)

      - 2 – Desconto de vinte por cento

      - 4– Desconto de quarenta por cento

INDICADOR-PONTUAÇÃO     Tamanho: 1     Formato: NUMÉRICO

Descrição:  Indica quem recebe a pontuação pela infração.

| Críticas: | Pág. |
|---|---|

  Valores: 1 = Pontuado possuidor por infração de proprietário

      2 = Pontuado possuidor por não apresentação do infrator 3 = Pontuado condutor indicado na autuação 4 = Pontuado condutor indicado na apresentação do infrator 5 = Pontuado Arrendatário por infração de proprietário 6 = Pontuado Arrendatário por não apresentação do infrator 7 = Pontuado Principal Condutor

  INDICADOR-REGISTRO-CANCELADO     Tamanho: 1     Formato: NUMÉRICO

  Descrição:  Indica a situação de Cancelamento do registro de pagamento Críticas: Numérico. Valores: 0 = Registro de Pagamento não Cancelado

      1 = Registro de Pagamento Cancelado

  INDICADOR-REGISTRO-REATIVADO     Tamanho: 1     Formato: NUMÉRICO

  Descrição:  Indica se o registro de suspensão ou cancelamento foi reativado. Críticas: Numérico. Valores: 0 = Registro Normal

      1 = Registro Reativado

  INDICADOR-RESTRIÇÃO-RENAJUD     Tamanho: 1     Formato: NUMÉRICO

  Descrição:  Indicador de existência de restrição RENAJUD ativa. Críticas: Numérico. Valor válido.

  Valores: 0 = Sem restrição RENAJUD ativa

      1 = Com restrição RENAJUD ativa

  INDICADOR-RESTRIÇÃO-RENAVAM     Tamanho: 1     Formato: NUMÉRICO

  Descrição:  Indicador de existência de restrição RENAVAM ativa. Críticas: Numérico. Valor válido. Valores: 0 = Sem restrição RENAVAM ativa

      1 = Veículo em processo de leilão 2 = Veículo apreendido pela RFB

  INDICADOR-ROUBO-FURTO-RENAVAM     Tamanho: 1     Formato: NUMÉRICO

  Descrição:  Indicador de existência de restrição de roubo/furto no Sistema RENAVAM, na data do cadastramento da

      infração.

  Críticas: Numérico. Valor válido. Valores: 0 = Sem restrição de roubo/furto

      1 = Com restrição de roubo/furto

  INDICADOR-TABELA-CONTAS     Tamanho: 2     Formato: NUMÉRICO

  Descrição:  Aponta para uma das contas do órgão autuador, cadastradas na tabela administrada pelo DENATRAN, a

      qual deverá ser utilizada para crédito do repasse da arrecadação da respectiva notificação da penalidade, quando arrecadado pelo DETRAN de jurisdição do veículo. Cada órgão autuador, ao solicitar sua adesão ao RENAINF, através de formulário específico, deverá cadastrar de uma a vinte contas, com o indicador 01 a 20 e os dados de identificação da conta no agente financeiro com o qual mantem relacionamento (banco, agência, conta corrente, nome do titular, CNPJ).

  Críticas: Numérico. Deve estar contido entre 01 e 20.

L

  LIMITE-PERMITIDO     Tamanho: 9     Formato: NUMÉRICO

  Descrição:  Limite permitido.

      Nas infrações de excesso de velocidade: este campo deverá conter a velocidade permitida para ao local em Km/h; Nas infrações de excesso de peso: este campo deverá conter o peso permitido para o veículo em questão em KG; Nas infrações de alcoolemia este campo limite deverá conter o valor limite. OBS: Nos casos em que o infrator seja conduzido para fazer o exame de sangue, esse campo poderá estar zerado.

  Críticas: Numérico. Com 2 decimais.

  Valores: Conforme Tabela de Unidades de Medida.

  LOCAL-EXPEDIÇÃO-CH-CONDUTOR     Tamanho: 2     Formato: ALFANUMÉRICO Descrição:  Local onde foi expedida a Carteira de Habilitação do condutor. Críticas: Quando se tratar de modelo de Carteira de Habilitação 1 – PGU ou 2 – RENACH, deve ser informada a UF de

      expedição da CNH, pertencente a Tabela de UFs. Quando se tratar de modelo de Carteira de Habilitação 3 – Carteira Estrangeira, deve ser informado o código do país da CH, pertencente a Tabela de Países. Quando se tratar de condutor não habilitado, o local de expedição não deve ser informado.

  LOCAL-OCORRÊNCIA-INFRAÇÃO     Tamanho: 80     Formato: ALFANUMÉRICO

  Descrição:  Local em que ocorreu a infração de trânsito. Críticas: Obrigatório. Não pode iniciar por brancos.

  LOCAL-EXPEDICAÇÃO-CH-INFRATOR     Tamanho: 2     Formato: ALFANUMÉRICO

  Descrição:  Local em que foi expedida a carteira de habilitação do infrator. Se a carteira de habilitação for nacional,

      deve ser informada a UF de expedição da CNH, se a carteira de habilitação for estrangeira, deve ser informado o código do país de expedição, conforme Tabela de Países do DENATRAN.

  Críticas: Para carteira de habilitação nacional, UF deve pertencer a Tabela de UFs do DENATRAN. Para carteiras de

      habilitação estrangeira, código do país deve pertencer a Tabela de Países do DENATRAN.

  LOCAL-ORIGEM-VEÍCULO     Tamanho: 2     Formato: ALFANUMÉRICO

  Descrição:  Código que identifica a origem do veículo autuado. Se veículo de placa nacional, deve ser informada a sigla

      da UF de jurisdição. Se veículo de placa estrageira, deve ser informado o código do país de origem do veículo.

  Críticas: A UF deve pertencer a Tabela de Unidades da Federação, e o código do país deve pertencer a Tabela de

      Países definida pelo Contran.

M

  MEDIÇÃO-CONSIDERADA     Tamanho: 9     Formato: NUMÉRICO

  Descrição:  Medição limite considerada para imposição da autuação de infração de trânsito. Críticas: Numérico. Com 2 decimais. Obrigatória quando unidade de medida for km/h. Valores: Conforme Tabela de Unidades de Medida.

  MEDIÇÃO-REAL     Tamanho: 9     Formato: NUMÉRICO

  Descrição:  Medição realizada.

      Nas infrações de excesso de Velocidade: este campo deverá conter a velocidade na qual o veículo foi flagrado em KM/h; Nas infrações de excesso de peso: este campo deverá conter o peso total registrado pela balança em Kg; OBS: O peso excedido deverá ser calculado através da subtração do campo limite permitido do campo medição real Nas infrações de alcoolemia este campo deverá conter o valor indicado pelo etilômetro e, nesse caso, o campo Unidade de Medida utilizada por esse aparelho (DG/l, g% ou Mg/l). OBS: Nos casos em que o infrator seja conduzido para fazer o exame de sangue, esse campo poderá estar zerado.

  Críticas: Numérico. Com 2 decimais. Valores: Conforme Tabela de Unidades de Medida.

  MÊS-COMPETÊNCIA     Tamanho: 2     Formato: NUMÉRICO

  Descrição:  Mês controlado pelo órgão autuador. Críticas: É obrigatório, numérico, > 0 e < 13.

  MODALIDADE-PAGAMENTO     Tamanho: 2     Formato: NUMÉRICO Descrição:  Forma de pagamento utilizado pelo órgão autuador. Críticas: É obrigatório e numérico, Valores: 01 – Boleto/GRU de 40%

      - 02 – Boleto/GRU de 20%

      - 03 – Código de Pagamento com 40%

      - 04 – Código de Pagamento com 20%

      - 05 – Boleto/GRU - Penalidade vencida

  MODELO-CH-CONDUTOR     Tamanho: 1     Formato: NUMÉRICO

  Descrição:  Informa se a Carteira de Habilitação do condutor é de CNH com foto (Renach), CNH sem foto (PGU),

      Carteira de Habilitação Estrangeira ou se o condutor não possui habilitação.

  Críticas: Numérico. Valores: 1 = CNH sem foto (PGU)

      2 = CNH com foto e assinatura (Renach) 3 = Carteira de Habilitação Estrangeira 4 = Condutor não habilitado

  MODELO-CH-INFRATOR     Tamanho: 1     Formato: NUMÉRICO

  Descrição:  Informa se a Carteira de Habilitação do infrator é de CNH com foto (Renach), CNH sem foto (PGU) ou

      Carteira de Habilitação Estrangeira.

  Críticas: Numérico. Valores: 1 = Carteira Nacional de Habilitação Sem foto (PGU)

      2 = Carteira Nacional de Habilitação Com foto e assinatura (Renach) 3 = Carteira de Habilitação Estrangeira

  MODELO-CNH-POSSUIDOR     Tamanho: 1     Formato: NUMÉRICO

  Descrição:  Informa se a CNH do proprietário/arrendatário é do modelo com foto (Renach) ou do modelo sem foto

      (PGU).

  Críticas: Numérico. Valores: 1 = Sem foto (PGU)

      2 = Com foto e assinatura (Renach)

  MOTIVO-CANCELAMENTO     Tamanho: 1     Formato: ALFANUMÉRICO Descrição:  Indica o motivo que originou a cancelamento.

| Críticas: | Pág. |
|---|---|

Valores: 1 = Estorno

      2 = Inconsistência 3 = Multa indevida 4 = Veículo transferida (esse motivo só poderá ser registrado pelo Sistema) 5 = Duplicidade de Infração

MOTIVO-CANCELAMENTO-PENALIDADE     Tamanho: 2     Formato: NUMÉRICO Descrição:  Motivo de cancelamento da Notificação de Penalidade Críticas: Quando o Tipo de Lançamento for igual a 2 – Cancelamento este campo será obrigatório, e deve ser informado uns dos valores da tabela abaixo:

| Código | Motivo Cancelamento | Pág. |
|---|---|---|
| 01 Decisão | Judicial | 188 |
| 02 Atraso | no recebimento de processo | 188 |
| 03 Duplicidade | de cadastro | 188 |
| 04 Reemissão | de notificação | 188 |

  MOTIVO-DESVINCULAÇÃO     Tamanho: 1     Formato: NUMÉRICO Descrição:  Informa o motivo da desvinculação de multa da infração. Críticas: Numérico. Valores: 1 = Leilão concluído no Sistema RENAVAM

      2 = Destinação RFB registrada no Sistema RENAVAM 3 = Determinação judicial 4 = Auto registrado como desvinculado do veículo

N

  NOME-CORRENTISTA     Tamanho: 60     Formato: ALFANUMÉRICO

  Descrição:  Nome do favorecido da conta-corrente informada pelo órgão autuador para crédito da arrecadação.

  NOME-INFRATOR     Tamanho: 40     Formato: ALFANUMÉRICO

  Descrição:  Nome do infrator identificado. Críticas: Não pode iniciar por brancos. Obrigatório, quando tipo do infrator diferente de 0 – não identificado.

  NOME-LOGRADOURO-POSSUIDOR     Tamanho: 30     Formato: ALFANUMÉRICO

  Descrição:  Nome da rua, avenida, praça, etc, onde reside o possuidor do veículo. Críticas: Obrigatório. Não pode iniciar por brancos.

  NOME-POSSUIDOR     Tamanho: 40     Formato: ALFANUMÉRICO

  Descrição:  Nome do possuidor do veículo. Críticas: Obrigatório. Não pode iniciar por brancos.

  NOME-UNIDADE-FAVORECIDA     Tamanho: 44     Formato: ALFANUMÉRICO

  Descrição:  Nome do órgão autuador que receberá o repasse. Críticas: É obrigatório. Campo deve conter letras ou números.

      Os seguintes caracteres especiais também são aceitos: - (traço ou sinal de menos), / (barra), . (ponto) e : (dois pontos). O campo dever ser informado/formatado em maiúsculo. Alinhamento à esquerda (preenchimento da esquerda para a direita). Não serão aceitos caracteres em branco:

      - -> iniciando o campo

      - -> entre caracteres significativos (brancos intermediários) Só serão aceitos caracteres em branco no final do campo.

  NOSSO-NÚMERO     Tamanho: 17     Formato: ALFANUMÉRICO

  Descrição:  Número controlado pelo órgão autuador. Críticas: É obrigatório. Campo deve conter letras ou números.

      Os seguintes caracteres especiais também são aceitos: - (traço ou sinal de menos), / (barra), . (ponto) e : (dois pontos). O campo dever ser informado/formatado em maiúsculo. Alinhamento à esquerda (preenchimento da esquerda para a direita). Não serão aceitos caracteres em branco:

      - -> iniciando o campo

      - -> entre caracteres significativos (brancos intermediários) Só serão aceitos caracteres em branco no final do campo.

  NOVO-PRAZO-NA-NP     Tamanho: 8     Formato: NUMÉRICO

  Descrição:  Novo prazo de limite da defesa da autuação de trânsito ou nova data de vencimento da notificação de

      penalidade.

  Críticas: Data válida no formato AAAAMMDD.

  NÚMERO-AUTENTICAÇÃO-BANCÁRIA     Tamanho: 6     Formato: NUMÉRICO Descrição:  Número da autenticação do pagamento da infração.

| Críticas: | Pág. |
|---|---|

NÚMERO-DOCUMENTO-ARRECADAÇÃO     Tamanho: 16     Formato: NUMÉRICO Descrição:  Número do documento de Arrecadação.

| Críticas: | Pág. |
|---|---|

NÚMERO-AUTO-INFRAÇÃO     Tamanho: 10     Formato: ALFANUMÉRICO

Descrição:  Série e número do auto de Infração. Críticas: Obrigatório. Não pode iniciar por brancos.

NÚMERO-CONTA-CORRENTE     Tamanho: 13     Formato: ALFANUMÉRICO

Descrição:  Número da conta corrente do órgão autuador para crédito da arrecadação.

| Críticas: | Pág. |
|---|---|

NÚMERO-CONTA-CORRENTE-DESTINO-REPASSE     Tamanho: 13     Formato: ALFANUMÉRICO

Descrição:  Número da conta-corrente (com dígito verificador) do órgão autuador para o qual foi repassado o valor

      devido das multas arrecadadas pela UF de jurisdição do veículo.

Críticas: Campo obrigatório.

NÚMERO-DOCUMENTO     Tamanho: 14     Formato: ALFANUMÉRICO Descrição:  Número do documento a ser consultada a adesão ao SNE. Pode ser CPF ou CNPJ. Críticas: Preenchimento obrigatório caso Placa-Veículo não seja informado. Se for informada a placa, ele não deve

      ser preenchido.

NÚMERO-DOCUMENTO-CONDUTOR-NÃO-HABILITADO     Tamanho: 14     Formato: ALFANUMÉRICO Descrição:  Número do documento apresentado pelo condutor não habilitado. Críticas: Campo obrigatório quando o tipo de documento do condutor não habilitado for igual a 1, 2, 3, 4 ou 5, e não

      pode ser informado quando tipo do documento for igual a 9.

Valores: Se for um CPF (TIPO-DOCUMENTO = 1),

      deve ter o formato NNNNNNNNNNNCCC, sendo: 10a. Posição = digíto verificador módulo 11 das 9 primeiras posições 11a. posição = dígito verificador módulo 11 das 10 primeiras posições Se for um CNPJ (TIPO-DOCUMENTO = 2), deve ter o formato AAAAAAAAAAAAAA, sendo 13a. posição = dígito verificador módulo 11 das 12 primeiras posições 14a. posição = dígito verificador módulo 11 das 13 primeiras posições.

NÚMERO-DOCUMENTO-REPASSE     Tamanho: 20     Formato: ALFANUMÉRICO

Descrição:  Número do documento utilizado para repasse ao órgão autuador do valor devido de multas arrecadadas

      pela UF de jurisdição do veículo.

| Críticas: | Pág. |
|---|---|

NÚMERO-IDENTIFICAÇÃO-POSSUIDOR     Tamanho: 14     Formato: ALFANUMÉRICO Descrição:  Número da inscrição no CPF ou no CNPJ do proprietário/arrendatário do veículo. Críticas: Se for um CPF (TIPO-DOCUMENTO-POSSUIDOR = 1),

      deve ter o formato NNNNNNNNNNNCCC, sendo: 10a. Posição = dígito verificador módulo 11 das 9 primeiras posições 11a. posição = dígito verificador módulo 11 das 10 primeiras posições Se for um CNPJ (TIPO-DOCUMENTO-POSSUIDOR = 2), deve ter o formato AAAAAAAAAAAAAA, sendo 13a. posição = dígito verificador módulo 11 das 12 primeiras posições 14a. posição = dígito verificador módulo 11 das 13 primeiras posições.

NÚMERO-IMÓVEL-POSSUIDOR     Tamanho: 5     Formato: ALFANUMÉRICO

Descrição:  Número do imóvel do possuidor do veículo, no logradouro.

| Críticas: | Pág. |
|---|---|

NÚMERO-NOTIFICAÇÃO     Tamanho: 10     Formato: NUMÉRICO

Descrição:  Número da notificação de infração de trânsito. Críticas: Numérico. Maior do que zero.

NÚMERO-PROCESSO     Tamanho: 20     Formato: ALFANUMÉRICO Descrição:  Número do processo que gerou a ocorrência.

| Críticas: | Pág. |
|---|---|

NÚMERO-REFERÊNCIA     Tamanho: 17     Formato: NUMÉRICO Descrição:  Número controlado pelo órgão autuador. Críticas: É obrigatório e numérico.

NÚMERO-REGISTRO-CH-CONDUTOR     Tamanho: 11     Formato: NUMÉRICO

Descrição:  Número do registro da Carteira de Habilitação do condutor. Críticas: Quando se tratar de condutor não habilitado deve ser informado com zeros ou brancos.

NÚMERO-REGISTRO-CH-INFRATOR     Tamanho: 15     Formato: NUMÉRICO

Descrição:  Número do registro da carteira de habilitação do infrator. (Como a carteira de habilitação do infrator pode

      ser brasileira ou estrangeira, segue-se o formato e tamanho definido na Portaria 59/2007, campo numérico de 15 posições.)

Críticas: Se modelo 2 – CNH, deve existir na Base de Condutores Ampliada - BCA do Sistema RENACH.

NÚMERO-REGISTRO-CNH-INFRATOR     Tamanho: 11     Formato: NUMÉRICO

Descrição:  Número do registro da Carteira Nacional de Habilitação do infrator que recebeu a indicação de pontuação

      automática pela infração.

| Críticas: | Pág. |
|---|---|

NÚMERO-REGISTRO-CNH-POSSUIDOR     Tamanho: 11     Formato: NUMÉRICO

Descrição:  Número do registro da Carteira Nacional de Habilitação do possuidor, obtido do Sistema RENACH.

| Críticas: | Pág. |
|---|---|

NÚMERO-SEDEX     Tamanho: 9     Formato: NUMÉRICO

Descrição:  Número do SEDEX gerado.

| Críticas: | Pág. |
|---|---|

  NÚMERO-SEQUENCIAL-TRANSAÇÃO     Tamanho: 6     Formato: NUMÉRICO

  Descrição:  Número sequencial, por código de transação, inicializado diariamente em 1 (um), atribuído pelo órgão

      gerador da transação.

  Críticas: Numérico. Maior que zero.

  NÚMERO-TERMINAL-FINANCEIRO     Tamanho: 6     Formato: NUMÉRICO

  Descrição:  Número do terminal que registrou o pagamento da infração.

  Críticas: Numérico. Maior do que zero.

O

  OBSERVAÇÃO-SOBRE-REPASSE     Tamanho: 120     Formato: ALFANUMÉRICO

  Descrição:  Observação que a UF de jurisdição do veículo deseja registrar, referente ao repasse registrado ou à infração

      repassada.

| Críticas: | Pág. |
|---|---|

OBSERVAÇÕES     Tamanho: 120     Formato: ALFANUMÉRICO

Descrição:  Campo livre a critério do órgão autuador (opcional).

| Críticas: | Pág. |
|---|---|

ORIGEM-OCORRÊNCIA     Tamanho: 1     Formato: NUMÉRICO

Descrição:  Indica o órgão que originou a ocorrência.

| Críticas: | Pág. |
|---|---|

Valores: 1 = JARI

      2 = CETRAN 3 = Órgão Autuador 4 = Poder Judiciário 5 = DETRAN de Protocolo 6 = CONTRAN 7 = SENATRAN

ORIGEM-POSSUIDOR-VEÍCULO     Tamanho: 1     Formato: NUMÉRICO

Descrição:  Indica a origem dos dados do possuidor do veículo.

| Críticas: | Pág. |
|---|---|

  Valores: 0 = Sem identificação do possuidor (somente será informado se o veículo autuado for de placa estrangeira)

      1 = Proprietário da BIN Ampliada (CRV) 2 = Arrendatário da BIN Ampliada (CRV) 3 = Comprador da BIN Ampliada (Comunicação de Venda) 4 = Possuidor Judicial (Licenciamento provisório – Lei Anti-Drogas) 5 = Possuidor da Base Estadual (Transação 912) – Placa Amarela 6 = Possuidor da Base Estadual (Transação 912) – Placa inexistente na BIN 7 = Possuidor da Base Estadual (Transação 912) – Veículo sem Dados Ampliados 8 = Restrição RFB 9 = Condutor BINCO

P

  PARTE-FIXA-TRANSAÇÃO     Tamanho: 37     Formato: ALFANUMÉRICO Descrição:  Conjunto de campos que formam o “protocolo” da transação RENAVAM.

<a id="dicionario-de-dados-layout"></a>
**Mensagem `dicionario-de-dados-LAYOUT`** — layout (p. 194)

| Pos. inicial | Pos. final | Tam. | Obrig. | Tabelado | Formato | Dec. | Elemento de dados | Obs. | Pág. |
|---:|---:|---:|:--:|:--:|:--:|:--:|---|:--:|---:|
| 1 | 6 | 6 | X |  | N |  | Numero-sequencial-transação |  | 194 |
| 7 | 9 | 3 | X | X | N |  | Código-transação |  | 194 |
| 10 | 10 | 1 | X | X | N |  | Código-modalidade-processamento |  | 194 |
| 11 | 21 | 11 | X |  | N |  | Código-identificação-cliente |  | 194 |
| 22 | 23 | 2 | X | X | AN |  | UF-origem-transação |  | 194 |
| 24 | 25 | 2 | X | X | AN |  | UF-origem-transmissão |  | 194 |
| 26 | 27 | 2 | X | X | AN |  | UF-destino-transmissão |  | 194 |
| 28 | 28 | 1 | X | X | N |  | Tipo-condicionalidade-transação |  | 194 |
| 29 | 32 | 4 | X |  | N |  | Tamanho-transação |  | 194 |
| 33 | 34 | 2 | X | X | N |  | Código-retorno-execução |  | 194 |
| 35 | 37 | 3 | X |  | N |  | Dia-juliano |  | 194 |

Críticas: Cada elemento de dado da parte-fixa tem a sua própria crítica.

PLACA-VEÍCULO     Tamanho: 10     Formato: ALFANUMÉRICO Descrição:  Número que identifica externamente um veículo. Críticas: Obedecer a um dos formatos:

      AAANNNN (PLACA NACIONAL) AANNNN (PLACA AMARELA) AANNN (PLACA AMARELA MOTOCICLETA) AAANANN (PLACA-MERCOSUL) Ou diferente para placa estrangeira.

Obs: placa de formato amarela não serão mais aceitas no cadastro da infração.

- 1. Regras de Conversão da Placa Mercosul

  - I. A conversão será simples através de uma tabela ordenada de números e letras correspondentes.

      Tabela de Conversão 0 ↔ A 5 ↔ F 1 ↔ B 6 ↔ G 2 ↔ C 7 ↔ H 3 ↔ D 8 ↔ I 4 ↔ E 9 ↔ J

  - II. Inicia-se pela letra “A”, equivalente ao zero (0), primeira letra do alfabeto, e finaliza-se com letra “J”, equivalente ao nove (9), décima letra do alfabeto. Exemplos: ABC1234 → ABC1C34 (conversão direta) DZY4G16 → DZY4616 (conversão inversa)

POSSUIDOR-DO-VEÍCULO     Tamanho: 1     Formato: NUMÉRICO Descrição:  Identifica se os dados do responsável pelo Veículo são do proprietário ou o arrendatário.

| Críticas: | Pág. |
|---|---|

  Valores: 1 = PROPRIETÁRIO

      2 = ARRENDATÁRIO

Q

  QUANTIDADE-INFRAÇÕES-REPASSADAS     Tamanho: 4     Formato: NUMÉRICO

  Descrição:  Quantidade de infrações repassadas pela UF de jurisdição do veículo ao órgão autuador que estão contidas

      no repasse informado.

  Críticas: Campo obrigatório, formato numérico. Maior que zero.

  QUANTIDADE-INFRAÇÕS-REPASSE     Tamanho: 5     Formato: NUMÉRICO

  Descrição:  Quantidade de infrações que compõem o repasse. Críticas: Obrigatório e numérico.

  QUANTIDADE-OCORRÊNCIAS     Tamanho: 2     Formato: NUMÉRICO Descrição:  Informa a quantidade de ocorrências que foram recuperadas em uma determinada consulta de infrações

      para o argumento apresentado. Nas transações 405 e 415, informa a quantidade de ocorrências registradas na BINIT para o AIT.

| Críticas: | Pág. |
|---|---|

QUANTIDADE-PAGAMENTOS     Tamanho: 2     Formato: NUMÉRICO

Descrição:  Quantidade de pagamentos ativos, registrados na BINIT para a infração consultada.

| Críticas: | Pág. |
|---|---|

R

  RESPOSTA-OA     Tamanho: 2     Formato: NUMÉRICO

  Descrição:  Resposta do Órgão Autuador à solicitação do usuário para o desconto (transação 423). Críticas: É obrigatório e numérico, Valores: 00 – Sem restrição

      - 01 – Infração com recurso

      - 02 – Boleto já emitido e dentro do prazo

      - 03 – Infração com pendência administrativa

      - 04 – Negado 40%

      - 05 – Pagamento já registrado para a infração. 06 - O boleto será enviado dentro de 48 horas (esta mensagem será exibida ao cidadão), esta resposta só deve ser usada pelos Órgãos Autuadores que não geram os boletos on-line e farão uso do processamento Batch da transação 423.

S

  SÉRIE-SEDEX     Tamanho: 2     Formato: ALFANUMÉRICO

  Descrição:  Série do SEDEX gerado.

| Críticas: | Pág. |
|---|---|

SITUAÇÃO-ENTREGA     Tamanho: 2     Formato: NUMÉRICO

Descrição:  Situação da entrega da notificação informada pelos Correios.

| Críticas: | Pág. |
|---|---|

  Valores: 01 = Notificação Entregue

      05 = Notificação Entregue e AR extraviado 51 = Destinatário Mudou-se 52 = Destinatário Desconhecido 53 = Recusada 75 = Endereço Insuficiente 76 = Número não existe 77 = Destinatário Ausente 78 = Destinatário não procurou 79 = Destinatário Falecido 99 = Outros motivos ECT

  SITUAÇÃO-EXIGIBILIDADE     Tamanho: 1     Formato: NUMÉRICO

  Descrição:  Define um critério da consulta 402, pode recuperar todas as infrações ou apenas as infrações exigíveis. Críticas: Numérico. Valores: 0 = Recupera todas as infrações, independentes da exigibilidade ou não.

      1 = Recupera somente infrações exigíveis

  STATUS-ANALISE-PONTUACAO     Tamanho: 4     Formato: ALFANUMÉRICO

  Descrição:  Exibe para cada registro, o resultado ocorrido após o Processamento Batch de Pontuação Automática. Críticas: Se existir, deve possuir um dos valores descritos abaixo: Valores: R001 - Código da Infração não gera pontuação.

      R002 - Notificação da Penalidade (413) com vencimento anterior a 01/06/2008.

      R003 - Pontuação Excluída (Status com conteúdo anterior a exclusão desta pontuação). R004 - Pontuação não Aplicada - AIT Cancelado (não houve inclusão de pontuação anterior). R005 - Pontuação Aplicada - Para Real infrator. R006 - Pontuação Aplicada - Para Possuidor - Infração não exclusiva de Proprietário/Arrendatário. R007 - Pontuação Aplicada - Para Condutor informado na Infração. R008 - Pontuação Aplicada - Para Possuidor - Infração exclusiva de Proprietário/Arrendatário. R009 - Pontuação Excluída. (Status inicialmente sem conteúdo). R010 - Pontuação Aplicada (Já aplicada anteriormente em um processamento com sucesso). R011 - Pontuação não Aplicada - Infração Suspensa/Cancelada. R012 - Pontuação não Aplicada - CNH inexistente para exclusão de pontuação. R013 - Pontuação não Aplicada - CNH do Real Infrator divergente. R014 - Pontuação não Aplicada - CNH do Proprietário/Arrendatário divergente. R015 - Pontuação não Aplicada - Proprietário/Arrendatário não habilitado. R016 - Pontuação não Aplicada - CNH do Condutor divergente. R017 - Pontuação Aplicada - PGU/UF original inválida, recuperada CNH pelo CPF. R018 - Pontuação não Aplicada - Inconsistência Encontrada. R019 - Pontuação não Aplicada- habilitacao estrangeira R020 - Pontuação não Aplicada- condutor nao habilitado R021 - Pontuação não Aplicada- advertencia por escrito para real infrator R022 - Pontuação não Aplicada- advertencia por escrito para proprietario R023 - Pontuação não Aplicada- advertencia por escrito para arrendatario R024 - Pontuação não aplicada- advertencia por escrito para condutor R025 - Pontuação Aplicada - para principal condutor R026 - Pontuação não Aplicada- infração auto suspensiva R027 - Pontuação não Aplicada- infração auto suspensiva. houve registro defesa da autuação.

T

  TAMANHO-TRANSAÇÃO     Tamanho: 4     Formato: NUMÉRICO

  Descrição:  Identifica o tamanho em bytes da transação que está sendo enviada pela UF de origem da transmissão. Críticas: Numérico. Maior que zero.

  TIPO-AUTO-INFRAÇÃO     Tamanho: 1     Formato: NUMÉRICO Descrição:  Tipo do auto de infração Críticas: Numérico. Valores: 1 = Manual

      2 = Eletrônico 3 = Eletrônico com imagem 4 = Equipamento Não Metrológico

  TIPO-CONDICIONALIDADE-TRANSAÇÃO     Tamanho: 1     Formato: NUMÉRICO

  Descrição:  Identifica a condição de execução da transação (informada pela UF de origem da transação), ou seja, se a

      transação será ou não executada com restrições.

  Críticas: Numérico. Valores: 1 – Executa sem restrição (default)

      - 2 – Executa com restrição (executa a transação mesmo que ela tenha restrições)

  TIPO-DOCUMENTO-ARRENDATÁRIO     Tamanho: 1     Formato: NUMÉRICO

  Descrição:  Informa se o documento apresentado pelo arrendatário é CPF ou no CNPJ. Críticas: Numérico. Valores: 1 = CPF

      2 = CNPJ

  TIPO-DOCUMENTO-PROPRIETÁRIO     Tamanho: 1     Formato: NUMÉRICO

  Descrição:  Informa se o documento apresentado pelo proprietário é CPF ou no CNPJ. Críticas: Numérico. Valores: 1 = CPF

      2 = CNPJ 3 = Outros

  TIPO-DOCUMENTO-CONDUTOR-NÃO-HABILITADO     Tamanho: 1     Formato: NUMÉRICO

  Descrição:  Tipo do documento apresentado pelo condutor não habilitado. Críticas: Numérico. Valores: 1 = CPF

      2 = CNPJ 3 = Carteira de identidade 4 = Documento de Identidade de Estrangeiro 5 = Outros 9 = Não apresentou documento

  TIPO-LANÇAMENTO     Tamanho: 1     Formato: NUMÉRICO

  Descrição:  Indica se a transação é de registro normal ou de cancelamento de registro indevido. Críticas: Numérico. Valores: 1 = Registro Normal

      2 = Cancelamento de Registro Indevido

  TIPO-OCORRÊNCIA     Tamanho: 2     Formato: NUMÉRICO Descrição:  Indica o tipo da ocorrência. Críticas: Numérico. Valores: 01 = defesa da autuação em trânsito

      02 = defesa da autuação em julgamento 03 = defesa da autuação deferida 04 = defesa da autuação indeferida 06 = suspensão de multa/pontuação 07 = cancelamento de multa/pontuação 08 = reativação de multa/pontuação 09 = recurso de multa em trânsito 10 = recurso de multa em julgamento 11 = recurso de multa deferido 12 = recurso de multa indeferido 13 = Solicitação de Penalidade de Advertência por Escrito em Trânsito 14 = Solicitação de Penalidade de Advertência por Escrito em Julgamento 15 = Solicitação de Penalidade de Advertência por Escrito deferida 16 = Solicitação de Penalidade de Advertência por Escrito indeferida

  TIPO-PENALIDADE     Tamanho: 1     Formato: NUMÉRICO

  Descrição:  Indica o tipo de penalidade aplicado sobre a infração de trânsito. Críticas: Numérico. Valores: 1 = Penalidade de Multa

      2 = Penalidade de Advertência por Escrito

  TIPO-REGISTRO     Tamanho: 1     Formato: NUMÉRICO

  Descrição:  Identifica o tipo de registro. Críticas: Campo obrigatório e numérico. Valores: 1) No processo de repasse financeiro :

      0 - Header, 1 - Bloqueto, 2 - GRU, 3 - Multa ou 9 - Trailer

      - 2) No processo de pontuação automática:

      - 0 – Header, primeiro registro do arquivo;

      - 1 – Registro contendo informações da multa para o DETRAN de habilitação proceder a sua pontuação;

      - 2 – Informa ao DETRAN de habilitação do infrator que o AIT foi cancelado ou suspenso, não cabendo aplicação da pontuação informada anteriormente;

      - 9 – Trailer, último registro do arquivo.

  TIPO-REPASSE     Tamanho: 1     Formato: NUMÉRICO Descrição:  Tipo de repasse utilizado pela UF de jurisdição do veículo para o remessa do valor devido ao órgão autuador

      de multas arrecadadas pela UF de jurisdição.

  Críticas: Numérico.

  Valores: 1 = Transferência entre contas

      2 = Depósito bancário 3 = DOC 4 = TED 5 = GRU

  TOTAL-REGISTROS     Tamanho: 8     Formato: NUMÉRICO

  Descrição:  Número total de registros constantes em um arquivo identificado pela identificação-arquivo. Críticas: Valor deve ser igual à quantidade de registros do arquivo.

  TOTAL-REGISTROS-TIPO-1     Tamanho: 8     Formato: NUMÉRICO

  Descrição:  Número total de registros do tipo 1 constantes em um arquivo identificado pela identificação-arquivo. Críticas: Valor deve ser igual à quantidade de registros do tipo 1 do arquivo.

  TOTAL-REGISTROS-TIPO-2     Tamanho: 8     Formato: NUMÉRICO

  Descrição:  Número total de registros do tipo 2 constantes em um arquivo identificado pela identificação-arquivo. Críticas: Valor deve ser igual à quantidade de registros do tipo 2 do arquivo.

  TOTAL-REGISTROS-TIPO-3     Tamanho: 8     Formato: NUMÉRICO

  Descrição:  Número total de registros do tipo 3 constantes em um arquivo identificado pela identificação-arquivo. Críticas: Valor deve ser igual à quantidade de registros do tipo 3 do arquivo.

U

  UF-CNH-INFORMADA     Tamanho: 2     Formato: ALFANUMÉRICO

  Descrição:  Sigla da Unidade da Federação da CNH (modelo PGU) informada para pesquisa. Críticas: Pertencer à tabela da UFs.

  UF-DESTINO-TRANSMISSÃO     Tamanho: 2     Formato: ALFANUMÉRICO

  Descrição:  Sigla da Unidade da Federação para a qual está sendo transmitida a transação.

      OBS.: Quando a transmissão for para a Base RENAVAM/RENAINF, utilizar a sigla BR.

  Críticas: Pertencer a Tabela de Ufs.

  UF-DETRAN-ARRECADAÇÃO     Tamanho: 2     Formato: ALFANUMÉRICO

  Descrição:  UF do Detran que arrecadou a multa.

  Críticas: A UF do Detran de Arrecadação é obrigatória e válida (confrontada com a tabela de UF’s).

  UF-EMPLACAMENTO-INFORMADA     Tamanho: 2     Formato: ALFANUMÉRICO Descrição:  Sigla da Unidade da Federação de emplacamento de veículos de placa antiga (amarela). Críticas: Pertencer à tabela da UFs.

  UF-EXPEDIÇÃO-CNH-POSSUIDOR     Tamanho: 2     Formato: ALFANUMÉRICO

  Descrição:  Sigla da Unidade da Federação onde foi expedida a CNH do possuidor. Críticas: Pertencer à tabela da UFs.

  UF-EXPEDIÇÃO-CNH-INFRATOR     Tamanho: 2     Formato: ALFANUMÉRICO

  Descrição:  Sigla da Unidade da Federação onde foi expedida a CNH do infrator. Críticas: Pertencer à tabela da UFs.

  UG-GESTÃO     Tamanho: 11     Formato: NUMÉRICO

  Descrição:  Controlada pelo órgão autuador. Críticas: É obrigatório e numérico.

  UF-IMÓVEL-POSSUIDOR     Tamanho: 2     Formato: ALFANUMÉRICO

  Descrição:  Sigla da Unidade da Federação onde está localizado o imóvel do arrendatário. Críticas: Pertencer à tabela da UFs.

  UF-JURISDIÇÃO-VEÍCULO     Tamanho: 2     Formato: ALFANUMÉRICO

  Descrição:  Sigla da Unidade da Federação onde o veículo foi emplacado. Críticas: Pertencer à tabela da UFs.

  UF-OCORRÊNCIA     Tamanho: 2     Formato: ALFANUMÉRICO

  Descrição:  Sigla da Unidade da Federação da ocorrência. Críticas: Pertencer à tabela da UFs.

  UF-ÓRGÃO-AUTUADOR     Tamanho: 2     Formato: ALFANUMÉRICO

  Descrição:  Sigla da Unidade da Federação do órgão autuador. Críticas: Pertencer à tabela da UFs.

  UF-ÓRGÃO-FAVORECIDO     Tamanho: 2     Formato: ALFANUMÉRICO Descrição:  UF do órgão autuador favorecido pelo repasse (que pode ser o próprio órgão autuador ou o Detran

      respectivo).

  Críticas: A UF do órgão favorecido é obrigatória e válida (confrontada com a tabela de UF’s).

  UF-ORIGEM-TRANSAÇÃO     Tamanho: 2     Formato: ALFANUMÉRICO

  Descrição:  Sigla da Unidade da Federação que iniciou a transação (não se altera nunca).

      OBS.: Quando a origem da transação for para a Base RENAVAM/RENAINF, a sigla será BR.

  Críticas: Pertencer a Tabela de UFs.

  UF-ORIGEM-TRANSMISSÃO     Tamanho: 2     Formato: ALFANUMÉRICO Descrição:  Sigla da Unidade da Federação que está enviando a transação em um determinado momento.

      OBS.: Quando a origem da transmissão for para a Base RENAVAM/RENAINF, a sigla será BR.

  Críticas: Pertencer a Tabela de UFs.

  UF-PAGAMENTO     Tamanho: 2     Formato: ALFANUMÉRICO

  Descrição:  Sigla da Unidade da Federação do pagamento da infração. Críticas: Pertencer à tabela da UFs.

  UNIDADE-MEDIDA     Tamanho: 2     Formato: NUMÉRICO

  Descrição:  Unidade de medida da medição real. Críticas: Numérico. Informação obrigatória quando a medição real for informada. Valores: 01 = km/h

      02 = kg 03 = Dg/l 04 = g% 05 = Mg/l 06 = Db 07 = m 08 = s

V

  VALOR-A-PAGAR-SNE     Tamanho: 7     Formato: NUMÉRICO

  Descrição:  Valor real da infração a ser pagar pelo usuário SNE

      (Valor-Infração-SNE - INDICADOR-PAGAMENTO-DESCONTO-20%-40%).

  Críticas: Obrigatório, Numérico.

  VALOR-DENATRAN     Tamanho: 9     Formato: NUMÉRICO Descrição:  Valor calculado pelo órgão autuador e destinado ao DENATRAN (duas casas decimais). Críticas: É obrigatório e numérico.

  VALOR-INFRAÇÃO-SNE     Tamanho: 7     Formato: NUMÉRICO

  Descrição:  Valor original da infração. Críticas: Obrigatório, Numérico.

  VALOR-INTEGRAL-INFRAÇÃO     Tamanho: 7     Formato: NUMÉRICO

  Descrição:  Valor integral a ser pago por uma infração. Críticas: Numérico. Maior do que zero. Contém 2 decimais.

  VALOR-DENATRAN     Tamanho: 9     Formato: NUMÉRICO

  Descrição:  Valor recolhido para o DENATRAN, pela UF de jurisdição do veículo que arrecadou a infração. Críticas: Campo obrigatório, formato numérico. Maior que zero. Contém 2 decimais.

  VALOR-DESCONTOS-ABATIMENTOS     Tamanho: 10     Formato: NUMÉRICO

  Descrição:  é o valor do funset (duas casas decimais). Críticas: Se preenchido deve ser numérico.

  VALOR-DETRAN     Tamanho: 9     Formato: NUMÉRICO

  Descrição:  Valor recolhido para o DETRAN, pela UF de jurisdição do veículo que arrecadou a infração. Críticas: Campo obrigatório, formato numérico. Maior que zero. Contém 2 decimais.

  VALOR-FUNSET     Tamanho: 9     Formato: NUMÉRICO

  Descrição:  Valor recolhido para o FUNSET, pela UF de jurisdição do veículo que arrecadou a infração. Críticas: Campo obrigatório, formato numérico. Maior que zero. Contém 2 decimais.

  VALOR-MULTA-PAGO     Tamanho: 9     Formato: NUMÉRICO

  Descrição:  Valor da multa (duas casas decimais) efetivamente pago pelo infrator. Críticas: É obrigatório e numérico.

  VALOR-MULTA-REPASSE     Tamanho: 9     Formato: NUMÉRICO Descrição:  É o valor da multa arrecadado pela instituição bancária, deduzidos os valores do funset, detran e denatran

      (duas casas decimais).

  Críticas: É obrigatório e numérico.

  VALOR-OUTRAS-DEDUÇÕES     Tamanho: 10     Formato: NUMÉRICO Descrição:  É soma do valor do denatran + o valor do detran (duas casas decimais). Críticas: Se preenchido deve ser numérico.

  VALOR-PAGO     Tamanho: 7     Formato: NUMÉRICO

  Descrição:  Valor real pago por uma infração. Críticas: Numérico. Maior do que zero. Contém 2 decimais.

  VALOR-PRINCIPAL     Tamanho: 10     Formato: NUMÉRICO

  Descrição:  É o valor da multa arrecadado pela instituição bancária (duas casas decimais). Críticas: É obrigatório e numérico.

  VALOR-REPASSE     Tamanho: 7     Formato: NUMÉRICO

  Descrição:  Valor que será repassado pelo DETRAN de jurisdição do veículo ao órgão autuador. Críticas: Numérico. Contém 2 decimais.

  VALOR-REPASSADO     Tamanho: 9     Formato: NUMÉRICO

  Descrição:  Valor que está sendo repassado pela UF de jurisdição do veículo ao órgão autuador. Críticas: Campo obrigatório, formato numérico. Maior que zero. Contém 2 decimais.

  VALOR-TARIFA-REPASSE     Tamanho: 9     Formato: NUMÉRICO

  Descrição:  Valor cobrado pelo banco para repasse do valor devido ao órgão autuador das multas arrecadadas pela UF

      de jurisdição do veículo.

  Críticas: Numérico. Contém 2 decimais.

       Cálculo do Dígito Verificador do CNPJ: Utilizar o módulo 11, descrito abaixo, considerando as 12 primeiras posições que compõem o CNPJ-Detran- arrecadação (composto de caracteres alfanuméricos), já que a 13ª posição é o primeiro DV e a 14ª é o segundo: α) Converter cada caractere alfanumérico em valor numérico utilizando seu valor decimal da tabela ASCII subtraído de 48 (números de 0 a 9 mantêm seus valores correspondentes; letras A a Z assumem valores de 17 a 42); β) Multiplicar cada um dos valores obtidos, iniciando-se da direita para a esquerda e pela sequência de pesos de 2 a 9, ou seja: 2, 3, 4, 5, 6, 7, 8, 9, 2, 3, 4 e 5; γ) Somar o resultado de cada produto obtido na multiplicação do item anterior, obtendo-se um total “X”;

      δ) Dividir o total “X” por 11 (Y = X/11) e determinar o resto da divisão (R); ε) Calcular o DV (Dígito Verificador) através da expressão DV = 11 – R. Para os restos de divisão 0 ou 1, o dígito verificador considerado é 0; ζ) Acrescentar este DV na 13ª posição; η) Recalcular o segundo DV, considerando as 13 posições anteriores e aplicando os pesos da direita para a esquerda pela sequência: 2, 3, 4, 5, 6, 7, 8, 9, 2, 3, 4, 5 e 6.


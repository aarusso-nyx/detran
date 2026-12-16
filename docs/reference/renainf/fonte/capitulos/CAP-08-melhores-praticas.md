# Melhores Práticas

> Fonte: Manual RENAINF (Transacional) v. 11.5.0, a partir da p. 10. Transcrição mecânica do PDF; em divergência, vale o PDF.

- Campos Numéricos e Alfanuméricos Seguindo o padrão do Sistema RENAVAM, onde estão inseridas as transações RENAINF, os campos numéricos não obrigatórios podem vir em branco. Tal situação deve ser prevista nos Sistemas Estaduais, para evitar o cancelamento de programas.

- Códigos de retorno esperados da UF de jurisdição do veículo Em todas as transações do RENAINF estão sinalizados os possíveis códigos de retorno que o DETRAN de jurisdição do veículo pode retornar ao receber uma transação assíncrona. Os demais códigos de retorno correspondem a críticas realizadas pelo RENAINF. Assim, o DETRAN de jurisdição do veículo não deve rejeitar as transações com base nesses códigos.

- Transações Assíncronas Devem ser sempre respondidas. No RENAINF, correspondem as transações originadas pelo RENAINF (UF origem da transação BR) para informação de algum evento registrado para uma infração ao DETRAN relacionado àquela infração. O DETRAN ao responder a transação assíncrona (origem BR) não pode alterar os campos identificatórios da transação, quais sejam: UF origem da transação, código da transação, sequencial da transação e dia juliano.

- Reenvio de Transação Assíncrona Sempre que o RENAINF identifica que foi dado um retorno não esperado numa transação assíncrona, a mesma é reenviada para que se possa completar o ciclo de informação previsto no RENAINF.

- Data de Aceite A data de aceite corresponde a data em que a UF relacionada a infração registrou a informação correspondente à transação original (é prevista em todas as transações assíncronas). Está disponível nas transações de consulta.

- Pertinência de transações e ocorrências O RENAINF foi desenhado para acompanhar todas as ocorrências relevantes das infrações de trânsito e, para seu devido registro no Sistema, é observada uma matriz de pertinência seguindo a lógica de precedência de registros:

    - Obrigatoriedade de registro de notificação da autuação antes de notificação de penalidade;

    - Obrigatoriedade de registro de notificação de penalidade antes de pagamento (somente para pagamento na UF de jurisdição do veículo);

    - Obrigatoriedade de registro de defesa / recurso em julgamento antes de deferimento / indeferimento de defesa / recurso;

    - Obrigatoriedade de registro de solicitação de penalidade de advertência por escrito em julgamento antes do deferimento/indeferimento da solicitação de penalidade de advertência por escrito;

    - Obrigatoriedade de registro de suspensão / cancelamento de multa antes de registro de reativação de multa (mesmo processo, inclusive);

    - Obrigatoriedade de registro de informações de repasse antes de registro de infrações repassadas.

  IMPORTANTE: O deferimento de recurso (tipo de ocorrência 11 na transação 416) não implica o cancelamento da multa, pois pode haver recurso em instância superior.

- Não serão acatados Sequencial de Transação (Parte-Fixa) zerados

- Para algumas transações quando a Chave se repetir (Dia Juliano, Sequencial, Transação e Origem) será retornado os dados da transação anteriormente registrada.

- Não será gerado o EV02 quando a infração for estadual, ou seja, UF do Órgão Autuador for igual a UF de Jurisdição, exceto quando o órgão autuador integrar-se diretamente ao Renainf mediante autorização do órgão máximo executivo de trânsito.


# Procedimento de Repasse Financeiro

> Fonte: Manual RENAINF (Transacional) v. 11.5.0, a partir da p. 8. Transcrição mecânica do PDF; em divergência, vale o PDF.

A solução escolhida possibilita que tanto o DETRAN de arrecadação da Infração, quanto o órgão autuador, tenham um efetivo controle dos repasses financeiros, cabendo ao sistema RENAINF apenas a gestão do fluxo de troca de arquivos.

Mensalmente, o próprio órgão autuador ou por delegação o DETRAN da sua Jurisdição, baseado nas regras de rateio do RENAINF, simula o rateio e gera arquivo, com os dados do boleto bancário ou GRU (para o DNIT ou o DPRF) e as informações das infrações computadas no rateio, destinado aos DETRAN que arrecadaram as suas infrações RENAINF.

O DETRAN do órgão autuador (ou o DNIT ou o DPRF), envia o arquivo de cobrança de repasse ao SERPRO que procede a validação do seu conteúdo, acatando os boletos/GRUs considerados consistentes e rejeitando os inconsistentes.

O DETRAN do órgão autuador (ou o DNIT ou o DPRF) recebe de volta o seu arquivo com o resultado da validação.

Para que cada DETRAN de arrecadação receba apenas um arquivo de cobrança de repasse financeiro por mês, o SERPRO agrupa em novos arquivos de repasse os boletos/GRUs consistentes recebidos dos diversos órgãos autuadores e os envia aos DETRAN de arrecadação para que efetuem o repasse financeiro.

O DETRAN de arrecadação após o recolhimento do boleto/GRU emite a transação 432 para informar a realização do repasse ao órgão autuador.

Este procedimento substitui as transações 430 e 431.


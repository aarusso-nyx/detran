---
id: ADR-0073
title: National transmissions on the STYNX outbox
type: adr
status: active
date: '2026-12-16'
authority: Architect
supersedes: []
superseded_by: null
---

# ADR-0073: Transmissões nacionais no outbox do STYNX

## Status

Aceita em 2026-12-16, WP-S11 da orquestra [`stynx-3x`](../agents/orchestra/stynx-3x.md), pedida pelo
Owner na mesma data. Aplica a regra de conexão fixada da
[ADR-0064](ADR-0064-configurable-integration-drivers.md) §5, a decisão OD-R22-16(a) (transferência
idempotente que preserva ids, datas e pendências, com o legado congelado e nunca apagado) e
OD-R22-43(b) (a aplicação mantém `role_app_backend`). Atende ao lado detran do pedido STYNX #320.

**Vigência parcial.** A [ADR-0077](ADR-0077-national-transmissions-in-central-batches.md) substitui
a seção "Transferência das pendências" (com o seu procedimento) e o despacho por tenant: as
transmissões saem em lotes despachados pela Central, e não há fila antiga a transferir.

## Contexto

RENACH e RENAEST eram transmitidos por dois laços próprios sobre `integration.outbox`, cada um com a
sua reclamação por `skip locked`, o seu prazo de quinze minutos e o seu registro de tentativa. A mesma
tabela carrega os eventos internos (SSE e projeções), que não são transmissões. Nenhum dos dois laços
guardava por qual conexão um item já tinha sido tentado: trocar o provedor da implantação reenviaria a
mesma escrita para outra base nacional.

**SEFAZ não tem transmissão.** O programa listava SEFAZ ao lado de RENACH e RENAEST, mas o backend só
chama `getPaymentStatus`, síncrono e de leitura. `issueGuide`, `submitRectification` e
`submitRefundRequest` existem no adapter sem nenhum chamador. Não há fila a migrar, e esta ADR não cria
uma. Quando a emissão de guia ou a restituição ganhar um comando, ele entra como mais um destino aqui.

## Decisão

1. **Três tópicos mudam de casa.** `ch.renach.exam-result`, `SINISTRO_TRANSMISSAO_PENDENTE` e
   `SINISTRO_RETIFICACAO_PENDENTE` passam ao modo de eventos do `@stynx-nyx/outbox` 3.2.0, com os
   destinos `renach` e `renaest`. Os eventos internos continuam em `integration.outbox`.
2. **Armazenamento do consumidor.** `19-stynx-outbox.sql` é a saída do renderizador do próprio pacote
   para `role_app_backend`, gerada por `tools/generate-stynx-outbox-storage.mjs`. `verify:rls-ddl` só
   aceita o arquivo se ele for idêntico ao que o pacote instalado produz; qualquer outro SQL continua
   passando pelo verificador de sempre.
3. **Os domínios dependem de uma porta.** CH, EST e INF recebem `TRANSMISSION_OUTBOX`
   (`@detran/shared`), enfileiram na própria transação e não conhecem destino nem provedor.
4. **A conexão é gravada antes do primeiro envio.** `integration.delivery_connection` é append-only. O
   despachante confirma o registro em transação independente e só então chama o provedor. Se a conexão
   atual for outra, nada é enviado e o item fica em erro. Só
   `integration.reconcile_delivery_connection`, executável apenas pelo dono do banco e com ator e
   motivo, muda a conexão de um item.
5. **A resposta do provedor é a confirmação.** Vai para `event_acks` com a origem
   `synchronous-response` e `hmac_verified = false`. O callback do RENACH, que tem HMAC verificado pelo
   `RenachWebhookGuard`, usa `ackTenantEvent`.
6. **A tentativa não guarda dado pessoal.** Ficam o protocolo, a conexão, o código do provedor e o
   SHA-256 do pedido, nunca os bytes. O corpo do callback do RENACH (chave, estado, protocolo e
   mensagem) passa a ser guardado em `event_acks`, porque é ele que o HMAC prova; antes só o hash era.
7. **Leitura única.** `integration.outbox_item` (`security_invoker`, portanto sob RLS) une as duas
   trilhas no vocabulário que as telas já usam, mais `retired`.

## Transferência das pendências

`76-integration-transmission-outbox.sql` roda dentro da transação do `apply.sh` e pode ser reaplicado.

- Cada linha dos três tópicos vira um evento com o mesmo id, chave, payload, estado, número de
  tentativas e próxima data. `created_at` é truncado para milissegundos, exigência do cursor do pacote;
  o valor original fica na linha antiga.
- As linhas antigas recebem `migrated_event_id` e ficam congeladas por gatilho. Nada é apagado.
- Um envio em andamento há menos de quinze minutos faz a aplicação inteira ser recusada.
- Itens nunca tentados seguem normalmente. Itens já tentados e não confirmados recebem a conexão
  declarada por quem aplica; sem declaração, ficam presos em `legacy:unrecorded`.

### Procedimento

1. Parar todas as instâncias da versão anterior e esperar quinze minutos.
2. Fazer snapshot do banco.
3. Aplicar, declarando a conexão que estava em uso, no formato de `senatranConnectionId`: esquema,
   host em minúsculas, porta só quando não é a padrão do esquema e caminho sem barra final. Trocar
   `http://` por `https://` no mesmo host é outra conexão.

   ```bash
   PGOPTIONS='-c detran.legacy_senatran_connection=senatran-rest@1/real/<esquema>://<host>[:<porta>]<caminho>' \
     bash backend/database/apply.sh
   ```

4. Conferir no log a linha `transmission cutover: N moved, M already attempted`.
5. Subir a nova versão.

Para liberar um item retido, depois de apurar no provedor original o que aconteceu com ele, o dono do
banco executa:

```sql
SELECT integration.reconcile_delivery_connection(
  '<tenant>', '<evento>', '<conexão atual>', '<ator>', '<motivo>');
```

## Consequências

- **Não há retorno simples.** A versão anterior, se voltar, não enfileira nem despacha os três tópicos:
  o banco recusa a escrita, para não transmitir em dobro. Antes do primeiro envio novo, voltar é
  restaurar o snapshot. Depois dele, o snapshot perderia envios já feitos, e a correção é para frente.
- **Ordem por agregado.** O pacote entrega em ordem os itens do mesmo laudo ou sinistro e tópico. Um
  item em erro segura os seguintes do mesmo agregado, o que antes não acontecia.
- **Projeções e SSE não mudam de fonte.** Os quatro streams e as projeções seguem em
  `integration.outbox`. O envelope `crash.changed` continua sendo gravado ali, e a projeção do portal
  passa a reconhecer por ele o fato da transmissão pendente.
- **Uma tentativa ambígua continua possível.** Se o provedor aceitar e a confirmação não chegar, o
  reenvio usa a mesma chave de idempotência e a mesma conexão. A deduplicação final é do provedor.
- O identificador da conexão é calculado da configuração atual. Quando as conexões da ADR-0064 virarem
  registros, o identificador do registro o substitui, e a troca exige reconciliação ou equivalência
  declarada.

## Prova

`backend/app/tests/integration/transmission-outbox.integration.spec.ts` roda com o pacote, o `Database`
e o PostgreSQL reais: envio único com duas instâncias, espera de quinze minutos, mesma chave no
reenvio, retenção e reconciliação por conexão, retomada após queda, callback sem regressão, efeitos do
RENAEST no sinistro e a transferência com pendentes, tentados e envio em andamento. O ensaio da
transferência em banco descartável moveu 3.000 itens de dois tenants, em todos os estados, sem linha
ausente ou diferente, e a segunda aplicação não moveu nada.

## Alternativas descartadas

- **Levar todo o `integration.outbox`.** Os eventos internos têm consumidores por id e cursor próprios e
  não saem para terceiros; a troca não traria garantia nova.
- **Apagar as linhas transferidas.** Contraria OD-R22-16(a) e destrói a trilha de auditoria.
- **Liberar os itens já tentados sem declaração.** É exatamente o reenvio a outro provedor que a
  ADR-0064 §5 proíbe.

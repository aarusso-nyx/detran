---
id: ADR-0077
title: National transmissions leave in central batches
type: adr
status: active
date: '2026-12-17'
authority: Architect
supersedes: []
superseded_by: null
---

# ADR-0077: Transmissões nacionais saem em lotes, despachados pela Central

## Status

Aceita em 2026-12-17. As decisões de produto são do Owner, na mesma data, e são autoritativas:

- nenhuma instalação tem dados reais nos três tópicos de transmissão;
- as clínicas são tenants ([ADR-0076](ADR-0076-tenant-is-an-accredited-entity.md));
- todos os destinos são sempre por lote: em cada execução sai "tudo que tiver no box até o momento",
  em pedaços (_chunks_) limitados por registros ou bytes, sem tamanho de lote fixo;
- quem envia o lote é a Central, não cada clínica;
- o RENACH sai a cada dia; o RENAEST sai a cada mês, no dia X, com um lote único por período, e
  tenta de novo até que o lote do mês seja enviado;
- o envio acontece pela agenda do destino ou por ação de um usuário.

Substitui em parte a [ADR-0073](ADR-0073-national-transmissions-on-stynx-outbox.md): a seção
"Transferência das pendências" (com o seu procedimento) e o despacho por tenant. Continua valendo o
resto da ADR-0073: os três tópicos no modo de eventos do `@stynx-nyx/outbox`, a porta
`TRANSMISSION_OUTBOX` dos domínios, a conexão fixada por item, a evidência sem dado pessoal e a
leitura única `integration.outbox_item`. **A implementação está pendente**; até ela entrar, `main`
segue a ADR-0073.

## Contexto

O outbox é uma fila no sentido do SQS. As aplicações depositam o payload na própria transação, e um
despachante entrega aos destinatários pela agenda de cada destino ou por ação de um usuário. A
ADR-0073 levou RENACH e RENAEST para o pacote do STYNX, mas três escolhas dela não correspondem ao
produto:

1. **Envio item a item.** Os dois despachantes chamam o provedor uma vez por item:
   `submitMedicalExam` ou `submitPsychologicalEvaluation` no RENACH, `submitCrash` no RENAEST. O
   adapter já tem `submitCrashBatch` (`SinistroLoteResponse`, com protocolo do lote e situação por
   item), e nada o chama. O `OutboxDispatcherPort` do pacote só conhece `send(row)` e
   `sendEvent(row)`.
2. **Despacho por tenant.** O RENACH só sai por `POST /v1/ch/transmissions/dispatch`, no tenant de
   quem chama, e nada no repositório chama esse endpoint por agenda. O RENAEST tem um timer mensal
   no processo, executado no `onModuleInit`, que despacha no máximo 25 itens por tenant e, se falhar,
   marca o mês como falho e só volta no mês seguinte. Com as clínicas como tenants, isso exigiria
   uma chamada por clínica, e o Owner quer o contrário: a Central manda o lote inteiro.
3. **Transferência da fila antiga.** A DDL 76 copia, congela e fixa a conexão das linhas legadas, com
   um procedimento manual (parar as instâncias, esperar 15 minutos, tirar snapshot, declarar
   `detran.legacy_senatran_connection`). Sem instalação com dados, ela move zero linhas, e o
   procedimento protege um caso que não existe.

O RENAINF ainda não passa pelo outbox: `AitLifecycleService.publishViaRenainf` chama
`createTrafficViolation` direto, com um `TODO(Phase 3 outbox)`, e não tem chamador.

## Decisão

1. **Um outbox para os destinos nacionais.** RENACH, RENAEST e RENAINF são destinos do mesmo outbox.
   Os domínios depositam pela porta `TRANSMISSION_OUTBOX`, na própria transação, sem conhecer
   destino, provedor nem agenda. O RENAINF entra como destino novo, e `publishViaRenainf` deixa de
   chamar o provedor.
2. **A unidade de entrega é o lote.** Uma execução de um destino fixa um instante de corte `t0` e
   leva tudo o que estiver devido até `t0`, de todos os tenants. Os itens depositados depois de
   `t0` ficam para a execução seguinte. O lote é dividido em _chunks_ limitados por número de
   registros e por bytes; o primeiro limite atingido fecha o _chunk_. Os dois limites são
   configuração do destino, não constantes do código.
3. **Cada _chunk_ é uma chamada de lote ao provedor.** A resposta do lote é a confirmação. A situação
   de cada item na resposta decide o item: aceito vira `ACKED`, recusado vira `ERROR` com o código do
   provedor. Uma falha de transporte (rede, tempo esgotado, 5xx) devolve o _chunk_ inteiro para nova
   tentativa, com as mesmas chaves de idempotência e a mesma conexão. Os _chunks_ já confirmados não
   são reenviados.
4. **A Central despacha.** A Central é o DETRAN, isto é, o tenant-mestre da
   [ADR-0076](ADR-0076-tenant-is-an-accredited-entity.md). O despacho é da instalação, não de cada tenant credenciado. Ele roda num job de fundo, fora
   do caminho da requisição, com a reclamação confiável do pacote (`dispatchEventsDue`), que atravessa
   tenants, no processo despachante da decisão 12. Isso não muda a regra da ADR-0002 (no caminho da requisição, nunca contexto de sistema com
   papel dono). Para ler a origem de cada item e gravar os efeitos de domínio, o despachante entra no
   contexto do tenant do item, com o ator técnico da instalação.
5. **Agenda e ação de usuário.** Cada destino tem uma agenda:
   - RENACH: diário;
   - RENAEST: mensal, no dia X do parâmetro T-BOAT-TRANSM (`est.crash_timer_ref`);
   - RENAINF: diário, como premissa (OD-A77-002).

   Um usuário autorizado da Central pode pedir uma execução imediata de um destino. O pedido é
   gravado e o job o executa. A requisição HTTP não reclama nem envia nada, então nenhuma requisição
   roda com papel dono. Uma execução por destino por vez: um pedido durante uma execução em curso
   espera por ela.

6. **Período do RENAEST.** O lote de um mês é um só. Se a execução do dia X não conseguir enviá-lo por
   inteiro, o job tenta de novo, no intervalo de nova tentativa do destino, até enviá-lo. Ele não
   espera o mês seguinte. O período só fecha quando todos os seus _chunks_ foram confirmados pelo
   provedor. Um item recusado pelo provedor não reabre o período: ele fica em `ERROR`, visível, e
   volta no lote seguinte depois de corrigido. Um item depositado durante as novas tentativas fica
   para o lote do mês seguinte (corte `t0` da execução do dia X).
7. **Ordem por agregado.** O pacote só entrega o item mais antigo não confirmado de cada laudo,
   sinistro ou AIT. Uma retificação nunca vai no mesmo lote que o envio original que ela corrige. Ela
   segue no primeiro lote depois da confirmação do original (OD-A77-004).
8. **A conexão fixada continua por item** (ADR-0064 §5, ADR-0073 decisão 4). Um item cuja conexão
   fixada difere da conexão atual fica fora do lote, não é enviado e aparece como retido. A liberação
   é feita pelo dono do banco **em lote**, por destino e conexão de origem, com ator e motivo. A
   função de reconciliação item a item continua disponível.
9. **Alertas.** Para cada destino, a saúde da fila (`getQueueHealth`: total por estado e item mais
   antigo não confirmado) é exposta à Central e gera alerta em três casos:
   - um item em `ERROR` segura os seguintes do mesmo agregado;
   - há itens retidos por conexão;
   - o lote do período não saiu até o fim da janela do destino.
10. **Não há transferência da fila antiga.** A cópia, o congelamento e a declaração de conexão da DDL
    76 e o procedimento da ADR-0073 são retirados. Continua o gatilho que recusa os três tópicos em
    `integration.outbox`, para que nenhum código antigo volte a enfileirar ali.
11. **O lote é capacidade do pacote, não do detran.** A reclamação de tudo o que está devido até
    `t0`, a divisão em _chunks_ por registros e bytes, a porta de envio em lote com resultado por
    item e o registro da tentativa por _chunk_ entram no `@stynx-nyx/outbox`. Até lá, o detran não
    monta uma segunda fila ao lado do pacote.
12. **O despachante é um processo à parte, implantado do mesmo commit** (Owner, 2026-12-17 e
    2026-12-18, opção B). O box fica no Postgres, na transação do domínio. O relay (reclamar, montar
    o lote, chamar o provedor, gravar o resultado) roda num processo Node próprio, que não serve HTTP.
    A API não despacha. As consequências:
    - **Imagem única ou própria, a critério da implantação.** O processo despachante e a API
      conectam no mesmo banco, com o mesmo papel e o mesmo RLS, e veem os mesmos dados. A imagem é só
      empacotamento: um ponto de entrada na imagem do backend, ou um bundle próprio com os pacotes de
      que o despachante precisa. A regra é implantar os dois do mesmo commit, para que código, schema
      e armazenamento do outbox estejam na mesma versão.
    - **O payload continua só com ids.** O despachante lê o estado atual do domínio no envio
      (`loadSource`), e nenhuma cópia de CPF, resultado clínico ou dado de sinistro vai para
      `outbox.events`, que é histórico imutável e não segue o expurgo do domínio. Sai o estado do
      envio, não o do depósito.
    - **Só o processo despachante envia transmissões.** A API continua com o adapter para as leituras
      síncronas que já faz (Portal, consultas de campo). Se o provedor separar credenciais ou origem
      de escrita, a de escrita fica só no despachante.
    - Ele escala e falha sem afetar a API.
    - Ele começa pela agenda (do orquestrador ou da plataforma) e pelos pedidos de execução gravados
      pela Central (decisão 5).
    - Pausar o despacho é não executar o processo.

    A ADR-0002 continua valendo: um banco e um código, implantados juntos, com dois papéis de
    processo.

## Consequências

- **Somem o endpoint por tenant e o timer próprio do RENAEST.** `POST /v1/ch/transmissions/dispatch`
  e `BoatRenaestJobService` são substituídos pelo despacho da Central. O callback HMAC do RENACH
  continua.
- **A implantação ganha um segundo processo.** O runbook passa a descrever o processo despachante,
  a sua agenda e o seu acesso de saída; a API mantém o acesso de leitura ao SENATRAN.
- **O SEFAZ fica fora até ter escrita.** A ADR-0073 já registrava que não há transmissão SEFAZ. Uma
  emissão de guia pedida pelo cidadão não combina com lote. Se ela vai ou não para o outbox é a
  OD-A77-005.
- **O STYNX precisa de uma versão nova.** A decisão 11 vira um pedido ao `@stynx-nyx/outbox`, com
  ADR própria no repositório do STYNX. O detran só implementa as decisões 2, 3 e 6 depois dessa
  publicação. As decisões 4, 5, 8, 9, 10 e 12 podem vir antes, ainda com envio item a item dentro de cada
  execução.
- **A ordem por agregado atrasa retificações do RENAEST** em até um período, porque o original
  precisa ser confirmado antes.
- **Voltar atrás é simples enquanto não houver dados reais.** Antes da primeira instalação com
  transmissões reais, mudar a cadência, os limites ou a divisão por destino é só configuração e
  código.

## Alternativas descartadas

- **Despacho por tenant, agregado no fim.** Exigiria um gatilho por clínica e contradiz a decisão do
  Owner de que a Central manda o lote inteiro.
- **Montar o lote no detran, ao lado do pacote** (ler o box, enviar e marcar fora do
  `OutboxService`). Seria uma segunda fila com reclamação, lease e ordem próprias, exatamente o que a
  ADR-0073 removeu.
- **Um evento de outbox por lote** (o domínio acumula numa tabela, o fechamento gera um único evento
  "lote do período"). Perde a idempotência e a ordem por item que o pacote já dá. Também força cada
  destino a reinventar o acúmulo.
- **Relay nativo AWS (SQS, Lambda, API Gateway).** O SQS não entra numa transação do Postgres, então o
  box continuaria no banco de qualquer jeito, e o SQS seria uma segunda fonte de estado a reconciliar
  com telas, alertas, nova tentativa, reconciliação de conexão, RLS e auditoria. O lote "tudo até
  `t0`" não existe no SQS. A ordem por agregado exigiria FIFO com grupo por agregado, e a
  deduplicação de 5 minutos do FIFO não substitui a idempotência do banco. A Lambda acrescentaria RDS
  Proxy e LocalStack sem ganho para volumes diários e mensais. Só vale reavaliar com destinos de alto
  volume e baixa latência, ou com vários consumidores do mesmo evento, e mesmo assim depois do relay,
  nunca no lugar do box.
- **Payload autocontido no depósito.** Permitiria um despachante que não lê o domínio, mas copiaria
  dado pessoal para um log imutável fora da retenção do domínio e enviaria o estado do depósito, não
  o do envio.
- **Relay dentro do processo da API.** Mistura a saída ao SENATRAN e as suas credenciais com o
  tráfego das telas, e pausar o despacho vira configuração da API.
- **Manter a transferência por precaução.** Custa um procedimento manual e gatilhos de congelamento
  para um caso que o Owner confirmou que não existe.

## Questões abertas

Registradas em `docs/meta/knowledge-base/open-decisions-rait.md`, seção ADR-0077: OD-A77-001 (limites
de _chunk_ e intervalo de nova tentativa por destino), OD-A77-002 (cadência do RENAINF), OD-A77-003
(horário da execução diária e papel que pede execução imediata), OD-A77-004 (retificação no mesmo
lote do original) e OD-A77-005 (SEFAZ).

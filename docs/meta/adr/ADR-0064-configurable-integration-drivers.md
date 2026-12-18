---
id: ADR-0064
title: Configurable integration drivers, connections and routes
type: adr
status: active
date: '2026-12-16'
authority: Architect
supersedes: []
superseded_by: null
---

# ADR-0064: Integração por drivers, conexões e rotas configuráveis

## Status

Aceita pelo Owner em 2026-12-16, com as decisões registradas em "Decisões do Owner"
(Q-a a Q-e). Proposta pelo Architect na mesma data, a pedido do Owner (frente 3 do programa
de consolidação: "tratar integração com serviços e APIs de terceiros mais como configuração,
evitando intervenção em código"). O aceite cobre o desenho; cada fase do plano de migração
é um PR próprio. Esta ADR não muda contrato HTTP público nem workflow de CI.

Estende, sem substituir, a [ADR-0003](ADR-0003-senatran-adapter-sole-boundary.md) e a
[ADR-0008](ADR-0008-senatran-port-provider-and-feature-flags.md). Depende da
[ADR-0067](ADR-0067-stynx-3x-adoption.md) (adoção do STYNX 3.1.0, PR #246, integrada em 2026-12-16) para o executor de
resiliência e reaproveita a semântica de versionamento da
[ADR-0021](ADR-0021-shared-parameter-store.md).

## Contexto

### Inventário (main em `71d24465`, 2026-12-16)

| #   | Integração                                                | Onde está                                                                      | Como é configurada hoje                                                                              | Resiliência                                                     |
| --- | --------------------------------------------------------- | ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| 1   | SENATRAN (RENAINF, RENAEST, RENACH, SNE, CDT, WSDenatran) | `packages/senatran-adapter` (`config.ts`, `client.ts`, `ports.ts`)             | Env global da implantação: `SENATRAN_PROVIDER=mock\|real`, `SENATRAN_REAL_*`, um flag por superfície | `@stynx-nyx/integration-adapter`: retry, circuito, idempotência |
| 2   | SEFAZ (guia, pagamento, restituição)                      | `packages/sefaz-adapter`; fábrica em `backend/app/src/app.module.ts`           | Env `DETRAN_SEFAZ_*`; `pathPrefix: '/mock'` decidido no `app.module`                                 | Laço próprio de 3 tentativas; sem circuito                      |
| 3   | Rede arrecadadora (`BankPort`)                            | `backend/domains/inf/collection/.../ports/bank`                                | Só mock                                                                                              | —                                                               |
| 4   | Verificação biométrica                                    | `backend/domains/ch/biometrics/src/biometric-verification.http-adapter.ts`     | `process.env` lido a cada chamada, `fetch` cru                                                       | Timeout fixo de 10 s; sem retry                                 |
| 5   | Verificação de conselho (CRM/CRP)                         | `backend/domains/ch/clinical-network/src/council-verification.http-adapter.ts` | Idem                                                                                                 | Idem                                                            |
| 6   | Assinatura PAdES clínica                                  | `backend/domains/ch/clinical-reports/src/pades-signing.http-adapter.ts`        | Idem, com URL de health                                                                              | Idem                                                            |
| 7   | Confiança documental                                      | `backend/domains/shared/src/documents/document-trust.http-adapter.ts`          | Idem, com URL de health                                                                              | Idem                                                            |
| 8   | Webhook RENACH (entrada)                                  | `backend/app/src/renach-webhook.guard.ts`                                      | Segredo HMAC em env; cabeçalhos e janela de 300 s fixos no código                                    | —                                                               |
| 9   | Assinatura de pacote normativo                            | `backend/domains/inf/normative/src/handwritten/package-signer.ts`              | Só `local-unsigned`                                                                                  | —                                                               |

Fora do recorte desta ADR, porque são substrato de plataforma configurado pelo STYNX e pela
infraestrutura: S3/armazenamento de evidência, KMS, Cognito, Redis e PostgreSQL.

Três repositórios em convergência trazem integrações que entram no `detran` pela frente 4:

- **detran-teat** já resolveu metade do problema com a ficha de conexão e a rota por
  operação (TEAT D-055, D-058, D-065, D-068, D-076). Cada sistema externo tem uma ficha
  (ambiente, endereço, `bearer | client_certificate | mock_headers`, tempo limite, situação);
  a credencial fica só no AWS Secrets Manager (`teat/<tenant>/integrations/<sistema>`); uma
  linha `route.<operação>` em `integration_config`, por órgão, troca a conexão; há guarda de
  SSRF no salvar, no testar e em cada uso (DNS incluído). O GETRAN-AM serve consulta de
  veículo e condutor com o mesmo envelope do WSDenatran e transmite a 411 do RENAINF no
  leiaute de largura fixa EV01 (Manual RENAINF Transacional v11.3.0). O registro de
  adaptadores (`traffic-system-adapter-registry.service.ts`) ainda escolhe o cliente por
  `if (adapterId === …)`, e as operações não roteadas seguem pelo ambiente.
- **teat-mobile-expo** consome a API; não tem integração direta com terceiros.
- **pecam** tem clientes para SEARCH/RENACH, SEFAZ, assinatura ICP e HAL biométrico em
  `src/integrations`, com cenários de mock por cabeçalho, rastreamento de chamadas
  (`integration-tracking.ts`) e redação de campos sensíveis (`redaction.ts`).

### Problemas observados

- **P1 — A unidade de configuração é a implantação, não o tenant.** `SENATRAN_PROVIDER` vale
  para todos os tenants e todas as operações. Pôr um órgão no GETRAN e outro no SENATRAN
  direto exige código (foi o que o TEAT fez em D-058).
- **P2 — Cada adaptador inventou sua configuração.** Quatro adaptadores `ch`/`shared` leem
  `process.env` em cada chamada, sem validação de inicialização. O SEFAZ decide o prefixo de
  mock dentro do `app.module`. Não existe lista única do que precisa estar configurado para
  um perfil subir.
- **P3 — Resiliência desigual.** Só o SENATRAN passa pelo executor do STYNX. O SEFAZ tem laço
  próprio, e os adaptadores `ch` não têm retry, circuito ou idempotência.
- **P4 — Troca de provedor mexe em código.** Trocar mock por real, homologação por produção ou
  um provedor por outro de mesma função (SENATRAN direto × GETRAN) muda env e reinicia o
  processo, no melhor caso, ou muda código, no pior.
- **P5 — Segredos em env.** Tokens e caminhos de certificado são variáveis de ambiente do
  processo, sem rotação com histórico. O TEAT já mostrou o modelo melhor (cofre, referência,
  troca com justificativa).
- **P6 — Entrada sem modelo.** O único webhook tem esquema de assinatura, cabeçalhos e janela
  fixos no código. A ADR-0067 deixou aberto como tratar o `X-Request-Id` obrigatório do STYNX
  3.x para chamadores externos (RENACH, toxicologia PEC, SEFAZ).
- **P7 — A fronteira só cobre o SENATRAN.** `verify:senatran-boundary` impede chamada direta à
  base nacional, mas nada impede `fetch` direto a qualquer outro terceiro em código de
  domínio.

### O limite do "só configuração"

Configuração não substitui código em tudo, e fingir que substitui cria um interpretador mal
especificado dentro do produto. Uma integração varia em seis eixos, e cada um pede um
tratamento diferente:

| Eixo de variação                                                      | Exemplo                                                    | Natureza             | Tratamento                                    |
| --------------------------------------------------------------------- | ---------------------------------------------------------- | -------------------- | --------------------------------------------- |
| E1. Contrato de domínio (o que o domínio pede)                        | `RenachPort.openProcess`, `SefazPaymentPort.issueGuide`    | Semântica do negócio | Código, estável (porta)                       |
| E2. Protocolo e codec (como se fala com uma família de sistemas)      | REST/JSON WSDenatran; largura fixa EV01; SOAP              | Algoritmo            | Código, catálogo finito e versionado (driver) |
| E3. Endereço, autenticação, prazos, resiliência                       | URL, mTLS, bearer, timeout, tentativas, limiar do circuito | Parâmetro            | Configuração validada (conexão)               |
| E4. Qual sistema atende qual operação, para quem e a partir de quando | órgão X consulta veículo pelo GETRAN desde 01/01           | Decisão operacional  | Configuração versionada (rota)                |
| E5. Material secreto                                                  | token, chave privada, senha do PKCS#12                     | Segredo              | Cofre, referenciado por nome                  |
| E6. Diferença de forma entre dois provedores do mesmo protocolo       | campo renomeado, código de retorno extra                   | Mapeamento           | Código no driver; declarativo só sob condição |

A proposta é: **E3, E4 e E5 viram dados; E1 e E2 continuam código, mas num catálogo fechado
de drivers que o dado escolhe; E6 começa como código.** É isso que elimina a intervenção em
código no caso comum (trocar provedor, ambiente, endereço, credencial ou órgão atendido) sem
transformar a configuração em linguagem de programação.

## Decisão

### 1. Vocabulário

- **Porta** (`Port`): interface TypeScript em inglês, por capacidade de domínio, com
  operações nomeadas (`renach.openProcess`, `sefaz.issueGuide`, `biometric.verify`). As
  portas existentes da ADR-0008 continuam válidas; as dos itens 2 a 9 do inventário ganham
  nome e operação.
- **Driver**: implementação de uma porta para uma família de protocolo, registrada no
  catálogo com id versionado (`senatran-rest@1`, `getran-rest@1`, `renainf-ev01@11`,
  `sefaz-rest@1`, `biometric-verify-rest@1`). Declara as operações que cobre, os modos de
  autenticação que aceita, o JSON Schema das configurações não secretas que lê e se é
  `mockOnly`.
- **Conexão** (`Connection`): instância configurada de um driver: ambiente, endereço,
  autenticação (modo e referência ao cofre), prazos, política de retry e circuito, ajustes do
  driver. Não contém segredo.
- **Rota** (`Route`): liga uma operação a uma conexão para um tenant (e, opcionalmente, um
  órgão), com vigência (`effective_from`, `effective_to`) e modo (`primary` ou `shadow`).
- **Perfil de implantação**: o conjunto de conexões e rotas padrão de um ambiente (`local`,
  `ci`, `homologation`, `production`), versionado no repositório.

### 2. Modelo em TypeScript

Pacote novo `packages/integration` (`@detran/integration`), sem dependência de NestJS no
núcleo. Esboço normativo da forma; nomes finais na Fase 1:

```ts
export type PortId =
  | 'renach'
  | 'renainf'
  | 'renaest'
  | 'sne'
  | 'cdt'
  | 'wsdenatran'
  | 'sefaz'
  | 'bank'
  | 'biometric'
  | 'council'
  | 'clinical-signing'
  | 'document-trust'
  | 'sivec'; // fechado; cresce por PR

export type OperationId<P extends PortId = PortId> = `${P}.${string}`;

export type AuthMode = 'none' | 'bearer' | 'mtls' | 'mock-headers' | 'hmac';

export interface DriverDescriptor<P extends PortId, Impl> {
  readonly id: `${string}@${number}`; // major no id; minor no package
  readonly port: P;
  readonly operations: readonly OperationId<P>[]; // capacidade declarada
  readonly authModes: readonly AuthMode[];
  readonly settingsSchema: JsonSchema; // só valores não secretos
  readonly mockOnly: boolean;
  create(context: DriverContext): Impl; // Impl satisfaz a porta P
}

export interface DriverContext {
  readonly connection: ResolvedConnection; // já validada, segredo já lido
  readonly transport: IntegrationTransport; // 'http' (síncrono) ou 'message' (assíncrono)
  readonly executor: ResilientExecutor; // wrapper do IntegrationAdapter STYNX
  readonly clock: Clock;
}

export interface ConnectionSpec {
  readonly id: string; // estável, legível: 'senatran-mock'
  readonly driver: DriverDescriptor<PortId, unknown>['id'];
  readonly environment: 'mock' | 'homologation' | 'production';
  readonly baseUrl: string;
  readonly auth: { mode: AuthMode; secretRef?: string };
  readonly timeoutMs: number; // 500..30000 (TEAT D-076)
  readonly retry: {
    maxAttempts: number;
    baseDelayMs: number;
    maxDelayMs: number;
    jitter: number;
  };
  readonly circuit: { failureThreshold: number; halfOpenAfterMs: number };
  readonly settings: Readonly<Record<string, unknown>>; // validado por settingsSchema
  readonly homologationRef?: string; // obrigatório em production
}

export interface RouteSpec {
  readonly tenantId: string | '*'; // '*' só no perfil de implantação
  readonly trafficAgencyId?: string;
  readonly operation: OperationId | `${PortId}.*`;
  readonly connectionId: string;
  readonly mode: 'primary' | 'shadow';
  readonly effectiveFrom: string; // ISO date
  readonly effectiveTo?: string;
}

/** O que o domínio injeta: a porta, nunca o driver nem a conexão. */
export interface PortResolver {
  port<P extends PortId>(
    port: P,
    scope: { tenantId: string; trafficAgencyId?: string },
  ): PortOf<P>;
}
```

O domínio continua injetando uma porta. A diferença é que a porta injetada é uma fachada
que, a cada operação, resolve a rota e delega ao driver da conexão resolvida. O código de
domínio não muda quando a rota muda.

### 2.1 Transporte síncrono e assíncrono

O transporte não é só HTTP. O RENAINF real do SERPRO troca mensagens de largura fixa de forma
assíncrona (132 leiautes em `renainf-mock/pacote/dados/`, absorvidos pela ADR-0065, PR #249),
enquanto o `RenainfPort` atual e o `senatran-mock` falam REST/JSON. O catálogo prevê por isso
duas famílias de transporte, ambas com a guarda de egress da invariante I5:

- `http`: requisição e resposta na mesma chamada (WSDenatran, GETRAN, SEFAZ, serviços `ch`).
- `message`: envio com identificador de correlação e retorno posterior (pacote de retorno,
  arquivo ou fila, conforme o canal homologado). O driver devolve um recibo de envio; o
  desfecho chega como evento de entrada, casado pela correlação, e fecha o item no outbox do
  kernel (ADR-0012). O executor aplica retry e circuito ao envio, nunca à espera do retorno,
  que tem prazo próprio na conexão (`replyTimeoutMs`).

O driver `renainf-ev01@11` é a composição de um codec de largura fixa (renderização e
análise dos leiautes, com teste de ida e volta contra o corpus da ADR-0065) com um dos dois
transportes: `http` quando o GETRAN-AM encapsula a transação 411 numa chamada síncrona (TEAT
D-058), `message` quando o canal é o SERPRO direto. Isso não é invisível
para o domínio com a porta atual: `RenainfPort.createTrafficViolation` devolve
`Promise<TrafficViolation>`, e `AitLifecycleService.publishViaRenainf` depende desse
resultado síncrono. A fachada não deve esperar o retorno assíncrono dentro da chamada (o
prazo do SERPRO não cabe numa requisição HTTP nem num laço do worker). Por isso as operações
de escrita do RENAINF passam a ter contrato explícito de envio e conclusão:

- `submitTrafficViolation(input) → SubmissionReceipt` (correlação, instante, conexão usada);
- o desfecho chega como fato `RENAINF_RESULTADO` (aceite, recusa com código, ou expiração
  do `replyTimeoutMs`), casado pela correlação, e aplicado pelo domínio numa transição
  própria.

Com transporte `http`, o driver emite o recibo e o fato de conclusão na mesma execução; com
`message`, o fato chega depois. Só a partir dessa mudança a escolha do transporte fica sendo
uma decisão de conexão. A migração de `publishViaRenainf` para o outbox com estado
"enviado, aguardando retorno" faz parte da Fase 3 e é mudança de domínio (`inf/ait`), não só
de adapter.

### 3. Resolução

Para tenant `t`, órgão `a`, operação `o` e instante `τ`:

1. rota `primary` vigente em `τ` para `(t, a, o)`; senão
2. rota `primary` vigente para `(t, a, port.*)`; senão
3. rota `primary` vigente para `(t, ∅, o)`; senão
4. rota `primary` vigente para `(t, ∅, port.*)`; senão
5. rota padrão do perfil de implantação para `(*, ∅, o)` ou `(*, ∅, port.*)`; senão
6. recusa `INTEGRATION_ROUTE_MISSING`. **Nunca há retorno silencioso** a outro nível quando o
   nível encontrado não serve (conexão inativa, driver sem a operação, ambiente proibido no
   perfil): a recusa é nomeada, como no TEAT D-055, porque enviar à base errada é pior do que
   não enviar.

O órgão precede a operação: uma rota curinga do órgão vence uma rota exata do tenant, porque
quem configurou o órgão quis tirá-lo do padrão do tenant. Toda forma de rota que `RouteSpec`
aceita aparece nesta ordem; nenhuma configuração aceita pode ser ignorada pela resolução.

A unicidade é garantida no banco: no máximo uma rota `primary` por
`(tenant, coalesce(agência), operação)` em cada instante, por restrição de exclusão sobre
`daterange(effective_from, effective_to)` (`btree_gist`). A vigência permite agendar a
virada para produção numa data sem intervenção no momento da virada.

As rotas `shadow` só valem para operações de leitura: a chamada sombra corre depois da
primária, fora do caminho da resposta, e só grava a comparação no registro de chamadas. Serve
para homologar um provedor novo com tráfego real sem efeito.

### 4. Onde a configuração mora

| Camada                | O quê                                                  | Onde                                                                                      | Quem muda                                                                                                                 | Quando vale                     |
| --------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| Catálogo de drivers   | Drivers disponíveis e suas versões                     | Código (`packages/*-adapter`, registrados em `@detran/integration`)                       | PR (Engineer), com suíte de conformidade                                                                                  | Build                           |
| Perfil de implantação | Conexões e rotas padrão por ambiente (`tenantId: '*'`) | `config/integration/<perfil>.json`, validado por JSON Schema em `docs/framework/schemas/` | PR (Architect para produção)                                                                                              | Boot, com falha rápida          |
| Tenant                | Conexões e rotas do tenant e do órgão                  | Tabelas `integration.connection` e `integration.route`, com RLS e versão                  | Administrador geral do DETRAN da instância (homologação); administrador geral da plataforma (produção), com justificativa | Evento de invalidação           |
| Segredos              | Tokens, chaves, PKCS#12, segredos HMAC                 | Cofre (AWS Secrets Manager), nome `detran/<tenant\|_deploy>/integrations/<conexão>`       | Os mesmos papéis, conforme o ambiente da conexão (troca com justificativa, TEAT D-065)                                    | Leitura no uso, com cache curto |

O perfil de implantação substitui as variáveis `SENATRAN_*`, `DETRAN_SEFAZ_*`,
`DETRAN_BIOMETRIC_*`, `DETRAN_COUNCIL_*`, `DETRAN_CLINICAL_SIGNING_*` e
`DETRAN_DOCUMENT_TRUST_*`. Resta em env só o que escolhe o perfil (`DETRAN_RUNTIME_PROFILE`) e
o que localiza o cofre. Durante a migração, um carregador de compatibilidade traduz as
variáveis antigas para o perfil e emite aviso de depreciação.

As tabelas do tenant seguem a disciplina da ADR-0021 (versão, `reason`, `decision_ref`,
`changed_by`, vigência, evento de invalidação `INTEGRACAO_ROTA_ALTERADA`), mas não moram em
`ops.parameter`: conexão tem referência a segredo, teste de conexão, saúde e restrições de
integridade (exclusão temporal, chave estrangeira para a conexão) que um `value_json` genérico
não expressa.

### 5. Execução

- **Um executor.** Toda chamada de saída passa por um wrapper único do
  `@stynx-nyx/integration-adapter` (3.1.0 pela ADR-0067): prazo da conexão, retry só para
  falha de transporte ou provedor (`retryable` decidido pelo driver), circuito com chave
  `connection:operation:tenant`, telemetria em todas as fases. O laço próprio do SEFAZ e o
  `fetch` cru dos adaptadores `ch` deixam de existir.
- **Idempotência.** A chave determinística da ADR-0008 §6 continua. O armazenamento passa a
  ser durável (kernel, ADR-0012) e **guarda só desfecho terminal** (aceite ou recusa de
  negócio), lição do TEAT D-068: guardar o erro transitório congelava a retentativa.
- **Taxonomia de erro única.** Cada driver traduz o erro do provedor para
  `VALIDATION | AUTH | NOT_FOUND | PROVIDER | BUSINESS | TIMEOUT | TRANSPORT | ROUTE`, com
  `retryable` explícito. As taxonomias atuais do SENATRAN e do SEFAZ são subconjuntos.
- **Registro de chamadas.** `integration.call_log` (tenant, operação, conexão, driver,
  desfecho, duração, código do provedor, hash do payload, id de correlação) com redação por
  lista de campos declarada no driver, absorvendo `integration-tracking.ts` e `redaction.ts`
  do PECAM e `integration_event` do TEAT. Corpo de resposta nunca é gravado inteiro.
- **Entrega assíncrona.** Operações de escrita disparadas por fato de domínio seguem pelo
  outbox do kernel (ADR-0012). O worker resolve a rota na **primeira** tentativa de entrega
  (não no enfileiramento) e grava a conexão escolhida no item do outbox **antes** de despachar.
  Toda retentativa do mesmo item reutiliza essa conexão, mesmo que a rota mude no intervalo:
  uma escrita cujo desfecho é incerto (resposta perdida, timeout após envio) pode já ter sido
  aceita pelo provedor, e a chave de idempotência não deduplica entre provedores diferentes.
  Mover um item incerto para outra conexão exige reconciliação explícita (consulta ao
  provedor original ou decisão registrada), nunca uma retentativa automática. A nova rota
  vale para itens cuja primeira tentativa ainda não aconteceu.

### 6. Entrada (webhooks)

Um `InboundEndpoint` é a contraparte declarativa da conexão para quem chama o DETRAN:

```ts
export interface InboundEndpointSpec {
  readonly id: string; // 'renach-toxicology'
  readonly path: `/v1/integrations/inbound/${string}`; // caminho canônico de endpoints novos
  readonly aliases?: readonly `/v1/${string}`[]; // caminhos públicos já publicados, preservados
  readonly verifier: {
    scheme: 'hmac-sha256';
    signedTemplate: string; // '{timestamp}.{tenant}.{eventId}.{body}'
    headers: {
      signature: string;
      timestamp: string;
      eventId: string;
      tenant: string;
    };
    maxSkewSeconds: number;
    secretRef: string;
  };
  readonly parser: `${string}@${number}`; // codec registrado, ex. 'renach-toxicology@1'
  readonly requestId?: 'mint-when-absent' | 'require' | 'derive-from-event-id'; // padrão: 'mint-when-absent'
}
```

O `RenachWebhookGuard` vira a primeira instância. O PR #246 (ADR-0067) já resolve o item 2
da ADR-0067 com `detranRequestIdOptions()`: o servidor gera um `X-Request-Id` UUIDv7 só quando
o cabeçalho falta em `POST …/callbacks/renach`, `POST …/callbacks/toxicology` e
`GET /v1/ops/stream`, e mantém o SM-15 em todas as outras rotas. Esta ADR não muda essa
política. Propõe apenas que, a partir da Fase 4, a lista de rotas de webhook dessa opção seja
derivada dos `InboundEndpoint` declarados, em vez de mantida à mão. A derivação inclui `path`
e todos os `aliases`. Os webhooks atuais migram com o caminho publicado como alias
(`/v1/ch/transmissions/callbacks/renach` e `/v1/ch/transmissions/callbacks/toxicology`),
de modo que o contrato HTTP público e a exceção de `X-Request-Id` não mudam. Retirar um
alias é mudança de contrato público, com aviso aos chamadores.

`requestId` representa essa política por endpoint:

- `mint-when-absent` (padrão): o servidor gera um UUIDv7 novo a cada entrega sem o cabeçalho e
  preserva o `X-Request-Id` recebido quando ele vem. É o valor dos endpoints migrados (RENACH e
  toxicologia) e o único que entra na lista `mintWhenAbsent`.
- `require`: o chamador precisa enviar o cabeçalho (SM-15); sem ele, a entrega é recusada.
- `derive-from-event-id`: id determinístico a partir do evento assinado, útil para correlacionar
  reentregas. Só é ativado por decisão registrada (Q-d).

### 7. Invariantes

- **I1 — Fronteira.** Nenhum código fora de `packages/*-adapter` e `packages/integration`
  abre conexão de rede para terceiro. `verify:senatran-boundary` é generalizado para
  `verify:integration-boundary` (proíbe `fetch`, `node:http(s)`, `undici` e clientes HTTP fora
  desses pacotes). A ADR-0003 fica preservada: drivers de base nacional moram em
  `packages/senatran-adapter`, inclusive o do GETRAN, que é um caminho para as mesmas bases.
- **I2 — Falha fechada.** Rota ausente, conexão inativa, driver sem a operação, segredo
  ausente ou cofre indisponível resultam em recusa nomeada. Não há provedor em memória nem
  retorno ao ambiente.
- **I3 — Mock nunca em produção.** Conexão `environment: 'mock'` ou driver `mockOnly` é
  recusada no carregamento e na resolução quando o perfil é `production`.
- **I4 — Produção exige homologação.** Conexão `production` exige `homologationRef` (evidência
  registrada). Substitui os flags `SENATRAN_REAL_ENABLE_*` da ADR-0008 §4: ativar uma
  superfície real passa a ser criar a rota, que só aceita conexão homologada.
- **I5 — Egress.** Fora do mock: só `https`, sem credencial, query ou fragmento na URL, sem
  destino interno ou de metadados (por IP, nome e resolução DNS, a cada uso), sem seguir
  redirecionamento. Regras do TEAT D-055, movidas para o transporte comum. Lista de hosts
  permitidos opcional no perfil de implantação.
- **I6 — Segredo só por referência.** Banco, log, auditoria, telemetria e `settings` nunca
  contêm segredo. O schema de `settings` de cada driver não pode declarar campo secreto; o
  validador recusa nomes como `token`, `password`, `secret`, `key`.
- **I7 — Isolamento.** Conexões e rotas de tenant têm RLS forçada; a chave do circuito e do
  cache de idempotência inclui o tenant.
- **I8 — Capacidade checada na escrita.** Rota para operação que o driver não declara é
  recusada ao salvar, não ao chamar.
- **I9 — Auditoria.** Criar, mudar ou desativar conexão ou rota e trocar segredo geram evento
  em `audit.events` com justificativa.
- **I10 — Determinismo de teste.** CI roda com o perfil `ci`, só conexões mock; o mesmo código
  de driver serve mock e real (ADR-0008 §3 preservado).

### 8. Mocks

Mock é uma conexão como outra qualquer, de `environment: 'mock'`. O `senatran-mock`, o mock
RENAINF absorvido pela frente 2 e os simuladores do PECAM (SEARCH, SEFAZ, ICP, biometria),
absorvidos pela frente 4, entram no perfil `local`/`ci` como conexões. Trocar mock por
homologação ou produção é trocar a rota, sem código e sem reinício. Os cenários por cabeçalho
do PECAM viram ajuste do driver em modo `mock-headers`.

### 9. Mapeamento declarativo (E6): adiado com condição

Esta ADR não introduz linguagem de transformação em configuração (JSONata, JSON-e, templates).
Diferença de forma entre provedores de um mesmo protocolo é resolvida por um driver novo ou
uma versão nova de driver, com teste. Revisitar quando houver **três ou mais** provedores
reais de uma mesma porta que diferem só em forma; a condição de adoção será um subconjunto
total (sem laço, sem chamada externa), com schema de entrada e saída e suíte de conformidade
obrigatória.

### 10. Conformidade de drivers

Cada porta tem uma suíte de comportamento compartilhada (o padrão já existe em
`packages/senatran-adapter/tests/shared/read-provider.behavior.ts`). Todo driver registrado
roda a suíte da sua porta contra a conexão mock no CI e, quando autorizado com credenciais,
contra homologação. Um gate novo, `verify:integration-config`, entra no `pnpm check`: valida
os perfis de implantação contra o JSON Schema, a capacidade de cada rota, I3, I4 e I6, e a
ausência de variável de ambiente de integração não catalogada.

## Alternativas consideradas

- **A. Manter um adaptador por terceiro, configurado por env.** Barato hoje; não resolve P1,
  P4 nem P5 e multiplica P2 e P3 a cada integração absorvida da frente 4.
- **B. Guardar tudo em `ops.parameter` (ADR-0021).** Reaproveita editor e versionamento, mas
  perde as restrições de integridade (exclusão temporal de rotas, chave estrangeira, segredo
  por referência, teste de conexão) e mistura calibração de negócio com topologia de
  integração. A semântica de versão é reaproveitada; o armazenamento não.
- **C. Motor de integração genérico (iPaaS, Camel, fluxos declarativos, mapeamento em
  JSONata).** Máxima flexibilidade e o maior risco: lógica de protocolo e de negócio passa a
  viver em configuração sem tipo, sem teste e sem revisão de código; o leiaute EV01 de
  largura fixa, por exemplo, não cabe num mapeamento de JSON. Rejeitada; E6 fica sob
  condição (decisão 9).
- **D. Drivers como plugins carregados em runtime (`import()` a partir da configuração).**
  Permitiria instalar driver sem build, mas abre cadeia de suprimento em produção, quebra o
  único deployable da ADR-0002 e impede o typecheck da porta. Rejeitada: o catálogo é fechado
  e entra por PR.
- **E. Drivers em código, conexões e rotas em dados (esta proposta).** Concentra a variação
  frequente (E3 a E5) em dados auditados e mantém a variação rara e perigosa (E1, E2) em
  código revisado.

## Consequências

- Trocar provedor, ambiente, endereço, credencial ou órgão atendido deixa de exigir código ou
  reinício. Adicionar um **protocolo** novo continua exigindo um driver, o que é intencional.
- `SENATRAN_PROVIDER` e os flags `SENATRAN_REAL_ENABLE_*` da ADR-0008 passam a ser
  compatibilidade transitória; a ADR-0008 ganha nota de vigência parcial quando a Fase 5
  terminar. O cliente único mock/real da ADR-0008 §3 é o primeiro driver (`senatran-rest@1`).
- A frente 4 absorve o modelo do TEAT (ficha D-055, rota, cofre, troca D-065, GETRAN D-058,
  EV01/EV02, SIVEC) dentro deste desenho, em vez de portar `integration_config` e o registro
  por `if` como estão. A tela de "Integrações" do backoffice TEAT vira a tela de conexões e
  rotas do console administrativo.
- Custos: um pacote novo, duas tabelas com RLS, um gate novo, uma fachada por porta e a
  migração de nove integrações. A latência acrescida por resolução é uma leitura de cache por
  chamada.
- Riscos: (1) configuração inválida em produção, mitigado por validação na escrita, schema no
  boot e I8; (2) cofre indisponível derruba integrações, o que é a escolha certa (I2) mas
  precisa de alarme; (3) a API do `@stynx-nyx/integration-adapter` 3.x ainda não foi
  conferida contra este desenho; o wrapper do executor isola a troca de versão (3.1.0 hoje,
  3.2.0 em adoção).

## Plano de migração

Cada fase é um PR (ou série) com critério de saída verificável. Nenhuma muda comportamento
externo até a Fase 3.

| Fase | Escopo                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Critério de saída                                                                                                                                   |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0    | Esta ADR; inventário; JSON Schema de `ConnectionSpec`, `RouteSpec` e `InboundEndpointSpec` em `docs/framework/schemas/integration/`.                                                                                                                                                                                                                                                                                                                                          | ADR aceita pelo Owner; schemas publicados.                                                                                                          |
| 1    | `@detran/integration`: tipos, catálogo, resolvedor só com perfil de implantação, transporte com guarda de egress, executor sobre o STYNX. `senatran-rest@1` envolve o `SenatranClient` atual; carregador de compatibilidade de env. Suíte de conformidade por porta.                                                                                                                                                                                                          | Mesmos testes do `senatran-adapter` verdes sem mudança de expectativa; e2e do backend com perfil `ci`; `verify:integration-config` no `pnpm check`. |
| 2    | Drivers `sefaz-rest@1`, `biometric-verify-rest@1`, `council-verify-rest@1`, `clinical-signing-rest@1`, `document-trust-rest@1`; remoção do laço do SEFAZ e do `fetch` cru em `ch`/`shared`. `verify:integration-boundary` substitui o gate do SENATRAN.                                                                                                                                                                                                                       | Nenhum `fetch` de terceiro fora dos pacotes de adapter; env antigos só via compatibilidade.                                                         |
| 3    | Camada de tenant: DDL `integration.connection`, `integration.route` (RLS, exclusão temporal), cofre, API e tela de administração (absorve TEAT D-055/D-065); drivers `getran-rest@1` e `renainf-ev01@11` (codec de largura fixa; transporte `http` via GETRAN e `message` para o SERPRO) vindos do TEAT e da ADR-0065, em conjunto com as frentes 2 e 4; contrato de envio e conclusão do `RenainfPort` e migração de `publishViaRenainf` para o outbox com estado de espera. | Rota por órgão troca SENATRAN ↔ GETRAN em e2e sem reinício; testes de RLS, de exclusão temporal e de SSRF (portados do TEAT).                       |
| 4    | `InboundEndpoint`: `RenachWebhookGuard` vira instância; toxicologia PEC e notificações SEFAZ entram como endpoints; política de `X-Request-Id` conforme Q-d.                                                                                                                                                                                                                                                                                                                  | Webhooks atuais verdes no endpoint genérico; nenhum guard de webhook dedicado.                                                                      |
| 5    | Remoção do carregador de compatibilidade e das variáveis antigas; nota de vigência parcial na ADR-0008; `integration.call_log` e rotas `shadow`.                                                                                                                                                                                                                                                                                                                              | Nenhuma variável `SENATRAN_*`/`DETRAN_<terceiro>_*` lida pelo código; runbook de operação atualizado.                                               |

## Decisões do Owner (2026-12-16)

> **Precisada em 2026-12-17.** A [ADR-0076](ADR-0076-tenant-is-an-accredited-entity.md) define
> que os credenciados (clínicas, CFCs, emplacadoras, depósitos) também são tenants. O DETRAN é o
> tenant-mestre da instalação e os órgãos de trânsito continuam escopos de agência, como abaixo.

- **Q-a — Quem edita conexões e rotas.** Cada instância do produto atende um DETRAN, isto é,
  um estado; o tenant é esse DETRAN e os órgãos de trânsito são os escopos de agência das
  rotas. O **administrador geral do DETRAN** da instância cria e edita conexões e rotas de
  ambiente `mock` e `homologation`. Criar, alterar ou ativar rota que aponte para conexão
  `production` é exclusivo do **administrador geral da plataforma**, e continua exigindo
  `homologationRef` (I4). As permissões são distintas
  (`integration:route:write` e `integration:route:write-production`, nomes finais na Fase 3),
  e a API recusa a segunda para qualquer outro papel.
- **Q-b — Cofre.** AWS Secrets Manager, nome `detran/<tenant|_deploy>/integrations/<conexão>`.
- **Q-c — Mapeamento declarativo (E6).** Adiado, com a condição da decisão 9.
- **Q-d — `X-Request-Id` em webhooks.** Mantida a política do PR #246 (UUIDv7 gerado só
  quando o cabeçalho falta, nas rotas de webhook e no stream do TEAT; SM-15 nas demais). A
  partir da Fase 4 a lista de rotas de webhook é derivada dos `InboundEndpoint` declarados.
  O padrão de `requestId` continua sendo um id novo a cada entrega; `derive-from-event-id`
  fica disponível por endpoint, ativado só por decisão registrada.
- **Q-e — Rotas `shadow`.** Só para leitura e só fora do perfil `production`, até haver
  avaliação de LGPD sobre duplicar consultas com dado pessoal a um segundo provedor.

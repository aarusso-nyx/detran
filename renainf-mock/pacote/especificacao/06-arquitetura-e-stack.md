# 06 — Arquitetura e stack

Prescritivo. A equipe pode escolher bibliotecas auxiliares; **não** pode trocar as três peças da
diretriz (PostgreSQL + Node.js + Next.js) nem a entrega em **um único contêiner**.

## 1. Stack

| Camada          | Prescrição                                                                                                   |
| --------------- | ------------------------------------------------------------------------------------------------------------ |
| Linguagem       | TypeScript em modo `strict`, em todo o código                                                                |
| Runtime         | Node.js LTS vigente (22 ou superior)                                                                         |
| Web / UI / HTTP | Next.js (App Router). **Route Handlers** servem todos os endpoints (doc. 03 e 07); as páginas são o painel    |
| Banco           | PostgreSQL 16 ou superior, **dentro do mesmo contêiner**                                                     |
| Acesso a dados  | SQL explícito com migrações versionadas (driver `pg`; construtor de consultas tipado é opcional; sem ORM que esconda SQL) |
| Testes          | Vitest (unidade e conformidade); os vetores de `conformidade/` rodam contra o serviço em pé                   |
| Empacotamento   | uma imagem OCI; `docker run` sem dependências externas                                                       |

Proibido: serviços externos (filas, caches, nuvem), chamada de rede para fora do contêiner (exceto
os _webhooks_ configurados), dependência de relógio real para regra de negócio, estado em memória
que não sobreviva a reinício.

## 2. Contêiner

Um contêiner, três processos sob um supervisor mínimo (`tini` + script, ou `s6-overlay`):

1. **postgres** — dados em `/dados/pg`;
2. **web** — `next start` na porta **8080**: endpoints + painel;
3. **operario** — processo Node que entrega mensagens assíncronas, faz reenvios e roda rotinas batch
   agendadas pelo relógio do mundo. Lê trabalho do banco (`SELECT … FOR UPDATE SKIP LOCKED`); não
   fala com o `web` por memória.

| Item                | Valor                                                                                                |
| ------------------- | ---------------------------------------------------------------------------------------------------- |
| Porta               | 8080 (HTTP). TLS é assunto de quem hospeda                                                           |
| Volume              | `/dados` (`/dados/pg`, `/dados/arquivos`, `/dados/anexos`)                                           |
| Variáveis           | `RENAINF_SEMENTE` (`minima`\|`completa`\|caminho), `RENAINF_ADMIN_TOKEN`, `RENAINF_PERFIL`, `TZ=America/Sao_Paulo` |
| Saúde               | `GET /saude` → 200 quando banco migrado e operário vivo                                              |
| Partida a frio      | banco vazio ⇒ migra, carrega anexos e semente, cria o mundo `padrao`; pronto em < 60 s               |
| Parada              | `SIGTERM` encerra web e operário, depois o postgres, sem perder dados                                |
| Usuário             | processos sem root                                                                                   |

## 3. Organização do código

```
/nucleo            TypeScript puro, sem E/S — testável isoladamente
  /codec           codifica/decodifica qualquer mensagem a partir de layouts-efetivos (genérico; nenhum layout escrito à mão)
  /dominio         tipos: infração, registros, predicados
  /pertinencia     doc. 04
  /exigibilidade   doc. 04 §6
  /rateio          p. 7 e ARQ-CO-CD
  /criticas        matriz de críticas: (transação, condição) → código de retorno + origem
  /transacoes      um módulo por transação: tr401.ts … tr959.ts
  /arquivos        um módulo por arquivo batch
/persistencia      SQL, migrações, repositórios
/transporte        HTTP normativo, espelho JSON, webhook/fila
/controle          doc. 07
/painel            páginas Next.js
/dados             cópia **somente leitura** de dados/ deste pacote (layouts-efetivos, codigos-retorno, …)
/conformidade      executor do catálogo
```

Regras de dependência: `nucleo` não importa nada de fora dele; `transporte`, `controle` e `painel`
não contêm regra de negócio; **layouts, códigos e tabelas são lidos de `dados/` em tempo de
construção ou de partida — nunca redigitados em código**.

### Contrato de um módulo de transação

```ts
export interface Transacao {
  codigo: string;                                  // "412"
  executar(ctx: Contexto, ev01: MensagemDecodificada): Promise<Resultado>;
  aoResponder?(ctx: Contexto, pendencia: Pendencia, retorno: MensagemDecodificada): Promise<void>;
}
type Resultado = {
  retorno: { layout: string; campos: Record<string, unknown> };   // RT01/RT02/…
  origemRegra?: string;                                            // "TR412-CONS-03" | "D-NEG-…"
  propagar?: Array<{ layout: string; destinoUf: string; campos: Record<string, unknown> }>;
};
```

`Contexto` dá: relógio do mundo, perfil, repositórios (dentro de **uma transação de banco**),
tabelas de referência e a UF/participante autenticado. Um módulo **não** faz HTTP nem lê o relógio
do sistema.

## 4. Modelo de dados (mínimo)

Esquema `renainf`; toda tabela de estado tem `mundo_id`.

| Tabela                 | Conteúdo                                                                                                    |
| ---------------------- | ----------------------------------------------------------------------------------------------------------- |
| `mundo`                | id, perfil (JSON), relógio (instante-base, deslocamento, modo), criado em                                   |
| `participante`         | UF/órgão, código-identificação-cliente, credencial, integrado, modo de entrega, URL de webhook, robô (doc. 07) |
| `orgao_autuador`, `infracao_tabela`, `municipio`, `tabela_generica` | referência (anexos + `dados/tabelas.json`)                     |
| `veiculo`, `veiculo_historico`, `condutor`, `sne_adesao`, `principal_condutor` | BIN/BINCO/SNE sintéticos (doc. 08)                  |
| `infracao`             | chave do auto, Código-RENAINF, dados do AIT, veículo e possuidor **como registrados**                       |
| `registro`             | **log de comandos por infração**: transação, tipo de ocorrência, Tipo-lançamento, dados, origem, processo, ativo, instante, referência à troca. Nunca atualizado; cancelamento é outro registro que aponta para o cancelado |
| `troca`                | toda mensagem recebida e enviada: bytes brutos, decodificado, layout, chave de idempotência, resultado      |
| `pendencia`            | fila de saída/_restart_: mensagem, UF destino, tentativas, próxima tentativa, data de aceite, última resposta |
| `sequencial`           | contador por (mundo, dia, código de transação) para as mensagens da base                                    |
| `repasse`, `repasse_infracao` | repasses financeiros (arquivos CO/CD/CE e 432)                                                       |
| `bloqueio_renach`      | 425/437                                                                                                     |
| `arquivo`              | arquivos batch recebidos e gerados: nome, tipo, UF, conteúdo, diagnóstico                                   |
| `pontuacao`            | o que já saiu em PA (pontuação e cancelamento)                                                              |
| `imagem`               | imagens recebidas por infração (até 3)                                                                      |
| `falha_injetada`, `autorizacao_especial`, `cenario_execucao` | controle (doc. 07)                                                    |

Invariantes:

- o estado de uma infração é **sempre derivável** de `registro`; nada de coluna "situação";
- cada EV01 é processado numa única transação de banco com bloqueio da infração
  (`SELECT … FOR UPDATE`); a propagação é gravada em `pendencia` **na mesma transação**
  (_outbox_) e entregue pelo operário;
- `troca` tem índice único em (mundo, ano, UF-origem-transação, dia juliano, sequencial, código) para a
  idempotência (`D-PROT-05`);
- `Código-RENAINF`: sequência por mundo, 11 dígitos, começando em `10000000001`.

## 5. Relógio

Uma única função `agora(mundo)`; nenhuma chamada a `Date.now()` fora dela. Dia juliano, datas de
registro, vencimentos, 15/30/120 dias, exigibilidade, calendário batch e intervalos de reenvio usam
esse relógio. Fuso `America/Sao_Paulo`.

## 6. Painel (Next.js)

Ferramenta de quem homologa, não produto: lista de mundos e relógio; trocas com bytes e campos
lado a lado; infração com linha do tempo de registros, predicados, exigibilidade e posição na
matriz; fila de pendências; arquivos; disparo de gatilhos e cenários; relatório de conformidade.
Em português. Sem autenticação além do `RENAINF_ADMIN_TOKEN`.

## 7. Qualidade exigida

- 100% dos layouts efetivos de largura fixa com teste de ida e volta gerado (codifica → decodifica → igual);
- cada linha da matriz de críticas com ao menos um teste positivo e um negativo;
- `nucleo` com cobertura de linhas ≥ 90%;
- nenhum teste depende de ordem, de rede externa ou de relógio real;
- _logs_ estruturados (JSON) com `X-Renainf-Id`; nunca registrar a credencial.

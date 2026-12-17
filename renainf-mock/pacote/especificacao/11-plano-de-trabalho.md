# 11 — Plano de trabalho

Divisão do trabalho para uma orquestra de agentes. Cada pacote (`WP-nn`) tem entrada, saída e
critério de pronto; pode ser entregue a um agente sem que ele precise do contexto dos demais, desde
que leia os documentos indicados.

## 1. Papéis

| Papel            | Faz                                                                                              | Não faz                                   |
| ---------------- | ------------------------------------------------------------------------------------------------ | ----------------------------------------- |
| **Orquestrador** | distribui pacotes, integra, mantém o relatório de divergências e o registro de decisões          | não escreve regra de negócio              |
| **Leitor**       | lê o capítulo do manual e produz a **ficha da transação** (§3)                                   | não escreve código                        |
| **Implementador**| escreve o módulo a partir da ficha                                                               | não lê os testes do verificador antes de entregar |
| **Verificador**  | escreve os casos a partir do **manual e da ficha**, sem ler o código; roda; relata               | não corrige o código                      |
| **Revisor**      | confere amostras contra o PDF (doc. 10 §9)                                                       | —                                         |

Leitor e verificador de uma transação **não** podem ser o mesmo agente que a implementa: é isso que
dá valor aos testes. Regra de isenção do doc. 01 vale para todos.

## 2. Ordem

```
WP-01 esqueleto ─┬─ WP-02 conferência da pertinência ─┐
                 ├─ WP-03 codec + tabelas ────────────┼─ WP-05 matriz de críticas ─┬─ WP-06 consultas
                 └─ WP-04 semente completa ───────────┘                            ├─ WP-07 ciclo de vida
                                                                                   ├─ WP-08 assíncrono + 410
                                                                                   ├─ WP-09 eventos da base
                                                                                   ├─ WP-10 financeiro + batch
                                                                                   └─ WP-11 controle + painel
                                                              WP-12 conformidade e relatório (contínuo; fecha no fim)
```

## 3. A ficha da transação (artefato do Leitor)

Um arquivo `fichas/TR-nnn.md` por transação, **antes** de qualquer código, com:

1. origem(ns) permitida(s) e papel de cada UF;
2. mensagens e layouts (ids de `dados/layouts-efetivos/`);
3. **tabela de críticas**: uma linha por código de retorno da transação — condição exata, campos
   envolvidos, item do manual que a sustenta (`TRnnn-CONS-nn`, observação, verbete do dicionário,
   explicação do código em `dados/codigos-retorno.json`), posição na ordem de `D-PROT-11`;
4. itens do manual **sem** código de retorno correspondente, e códigos **sem** item — cada um com
   proposta de tratamento;
5. efeitos de sucesso: o que é gravado, o que muda nos predicados, o que é propagado e a quem;
   e o **mapa de preenchimento**: para cada campo de cada retorno e de cada mensagem da base, de
   onde vem o valor (dado registrado, BIN/BINCO/SNE atual, cálculo, constante);
   todas as **notas de layout** e de tabela de códigos (`…-NLAY-…`, `…-NCOD-…`) e os itens do
   histórico de versões (CAP-09) que citam a transação;
6. o que a UF relacionada pode responder, e como a base valida a resposta a um EV01 que ela
   originou (415, 419, 423 — a 423 tem lista própria de códigos);
7. dúvidas → candidatas a decisão `D-…` ou a pergunta ao SERPRO.

A ficha é revisada pelo orquestrador contra o capítulo antes de liberar a implementação.

## 4. Pacotes

| WP        | Conteúdo                                                                                                                                                                                         | Lê                                  | Pronto quando                                                                                         |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------- | ----------------------------------------------------------------------------------------------------- |
| **WP-01** | Repositório, contêiner único (postgres + web + operário), migrações, `/saude`, mundos, relógio, autenticação de participante, registro de `troca`                                                | 03, 06, 07 §1–3                     | `docker run` sobe em < 60 s; `POST /transacao` devolve comunicação 03 para qualquer código            |
| **WP-02** | **Reconferência** de `dados/pertinencia.json` e das tabelas das p. 240–243 contra as figuras e o PDF, por dois agentes independentes; divergências corrigidas no pacote                          | 04; `fonte/figuras/pertinencia_*`   | duas leituras iguais, célula a célula; ata das diferenças                                             |
| **WP-03** | Codec genérico dirigido por `dados/layouts-efetivos/`; grupos repetidos; REDEFINES; layouts sequenciais; espelho JSON; `util/codificar`/`decodificar`; `dados/elemento-tabela.json`; validação de formato/obrigatoriedade/tabela por campo | 03 parte A; 05 D-PROT, D-LAY | os 129 vetores passam; ida e volta de 100% dos layouts                                                |
| **WP-04** | Carga das tabelas do manual, anexos e semente `minima`; gerador da semente `completa`; BIN, BINCO, SNE sintéticos; conversor dos anexos oficiais                                                 | 08                                  | toda situação do doc. 08 §4 existe na semente completa, com teste que o prova                         |
| **WP-05** | Fichas de todas as transações; **matriz de críticas** consolidada (`dados/matriz-de-criticas.json`): (transação, código) → condição, ordem, origem; código de cada célula `N` da matriz de pertinência | 04, 05, `transacoes/`           | nenhum código de retorno sem condição; nenhuma célula `N` sem código; emissões de `990` justificadas  |
| **WP-06** | Consultas: 401, 402, 403, 404, 405, 406, 407, 408, 409, 433, 435, 436, 437, 959                                                                                                                  | fichas                              | casos de código de retorno e de grupo repetido passam                                                 |
| **WP-07** | Ciclo de vida: 411, 412, 413, 414, 416 (todos os tipos e Tipo-lançamento 2), 418, 420, 421, 422, 434, 425; predicados; pertinência; exigibilidade                                                 | 04, fichas                          | 240 casos da matriz nos dois perfis; CT-EXI-*; casos por código                                       |
| **WP-08** | Operário: fila de saída, webhook e modo fila, robôs, reenvio, _restart_, data de aceite, 410                                                                                                     | 03 B.5, 07 §3                       | CT-ASS-01…16                                                                                          |
| **WP-09** | Eventos originados pela base: 415, 418 fluxo 2, 419, 423, SENATRAN judicial; gatilhos                                                                                                            | 07 §5                               | CT-ASS-17…22                                                                                          |
| **WP-10** | Financeiro e batch: 432, 408, rateio; rotinas `pa`, `cs`, `mc`, `repasse-validar`, `repasse-consolidar`, `bt`, `imagens`; canal de arquivos                                                       | 09                                  | CT-RAT-*, CT-REP-*, CT-PON-*, testes do doc. 09 §5                                                    |
| **WP-11** | API de controle completa (atores, falhas, inspeção, cenários) e painel                                                                                                                           | 07, 06 §6                           | os 11 cenários executam pelo painel e pela API                                                        |
| **WP-12** | Executor de conformidade, relatório, relatório de divergências, verificação independente                                                                                                         | 10                                  | critério de aceitação do doc. 01                                                                      |

WP-06 a WP-10 dividem-se por transação/arquivo; a unidade de distribuição é **uma ficha**.

## 5. Definição de pronto de um módulo de transação

1. ficha aprovada;
2. layouts **não** redigitados (vêm de `dados/`);
3. cada crítica com origem em `X-Renainf-Origem-Regra` e na matriz de críticas;
4. casos do verificador passando: todos os códigos da transação, as células da matriz que a
   envolvem, positivos e negativos de limite;
5. propagação e resposta da UF relacionada testadas com robô em cada comportamento;
6. nenhuma leitura de relógio do sistema; nenhuma escrita fora da transação de banco;
7. linha no relatório de divergências para cada ponto em que o módulo não segue o manual à letra.

## 6. Registros que o orquestrador mantém

| Arquivo                           | Conteúdo                                                                                            |
| --------------------------------- | --------------------------------------------------------------------------------------------------- |
| `registro/decisoes.md`            | decisões `D-…` novas ou alteradas, com data e motivo (o doc. 05 é a base)                           |
| `registro/divergencias.md`        | onde o simulador **não** faz o que o manual diz à letra, e por quê                                  |
| `registro/perguntas-serpro.md`    | perguntas abertas, prontas para envio (o doc. 12 é a base)                                          |
| `registro/correcoes-do-pacote.md` | erros encontrados **neste pacote** (transcrição, errata, pertinência) e a correção                  |

## 7. Riscos e como tratá-los

| Risco                                                                 | Tratamento                                                                                   |
| --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| transcrição errada de layout passa despercebida                       | verificação independente contra o PDF (doc. 10 §9); `fonte/paginas/pNNN.txt` ao lado         |
| pertinência transcrita à mão                                          | WP-02 antes de qualquer regra                                                                |
| equipe "completa" lacuna com conhecimento de fora do manual           | toda regra tem origem; revisor recusa regra sem origem                                       |
| mock leniente                                                         | casos negativos de limite obrigatórios; proibição de afrouxar por perfil regra de negócio    |
| implementador e verificador convergem no mesmo erro de leitura        | fichas feitas por um terceiro (Leitor); testes escritos sem ver o código                     |
| decisões do mock tomadas por realidade                                | cabeçalho de origem em toda recusa; relatório separa manual × decisão × convenção            |

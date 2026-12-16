---
id: WF-DASH-003
title: Frescor e confiança do dado — origem declarada, latência aceitável, regra de honestidade do painel
status: approved
apps: [dashboard, rait, pec, boat, teat, portal]
sources: [APP-DASHBOARD, WF-DASH-001, WF-DASH-002]
updated: 2026-08-31
---

## Regra de honestidade do painel (princípio central)

**Nunca exibir um número velho como se fosse atual.** Todo painel do DASHBOARD é, antes de
qualquer outra coisa, uma leitura de um sistema alheio — RAIT, PEC, BOAT, TEAT ou PORTAL — e essa
leitura pode estar desatualizada por atraso de integração, indisponibilidade momentânea da fonte,
ou lote ainda não processado. Um painel que mostra "12 processos em risco N2" sem indicar que esse
número é de 6 horas atrás **engana por omissão**, mesmo que o número em si tenha sido correto no
momento da leitura. Este workflow é a disciplina que impede isso.

## Estados — o "selo de frescor" de cada painel

```mermaid
stateDiagram-v2
    [*] --> FRESCO : leitura dentro da latência\naceitável declarada para o painel

    FRESCO --> ATRASADO : leitura mais antiga que a\nlatência aceitável, mas fonte\nainda respondendo

    ATRASADO --> FRESCO : nova leitura dentro da\nlatência aceitável

    ATRASADO --> INDISPONIVEL : fonte para de responder\n(timeout, erro, sem heartbeat)

    FRESCO --> INDISPONIVEL : idem, sem passar por ATRASADO

    INDISPONIVEL --> DESATUALIZADO_MARCADO : operador/sistema decide manter\no último número conhecido visível,\nmas com marcação explícita de\n"dado desatualizado desde <timestamp>"

    DESATUALIZADO_MARCADO --> FRESCO : fonte volta e nova leitura\nchega dentro da latência aceitável

    INDISPONIVEL --> [*] : painel oculta o número\n(alternativa a DESATUALIZADO_MARCADO,\nver "Duas estratégias" abaixo)
```

## Duas estratégias diante de `INDISPONIVEL` — e quando usar cada uma

Não existe uma resposta única para "o que mostrar quando a fonte cai" — depende do que o número
representa:

| Estratégia                                                   | Quando usar                                                                                                                                                                                                                          | Efeito                                                                                                                        |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| **Ocultar** (`INDISPONIVEL → [*]` na UI, painel unavailable) | indicadores tipo `legal-ceiling` (bloco A) — mostrar um número de risco de prescrição desatualizado é mais perigoso do que não mostrar nada, porque o operador pode achar que "está tudo sob controle" quando na verdade não se sabe | painel exibe estado explícito "sem leitura desde <timestamp> — fonte indisponível", nunca o último número como se fosse atual |
| **Marcar** (`DESATUALIZADO_MARCADO`)                         | indicadores tipo `dever periódico`, `SLA operacional`, `saúde técnica` (blocos B/C/D) — o último número conhecido ainda tem valor informativo, desde que rotulado                                                                    | painel exibe o último número com selo visual (ex. opacidade reduzida, ícone de relógio) + timestamp da última leitura válida  |

A escolha por indicador é parametrizável, mas o **default é ocultar para `legal-ceiling`** — a
regra de honestidade pesa mais que a disponibilidade aparente do painel nesse bloco.

## Latência aceitável — declarada por painel, não genérica

Cada painel do DASHBOARD declara, na sua própria definição (não neste workflow, que é o mecanismo
genérico), qual é a latência aceitável da sua fonte. Faixas por tipo de indicador, adotadas como
default (Decisão do Owner, `_meta/open-issues.md` DT-030, 2026-08-28 — ver `_intake/bpo-notes.md`
item 5); o valor exato por painel individual segue dependente de levantamento de custo de
integração real:

| Tipo de indicador           | Proposta de latência aceitável | Justificativa                                                                                               |
| --------------------------- | ------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| `legal-ceiling` (bloco A)   | minutos a poucas horas         | proximidade de um teto que extingue direito exige leitura quase em tempo real                               |
| `dever periódico` (bloco B) | até 1 dia                      | ciclos medidos em dias/meses toleram atraso de leitura menor que a granularidade do próprio ciclo           |
| `SLA operacional` (bloco C) | horas                          | equilíbrio entre custo de integração e utilidade da leitura                                                 |
| `saúde técnica` (bloco D)   | minutos                        | é, ela mesma, o sinal de que outras leituras podem estar comprometidas — precisa ser a mais fresca de todas |

## Transições e gatilhos

| Transição                                 | Gatilho                                                         | Ator                                       |
| ----------------------------------------- | --------------------------------------------------------------- | ------------------------------------------ |
| `[*] → FRESCO`                            | primeira leitura bem-sucedida dentro da latência aceitável      | sistema                                    |
| `FRESCO → ATRASADO`                       | leitura mais antiga que a latência aceitável, fonte ainda ativa | sistema                                    |
| `ATRASADO → FRESCO`                       | nova leitura dentro da latência                                 | sistema                                    |
| `FRESCO/ATRASADO → INDISPONIVEL`          | fonte para de responder                                         | sistema                                    |
| `INDISPONIVEL → DESATUALIZADO_MARCADO`    | decisão de exibir o último número com selo (blocos B/C/D)       | sistema, conforme parametrização do painel |
| `INDISPONIVEL → [oculto]`                 | decisão de ocultar (default para bloco A)                       | sistema                                    |
| `DESATUALIZADO_MARCADO/[oculto] → FRESCO` | fonte volta, nova leitura chega                                 | sistema                                    |

## Efeito sobre [WF-DASH-001] e [WF-DASH-002]

Um indicador em `INDISPONIVEL`/`DESATUALIZADO_MARCADO` **não pode gerar `DETECTADO`** em
[WF-DASH-001] a partir de uma leitura obsoleta — a ausência de dado fresco não é, por si só,
evidência de que o indicador está em risco, mas também não é evidência de que está seguro. A
indisponibilidade da própria fonte por tempo prolongado é, ela mesma, um indicador de saúde
técnica (IND-DASH-408) e deve gerar seu próprio alerta — "esta fonte está cega há N horas" é uma
informação acionável por si só, distinta de "o indicador que essa fonte alimenta está em risco".

## Atores por transição

| Ator                      | Papel                                                                                                                              |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Sistema (DASHBOARD)       | calcula o estado de frescor por painel, aplica a estratégia (ocultar/marcar) conforme o tipo                                       |
| Administração técnica     | responde ao alerta de fonte indisponível (IND-DASH-408), restabelece a leitura                                                     |
| Operador de monitoramento | vê o selo de frescor em cada painel que consulta; nunca reporta um número sem checar o selo                                        |
| Auditor                   | pode consultar o histórico de janelas de indisponibilidade de cada fonte, como parte da trilha de confiabilidade do próprio painel |

## Decisões de modelagem pendentes

- ~~Faixas de latência aceitável por tipo de indicador~~ — **RESOLVIDO (2026-08-28, DT-030):**
  adotadas como default (tabela acima). O valor exato por painel individual (ex. "IND-DASH-102 a
  cada 15 minutos ou a cada hora?") segue dependente de levantamento de custo de integração real —
  não fechado por esta decisão.
- Estratégia padrão (ocultar vs. marcar) para os indicadores dos blocos B/C/D quando a
  indisponibilidade se prolonga além de um limiar (ex. dado marcado desatualizado há mais de X
  dias passa a ser ocultado também) — **sem proposta concreta de BPO** (DT-030, 2026-08-28): o
  comportamento vigente (ocultar por padrão em `legal-ceiling`, marcar em B/C/D, sem timer
  adicional de auto-ocultação) segue sendo o default; ponto aberto para desenho futuro, não
  bloqueia o MVP.
- Mecanismo de heartbeat por fonte (como o DASHBOARD sabe que uma fonte "parou de responder" em
  vez de simplesmente "não ter novidade para publicar") — depende do contrato de dado de cada app,
  ver `_intake/bpo-notes.md` §Contratos de dado.

## Decisões

- **2026-08-28** — Owner (`_meta/open-issues.md` DT-030): adotadas como default as faixas de
  latência aceitável por tipo de indicador propostas pelo BPO; calibração fina por painel
  individual segue aberta.

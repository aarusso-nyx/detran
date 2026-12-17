---
id: RN-RAIT-141
title: Distribuição impessoal e auditável — ordem única de consumo das filas e sorteio registrado
status: draft
apps: [rait, dashboard]
sources:
  [
    REF-LEI-9784-1999,
    REF-LEI-13146-2015-acessibilidade,
    REF-CETRAN-PROCESSO-INTERNO,
    REF-CONTRAN-357,
    REF-LEI-10741-2003,
  ]
updated: 2026-12-17
---

**Regra.** A escolha de quem trabalha cada caso e de qual caso é trabalhado primeiro é feita pelo
**sistema, por critério publicado e registrado**, nunca pelo interesse do requerente ou pela
preferência do servidor. A ordem de consumo de toda fila do RAIT é: (1) prioridade legal de
tramitação (pessoa com deficiência; pessoa idosa); (2) ordem cronológica do marco de
tempestividade. O risco de prescrição não é critério da ordem, por enquanto (ver "Critério
suspenso"). A designação de relator é por
**sorteio/rodízio registrado em ata** por lote, com ordem inicial aleatória e exclusão de impedidos.
Desvio da ordem exige motivo tipado e fica no histórico do caso.

**Base legal.**

- [REF-LEI-9784-1999] art. 2º (princípios da impessoalidade, moralidade, motivação e eficiência) —
  subsidiário.
- [REF-LEI-13146-2015-acessibilidade] art. 9º, VII: _"tramitação processual e procedimentos
  judiciais e administrativos em que for parte ou interessada, em todos os atos e diligências"_ —
  atendimento prioritário à pessoa com deficiência.
- [REF-LEI-10741-2003] art. 71, §§3º e 5º: prioridade estendida aos processos e procedimentos na
  Administração Pública, mediante requerimento com prova da idade; **prioridade especial para
  maiores de 80 anos** — capturado em 2026-09-13; a ordem única usa dois pesos (60+ e 80+).
- [REF-CETRAN-PROCESSO-INTERNO] CETRAN-ES art. 25 (distribuição registrada, por sorteio) — benchmark
  adotado como desenho de fato (steering A.3, A.4).
- [REF-CONTRAN-357] item 8.3 (publicidade das decisões) — a ata de distribuição é parte da
  publicidade do processo.

**Verificação.** Toda fila expõe a ordem e o critério em vigor; o "puxar próximo" entrega sempre o
primeiro elegível; o lote de sorteio guarda semente, ordem e resultado e é assinado (PAdES+TSA) pelo
presidente; o caso registra `priority_basis` quando a prioridade legal se aplica; reatribuições e
saltos de ordem exigem motivo em {`impedimento`, `afastamento`, `rebalanceamento`,
`risco_prescricao`} ([UC-RAIT-011]).

**Controvérsia/risco.** Nenhuma norma de trânsito impõe sorteio; a impessoalidade decorre de
princípio geral. A prioridade da pessoa idosa é regra de lei federal geral cuja aplicação ao
processo administrativo estadual é a leitura corrente, mas o texto não está no corpus.

**Critério suspenso (DT-138, 2026-12-17).** Até esta data, a bandeira de risco de prescrição era o
primeiro critério da ordem. O Owner o retirou da regra, por enquanto; só ele o reativa. A suspensão
atinge apenas a ordem de consumo: bandeiras, alertas, incidentes, a entrada obrigatória na pauta da
sessão e o motivo `risco_prescricao` de salto de ordem continuam valendo.

**Política vigente do Owner (ADR-0024/OD-016, 2026-09-16; DT-138).** Para o ordenamento,
PCD e a faixa 80+ têm o mesmo nível, seguido
da faixa 60+ e da ausência de prioridade comprovada. O desempate usa
protocolled_at e id, ambos ascendentes. Preservam-se todas as bases comprovadas;
aplica-se o maior nível. Esta política complementa a redação histórica acima:
a fonte de idade foi capturada e a igualdade PCD = 80+ teve validação jurídica
atestada pelo Owner; este registro não afirma consulta independente de parecer.

A secretaria confirma no próprio protocolo: idade pela data de nascimento
comprovada em documento/CNH e PCD por documento anexado e validado. Idade usa o
ato de qualificação inclusive no postal; postagem ECT conserva sua função
cronológica e de tempestividade. Ausência de comprovação produz none, sem prova
negativa específica. NULL é não apurado, não equivale a none e fica fora do
consumo automático; legado não pode ser convertido por inferência.

A política atual torna a qualificação definitiva: prova nova ou invalidação
posterior não altera o ordenamento. Preserva-se o mecanismo auditável de revisão
excepcional pelo coordenador para política futura autorizada por portaria,
versionada e revisada; ele permanece bloqueado hoje. Não se cria confirmação
ordinária pelo analista nem poder de qualificar casos para agency-admin.
O status desta regra permanece draft; a transcrição não promove fonte legal.

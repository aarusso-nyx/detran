---
id: QUESTIONARIO-LEGAL-AMPLIADO
title: Questionário jurídico ampliado — TEAT, PEC, PORTAL, DASHBOARD e blocos LGPD de BOAT/RAIT
status: draft
apps: [teat, pec, portal, dashboard, boat, rait]
sources: []
updated: 2026-08-28
---

> **Proveniência.** Importado em 2026-12-15 do branch não mergeado `codex/kb-owner-decisions-2026-08-28` de `repo://detran-refs@7efec0667fbcb6253624636ed81f9c654b119e68` (`_meta/questionario-legal-ampliado-2026-08-28.md`), antes do arquivamento daquele repositório. Rascunho preservado como registro; os ofícios de `owner-ballots/letters/` (2026-09-13) são o encaminhamento vigente.

Compilado em 2026-08-28, a partir de `_meta/open-issues.md` Seção C (Validação jurídica humana) —
os itens **DT-040 a DT-053** que ainda não têm questionário formal endereçado a um advogado
humano. Segue o mesmo formato de `_meta/questionario.md` (2026-08-24): cada pergunta cita a fonte
exata (regra, artigo, resolução), o que está em jogo, e um espaço de resposta.

**Não duplica.** DT-043 (15 itens do RAIT já respondidos em steering sem parecer formal), DT-044
(art.289-A — efeito do julgamento tardio) e DT-045 (_reformatio in pejus_) **já têm questionário
formal** em `_meta/questionario.md` §2, perguntas **L1-L15** (DT-043 = todo o bloco L1-L15;
DT-044 = L3; DT-045 = L10). Não repetidas aqui — usar aquele documento para esses três itens.

**Como usar.** Seis blocos, um por domínio/pendência. Cada pergunta é autocontida (cita a base
legal necessária para responder, sem exigir que o leitor abra o corpus). Onde o corpus já adotou
uma "leitura de trabalho" ou "posição prudencial", ela está registrada — a pergunta ao advogado é
sempre "confirma, ou diverge e por quê".

---

## 1. TEAT — 15 itens (DT-040, DT-046)

Fonte: `inf/teat/_intake/legal-assessment.md` §5 "Lista priorizada", ranqueada por risco × custo de
erro pelo próprio documento. Itens 1-5 bloqueiam decisão de arquitetura.

**T1. [BLOQUEIA]** O "somente" da Seção 8.3 do MBFT (Res. CONTRAN 985/2022) — que dispõe que _"O
agente da autoridade de trânsito somente aplicará a medida administrativa de recolhimento de
documento de habilitação quando ele flagrar o cometimento das infrações previstas nos art. 162,
II"_ — revoga, na prática, as hipóteses de recolhimento do documento de habilitação no ato
previstas nos **arts. 165 e 165-A do CTB** e no **art. 10 da Res. CONTRAN 432/2013** (_"O
documento de habilitação será recolhido pelo agente, mediante recibo"_, procedimento de
alcoolemia)? Leitura de trabalho adotada, não validada: o "somente" do MBFT alcança apenas a
medida do art. 269, III como decorrência de penalidade já imposta, sem revogar as hipóteses legais
de recolhimento no ato. Define se o agente aplica ou não a medida em toda autuação de alcoolemia —
a mais frequente das medidas de campo. Regras: [RN-TEAT-129], [RN-TEAT-137].

> Resposta:

**T2. [BLOQUEIA]** Confirma-se que o AIT de recusa ao teste de alcoolemia deve ser lavrado por
**art. 165-A**, e não por art. 165, apesar de o **art. 6º, parágrafo único, da Res. CONTRAN
432/2013** mandar aplicar à recusa _"as penalidades e medidas administrativas previstas no art.
165"_ — remissão anterior à Lei 13.281/2016 (que criou o art. 165-A) e ao art. 277 §3º (que
determina expressamente a aplicação do 165-A à recusa), sem harmonização por nenhuma resolução
CONTRAN posterior? É "o erro de enquadramento mais provável do procedimento de alcoolemia" —
replicado em todo o volume de autuações. Regras: [RN-TEAT-134], [RN-TEAT-005].

> Resposta:

**T3. [BLOQUEIA] (companheiro de DT-046)** Nenhuma fonte revisada (CTB, Res. CONTRAN 918/2022,
Portaria SENATRAN 997/2022, MBFT, Res. 1.025/2026) disciplina o **saneamento/correção formal do
AIT após a lavratura** — ao contrário, a Portaria 997 art.3º, V manda "impedir" alteração após o
término da lavratura — nem o **cancelamento de AIT finalizado** antes do julgamento da defesa (a
única hipótese federal de "cancelamento" é o acolhimento da defesa, Res. 918/2022 art.9º §1º, fase
e ator distintos). Qual é o fundamento legal do cancelamento pós-finalização hoje praticado pelo
DETRAN-AM via submissão à Diretoria de Fiscalização — prática documentada apenas em notícia
institucional — e qual lista de campos pode ser corrigida sem que o auto deva, ao invés, ser
arquivado por insubsistência (CTB art.281 §1º, I)? Formalizar por portaria estadual é o caminho
recomendado — confirma-se? Regras: [RN-TEAT-119], [RN-TEAT-121], [RN-TEAT-006].

> Resposta:

**T4. [BLOQUEIA]** A Portaria SENATRAN 997/2022 (Anexo II, h) manda **não processar** registros do
mesmo agente em aparelhos diferentes _"dentro de um mesmo intervalo de tempo"_ e apurar o fato,
sem definir esse intervalo. Que janela temporal a autoridade de trânsito deve fixar, e qual o
tratamento do agente que trocou legitimamente de aparelho por defeito? Qualquer janela adotada é
parâmetro com consequência jurídica direta — curta demais deixa passar a fraude visada; longa
demais anula atos legítimos. Regra: [RN-TEAT-111].

> Resposta:

**T5. [BLOQUEIA]** O Anexo V, e) da Portaria SENATRAN 997/2022 dispõe que _"Os dados dos AIT
somente poderão ser enviados e armazenados no banco de dados do órgão autuador"_. Essa vedação
alcança apenas o destino/titularidade do dado, ou também a infraestrutura contratada pelo próprio
órgão (nuvem, backup, réplica)? Decisão de arquitetura e de contrato de hospedagem, difícil de
reverter depois. Regra: [RN-TEAT-112].

> Resposta:

**T6.** A Portaria Normativa 003/2026-DP/DETRAN/AM institui gravação obrigatória, contínua e
automática de todo o período de serviço operacional do agente (art.5º), incluindo pré-evento
(art.3º, IV) e acionamento por geolocalização (art.7º, I, b), abrangendo _"toda interação entre
agente de trânsito e condutor ou usuário da via"_ (art.4º, VIII) — mas **não menciona a LGPD uma
única vez**, não estabelece base legal, controlador/operador, encarregado, prazo de retenção,
política de eliminação nem canal de exercício de direitos do titular. Qual a base legal de
tratamento e o prazo de retenção defensável, e como se resolve a tensão entre o rol de acesso do
art.13 (Magistrados, MP, Defensoria, autoridades em investigação formal — sem incluir o autuado) e
o contraditório do interessado no processo administrativo? Ausência de prazo de retenção é a
lacuna operacionalmente mais imediata. Regras: [RN-TEAT-141], [RN-TEAT-142].

> Resposta:

**T7.** A Res. CONTRAN 1.025/2026 (30/06/2026, sem fonte secundária de conferência) fixa no art.25
o prazo de **60 dias do recolhimento** para retirada do veículo sob pena de leilão, distinto dos
**30 dias dos arts.26/27** (edital/preparação do leilão), e cria no art.17 a guarda monitorada
condicionada a solução tecnológica homologada pelo órgão máximo (§4º), ainda não publicada. Pode-se
tratar essa resolução recém-publicada como base normativa definitiva de produto? Prazo errado no
termo entregue em campo é vício de notificação com efeito sobre a alienação. Regras: [RN-TEAT-126],
[RN-TEAT-127].

> Resposta:

**T8.** A Parte Geral do MBFT (Res. CONTRAN 985/2022, Seções 1-11) contém construções vinculantes
("deverá", "é vedado", "somente") sem contrapartida verbatim no CTB — remoção por "boa ordem
administrativa", definição de "início da operação de remoção", classificação de infrações
concorrentes/concomitantes, condição de veículo "devidamente licenciado" para liberação (ausente
do CTB art.270 §2º). Qual o grau de vinculação jurídica dessas construções quando invocadas
isoladamente, sem base legal correspondente, para sustentar um AIT ou medida em defesa?

> Resposta:

**T9.** O Anexo VII, a) da Portaria SENATRAN 997/2022 exige nova homologação a cada alteração de
código que gere "alteração de funcionalidade" (até 60 dias para a SENATRAN se manifestar), e o
Anexo VII, b) determina cancelamento automático da certificação por auditoria comprovando alteração
não homologada. Onde está a fronteira entre correção de defeito, ajuste de UI e mudança funcional?
O Anexo VII, c) (cancelamento por descumprimento "das empresas") alcança literalmente o órgão que
desenvolve o próprio software — caso PRODAM/DETRAN-AM? Regra: [RN-TEAT-117].

> Resposta:

**T10.** O instrumento formal do convênio DETRAN-AM/BPTRAN — número, data, vigência, cláusulas —
precisa ser obtido, já que a competência do policial militar para lavrar deriva dele (MBFT Seção
4, III; CTB art.23, III) e sua expiração retiraria a competência sobre autos posteriores? Regras:
[RN-TEAT-143], [RN-TEAT-104].

> Resposta:

**T11.** A Res. CONTRAN 918/2022 art.3º §2º dispensa a assinatura do agente na impressão, enquanto
a Portaria SENATRAN 997/2022 art.4º, parágrafo único, a exige exatamente na impressão feita no
ato. Confirma-se a leitura harmônica de que a Resolução alcança a impressão diferida da retaguarda
e a Portaria, como norma específica e posterior, alcança a via entregue em campo? Regra:
[RN-TEAT-105].

> Resposta:

**T12.** O art.3º §3º da Res. CONTRAN 918/2022 impõe referendo apenas ao inciso III, enquanto o
inciso II admite talão eletrônico acoplado a equipamento de detecção — hipótese híbrida não
endereçada. Confirma-se que não incide referendo nesse caso? Regra: [RN-TEAT-106].

> Resposta:

**T13.** O art.276 do CTB pune dirigir sob influência de álcool em "qualquer concentração", mas o
art.6º, II da Res. CONTRAN 432/2013 cria na prática um piso de autuação de 0,05 mg/L via margem de
tolerância do etilômetro — mantendo "qualquer concentração" apenas para o exame de sangue. A
delegação do art.276, parágrafo único, sustenta essa assimetria, ou é restrição indevida por norma
infralegal? Regra: [RN-TEAT-133].

> Resposta:

**T14.** A exigência de sinalização R-19 (medidores fixos) alcança por analogia os medidores
portáteis/móveis/estáticos, para os quais a Resolução não impõe sinalização prévia equivalente?
Leitura textual aponta para não aplicar, mas não deve ser resolvida por inferência. Regra:
[RN-TEAT-140].

> Resposta:

**T15.** O PDF do Anexo do MBFT capturado (`mbvt20222.pdf`) sugere publicação de 2022, mas a Res.
CONTRAN 1.003/2023 alterou o Anexo (vigência desde 02/01/2024), sem confirmação de que o arquivo
capturado reflita essa alteração — risco alto para as fichas por infração (classificação,
obrigatoriedade do campo Observações). É necessário reconferir a versão vigente antes de importar
como dado versionado do `NormativeCatalog`? Regras: [RN-TEAT-103], [RN-TEAT-108], [RN-TEAT-109].

> Resposta:

---

## 2. PEC — 10 itens (DT-041)

Fonte: `ch/pec/_intake/legal-assessment.md` §4 "Lista priorizada — o que um advogado humano
precisa validar", ranqueada #1-#10.

**PEC1 (Prioridade 1).** CFM 1.636/2002 art.3º exige que a distribuição de exames seja
_"equitativa obrigatória, aleatória e impessoal"_ e _"nunca por escolha do periciado"_; o modelo
de agendamento do PEC pressupõe o oposto. A resolução não foi revogada (Res. 927/2022 art.31 só
revogou resoluções CONTRAN) nem contrariada (arts.16-24 da 927/2022 são silentes sobre
distribuição de demanda). Das quatro posições de conformidade documentadas — **P1** distribuição
plena pelo sistema; **P2** candidato escolhe região/data, sistema sorteia clínica/perito; **P3**
status quo com risco documentado; **P4** tese de superação tácita — qual deve ser adotada, dada a
exposição **pessoal** do diretor médico do DETRAN e dos diretores das clínicas (CFM 1.636/2002
art.5º)? _(Nota: o Owner já decidiu adotar P2 por decisão de produto em 2026-08-28 — DT-021 — sem
parecer formal; esta pergunta busca a validação.)_ Ties: [RN-PEC-113]; bloqueia [WF-PEC-003],
[UC-PEC-001].

> Resposta:

**PEC2 (Prioridade 2).** Com três taxonomias de resultado não idênticas em circulação — federal
médica (apto / apto com restrições / inapto temporário / inapto, Res.927/2022 art.8º), federal
psicológica (apto / inapto temporário / inapto, art.9º, **sem** "apto com restrições"), e estadual
(APTO, APTO COM RESTRIÇÕES, **PENDENTE**, INAPTO, INAPTO TEMPORARIAMENTE, Portaria DETRAN-AM
005/2021 art.34 §9º) — mais o enum interno `CONDICIONADO`, ausente de todas — qual vocabulário o
RENACH efetivamente aceita, como reconciliar a adição estadual de "apto com restrições" à trilha
psicológica e a criação de "PENDENTE", e como mapear os quatro prazos **"30, 60, 90 e 365 dias"**
às cinco etiquetas estaduais (o próprio texto normativo não estabelece a correspondência)? _(Nota:
Owner confirmou em 2026-08-28 — DT-022 — que `CONDICIONADO` ≡ "apto com restrições" como política
de produto; as demais questões seguem abertas.)_ Ties: [RN-PEC-105]; bloqueia [RN-PEC-006], schema,
UI do laudo.

> Resposta:

**PEC3 (Prioridade 3).** Lei 13.787/2018 art.6º fixa piso de retenção de **20 anos a partir do
último registro**, expressamente aplicável a documentos "nascidos eletrônicos" (§5º) — quem é o
responsável pela guarda (a clínica credenciada, que só deve 5 anos pós-descredenciamento; o
DETRAN-AM, que não é prestador de saúde; ou a plataforma, que não é sujeito de direito), e a
premissa de que **"o laudo pericial é 'prontuário de paciente'"** se sustenta juridicamente? _(Nota:
Owner decidiu em 2026-08-28 — DT-023 — que a plataforma técnica é responsável, como decisão de
produto; a premissa normativa segue não validada.)_ Ties: [RN-PEC-141]; bloqueia o modelo de
armazenamento.

> Resposta:

**PEC4 (Prioridade 4).** Como classificar o laudo sob **Lei 14.063/2020 (art.13 × art.14)**? Não
muda a prática atual (o PEC já usa o patamar mais alto de assinatura), mas muda a **natureza** da
obrigação e, portanto, a análise de risco de qualquer proposta futura de afrouxamento.

> Resposta:

**PEC5 (Prioridade 5).** Portaria DETRAN-AM 005/2021 é emenda a Portaria 001/2019 (não localizada
isoladamente), enquanto a listagem oficial mostra uma **Portaria Normativa 008/2021-DP-DETRAN-AM**
(16/11/2021) cujo título — _"regras para credenciamento de Clínica(s) Médica(s) e Psicológica(s) de
Trânsito e do(s) CFCs"_ — sugere consolidação plena do regime. A 005/2021 segue em vigor, ou foi
superseded pela 008/2021 (e pela 009/2021, que a emenda)? _(Nota: DT-062 já apurou que a 008/2021 é
Portaria distinta — credenciamento clínicas/CFC para CNH Social — que não substitui a 005/2021,
regimes paralelos por leitura de texto; confirma-se essa leitura?)_ Ties: [RN-PEC-116],
[RN-PEC-115], [RN-PEC-107], [RN-PEC-105]; bloqueia a janela 08h-13h, retenção local, vocabulário
local.

> Resposta:

**PEC6 (Prioridade 6).** A norma (Res.927/2022 arts.12-15) descreve **três instâncias** de revisão
— perito, Junta Médica/Psicológica (3 profissionais), e **Junta Especial de Saúde** (≥3, com 2
especialistas) designada pelo CETRAN/CONTRANDIFE — mas o sistema modela a escalada ao CETRAN apenas
como flag booleana de reatribuição de assinatura, sem a terceira instância; e o workflow atribui a
legitimidade para requerer a Junta a _"Auditor/Gestor/Gestor DETRAN"_, quando o art.12 diz o
contrário: _"o candidato poderá requerer"_. É necessário novo estado/entidade para a Junta Especial
de Saúde, e o candidato permanece bloqueado para dirigir durante toda a revisão? _(Nota: Owner
decidiu em 2026-08-28 — DT-025 — manter o mecanismo simplificado, não modelar a Junta Especial de
Saúde como órgão distinto, como decisão de produto que aceita o risco de conformidade descrito
aqui.)_ Ties: [RN-PEC-110], [RN-PEC-111], [RN-PEC-112]; bloqueia [WF-PEC-002], [UC-PEC-004],
[UC-PEC-005], RBAC.

> Resposta:

**PEC7 (Prioridade 7).** A norma captada é silente sobre **como as juntas deliberam** (maioria?
unanimidade? voto divergente?) e sobre **impedimento e suspeição** — nada impede que o revisor seja
o próprio perito revisado. Sem regra sobre isso, a decisão de 2ª instância é juridicamente
atacável, e que desenho de RBAC/processo fecha a lacuna? Ties: [RN-PEC-110], [RN-PEC-111];
bloqueia [WF-PEC-002], RBAC.

> Resposta:

**PEC8 (Prioridade 8).** Com o PEC tratando dado sensível simultâneo (saúde + biometria) no núcleo
do domínio, sob base **art.11, II, "a"** (obrigação legal — CTB art.147, I e §1º) — confirma-se
essa base e afasta-se afirmativamente a alínea "f" (tutela da saúde), já que "há profissionais de
saúde, mas a finalidade é pericial, não assistencial"? Confirma-se também que consentimento é
inadequado (exame é condição legal para dirigir, sem alternativa, e a revogação não poderia ser
atendida)? Requer ainda resolver o split controlador/operador entre DETRAN-AM, clínica credenciada
privada e plataforma. Ties: [RN-PEC-150], [RN-PEC-151], [RN-PEC-154]; bloqueia RIPD, contratos,
publicidade da dispensa de consentimento.

> Resposta:

**PEC9 (Prioridade 9).** CTB art.148-A §6º determina: _"O resultado do exame somente será
divulgado para o interessado e não poderá ser utilizado para fins estranhos"_ — _lex specialis_
mais restritiva que a LGPD geral: o PEC precisa apenas do **fato** (resultado negativo válido) e da
**data de coleta**, não do laudo completo ou substâncias. Para a integração RENACH, deveriam
trafegar apenas resultado, qualificação (Anexo XV, prazo, validade), identificação do examinador e
metadados de integridade — **não** prontuário, anamnese, protocolos de teste ou conteúdo
toxicológico (LGPD art.6º, I e III; CFP 01/2019 §20). O payload real das integrações
(RENACH/toxicológico) corresponde a esse escopo, ou o mero recebimento de um laudo completo já
configura tratamento vedado? Ties: [RN-PEC-008], [RN-PEC-152], [RN-PEC-153]; bloqueia a integração.

> Resposta:

**PEC10 (Prioridade 10).** CTB art.148-A §2º impõe exame periódico "a cada 2 anos e 6 meses" a
condutores C/D/E <70 anos, com alerta emitido **pela SENATRAN diretamente ao condutor**, resultado
inserido pelo laboratório no RENACH, e suspensão de 3 meses por resultado positivo sendo penalidade
de trânsito do domínio `inf`. O PEC participa desse fluxo, ou é 100% externo? _(Nota: Owner decidiu
em 2026-08-28 — DT-024 — que está dentro do escopo do PEC, ramo receptor do evento; o desenho do
fluxo em si ainda não foi escrito.)_ Ties: [RN-PEC-121]; bloqueia definição de escopo de produto.

> Resposta:

---

## 3. PORTAL — 19 itens (DT-042, DT-050, DT-051)

Fonte: `transversal/portal/_intake/legal-assessment.md` §4 "Lista priorizada" (18 itens) + item
adicional para DT-051.

**PT1.** O Estado do Amazonas aderiu formalmente à Lei 14.129/2021, nos termos do art.2º, III, que
só estende a lei aos Estados _"desde que adotem os comandos desta Lei por meio de atos normativos
próprios"_ (§2º)? Nenhum decreto/lei estadual de adesão foi localizado. Decide o **fundamento** (não
o conteúdo) de 12 das 28 regras RN-PORTAL ([RN-PORTAL-104,105,106,107,108,110,111,112,113,117,
122,124]) — verificação barata (DOE/PGE), resposta binária, efeito imediato de promoção das regras.

> Resposta:

**PT2 (DT-050).** O DETRAN-AM pode/deve editar portaria fixando níveis de assinatura eletrônica por
serviço, dado que o Decreto 10.543/2020 delimita seu âmbito à _"administração pública federal
direta, autárquica e fundacional"_ (art.1º e art.2º, I) e o DETRAN-AM é autarquia **estadual**?
Sem ato próprio, cada exigência de assinatura avançada é atacável sob o **art.5º, IV da Lei
13.460/2017** — _"vedada a imposição de exigências, obrigações, restrições e sanções não previstas
na legislação"_. Mitigação apontada como barata: portaria do DETRAN-AM adotando a matriz de
[RN-PORTAL-101], publicada na Carta de Serviços. Regras: [RN-PORTAL-101], [102], [105].

> Resposta:

**PT3.** Uma multa com exigibilidade suspensa por recurso tempestivo é "débito" para efeito do
art.4º da Res.809/2020 (que condiciona a expedição do CRLV-e à quitação)? O art.286 do CTB garante
recorrer _"sem recolher"_, com efeito suspensivo automático (art.285, _caput_). _(Nota: Owner
confirmou em 2026-08-28 — DT-027 — a leitura sistemática de que não bloqueia, como decisão de
produto; se o parecer divergir, quem recorre não licencia.)_ Regra: [RN-PORTAL-116].

> Resposta:

**PT4.** Como colher validamente a renúncia a defesa/recurso na faixa de desconto de 40% aplicada
fora do SNE (CTB art.284 §6º)? Fora do SNE não existe o campo normativo em que o infrator declara a
opção de não recorrer (Res.918 art.21; Res.931 art.9º §1º, I) — a fragilidade probatória mais séria
do módulo de pagamento, tratando-se de **renúncia a direito de defesa**. _(Nota: Owner decidiu em
2026-08-28 — DT-026 — um termo digital assinado no próprio PORTAL como instrumento; nível de
assinatura exigido segue em aberto.)_ Regra: [RN-PORTAL-128].

> Resposta:

**PT5.** O DETRAN-AM tem autorização do órgão máximo executivo de trânsito da União para arrecadar
por cartão e parcelar (Res.918/2022 art.27 §§1º-2º), e as processadoras estão credenciadas por
aquele mesmo órgão (§§4º e 15)? Nenhum dos dois atos foi localizado — pré-condição de existência da
funcionalidade. Risco adicional: suspensão por falta de prestação de contas mensal (§7º). _(Nota:
Owner decidiu em 2026-08-28 — DT-031 — prosseguir com o desenvolvimento assumindo autorização,
confirmação institucional em paralelo — DT-072.)_ Regra: [RN-PORTAL-126].

> Resposta:

**PT6.** Qual prazo o DETRAN-AM pratica para requerimentos de titular de dados sob a LGPD? O
art.23 §3º remete a três regimes (Habeas Data, Lei 9.784/1999, LAI) sem eleger nenhum. Leitura de
trabalho: 20+10 dias (LAI), por analogia com a Lei 14.129/2021 art.30 §2º — definição formal cabe
ao órgão. Regra: [RN-PORTAL-120].

> Resposta:

**PT7.** A indicação de condutor infrator exige assinatura avançada por subsunção à alínea "f" do
art.4º, II do Decreto 10.543/2020 (_"declaração prestada em virtude de lei que constitui
reconhecimento de fato e assunção de obrigação"_)? Rol exemplificativo, não nomeação literal.
Regra: [RN-PORTAL-101].

> Resposta:

**PT8.** É juridicamente suficiente declarar formalmente WCAG 2.1 AA + eMAG como critério de
conformidade em acessibilidade? Obrigação de resultado (LBI art.63), sem padrão técnico definido
em lei; eMAG só obrigatório no SISP federal, fora do qual está o DETRAN-AM. Único requisito
literal: símbolo de acessibilidade na entrada, exigido duas vezes. _(Nota: Owner confirmou em
2026-08-28 — DT-028 — a declaração formal como decisão de produto.)_ Regra: [RN-PORTAL-113].

> Resposta:

**PT9.** A correção da Carta de Serviços do DETRAN-AM, para incluir prazo máximo de prestação por
serviço (art.7º §2º, IV da Lei 13.460/2017), deve ser autorizada? Auditoria encontrou catálogo sem
prazo máximo por serviço — bloqueia dois deveres em cascata: aderência ao prazo publicado
([RN-PORTAL-108]) e a dimensão III da avaliação obrigatória ([RN-PORTAL-110]). Regras:
[RN-PORTAL-108], [110].

> Resposta:

**PT10.** A Lei 15.428/2026 (paridade CNH física/digital, CTB art.159) impacta outros artefatos que
citam a CNH? O §5º ("somente em original") permanece — leitura de trabalho: a versão digital
oficial no app oficial é o "original", o que o §5º exclui é a cópia. Regras: [RN-PORTAL-115], [117].

> Resposta:

**PT11.** O PORTAL estadual pode superficiar CNH-e/CRLV-e no próprio site, ou deve encaminhar ao
aplicativo federal? Sem resolução autônoma dedicada ao app federal; Res.809/2020 art.6º §1º fala em
_"aplicativos oficiais do Governo Federal"_. Regras: [RN-PORTAL-115], [117].

> Resposta:

**PT12.** O PIX pode ser anunciado como meio oficial de pagamento de multa? Art.24 §2º da
Res.918/2022 manda pagar "na rede bancária arrecadadora"; §3º cita o SPB mas ligado sintaticamente
ao parcelamento por cartão; art.27 nomeia só cartões. Gap de nomeação, não necessariamente de
cobertura. Regra: [RN-PORTAL-125].

> Resposta:

**PT13.** Qual o índice fiscal do Amazonas aplicável à restituição do CTB art.286 §2º (UFIR
extinta, "ou índice legal de correção dos débitos fiscais")? _(Nota: Owner confirmou em 2026-08-28
— DT-013, propagado ao PORTAL — IPCA-E, como decisão de produto sem parecer fazendário formal.)_
Regra: [RN-PORTAL-127] (herdado de [RN-RAIT-129]).

> Resposta:

**PT14.** O comprovante emitido pelo Protocolo Virtual do Estado atende ao art.6º §2º da Res.900 —
identificação e assinatura do recebedor, identificação do órgão, data do recebimento? Sem essa
conformidade, a prova de tempestividade fica frágil para todo protocolo por esse canal. Impacto
direto sobre [RN-RAIT-106]. Regra: [RN-PORTAL-124].

> Resposta:

**PT15.** Onde termina "meu dado" e começa "dado de terceiro" em processos com coautoria (sinistro,
indicação de condutor, responsabilidade solidária)? Leitura de trabalho: suprimir dado
identificador de terceiro, mantendo visível o fato processual que o envolve. Regra:
[RN-PORTAL-118]; conexo a [RN-BOAT-126].

> Resposta:

**PT16.** A contagem dos 30 dias do prazo de ouvidoria (Lei 13.460/2017) é em dias corridos ou
úteis? A lei não qualifica; leitura subsidiária adotada: art.66 da Lei 9.784/1999. Risco correlato:
manifestar-se na ouvidoria não interrompe/suspende prazo processual — três relógios independentes
(ouvidoria, defesa/recurso, requerimento de titular) convivem sem se comunicar. Regras:
[RN-PORTAL-109], [120].

> Resposta:

**PT17.** Como aplicar o "ranking das entidades com maior incidência de reclamação" (art.23 §2º da
Lei 13.460/2017) a um único DETRAN estadual isolado? Leitura de trabalho: publicar ranking por
serviço/unidade de atendimento dentro do órgão. Regra: [RN-PORTAL-110].

> Resposta:

**PT18.** Como cumprir o direito a cobrança em formato acessível (LBI art.62) quando a Res.918/2022
art.24 impõe o documento próprio de arrecadação, cujo leiaute o DETRAN-AM não define? Leitura de
trabalho: versão acessível acompanha o documento padronizado sem substituí-lo para fins de
arrecadação. Regra: [RN-PORTAL-114].

> Resposta:

**PT19 (DT-051).** O nível de assinatura eletrônica exigível para manifestação à ouvidoria está
corretamente alinhado entre a conclusão jurídica firmada e as premissas usadas por BPO/UX? A
matriz de [RN-PORTAL-101] linha 3 e [RN-PORTAL-109] concluem, com base no Decreto 10.543/2020
art.2º, parágrafo único, III (que exclui expressamente _"os sistemas de ouvidoria de entes
públicos"_), que **nenhum nível é exigível**. A pendência DT-051 registra que BPO/UX teriam
assumido "Simples" — mas essa premissa não aparece no corpus lido (`legal-assessment.md`,
[RN-PORTAL-101], [RN-PORTAL-109]); é possível que a divergência já não exista mais, ou esteja em
outro artefato não revisado nesta rodada. Confirma-se a leitura de "nenhum nível exigível", e onde
exatamente a premissa de "Simples" (se ainda existir) precisa ser corrigida? Regras:
[RN-PORTAL-101] (linha 3), [RN-PORTAL-109] (item 2).

> Resposta:

---

## 4. DASHBOARD — 12 itens (DT-042)

Fonte: `transversal/dashboard/_intake/legal-assessment.md` §3 "Lista priorizada para advogado
humano".

**DSH1.** O art.13 da LGPD aplica-se, por analogia, ao tratamento estatístico de sinistro pelo
DETRAN-AM? O art.13 é redigido para _"estudos em saúde pública"_ por _"órgãos de pesquisa"_ — o
DETRAN-AM produzindo estatística de sinistro não é literalmente isso. A leitura adotada é que vale
como **piso de cuidado por analogia**, não como base legal (que segue sendo art.11, II c/c art.23).
Se rejeitada, cai o fundamento de três exigências: ambiente controlado, pseudonimização, e —
mais consequente — **vedação absoluta de transferência a terceiro** (§2º), hoje sustentando a
proibição de exportar dado de saúde para BI de terceiros. Item nº1 do handoff LEGAL do dossiê.
Bloqueia: módulo de estatística de sinistro, arquitetura de BI. Regras: [RN-DASH-162],
[RN-DASH-172], [RN-BOAT-130..132].

> Resposta:

**DSH2.** O Estado do Amazonas adotou a Lei 14.129/2021 por ato normativo próprio (art.2º, III)?
LAI e Lei 13.460/2017 vinculam incondicionalmente; a Lei 14.129/2021 é condicional, não localizada.
O art.22 dessa lei é o único dispositivo que nomeia painel de monitoramento como componente
obrigatório — e é justamente o de vigência condicional. Bloqueia: base legal do painel público,
elevação estatutária no PORTAL. Regras: [RN-DASH-150], [117], [140].

> Resposta:

**DSH3.** Qual granularidade de publicação de estatística de sinistro é juridicamente segura no AM
— limiar de célula, regra de supressão, tratamento de municípios de baixa população? Amazonas tem
62 municípios, muitos com poucos milhares de habitantes; município×período×gravidade é
identificador prático na maior parte do território. Não há norma que fixe limiar/k-anonimato.
_(Nota: Owner decidiu em 2026-08-28 — DT-029 — publicar já com limiar conservador (proposta:
supressão <10), sem esperar parecer; número exato a validar com dado real.)_ Bloqueia: primeira
publicação de dados de sinistro. Regras: [RN-DASH-160], [161].

> Resposta:

**DSH4.** Qual a instância e o procedimento recursais da LAI para uma autarquia estadual do AM?
Existe lei/decreto estadual de acesso à informação? A cadeia recursal do art.16 da LAI é federal
(CGU); não localizado equivalente estadual. O dever do art.11 §4º (informar prazo/condições de
recurso) não pode ser cumprido com conteúdo correto hoje. Bloqueia: cumprimento do art.11 §4º.
Regras: [RN-DASH-118], [141].

> Resposta:

**DSH5.** Confirmação do item C.13 do steering (aplicabilidade da Lei 9.873/1999 ao processo
administrativo estadual do DETRAN-AM), hoje decidido pelo Owner sem parecer formal — _já coberto
por L1 em `_meta/questionario.md`, referenciado aqui pelo efeito específico no DASHBOARD_: se C.13
for revertido, os relógios C1/C2 do painel desaparecem e a calibração de risco muda materialmente
— requisito de arquitetura derivado: o painel deve permitir desativar a família C sem reescrever a
família B. Regras: [RN-DASH-131], [RN-RAIT-113].

> Resposta:

**DSH6.** A lacuna do CTB art.326-A §9º (prazo de transmissão ao RENAEST suprimido em 2023, nunca
regulamentado) pode ser suprida por norma interna do DETRAN-AM? Correlato: o §8º delega ao CONTRAN
a definição das fórmulas/metodologia do índice Pnatrans, não localizadas — sem elas, o DASHBOARD
não pode reproduzir o índice oficial com fidelidade garantida. _(Nota: Owner confirmou em
2026-08-28 — DT-017, propagado ao BOAT — periodicidade mensal como SLA operacional, não como
prazo legal.)_ Bloqueia: rótulo dos relógios do RENAEST. Regras: [RN-DASH-113], [RN-BOAT-106].

> Resposta:

**DSH7.** Existe regulamento estadual da LAI que detalhe os oito requisitos do art.8º §3º para o
Amazonas, ou aplica-se o Decreto federal 7.724/2012 por analogia (que não vincula autarquia
estadual)? Bloqueia: checklist técnico do módulo público. Regra: [RN-DASH-140].

> Resposta:

**DSH8.** Quais os limites da publicação nominal de desempenho de servidor (relator, perito,
agente) em painel interno e em transparência ativa? O art.23 §2º da Lei 13.460/2017 manda publicar
ranking **de entidades** — publicação nominal de pessoa não é literalmente abrangida. Bloqueia:
indicadores de produtividade. Regras: [RN-DASH-135], [142].

> Resposta:

**DSH9.** Qual o prazo de retenção defensável para a trilha de acesso e de alertas, entre o dever
de prova (relógios de até 5 anos) e o dever de minimização do art.6º, III da LGPD? Bloqueia:
política de retenção. Regra: [RN-DASH-171].

> Resposta:

**DSH10.** Deve-se produzir preventivamente um Relatório de Impacto à Proteção de Dados (RIPD,
LGPD art.38) para o módulo do painel que agrega dado de saúde? Bloqueia: entrada em produção do
módulo BOAT do painel. Regra: [RN-DASH-162].

> Resposta:

**DSH11.** A prestação de informações exigida pelo art.26 da Res.918/2022 tem conteúdo suficiente
para o relógio do DASHBOARD, dado que a norma remete a "forma disciplinada pelo órgão máximo
executivo da União", ainda não localizada? Bloqueia: completude do relógio nº1 (FUNSET). Regra:
[RN-DASH-110].

> Resposta:

**DSH12.** Qual a vigência efetiva do CTB art.159 §12 (redação da Lei 15.428/2026, muito recente) e
qual a definição de "meio eletrônico" para fins do aviso de vencimento da CNH? Bloqueia: dever de
maior volume operacional do DASHBOARD. Regra: [RN-DASH-119].

> Resposta:

---

## 5. BOAT — bloco LGPD (DT-047, DT-048, DT-049, DT-053)

Fonte: `est/boat/_intake/legal-assessment.md` §2.1/§3/§5 (DT-047/048/049) e `_meta/lgpd-
assessment.md` §BOAT (DT-053, achado posterior, não coberto pelo `legal-assessment.md`).

### DT-047 — Base legal do dado de saúde da vítima e dever de publicidade

**B1.** Qual hipótese do art.11 da LGPD autoriza o tratamento e a conservação do dado de saúde da
vítima de sinistro (severity, óbito, atendimento médico, destino hospitalar, notas de saúde)?
Nenhuma norma o diz — a Res.CONTRAN 808/2020 só manda observar a LGPD no envio entre órgãos
(art.5º §5º); a Portaria SENATRAN 139/2025 só manda observar "as hipóteses legais... definidas no
art.11" (art.18), sem indicar qual. Posição prudencial adotada: **art.11, II, "a"** (base
principal) c/c **"b"** (concorrente), com exclusão deliberada de "e" (proteção da vida — sustenta
só o socorro no momento, não a guarda registral posterior) e "f" (tutela da saúde — textualmente
indisponível ao DETRAN-AM, reservada "exclusivamente, em procedimento realizado por profissionais
de saúde, serviços de saúde ou autoridade sanitária"). Confirma-se essa exclusão? Regra:
[RN-BOAT-123].

> Resposta:

**B2.** A base adotada (art.11 II "a"/"b") gera o dever, não opcional, de **publicidade da
dispensa de consentimento** (art.11 §2º: _"será dada publicidade à referida dispensa de
consentimento, nos termos do inciso I do caput do art. 23"_) — hoje descumprido, já que a página
institucional de LGPD do DETRAN-AM não menciona dado de saúde nem vítima de sinistro. Confirma-se
a obrigação e a redação proposta para saná-la? Recomenda-se também RIPD (art.38) e consulta ao
CPPD/Encarregado antes de consolidar o modelo de dados de vítima. Regra: [RN-BOAT-123].

> Resposta:

### DT-048 — Papel do DETRAN-AM sob a LGPD (controlador, co-controlador ou operador?)

**B3.** O DETRAN-AM é controlador, co-controlador ou operador dos dados de sinistro tratados no
RENAEST? A Portaria SENATRAN 139/2025 declara a SENATRAN controladora dos sistemas federais
(incluindo o RENAEST — art.7º §1º), mas seu **art.7º §3º**, ao definir o regime aplicável ao
tratamento de dados restritos pelos órgãos estaduais, remete apenas às competências delegadas
"nos termos do art.22, incisos II e III" do CTB, **sem citar o inciso IX** (coleta de dados de
sinistro). Leitura adotada: quanto ao registro **estadual**, o DETRAN-AM é **controlador** (LGPD
art.5º, VI), por coletar no exercício de competência própria (CTB art.22, IX), não delegada; no
envio ao RENAEST há compartilhamento entre entes públicos (art.26), cada um respondendo pelo
próprio tratamento. Confirma-se essa leitura, contra as alternativas de **co-controladoria** (dado
que metodologia/campos/manuais são federais) e de **operador quanto ao envio**? A resposta define
quem responde perante a ANPD e o titular por vazamento de dado de vítima. Regra: [RN-BOAT-127],
[RN-BOAT-101].

> Resposta:

### DT-049 — Prazos de retenção do BAT identificado e da bodycam

**B4.** Qual prazo de retenção o órgão deve fixar para o registro de sinistro identificado (BAT),
dado que nenhuma norma de trânsito o fixa e a marcação atual `"retention": "forever"` contraria os
arts.15 e 16 da LGPD (eliminação obrigatória salvo hipóteses do art.16, I-IV)? Posição adotada:
modelo em duas camadas — (1) registral identificada, conservada só enquanto durar a obrigação
legal (prazo a fixar por ato do órgão); (2) estatística anonimizada, conservada indefinidamente
após anonimização real (art.12 c/c art.16, IV — nota: manter tabela de correspondência **não** é
anonimização). Confirma-se o modelo, e qual prazo concreto para a camada 1? Regra: [RN-BOAT-125].

> Resposta:

**B5.** Qual prazo de retenção se aplica à gravação de bodycam no atendimento a sinistros
(Portaria DETRAN-AM 003/2026, art.4º, I), dado que a Portaria não fixa prazo, não menciona a LGPD
e não prevê tratamento diferenciado para a cena de sinistro, apesar de o material conter dado
sensível de saúde de terceiro (vítima) que nunca consentiu em nada (LGPD art.11 §1º: _"aplica-se
[...] a qualquer tratamento [...] que revele dados pessoais sensíveis"_)? Recomendação mantida:
não integrar o acervo de bodycam ao BOAT como fonte de evidência consultável enquanto não houver a
Portaria complementar do art.16 (regime de "casos omissos") tratando prazo e base legal. Confirma-se
essa cautela? Regras: [RN-BOAT-125], [RN-BOAT-129], [RN-BOAT-131].

> Resposta:

### DT-053 — LGPD art.14 (crianças e adolescentes) nunca endereçado

**B6.** `CrashPerson` (pedestres, passageiros, ciclistas envolvidos em sinistro) captura dados sem
nenhum controle de idade, embora seja plausível que um desses papéis seja exercido por um menor.
Nenhuma regra BOAT cita o art.14 da LGPD, que impõe requisito **cumulativo e distinto** do
art.7º/11 — aplicável a qualquer dado pessoal da criança/adolescente, inclusive não sensível:
consentimento parental específico (§1º), transparência pública ampliada (§2º), ou encaixe estrito
na exceção de "proteção" do §3º. É defensável que a captura em cena de sinistro se enquadre na
exceção de "proteção" do §3º, dada a impraticabilidade de colher consentimento parental no
atendimento? Regra: nenhuma RN-BOAT dedicada hoje — "achado sem RN correspondente".

> Resposta:

**B7.** Mesmo sob a leitura do §3º, permanecem não cobertos: (a) o dever de transparência pública
ampliada (§2º); e (b) a vedação expressa de repasse a terceiro sem consentimento — diretamente
relevante à integração de parceiros ([WF-BOAT-002]) e ao envio de dados ao RENAEST, ambos hoje já
modelados sem esse gate. Como fechar essas duas lacunas?

> Resposta:

---

## 6. RAIT — bloco LGPD (DT-052, [RN-RAIT-133]-[RN-RAIT-138])

Fonte: `inf/rait/rules/RN-RAIT-133.md` a `RN-RAIT-138.md` (desenhadas 2026-08-26), nenhum ponto
validado juridicamente. _Distinto de DT-043/044/045, já cobertos por L1-L15 em
`_meta/questionario.md` — este bloco é o achado LGPD específico, posterior àquele questionário._

**LG1 ([RN-RAIT-133]).** A base legal do dado do requerente (identificação, endereço, CPF/CNPJ,
placa, exposição de fatos) é **art.7º, II** (cumprimento de obrigação regulatória — Res.CONTRAN
900/2022 art.3º impõe nominalmente a coleta desses campos) **c/c VI** (exercício regular de direito
em processo administrativo), nunca consentimento? Confirma-se, e essa hipótese precisa constar do
inventário público de tratamentos do DETRAN-AM (dever de publicidade, art.23, I)?

> Resposta:

**LG2 ([RN-RAIT-134]).** Quando o requerente revela espontaneamente dado sensível (saúde,
deficiência) no campo livre de "exposição de fatos e fundamentos", a base aplicável é **art.11, II,
"d"** (exercício regular de direito), lícita apenas quando o próprio titular o traz — nunca base
para coleta ativa? Instrução textual no formulário orientando a não incluir dado sensível
desnecessário é suficiente, ou o RAIT precisa de triagem ativa (humana ou automatizada) do
conteúdo antes de exibição em tela de terceiros (worklist, dashboard)? Se a triagem for
automatizada, ela própria é tratamento adicional, precisando de base legal e revisão humana
consistente com [RN-PORTAL-122].

> Resposta:

**LG3 ([RN-RAIT-135]).** O procurador (quando a defesa/recurso é apresentada por procuração) é
titular de dados próprio, distinto do requerente, sob a mesma base do **art.7º, II** (Portaria
DETRAN-AM 5046/2018 art.2º)? Ele precisa de canal de acesso próprio aos seus dados (autosserviço),
ou basta exercer direitos por requerimento avulso ao Encarregado, como qualquer titular não
cadastrado no PORTAL? A retenção do dado do procurador (que a prática de "dispensar novo
reconhecimento de firma" pode estender além de um único caso) precisa de âncora própria, distinta
da retenção do processo?

> Resposta:

**LG4 ([RN-RAIT-136]).** Confirma-se a ancoragem de trabalho do prazo de retenção do caso RAIT
encerrado ao horizonte de 5 anos da prescrição quinquenal (Lei 9.873/1999 art.1º _caput_, já
modelada como Relógio D em [WF-RAIT-002] §4.4)? Ou existe prazo mais longo aplicável — vinculado à
prática documental administrativa geral, ou ao prazo de guarda de processo administrativo como
prova em disputa judicial futura — que deva prevalecer sobre essa âncora de trabalho?

> Resposta:

**LG5 ([RN-RAIT-137]).** O bloco [RN-PORTAL-118]-[122] (acesso sem máscara ao titular, canal único
de exercício dos direitos do art.18, correção como ação de primeira classe, transparência no ponto
de coleta) cobre adequadamente o RAIT por remissão, sem necessidade de regra própria adicional —
confirma-se essa técnica de remissão em vez de regra dedicada, mesma usada em [RN-PEC-150] para o
bloco BOAT?

> Resposta:

**LG6 ([RN-RAIT-138]).** A transmissão de dado entre autoridade de trânsito → JARI → CETRAN-AM deve
ser tratada como uso compartilhado entre controladores distintos (LGPD art.26), ou como tratamento
interno de um único controlador (o DETRAN-AM)? Depende diretamente da resposta institucional
pendente sobre a natureza jurídica da JARI-AM/CETRAN-AM (`_meta/open-issues.md` DT-060) — enquanto
não vier, a postura conservadora (tratar como compartilhamento entre controladores, exigindo
finalidade documentada e minimização na remessa) é a recomendada?

> Resposta:

---

## Referência cruzada

- Perguntas L1-L15 (RAIT, 15 itens de steering sem parecer formal, incluindo art.289-A e
  _reformatio in pejus_): ver `_meta/questionario.md` §2.
- Decisões de produto já tomadas pelo Owner sem parecer formal, citadas nas notas acima: ver
  `_meta/open-issues.md` Seção B e `_meta/steering.md`.
- Fontes completas por domínio: `inf/teat/_intake/legal-assessment.md`,
  `ch/pec/_intake/legal-assessment.md`, `transversal/portal/_intake/legal-assessment.md`,
  `transversal/dashboard/_intake/legal-assessment.md`, `est/boat/_intake/legal-assessment.md`,
  `_meta/lgpd-assessment.md`.

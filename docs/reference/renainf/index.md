# RENAINF transacional — pacote de especificação do simulador

Este diretório é a cópia canônica, no detran, do pacote **RENAINF-MOCK**: a especificação completa
de um simulador do RENAINF construída a partir do _Manual RENAINF (Transacional), Usuário DETRAN,
v11.5.0 (junho/2026)_ do SERPRO. Ele foi absorvido pela [ADR-0065](../../meta/adr/ADR-0065-renainf-transactional-mock-corpus.md);
o inventário de paridade está em
[renainf-porting-report.md](../../meta/renainf-porting-report.md) e a correspondência arquivo a
arquivo, com SHA-256, em
[renainf-import-manifest.json](../../meta/knowledge-base/renainf-import-manifest.json).

**Comece pelo [README do pacote](README.md)** e por
[`especificacao/01-brief-e-isencao.md`](especificacao/01-brief-e-isencao.md).

## Regras que valem dentro deste diretório

1. **O PDF em [`fonte/`](fonte/Manual-Renainf-Transacional-v11.5.0-20260616.pdf) é a única fonte
   normativa.** Em divergência entre qualquer arquivo daqui e o PDF, vale o PDF.
2. **Os arquivos importados são imutáveis.** As camadas literal e efetiva (`fonte/`, `transacoes/`,
   `arquivos-batch/`, `dados/`, `conformidade/`, `semente/`) alimentam vetores de teste por
   conteúdo; `pnpm docs:kb:check` recusa qualquer byte alterado. Correção do pacote entra como
   arquivo novo e decisão registrada (`especificacao/11-plano-de-trabalho.md` §6), nunca como
   edição silenciosa. O Prettier ignora o diretório pelo mesmo motivo.
3. **Regra de isenção.** O simulador é implementado a partir do manual, não de código ou de
   simuladores existentes. Quem implementar o simulador não deve usar como referência
   `senatran-mock/domain/renainf`, `packages/senatran-adapter` nem os domínios `inf/*` do backend
   (ver ADR-0065 §Decision 4).
4. **Nada daqui é publicado no site de documentação.** O diretório está excluído em
   `docs/_ia/publication.json` e no sincronizador do site, como o material institucional.
5. **Nenhum dado real de pessoa ou veículo** entra no simulador; a semente é sintética.

## O que ficou fora

- 17 anexos complementares que já existiam no detran com conteúdo idêntico (CTB, resoluções do
  CONTRAN, portarias da SENATRAN, MBFT, convênio DETRAN-PR, WS Denatran). A localização canônica de
  cada um está em
  [`anexos/complementares/LOCALIZACAO-CANONICA.md`](anexos/complementares/LOCALIZACAO-CANONICA.md).
- O cache local de uma ferramenta de agente (`graft/.cache/`), que não é conteúdo do pacote.

## Estado da implementação

O pacote de origem não continha código. Os pacotes de trabalho `WP-01` a `WP-12`
(`especificacao/11-plano-de-trabalho.md`) não foram iniciados; o simulador ainda não existe. Por
decisão do Owner (2026-12-16, ADR-0065 opção C), ele será um módulo separado dentro do
`senatran-mock`, na pilha do `senatran-mock`, sem importar nada de `domain/renainf`.

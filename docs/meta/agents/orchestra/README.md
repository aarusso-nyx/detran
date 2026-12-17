# Orquestras de agentes

O protocolo de rodadas da orquestra (maestro, tarefas no esquema DEVAI, `devai round plan`,
`devai evidence record`, `devai audit observe`, `devai round close` e os templates de prompt de
maestro, worker e reviewer) foi removido com o DEVAI pela
[ADR-0063](../../adr/ADR-0063-remove-devai.md); está no histórico do git.

O que permanece:

- [`waves.md`](waves.md) — plano de ondas e histórico das rodadas já executadas.
- [`stynx-3x.md`](stynx-3x.md) — orquestra de adoção do STYNX 3.2.0 (S0–S10 em `main`, S11 pendente;
  [relatório](../../stynx-3x/adoption-report.md)).
- [`model-ladder.md`](model-ladder.md) — famílias e níveis de modelo por tipo de tarefa.
- Perfis e manuais dos agentes em [`docs/meta/agents/`](../README.md), com as definições curtas
  em `.claude/agents/` e `.codex/agents/`.
- `tools/orchestra/bridge.sh` — chama a CLI da outra família (Codex ou Claude Code) em modo somente
  leitura para uma revisão e grava a resposta com os hashes do prompt e da saída.
- `tools/orchestra/worker.sh` — executa um worker pela CLI do Codex numa worktree e recusa
  transcripts que executem git.

`pnpm verify:orchestra-bridge` testa as duas ferramentas.

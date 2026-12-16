# Anexos oficiais

Esta pasta recebe as duas tabelas oficiais que o manual cita e não reproduz:

| Arquivo esperado                 | Conteúdo                                   | Situação                    |
| -------------------------------- | ------------------------------------------ | --------------------------- |
| `tabela-de-infracoes.*`          | Tabela de Infrações do RENAINF/SENATRAN    | **a fornecer** — tratar como existente e normativa |
| `tabela-de-orgaos-autuadores.*`  | Tabela de Órgãos Autuadores do RENAINF     | **a fornecer** — tratar como existente e normativa |

Regras:

1. O arquivo oficial entra aqui **como foi recebido** (PDF, planilha, texto), sem edição.
2. Ao lado de cada um fica a sua conversão para o formato interno do simulador —
   `infracoes.csv` e `orgaos-autuadores.csv`, com as colunas descritas em
   `especificacao/08-dados-de-referencia-e-semente.md` §3 — produzida por um conversor versionado
   (não à mão).
3. Coluna do formato interno que o arquivo oficial não trouxer fica vazia e vira item em
   `especificacao/12-lacunas-e-pendencias.md`; **não se inventa valor oficial**.
4. Enquanto os oficiais não chegam, o simulador usa as amostras sintéticas de `semente/minima/`.
   A troca é só de arquivo: nenhuma linha de código muda.
5. Outros documentos que venham a ser obtidos (Manual Batch RENAINF, manuais do RENAVAM e do
   RENACH, roteiro de homologação do SERPRO) também entram aqui, e cada um reabre os itens
   correspondentes do documento 12.

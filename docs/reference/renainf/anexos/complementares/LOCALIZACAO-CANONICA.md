# Localização canônica dos anexos já presentes no detran

Ao absorver o pacote RENAINF-MOCK no detran (ADR-0063), os arquivos abaixo **não** foram copiados
para esta pasta porque já existiam no repositório com o **mesmo conteúdo byte a byte** (SHA-256
idêntico). A cópia canônica é a da coluna "Arquivo no detran"; a correspondência completa, com os
hashes, está em `docs/meta/knowledge-base/renainf-import-manifest.json` (disposição `deduplicated`).

Quem ler `PROCEDENCIA.md` ou `../FONTES-COMPLEMENTARES.md` e procurar um desses nomes deve abrir o
arquivo canônico.

| Caminho no pacote (`anexos/complementares/…`) | Arquivo no detran                                                                                                                               |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `legislacao/convenio-detran-pr-224-2022.pdf`  | [`docs/reference/legal/other-states/REF-DETRANPR-CONV-224-2022.pdf`](../../../legal/other-states/REF-DETRANPR-CONV-224-2022.pdf)                |
| `legislacao/convenio-detran-pr-224-2022.txt`  | [`docs/reference/legal/other-states/REF-DETRANPR-CONV-224-2022.txt`](../../../legal/other-states/REF-DETRANPR-CONV-224-2022.txt)                |
| `legislacao/ctb-lei-9503-consolidada.html`    | [`docs/reference/legal/ctb/REF-CTB-L9503-planalto.html`](../../../legal/ctb/REF-CTB-L9503-planalto.html)                                        |
| `legislacao/ctb-lei-9503-consolidada.txt`     | [`docs/reference/legal/ctb/planalto_plain.txt`](../../../legal/ctb/planalto_plain.txt)                                                          |
| `legislacao/portaria-senatran-139-2025.pdf`   | [`docs/reference/legal/senatran/REF-SENATRAN-PORTARIA-139-2025.pdf`](../../../legal/senatran/REF-SENATRAN-PORTARIA-139-2025.pdf)                |
| `legislacao/portaria-senatran-139-2025.txt`   | [`docs/reference/legal/senatran/REF-SENATRAN-PORTARIA-139-2025.txt`](../../../legal/senatran/REF-SENATRAN-PORTARIA-139-2025.txt)                |
| `legislacao/portaria-senatran-997-2022.pdf`   | [`docs/reference/legal/senatran/REF-SENATRAN-PORTARIA-997-2022.pdf`](../../../legal/senatran/REF-SENATRAN-PORTARIA-997-2022.pdf)                |
| `legislacao/portaria-senatran-997-2022.txt`   | [`docs/reference/legal/senatran/REF-SENATRAN-PORTARIA-997-2022.txt`](../../../legal/senatran/REF-SENATRAN-PORTARIA-997-2022.txt)                |
| `legislacao/res-contran-900-2022.pdf`         | [`docs/reference/legal/contran/REF-CONTRAN-900-2022.pdf`](../../../legal/contran/REF-CONTRAN-900-2022.pdf)                                      |
| `legislacao/res-contran-918-2022.pdf`         | [`docs/reference/legal/contran/REF-CONTRAN-918-2022.pdf`](../../../legal/contran/REF-CONTRAN-918-2022.pdf)                                      |
| `legislacao/res-contran-931-2022-sne.pdf`     | [`docs/reference/legal/contran/REF-CONTRAN-931-2022.pdf`](../../../legal/contran/REF-CONTRAN-931-2022.pdf)                                      |
| `legislacao/res-contran-931-2022-sne.txt`     | [`docs/reference/legal/contran/REF-CONTRAN-931-2022.txt`](../../../legal/contran/REF-CONTRAN-931-2022.txt)                                      |
| `mbft/mbft-2022-anexo-res-contran-985.pdf`    | [`docs/reference/legal/contran/REF-CONTRAN-985-2022-MBFT-ANEXO.pdf`](../../../legal/contran/REF-CONTRAN-985-2022-MBFT-ANEXO.pdf)                |
| `mbft/mbft-2022-anexo-res-contran-985.txt`    | [`docs/reference/legal/contran/REF-CONTRAN-985-2022-MBFT-ANEXO.txt`](../../../legal/contran/REF-CONTRAN-985-2022-MBFT-ANEXO.txt)                |
| `mbft/res-contran-1003-2023.pdf`              | [`docs/reference/legal/contran/REF-CONTRAN-1003-2023.pdf`](../../../legal/contran/REF-CONTRAN-1003-2023.pdf)                                    |
| `mbft/res-contran-985-2022.pdf`               | [`docs/reference/legal/contran/REF-CONTRAN-985-2022.pdf`](../../../legal/contran/REF-CONTRAN-985-2022.pdf)                                      |
| `ws-denatran/ws-denatran-api-doc-v1-2018.pdf` | [`senatran-mock/docs/reference/WS Denatran - API-Doc v1.pdf`](../../../../../senatran-mock/docs/reference/WS%20Denatran%20-%20API-Doc%20v1.pdf) |

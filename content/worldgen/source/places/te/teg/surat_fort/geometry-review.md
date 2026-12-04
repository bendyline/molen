# Surat Fort (Surat Castle) geometry review

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. Three exterior views check the restored pale gatehouse, crossing, red-tiled gallery roofs, four round bastions and thick stone curtain walls enclosing the courtyard.

The city and Census give 12.2 m round bastions and the city reports 4.1 m thick walls. The model uses the reported bastion height and wall thickness, with plan widths estimated from museum photographs and a map overview.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 658 | 1000 | 1 |
| district | 2514 | 4000 | 6 |
| street | 3948 | 16000 | 6 |
| closeup | 3948 | 64000 | 6 |

Source generation reproduced the same bytes under `--check`. Canonical import and all four runtime hashes verified. District, street and closeup preserve the source shared-surface bindings. Source sha256:b34e71c3ba3c94e6b122ed33b7afa9dff14bfa3903c79d478011381f01a45267. Canonical runtime sha256:e31056e648acfde3a536e88921cafc327858c2bcf17ec3cfd782b6ed7fc9ff93.

Named castle way establishes the enclosure. India's Census identifies the standing east-facing gate. The restored current appearance follows municipality photographs. An older north entrance is documented separately within the castle. Draft footprint still needs polygon and riverbank fit. Native placement remains a draft pending footprint, elevation, overlap and live clearance review. [Map feature](https://mapcarta.com/W553850674)

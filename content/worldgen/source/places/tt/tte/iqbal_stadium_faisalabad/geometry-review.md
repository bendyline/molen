# Iqbal Stadium geometry review

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. The views check the green cricket oval with its rectangular wicket, segmented blue and pale open stands, straight elevated pavilion and four floodlight towers.

Independent satellite estimates bound the straight and square inner boundary radii at about 64–70 m. The 2025 aerial and PCB photos show an uncovered wicket and segmented packed terraces. Exterior spans and pavilion roof height are modeled approximations.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 619 | 1000 | 1 |
| district | 2269 | 4000 | 6 |
| street | 6958 | 16000 | 6 |
| closeup | 6958 | 64000 | 6 |

Source generation reproduced the same bytes under `--check`. Canonical import and all four runtime hashes verified. District, street and closeup preserve the source shared-surface bindings. Source sha256:896b8b132b79d9df02d7e94bdded03da7b04be33e63804eeb62622776ec0dc83. Canonical runtime sha256:b0b689bf6731f1a8ae91ed3fde3500802b5b4c749bf9e34fe4ef3b609735199e.

Named venue way matches the local cricket ground. Published match records label the Pavilion End and Golf Course End. The mapped Lyallpur Golf and Country Club lies north-northwest and gives a signed cricket axis, with the main pavilion on the opposite side. Stadium envelope and precise pavilion class remain draft. Native placement remains a draft pending footprint, elevation, overlap and live clearance review. [Map feature](https://mapcarta.com/W883351701)

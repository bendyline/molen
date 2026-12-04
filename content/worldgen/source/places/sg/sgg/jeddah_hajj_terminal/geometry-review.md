# King Abdulaziz Airport Hajj Terminal geometry review

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. Three views check the full two-by-five architecture, ground-level openness, repeated tensioned tents with top collars, steel supports and the distinct gap between the banks.

SOM and reference plans describe 210 membranes in ten modules supported by 45 m steel pylons. The structural account reports 45.75 m square units in 3 by 7 columns. The master geometry keeps all unit counts and approximates the gap between the banks and shop infill.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 940 | 1000 | 1 |
| district | 3580 | 4000 | 4 |
| street | 15300 | 16000 | 4 |
| closeup | 15300 | 64000 | 4 |

Source generation reproduced the same bytes under `--check`. Canonical import and all four runtime hashes verified. District, street and closeup preserve the source shared-surface bindings. Source sha256:efb51867eba997d934a5698a688991b248acf68ea49ca2440c7ada64956b9ed4. Canonical runtime sha256:6ec9dc8e561abb06cec55c632b8c003501111c347f3ef2ff27c2dceb39f1063c.

The west and east terminal polygons way/41399786 and way/41399787 give distinct mapped bank centers. Their midpoint and signed vector set the joint draft anchor and heading. The architect's plan gives two rows of five separate garden-and-roof modules. The airport surface, other terminal buildings and aprons remain separate. Precise individual group envelopes and grade remain open. Native placement remains a draft pending footprint, elevation, overlap and live clearance review. [Map feature](https://architect-atlas.com/buildings/hajj-terminal-jeddah/)

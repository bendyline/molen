# Parliament House geometry review

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. The views check the five-story proportions, repeated ivory columns, recessed dark glazing, central ceremonial opening and staggered roof blocks.

The census reports a 22.9 m high five-storey structure. The National Assembly attributes the modernist building to Edward Durell Stone. The model uses published height and visual estimates for the low podium, central stair and pale column rhythms.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 852 | 1000 | 1 |
| district | 3108 | 4000 | 5 |
| street | 9184 | 16000 | 5 |
| closeup | 9184 | 64000 | 5 |

Source generation reproduced the same bytes under `--check`. Canonical import and all four runtime hashes verified. District, street and closeup preserve the source shared-surface bindings. Source sha256:3709485f77fc2cb8e47af01c4b98b42b2955086847542ac6108125a947a7b822. Canonical runtime sha256:8f91c7cf21fbdd6713ebcbc37df8141d8cde6834784b9376240f69c7758fa064.

The named parliamentary point agrees with published building coordinates. The National Assembly describes the parade ground on the west side and the Presidency to the east. The publicly mapped D-Chowk provides the approximate signed foreground axis. Roof subparts and the exact outline have not been verified against native tiles. Native placement remains a draft pending footprint, elevation, overlap and live clearance review. [Map feature](https://mapcarta.com/31949872)

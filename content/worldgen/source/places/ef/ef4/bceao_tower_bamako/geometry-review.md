# BCEAO Tower geometry review

Ochre fins frame continuous recessed glazing. Two raised roof points, descending podium wings and a broad arched entrance establish the Bamako tower’s silhouette. The skyline retains the paired roof points and recessed ribs.

The master reproduced byte-for-byte, all four runtime detail levels repeated with identical hashes, and the portable scene passed 30 ticks. Scene hash `sha256:41c617cea88192fe2b99cc7233a5c147be5de8cacd7f06c6880314af1e4068e2`. Both final street-tier WebGL angles were inspected with 5 shared surface bindings and zero material failures.

| Runtime detail | Triangles | SHA-256 |
| --- | --- | --- |
| skyline | 914 | `sha256:bfdb5bc02e052d39857fbb28acb30432ae6a74e25589373d6d538d934ec98df6` |
| district | 3698 | `sha256:41daf286ff78cf146aea0cbd71883e8bdc4f6ee4d0b4c2c9c69d38c2f5224017` |
| street | 9158 | `sha256:c5ba7230dda960158699f43ba054e41f8b71c03c175994dfac5e6a13a665d0fc` |
| closeup | 9158 | `sha256:c5ba7230dda960158699f43ba054e41f8b71c03c175994dfac5e6a13a665d0fc` |

Source `sha256:f228b551b1aca79ff1a9fc8601ffc37769d2a056dd35cf84d1974bf2f0f1eacf`. Runtime `sha256:c384bccb39bd01637948e6da4ba30a340dab00fab2f92428f799456f10e59bff`. Reproduce from the repository root with `node content/worldgen/source/places/ef/ef4/bceao_tower_bamako/models/generate.mjs --check`.

Top height follows the published architectural measurement. Rib dimensions, podium layout and colors use exterior estimates.

The geographic placement remains a draft. OSM W91360356 names the tower. The bank’s location diagram places the agency north of Boulevard du 22 Octobre. The precise entrance normal, podium footprint and grade remain native review items. No retained map or terrain covered XYZ 15/15655/15224. Native orientation, footprint, terrain contact and neighboring overlap still need review. [Mapped control](https://mapcarta.com/W91360356)

# Xi’an North Railway Station geometry review

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. The aerial and approach views check broad low horizontal mass, repetitive entry bays and long glazed skylights. This terminal study excludes freestanding rail platforms and adjacent stations.

Contemporary opening coverage documents a 550 m north–south by 440 m east–west station-house complex. City operator reports 336,600 m², opened 2011. Exterior, glazing and main roof wells are based on photographs. The neighboring rail sheds and infrastructure are omitted.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 682 | 1000 | 1 |
| district | 3152 | 4000 | 5 |
| street | 7256 | 16000 | 5 |
| closeup | 7256 | 64000 | 5 |

Source generation reproduced the same bytes under `--check`. Canonical import and all four runtime hashes verified. District, street and closeup preserve the source shared-surface bindings. Source sha256:c4a345e1a2a32033fda822530c98bec4de89df0ab9aaaa48a15367fe5aacd992. Canonical runtime sha256:dc6b410d610d078e38e3112c56221045824278e9bd3253c790eeb3d4a23fd23c.

The named railway station node and a second published station coordinate agree within roughly 15 m. This is the intercity passenger terminal between paired plazas. The metro, satellite parking structures, viaduct approaches and separate rail platform roofs are outside the placement envelope. Native placement remains a draft pending footprint, elevation, overlap and live clearance review. [Map feature](https://mapcarta.com/N4185074601)

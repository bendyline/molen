# 100 Liverpool Street geometry review

The recipe was written anew on 2026-12-24 from the mapped building parts, an open photograph and open lidar readings; see [open-review.md](reference-rights/open-review.md). The notes below describe the model of 2026-12-01, which it replaces.

## Superseded review of 2026-12-01

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. The aerial and approach views check the round glazed south wing, recessed connection, slimmer long wing and planted upper terraces. The model excludes Liverpool Street Station and the neighboring 135 Bishopsgate property.

Hopkins reports 69,000 m² and 2020 completion. RIBA documents three added office floors, rounded glazing and terraces. Archived mapping adds 29–53 m stepped parts and a varying compound plan; the simplified model follows these controls.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 523 | 1000 | 1 |
| district | 3170 | 4000 | 4 |
| street | 13509 | 16000 | 4 |
| closeup | 13509 | 64000 | 4 |

Source generation reproduced the same bytes under `--check`. Canonical import and all four runtime hashes verified. District, street and closeup preserve the source shared-surface bindings. Source sha256:4c5c85df14a6e4c2e9336963f6fb5fdf84df326623c9dc08b85e60bdc8681d6f. Canonical runtime sha256:686cd1a86a81d9d1568ff891b3b4aeff6eb004a912d6bdc15d6d6bee70af4247.

Published Broadgate location agrees with the large compound mapped west of Liverpool Street Station, with linked Octagon Arcade retailers and stepped office building parts. The draft heading is perpendicular to the mapped Liverpool Street frontage. The nearby station and 135 Bishopsgate are distinct structures. The source bundle includes signed map controls and coarse terrain readings. Native views from opposite sides verify the 1.4 m perimeter footing and exact indexed compound replacement using retained local map and terrain. See [native placement review](native-placement-review.json). [Map feature](https://en.wikipedia.org/wiki/100_Liverpool_Street)

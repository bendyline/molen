# Gumti Fountain geometry review

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. The views check the octagonal silhouette, alternating red and pale arches, paired columns, central fountain, perimeter balustrade and domed crown.

The field elevation gives eight arched bays, Tuscan columns and a domed cornice. The model includes the central shallow fountain and small island. Height, island radius and stair rise are exterior estimates.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 774 | 1000 | 1 |
| district | 3964 | 4000 | 5 |
| street | 6736 | 16000 | 5 |
| closeup | 6736 | 64000 | 5 |

Source generation reproduced the same bytes under `--check`. Canonical import and all four runtime hashes verified. District, street and closeup preserve the source shared-surface bindings. Source sha256:39e4f27c04ba51f69cd979e445cd31bd1fc9555f1922f925914ac2546bd718cf. Canonical runtime sha256:4fc3068a7319564d574022c0bdf486a0f4bdbfc661d4dc0d90d4886b89663af9.

The 2024 field report identifies the target as the pavilion in front of Kaiseri Gate, including map coordinates 31°25’8.54″N, 73°5’3.87″E. OpenStreetMap maps the surrounding Gumti roundabout (way 243417492), whose centre lies about 2 m from the draft anchor; the Wikidata monument point differs by about 5–6 m. The pavilion precedes the gate along the street, giving an approximate signed orientation. A building-specific OSM feature and exact curb fit remain open. Native placement remains a draft pending footprint, elevation, overlap and live clearance review. [Map feature](https://scispace.com/pdf/establishing-significance-of-old-central-hub-faisalabad-4idlzpmatd.pdf#page=7) Commercial imagery references were removed on 2026-12-15.

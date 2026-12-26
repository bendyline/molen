# Elmina Castle

![Molen preview](preview.png)

Original approximate exterior with battered white bastioned curtain walls,terraced batteries,open main and smaller courts,stepped governor blocks with a real upper loggia,brick-pilastered former church,and arched gateway approached over timber bridge.

## Evidence and reconstruction

Published dimensions and reconstructed details are separated in spec.json. Primary references:

- [Reference](https://gmmb.gov.gh/st-georges-castle-elmina-castle-elmina-1482/)
- [Reference](https://gmmb.gov.gh/st-georges-castle-elmina-castle-museum-1997/)
- [Reference](https://whc.unesco.org/en/list/34/)
- [Reference](https://gmmb.gov.gh/wp-content/uploads/2020/06/St.-George’s-Castle-Elmina-Castle-Elmina-1482-1.jpg)
- [Reference](https://visitghana.com/wp-content/uploads/2025/04/360-ELMINA-CASTLE-1.jpg)
- [Reference](https://commons.wikimedia.org/wiki/File:Elmina_Castle_Inner_Courtyard_30_Aug_2012.jpg)
- [Reference](https://commons.wikimedia.org/wiki/File:Elmina_Castle_Smaller_Courtyard_30_Aug_2012.jpg)

No third-party geometry, photograph or bitmap texture is embedded. Shared surface graphs come from the central library; vertex tints carry model colors. Glazing uses PBR materials; transparent surfaces are declared per model.

## Model and axes

14,600 triangles; 43,800 vertices; 7 material groups; 1,756,184 bytes. Native bounds: -74.946, -1.200, -28.000 to 69.200, 22.000, 42.350. Source hash: `sha256:8b970006c36fe04af608a91e51de235904add1249d9fbea543ef5ac74d85b6d9`.

{"up":"+Y","lateral":"+X toward the sea batteries, along the long curtain walls","longitudinal":"+Z toward the entrance bridge","origin":"Middle of the castle; Y0 about sea level, court at 4.8 m."}

Heading -0.70 rad lays the model's long walls on the mapped curtain wall (OpenStreetMap way 557404221). Zero is about sea level: the court then lies at 5.2 m above the sea and the highest ridge at 22.4 m, as laser points of ICESat-2 have them. Walls, piers and gate reach 1.2 m below zero, under the ground on every side.

## Reproduce

Run `node packages/worldgen/scripts/generate-signature-towers.mjs --ids=elmina_castle` (or add `--check`). The generator preserves manually edited masters by checking their baseline hashes. Import through the standard authored-model workflow with optimization disabled; then capture all QA cameras, including shared-surface views.

## Pending work

- Plan of the curtain wall and inner blocks from OpenStreetMap, rounded to simple shapes; heights from a few laser points (about 0.3 m on ground, 1 m on roofs) and photographs, no survey.
- The first interpreted recipe stays in elmina-castle-model.mjs with its own controls; the current model passes the mapped plan to it.
- Dungeons, interior, harbor and Fort St. Jago are not modelled. The sizes of the entrance, the drawbridge, the loggia, the eight-sided tower and the court stairs are read from photographs. The west battery stands as high as the others, although laser points put a part of its platform about 3.5 m lower.
- Six common graphs and explicit dark recess slot, zero embedded images. A cutout takes away the mapped castle blocks under the model; physical-device timing unmeasured.

This bundle follows the medium-fi standard. Medium-fi appearance and geographic fit are reviewed separately. Hash-bound visual acceptance is recorded separately after capture inspection.

## Additional geographic data

Ghana Museums and Monuments Board;Ghana Tourism Authority;UNESCO;primary photographer sixthofdecember (external research references).

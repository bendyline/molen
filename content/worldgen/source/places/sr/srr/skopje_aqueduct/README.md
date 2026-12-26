# Skopje Aqueduct

![Molen preview](preview.png)

Medium-fi Skopje arcade:54main openings along both mapped bends,53interior piers,42upper relief openings, radial brick arch ribbons, open water trough and two reconstructed end ramps. Original detailed masonry master remains separately reproducible.

## Evidence

- [Primary reference](https://repository.ukim.mk/bitstream/20.500.12188/28646/1/5%20Sidnej%20-%2020ICSMGE%20-%20Akvadukt.pdf)
- [Primary reference](https://repository.ukim.mk/bitstream/20.500.12188/28652/1/MASE20%20-%20akvadukt.pdf)
- [Primary reference](https://karpos.gov.mk/wp-content/uploads/2017/08/turisticki-lokaliteti-Karpos.pdf)
- [Primary reference](https://commons.wikimedia.org/wiki/File:Skopje_Aqueduct_9.jpg)
- [Primary reference](https://commons.wikimedia.org/wiki/File:Skopje_Aqueduct_3.jpg)
- [Primary reference](https://commons.wikimedia.org/wiki/File:Skopje_Aqueduct_8.jpg)
- [Primary reference](https://www.openstreetmap.org/way/180360206)
- [Primary reference](https://pub-a8a09a2ee9454482a412c12c7e4f463e.r2.dev/Godisna%20programa%202026.pdf)

Published dimensions and reconstruction assumptions are separated in spec.json. Source photos were consulted; no photos or third-party geometry are embedded. Map plan attribution: © OpenStreetMap contributors, ODbL-1.0.

## Source

17478 triangles; 2099368 bytes; 2 material groups. SHA256: sha256:84f2aceeaf6f46f30ffa0a8c94d4ca55d30f72cd0659c04e9b0506fa988a9ce8.

Shared surfaces (stone_limestone_raw, clay_fired) are loaded through the central library; any transparent materials use local PBR parameters. Axis and provisional vertical datum are in spec.json.

Regenerate with node packages/worldgen/scripts/generate-researched-bridges.mjs --ids=skopje_aqueduct; append --check to verify. Import and capture through the standard structure-catalog scripts. Geometry validation does not substitute for current-frame visual review.

## Reconstruction limits

- Picture and standard viewer PMTiles approximate exterior/placement scope; no bespoke surveys, conservation-plan research or local-data campaigns.
- Detailed original master is preserved by its unchanged recipe/map inputs and exact reproduced hash. Compact medium-fi source replaces individual rubble/brick geometry with the shared raw limestone and fired-clay graphs.
- Skyline retains all54 main openings with angular vaults, merges reliefs and channel rims; closer models restore42 upper openings, rounded vaults, arch ribbons and open trough. Exact broken cap courses, stone/brick patchwork, graffiti and repairs are simplified.
- The mapped channel (350.8 m) and the overall reconstruction (385.8 m) remain distinct; ramp lengths and relief stations are retained assumptions. The ground is the open elevation data, not a survey of each pier; the footings below the piers are an estimate. No mapped building stands at the arcade, so footprint replacement removes nothing. Physical-device timing remains pending.

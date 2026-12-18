# AERA butterfly radio station

A butterfly antenna station on the illustrative AERA layout. Orthogonal wire dipoles, a small service box, solar panel and a protective fence distinguish the installation.

![Molen preview](preview.png)

Authoring state: **review-in-qa.json**. Current completion evidence is in [qa.json](qa.json) and the [completion ledger](../../../../qualla-structures/batches/qualla-002.PROGRESS.md).

- [Pierre Auger Observatory](https://qualla.com/pierre-auger-observatory/)

Written dimensions in Holt’s 2018 thesis supply the 2 m by 2 m by 1 m antenna envelope, antenna center at about 1.6 m, and 6 mm aluminum rods. The model uses 18 mm profiles to keep the wire visible. Painted hardware, cable and electronics dimensions, service-box base and panel supports are original estimates. The anonymous arrangement is based on the documented site reference and survey-era spacing, with no mapped station footprints.

The service box and solar supports sit on small embedded concrete pads. The 5.2 m fence, offsets and colors are schematic.

The 125 anonymous station positions follow the documented phase spacing and retained weather-site reference. They represent a procedural layout without known station coordinates or exact historical hardware condition.

The 2 m terrain fixture interpolates coarser Mapzen Terrarium elevation data for the representative model location.

Build: `node content/worldgen/source/places/63/63y/aera_butterfly_station/models/generate-house.mjs`. Add `--check` to verify exact regeneration. 724 triangles; 5 materials; no embedded photographs.

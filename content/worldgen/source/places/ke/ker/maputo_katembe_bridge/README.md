# Maputo–Katembe Bridge

The Maputo–Katembe Bridge with everything that belongs to it: the 680 m suspension span over the bay, two concrete portal towers of 141.2 m lettered MAPUTO and KATEMBE, two red main cables with light gray hangers, the round anchorage on the Maputo side and the wedge-shaped one at Katembe, the haunched box girders and the shorter beam spans of the approaches, and the ramps on the hill in the north. The plan follows the seven mapped bridge roads of OpenStreetMap. Appearance, pier positions and the shape of the road profile come from openly licensed photographs; reference-rights/open-review.md lists them.

![Molen preview](preview.png)

Authoring state: **review-in-qa.json**. Current completion evidence is in [qa.json](qa.json) and the [completion ledger](../../../../qualla-structures/batches/qualla-002.PROGRESS.md).

- [Maputo–Katembe Bridge](https://qualla.com/maputo-katembe-bridge/)

Published figures used as they are: main span 680 m, towers 141.2 m, deck 25.6 m wide, steel box 3 m deep, navigation clearance 60 m. The road lies about 71 m above the water in the middle of the span, 69 m at the north tower and 61 m at the south tower.

The stations of the towers and of the northern piers were measured in one aerial photograph and are good to about 5 m along the road. The southern piers stand every 45 m and, farther out, every 30 m; this rhythm was counted in two photographs and adds up to the published 1.23 km. No open plan of the piers was found.

Estimates: the thickness of the tower legs and beams, the pier sections, the girder depths, the cable diameter, the number of hangers, the anchorages, the lamp posts, the lane markings, and the heights of the ramps in the north. No open photograph shows the loop ramp over Avenida 24 de Julho from near by.

The two carriageways are one deck, as wide as the published deck. The mapped lines run 4 to 6 m to either side of its axis. They were moved in OpenStreetMap in November 2026, by up to 17 m; the model follows the new lines, which also fit the photograph better.

Not part of the model: the toll plaza at Katembe, the ground-level roads, the port, the shore and the viaducts farther west on the ring road.

Build: `node content/worldgen/source/places/ke/ker/maputo_katembe_bridge/models/generate-house.mjs`. Add `--check` to verify exact regeneration. 32252 triangles; 5 materials; no embedded photographs.

# Mini Israel · King David Hotel exhibit

The source models the miniature at Latrun with projecting end pavilions, stacked balconies, thirteen canvas awnings and a curved garden rotunda. The 2003 photos identify the exhibit and show the garden in detail, with the pool to the left and the tennis court to the right as viewed from the garden. The 2022 flyover shows the roof and site layout. Rear façade details remain estimated. [2003 photographs](https://jr.co.il/pictures/israel/mini-israel/index2.htm) · [2022 flyover](https://www.youtube.com/watch?v=7Zerh5_QLVA&t=306s)

The model uses six shared Worldgen materials across four distance tiers. The OpenStreetMap hotel footprint and the park’s published 1:25 scale give an estimated miniature width of 3.615 m, and the OSM building height of 36.83 m gives the façade height at the same scale. [OSM building](https://www.openstreetmap.org/way/38548747) · [Placement report](placement-report.json)

The World Explorer reconstruction appears when the host sets the viewing date to `2012-05-17`, a nominal date kept from the earlier record. OpenStreetMap does not map the exhibit, so it sits by rule at the centre of the largest footway-free circle in its mapped lawn, with the garden front facing the nearer footway; its nearest edge clears that footway by about 3.2 m. A grade active on that date exposes the lower garden, pool and tennis court. The original platform coordinates and current display condition remain unresolved. Coarse host terrain can partly cover the lower garden. [OSM footway](https://www.openstreetmap.org/way/101775693) · [Placement report](placement-report.json)

```powershell
node content/worldgen/source/places/sv/sv8/mini_israel_king_david_hotel/models/generate-king-david-exhibit.mjs
node packages/worldgen/scripts/import-structure-models.mjs --ids=mini_israel_king_david_hotel
node packages/tooling/scripts/generate-landmark-lods.mjs --ids=mini_israel_king_david_hotel
```

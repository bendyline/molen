# Woodshed — Yasnaya Polyana

![Molen preview](preview.png)

Generic estate woodshed: weathered vertical-board walls on a low stone footing under a green sheet-metal lean-to roof, with a plank double door on the front and a slatted vent in each end wall.

## Evidence and reconstruction

Published dimensions and reconstructed details are separated in spec.json. Primary references:

- [Reference](https://www.ypmuseum.ru/object/lednik-belaya-kuhnya-drovyanoy-saray)
- [Reference](https://commons.wikimedia.org/wiki/File:%D0%91%D0%B5%D0%BB%D0%B0%D1%8F_%D0%9A%D1%83%D1%85%D0%BD%D1%8F,%D0%AF%D1%81%D0%BD%D0%B0%D1%8F_%D0%BF%D0%BE%D0%BB%D1%8F%D0%BD%D0%B0.jpg)
- [Reference](https://commons.wikimedia.org/wiki/File:%D0%A5%D0%BE%D0%B7%D1%8F%D0%B9%D1%81%D1%82%D0%B2%D0%B5%D0%BD%D0%BD%D1%8B%D0%B5_%D0%BF%D0%BE%D1%81%D1%82%D1%80%D0%BE%D0%B9%D0%BA%D0%B8_-_%D0%9A%D1%83%D1%85%D0%BD%D1%8F.jpg)

Original mesh with shared standing-seam metal, vertical timber and weathered stone surfaces. The form is a generic estate woodshed; no photograph of the shed sets its geometry.

## Model and axes

804 triangles; 1,608 vertices; 3 material groups; 70,032 bytes. Native bounds: -3.300, -0.500, -2.300 to 3.300, 3.248, 2.300. Source hash: `sha256:e4741229395e8385586f365c369c86b6743b1a273d17591134f13578b3444a72`.

{"x":"Long axis on the OSM Tolstoy House grid, toward bearing 51°","y":"Up","z":"Door front toward bearing 141° (a convention)"}

The museum lists the woodshed with the White Kitchen and icehouse as one service group and says it held the firewood for the house. No open source maps or shows the shed, so its position is withdrawn to an approximate locality (rounded to 0.001°), as for the White Kitchen and icehouse; its long axis follows the estate grid of the mapped OSM Tolstoy House (way 99697450, 51°/231°), with the door side toward 141° by convention. The native PMTiles lacks the shed outline and supplies independent path and building context. The stone sill is raised 0.17 m from the terrain-relative center sample. The foundation reaches below the archived standard terrain at all four corners. The model leaves the native terrain, path and nearby buildings intact.

## Reproduce

Run `node content/worldgen/source/places/uc/ucd/woodshed_yasnaya_polyana/models/generate-woodshed.mjs --ids=woodshed_yasnaya_polyana` (or add `--check`). The generator preserves manually edited masters by checking their baseline hashes. Import through the standard authored-model workflow with optimization disabled; then capture all QA cameras, including shared-surface views.

## Pending work

- Location is an approximate locality and orientation follows the OSM house grid; neither is measured, and the door side is a convention. No open photograph or plan of the shed is known, so its form, footprint and heights are a generic estate woodshed (6 × 4 m board shed, 12° lean-to roof from a 2.2 m back eave, plank double door, slatted end vents), not the real building.
- The interior, rear details and exact terrain levels are approximate.

This bundle follows the medium-fi standard. Medium-fi appearance and geographic fit are reviewed separately. Hash-bound visual acceptance is recorded separately after capture inspection.

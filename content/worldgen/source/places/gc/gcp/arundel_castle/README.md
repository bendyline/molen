# Arundel Castle

![Molen preview](preview.png)

Current Arundel Castle exterior: hollow Norman shell keep on its artificial motte, medieval northern curtain and gate defenses, open residential quadrangle with Gothic window rhythm, corbelled round towers, slate pitched roofs and chimneys.

## Evidence and reconstruction

Published dimensions and reconstructed details are separated in spec.json. Primary references:

- [Reference](https://api.openstreetmap.org/api/0.6/map?bbox=-0.5580,50.8543,-0.5500,50.8591)
- [Reference](https://api.openstreetmap.org/api/0.6/relation/1118816/full)
- [Reference](https://www.arundelcastle.org/explore/)
- [Reference](https://www.arundelcastle.org/)
- [Reference](https://www.arundelcastle.org/wp-content/uploads/2019/11/arundel-castle-set-on-a-hill.jpg)
- [Reference](https://www.visitengland.com/sites/ve/files/styles/page_header_ve_sm/public/lookatmedam/4364f7fe-54d0-40f6-afc2-181bcf4c191dl.jpg?h=14a770de&itok=EOBatrcD)
- [Reference](https://www.arundelcastle.org/wp-content/uploads/2019/09/castle-exterior-1.jpg)
- [Reference](https://historicengland.org.uk/listing/the-list/list-entry/1012500)
- [Reference](https://historicengland.org.uk/listing/the-list/list-entry/1027926)

Six existing shared 256-square stone, slate, timber and gravel graphs; flat glass and earthwork lawn. Metric repeats and linear tints. No embedded/new image, downloaded mesh or photo texture.

## Model and axes

16,882 triangles; 50,646 vertices; 8 material groups; 2,030,396 bytes. Native bounds: -84.118, -7.847, -143.882 to 123.611, 38.650, 129.202. Source hash: `sha256:398e052708d30d3c269257deb95ddc1b94e1a034a1866231d597ef00859b6778`.

{"up":"+Y","longitudinal":"Long castle axis is NW/SE. Native +X east, +Z south; authoring major-axis rotation is baked into vertices, runtime heading 0.","origin":"Site anchor; Y0 stands at 22.0 m above sea level."}

The mapped castle outline, its courtyard and the keep (OpenStreetMap relation/1118816, way/1421681564) set position and heading. Zero stands at 22.0 m above sea level: the quadrangle court then lies at 28.0 m and the top of the motte at 46.6 m, where the open Environment Agency 1 m lidar has them (27.7 to 28.4 m and 46.5 m). The northern ward follows the same survey about 7 m higher (35 m), with its banks of 39 to 43 m on which the curtain walls stand; the wall feet go below the lowest bare ground within 5 m (lidar-ground.json). The hill itself, the ditch around the motte and the slope to the river side are a site grade from the survey. Eaves, towers and gate sections are estimates from photographs; the barbican stands on the ward bank, not on the drive through the ditch.

## Reproduce

Run `node packages/worldgen/scripts/generate-signature-towers.mjs --ids=arundel_castle` (or add `--check`). The generator preserves manually edited masters by checking their baseline hashes. Import through the standard authored-model workflow with optimization disabled; then capture all QA cameras, including shared-surface views.

## Pending work

- Fitted to the mapped outline, photographs and open lidar heights, not to a measured survey of the masonry or thresholds.
- Detailed original master and recipe preserved; the derivative sets the motte to the surveyed 18.6 m above the court and lets the northern ward follow the ground. Keep, Gothic residential details and restored fixtures remain interpreted; interiors and collision excluded.
- Five common limestone/rubble/slate/wood/aggregate graphs plus explicit glass/lawn color slots, zero embedded images. Bounded artificial motte retained; the hill is a terrain grade, vegetation excluded.
- The mapped castle and keep outlines are removed in the viewer; physical-device timing unmeasured.

This bundle follows the medium-fi standard. Medium-fi appearance and geographic fit are reviewed separately. Hash-bound visual acceptance is recorded separately after capture inspection.

## Additional geographic data

© OpenStreetMap contributors; Historic England; Arundel Castle Trustees; VisitEngland.

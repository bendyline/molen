# Beaumaris Castle

![Molen preview](preview.png)

Present-day roofless concentric castle:six squat inner towers,twin-D gatehouses,five north-hall openings,lower outer tower circuit,offset sea gate,low unfinished foundations and moat/dock study.

## Evidence and reconstruction

Published dimensions and reconstructed details are separated in spec.json. Primary references:

- [Reference](https://cadw.gov.wales/visit/places-to-visit/beaumaris-castle?lang=en)
- [Reference](https://cadw.gov.wales/media/1099)
- [Reference](https://cadw.gov.wales/beaumaris-castle-access-guide)
- [Reference](https://www.openstreetmap.org/way/48296427)

No third-party geometry, photograph or bitmap texture is embedded. Shared surface graphs come from the central library; vertex tints carry model colors. Glazing uses PBR materials; transparent surfaces are declared per model.

## Model and axes

6,111 triangles; 18,333 vertices; 4 material groups; 736,164 bytes. Native bounds: -59.973, -2.600, -77.918 to 56.527, 17.600, 72.900. Source hash: `sha256:16073edc175e2df456fd6793fafb2a20dac57ec13e323e0aa0d7ac280995eac0`.

{"up":"+Y","longitudinal":"+Z toward the sea gate and dock","lateral":"+X across the inner ward toward the chapel tower","origin":"Site anchor; Y0 stands at 4.6 m above sea level."}

The mapped castle outline with its dock (OpenStreetMap way/48296427) sets position and heading. Zero stands at 4.6 m above sea level, so that the lawn of both wards lies at 5.2 m, where the open Welsh Government 1 m lidar has it (5.0 to 5.3 m). The curtain walls and towers go down below the ground outside, into the moat where they stand in it (lidar-ground.json). The viewer draws the mapped moat at its surveyed level of about 4.0 m; the moat pieces of the model lie 0.3 m under that water and show only where no map water is drawn. The town ground, 2 to 3.5 m too high in the open elevation data, is a site grade from the same survey. The dry moat in the east stays dry; the timber crossing at the sea gate and the wall heights are estimates.

## Reproduce

Run `node packages/worldgen/scripts/generate-signature-towers.mjs --ids=beaumaris_castle` (or add `--check`). The generator preserves manually edited masters by checking their baseline hashes. Import through the standard authored-model workflow with optimization disabled; then capture all QA cameras, including shared-surface views.

## Pending work

- Fitted to the mapped outline, photographs and open lidar heights, not to a measured survey of the masonry or thresholds.
- Original detailed architectural master/recipe preserved; the derivative sets the wards at their surveyed level and leads the wall feet down below the ground outside.
- Roofless squat towers, twin-D gatehouses, five north-hall openings, lower outer ring, sea gate and low unfinished foundations retain identity. Fine openings and wall/tower dimensions reconstructed.
- The moat in the viewer is the mapped water at its surveyed level; the opaque pieces in the model are only approximate strips under it. Eastern former moat stays dry.
- Lost roofs/unbuilt stories, coast/town walls, demolished mill, trees, visitor center, modern fixtures and interiors excluded. The mapped castle buildings (relations 1720376 and 1720377) are removed in the viewer.
- Three common material graphs and local grass/water color slot; zero embedded images. Physical-device timing pending.

This bundle follows the medium-fi standard. Medium-fi appearance and geographic fit are reviewed separately. Hash-bound visual acceptance is recorded separately after capture inspection.

## Additional geographic data

© OpenStreetMap contributors;Cadw,Welsh Government architectural references.

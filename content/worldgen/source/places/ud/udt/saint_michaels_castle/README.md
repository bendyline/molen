# Saint Michael's Castle

![Molen preview](shots/shared/angle-0.png)

Current Saint Michael’s Castle: rounded near-square salmon exterior around an open octagonal court and two triangular service courts, low green roofs, gold church spire and separate river dome/lantern, monumental south pediment/obelisks, north colonnade/balcony/stair and physically open mapped south entrance.

## Evidence and reconstruction

Published dimensions and reconstructed details are separated in spec.json. Primary references:

- [Reference](https://api.openstreetmap.org/api/0.6/map?bbox=30.3358,59.9397,30.3393,59.9413)
- [Reference](https://rusmuseum.ru/museums/mikhailovsky-castle/)
- [Reference](https://rusmuseum.ru/upload/iblock/ea6/rxyi4rfqjs1728ihlakacrjz0gwe3lna.webp)
- [Reference](https://rusmuseum.ru/upload/iblock/524/4pjmil9zp44n4xeisumxuicgqbh3cs64.webp)
- [Reference](https://rusmuseum.ru/upload/iblock/fb2/a9xm75pkbsv1w9850ygrw7rxqki128wb.webp)
- [Reference](https://upload.wikimedia.org/wikipedia/commons/8/84/Saint_Michael%27s_Castle_Courtyard.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original)
- [Reference](https://upload.wikimedia.org/wikipedia/commons/5/54/RUS-2016-Aerial-SPB-St_Michael%27s_Castle_02.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original)
- [Reference](https://upload.wikimedia.org/wikipedia/commons/b/bb/%D0%9C%D0%B8%D1%85%D0%B0%D0%B9%D0%BB%D0%BE%D0%B2%D1%81%D0%BA%D0%B8%D0%B9_%D0%B7%D0%B0%D0%BC%D0%BE%D0%BA_2.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original)

Six existing shared256-square graphs, linear tints and central metric repeats. Flat glass. No embedded/new image, photo texture, downloaded mesh or printed drawing trace.

## Model and axes

22,243 triangles; 66,729 vertices; 7 material groups; 2,673,408 bytes. Native bounds: -60.979, -23.800, -69.966 to 73.439, 35.400, 66.903. Source hash: `sha256:eaec21332974b0c0a59d45e8531445d27139ddf4ddb697f2f2c60a88717967d9`.

{"up":"+Y","front":"Main entrance faces roughly south-southeast; native +X east and +Z south","longitudinal":"All horizontal map angles baked into East/South geometry; heading0","origin":"Site anchor; Y0 standard PMTiles working datum."}

Keep the terrain opening inside the mapped palace wings of OSM relation 238571. Use an inset octagon beneath the paved court and a 2 m skirt below adjoining ground, leaving the south moat, bridge and rivers outside the opening. The paving stands at model Y -21.15 m, the central court at -20.92 m. Heights are estimated for the surrounding terrain.

## Reproduce

Run `node packages/worldgen/scripts/generate-signature-towers.mjs --ids=saint_michaels_castle` (or add `--check`). The generator preserves manually edited masters by checking their baseline hashes. Import through the standard authored-model workflow with optimization disabled; then capture all QA cameras, including shared-surface views.

## Pending work

- Approximate current exterior and fit from inspected entrance picture and standard viewer PMTiles; no bespoke survey or exact thresholds.
- Detailed original master/hash/recipe preserved. Spire/dome profiles, columns, inscriptions and restoration details are interpreted; interiors and collision excluded.
- Six common graphs plus explicit glass color slot; zero embedded images. A reversible bounded ground opening and authored paved apron suppress the PMTiles mound under the palace; adjacent raw PMTiles terrain is retained. Actual urban ground datum is not surveyed.
- Footprint replacement remains off; physical-device timing unmeasured.

This bundle follows the medium-fi standard. Medium-fi appearance and geographic fit are reviewed separately. Hash-bound visual acceptance is recorded separately after capture inspection.

## Additional geographic data

© OpenStreetMap contributors; State Russian Museum; Alex Florstein Fedorov, Andrew Shiva (Godot13), and Nadezhda Pivovarova/Wikimedia Commons.

# Conwy Castle

![Molen preview](preview.png)

Present-day roofless Conwy Castle: eight open round towers, four tall inner-ward stair turrets, bent south hall range, paired open wards and low end barbicans.

## Evidence and reconstruction

Published dimensions and reconstructed details are separated in spec.json. Primary references:

- [Reference](https://cadw.gov.wales/visit/places-to-visit/castell-conwy)
- [Reference](https://cadwpublic-api.azurewebsites.net/reports/listedbuilding/FullReport?id=3250)
- [Reference](https://cadwpublic-api.azurewebsites.net/reports/sam/FullReport?id=3411&lang=en)
- [Reference](https://commons.wikimedia.org/wiki/File:Conwy_Castle_plan.jpg)
- [Reference](https://cadw.gov.wales/more-about-castell-conwy)
- [Reference](https://www.openstreetmap.org/way/52467063)

No third-party geometry, photograph or bitmap texture is embedded. Shared surface graphs come from the central library; vertex tints carry model colors. Glazing uses PBR materials; transparent surfaces are declared per model.

## Model and axes

12,156 triangles; 36,468 vertices; 5 material groups; 1,461,976 bytes. Native bounds: -60.800, -14.927, -29.480 to 60.800, 31.500, 29.480. Source hash: `sha256:c027170fd78acf26b68bc61c5a39a596c47b8fc0cacd42ed896b39a12a3f1695`.

{"up":"+Y","longitudinal":"+X east, about 4.26 degrees north of east","front":"+X river barbican; -X western town entrance","origin":"Site anchor; Y0 stands at 17.5 m above sea level."}

The mapped castle outline (OpenStreetMap way/52467063) sets position and heading. Zero stands at 17.5 m above sea level, so that the tower tops come out at 41 to 42 m, where the open Welsh Government 1 m lidar has them (40.0 to 41.7 m). The wall feet follow the bare ground of the same survey (lidar-ground.json) down to the lowest point within 7 m, and the rock under the castle is a site grade from it. Both wards share one floor at 21 m; the survey has 25 to 26 m in the outer ward, 23 to 24 m in the inner ward and 21 m in the east barbican. The western town entry and the river barbican stay approximate.

## Reproduce

Run `node packages/worldgen/scripts/generate-signature-towers.mjs --ids=conwy_castle` (or add `--check`). The generator preserves manually edited masters by checking their baseline hashes. Import through the standard authored-model workflow with optimization disabled; then capture all QA cameras, including shared-surface views.

## Pending work

- Fitted to the mapped outline, photographs and open lidar heights, not to a measured survey of the masonry or thresholds.
- Detailed original Conwy geometry and recipe remain preserved. The independent derivative adjusts working datum and bounded foundation contact.
- Eight open towers, four stair turrets, paired roofless wards and bent hall range provide identity. Openings, copings, wall scars, platforms and internal partitions remain approximate.
- Both wards share one floor level although the real outer ward lies about 2 m above the inner one. The rock is a terrain grade, not part of the model. Navigable interiors, town walls and the adjacent bridges are not included.
- Four common material graphs and local foliage tint; no embedded texture images. Physical-device timing and continuous-motion shimmer remain pending.

This bundle follows the medium-fi standard. Medium-fi appearance and geographic fit are reviewed separately. Hash-bound visual acceptance is recorded separately after capture inspection.

## Additional geographic data

© OpenStreetMap contributors, ODbL-1.0. Cadw plan: Crown copyright, Open Government Licence v1.0. Current Cadw photographs used as visual references only.

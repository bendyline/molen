# 2024 Tesla Model Y

![Molen preview](preview.png)

Long Range AWD (original body); suv. Reference interpretation for Molen, with polygonal bodywork, wheel openings, lamp assemblies, cabin furniture and steering controls.

Authoring envelope: 4.751 × 1.921 × 1.624 m (body, excluding mirrors); wheelbase 2.89 m. Rounded visual targets, not a certified engineering reconstruction. The recipe records the selected year/body and editable proportions. Trim details and dashboard graphics are simplified; handling is gameplay tuning, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=tesla-model-y-2024`. Import using the source manifest's asset ID, then capture using `packages/entities/scripts/capture-fleet.mjs --ids=tesla-model-y-2024`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

Reference sources (manufacturer design/specification context; not every authored dimension is independently measured):
- [Manufacturer reference](https://www.tesla.com/ownersmanual/model3/en_lt/GUID-56562137-FC31-4110-A13C-9A9FC6657BF0.html)

Bulk current renders belong in ignored `shots/`; batch validation is recorded in `content/entities/US-VEHICLE-REVIEW.md`.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [2022 Tesla Model Y Long Range AWD Front](https://commons.wikimedia.org/wiki/File:2022_Tesla_Model_Y_Long_Range_AWD_Front.jpg) — Vauxford, CC BY-SA 4.0 (front three-quarter)
- [2022 Tesla Model Y Long Range AWD Rear](https://commons.wikimedia.org/wiki/File:2022_Tesla_Model_Y_Long_Range_AWD_Rear.jpg) — Vauxford, CC BY-SA 4.0 (rear three-quarter)
- [Moscow, Tesla white, Sept 2025 01](https://commons.wikimedia.org/wiki/File:Moscow,_Tesla_white,_Sept_2025_01.jpg) — Retired electrician, CC0 (side profile, Pearl White with aero covers)
- [Tesla Model 3 DCA 08 2018 0269](https://commons.wikimedia.org/wiki/File:Tesla_Model_3_DCA_08_2018_0269.jpg) — Mariordo (Mario Roberto Durán Ortiz), CC BY-SA 4.0 (dashboard shared with the 2020–24 Model Y)

## Coachwork (2026-12-22)

`packages/entities/scripts/road/cars/tesla-model-y-2024.mjs` draws one unbroken arc from hood to tail, a closed nose with a low slot, leaf-shaped lamps, corner vents, a window outline that ends in a point, a lip across the tail and a small camera wedge behind the front wheel. The cabin has a bare shelf dash with one centre screen, shell seats and a low console. The lamp graphics are simplified, and the glass roof is drawn as dark panels. Section shapes were matched by eye to the photos listed above.

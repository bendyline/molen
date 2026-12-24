# 2020 Hyundai Veloster

![Molen preview](preview.png)

Turbo asymmetric three-door; hatchback. Original polygonal reference interpretation for close-view driving.

Rounded authoring envelope: 4.24 × 1.8 × 1.395 m, excluding mirrors and rear spare; wheelbase 2.65 m. Geometry includes actual wheel openings, hollow cabin, seats, controls, mirrors, wipers, lamps and separate wheel/caliper transforms. Model-specific proportions and features are editable in models/recipe.json.

[Reference context](https://www.hyundainews.com/models/hyundai-veloster-2019-veloster_turbo) — manufacturer material, including archived brochures where necessary. Sources establish generation/design context; not every authored dimension or trim detail is independently measured. No downloaded geometry or bitmap textures. Dashboard graphics and handling are simplified for play. 

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=hyundai-veloster-2020. Import the resulting GLB using the source manifest ID. Capture: node packages/entities/scripts/capture-fleet.mjs --ids=hyundai-veloster-2020. The shared generator is packages/entities/scripts/road-vehicle-geometry.mjs. Bulk renders stay in ignored shots/; see content/entities/VARIETY-VEHICLE-REVIEW.md for batch evidence.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [File:2019 Hyundai Veloster 1.6T, front 11.9.19.jpg](https://commons.wikimedia.org/wiki/File:2019_Hyundai_Veloster_1.6T,_front_11.9.19.jpg) — Kevauto, CC BY-SA 4.0 (front three-quarter)
- [File:2019 Hyundai Veloster 1.6T, rear 11.9.19.jpg](https://commons.wikimedia.org/wiki/File:2019_Hyundai_Veloster_1.6T,_rear_11.9.19.jpg) — Kevauto, CC BY-SA 4.0 (rear three-quarter)
- [File:18 Hyundai Veloster (JS) side.jpg](https://commons.wikimedia.org/wiki/File:18_Hyundai_Veloster_%28JS%29_side.jpg) — Benespit, CC BY-SA 4.0 (side / rear three-quarter)
- [File:18 Hyundai Veloster (JS) front.jpg](https://commons.wikimedia.org/wiki/File:18_Hyundai_Veloster_%28JS%29_front.jpg) — Benespit, CC BY-SA 4.0 (front)
- [File:2021 Hyundai Veloster 2.0 Cobalt Eclipse interior view in Brunei.jpg](https://commons.wikimedia.org/wiki/File:2021_Hyundai_Veloster_2.0_Cobalt_Eclipse_interior_view_in_Brunei.jpg) — AIMHO'S REBELLION 8490s, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

The body follows its own module, `packages/entities/scripts/road/cars/hyundai-veloster-2020.mjs`: a low roof over wide rear haunches, one long door on the driver's side and two shorter doors on the other, each with its own window posts and handles. The black rear pillars carry the hatch glass round to the sides; they are opaque, not glass. The front mouth is a plain six-sided opening with level slats, and the badges are blank rings. Heights and curves are read from the photos above, not measured.

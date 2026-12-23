# 2012 Nissan Leaf

![Molen preview](preview.png)

SL, first generation; hatchback. Original polygonal reference interpretation for close-view driving.

Rounded authoring envelope: 4.445 × 1.77 × 1.55 m, excluding mirrors and rear spare; wheelbase 2.7 m. Geometry includes actual wheel openings, hollow cabin, seats, controls, mirrors, wipers, lamps and separate wheel/caliper transforms. Model-specific proportions and features are editable in models/recipe.json.

[Reference context](https://usa.nissannews.com/en-US/releases/nissan-to-launch-all-electric-leaf-as-upgraded-2012-model-in-new-u-s-markets) — manufacturer material, including archived brochures where necessary. Sources establish generation/design context; not every authored dimension or trim detail is independently measured. No downloaded geometry or bitmap textures. Dashboard graphics and handling are simplified for play. 

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=nissan-leaf-2012. Import the resulting GLB using the source manifest ID. Capture: node packages/entities/scripts/capture-fleet.mjs --ids=nissan-leaf-2012. The shared generator is packages/entities/scripts/road-vehicle-geometry.mjs. Bulk renders stay in ignored shots/; see content/entities/VARIETY-VEHICLE-REVIEW.md for batch evidence.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [Red Nissan Leaf in Norway (front)](https://commons.wikimedia.org/wiki/File:Red_Nissan_Leaf_in_Norway_(front).jpg) — Fiver, der Hellseher, CC BY-SA 4.0 (front)
- [Red Nissan Leaf in Norway (side)](https://commons.wikimedia.org/wiki/File:Red_Nissan_Leaf_in_Norway_(side).jpg) — Fiver, der Hellseher, CC BY-SA 4.0 (side profile)
- [Nissan Leaf rent‐a‐car Rear-Left](https://commons.wikimedia.org/wiki/File:Nissan_Leaf_rent%E2%80%90a%E2%80%90car_Rear-Left.JPG) — Tsukuba2000, CC BY-SA 3.0 (rear three-quarter)
- [Dashboard-Nissan-Leaf](https://commons.wikimedia.org/wiki/File:Dashboard-Nissan-Leaf.jpg) — Gereon Meyer, CC BY-SA 3.0 (dashboard)

## Coachwork (2026-12-22)

The body follows its own module, `packages/entities/scripts/road/cars/nissan-leaf-2012.mjs`: a long arched cab, clear headlamps laid back along the wings, a plain nose with a charge lid and tall pale tail lamps that continue up beside the rear glass. The charge lid carries a blank ring in place of the badge. The headlamps lie nearly flush, where the car's stand up as ridges. The front overhang (0.92 m) is estimated from the side photo above.

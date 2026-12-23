# 2008 Honda Element

![Molen preview](preview.png)

EX four-door; suv. Original polygonal reference interpretation for close-view driving.

Rounded authoring envelope: 4.326 × 1.816 × 1.788 m, excluding mirrors and rear spare; wheelbase 2.576 m. Geometry includes actual wheel openings, hollow cabin, seats, controls, mirrors, wipers, lamps and separate wheel/caliper transforms. Model-specific proportions and features are editable in models/recipe.json.

[Reference context](https://hondanews.com/en-US/releases/release-2ec052cb18da3c3c8f3ee3004c34bdfa-2008-honda-element-specifications) — manufacturer material, including archived brochures where necessary. Sources establish generation/design context; not every authored dimension or trim detail is independently measured. No downloaded geometry or bitmap textures. Dashboard graphics and handling are simplified for play. 

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=honda-element-2008. Import the resulting GLB using the source manifest ID. Capture: node packages/entities/scripts/capture-fleet.mjs --ids=honda-element-2008. The shared generator is packages/entities/scripts/road-vehicle-geometry.mjs. Bulk renders stay in ignored shots/; see content/entities/VARIETY-VEHICLE-REVIEW.md for batch evidence.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [File:2008 Honda Element EX, front left, 07-25-2026.jpg](https://commons.wikimedia.org/wiki/File:2008_Honda_Element_EX,_front_left,_07-25-2026.jpg) — 2001FordRangerXLT, CC BY-SA 4.0 (front three-quarter)
- [File:2008HondaElementEX.jpg](https://commons.wikimedia.org/wiki/File:2008HondaElementEX.jpg) — Slungsolow, CC BY-SA 3.0 (side profile)
- [File:Honda Element rear 20080320.jpg](https://commons.wikimedia.org/wiki/File:Honda_Element_rear_20080320.jpg) — Rudolf Stricker, CC BY-SA 3.0 (rear three-quarter, pre-facelift)
- [File:Honda Element front 20080320.jpg](https://commons.wikimedia.org/wiki/File:Honda_Element_front_20080320.jpg) — Rudolf Stricker, CC BY-SA 3.0 (front three-quarter, pre-facelift)
- [File:2008HondaElement DoorsAjar.jpg](https://commons.wikimedia.org/wiki/File:2008HondaElement_DoorsAjar.jpg) — Slungsolow, CC BY-SA 3.0 (cabin and clamshell doors)

## Coachwork (2026-12-22)

The body follows its own module, `packages/entities/scripts/road/cars/honda-element-2008.mjs`: an upright box whose roof steps up over the cargo bay, a grey cap with its own leading edge that runs down to the head of the quarter window. Bumpers, sills and roof are drawn in unpainted grey; the fenders are body colour, as on the 2008 EX in the photos (many earlier cars had grey ones). The height of the step is estimated from the side photo. The rear photo shows an earlier car, so the body-colour lower tailgate is an assumption, and the doors do not open.

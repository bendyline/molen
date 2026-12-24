# 2007 Hummer H3

![Molen preview](preview.png)

Base SUV; offroad. Original polygonal reference interpretation for close-view driving.

Rounded authoring envelope: 4.49 × 1.897 × 1.872 m, excluding mirrors and rear spare; wheelbase 2.842 m. Geometry includes actual wheel openings, hollow cabin, seats, controls, mirrors, wipers, lamps and separate wheel/caliper transforms. Model-specific proportions and features are editable in models/recipe.json.

[Reference context](https://files.directechs.com/directwirebrochures/brochure2262_0.pdf) — manufacturer material, including archived brochures where necessary. Sources establish generation/design context; not every authored dimension or trim detail is independently measured. No downloaded geometry or bitmap textures. Dashboard graphics and handling are simplified for play. 

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=hummer-h3-2007. Import the resulting GLB using the source manifest ID. Capture: node packages/entities/scripts/capture-fleet.mjs --ids=hummer-h3-2007. The shared generator is packages/entities/scripts/road-vehicle-geometry.mjs. Bulk renders stay in ignored shots/; see content/entities/VARIETY-VEHICLE-REVIEW.md for batch evidence.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [File:Hummer H3 front 20070518.jpg](https://commons.wikimedia.org/wiki/File:Hummer_H3_front_20070518.jpg) — Rudolf Stricker, CC BY-SA 3.0 (front three-quarter)
- [File:Hummer H3 rear 20070518.jpg](https://commons.wikimedia.org/wiki/File:Hummer_H3_rear_20070518.jpg) — Rudolf Stricker, CC BY-SA 3.0 (rear three-quarter)
- [File:Hummer H3, Bangladesh. (38362789992).jpg](https://commons.wikimedia.org/wiki/File:Hummer_H3,_Bangladesh._%2838362789992%29.jpg) — Shadman Samee from Dhaka, Bangladesh, CC BY-SA 2.0 (side)
- [File:Hummer H3 Dash.jpg](https://commons.wikimedia.org/wiki/File:Hummer_H3_Dash.jpg) — Enrico Stirl (Germaneon), CC BY-SA 3.0 (dashboard)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/hummer-h3-2007.mjs`: tall slab sides with three small painted-in windows, broad squared arch panels in body colour, square lamps beside a flat bright panel, tall narrow tail lamps and the spare on an upright tail. The bright panel is made generic: it has nine short slots, not the maker's count, and no lettering. The arch panels, window sizes and cabin are estimated from the photographs.

# 2011 Saab 9-3 SportCombi

![Molen preview](preview.png)

2.0T wagon; wagon. Original polygonal reference interpretation for close-view driving.

Rounded authoring envelope: 4.67 × 1.8 × 1.498 m, excluding mirrors and rear spare; wheelbase 2.675 m. Geometry includes actual wheel openings, hollow cabin, seats, controls, mirrors, wipers, lamps and separate wheel/caliper transforms. Model-specific proportions and features are editable in models/recipe.json.

[Reference context](https://xr793.com/wp-content/uploads/2020/06/2011-Saab-Full-Line.pdf) — manufacturer material, including archived brochures where necessary. Sources establish generation/design context; not every authored dimension or trim detail is independently measured. No downloaded geometry or bitmap textures. Dashboard graphics and handling are simplified for play. 

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=saab-9-3-sportcombi-2011. Import the resulting GLB using the source manifest ID. Capture: node packages/entities/scripts/capture-fleet.mjs --ids=saab-9-3-sportcombi-2011. The shared generator is packages/entities/scripts/road-vehicle-geometry.mjs. Bulk renders stay in ignored shots/; see content/entities/VARIETY-VEHICLE-REVIEW.md for batch evidence.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [Saab 9-3 SportCombi Facelift front](https://commons.wikimedia.org/wiki/File:Saab_9-3_SportCombi_Facelift_front.JPG) — M 93, CC BY-SA 3.0 (front three-quarter)
- [Saab 9-3 SportCombi Facelift rear](https://commons.wikimedia.org/wiki/File:Saab_9-3_SportCombi_Facelift_rear.JPG) — M 93, CC BY-SA 3.0 (rear three-quarter)
- [Saab 9-3 SportCombi II 2.0t BioPower Aero Facelift front 20100824](https://commons.wikimedia.org/wiki/File:Saab_9-3_SportCombi_II_2.0t_BioPower_Aero_Facelift_front_20100824.jpg) — M 93, Attribution (front three-quarter)
- [Saab 9-3 SportCombi II 2.0t BioPower Aero Facelift rear 20100824](https://commons.wikimedia.org/wiki/File:Saab_9-3_SportCombi_II_2.0t_BioPower_Aero_Facelift_rear_20100824.jpg) — M 93, Attribution (rear three-quarter)
- [Saab 9-3X (side)](https://commons.wikimedia.org/wiki/File:Saab_9-3X_(side).JPG) — Overlaet, CC BY-SA 3.0 (side profile, raised 9-3X on the same body)
- [Saab 9-3 Convertible (2008) interior](https://commons.wikimedia.org/wiki/File:Saab_9-3_Convertible_(2008)_interior.jpg) — Magnus Bäck, Public domain (dashboard)

## Coachwork (2026-12-22)

The body follows its own module, `packages/entities/scripts/road/cars/saab-9-3-sportcombi-2011.mjs`: a clamshell hood whose edge runs along the flank, a rising window line, and clear lamp columns beside a leaning tailgate. The three grille openings are plain ports with level bars, and the badge a blank ring. The profile is read from a photo of the raised 9-3X, which shares the body. The cabin has the dash turned toward the driver and parchment seats; its small switches are simplified.

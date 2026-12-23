# 2017 BMW i3

![Molen preview](preview.png)

94 Ah battery electric; city. Original polygonal reference interpretation for close-view driving.

Rounded authoring envelope: 3.999 × 1.775 × 1.578 m, excluding mirrors and rear spare; wheelbase 2.57 m. Geometry includes actual wheel openings, hollow cabin, seats, controls, mirrors, wipers, lamps and separate wheel/caliper transforms. Model-specific proportions and features are editable in models/recipe.json.

[Reference context](https://www.press.bmwgroup.com/usa/article/detail/T0261023EN_US/model-year-2017-update-information) — manufacturer material, including archived brochures where necessary. Sources establish generation/design context; not every authored dimension or trim detail is independently measured. No downloaded geometry or bitmap textures. Dashboard graphics and handling are simplified for play. 

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=bmw-i3-2017. Import the resulting GLB using the source manifest ID. Capture: node packages/entities/scripts/capture-fleet.mjs --ids=bmw-i3-2017. The shared generator is packages/entities/scripts/road-vehicle-geometry.mjs. Bulk renders stay in ignored shots/; see content/entities/VARIETY-VEHICLE-REVIEW.md for batch evidence.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [File:BMW i3 (side) (1).jpg](https://commons.wikimedia.org/wiki/File:BMW_i3_%28side%29_%281%29.jpg) — Fiver, der Hellseher, CC BY-SA 4.0 (side profile)
- [File:BMW i3 (rear).jpg](https://commons.wikimedia.org/wiki/File:BMW_i3_%28rear%29.jpg) — Rutger van der Maar, CC BY 2.0 (rear three-quarter)
- [File:BMW i3 - Front View.jpg](https://commons.wikimedia.org/wiki/File:BMW_i3_-_Front_View.jpg) — (G)jabz, CC BY 4.0 (front three-quarter, 2018 facelift)
- [File:BMW i3 white front view.jpg](https://commons.wikimedia.org/wiki/File:BMW_i3_white_front_view.jpg) — U-285, CC BY-SA 4.0 (front three-quarter, 2018 facelift)
- [File:The interior of BMW i3.JPG](https://commons.wikimedia.org/wiki/File:The_interior_of_BMW_i3.JPG) — Tokumeigakarinoaoshima, CC0 (dashboard)

## Coachwork (2026-12-22)

The body follows its own module, `packages/entities/scripts/road/cars/bmw-i3-2017.mjs`: one black sweep of hood, roof and tailgate over white panels, a window line that dips at the rear doors, and a narrow slanted rear door. One closed panel with a blue edge stands in for the maker's twin grille, and the lamps are plain bars. The rear doors open from front hinges in the game; on the car they are hinged at the rear. The front photos show the 2018 facelift, so the lower bumper is an estimate. The cabin has a flat shelf dash, thin-shell seats and an open floor between them.

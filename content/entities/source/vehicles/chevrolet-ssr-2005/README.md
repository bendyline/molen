# 2005 Chevrolet SSR

![Molen preview](preview.png)

LS roadster pickup, hardtop raised; pickup. Original polygonal reference interpretation for close-view driving.

Rounded authoring envelope: 4.862 × 1.996 × 1.631 m, excluding mirrors and rear spare; wheelbase 2.946 m. Geometry includes actual wheel openings, hollow cabin, seats, controls, mirrors, wipers, lamps and separate wheel/caliper transforms. Model-specific proportions and features are editable in models/recipe.json.

[Reference context](https://news.chevrolet.com/content/dam/company/no_search/heritage-archive-docs/vehicle-information-kits/chevrolet/2005-Chevrolet-SSR.pdf) — manufacturer material, including archived brochures where necessary. Sources establish generation/design context; not every authored dimension or trim detail is independently measured. No downloaded geometry or bitmap textures. Dashboard graphics and handling are simplified for play. The folding hardtop is fixed in its raised position; no roof animation. 

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=chevrolet-ssr-2005. Import the resulting GLB using the source manifest ID. Capture: node packages/entities/scripts/capture-fleet.mjs --ids=chevrolet-ssr-2005. The shared generator is packages/entities/scripts/road-vehicle-geometry.mjs. Bulk renders stay in ignored shots/; see content/entities/VARIETY-VEHICLE-REVIEW.md for batch evidence.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [Chevrolet SSR.jpg](https://commons.wikimedia.org/wiki/File:Chevrolet_SSR.jpg) — IFCAR, Public domain (front three-quarter, Slingshot Yellow)
- [2005 Chevrolet SSR, front right, 06-15-2024.jpg](https://commons.wikimedia.org/wiki/File:2005_Chevrolet_SSR,_front_right,_06-15-2024.jpg) — MercurySable99, CC BY-SA 4.0 (front three-quarter, side)
- [2005 Chevrolet SSR, rear right, 06-15-2024.jpg](https://commons.wikimedia.org/wiki/File:2005_Chevrolet_SSR,_rear_right,_06-15-2024.jpg) — MercurySable99, CC BY-SA 4.0 (rear three-quarter)
- [Chevrolet SSR (2006) (53767894117).jpg](https://commons.wikimedia.org/wiki/File:Chevrolet_SSR_(2006)_(53767894117).jpg) — Charles from Port Chester, New York (Flickr usf1fan2), CC BY 2.0 (dashboard)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/chevrolet-ssr-2005.mjs`: pontoon fenders standing clear of the doors, a high domed hood, round lamps joined by one bright bar over a slatted mouth, a small domed cab with a D-shaped side window, and round tail lamps. The folding hardtop is raised and fixed. The bar carries no emblem, and the pontoon steps are simplified to flat facets. The cabin has a silver-grey dash with three round dials, a body-colour console and dark seats.

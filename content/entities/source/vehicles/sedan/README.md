# Bendy Sedan

![Molen preview](preview.png)

Portable source bundle for `molen.entities.vehicle.sedan`. Its definition contains the complete resolved vehicle physics, seats, camera/visual bindings, initial state, and behavior-script attachment; it has no dependency on a separate concrete vehicle preset.

- Editable recipe: `models/recipe.json` (shared builder: `packages/entities/scripts/road-vehicle-geometry.mjs`)
- Entity definition: `entity.types.json`
- Behavior: `scripts/interactions.ts`
- Imported output: `assets/molen/entities/vehicle/sedan/asset.json`

`node packages/entities/scripts/generate-fleet.mjs --ids=sedan` builds the road-vehicle recipe into
`models/detailed.glb` (the recipe's declared `output`), which is the imported runtime source. Its
proportions follow a current C-segment three-box sedan (reference: Mazda3 sedan, 2019). The original
boxy `models/source.glb` is kept only as the archived legacy master; nothing builds from it.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [File:Mazda3 SEDAN 20S L Package 2WD (5BA-BPFP) left.jpg](https://commons.wikimedia.org/wiki/File:Mazda3_SEDAN_20S_L_Package_2WD_(5BA-BPFP)_left.jpg) — Tokumeigakarinoaoshima, CC BY-SA 4.0 (side; class proportions only)

## Coachwork (2026-12-22)

The body follows its own module, `packages/entities/scripts/road/cars/sedan.mjs`: a ridged hood down to an oval grille of upright bars, round-ended lamps with two level bars of light, six side windows and a trunk lid that falls gently to a round tail. The face, lamps and window line are a design of their own; the reference photo sets only the class proportions. The cabin has a twin-hooded dash, a slim four-spoke wheel and tan trim with a wood band, all invented for this car.

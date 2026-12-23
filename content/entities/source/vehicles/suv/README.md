# Bendy SUV

![Molen preview](preview.png)

Portable source bundle for `molen.entities.vehicle.suv`. Its definition contains the complete resolved vehicle physics, seats, camera/visual bindings, initial state, and behavior-script attachment; it has no dependency on a separate concrete vehicle preset.

- Editable recipe: `models/recipe.json` (shared builder: `packages/entities/scripts/road-vehicle-geometry.mjs`)
- Body and cabin shapes: `packages/entities/scripts/road/cars/suv.mjs`
- Entity definition: `entity.types.json`
- Behavior: `scripts/interactions.ts`
- Imported output: `assets/molen/entities/vehicle/suv/asset.json`

`node packages/entities/scripts/generate-fleet.mjs --ids=suv` builds the road-vehicle recipe into
`models/detailed.glb` (the recipe's declared `output`), which is the imported runtime source. Its
overall proportions are those of a mid-size two-row crossover SUV (class reference: Ford Edge, 2019);
the design is Bendy's own. The original boxy
`models/source.glb` is kept only as the archived legacy master; nothing builds from it.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [Ford Edge (54123932818)](https://commons.wikimedia.org/wiki/File:Ford_Edge_(54123932818).jpg) — Jason Lawrence from New York, CC BY 2.0 (side profile; class proportions only)

## Coachwork (2026-12-22)

`packages/entities/scripts/road/cars/suv.mjs` gives this house vehicle a design of its own: a cream floating roof on black pillars, one body-colour pillar raked against the glass line, a dark glass rear corner, a light line across the nose that joins two rounded lamps with paired round beams, a slotted mouth, a twin-line tail lamp joined by a band, and dial wheels. The cabin has a shelf dash, a blade of screens, lounge seats and a walk-through console. Only the overall size and class proportions relate to the photo above; no part of the face, the window outline or the lamps follows a real maker's car. The ring and the BENDY lettering on the tail are house marks.

# Bendy Canal Launch

![Molen preview](preview.png)

Original brief: the open boats of Amsterdam's canals, for videos and rides there: a Dutch canal launch (sloep) with quiet electric drive, not a runabout with an outboard (2026-12-14).

Editable recipe: models/recipe.json. Shared engine authoring capability: packages/entities/scripts/fleet-geometry.mjs (`canal-launch`). Regenerate in the engine repository with `node packages/entities/scripts/generate-fleet.mjs --ids=canal-launch`. The recipe owns all concrete values; no sibling bundle supplies data. A recipe may set `cabin: true` for a varnished salon forward (the classic wooden launches), and `trimColor` / `cushionColor`.

Dimensions: 6.6 m long × 2.35 m wide (7 m and 2.5 m over the swim step and rope fender) × 1.3 m nominal height. +Y up, +Z forward; Y=0 is the waterline; draft 0.6 m. A beamy round-bilge hull with a round stem, a thick rope fender all round under the varnished gunwale cap, a gold line on the topsides, cushioned benches round an open cockpit with a table, the helm on a small wooden console aft (the helmsman sits on the side bench), a teak swim step and ladder at the stern, and the Dutch tricolour on a staff at the port quarter. No outboard: a small propeller ahead of the rudder under the stern. Bright polygonal medium-fi style, flat PBR colors, no image textures. Geometry is a stylized generic design, not a licensed make.

Handling: 3.6 m/s at most (Amsterdam's canal speed limit is 7.5 km/h, about 2.1 m/s), gentle thrust and turning, a displacement hull's lateral grip. Supports powered helm controls, deterministic buoyancy and swells, and a helmsman's and five passengers' seats through `@bendyline/molen-kernel/boats`. Ambient traffic follows authored water routes. Boarding points and deck-height exits are owned by entity.types.json. See docs-src/guide/boats.md in the engine repository.

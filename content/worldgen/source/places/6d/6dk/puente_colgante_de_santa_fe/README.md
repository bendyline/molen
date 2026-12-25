# Puente Colgante de Santa Fe

The rebuilt Puente Colgante of Santa Fe, a 309 m Gisclard cable bridge: two red lattice towers with four openings on oval stone-faced river piers, bundles of straight stays running to clamps a few metres above the deck, ties between the clamps and hangers below them, a thin cable from tower head to tower head, a gently crowned two-lane deck with sidewalks passing through the tower posts, two large water pipes hung under the edges, iron railings, and a small steel portal between pale posts at each end.

![Molen preview](preview.png)

Authoring state: **review-in-qa.json**. Current completion evidence is in [qa.json](qa.json) and the [completion ledger](../../../../qualla-structures/batches/qualla-002.PROGRESS.md).

- [Puente Colgante de Santa Fe](https://qualla.com/puente-colgante-de-santa-fe/)

Plan from OpenStreetMap: road way 66986314 and deck outline way 457761492 give the ends at -154.6 m and 154.5 m; pier outlines ways 464092468 and 464094282 and tower outlines ways 464095585 and 464094496 give the tower places at -70.2 m and 84.9 m. +X runs east-southeast from the west bank, +Z south-southwest. The two pylon nodes 4576260557 and 4576260559 lie 3 m further east and were not used: with the outlines, the fitted photograph puts the east end within 1 m of the mapped one, with the nodes it misses by 3 m.

Heights come from the fitted photograph, measured from the top of the river piers: deck 6.8 m at the towers and 7.45 m at mid-span, crossbeams at 15, 25 and 36 m, tower heads 36.9 m, water 3.2 m below the pier top on that day. The pier top is set at -3.2 m, about a metre above the open terrain of the lagoon, so that the ends of the deck come within 3 m of the ground on both banks. The terrain is not a surveyed water level.

Tower heights, crossbeams, deck crown and cable points come from one photograph with a fitted camera and are good to a few percent. The number of wires in a bundle, the lacing pattern, railing, lamps and the underside are simplified.

The side-span cable points beyond the second from each tower are partly hidden in the photographs and follow the pattern of the main span. The backstays end on the wing walls; the real ones run further into the bank.

The parallel road bridge, the water, banners and decorative lighting are not modelled.

Build: `node packages/worldgen/scripts/generate-authored-places.mjs --ids=puente_colgante_de_santa_fe`. Add `--check` to verify exact regeneration. 37370 triangles; 5 materials; no embedded photographs.

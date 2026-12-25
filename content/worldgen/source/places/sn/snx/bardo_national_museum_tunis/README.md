# Bardo National Museum (Tunis)

Bardo National Museum in Tunis with the white historic palace and blue projecting bays, open garden arcade and attached contemporary wing.

![Molen preview](preview.png)

Authoring state: **review-in-qa.json**. Current completion evidence is in [qa.json](qa.json) and the [completion ledger](../../../../qualla-structures/batches/qualla-003.PROGRESS.md).

- [Bardo National Museum](https://qualla.com/bardo-national-museum-tunis/)

The overall mapped envelope is controlling. The exact old and new boundary, the roof heights of the palace, courtyard and skylight placement, porch dimensions, rear elevations and the depth of the foundation are estimated.

The contemporary wing follows the mapped geometry, written building descriptions, a published section drawing and satellite laser returns from its roof, 12.6 to 13.5 m above the garden. No photograph of it was used.

Only the museum exterior is represented. The adjacent Assembly, Bey’s Mosque, sculpture, inscriptions, public art, landscape and interiors are outside the modeled scope.

The museum stands at 22.0 m, the level of the garden before the arcade, measured by satellite laser. The open elevation data hold the palace roofs as a hill there, so the ground around it is graded. The model takes the place of the mapped building.

Build: `node content/worldgen/source/places/sn/snx/bardo_national_museum_tunis/models/generate-bardo-national-museum-tunis.mjs`. Add `--check` to verify exact regeneration. 6032 triangles; 6 materials; no embedded photographs.

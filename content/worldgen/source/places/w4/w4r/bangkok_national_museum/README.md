# Bangkok National Museum

Bangkok National Museum’s surviving Front Palace compounds on one level court, with stepped Thai roofs: the white throne hall Siwamokkhaphiman with its arched portal, the Buddhaisawan Chapel inside a ring of white pillars, the timber Red House behind its open verandah, the audience hall with its columned porch, the white half-timbered chariot halls, the connected Phra Wiman residences and later exhibition halls.

![Molen preview](preview.png)

Authoring state: **review-in-qa.json**. Current completion evidence is in [qa.json](qa.json) and the [completion ledger](../../../../qualla-structures/batches/qualla-003.PROGRESS.md).

- [Bangkok National Museum](https://qualla.com/bangkok-national-museum/)

The native map defines each building footprint and the two Phra Wiman courtyard openings. Heights, roof pitches and the inner lines of the walls are estimates from photographs, good to about half a meter near the ground and one meter at the ridges.

No open photograph shows the later museum wings, the Phra Wiman residences behind the audience hall, the rear faces of the halls or the north side of the chariot halls. Their walls, doors and windows are architectural estimates; written Thai records supply the building types.

Gilt reliefs, roof finials and fretwork are simplified. The depicted carvings, murals, Buddhist images and portable collections are outside the modeled scope.

All halls stand on one level court at model height 0, because photographs and laser heights show nearly level ground; the elevation data holds a false hill here, and terrain-grid.json is kept only as a record of it. Floor heights above the court, paving and stairs are estimates.

Build: `node content/worldgen/source/places/w4/w4r/bangkok_national_museum/models/generate-bangkok-national-museum.mjs`. Add `--check` to verify exact regeneration. 17582 triangles; 6 materials; no embedded photographs.

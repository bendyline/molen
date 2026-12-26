# Pyramid of the Moon

The Pyramid of the Moon as it stands today, with the Plaza of the Moon before it. The pyramid has three stages that all slope at 35 to 55 degrees with narrow berms between them, a rounded and ruined crown, and on the plaza side a central part that steps forward in every stage with slanting edges. The front platform has five stepped bodies, each with a dark upright panel, a narrow ledge and a short slope, and a broad stair between plain side slabs; two more stairs lead up to the third berm. Dark gray-brown volcanic rubble throughout. At the back, grass-covered earth lies against the first stage. Round the plaza stand eleven stepped platforms of the same kind with their stairs, the low Structure A before the front stairs and the altar in the middle. No temple on the summit, no colored stucco; the Palace of Quetzalpapalotl, the Avenue of the Dead, trees and visitors are not part of the model.

![Molen preview](preview.png)

Authoring state: **review-in-qa.json**. Current completion evidence is in [qa.json](qa.json) and the [completion ledger](../../../../qualla-structures/batches/qualla-002.PROGRESS.md).

- [Pyramid of the Moon](https://qualla.com/pyramid-of-the-moon/)

Pyramid outline from OpenStreetMap way 148480246 (Q29240): all 21 corners, with the projecting front platform, the foot of its stairs and the offsets of the sides. Edges of the platform bodies from ways 1073687046 to 1073687053 and 1073687059, stairs and landings from ways 16126294 and 1073687054 to 1073687058, the buildings round the plaza from their own ways. Anchor [-98.84396359604472, 19.69951782590822], heading -0.27895362671173113 from the northern edge; local +X runs east-southeast, +Z south-southwest toward the plaza. Heights and slopes of the stages, the crown, the platforms and the earth behind the pyramid come from the 5 m surface model of INEGI, sheet E14B21B1, edition 2016 (Fuente: INEGI); edges between them from photographs with solved cameras. The published size is about 150 m by 140 m and over 45 m high.

Heights are read from a 5 m grid, so edges and berms between the stages can be off by 1 to 2 m. Stair counts, the bands on the side slabs of the front stairs, the shape of the ruined crown and the broken walls of the low rooms are estimates from photographs.

The backs of the platforms round the plaza are stepped like their fronts; at the real place earth and grass cover part of them. The Palace of Quetzalpapalotl and the ruins along the Avenue of the Dead south of the plaza are not modeled.

No temple on the summit, no colored stucco, interiors, tunnels or earlier building phases. No photograph is used as a texture.

Terrain Tiles field of 256 m with 2 m steps, frozen before the first version of the model, stays in the bundle as a record; it holds the pyramid itself as a hill. The placement removes the mapped pyramid (way 148480246), the mapped parts of its front platform and the mapped buildings round the plaza that the model shows.

Build: `node packages/worldgen/scripts/generate-authored-places.mjs --ids=pyramid_of_the_moon`. Add `--check` to verify exact regeneration. 9004 triangles; 4 materials; no embedded photographs.

# Albert Hall, Nottingham

The complete Albert Hall in Nottingham: the five-bay Baroque front in buff terracotta with rusticated piers, central columns, broken pediment, cartouche, end dormers and pierced balustrade; the square tower with corner pinnacles, open turret, stone dome and finial; behind them the lower brick hall under its hipped slate roof with roof box and rooflight, five semicircular windows on the south side, round-headed windows on the north side, and the cream-tiled rear with glazed bays, round windows, balcony and steps.

![Molen preview](preview.png)

Authoring state: **review-in-qa.json**. Current completion evidence is in [qa.json](qa.json) and the [completion ledger](../../../../qualla-structures/batches/qualla-002.PROGRESS.md).

- [Albert Hall, Nottingham](https://qualla.com/albert-hall-nottingham/)

The outline is OpenStreetMap way 40324301 with its 17 corners, kept at full size at every detail level. The origin is the middle of the west front; +X runs along the front towards the tower, +Z points out into North Circus Street. The map gives no heights: those are estimated from open photographs and the official list entry.

Heights are estimates from photographs, not a survey. The front was compared with a person at its foot; the eaves and ridge of the hall follow from two photographs of the rear and the mapped width of 27 m, to about half a metre. The tower height of 37 m with its finial is an estimate.

The rear follows a photograph of 28 September 2026. The lettering, the ramp beside the steps, lamps, vents and cooling units are left out. Of the round-headed windows on the north side only the four nearest the rear can be seen in the photograph; the others repeat their spacing.

The south side is described in the official list entry but appears in none of the open photographs found: the five semicircular windows are recorded, their exact places and the small windows below them are assumed. The roof of the low wing behind the tower is also assumed.

Carving, capitals and festoons are simplified. The turret is open; glazing and doors are closed. The neighbouring Playhouse, the former mission house, interiors and street furniture are not part of the model.

The placement record replaces the mapped building. The brick walls continue 4.1 m below the pavement before the front, because the ground falls by about 2.5 m towards the rear; the real depth of the foundation is not known.

Build: `node packages/worldgen/scripts/generate-authored-places.mjs --ids=albert_hall_nottingham`. Add `--check` to verify exact regeneration. 46636 triangles; 6 materials; no embedded photographs.

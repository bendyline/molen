# Bardo National Museum, Tunis · ground review 2026-12-25

The museum used to take its height from a point on a hump in the elevation data and stood almost 8 m too high: the garden arcade was buried and the west entrance hung in the air. The ground, the height of the model and the roof level of the modern wing were checked again. Plan, arcades, timber bays and windows of the palace were not changed.

## Sources

- NASA ICESat-2 ATL03, laser photons of 1 November 2025, tracks gt1l and gt1r, read 2026-12-25 through OpenAltimetry; open data without restriction (https://nsidc.org/data/atl03/versions/6). Heights above EGM2008. Used for:
  - the ground: garden along the east front 22.0 m, street on the north side 22.4 m, forecourt of the west wing 22.5 m, north-west corner 23.1 m, lawn on the south side 21.5 m, southern gate 20.3 m;
  - the roofs: modern west wing 34.5 to 35.5 m, east part of the old palace 36.0 m, low north-east part 28.6 m.
- [Bardo Plan d'extension](https://commons.wikimedia.org/wiki/File:Bardo_Plan_d%27extension.jpg), Rais67, public domain. Section drawing of the extension. Used for the order of heights: the new wing is lower than the main halls of the palace.
- [Bardo2](https://commons.wikimedia.org/wiki/File:Bardo2.jpg), Anis Kochlef, public domain. Garden front with arcade and blue timber bays, see [garden-commons.json](garden-commons.json). Used to check that the arcade stands on the level of the garden.
- OpenStreetMap, ODbL. Outline relation/2401476, the garden, the streets round the compound.

## What was changed

- Zero of the model is the garden before the east arcade, 22.0 m above sea level, the same on both elevation models.
- The parapet of the modern wing went from 17.4 m to 13.4 m above the garden, with the fins and the skylights that depend on it.
- The review terrain (`terrain-review.height.png`) is the ground the explorer draws with the two site grades of the museum. `terrain-grid.json` keeps the untouched source heights with the hump.

## Left as an estimate

The laser passes give 14.0 m for the roof of the old palace on the east side, where the model has a parapet at 14.9 m, and 6.6 m for a low part in the north-east corner that the model does not show as a separate roof.

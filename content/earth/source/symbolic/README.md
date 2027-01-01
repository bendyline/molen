# Symbolic representations of the experience

These are standalone illustrations, including cave cutaways, exposed strata and exhibits.
They belong in the source gallery and can be linked to a story. They have no real-world
placement in any mode. Build the gallery and the placement catalogs separately.

Each JSON record retains its original placement and optional terrain grade for provenance.
Qualla uses the old name and anchor to identify stories. Never copy those coordinates,
cutouts, terrain grades or status into the world, including draft and historical modes.
The placement compiler rejects conflicting assets, IDs and site grades.

For a documented physical feature, model the visible exterior separately under a new ID.
Verify its position, orientation, terrain contact and scale in the actual scene at all
four LODs. A real portal is a different model from a cutaway of the chamber behind it.
When no exterior is documented, leave the site without an authored landmark.

## Landscape studies

Records labelled "Landscape study shown by the live terrain" are models of mountains, craters, canyons and headlands. They
were placed once and taken off the map, because the live terrain shows those places in finer detail and without edges.
Do not place them again. Where the terrain itself is wrong, correct the ground instead: add a terrain grade to
`content/earth/source/site-grades/` and, for bare rock, a color patch to
`content/earth/source/landcover-patches/` (see [GROUND.md](../GROUND.md)). Name the grade after the place with `-ground` at the end, since a symbolic
record and a grade cannot share a name, and say in its `basis` which terrain build it was checked against.

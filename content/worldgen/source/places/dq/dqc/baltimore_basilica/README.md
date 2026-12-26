# Baltimore Basilica

Whole surviving Latrobe basilica exterior: detailed native church footprint/returns/apse and attached low rear service/chapel masses, six-column Ionic portico/open entrance/stair/pediment, paired square-based open cylindrical arched belfries/copper onion cupolas/needle spires/crosses, central stepped round dome drum/slate double-shell cupola/crown skylights/cross, tall arched multi-pane windows/ashlar walls/recess panels/roof parapets. Exclude neighboring offices/housing, grounds/independent statues/art/landscape and interiors. Main ashlar body/arched recessed glazing, low connected rear wings and semicircular apse, actual open portico and belfry arches, simple Ionic volutes/fluted shafts, copper bulb/needle profiles and real stepped roof/drum. Keep independent statue/landscape/interiors excluded. Model dimensions/ornament/rooflight and hidden annex sections approximate.

![Molen preview](preview.png)

Authoring state: **review-in-qa.json**. Current completion evidence is in [qa.json](qa.json) and the [completion ledger](../../../../qualla-structures/batches/qualla-002.PROGRESS.md).

- [Baltimore Basilica](https://qualla.com/basilica-of-the-national-shrine-of-the-assumption-of-the-blessed-virgin-mary/)

Plan and direction follow the mapped outline (OpenStreetMap way 337697161, ODbL). The laser survey lies about 0.7 m north of it. The mapped dome lies about 4.5 m too far east; the dome stands where the survey finds it.

Heights of walls, roofs, towers, dome and rear wing are read from the 2014 laser survey (USGS 3DEP, public domain) to about 0.3 m. Portico, doors, panels and tower openings are measured in open photographs to about 0.3 m.

The windows of the north chapel and the south entrance arch are estimates after one photograph. The house at the east end is drawn after one photograph of 2014 taken from Charles Street and has plain walls toward the church. Small moldings, tooth cornices, clock faces, lamps, rain pipes, statues, fence and interiors are left out.

The floor lies 1.45 m over the walk before the steps. The foundation goes down 3.6 m below that walk, because the ground falls 2.9 m to the rear wing; the placement record replaces the mapped building.

Four levels keep the whole church, the open portico, both open bell towers and the dome. Farther levels leave out window bars, capital scrolls, wall recesses and small steps.

Build: `node packages/worldgen/scripts/generate-authored-places.mjs --ids=baltimore_basilica`. Add `--check` to verify exact regeneration. 43404 triangles; 6 materials; no embedded photographs.

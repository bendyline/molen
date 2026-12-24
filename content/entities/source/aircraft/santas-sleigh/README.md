# Santa's Sleigh

![Four pairs and the lead reindeer pulling Santa's sleigh](preview.png)

Select **Santa's Sleigh** in World Explorer or use `?aircraft=santas_sleigh`.
The type and model share the id `molen.entities.aircraft.santas_sleigh`.
The aircraft loads on demand and has zero ambient traffic weight.

## Brief and construction

The brief called for a cheerful Santa, a team of nine prancing reindeer with a red light
at the front, a zero-stall hover, a 1,000 mph top speed and exceptional brakes.
The original lead animal carries a glowing ruby lantern on its breast collar.
The model uses no outside meshes, photos, textures or reference drawings.
All dimensions are design estimates for a seated adult on a two-runner sleigh.
The four pairs stand 1.58 m apart across the traces. The rows are spaced at 2.24 m
to keep the antlers and hooves separate.

- `models/geometry.mjs` lofts, sheets and rounded boxes with smooth normals that break at a
  crease angle, and batches surfaces by pivot and finish. `smooth` runs a spline through authored
  sections, `fur` ripples a loft into trim or hair, and a color may be a function of position.
  Five vertex-colored materials cover matte cloth and hide, brass, lacquer, the ruby lantern and
  candle light. No image textures are needed.
- `models/team.mjs` varies the coat, antler spread and stride across the team. Coats pale under
  the belly and at the rump only, so a swinging thigh meets the flank in one color.
  The reins and traces have a fixed drape. The bodies and legs move independently.
- `models/santa.mjs` shapes the driver: spectacles, blue eyes, a layered beard under a curled
  mustache, fur trim and the waving mitten. He fills the only seat, so a host that draws the
  viewer's own figure should leave it out here. The viewer plays Santa.
- `models/sleigh.mjs` bows the sides between the rim, tail and dash curves. It adds the volutes,
  scrollwork, rim lights, lanterns, wreath and swag of spruce, the sack with its teddy and candy
  canes, wrapped parcels and the cockpit. Each long interval on the speed dial is 100 mph.
- `models/generate.mjs` writes the GLB, type and manifest. The imported model holds a
  prancing pose. Molen drives the stride and wave from `aircraftState.rotorAngle` through
  `visual.animation`, so animation follows the simulation clock. There are no baked clips.

## Flight

Board with **R**, start with **I**, then hold **S** at zero power for a vertical takeoff.
Release to hover. **Q/E** turn at rest, **A/D** bank, **C/Z** raise and lower power and
**W** descends. Hold **Space** to brake and lower power to zero before letting go.
Keep the team running until the runners touch down.

The guided flight model squares the power setting for low-speed control. Full power
commands 447.04 m/s relative to the ground without a travel multiplier. Acceleration is
64 m/s², braking is 230 m/s², and vertical speed from hover is 4 m/s. The powered sleigh
holds still in wind. Switching off in the air leaves it subject to gravity.

## Review and reproduction

The model faces +Z with +Y up and both runners on Y = 0. The imported bounds measure
14.497 m long, 2.383 m wide and 2.622 m tall. There are 32 collision probes.
The runtime asset stores 76,216 triangles, 46,857 vertices and 73 primitives.
Shared geometry brings the drawn total to 79,780 triangles. The source is 8,719,320 bytes
and the imported GLB is 1,420,692 bytes. Smooth normals let faces share vertices, so it is
smaller than the first, faceted model, which had 41,510 triangles and 79,098 vertices.
See `source.json` for the source SHA-256 and
[asset.json](../../../assets/molen/entities/aircraft/santas_sleigh/asset.json) for both hashes.

The four turntable views, clay silhouette and daylight scene showed clear spacing
between rows and a continuous gold edge against the scarlet body. Warm brown coats,
cream bibs and dark hooves keep the team distinct against snow. The rear wreath and
parcels are visible in chase view. Close views checked Santa's expression, the lead
lantern, the view past the antlers and the controls below the driver's sight line.
Both contact scans found zero floating parts. The source daylight scan lists 35 intended
openings, each with its reason in `aircraft-daylight.json`: beside the reins, between the
prancing legs, between the floor and the runners, and through the antlers.
The preview pairs the fleet capture's three-quarter view with the driver's view over the dash,
from the `cabinCamera` in `reference-review.json`. The default cabin camera sits inside
Santa's head.

The World Explorer smoke test, run on the first model with the same flight settings, used the local packs with
`?synthetic=1&ground=flat&airportTraffic=0&aircraft=santas_sleigh`. Keyboard input
lifted the sleigh to 7 ft, held the hover, switched to chase view, accelerated to
24 mph and braked back to 0 mph at 7 ft. The closer chase view keeps both runners,
Santa, the rear wreath and the lead reindeer in frame.

Run from the repository root with the packages built. The last command tests hover,
turns, landing, full-speed braking in the air and on the ground, asset hashes and the
animated nodes across a full stride.

```sh
node content/entities/source/aircraft/santas-sleigh/models/generate.mjs
node packages/tooling/dist/cli.mjs asset import content/entities/source/aircraft/santas-sleigh/models/source.glb --project content/entities/project.json --id molen.entities.aircraft.santas_sleigh --force
node packages/tooling/dist/cli.mjs asset inspect molen.entities.aircraft.santas_sleigh --project content/entities/project.json --verify
node packages/entities/scripts/generate-models.mjs
node packages/entities/scripts/update-aircraft-lights.mjs
node content/sounds/tools/profiles.mjs
node packages/entities/scripts/check-animation-coverage.mjs --runtime
node packages/entities/scripts/check-aircraft-contact.mjs --ids=santas-sleigh
node packages/entities/scripts/check-aircraft-contact.mjs --ids=santas-sleigh --runtime
node packages/entities/scripts/check-aircraft-daylight.mjs --ids=santas-sleigh
node packages/entities/scripts/check-aircraft-daylight.mjs --ids=santas-sleigh --runtime --report
node packages/tooling/dist/cli.mjs validate content/entities/scenes/santas-sleigh.scene.json --project content/entities/project.json
node packages/tooling/dist/cli.mjs sim run content/entities/scenes/santas-sleigh.scene.json --project content/entities/project.json --ticks 30 --hash
node packages/tooling/dist/cli.mjs asset shot molen.entities.aircraft.santas_sleigh --project content/entities/project.json --angles 4 --out-dir .artifacts/sleigh/turn
node packages/tooling/dist/cli.mjs shot content/entities/scenes/santas-sleigh.scene.json --project content/entities/project.json --ticks 30 --size 1560x780 --out .artifacts/sleigh/show.png
node packages/entities/scripts/model-sheet.mjs --ids=santas-sleigh --runtime --views=side,clay --tile=640x410 --cols=2 --out=.artifacts/sleigh/details --signals=stride:1.4,airspeed:223.52
pnpm --filter @bendyline/molen-entities exec vitest run test/santas-sleigh.test.mjs
```

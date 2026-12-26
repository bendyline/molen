# Hang glider

![The wing from the front, and its control frame and two harnesses from behind](preview.png)

A foot-launched flexible wing for a pilot and a passenger. It has no engine: it needs a slope, a
tow or height, and it climbs in rising air. The type and model share the id
`molen.entities.aircraft.hang_glider`.

This is an original design. It uses no outside meshes, photos, textures or reference drawings,
and its dimensions are design estimates.

## Model

The wing spans 9.6 m, is 3.29 m long and stands 2.62 m high on the pilot's shoulders. The model faces
+Z with +Y up, and +X is the pilot's left.

- **Origin.** It is on the ground between the pilot's feet, so the wheels sit 0.52 m above it.
  `harness.settle` is that same distance: the Earth view lowers the empty glider by it, onto its
  wheels. World Explorer does not, so an empty glider there hangs at carrying height.
- **People.** The model holds none. `harness.seats` places each figure's hips and hands, and the host
  poses them: standing with the frame in their hands, or lying face down with the bar.
- **Moving parts.** There are none. The pilot steers by shifting their weight, so the type has no
  rotors, flaps, ailerons or animation bindings.
- **Lamps, liveries and cabin.** There are none. The lamp and livery tests skip the glider, and its
  entry in `interiors.json` says it has no cabin.

| File | What it makes |
| --- | --- |
| `models/wing.mjs` | The sail, keel, control frame, wires and harness straps |
| `models/geometry.mjs` | Sheets, tubes, boxes and wheels, batched into one mesh for each of three finishes |
| `models/generate.mjs` | The GLB, `entity.types.json` (including the flight tuning) and `source.json` |

Edit those scripts, not the files they write. The colors are vertex colors, so there are no textures.
The imported model has 3,344 triangles in 3 meshes and is 81 KB.

## Flight

Hands off, it settles at about 10 m/s and glides eight or nine meters forward for each meter down.
It stalls near 7.8 m/s. It cannot be run into the air from flat ground in a calm: launch down a slope,
into the wind if there is any.

On the ground, power is the pilot's run, up to 7 m/s. In the air it does nothing.

| | Earth view | World Explorer |
| --- | --- | --- |
| Run | Hold **W** | Raise power with **C** |
| Fly faster (bar in) | **W**, after letting go of it once since the run | **W** |
| Fly slower (bar out) | **S** | **S** |
| Bank | **A** / **D** | **A** / **D** |

To land, hold **S** in the last two meters to flare onto your feet. The pilot lies down above 4 m and
stands up again below it. In the Earth view the cockpit camera follows their eyes; in World Explorer
it stays at standing height.

## Change it

Run from the repository root, with the packages built:

```sh
node content/entities/source/aircraft/hang-glider/models/generate.mjs
node packages/tooling/dist/cli.mjs asset import content/entities/source/aircraft/hang-glider/models/source.glb --project content/entities/project.json --id molen.entities.aircraft.hang_glider --force
node packages/entities/scripts/generate-models.mjs
node packages/entities/scripts/check-aircraft-contact.mjs --ids=hang-glider
node packages/entities/scripts/check-aircraft-daylight.mjs --ids=hang-glider
```

The contact check fails when a part floats free of the frame. The daylight check compares the gaps
you can see through with the reviewed list in `aircraft-daylight.json`. All 12 are open air between
the wires, straps, sail and frame, each with its reason.

Then renew the preview and run the flight and figure tests:

```sh
node packages/entities/scripts/capture-fleet.mjs --ids=hang-glider
node packages/entities/scripts/preview-fleet.mjs --ids=hang-glider
pnpm --filter @bendyline/molen-kernel exec vitest run test/hang-glider.test.ts
pnpm --filter @bendyline/molen-figures exec vitest run test/hanging.test.ts
```

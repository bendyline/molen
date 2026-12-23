# Bendy Light Rail

![Molen preview](preview.png)

Portable source bundle for `molen.entities.transit.lightrail`, a 27 m two-section light-rail
vehicle. Ambient trains run consists of it on mapped rail and tram lines, stopping at stations.
Both ends retain a cab silhouette; the forward cab includes the player controls. Select
**Bendy Light Rail** in the World Explorer for a straight practice track, with throttle,
braking and reverse. Steering is locked to zero. Curved route following remains an ambient
traffic feature; this player controller does not implement a rail network solver.

- Model generator: `models/generate.mjs` (deterministic, no textures; preserves hand edits of
  `models/source.glb`; `--out <path>` writes a review candidate).
- Editable model: `models/source.glb`
- Entity definition: `entity.types.json`
- Imported output: `assets/molen/entities/transit/lightrail/asset.json`

## Brief

- Silhouette: two body sections joined by pleated bellows round an open gangway. Each cab has a
  round nose that tucks under to the coupler, lamp clusters swept up under a raked wraparound
  windscreen, and a brow over the destination box. Long window bands with thin joints, tall
  two-leaf doors, skirts that drop into shrouds over the outer trucks, and roof screens along
  the converters, resistors and single-arm pantograph.
- Dimensions: 27.0 m long, 2.65 m wide, 3.6 m body height over a 0.95 m floor, 4.7 m to the raised
  pantograph; y = 0 is the rail head. The origin is centred and the front faces +Z.
- Nodes: `body`, `pantograph`, `bogie-front`, `bogie-middle`, `bogie-rear`, twelve named
  bogie wheel pivots with spin children, and an animated `traction-lever`. Everything else is
  merged by material.
- Paint: `rail-livery-body` takes the agent colour; `rail-livery-stripe` (nose, skirts, roof
  screens and the BENDY lettering) stays teal.
- Lamps: the red lenses use `rail-lens-red`, the name the client lights as tail and brake lamps at
  the trailing end; the two ends are separate meshes.
- Leading cab: raised floor, a light desk that wraps the driver, a main driving display ahead, the
  vehicle monitor on the centre line, an annunciator panel, door buttons on the left console, the
  master controller on the right one, emergency push button and two rear-view camera monitors.
  The trailing cab has the desk and seat only.
- Saloon: grey double seats with rust-red pads in facing bays, folding seats behind the cab,
  draught screens and steel poles at the doors, light strips and a next-stop display.
- Budget: 20,798 triangles in 53 draws, no textures.

## Reference photographs

Shape and proportion only; no operator's livery, lettering or marks are copied.

- [Sound Transit Siemens S70 exterior](https://commons.wikimedia.org/wiki/File:Sound_Transit_Siemens_S70_exterior_(48099164938).jpg)
  by Atomic Taco, CC BY-SA 2.0: cab, windscreen and lamp clusters, front quarter.
- [SDMTS Siemens S70 -3006 26-12-05](https://commons.wikimedia.org/wiki/File:SDMTS_Siemens_S70_-3006_26-12-05.jpg)
  by StandUserLeon, CC BY-SA 3.0: side, skirts, articulation and pantograph.
- [Sound Transit Siemens S70 drivers cab](https://commons.wikimedia.org/wiki/File:Sound_Transit_Siemens_S70_drivers_cab_(48099164733).jpg)
  by Atomic Taco, CC BY-SA 2.0: desk, displays and camera monitors.
- [Sound Transit Siemens S70 interior](https://commons.wikimedia.org/wiki/File:Sound_Transit_Siemens_S70_interior_(48099119191).jpg)
  by Atomic Taco, CC BY-SA 2.0: saloon seats, poles, light strips and next-stop display.

## Evidence

In the engine repository, from `content/entities`:

```sh
node source/transit/light-rail-car/models/generate.mjs
npx molen asset import source/transit/light-rail-car/models/source.glb --id molen.entities.transit.lightrail --asset-dir assets/molen/entities/transit/lightrail --project project.json --force
npx molen asset inspect molen.entities.transit.lightrail --verify --project project.json
```

# Bendy Bus

![Molen preview](preview.png)

Portable source bundle for `molen.entities.transit.bus`, a 12 m low-floor city bus that drives
with ambient traffic and can be driven by a player. Its `vehicle` and `mountable` components
provide boarding, throttle, steering, braking and reverse; `ambientRole` retains its bus role.
Select **Bendy Bus** in the World Explorer to board it at the practice apron.

- Model generator: `models/generate.mjs` (deterministic three.js geometry, no
  textures). It keeps `source.json`'s pin current and will not overwrite a hand-edited
  `models/source.glb`; `node models/generate.mjs --out /tmp/bus-candidate.glb` writes a review
  candidate instead.
- Editable model: `models/source.glb`
- Entity definition: `entity.types.json`
- Imported output: `assets/molen/entities/transit/bus/asset.json`

## Brief

- Silhouette: long body with a stepped roof line (a fairing from behind the brow over the front
  half, then the air conditioner over the engine), a curved, raked windscreen in a dark mask
  under a lit destination box, framed windows between body-colour posts, and a closed tail behind
  a last window whose trailing edge slants. The two kerb-side doors have two glazed leaves each.
- Dimensions: 12.0 m long, 2.55 m wide, 3.2 m tall; wheels of radius 0.5 m on y = 0; a 2.7 m
  front overhang, axles 5.9 m apart (`vehicle.spec.wheelbase`) and a 3.4 m rear overhang. The
  origin is centred at road level and the front faces +Z.
- Orientation: left is +X; the doors are on the right (-X), the kerb side for right-hand
  traffic. Left-hand-traffic regions still use this model.
- Front and rear: headlamp clusters that rise toward the sides, wraparound bumpers, a folded bike
  rack; engine door with louvres, corner lamp columns, framed rear window, high stop lamp and
  route number.
- Animated nodes: `wheel-front-left`, `wheel-front-right`, `wheel-rear-left`, `wheel-rear-right`
  (their first child `…-spin` turns); the front pair steers. `steering-wheel` turns in the cab.
- Paint: `vehicle-paint-and-trim` is off-white and takes the agent colour; `bus-livery-band` (the
  slate skirt, the band that climbs the tail and the BENDY lettering) stays slate beside any
  colour. Liveries (`source/liveries.json`) paint `lower-side`, `belt-side`, `lower-end`, `roof`,
  `roof-pod` and the 18 `pillar` nodes separately, so those keep meshes of their own; everything
  else that stands still is merged by material.
- Lamps: the rear lenses use `bus-lens-red` and `bus-lens-reverse`, the names the client lights
  as tail, brake and reversing lamps.
- Driver's cab: raised platform, hooded binnacle (a driver display the client draws live dials
  on, with an air-pressure gauge either side), a wing panel turned to the driver with the route
  computer, switches and gear buttons, a door lever console under the window, yellow parking-brake
  knob, wide wheel on a raked column, treadle pedals, a sprung seat, a glazed partition and gate,
  and the fare box by the door.
- Saloon: blue moulded seats with darker pads, facing forward along the low floor and on the raised
  rear deck, a wheelchair bay behind the driver, yellow poles, rails and step edges, light strips
  and a next-stop sign.
- Budget: 18,975 triangles in 68 draws, no textures.

## Reference photographs

Shape and proportion only; no operator's livery, lettering or marks are copied.

- [New Flyer Xcelsior in London Transit livery, London, Ontario, 2026-08-01](https://commons.wikimedia.org/wiki/File:New_Flyer_Xcelsior_in_London_Transit_livery,_London,_Ontario,_2026-08-01.jpg)
  by Chris Woodrich, CC BY-SA 4.0: front and left side, roof line, slanted last window.
- [Burlington Transit 2012 New Flyer Xcelsiors at Appleby GO](https://commons.wikimedia.org/wiki/File:Burlington_Transit_2012_New_Flyer_Xcelsiors_at_Appleby_GO.jpg)
  by DiltonPlayzYT, CC BY-SA 4.0: rear end and lamp columns.
- [2013 in Bonn. BYD ebus. Bus interior. Driver view](https://commons.wikimedia.org/wiki/File:2013_in_Bonn._BYD_ebus_(electrical_bus)._Bus_interior._Driver_view_._Spielvogel.JPG)
  by Spielvogel, CC0: driver's cab.
- [MBTA New Flyer XN40 interior December 2025](https://commons.wikimedia.org/wiki/File:MBTA_New_Flyer_XN40_interior_December_2025.jpg)
  by 4300streetcar, CC BY 4.0: saloon seats, poles and ceiling.

## Evidence

In the engine repository, from `content/entities`:

```sh
node source/transit/bus/models/generate.mjs
npx molen asset import source/transit/bus/models/source.glb --id molen.entities.transit.bus --asset-dir assets/molen/entities/transit/bus --project project.json --force
npx molen asset inspect molen.entities.transit.bus --verify --project project.json
npx molen shot scenes/transit.scene.json --ticks 2 --project project.json --out shots/transit.png
```

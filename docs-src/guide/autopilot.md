# Autopilot

The autopilot travels for you. On foot it walks the footways; at the wheel of a car it drives the
streets; at a boat's helm it follows the water it is on; in an airplane it holds a heading and a
height above the ground. It is for watching the world go by, for filming it, and for tests and
measuring runs that need a long, steady journey nobody has to steer.

In Earth view, press **X** on foot or in an airplane to hand over, and again to take back. The
host API does the same:

```ts
view.setAutopilot(true);
view.on('autopilotchange', ({ enabled }) => updateAutopilotButton(enabled));
console.log(view.autopilot);

// In an airplane: turn to due east and hold 300 m above the ground.
view.setAutopilot(true, { heading: Math.PI / 2, height: 300 });

// At the wheel: drive the streets at 8 m/s.
view.setAutopilot(true, { speed: 8 });

// At a boat's helm: follow the canal at 4 m/s.
view.setAutopilot(true, { speed: 4 });
```

`setAutopilot(true)` returns `false`, with a `message` event saying why, where there is nothing
for it to do: in orbit, in a helicopter, in an airplane on the ground, or on foot or at the wheel
of a car in a view mounted without ambient life. A software control can fire the same toggle with the
`nav-autopilot` navigation action (`NAVIGATION_ACTIONS.autopilot`), which arrives as the
edge-triggered `autopilot` press count of a `NavigationInput`.

## On foot

The walker follows the ambient network's walk lanes, the ones the street's own pedestrians use.
It keeps to the street it is on, over the crossings, for as long as the street goes straight on,
and takes a turn where it does not. Where a lane ends with no way on, it turns back.

- Feet, collision and pace stay the walker's. The autopilot only chooses the direction, so the
  walker still stops at a wall, and sprint and [boost](boost-mode.md) still set its pace.
- You can look around while it walks. Left alone for a few seconds, the view comes round to the
  direction of travel.
- Footways are mapped beside streets, and the line does not always miss what stands there. Held
  for a second, the walker hops and tries a way round, to the right and then to the left, which
  gets it past a tree, a post or the corner of a building. Still held after five seconds (in an
  old town a mapped footway can run straight through a wall), it turns back, and it takes another
  turn the next time that lane is the way on.
- With no footway within 60 m (open country, or streets that have not streamed in), it stands and
  waits for one.
- It lets go when you take a step yourself.

## At the wheel

The car follows the ambient network's road lanes, the ones the street's own traffic drives, on
along the street it is on for as long as it goes straight on (`DriveAutopilot`). It steers for a
point 12 m ahead on its lane (pure pursuit) and works the pedals to hold `speed` (m/s, default 11,
about 40 km/h), down to a third of it at full lock through a turn. Where no road lane is in reach
it brakes and waits. It keeps its distance from the traffic ahead in its lane: it stops 7 m or
less behind a car, creeps up to 14 m, and eases off within the distance it would take to stop, so
it waits in the queue at a red light and moves off with it. It does not see the signals
themselves: first in line at a red light, it drives on, so a host filming a drive picks streets
with few signals or turns traffic down. Steering, the pedals or the brake take it back.

On a cycle (a bicycle, a scooter: a vehicle whose spec has `cycle`) it rides as a cyclist does: in
the curb lane of the carriageway (the rightmost where traffic keeps right, the leftmost where it
keeps left), toward the kerb inside it as far as the lane leaves room, aiming 16 m ahead and easing
its steering, since a ridden cycle balances by steering and brisk steering set it weaving. The box
it watches ahead for traffic is as wide as the vehicle with a margin, so a cycle near the middle of
a road does not stop for cars in the other direction.

### A line of its own

Give it a `route` and it drives that line instead of the lanes, for a race circuit, a ski run or a
filmed drive:

```ts
view.setAutopilot(true, { route: circuit, speed: 45, grip: 7, braking: 7 });
```

`route` is [longitude, latitude] points. A line that ends where it starts is driven round and
round; any other is driven to its end, where the car brakes and the autopilot lets go. `speed` is
the most it may do, `grip` the sideways acceleration it uses in the bends (m/s², default 5; about 8
is all a street tire has) and `braking` what it uses before them (default 5).

It reads the whole line first and works out how fast each point can be taken, then drives with the
wheel and the pedals the vehicle has (`RouteDriver`). It learns how the vehicle answers the wheel as
it goes, so the same call drives a sedan, a truck, a bicycle or skis. What comes out is a run that
vehicle could make: record where it was and when, and `view.stage.play` with `player: 'free'` shows
it again as a car to race against. It does not look for traffic: close the streets first with
[`view.setTrafficClosures`](earth-view.md#ambient-life).

Draw corners with a few points on the curve the car should take. The line is rounded a little, but a
square corner is still taken at a crawl.

## At the helm

There are no lanes on water, so a boat's autopilot reads the water itself (`BoatAutopilot`). Four
times a second it looks along a fan of ways from 95° to port to 95° to starboard, each a strip as
wide as the hull and a meter and a half either side, and measures how far each runs in the drawn
water. It takes the way with the most water for the least turn, then aims at the middle of the open
sector around it: along a canal that is straight down its middle, so a boat set off to one side
heads back in; round a bend it aims round it; at a crossing straight on runs farthest and wins. It
holds `speed` (m/s, default 4.5, about 9 knots), slower where the open water ahead runs short and
through a turn. Boxed in (less than 8 m ahead), it stops and turns on a little power toward the
most open water all round. Where no water has streamed it waits.

It reads only the drawn water: moored boats, piers and bridge piers are not in it, so on a busy
quay keep `speed` low. Steering or the throttle takes it back.

## In an airplane

The autopilot flies with the stick and rudder, as a pilot does, so it works for any airplane and
in both assisted and direct control. Power, gear and flaps stay yours.

- It holds the compass heading and the height above the ground the airplane has when it takes
  over, or the ones you pass. `heading` is in radians (0 north, π/2 east) and `height` in meters,
  as `vehicleStatus()` reports `heading` and `altitudeAGL`. While it flies, `vehicleStatus()`
  carries what it is holding as `autopilot`.
- It follows the ground, reading it 25 seconds ahead along its path, round the turn it is making,
  and flies the shallowest path that passes over all of it at its height. So it starts up a ridge
  from far off at one steady grade, crosses a narrow valley level instead of diving into it, and
  starts down as soon as the last crest lets it. The height is kept over the high ground: among
  steep hills it rides well above it over the valleys between.
- It changes its path gently (0.15 g), to keep the view steady, and pulls harder only where a hill
  would otherwise take more than half its height.
- It knows nothing of buildings: hold a height that clears the city. It will not hold less than
  30 m. It does not steer round a mountain it cannot climb over.
- It banks up to 25° and climbs or descends at up to 12%, or twice that to clear a hill. It does
  not touch the throttle, so a climb costs speed as it would for you, and it asks for less of one
  as the speed nears the stall. Short of power, it climbs as far as the power carries it.
- It lets go when you move the stick more than a quarter of its travel, when the airplane lands
  or is wrecked, and on any change of mode. The rudder pedals stay yours without ending it.
- It carries on through the view's re-anchoring on a long flight.
- An aircraft that flies by guidance instead of a wing (`spec.guidedFlight`, Santa's Sleigh) is
  flown by its own control law, since its stick sets the nose, bank and climb directly. It eases
  into each change over about half a second, and holds a hover with no power on.

There is no autopilot for helicopters.

## The parts, for your own hosts

The Earth view's autopilot is two small, pure pieces that you can use without it.

`LaneFollower`, from `@bendyline/molen-ambient/kernel`, follows a transport network's lanes from
wherever a body stands. It keeps no position of its own. Each step you give it the body's
position, and it answers with the direction to move in to stay on the route, so it suits a body
that something else moves and that can be pushed off its line.

```ts
import { LaneFollower } from '@bendyline/molen-ambient/kernel';

const follower = new LaneFollower(network, { class: 'walk', prefer: 'right', seed: 7 });
const step = follower.step(body.x, body.z, dt, [facing.x, facing.z]);
if (step !== undefined) {
  body.x += step.dx * speed * dt;
  body.z += step.dz * speed * dt;
}
```

| Option | Default | Meaning |
|---|---|---|
| `class` | `'walk'` | The lanes to follow |
| `reach` | 60 | How far from the body, in meters, a lane is looked for |
| `lookAhead` | 3 | How far ahead along the route the body is aimed, in meters |
| `prefer` | none | The turn to take wherever one is on offer: `'straight'`, `'left'` or `'right'` |
| `seed` | 1 | Seeds the choice where lanes part; the same seed walks the same route |
| `lanes` | `'nearest'` | `'curb'` keeps to the carriageway's kerb lane on the driving side, at the start and after every junction |

`step` returns `undefined` while no lane is in reach. Otherwise it returns the unit direction
(`dx`, `dz`), the point aimed at (`x`, `z`) and the lane's own direction there (`tx`, `tz`), the `lane` and distance `s` along it, and two flags
for a body that is being held. `blocked` is true once it has made no headway for over a second,
which is the moment to hop a kerb. `around` is true while the direction is a way round whatever
holds it and not the route's own, so a host that turns the body to face its travel can keep it
facing the route. Headway means getting closer to where the route leads, so a body sliding along
a wall across its way counts as held. After five seconds the follower turns the body back and
remembers the lane, and takes another way wherever that lane is the way on.

`aircraftAutopilot`, from `@bendyline/molen-kernel/aircraft`, returns the stick and rudder that
take an airplane to a heading and a height. Call it every tick and put the result in the
airplane's input:

```ts
import { aircraftAutopilot, aircraftGroundAhead } from '@bendyline/molen-kernel/aircraft';

const target = { heading: state.yaw, height: 300 };
const ahead = aircraftGroundAhead(state, transform.pos, target, (x, z) => groundHeight(x, z));
const { pitch, roll, yaw } = aircraftAutopilot(state, target, { spec, ahead });
input = { ...input, pitch, roll, yaw };
```

Here `heading` is a yaw as `AircraftStateData.yaw` has it (it grows as the nose swings left), not
a compass heading. It is deterministic, keeps nothing between ticks, and flies a
[boosted](boost-mode.md) airplane by the speed its wing feels. Pass `spec` and `ahead` for a steady
ride: without them it knows only the ground under it, and works the stick alike at every speed.

| Option | Default | Meaning |
|---|---|---|
| `spec` | none | The airplane's spec: the stick is worked by what its wing gives at each speed |
| `ahead` | none | The ground along the path, `{ distance, clearance }` each, as `aircraftGroundAhead` reads it |
| `aboveAltitude` | none | Meters above an altitude to hold level; `height` is then the least room over the ground |
| `clearance` | `state.altitudeAGL` | The height above the ground now, where you know better |
| `maxBank` | 0.44 | The steepest bank, radians |
| `maxGrade` | 0.12 | The steepest climb or descent, rise over run |

For an aircraft with `spec.guidedFlight`, also pass `guided: { flight: spec.guidedFlight, power }`,
with the power it is flying at. Without it the sleigh is flown as a wing would be and shakes.

In a host built on `EarthAircraft`, `engageAutopilot({ heading?, height? })` and
`disengageAutopilot()` do what the view does for the airplane the pilot is in, with the look
ahead over the streamed ground included. `engageAutopilot` returns `false` and sets `message`
when it cannot take over.

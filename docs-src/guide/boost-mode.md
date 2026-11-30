# Boost mode

Boost mode makes **you** travel at **4× normal speed**: the player on foot, and whatever the
player drives or flies. Everything else keeps its normal pace, including traffic, pedestrians,
trains, vessels, other aircraft, companions and NPC actors. Boost starts off. In Earth view, press
**T** while walking, driving or piloting to toggle it, or use the host API:

```ts
const view = await mountEarthView({ ...options, boostMode: true });
view.setBoostMode(false);
view.on('boostchange', ({ enabled }) => updateBoostButton(enabled));
console.log(view.boostMode);
```

The setting persists across navigation changes and geographic re-anchors. It covers walking and
running, cars, cycles, boats, fixed-wing aircraft, helicopters and powered-lift aircraft, but only
while the player is in the driver's or pilot's seat. Riding as a passenger leaves the vehicle at
its driver's pace. Software controls can trigger the same toggle with the `nav-boost` navigation
action.

This is a travel assist. At a given power setting, a plane that cruises at 250 knots travels at
about 1,000 knots in boost mode. Acceleration and translation scale together; steering, flight
controls, engine spool, gear/flap travel and the world clock keep their normal response times.
The flight solver uses normal handling speeds for aerodynamic forces, stalls and overspeed
limits, then reports the boosted velocity, airspeed, equivalent airspeed and Mach. A 4× speed
readout therefore does not by itself trigger a stall, excessive lift or an overspeed warning.
Aircraft climb and descent are boosted too. Ground vehicles retain their ordinary suspension
and gravity; people retain their normal jump height. Waves and buoyancy keep their normal timing.
Wind and water currents stay in world meters per second.

Changing modes immediately rescales travel velocity without changing position, attitude or
throttle. This is useful for returning to normal speed near a destination. Getting out of a
moving vehicle does the same: the vehicle carries on at normal speed. Collision and
terrain-coverage checks still apply; missing terrain pauses movement instead of allowing a
vehicle to travel through an unloaded area. Braking takes roughly the same time, so stopping
distances and turn radii are longer at boosted speed.

## Headless worlds and scenes

Author a `boostMode` component on the traveller's own entity, usually the player:

```json
{ "id": "player", "components": { "boostMode": { "enabled": true } } }
```

Or change it through the kernel:

```ts
import { isBoostMode, setBoostMode } from '@bendyline/molen-kernel/world';

setBoostMode(world, 'player', true);
console.log(isBoostMode(world, 'player'));
```

The built-in character controller boosts a character that carries its own `boostMode`. The
vehicle, aircraft and boat systems boost a vehicle whose driver's seat holds a boosted traveller;
`boostedVehicles(world)` from `@bendyline/molen-kernel/vehicles` lists them. Ambient life never
reads it. It is ECS state, so checkpoints preserve it. For deterministic input replay, invoke the
setter from a registered command handler, or patch the component from a scene command script.

Direct `stepVehicle`, `stepAircraft` and `stepBoat` callers can pass `boostMode: true` in their
environment. Installed vehicle systems and `installCharacterController` accept the same optional
override, which then applies to everything that system steps; leaving it unset follows each
traveller's own setting. A standalone client `WalkController` has a mutable `boostMode` property.

Vehicle, aircraft and boat state carry an optional, kernel-owned `boosted` flag so switching
modes and restoring snapshots do not apply the multiplier twice. Their speed fields remain actual
travel speeds in m/s. Autopilots comparing telemetry against unboosted authored specifications
should divide speed by `boostSpeedMultiplier(state.boosted)`, exported alongside
`BOOST_SPEED_MULTIPLIER` from `@bendyline/molen-schema`. Leave the flag intact when copying state.

# Courses: gates, signs and targets on the live map

`view.courses` lays a course over the Earth view and tells you when the viewer goes through it: a
slalom down a run, a street circuit, air race pylons over a harbor, hoops in the sky, a circle to
land in. The view draws the gates and reports each one passed. Everything else is yours: the order,
laps, penalties, medals, when to start, and what to say.

## Set a course, follow it

```ts
import type { EarthCourse } from '@bendyline/molen-earth/client';

const slalom: EarthCourse = {
  id: 'slalom',
  gates: [
    { id: 'start', latitude: 47.4205, longitude: -121.4163, heading: 2.9, width: 8, style: 'arch', checkered: true },
    { id: 'g1', latitude: 47.4201, longitude: -121.4162, heading: 2.9, width: 7 },
    { id: 'g2', latitude: 47.4197, longitude: -121.4164, heading: 3.0, width: 7 },
    { id: 'finish', latitude: 47.4192, longitude: -121.4163, heading: 2.9, width: 12, style: 'arch', checkered: true },
  ],
};

view.courses.set(slalom);
let next = 0;
let started = 0;
view.courses.setState('slalom', 'start', 'next');

view.on('coursecrossing', ({ course, gate, time, inside }) => {
  if (course !== 'slalom' || gate !== slalom.gates[next]?.id) return;
  if (next === 0) started = time;
  view.courses.setState('slalom', gate, inside ? 'passed' : 'missed');
  next += 1;
  const following = slalom.gates[next];
  if (following) view.courses.setState('slalom', following.id, 'next');
  else showResult(time - started);
});
```

`remove(id)` or `clear()` takes it away again. A course is geographic, so it stays through
re-anchors of the view, with every gate in the state it had. `set` with an id in use replaces that
course, and throws, changing nothing, when the course is invalid.

## Gates

`heading` is the way through a gate, in compass radians (0 north, PI/2 east), as everywhere in the
Earth view. `width` is the way between its posts in meters.

| `style` | Drawn as | Default `height` |
| --- | --- | --- |
| `poles` (default) | two slim poles with flags, a ski gate | 8 |
| `arch` | a banner across the way between two truss towers | 5, the underside of the banner |
| `flags` | a tall feather flag at either side, as at a rally or a bicycle race | 8 |
| `buoys` | two inflatable marks afloat, as in a boat race: 3.6 m tall, and less at a gate under 20 m wide, as for swimmers | 8 |
| `pylons` | two tall cones, as in an air race | 25, how tall they stand |
| `hoop` | a ring in the air, `width` across | the ring itself |
| `target` | rings on the ground, `width` across | 3 |
| `none` | nothing | 8 |

On the ground and on the water a gate looks like a thing an event would put there, lit and shadowed as
the map around it is. In the air there is nothing real to stand one on: `hoop` and `pylons` are in
flat color, to be read from a kilometer off.

- `checkered: true` makes an arch a start or a finish: its banner is in black and white checks.
- `height` is how far above its base passing still counts. Someone flying over a ski gate has not
  gone through it.
- With neither `elevation` nor `altitude`, each post stands on its own ground, or on the water over
  it. `elevation` lifts the whole gate above the ground at its middle, and `altitude` puts it at a
  height above sea level. For a hoop both are of its middle.
- `color` (`#rrggbb`) is its color while it is ahead.

`setState(course, gate, state)` says how a gate looks now:

| State | Looks |
| --- | --- |
| `ahead` | its color, a little muted (how every gate starts) |
| `next` | its full color, with a faint column of light over it when it stands on the ground |
| `passed` | green |
| `missed` | gray |
| `hidden` | not drawn; still judged |

Set `beacon: false` on the course to leave the column of light out, and let the gates be all there is
to see.

`view.courses.styles` lists the styles the running molen draws. `set` throws on one it does not know,
so a host that may run on an older molen looks there first (`flags` and `buoys` came later than the
rest, and `styles` with them).

`signs` are boards beside the way whose arrows point `left`, `right` or `ahead`, facing a viewer who
comes along their `heading`. They are never judged.

## Barriers

`barriers` are walls of road blocks, red and white in turn, that hold a car on a street circuit:

```ts
view.courses.set({
  id: 'circuit',
  gates,
  barriers: [{ line: [cornerIn, corner, cornerOut] }, { line: sideStreet, height: 1.1 }],
});
```

Each runs along the ground through the points of its `line`, one block about every 3 m, and follows a
hill without steps. `height` is 0.9 m unless you say otherwise, and `color` is that of every other
block. Barriers are the one solid part of a course: cars, and people on foot, run into them. They
come and go with the course and rebuild no map tile, which is what a row of box props in a
[map override](earth-view.md#overrides-replacing-mapped-places) would do. Ambient traffic does not
see them: keep it out of the way with `view.setTrafficClosures`
([ambient life](earth-view.md#ambient-life)).

## Crossings

A `coursecrossing` event has the course and gate and:

- `inside`: between the posts and under the top. A pass up to 60 m beside a gate is reported with
  `inside: false`, so a missed gate can be called at the moment it is missed.
- `forward`: with the gate's heading, or against it.
- `offset`: meters from its middle, positive to the right of the way through. For a target it is the
  distance from the center where the viewer was at the end of that frame.
- `height` above its base and `speed` along the way moved, in m/s.
- `time` on the course clock, and `mode` and `vehicle`: how they went through.

A target is reported once, on coming within it below its height, and again only after leaving it.

What is judged is one point: a walker's feet, the parachute, the origin of the car or aircraft.
Nothing is judged in Orbit, on a ride, while a mode is being entered or while a staged sequence holds
the player. Moving the viewer yourself (a checkpoint, a teleport) is not travel, so call
`view.courses.cut()` after it. A jump of more than 120 m, a change of vehicle and a re-anchor are cut
for you.

## The course clock

`view.courses.time` counts the seconds the view has simulated, not wall time. Vehicles advance in
ticks of 1/60 s and at most three run in a frame, so below 20 frames a second the world runs slower
than the wall clock. A race timed by `performance.now()` would give the slower machine the worse time
for the same drive. The clock stands while the view is paused. Times are interpolated within the
frame, so they are finer than the frame rate.

Use it for a countdown too: read `view.courses.time` in a `frame` handler.

## Cost

A course draws in at most six calls however many gates it has (up to 256, with 256 signs and 2,000
blocks of barrier, about 6 km). What stands on the ground casts a shadow; hoops and pylons do not. Its shaders are compiled before it is
first shown. Changing a gate's state rewrites colors
only. As finer ground streams in, the gates stand on it again a few at a time.

Judging runs only while something listens for `coursecrossing`. `CourseWatch`, exported beside it, is
the same judging without a view, for tests and headless runs.

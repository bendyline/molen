# World markers

`@bendyline/molen-client/markers` draws screen-sized billboards pinned to world positions: photo
pins, labels you render to images, waypoints. A marker keeps a constant on-screen size. It sits on
the ground, re-snapping as finer terrain streams in, hides behind hills and buildings through the
depth test, and can fade with distance. With `declutter: true` a pin whose on-screen footprint
overlaps a more important one is hidden: higher `priority` first, then pins already on screen, then
the nearest. A pin on screen keeps its place until the inner part of its footprint is covered,
while a newcomer needs its whole footprint clear, so pins do not flicker as the camera moves. A pin
the scene hides comes after all of those in sight, so one behind three blocks does not keep away the
one across the square (see Occlusion). Pins
fade in and out over `fadeMs` (default 180; 0 pops), and a pin fading out no longer takes taps.
The Earth view declutters its markers. They ignore the scene's fog, so distance haze never washes a
pin into a blank card; the layer's own `fade` handles distance. Markers are budgeted so the nearest or most important ones
draw, and `pick(x, y)` resolves a click or tap to a marker id.

```ts
import { composeMarkerImage, createMarkerLayer } from '@bendyline/molen-client/markers';
import { wgs84ToWorld } from '@bendyline/molen-terrain/kernel';

const markers = createMarkerLayer(viewer.renderer, {
  groundHeight: (x, z) => stream.sampleHeight(x, z),
  maxVisible: 200,
  fade: { near: 15_000, far: 40_000 },
});

const photo = await createImageBitmap(await (await fetch(thumbnailUrl)).blob());
const [x, z] = wgs84ToWorld(metersPerUnit, longitude, latitude);
markers.set([
  {
    id: 'space-needle',
    x,
    z,
    elevation: 2,
    image: composeMarkerImage(photo, { borderColor: '#c4a265' }),
    size: 64,
  },
]);

// each frame, after posing the camera:
markers.update(cameraPosition);

// on a tap (element-relative CSS pixels, e.g. NavigationInput.taps):
const id = markers.pick(tap.x, tap.y);
```

- **Coordinates** are absolute world meters, the same ones you give `setCamera`. The layer lives
  under `renderer.worldRoot`, so floating-origin rebasing moves it with everything else. Omit `y`
  to sit on the ground (`groundHeight` + `elevation`). Ground-snapped markers stay hidden until
  their ground height is known (`hideUntilGrounded`), so pins never jump from sea level.
- **Height:** `elevation` raises a ground-snapped marker, for example to 18 m, clear of low
  buildings. That is out of the picture for somebody across the street, so give a raised marker an
  `approach` as well: as the camera nears, the marker comes down so as to stand no more than
  `approach.angle` degrees (default 12) above the camera's level, and never under
  `approach.elevation` meters over the ground. Under a camera higher than the marker it keeps its
  full `elevation`. It follows the camera on every `update`, with no new `set`.
  Leave `approach` off a marker over a tall roof: lowered, it would stand inside the building.
- **Images** are canvases, bitmaps, image elements, or URLs. Markers that share an image share one
  texture, and `set` matches markers by id, so re-calling it with the same list costs nothing.
  `composeMarkerImage` cover-crops a photo into a rounded, bordered frame with a shadow and a
  pointer tail. The canvas's bottom-center is the pin point, which suits the default
  `anchor: 'bottom'`.
- **Budget:** `maxVisible` keeps the markers in sight first, then the highest `priority`, then the
  nearest.
- `screenPosition(id)` places DOM callouts next to a marker; its `visible` is true only for a marker
  that is drawn and on screen, not for one without room. `projectWorldToScreen(renderer,
  position)` projects any world point the same way.
- **Occlusion:** markers hide behind terrain, buildings and vehicles through the GPU's depth test
  (`occlude`, on by default), which a DOM callout cannot see. So as each marker draws for the
  renderer's camera, the layer asks the GPU whether any of it passed (an occlusion query: three's
  own `occlusionTest` on WebGPU, one `ANY_SAMPLES_PASSED` query per marker on WebGL2). Only
  what can be seen counts: an occluding layer discards near-transparent texels, so a pin's blank
  margin or shadow halo peeking over a roof does not keep it "in sight".
  `screenPosition(id).occluded` reports the latest finished answer, a frame or two behind drawing
  and absent until the first one and while the marker is off screen; hide a callout while it is
  `true`. `pick` passes over an occluded marker, leaving the tap to whatever hides it.
- **Hidden markers give way.** One the scene has hidden for 0.3 s takes its turn for room and budget
  after every marker in sight, whatever its `priority`, and is back once it is in sight again. The
  layer also watches the markers that have no room: up to 24 an update, in turn, are drawn as probes
  that write no color, so a marker that comes into sight takes its place at once and one behind a
  wall never blinks. WebKit (Safari, and every iOS browser) gets no occlusion queries, because they
  can freeze its page: `occluded` stays absent there, and hidden markers keep their room.
- **Before a wall** a marker stands upright. A billboard faces the camera, so from above it leans back,
  and one just in front of a tower would sink into it and show only its tip. The layer draws each marker
  nearer along its line of sight, by as much as the top of an upright image there is nearer. Its place and
  size on the screen stay the same; what stands closer before it than that no longer hides it.
- **Older releases:** `MARKER_FEATURES` (`approach`, `hiddenYields`, `upright`) says what the installed
  molen-client can do, for a host that runs with more than one.

The layer never fetches anything you did not pass it, and it adds no draw calls when it is empty.

# Earth and authored skies

Put `sky` on the singleton `environment` component to render a clear sky, Sun, Moon and
stars, with lighting that follows the Sun and lunar phase. It works in live clients, snapshot
viewers, `molen shot`, and `molen frames`, on WebGL and WebGPU. Scenes without `sky` retain
their existing environment behavior. No external texture or astronomy service is required.

## Author an Earth sky

```json
{
  "id": "environment",
  "components": {
    "environment": {
      "sky": {
        "mode": "earth",
        "observer": { "latitude": 47.6, "longitude": -122.3, "elevation": 50 },
        "time": { "epochMs": 1718942400000, "scale": 60 },
        "stars": { "magnitudeLimit": 6, "intensity": 1 },
        "lighting": { "sunIntensity": 3, "moonIntensity": 0.12 }
      },
      "toneMapping": "agx",
      "shadows": "medium"
    }
  }
}
```

The clock is `epochMs + simulationSeconds × scale × 1000`, where simulation seconds are
`tick / tickRate`. `epochMs` is UTC Unix milliseconds at tick zero. `scale: 1` advances at
simulation speed, `60` advances a minute per simulation second, `0` freezes, and negative
values rewind. Captures seek directly to the requested tick; no accumulated browser frame
time is needed. Rendering samples a stable one-second UTC grid; the pure ephemeris API uses
the exact supplied time. Pausing or resynchronizing the simulation also pauses or seeks the sky.

Latitude is degrees north, longitude degrees east (west is negative), elevation is meters above
sea level. Molen uses +X east, +Y up and -Z north. `observer.northOffsetDeg` rotates geographic
north clockwise toward +X for worlds with another orientation. Location is explicit; the engine
does not request geolocation or infer it from arbitrary entity coordinates. For a large Earth
world, the host should update the observer when moving to a different geographic region.

To start at the current time, supply it once **in the host**, before loading the manifest:

```ts
const sky = {
  mode: 'earth' as const,
  observer: { latitude: 47.6, longitude: -122.3 },
  time: { epochMs: Date.now(), scale: 1 },
};
```

Store that epoch with the scene to reproduce it later. Scene scripts cannot read `Date`;
they can patch the environment's sky data in response to commands. Changing speed without a
jump requires rebasing `epochMs` so that the new clock has the same UTC value at the current tick.
Timezone and daylight-saving conversion belongs in the host UI; the renderer only consumes UTC.

## Renderer API and astronomical queries

```ts
import { applyEnvironment, evaluateEarthSky, starDirection } from '@bendyline/molen-client';

applyEnvironment(viewer.renderer, { sky, toneMapping: 'agx' });
viewer.renderFrame(); // Live clients and snapshots supply their own simulation time.

const state = evaluateEarthSky(Date.parse('2024-03-25T05:00:00Z'), sky.observer);
console.log(state.sun.altitudeDeg, state.sun.azimuthDeg);
console.log(state.moon.illuminatedFraction, state.moon.phase);
const sirius = starDirection(101.287, -16.716, state);
```

Standalone `Renderer` hosts call `renderer.setEnvironmentTime(simulationSeconds)` before
`renderer.render()` to drive the clock themselves.
For a time slider over a live or snapshot viewer, call
`renderer.setEnvironmentTimeOverride(simulationSeconds)` to preview the sky without seeking
the world. Pass `undefined` to resume the viewer's clock. The override uses the sky's configured
epoch and scale, just like simulation time. `renderer.sky?.setObserver(observer)` moves an Earth
observer without rebuilding geometry; the next render updates the ephemeris.

`evaluateEarthSky` is a pure CPU query; it needs neither DOM nor GPU. Directions point toward
each body. Azimuth runs clockwise from geographic north, regardless of `northOffsetDeg`.
The Moon's `phase` runs from 0 (new), through 0.25 (first quarter), 0.5 (full), to 0.75 (last
quarter). `illuminatedFraction` is 0–1. Returned diameters are apparent angular degrees.
`renderer.sky?.frame` exposes the current rendering sample, including daylight and star visibility.
These are client calculations using native floating-point math, outside the kernel state hash.

When enabled, sky lighting replaces `environment.ambient` and `environment.sun`. Configure
`sky.lighting.sunIntensity`, `moonIntensity`, `dayAmbient`, `nightAmbient` and `castShadow`
instead. `skyLightSaturation` (0–1, default 1) sets how saturated the light the sky casts is
relative to the dome palette; below 1 it moves toward the palette's luminance, so a deep blue
zenith does not tint every surface in shade blue. The Earth view uses 0.3. Sunlight fades around the horizon; moonlight depends on altitude, phase and darkness.

A clear sky is brightest around the Sun, and whatever stands between a point and the Sun hides
that part of the sky from it too. `circumsolar` (0–0.9, default 0) is the share of the sky's light
on a level surface that comes from there: it is cast with the sunlight, so shadows hide it (after
Hay and Davies' split of clear-sky light into a circumsolar and an even part). It keeps the color
the reflection map's sky lights a level surface with, so the sunlight becomes a blend of the Sun's
color and the sky's: level ground in sun receives the same light, in the same color, as without
it; ground in a cast shadow and faces turned from the Sun keep `1 - circumsolar` of the sky's
light, while light from the sunlit ground below (the hemisphere's ground half, and the reflection
map's) is kept as it was. The share is full from a sun 20° up, fades out below that to none at 8°,
and shrinks as cloud dims the beam, since an overcast sky lights evenly. Clear skies send roughly
half to two thirds of their light from around the Sun. The Earth look uses 0.2: a building's
shadow on level ground gets about a quarter of the sunlit ground's light, dark with its detail
readable, as most aerial photographs show it (0.5, fitted to one survey with near-black shadows, left
crowns and shaded walls black at a slant). The reflection map carries only the even part, so glass
and water reflect the sky away from the Sun darker by the same share, as a clear sky away from the
Sun is.

`nightAmbient` is the dark dome palette's own light, and under filmic tone mapping it renders
near black. `sky.lighting.nightFill` adds a night fill beside it, in `nightFillColor` (normalized
to unit luminance; default the palette's `nightHorizon`), so roofs, roads and water read as dark
shapes on a moonless night. `moonFill` raises it under a bright Moon high in the sky, as a multiple
of `nightFill`, less behind cloud. The fill is added only while daylight is below 1, through the
hemisphere light and the reflection map alike, so a day frame is unchanged. The Earth look uses
0.2 of a deep blue (`EARTH_LIGHTING`): ground of albedo 0.3 renders about sRGB 8,20,45, under a
street lamp's light. `dome.nightBrightness` draws the night palette brighter than the day's
`dome.brightness`, so a skyline stands against the night sky; the Moon's `moonFill` lifts it too.
`renderer.sky.horizonColor()` returns the horizon as the dome draws it for the current frame
(before `dome.brightness`), for hosts that fog toward it.

A lit city glows on its own night sky: `renderer.sky.setSkyGlow(value)` (0-1, in steps of 1/32)
warms a low band over the horizon in `palette.glow`, the haze that takes the horizon's color, and
the bases of clouds overhead, and adds `lighting.glowFill` of warm fill (more under cloud, which
sends the glow back down). Only at night: a day frame is unchanged, and the stars are never
redrawn for it. The Earth hosts set it from `EarthNightLighting.cityGlow`, the lamps each resident
surface tile holds against a lit city's, eased over a few seconds.
Only the Sun casts a sky shadow in phase 1. Shadows also require `environment.shadows` and
scene geometry that casts/receives shadows; their local frustum follows the camera.
`renderer.setShadowQuality('off' | 'low' | 'medium' | 'high')` turns sun shadows on or off at a
map resolution without rebuilding the environment, and `renderer.setShadowFocus({ center,
radius })` aims them at a point in absolute world coordinates covering ±`radius` meters — for a
large world, what the camera frames rather than the camera itself. The box moves in whole
shadow-map texels so edges do not shimmer; `setShadowFocus(undefined)` restores the default.
On WebGL a focus can nest two more maps, a finer one inside it and a wider one around it. Each is
read from its middle out to 0.8 of its half-width and fades into the next.
`near: { center, radius }` is the finer one, for what is right in front of a camera close to the
ground. At 1 to 2 cm a texel it keeps the shadow of a railing, a ledge or a branch, which a map of
the whole street loses in its 8 cm texels. Everything that casts into the focused map casts into
it, standing or moving, and it is drawn every frame the focus names it: in a Seattle alley at High,
70 draws and 0.3 million triangles more. It has three quarters of the focused map's texels across
(3072 at `'high'`, 36 MB), lets them go after ten seconds unused, and is left out where it would be
hardly finer than the focused map. `renderer.nearShadowInfo` reports its radius, texel size and
how often it was drawn.
Small things that come in thousands (lamp posts, signals, shrubs, bike racks) are better kept out
of the maps as they stand: a district's posts are one batch, and WebGL draws all of a batch or none
of it. Leave `castShadow` off and set `mesh.userData[SMALL_CASTER] = true` on the mesh, inside a
group from `renderer.createRenderGroup()`. Those near the camera then cast on WebGL, copied into
batches that only the near and the focused map draw: each as far off as 80 times its height, where
it is at least a texel wide, and while the map's texels are 16 cm or finer (a walking or driving
view). What is lower than 25 cm casts nothing. For a batch whose instances stand still, or a mesh
of a few thousand triangles: the copies are made again as the camera moves on and at most four
times a second for what changed. `renderer.smallCastersInfo` counts what each map was given.
A thing of many meshes can cast from one plain shape instead: `castOnly(mesh)` puts a mesh in
render layer 30 (`SHADOW_ONLY_LAYER`), which a `Renderer`'s shadow maps draw on both backends and
views and raycasts pass over. Turn `castShadow` off on the meshes it stands for.
A focused map sized for what is close ends close: over a city it stops a few hundred meters
out, and buildings gain their shadows as it reaches them. `far: { center, radius }` is the wider
square, drawn from the scenery a host passes to
`renderer.setFarShadowCasters(root)` (a terrain stream's object: ground, buildings, trees).
Surfaces past the focused map then read the far one, which fades out toward its own edge. Only
what is under `root` casts into it, because it is not drawn every frame: it is redrawn when its
center has moved an eighth of its radius, when the sun has moved, and once a second for scenery
that has arrived, so a moving caster would leave its shadow behind. Where things that move hang
under `root` too, set `group.userData[MOVING_CASTERS] = true` on the group that holds them, a direct
child of `root`, and the far map leaves it out; the ambient renderers and the Earth view mark their
own. It is at most 2048 texels
across (meters a texel: a house's shadow, not a chimney's) and costs under a millisecond of
main thread each time it is drawn. `renderer.farShadowInfo` reports its radius, how often it has
been drawn and how long the last drawing took.
The focused map itself is drawn every frame only while its texels are fine. Drawing it is a
second pass over everything inside it, and from 1,400 m over a city that pass was a fifth of the
frame, 350 draws and 3.9 million triangles, for shadows that had not changed. On both backends a map whose
texels are over 0.3 m (a flying view above about 150 m at the high quality) stands between
drawings, longer the coarser it is, up to a quarter of a second from 1.2 m texels; and a map whose
sun gives no light stands all night. A standing map keeps the box it was drawn for, so lookups go
on matching it, and it is drawn again at once when the focus has left the middle of the box, when
the sun or the world origin has moved, and when a new kind of caster arrives. A car at 50 km/h is
several meters past its own shadow by then: for an instanced batch of movers call `castMoving(mesh)`
in place of setting `castShadow`, and it casts into the maps drawn every frame and no other. Walking
and driving views are unchanged (their texels are 4 to 14 cm), and a moving subject keeps its own map, below.
`holdShadows: false` on the viewer draws the map every frame, and `renderer.shadowHoldInfo` counts
the frames it could have stood and the drawings among them.
A focused map is fixed to the ground, so a moving object is drawn into different texels every
frame. Texels of a driving view are 0.14 to 0.56 m, and a car's shadow on the road changed
outline each frame. On WebGL `renderer.setShadowSubject({ object, center, radius })` gives one
moving subject (the driven car, the flown aircraft) a map of its own that travels with it and holds
nothing else: its shadow keeps its shape on the ground and on itself. The map is 1024 texels
across the subject's sphere, about 5 mm each around a car and 13 mm around a helicopter; a
larger subject's grows toward 1.5 cm texels, up to the focused map's size and at most 2048.
`measureShadowSubject(object)` measures the sphere from the object's meshes; measure once and
pass the same subject each frame, `undefined` for none. Everything under `object` that casts
shadows casts into this map instead of the focused one. So do the subject's `riders`, roots
elsewhere in the scene that travel with it (the figure on a bicycle, kept in a figure renderer's
group): measure them with it, `measureShadowSubject(object, riders)`, where they sit (a skinned
body as its bones hold it), and a rider not on show is left out. Its see-through glass lets sunlight
1.8 m past a pane (onto a dashboard and seats) and shades beyond that, so the shadow on the
ground stays whole. The shadow fades out down the light past the subject, from 30 m or ten times
its radius (whichever is farther) over as far again. The call returns false on WebGPU, where the
subject goes on casting into the focused map; `renderer.subjectShadowInfo` reports the map's
radius, texel size and how often it was drawn.
`renderer.shadowTexelSize` reports the meters one texel covers as of the last frame (`undefined`
while sun shadows are off), for hosts that keep a subject the map cannot resolve out of the
shadow pass (see `AircraftVisual.updateShadows` in the aircraft guide and
`VehicleVisual.updateShadows` in the vehicles guide).
On WebGL the sun's maps are read through a smooth filter three texels across, not three.js's own
(five taps turned by a noise): where the sun runs almost along a wall, that one ended a ledge's
shadow in a comb of stretched texels. A light with `shadow.radius` over 1 keeps three.js's own,
softer filter.

`renderer.setShadowSoftness(amount)` lets the sun's shadows blur with distance from what casts them,
as they do outdoors (WebGL). The shadow of a curb or a railing keeps its sharp edge, a tree's crown
softens and a tower's edge is a hand or two wide. `amount` is how wide the sun is against the real
one's half a degree: 1 is as outdoors, 0 (the default) gives every shadow the same edge. The blur
starts 3 to 6 m from the caster, stops growing at 60 m, and needs a focused map with texels of
some 20 cm or less, which is a walker's or a driver's; from the air shadows stay as they were. It
rebuilds no shader and takes no memory. Along a soft edge it takes some forty lookups, and a few in
the rest of a lit surface: under 0.2 ms on a suburban street, and about 1 ms in an alley mostly in
shade, at 2528 × 1463 (M5 Max). The Earth view sets 1.5 at High and Ultra.

WebGL shadow maps hold depth alone: three.js gives each a color
texture beside it that nothing reads, 64 MB for a 4096-texel map.
`sun.visible`/`moon.visible` control the disks independently of lighting. Use the corresponding
light intensity to disable illumination. `sun.size` and `moon.size` are visual multipliers;
the default 1 preserves real angular size. Larger values help stylized scenes and small displays.
A soft glare surrounds the Sun disk, so it reads as a bright source at that real size; `sun.visible`
and `sun.size` apply to it as well.

## Ambient occlusion

`renderer.setAmbientOcclusion(true, { radius, strength, reach })` darkens creases, corners, window
recesses, and the ground at the foot of buildings and trees, where light from all round cannot
reach. The two backends work differently.

### On WebGL

Occlusion takes away the sky's light only. A sunlit wall keeps its sun, and flat ground and open
walls are left exactly as they were drawn. It is computed from the drawn frame at half resolution,
so it adds no shader and no draw of the scene; every lit material leaves the sky's share of its
light in the frame's alpha channel, which nothing else reads. A material whose alpha is its
coverage (`alphaToCoverage`, `transparent`) has none to spare and takes no occlusion: leaf cards
are drawn that way, streets and sidewalks are not. Neither does a surface that mostly shines by
itself, such as a signal's lens. If you write a solid material with `alphaToCoverage`, let it add its
alpha to the frame's (`blending: CustomBlending`, `blendSrc: OneFactor`, `blendDst: ZeroFactor`,
`blendDstAlpha: OneFactor`), or its cut edges read as sunlit and
[contact shadows](#contact-shadows) outline them.

| Option | Default | Meaning |
| --- | --- | --- |
| `radius` | 8 m | How far away something may stand and still occlude. Seen from above it is at least 2% of the distance, so a far street keeps its depth |
| `strength` | 1 | Share of the occlusion applied, 0 to 1 |
| `reach` | 2,000 m | View distance past which there is none; it fades out over the last third |

Toward the horizon occlusion ends sooner: where the view looks down by less than about 14 degrees it
fades out as `radius` shrinks from ten texels of the half-resolution pass to four, which for 8 m is
from 500 m to 1.2 km in a frame 1,440 pixels high. Ground seen that flat is too foreshortened to
search, and what little was found there flickered over distant houses as an aircraft flew toward them.

It needs what [bloom](#bloom) needs (`renderer.frameEffectsAvailable`). Where that is false, frames
are drawn without it. `renderer.suspendAmbientOcclusion(true)` leaves it out for a while and keeps
its buffers.

### On WebGPU

The frame draws into an offscreen multisampled target exactly as it would to the canvas (the sky
scene, then the world, which also writes view normals packed in 8 bits). Occlusion (three's GTAO)
is computed from that target's depth and normals at half resolution with eight samples, denoised at
half resolution too by a depth-aware 5×5 box (nine bilinear taps; it cancels GTAO's 5×5 rotation
pattern at a fraction of three's sixteen-tap denoiser), and multiplied into the image, with tone
mapping applied once at the end. Sky pixels (the far plane, with either depth convention) are left
untouched, and GTAO skips them: with a reversed depth buffer the sky reads as depth 1, the value
GTAO skips, rather than its stored 0. Anything farther than `reach` (default 250 m of view
distance) is skipped the same way, and the occlusion fades out over the last third of it: past
that its creases are under a pixel, and skipping them is most of an aerial view. `radius`
(default 3 m) is the world-space sampling radius and `strength` (0–1, default 0.85) the share
applied, since the multiply also dims direct light. Frames draw directly while the pipeline
compiles.

Every object's shaders are built for the target it draws into, and the occlusion target (it writes
normals beside color) is a different one from the canvas. With occlusion on, `prepareObject`
builds for the occlusion target. To skip the occlusion work for a while, call
`renderer.suspendAmbientOcclusion(true)` rather than turning it off: the frame keeps drawing into
the same target and copies the image out unshaded, so nothing is built again. Turning it off and on
with `setAmbientOcclusion` changes the target, and every object in view builds its shaders again,
mid-frame. The World Explorer suspends it above 24 m over the ground and resumes below 18 m, where
its creases are small but its passes still cost a full-screen share of each frame (about 3 ms of
a 44 ms rooftop frame on an Apple M2 at High).

> [!WARNING]
> With occlusion on, World Explorer's nearby buildings draw without their facade textures (blank
> walls, no windows) while their shaders are warmed through `prepareObject` and
> `prepareMaterialChange`; with occlusion off, or without the warm-up, they draw as they should.
> The cause is not found. On WebGPU the explorer keeps occlusion off unless `?ao=1` asks for it. Before
> turning it on in a host that warms shaders, look at materials that gain their textures after
> they are first drawn.

## Contact shadows

`renderer.setContactShadows({ strength, length, growth, reach })` gives small and distant things a
short shadow of the sun's (WebGL): grass on its lawn, a curb on the road, the ledge of a storefront,
a car 150 m off. Shadow maps are too coarse for those, or leave them out. Each point of the drawn
frame looks a short way toward the sun for something in the way. `undefined` turns it off.

| Field | Default | Meaning |
| --- | --- | --- |
| `strength` | 0.9 | Share of the sun's light that something in the way takes, 0 to 1 |
| `length` | 0.4 m | How far toward the sun each point looks |
| `growth` | 0.02 | At a distance it looks at least this share of it, up to 3 m |
| `reach` | 250 m | View distance past which there are none; they fade out over the last part of it |

They take the sun's light and leave the sky's, so they are no darker than a cast shadow, and where a
shadow map has put a shadow already they change nothing. What rises less than 4 to 8 cm over a
surface casts none, so road paint is not outlined. Nor does a flat sheet up to 0.4 m over ground that
faces the same way: paving is draped a little over the grass only to keep the two apart, and shaded
as a thing it had a dark line along its edge and seemed to float. A thing as low keeps its shadow
from its sides, so a curb with a face, a tire or a blade of grass still casts one. There are none at
night, and they show only what the picture shows: something outside the frame, or hidden behind
something else, casts none.

They come from the same passes as [ambient occlusion](#on-webgl), so with occlusion on they add no
pass, 2 MB at 2528 × 1463 and no time that could be measured. They need what [bloom](#bloom) needs, and
`suspendAmbientOcclusion` suspends them too.

## Screen reflections

`renderer.setScreenReflections({ strength, reach, roughness })` has water, wet streets and glass
reflect the buildings and lights in the picture (WebGL), where they otherwise reflect the sky alone.
It is a prototype, and off until a host sets it. `undefined` turns it off. Set it before the first
frame if you want it: no material carries its code until then, and later the marked ones are built
again.

It does nothing where `renderer.screenReflectionsAvailable` is false: on WebGPU, and in any browser
that draws WebGL with Direct3D, as Chrome, Edge and Firefox do on Windows. Direct3D's compiler fails on
the terrain's water with the search, and the page would lose its graphics context. A browser that
hides what draws it counts as one of those. The sky's reflections stay everywhere.

| Field | Default | Meaning |
| --- | --- | --- |
| `strength` | 1 | Share of the picture's reflection that replaces the sky's, 0 to 1 |
| `reach` | 6,000 m | How far a reflection is followed |
| `roughness` | 0.6 | Surfaces this rough show none; they fade out from two thirds of it |

The water, pavement and window materials of the terrain and worldgen packages take part. Mark a
lit material of your own with `enableScreenReflections(material)` before it is first drawn. Its shader
needs two free texture slots.

Each reflecting pixel looks through the last frame, so there is no extra pass, and the memory is a
third of one frame's color (5 MB at 2560 × 1440). Only what the picture shows is reflected:
something outside the frame, or hidden behind something nearer, is not, and what moves is a frame
late. They need what [bloom](#bloom) needs, and `suspendAmbientOcclusion` suspends them too.

## Color grade

`renderer.setColorGrade({ saturation, vibrance, contrast, splitTone })` grades the finished frame
(WebGL), in the pass that ends the effects. `undefined` turns it off.

| Field | Default | Meaning |
| --- | --- | --- |
| `saturation` | 1 | 1 for none |
| `vibrance` | 0.08 | Extra saturation for muted colors only |
| `contrast` | 1.04 | An S-curve, 1 for none |
| `splitTone` | 0.3 | Warm light and cool shade, 0 to 1 |

The defaults move a color by a few steps of 255: light and shade stand a little farther apart, and a
palette stays what it is. Deep shade is left as it is, so it never turns blue. While a [camera lens](earth-view.md#camera-lens) shows, its stronger grade
stands in for this one, so a frame is never graded twice.

## Bloom

`renderer.setBloom({ strength, threshold, spread })` lets what is much brighter than the rest of
the picture glow a little into what is round it (WebGL): a street lamp, a lit window at night, the
low sun and its path on water. `undefined` turns it off.

| Field | Default | Meaning |
| --- | --- | --- |
| `threshold` | 1.1 | Light a surface must send before any of it spreads, where 1 is about a white card in full sun. It fades in from half of it |
| `strength` | 0.12 | Share of the light over the threshold that spreads, 0 to 1 |
| `spread` | 0.6 | How far the glow reaches, 0 to 1 |

What spreads leaves where it came from, so the middle of a bright wall stays as it was drawn and
only what is beside it brightens. With the defaults almost nothing glows by day. A lit window at
night is far below that threshold: lower it as night falls, which costs nothing to change from frame
to frame. The Earth view does this itself (`earthBloom`).

Bloom, contact shadows, the grade and WebGL's ambient occlusion need reversed depth (`reverseDepthBuffer: true`), a context that
can draw into float textures, sRGB output, and a tone mapping of `none`, `aces`, `agx` or `neutral`:
they turn the drawn picture back into the light it stands for, so each needs a curve that can be
undone. `renderer.frameEffectsAvailable` says whether all of that holds.

A frame with effects is drawn into a target of the renderer's own, whichever canvas it ends on. If
nearly every frame will have them, create the viewer with `offscreenFrame: true`: the canvas is then
made without samples of its own, which would sit unused (about 90 MB at 2560 × 1440).

Pins and labels registered with `renderer.drawAfterLens(object)` are drawn after the effects, and
neither glow nor darken.

## Reflections

For metal and glass, pass `reflections: true` to `createViewer` or `mountExperience`.
The renderer shares one small procedural sky/ground environment across PBR materials on WebGL
and WebGPU. It follows the sky palette, solar direction and cloud cover, and refreshes only when
lighting changes visibly; moving the camera does not rebuild it. It is enabled by default in
`mountEarthView` and the world explorer. General viewers keep the legacy default (`false`).
The approximation provides sky reflections, not reflections of nearby buildings or trees (one
reflection subject can have those, below).
Without `environment.sky`, it uses the ambient/sun rig and background color. Its filtered map
replaces the hemisphere light, which stays hidden (`visible` false, its intensity as authored)
while the map is the scene environment so surfaces are not lit twice. The map carries the same
irradiance: `sky.lighting.dayAmbient` and `nightAmbient` (or
`environment.ambient.intensity`) set the sky fill whether reflections are on or off. A level
surface gets the same light from the map as from the hemisphere, however dark the palette's
zenith is drawn: the gradient lights from a zenith half way to the horizon's brightness, scaled
to the hemisphere's total. The map's ground half is brighter than the ground color under the sky
alone, by the sunlight on the ground, so a wall under a high sun is lit from the street.
Daylight adds a broad horizon reflection to glossy surfaces. A softer band above balances its
contribution to the light falling on level ground. Under broken clouds the sunward sky brightens
and the opposite side dims. This captures the directional light of the deck without tracing
individual clouds in the reflection.
A host-supplied `renderer.scene.environment` takes precedence. The host retains ownership of that
texture and control of its light balance.

One object can reflect its real surroundings instead: `renderer.setReflectionSubject({ object,
center, radius })`, measured with `measureShadowSubject` as for its own sun shadow, on WebGL and
WebGPU. After a visible frame the renderer draws one face of a 128-texel cube around the
subject's middle, a face every fourth frame, and filters the finished cube as it does the sky map.
During travel along a street the last faces drawn are those looking sideways, where nearby
facades move fastest across the reflection. A jump beyond the capture range restarts the cube.
The subject's metal, clear glass and clearcoated paint take it as their environment, while
everything else keeps the sky map. What the cube shows is everything within 350 m, with the
subject hidden, the sky map behind it and the frame's own shadow maps. Its near plane is a third
of the subject's radius (0.4 to 2 m), past whoever sits in it. A still subject's cube is drawn
again every two seconds, a moving one's a quarter second after the last. A face costs about what
the frame's own walk of the ground around the subject does: 3 to 7 ms of main thread and 360 to
470 draws beside a P-51 on a busy airfield. Three builds a face's shaders apart from the frame's
(the cube is linear, without tone mapping), so on WebGL a face leaves out whatever has no shader
ready for it yet and builds those after the face, linking in parallel: a material first met within
range shows in the next cube or so rather than holding the frame while its shader links (0.2 to
3 s each, flying a P-51 over a city). Pass `undefined` to hand the materials back the sky
map; `renderer.reflectionSubjectInfo` counts the cubes, faces and materials. The call returns
false without `reflections`, or while a host's environment has replaced the sky map. The Earth
view and the world explorer hand it the car or aircraft in hand, and the aircraft the walker stands
beside, from their Balanced tier up.
Custom host meshes should use `MeshStandardMaterial` or `MeshPhysicalMaterial` for this mode;
legacy Lambert/Phong materials do not receive the filtered sky's diffuse lighting. Unlit
materials remain unlit. Molen's built-in world surfaces and interiors use the PBR path.

## Other worlds

The shared sky dome, twilight gradient, star sphere and celestial-body rendering can use authored
directions and colors without an Earth clock:

```ts
applyEnvironment(renderer, {
  sky: {
    mode: 'custom',
    sunBody: { direction: [-1, -0.12, -1], angularDiameterDeg: 1 },
    moonBody: { direction: [0.6, 0.45, -1], angularDiameterDeg: 7 },
    palette: {
      dayZenith: '#5f36a3', dayHorizon: '#e394b5', twilight: '#e37893',
      nightZenith: '#100720', nightHorizon: '#543156', moon: '#bee9d8'
    },
    starRotationDeg: [25, 40, 15]
  }
});
```

Directions must be nonzero; their length is ignored. The Moon's terminator follows the Sun's
direction. Omit `moonBody` for a moonless world. `starRotationDeg` is an XYZ Euler rotation in
degrees. A custom sky uses whatever star catalog the renderer has, rotated this way: the Earth
catalog's pattern, or an authored list. Low-level `new SkyVisual(data, { stars })` accepts an
authored star list with `direction`, `magnitude`, and optional hex `color`.
Attach its `lights` group to the world scene, call `update(seconds)` and `prepareCamera(camera)`,
and render its `scene`/`camera` as a background pass before your scene. Dispose it when removed.

`palette` also accepts `ground`, `sun`, and `moon`. `dome.brightness` (default 1) scales only the
drawn dome, not the sky light or reflections taken from the palette: under filmic tone mapping a
clear sky lit at the palette's brightness renders pale, and the Earth look draws it at about half
(`EARTH_SKY_DOME`). `moon.earthshine` controls the dark side's subtle visibility at night. By day
the Moon's light adds to the sky in front of it, so its unlit side matches the sky around it while
the disk still covers the Sun. Stars support `enabled`, `magnitudeLimit` (up to the catalog limit of 6.5),
`intensity` and visual angular `size`. Stars disappear below the horizon and fade through
twilight; a bright visible Moon reduces their contrast. Moon disks occlude stars behind them.

The clear-sky gradient is art directed, with a forward Sun glow. It is deliberately independent
of distance fog, haze, clouds and weather. Existing `environment.fog` still works on world
geometry; sky colors and lights do not configure it. The background has its own camera and clip
range, so it stays stable through floating-origin rebases, distant terrain and reversed depth.
Orthographic views use a 60° perspective sky oriented along the orthographic camera's view.

## The star catalog is content

No package ships star data. The Earth catalog is the `molen.sky` content pack: `stars.bin`, 8,404
stars in the 50 KB `molen/stars@1` binary format. Get it with
`npx molen pack fetch https://molen.dev/packs/index.json molen.sky`, serve the zip with your
app, load it once and hand it to the renderer; until then skies have no stars. Its source is
[`content/sky/`](https://github.com/bendyline/molen/tree/main/content/sky) in the engine repository.

```ts
import { createClient, decodeStarCatalog } from '@bendyline/molen-client';
import { openPack } from '@bendyline/molen-pack';

const sky = await openPack('/packs/molen.sky.zip'); // wherever the app hosts it
const stars = decodeStarCatalog(await sky.readBytes('stars.bin'));
const client = await createClient(link, { stars }); // or later: client.renderer.setStarCatalog(stars)
```

`setStarCatalog` applies to the current sky at once and to every later one.

## Accuracy, sources and scope

The supported UTC date interval is 1900–2100. Sun and Moon positions use compact orbital
elements with the major lunar perturbations, ellipsoidal observer parallax and sidereal rotation.
The formula reference is Paul Schlyter's
[Computing planetary positions](https://www.stjarnhimlen.se/comp/ppcomp.html).
Regression fixtures independently compare geometric topocentric directions with
[Astronomy Engine](https://github.com/cosinekitty/astronomy): the included cases cover both
hemispheres, poles, solstices, equinox, phase changes, and the date-range endpoints. Their
tolerances are 0.03° for the Sun and 0.15° for the Moon; these are fixture tolerances, not a
guaranteed error bound over the entire interval.

The `molen.sky` pack's 8,404 stars through visual magnitude 6.5 are numerical position/photometry records
from **Hoffleit, D. & Warren, W. H. Jr. (1991), Bright Star Catalogue, 5th Revised Edition
(Preliminary Version)**, [CDS V/50](https://cdsarc.cds.unistra.fr/ftp/V/50/), also described by
[NASA HEASARC](https://heasarc.gsfc.nasa.gov/W3Browse/star-catalog/bsc5p.html).
The default magnitude cutoff is 6. Stellar colors approximate B−V; visual splat sizes are
exaggerated for visibility. J2000 coordinates receive precession and rotate with local sidereal
time. Proper motion, variability, stellar parallax and nutation are omitted. Positions are
quantized to about 0.005° and magnitudes to 0.04. The engine repository regenerates
`content/sky/stars.bin` with `node packages/client/scripts/generate-star-catalog.mjs
/path/to/catalog.gz`; the pack's NOTICE records the input checksum.

No atmospheric refraction, horizon dip, terrain horizon calculation, eclipses, planetary bodies,
Milky Way texture, lunar libration or photographic lunar map are modeled. The procedural lunar
surface is illustrative. Sunrise and sunset are geometric approximations; this is an experience
renderer, not a navigation or observational ephemeris. Volumetric clouds, precipitation,
visibility and physical atmospheric state live in the separate [weather component](weather.md).
Volumetric atmospheric scattering remains future work.

## Try it

Open the [sky observatory](https://molen.dev/play/world-explorer/sky.html). Choose a location, UTC date, time speed,
or the authored Amethyst world; drag to look around and use **Face Sun** / **Face Moon**.
**Use current time** reads the host clock once and starts normal time flow.
`?backend=webgl` / `?backend=webgpu` select a backend; `?hud=0` hides controls for capture.
The terrain explorer, [World Explorer](https://molen.dev/play/world-explorer/), includes a 24-hour slider, date picker and Now button.
It starts at noon today and shows times in the browser's labeled local time zone. Scrubbing
keeps the camera fixed while the sky, celestial bodies and scene lighting follow the selected
instant and camera location. Use `?date=2024-03-25T05:00:00Z` for a repeatable instant or
`?sky=daylight` for the legacy fixed daylight terrain comparison rig.

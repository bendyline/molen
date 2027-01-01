# Landmark design kit

Most buildings can be modeled as a short design instead of hand-placed faces. The kit
([landmark-design-kit.mjs](../../../packages/worldgen/scripts/landmark-design-kit.mjs)) takes two
things: `plan`, the outlines from OpenStreetMap, and `design`, what open photographs show. It returns
the builders for all four detail levels.

Use it for houses, churches, temples, mosques, castles, museums, stations, towers, lighthouses and
similar places. It also makes covered, truss and arch bridges, dams, single waterfalls, cave mouths and
natural rocks. It does not make stadium bowls or terrain.

```js
import { composeLandmark, landmarkSurfaces } from '…/packages/worldgen/scripts/landmark-design-kit.mjs';

const plan = { outlines: [{ ring: [[-9, 5], [9, 5], [9, -5], [-9, -5]] }], parts: [] };
const design = {
  front: 0,
  tone: { wall: 'c4a583', roof: '6d747a' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [{ of: 'plan', h: 9, floors: 2, face: 'georgian', cornice: 'classical', roof: { type: 'hip', pitch: 32 } }],
  parts: [{ t: 'door', w: 1.6, h: 2.8, steps: 3, hood: 'pediment' }],
};
export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
```

## Frame and outlines

Units are meters and degrees. +Y is up, y = 0 is the ground at the anchor, and walls run on below it.
Points are `[x, z]` in the model's own frame, which the placement's heading turns on the map.

- `plan.outlines[k]` is `'plan'` or `'plan:k'`: `{ ring, holes }`. A hole is a courtyard.
- `plan.parts[k]` is `'part:k'`: the mapped building parts, usually with a mapped height.
- **Edge `i`** runs from point `i` to point `i + 1` of a ring. Parts attach to edges by number.
- `deg` turns something about its center. At 0 its length runs along +x and it faces +z; at
  90 it faces -x, and at -90 it faces +x.
  `design.deg` is the default for free-standing parts, so set it when the building is askew.

## Volumes: `masses`

Every volume has walls, a roof and, if it says so, moldings. Later volumes may overlap earlier ones.
Openings and moldings that another volume covers are left out.

An upper storey must not hover over the one below. A volume that starts above a sloping roof is carried down
to the walls under it; above a flat roof only a slit of less than 1.7 m is closed, because a higher one is an
open gallery or porch. `stack: false` on the design turns this off, `stack: true` closes every gap under 9 m.

| Key | Meaning |
| --- | --- |
| `of` | `'plan'`, `'plan:1'`, `'part:3'`, `{ rect: [x, z, w, d, deg] }`, `{ circle: [x, z, r, n, deg] }`, `{ apse: [x, z, r, deg, n, back] }` (a half round bulging toward `deg`) or `{ ring, holes }` |
| `grow` | meters outward, or inward if negative |
| `y`, `h` | foot (0 by default) and height to the eaves |
| `floors` | a count, or heights in proportion such as `[5, 4, 4, 3]` |
| `slot`, `color` | `'wall'` (default), `'wall2'`, `'base'`, `'trim'`; a hex color that overrides the tone |
| `face`, `faces` | windows for all walls; `faces: { 3: 'blank' }` for one edge; `courtFace` for courtyards |
| `skip` | edges without a wall |
| `base` | plinth `{ h, out, color }`, or `false` |
| `courses` | string courses: `true`, or the floors they lie on, `[1, 3]` |
| `cornice` | `none`, `simple`, `eaves`, `classical`, `corbel`, `modern`, `band`; also `corniceScale`, `corniceColor`, `dentils` |
| `quoins` | `true` or a color |
| `timber` | half-timbered walls and gables: `true` or `{ gap, w, color, braces: 'ends' \| 'all' \| 'x' \| false, from, edges, gable }`. Posts stand beside every window and `gap` meters apart between them (0.5 for close studding), `from: 1` leaves the ground storey plain; the wall color is the infill |
| `pilasters` | `{ bay, w, d, y, under, caps, color, slot, edges }`; with `caps: false` and a negative `under` they become piers that rise past the roof |
| `near` | the first level that shows it: 1 district, 2 street, 3 closeup; parts take it too |
| `far` | parts only: the last level that shows it, so a simple stand-in (`far: 1`) can give way to the detailed part (`near: 2`) |
| `hidden` | draws nothing and only lends its edges to parts, such as an arcade round a smaller hall |

### Walls: `face`

A preset name, or `{ style: 'preset', …changes }`. `blank` has no openings. The presets are
`georgian classical palazzo victorian tudor gothic lancet romanesque arched islamic mill cottage
chalet slits modern ribbon curtain shop shoji`.

`bay` is the spacing and `w` the width in meters. `h` is a share of the storey, or meters above 1.
`head` is `flat round segment pointed tudor ogee triangle`. `lights: [columns, rows]` are the panes.
`surround` is `none flat lintel hood arch pediment`. `sillAt` is the sill height as a share of the
storey. `n` fixes the number per wall, `skip: [i]` leaves some out, `ribbon: true` makes one strip per
storey, `edge` is the margin at corners, and `glass`, `frame`, `trim` are colors.
`rows: { 0: {…}, 3: {…} }` changes single storeys, counted from the ground; a face name works too (`0: 'blank'`, `0: 'shop'`).

`shutters` hangs open shutters beside the windows: `true`, a color, or `{ color, kind: 'louvre' | 'panel' | 'board', w }`.
They need room, so keep `bay` at least twice `w`. A free `window` part takes `shutters` too. Pointed windows with two or
more lights get tracery close up; `tracery: false` keeps plain bars.

### Roofs: `roof`

| `type` | Notes |
| --- | --- |
| `flat` | `parapet`, `crenel: true` or `{ w, gap, h }`, `coping` |
| `hip`, `gable`, `halfhip` | `pitch` in degrees or `rise` in meters; `over` is the eave overhang |
| `mansard`, `gambrel` | `lower` (run), `lowerRise`, `upper` (pitch), `deck: true` for a flat top |
| `barrel`, `vault` | curved, with or without end walls |
| `flared` | East Asian and bell-cast: shallow at the eaves; `lift` raises the corners |
| `irimoya` | hip-and-gable; `gablet` is the gable's share of the run |
| `shed` | one plane; `down` is the direction the water runs, in degrees (0 = +x, 90 = +z) |
| `dome saucer pointed onion bell baroque kicked cone spire pyramid` | one curved cap over the whole volume, with `rise`, `ribs`, `finial` |

Roofs follow the outline, whatever its shape. A gable roof puts gables on the end walls it finds. Name
them with `gables: [edges]` if it picks wrongly, or raise `maxGable` (16 m) for wide ends. Also:
`dir` (ridge direction), `top` (cut off at this height), `verge: 'board' | 'coped' | 'stepped' | 'none'`,
`crest`, `gableColor`, `color`, `slot: 'roof2'`.

Eaves sink outside the wall, so whatever is fixed to the top of a wall would break through the slope. The kit sets cornices,
colonnade beams, `bands`, `relief` and loose `box` beams under the eaves by itself, and shortens posts that would come
through. Other parts near the wall top need a look from above.

### East Asian eaves

`eastern: 'cn' | 'jp' | 'kr' | 'vn'` in a design dresses its `flared` and `irimoya` roofs for that tradition: rafters under
the eaves, ridges along the hips and rolled gray tile (`tile_ceramic`) unless `mat.roof` says otherwise. Chinese halls also
get bracket sets. `rafters: 'hex'` gives a color (vermilion, green, plain wood), and `brackets: true | false | 'hex'` adds
or removes the sets; both work on the design and on one roof. `slate` is a flat Western roof and looks wrong on these halls.

## Parts

Each part is `{ t: 'name', … }`. A part on a wall takes `mass` (0), `edge` (default `design.front`) or
`edges: [..] | 'all'`, and its place along the edge as `u` (0–1, default the middle) or `x` (meters).
`y` is measured from the volume's foot. A free-standing part takes `at: [x, z]`, `y` and `deg`.

| Part | Main keys |
| --- | --- |
| `door` | `w h y steps hood: true \| 'pediment' head surround lights color` |
| `portal` | projecting doorcase: `w h d rise doorW doorH roofColor` |
| `portico` | columns with entablature: `w depth h n r order ped rows y rail back`; `ped: 0` for a flat top |
| `colonnade`, `veranda` | columns along walls with a lean-to roof: `depth h bay r order beam rise rail floors`; `roof: 0` for none. Raised with `y`, they and `portico` stand on a solid base; `open: true` (or a floor thickness) leaves the space below free |
| `arcade` | arches: `depth h bay w open thick head`; `w` and `open` are the width and the height of one opening in meters; `depth: 0` stands on the wall line |
| `front` | shaped wall top: `shape h w thick finial urns holes: [{ x, y, w, h, head }]`; shapes are `mission dutch baroque stepped triangle arch ogee raised tablet`, or half an outline `[[0, 1], … [1, 0]]` from the middle to the end |
| `gable` | cross gable at the eaves: `w h rise out window` |
| `dormers` | `n` or `bay`, `w h in roof: 'gable' \| 'hip' \| 'shed' \| 'flat' \| 'round'`; needs a sloping roof |
| `bay` | bay window: `w depth h y shape: 'cant' \| 'box' \| 'bow' floors roof` |
| `tower` | `w d` or `r`, `n` (4, 6, 8 or `'round'`), `h`, `stages: [2, 1, 1]`, `shrink`, `belfry: {n, w, h}` or `false`, `clock: { r }`, `buttress`, `pinnacles`, `quoins`, `crenel`, `top`, `topH`, `topColor` |
| `turret` | a slim round tower on a corner: `mass corner w h y corbel` |
| `dome` / `cupola` | `r`, `drum` (height), `rise`, `shape`, `n`, `wins`, `columns`, `ribs`, `lantern`, `dome` (color), `roofSlot` |
| `minaret` | `r h balconies top topColor square` |
| `chimneys` | `at: [[x, z, top, w, d, deg], …]`, where `top` is the height above the ground (a stack always stands at least 0.7 m above the slope it goes through); `pots` |
| `buttresses` | `edges bay n w d h pinnacle` |
| `window`, `rose`, `clock` | one large opening: `y w h` or `y r petals`; a `clock` also stands free with `at: [x, z]` and `deg`, for the faces of a tower |
| `steps` | `w n h` (whole height) `out` (depth of the landing); up to 7 steps can be climbed from three sides, a longer narrow flight runs straight between side walls (`sides: true` or `false` decides otherwise) |
| `canopy`, `balcony`, `balustrade`, `fins`, `relief` | `w depth y …`; `canopy` and `balcony` also take `edges` |
| `bands` | level bands round a volume: `ys` (a list of heights), `h`, `d` or `out` (how far they stand out), `edges` (all by default), `color`; deep ones become ledges and roofs of walkways |
| `wall`, `gate` | free-standing: `path thick h crenel closed`; `at w h thick arches crenel roof` |
| `wall` with `ragged` | broken masonry: `ragged: 0.4` is the share of the height that may be missing; `h: [6, 2, 4]` gives a height per corner, `step` the length of a tooth; the broken tops slope and lean like real rubble; `holes: [{ edge, at, n, bay, w, h, sill, head: 'pointed' \| 'round' \| 'flat' }]` cuts window and arch openings, open to the sky where the top is broken |
| `sign` | raised letters: `text` (`\n` starts a line), `h` (height of a letter), `y`, `color`, `board` (color of the panel behind, or none), `w` (greatest width), `weight gap d`; on a wall with `mass edge x`, or free with `at deg`. Capitals, digits and `& ' . , : ! - / +`; accents are dropped, and other scripts are not available. Letters under 1.1 m show from the street only. Free letters belong at most 12 cm in front of the wall that carries them |
| `ivy` | leafy green skin on a wall or tower: `mass edge` with `u` or `x`, or `path: [[x, z], [x, z]]` on a free wall; `w h y thick lean color seed`; `over: true` where it hangs past the top or the ends of the wall |
| `prism` with `inset` | a body with battered walls (castle base, pylon, Tibetan monastery): `of h y inset slot top band bandColor`, windows on the slope as `rows: [{ y, h, w, bay, frame, hood, color, edges }]`; put volumes on top with `y` |
| `beacon` | a complete lighthouse tower: `at deg h` (foot to gallery), `r` (foot radius), `top` (radius under the gallery), `n` (4, 6, 8 sides or round), `curve` (0 straight, 0.6 concave), `flare` (spread foot); see *Lighthouses* below |
| `coveredbridge` | a roofed timber bridge that stays open to pass through, along x: `at deg len w h rise y`, `windows: {n, w, h, y, span, side}`, `vent` (open strip under the eaves), `portal: {shape: 'flat' \| 'cant' \| 'arch', w, h, crown: 'stepped' \| 'flat', color}`, `lanes: 2`, `truss: 'x' \| 'king' \| 'none'`, `arch: true` (Burr arch), `shelter` (roofed porch at each end), `drop` (depth of the abutments), `abut`, `piers: [[x, thick]]`, `color trimColor timber stone roofColor` |
| `truss` | steel or timber lattice between two points of its lower chord: `from [x, y, z]`, `to [x, y, z]`, `h` (depth, may be negative), `w` (distance between two planes; 0 for one), `bays`, `type: 'warren' \| 'pratt' \| 'x' \| 'posts'`, `sag` and `camber` (rise of the lower and upper chord at the middle, for arches and bows), `r web color ties` |
| `archbridge` | masonry or concrete arches, straight or along a deck line: see *Bridges* below |
| `deck` | a bridge deck with roadway, railings and piers along a deck line: see *Bridges* below |
| `cable` | a hanging cable or chain (`sag` above 0), an arch rib (`sag` below 0) or a straight stay: see *Bridges* below |
| `karahafu` | the humped porch roof of Japanese shrines, temples and bath houses, on two posts: `mass edge w depth y` (height of its eaves), `rise in post posts color trim wood fieldColor crest` (`post` is the radius of a post) |
| `torii` | Shinto gate: `at deg w h r color top style: 'myojin' \| 'shinmei'` |
| `ridge` | a ridge with rising ends for Hokkien and Taiwanese temple roofs: `at deg w y h tail color` |
| `rock` | natural rock: `at w d deg` or `of` a mapped outline, `h`, `shape: 'crag' \| 'boulder' \| 'stack' \| 'table' \| 'balanced'` or a profile `[[0, 1], … [1, 0.2]]` (height, width), `lean: [x, z]`, `rough`, `seed`, `top` (color of a grassy top, slot `roof2`); slot `base` unless given |
| `falls` | a waterfall with its cliff, on uneven ground: see *Waterfalls* below |
| `cave`, `crag`, `rockarch` | a cave mouth in a slope, a large natural rock, a natural arch: see *Caves and natural rocks* below |
| `dam` | a dam along its crest line, fitted to the valley: see *Dams* below |
| `rampart` | bastioned earth or masonry rampart along its outer line: `path h batter walk slope parapet: { t, h } closed`, `color` of the face, `top` color of the turf (slot `roof2`, so set `mat: { roof2: 'gravel' }`) |
| `column`, `obelisk`, `flag`, `finial` | small monuments at `at: [x, z]` and `y`; `column` takes `statue: h` with `figure: { … }` for the figure on top |
| `statue`, `sculpt` | smooth sculpture: people, riders, animals and free shapes, see *Sculpture* below |
| `box`, `boxes`, `turned`, `prism`, `rods`, `sheet` | plain solids, for what nothing else covers: `box` takes `at: [x, y, z]` and `size: [w, h, d]`, `boxes` a list `at: [[x, y, z, w, h, d, deg], …]`, both with y at the foot; `turned` takes `layers: [[y, r], …]` with heights from the ground (no separate `y`), `rods` takes `lines: [[a, b, r], …]`, `sheet` takes `faces` (`one: true` draws them from one side only, `copies: [[x, y, z], …]` repeats them at each place). A thin upright box with `slot: 'glass'` gets a frame and glazing bars near by; say `bars: false` for a plain pane |

`fins` repeat along the whole edge at `bay` spacing; they have no count. A `relief` in front of a ribbon
window takes the place of the window behind it. Edges are numbered from the first point of the outline;
a hand-written `ring` that runs the other way round is turned over, which reverses its numbers.

Battlements (`crenel`) take `{ w, gap, h, t, style: 'square' | 'pointed' | 'swallow' }`. A tower's
`top` is any curved cap from the roof table, or `crenel`, `lantern`, `gable`, `flat`, `broach` or
`none`. Column `order` is `doric ionic corinthian square`. A finial is `ball cross crescent spire vane`.

## Sculpture

`statue` draws a figure on an optional pedestal: `at y deg h pedestal: [w, h] stone base color`. `h` is the height of the
figure without its pedestal; it looks along the front of the design. The surface is one smooth skin, and the triangles of a
level are shared between all figures, so a monument that is only a statue becomes fine and a row of rooftop figures stays
cheap. `detail` (1) gives one figure more or less.

| Key | Values |
| --- | --- |
| `kind` | `person` (default) `angel horse rider lion eagle bust` |
| `pose` | person: `stand walk sit ride lotus kneel`; lion: `sit lie stand`; horse and rider use `gait: 'stand' \| 'walk' \| 'rear' \| 'leap'` |
| `arms` | one name, or `[left, right]`: `down bent chest pray hip point out raise staff lap reins`, or `[elbow, wrist, hand]` as three points |
| `wear` | `robe suit coat dress toga armor none`, with `cape woman slim`; `cape: 'fly'` blows out behind |
| `hat`, `hair`, `beard` | `brim top cowboy cap bicorne tricorne mitre crown helmet turban veil feather topknot`; `short long bun curls none`; `true` or `'long'` |
| `hold` | `[left, right]` of `staff crozier spear flag cross sword book scroll torch wreath palm child` |
| `seat` | for `sit`: `false`, or `'throne'` for a seat with a back |
| `wings`, `halo` | `true` |
| `add` | more volumes in the figure's own units, as in `sculpt` below: a shield, a dog, a bundle |
| colors | `color` for all of it; `cloth skin hairColor hatColor holdColor shoes seatColor haloColor horseColor` for painted figures |

Without `pedestal` a figure gets a small block, `[2, 2.4]`; say `[0, 0]` for one that stands on something you have drawn.

A person is 1 high in its own units, with the soles at 0, the hands beside the hips at 0.45, the shoulders at 0.79 and the
eyes at 0.94; the left hand is at +x. Points of `arms` use these units, and x points outward for either arm: the kit mirrors
the right one.

`sculpt` blends your own volumes: `at y deg h shapes color slot detail`. `h` is the finished height and `tall` the height of
the shapes in their own units; leave it out when they are in meters. Every shape takes `color`, `mirror: true` (the same at -x), `k` (how
far it melts into the ones before it; 0.03 of the height is soft, 0.004 leaves a crease) and `cut: true` (takes it away):

```js
{ limb: [[x, y, z, r], …] }                               // a chain of round pieces, a radius per point
{ ball: [x, y, z], r: 0.1 }                               // or r: [rx, ry, rz] and turn: [yaw, pitch, roll]
{ box: [x, y, z], size: [w, h, d], round: 0.02, turn }    // the middle of the box
{ skirt: [x, z], y: [low, top], low: [rx, rz], top: [rx, rz], folds: 9, depth: 0.1, lean: [x, z] }
```

Work from the photograph: pose, dress, what the hands hold and the height of the pedestal against the figure identify a
statue long before its face does. Bronze is dark (`4d4a3c`), old bronze green-gray (`6f8a78`), marble warm white.

## Lighthouses

`beacon` draws the shaft, its openings, the gallery and the glazed lantern. Everything has a default:

- `color`, `marks: [[from, to, color], …]` (bands of the day mark, meters from the foot) or
  `spiral: { turns, bands, color }` (barber stripes);
- `door: { deg, w, h, y, color }` and `windows: { n, deg, from, to, w, h, step, frame }`, or `false`; `deg` is the
  side they face, 0 for +z and 90 for +x, and may be a list;
- `gallery: { out, style: 'corbel' | 'brackets' | 'plain', rail: 'iron' | 'solid' | false, color, deck }` or `false`;
- `watch: { r, h, out, color }`: a watch room with its own small gallery above the main one;
- `lantern: { r, h, sill, n, bars: 'square' | 'diamond' | 'none', top: 'dome' | 'cone' | 'ogee' | …, rise, color, roof,
  sillColor, vane }` or `false`;
- `legs: 4 | 6 | 8` with `stages` makes an iron skeleton tower round a stair tube (`tube` is its radius, or `false`).

Compare the photograph for the lantern's color and shape, the number of galleries and the day mark: these
identify a lighthouse. A tower on a house takes `y` (the height of the roof it rises from) or stands at the wall.

## Waterfalls

`falls` draws one drop: the wall of rock, the water in front of it, the lip and a foot pool. It needs
`plan.ground`, because the rock is fitted to the terrain. Several drops are several parts.
A few `rock` boulders beside the foot make the pool look natural.

| Key | Meaning |
| --- | --- |
| `top`, `foot` | `[x, z]` of the lip and of the foot; the fall line runs between them |
| `w`, `spread` | width of the water at the lip, and how much wider it is at the foot (1.35 by default) |
| `wide` | width of the rock wall; it tapers into the slope at both ends |
| `batter` | how far the wall leans back, as a share of its height |
| `split` | gaps between separate streams, `[[-0.2, 0.1], …]`, across the width from -1 to 1 |
| `pool` | radius of the foot pool, or `false` |
| `color`, `cap`, `water`, `river`, `poolColor` | rock, turf on the lip, falling water, the river above it and the pool; `seed` changes the shape of the rock; `fine: true` spends more triangles on the most distant model of a very large fall |
| `detail`, `ledges` | share of triangles for rock and water (1 by default; about 2.6 for a single drop, 0.8 for two, 0.45 for three, so that the design stays inside the budget); `ledges: false` leaves out the green ledges |

The map draws its own river as well. A placement that carries its water in the model names the area
where the map must leave its water out (`waterCutout`), and one that must stay visible through
trees names the area that is kept free of them (`buildingCutout`).

## Caves and natural rocks

These parts need no volume: write `masses: []`. Give the `base` material a raw stone (`stone_limestone_raw`,
`stone_sandstone_raw`, `stone_basalt_raw`, `stone_granite`), never an ashlar or brick one, which draws courses of
blocks on natural rock.

`cave` is a face of rock that stands out of the real slope (`plan.ground`), with the opening in it and a dark
recess that follows the ground inward.

| Key | Meaning |
| --- | --- |
| `at`, `toward` | the middle of the mouth; the direction it faces (downhill unless given) |
| `w`, `h`, `arch`, `skew` | width and height of the opening; 2 is a round arch, 3 to 7 a flat shelter, below 2 pointed; `skew` moves the top to one side |
| `wide`, `high`, `batter`, `taper` | width and height of the rock around it; how far it leans back; how it falls off to the sides |
| `depth`, `floor` | depth of the recess and color of its floor |
| `rough`, `beds`, `bed`, `ledges`, `seed` | relief; strength and height of level beds; share of ledges with green on them |
| `color`, `stain`, `cap` | rock, its dark streaks, and the turf on its top (slot `wall`) |
| `stream` | `{ w, x, color, out }`, a river out of the mouth |

`crag` is a sea stack, tor, butte or boulder, the same rock at every level of detail.

| Key | Meaning |
| --- | --- |
| `at w d deg`, or `of`, or `ring` | an oval, a mapped outline or a hand-drawn one; `y` lifts it onto another rock |
| `h`, `shape`, `lean` | height; `dome`, `peak`, `stack`, `table`, `boulder`, `mushroom`, or a list of widths from the foot to the top; `[x, z]` offset of the top |
| `cap`, `capFrom`, `capSlope` | color of the growth on level faces, from which share of the height, and how steep it still grows |
| `tide`, `tideColor` | height of a dark band above the water |
| `rough`, `ribs`, `beds`, `bed`, `stain`, `seed`, `detail` | relief; upright ribs; level beds; as for `cave`; share of triangles (use less for the small rocks beside a big one) |

`rockarch` follows a line of points `path: [[x, y, z, r], …]`, `flat` times as deep as it is wide. `bend` 0 joins
the points with straight pieces, 1 with a smooth curve. Start and end below the ground, or below low water
for a rock in the sea. The design's `bury` (0.9 m by default) says how far a `crag` goes below its datum.

## Dams

`dam` follows the mapped crest line and reaches down to the terrain on its downstream side. `at` and `w`
of everything placed on it run in meters along that line, from its first point.

| Key | Meaning |
| --- | --- |
| `type` | `gravity` (a sloping concrete face), `arch` (thin, nearly upright), `embankment` (earth or rock on both sides) or `wall` |
| `path`, `down` | the crest line `[[x, z], …]`, and any point on the downstream side |
| `y`, `h`, `walk` | height of the crest above the ground at the anchor, greatest height of the dam, width of the crest |
| `batter`, `neck`, `up` | slope of the face as run over drop; height of the upright part at the top; slope of the upstream side |
| `parapet`, `road`, `color`, `block` | `{ h, t }` or `false`; color of the crest; color of the face; distance between its upright joints |
| `spill` | overflow sections: `at w bays gate` (depth of the opening), `pier color gates gateColor open: [bay, …]`, `chute: false` where the water drops free, `wall` (height of the walls beside the chute), `bridge deck rise` (the crossing over the bays), `nose`, `flow` (falling water), `hoist: { h, d, house, color }` for lift gates |
| `ribs`, `ports`, `houses` | buttresses `{ every, t, out }`; outlets in the face `{ at, n, gap, w, h, dd }`, with `dd` below the crest; small buildings on the crest `{ at, w, d, h, roof, windows }` |

Powerhouses, intake towers and lock walls are separate volumes. The published terrain was measured with
the dams standing, so it often rises as a slope right in front of the face. A dam then also needs a
terrain grade that brings the valley floor back to its foot
(`content/earth/source/site-grades/`, see its [GROUND.md](../../earth/source/GROUND.md)).

## Bridges

A placed bridge has a deck line, `replaceRoads.deckProfile` in its placement: `[x, y, z]` along the bridge, with y
measured from the placement's datum. The app joins its roads and railways to both ends of that line, so the
model's roadway has to lie on it. Give the same points as `path` to `archbridge` and `deck`; curves and slopes
follow. Without `path` both run straight for `len` meters from `at`, turned by `deg`, with the road at `y` and `hump`
higher in the middle.

| Part | Keys |
| --- | --- |
| `archbridge` | `w`, `drop` (from the lower end of the road down into the ground), `spans: [[x, width, rise, crown], …]` with `crown` the masonry above the opening, `pointed`, `ring` (depth of the voussoirs or `false`), `course` (string course: `h out down color`), `pilasters` (buttresses on the piers: `out top share w color`), `cutwaters` (`true` or their height), `color ringColor` |
| `deck` | `w thick`, `girders: { n, h, w, in, color }`, `piers: [{ x, w, d, foot, cap: { h, out }, twin, round, pointed, batter, color }]` with `w` along the bridge, `d` across it and `foot` as a height |
| both | `deck` (color of the roadway), `lanes` (lines are drawn between them), `tracks` (ballast, rails, sleepers), `walk kerb walkColor`, `lamps: { every, h, arm, side, color }`, `parapet: { h, t, style: 'solid' \| 'rail', bars, every, in, side, color, cap }` or `false` |
| `cable` | `from to` as `[x, y, z]`, `sag`, `lean`, `r` or `box: [w, h]`, `w` (two ribs that far apart), `hang: { every, y: [y0, y1], r, color }` for hangers down to the deck, `brace: { every, from, r }` between two ribs |
| `truss` | see the table above; `sag` and `camber` bend it into a latticed arch |

Long rows of posts, hangers and lattice thin out by themselves at the coarse levels.

Where a level cannot afford windows, its walls take the average color of masonry and glass, so a tower does
not turn pale with distance. That covers windows from `face`. Windows or piers that a design adds as parts
with `near: 1` are missing from the skyline level: compare that level with the street level, and add a plain
stand-in with `far: 0` if the color changes.

### Fit the deck to its banks

Compare both ends of the deck with the published ground before the model is finished. Where a deck ends
below the top of its bank, the road runs into the hill, and a clearance grade only digs a pit there. Lift
the bridge instead:

```js
raise: { by: [3.1, 0.012, 0], foot: -8, top: -1.5 }
```

Every point above `top` rises by `c + ax · x + az · z` (`by: [c, ax, az]`), points at or below `foot` stay,
and the piers stretch between them. Apply the same lift to `deckHeights` and `deckProfile` in the placement.

## Uneven ground

A design is written as if the ground were level at y = 0. Where it is not, the plan carries `ground`, a
grid of terrain heights round the anchor, and the kit sets the pieces on it when it draws them:

- volumes that touch share one height, and their walls run down to the lowest ground beside them;
- free-standing towers, gates, houses, columns and statues each stand on their own ground;
- `wall`, `rampart` and long thin volumes follow the slope;
- thin slabs drawn as lawns or yards are left out, because the terrain itself shows there.

So build a castle on a hill from separate pieces where it stands on separate ground, and do not add slabs
of grass. `ground: false` in a design keeps everything on one level, for sites that were terraced.

## Colors and materials

`tone` holds hex colors for `wall wall2 roof roof2 trim base glass door metal gold`. `mat` names one
material graph for each surface. Only the graphs that
[standard-materials.mjs](../../../packages/worldgen/scripts/standard-materials.mjs) gives a repeat
(`MATERIAL_REPEAT_METERS`) can be exported. The usual ones:

- walls: `stone_ashlar stone_limestone stone_sandstone stone_granite stone_marble stone_drywall
  brick stucco plaster_lime earth_adobe concrete_plain concrete_panel wood_painted_lap
  wood_painted_shingle wood_vertical wood_log metal_painted`
- roofs: `slate tile_ceramic tile_flat tile_glazed shingle_cedar shingle_asphalt thatch
  metal_standing_seam metal_copper metal_painted membrane gravel`

Read colors from the photograph's sunlit wall, not its shaded one. The renderer shows a lit wall at
about four fifths of its palette color, and the kit lifts the colors to make up for it. Strong reds and
yellows of brick, sandstone and tile are toned down, because photographs of sunlit masonry exaggerate them.

`trim` is the surface of thin dressings: surrounds, sills, courses, columns. They are cut from one piece, so the kit draws them
without block joints. A volume, wall, screen or prism that asks for `slot: 'trim'` gets `block` instead, the same stone with its
joints. Metal figures and rods take `slot: 'bronze'`, painted ones `paint`; both are smooth.

## Trees and mapped buildings

The map scatters plants on wooded ground. It keeps about 15 m clear of a landmark only where the placement
has a `buildingCutout` or `groundCutout`, or where the anchor lies in a mapped building. A landmark without
a mapped building therefore needs a cutout that follows its outline, or trees will grow through it.

## Openings

Draw windows with `face`, or with the part `window`. Both give glass that reflects by day and is lit at night, in a plain
painted frame. A free pane is a `box` with `slot: 'glass'`. A dark box in a wall color stays a dead gray patch in the app.

An opening without glass is different. A gateway, a belfry or an open arcade must stay open, so that people can walk or
look through. Where that is not possible (the back of a niche, an unglazed slit), use a `glass` color that is almost black or
dark brown: the kit then draws a matt dark surface that is not lit at night.

## Details that are easy to get wrong

- Edges of a `rect` are 0 = +z, 1 = +x, 2 = -z, 3 = -x. `x` on a wall part counts from the start of the edge and
  overrides `u`. A hand-drawn ring may be turned round by the kit, so look at a render before trusting its edge numbers.
- A free `window` or `door` with `deg` faces (-sin deg, cos deg): 0 = +z, 90 = -x, -90 = +x, 180 = -z. Round a drum, the
  part at the angle `a` from +z toward +x takes `deg: -a`.
- Free `window` parts take a pointed head unless `head` says otherwise. A row object in `face.rows` keeps the head and
  size of the wall's own style unless it gives them.
- Walls narrower than one window bay stay blank. Give a small round bay free `window` parts.
- A `base` taller than the basement windows hides them; draw them as thin `boxes` in front of it.
- A `clock` with `at` needs `edge` too. `steps` ignores `y`, and `portico` ignores `at`.
- `rock` and a ragged `wall` always reach down below their `y`. Cut two tiers of openings into one tall wall, not into two
  walls on top of each other.
- `cornice: 'corbel'` also runs across gable ends.
- The ridge takes a darker tone of the roof color; `cap` in `roof` sets another one.

## Detail levels

One design makes all four levels. Each level tries settings from rich to plain and keeps the first
that fits its budget: 1,000, 4,000, 16,000 and 64,000 triangles. Close up, windows are cut into the
wall with reveals, frames and glazing bars. Farther off they become flat panes, and bays merge.
A small building has triangles to spare at the closest level. They go into stepped moldings, carved capitals, round tile ends,
broken wall tops, gutters and downpipes. Where the photograph shows none, `gutter: false` (in the design or in one roof) and
`tileEnds: false` (in a roof) leave them out; `gutterColor` sets the color.
Volumes, roofs and towers stay at every level, so the outline never changes. A design that cannot fit
throws an error that names the level; use fewer volumes or a simpler `of`.

## What makes a good design

1. **Start from the mapped outline.** Find the front from the photograph, the streets and the paths.
2. **Get the big shape right first:** which volumes rise above others, how the roofs run, where the
   towers stand. Compare height with width in the photograph.
3. **Count.** Storeys, bays, columns and towers are visible facts.
4. **Put the budget into what people recognize,** such as a dome, a porch or a shaped gable. Sides
   that no photograph shows repeat the visible ones, and the record says so.
5. **Look at every render** from the front, from behind and at district level, next to the photograph.
6. **Give parts a `mass`.** `door`, `window` and the like go on the wall of `mass` and `edge`. `door`, `portal`, `window`,
   `rose`, `steps`, `clock` and `sign` also stand on their own with `at: [x, z]` and `deg`, and then without a `mass`.
7. **Say what you know.** `reference-observations.json` lists what was read from which source, and
   what is an estimate.

A volume with `slot: 'base'` up to 2.6 m high, or any volume up to 1.2 m on the ground, is a podium: its level top gets its
own surface. Where the roofs are tiles, slates, shingles or thatch, a level roof takes the surface `flat` (roofing
membrane) instead, in the roof's color. A roof's own `color` or `slot` wins.

Two different surfaces must never share a plane, because they flicker. The kit keeps its own parts
apart. When you place `box`, `relief` or `prism` by hand, leave at least 3 cm.

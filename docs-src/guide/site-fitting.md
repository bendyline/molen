# Site fitting: room for an override in a city block

Find where a place of the host's own can stand on the mapped city: survey the map around a point,
fit the largest rectangle inside one block, show a translucent ghost of what would stand there,
and set the [map override](earth-view.md#overrides-replacing-mapped-places) it describes when
the player agrees.

## Fit, preview, set

```ts
import type { EarthOverride, SiteFitArea } from '@bendyline/molen-earth/client';

// The host's own place, laid out in whatever rectangle it is given.
const fountainPlaza = (area: SiteFitArea): EarthOverride => ({
  id: 'fountain-plaza',
  area,
  surface: 'plaza',
  clear: { roads: true },                           // take in the footpaths it absorbs
  props: [{ id: 'fountain', model: 'my.host.fountain', position: [0, 0] }],
});

// The walker's target point and heading, `showPrompt` and `reason` are the host's own.
const ahead = view.buildingAt({ latitude, longitude, radius: 12 });
const fit = view.fitSite({
  seed: { center: [longitude, latitude], heading: walkerHeading + Math.PI, building: ahead?.id },
  size: { min: [20, 20], preferred: [45, 35], max: [60, 50] },
  maxRelief: 3,                                     // meters across the site
});

if (fit.area !== undefined) {
  const ghost = view.overrides.preview(fountainPlaza(fit.area), {
    state: fit.ok ? 'ok' : 'blocked',
    removals: fit.removes,                          // the buildings it replaces, in red
  });
  showPrompt(fit.ok ? `Build here: replaces ${fit.removes.length} buildings` : reason(fit.blockers));
  // When the player confirms:
  if (fit.ok) view.overrides.set(fountainPlaza(fit.area));
  ghost.dispose();
}
```

`view.fitSite` surveys the map around the seed and fits a rectangle inside one block: it never
crosses a road or railway, never covers a landmark, never overlaps another override, keeps off
water, and is refused on steep ground. Its `area` is exactly an override's `area`, so the host
lays its place out in it and sets that. Call it again as the player turns (a few times a second
is fine) and `update` the ghost with the new rectangle; both are cheap.

## Surveying the map

```ts
const survey = view.survey({ latitude, longitude, radius: 150 });
survey.complete;     // the finest tiles over the whole square are on screen
survey.ways;         // roads, paths, railways, runways: kind, class, name, width as drawn, lines
survey.water;        // water areas (outlines) and waterways (lines, width)
survey.buildings;    // mapped footprints from the finest tiles, as `buildingAt` reports them
survey.landmarks;    // catalogued landmarks, `loaded` or still loading
survey.overrides;    // overrides already set, as their rectangles
```

`view.survey({ latitude, longitude, radius })` reads the map the view streams around a place
(radius 120 m by default, at most 500), as the overrides set have edited it. Everything is in
`[longitude, latitude]`:

| Field | What it holds |
|---|---|
| `ways` | Every way that crosses the ground, named or not: `kind` (`street`, `service`, `motorway`, `path`, `rail`, `runway`), the map's `class` and `subclass`, `name`, `ref`, `width` in meters as the renderer draws it, `bridge`, `tunnel`, `layer`, and its center `lines` clipped to the square of side `2 × radius` |
| `water` | Water areas as outer rings (`outlines`) and waterways as center `lines` with their `width` |
| `buildings` | Mapped buildings within `radius`, from the finest tiles only, so no merged footprints of a coarse tile; one an override placed has `override` set |
| `landmarks` | Catalogued landmarks whose extent comes within `radius`: `id`, `title`, `anchor`, `bounds`, and whether the model is `loaded`. They come from the catalog, so one still loading is reported |
| `overrides` | Overrides already set whose rectangle reaches the square |

`complete` is true once the finest map tiles over the whole square are on screen and the landmark
catalog for it has loaded. Until then the survey reports what has streamed, and a fit is refused
as `incomplete`: ask again a moment later. A call is synchronous and takes well under a
millisecond once the tiles there have been read.

## Fitting a rectangle

`fitSite(survey, request)` is the fitter on its own: `view.fitSite` is a survey around the seed
followed by it, with the view's `groundHeight` for the relief check.

| Request field | Meaning |
|---|---|
| `seed.center` | The point the site grows from, `[longitude, latitude]` |
| `seed.heading` | The compass heading the site's front (its `-z` side) should face, radians; toward the player, for one |
| `seed.building` | A building id to start from (`buildingAt`, `survey.buildings`); without it, the building at `center`, if any |
| `size.min`, `size.preferred`, `size.max` | `[width along the front, depth]` in meters; at most 2000 |
| `setback` | Meters kept clear: `road` 2 (beyond a road's drawn edge), `rail` 6, `water` 3, `landmark` 10, `override` 2 |
| `blocking.paths` | Footpaths, cycleways and steps block the site (default false: it takes them in) |
| `blocking.service` | Alleys, driveways and parking aisles block it (default true) |
| `maxRelief` | Most meters the ground may rise across the site |
| `groundHeight` | Ground height at a place, for the relief check (`view.fitSite` brings the view's) |
| `radius` | How far `view.fitSite` surveys (default: enough for `size.max`) |

The site squares itself to the block: to the seed building's sides, or with no building to the
nearest street, taking of the four headings that fit the one nearest `seed.heading`. It starts at
the seed building (or the seed point) and grows on all four sides at once toward `preferred` (the
building's own extent when that is larger, never above `max`), each side stopping where it meets
a way, water, a landmark or another override with its setback. Where one side stops short, the
opposite side takes up what is left. It may run over neighboring buildings, which the override
then clears; a side is pulled back off any building it would cover by less than half, since the
map keeps such a building standing.

What comes back:

| Field | Meaning |
|---|---|
| `ok` | The site can stand: no blockers |
| `area` | `{ center, size, heading }`, an override's `area`, also when blocked (to draw it red) |
| `removes` | The mapped buildings the override would clear, by the map edit's own rule: one at least half inside goes whole |
| `absorbs` | Footpaths (and service roads, with `blocking.service: false`) running through it: give the override `clear: { roads: true }` to take them away |
| `blockers` | Every reason it cannot stand (below) |
| `relief` | Ground heights over the site, sampled on a 5 × 5 grid: `min`, `max`, `mean`, `range` |

| Blocker `kind` | Meaning |
|---|---|
| `way`, `water`, `landmark`, `override` | The site touches it (the seed is on it): `id`, `name`, `class`, `distance` from the seed |
| `building` | A building the site would cut through without clearing it |
| `small` | Smaller than `size.min`; `by` names what stopped it (`way`, `water`, `landmark`, `override` or `building`) and which one |
| `relief` | The ground rises more than `maxRelief` across it |
| `incomplete` | The survey is not complete over it, or the ground under it has not streamed |

The fit is plain, deterministic arithmetic: the same survey and request give the same answer.

## Previewing a site

```ts
const ghost = view.overrides.preview(override, { state: 'ok', removals: fit.removes });
await ghost.ready;                                  // on screen
ghost.update(nextOverride, { state: 'blocked' });   // cheap; a few times a second is fine
ghost.dispose();
```

`view.overrides.preview(override, options)` draws a translucent ghost of an override without
changing the map: its rectangle as a faint fill draped on the ground with a ribbon and a low wall
along its edge, its buildings as see-through blocks of their height, its models and scene as
boxes, trees as cones, and the mapped buildings in `removals` as red blocks. `state` colors it:
`ok` a calm green, `blocked` red, `neutral` white (the default); `opacity` scales it. A ghost is
never solid to a walker or a vehicle, casts no shadow, stays through a re-anchor of the view, and
throws, like `overrides.set`, for an override that is invalid.

The preview does not load models: a model is a box 8 m on a side times its `scale`, and a scene
is its ground footprint 6 m tall. Describe the real shape with `silhouette`, boxes and cylinders
in the override's frame, which replace those boxes:

```ts
view.overrides.preview(ferrisWheel, {
  silhouette: [
    { shape: 'cylinder', axis: 'x', center: [0, 26, 0], size: [4, 50, 50] },   // the wheel
    { shape: 'box', center: [0, 2, 0], size: [16, 4, 10] },                      // its base
  ],
});
```

## Without a view

```ts
import { fitSite, type EarthSurvey } from '@bendyline/molen-earth/sites';

const fit = fitSite(survey, { seed: { center }, size: { min, preferred, max } });
```

`@bendyline/molen-earth/sites` is the fitter alone, with the survey's types: no three.js, no Earth
view and no kernel runtime, so it runs in a page before any 3D loads, in a worker or in Node (a
survey is plain data a host can keep or send). `@bendyline/molen-earth/client` exports the same,
and `EarthSiteSurvey` and `surveyEarth` for a host composing its own view.

## On an older engine

An engine without these has no `view.survey`, `view.fitSite` or `view.overrides.preview`: check
for them before use, and fall back to placing by eye.

```ts
const canFit = typeof view.fitSite === 'function' && typeof view.overrides.preview === 'function';
```

## Saved overrides

A game that saves the overrides a player set can mount with them all, and keep the view when one
no longer validates (an asset renamed, a limit changed):

```ts
const view = await mountEarthView({ /* … */ overrides: saved, onInvalidOverride: 'skip' });
const check = validateEarthOverride(candidate);     // { ok: true } or { ok: false, error }
```

With `onInvalidOverride: 'skip'` an invalid override, or a second one with an id already taken,
is reported through `onError` (context `map override <id>`) and left out; the default, `'throw'`,
refuses the mount. `validateEarthOverride` checks one without setting it.

## Limits

- Widths are the drawn widths of the map: mapped, fitted between the buildings that line a street,
  or the class's default. A street drawn narrower than it is in life leaves the site closer to it.
- Building outlines are outer rings, so a courtyard counts as covered, and islands in a water area
  count as water.
- The map edit takes a cleared building whole, so a building partly outside the site goes with it.
- A landmark the catalog gives no extent is kept 15 m from its anchor, plus its setback.
- The ghost's models and scene are boxes unless a `silhouette` describes them.

# Cableways

`view.cableways` lays chairlifts, gondolas, aerial trams and funiculars over the live map, running
and ready to ride. Say where the line goes: the view stands the towers, hangs the ropes clear of the
ground, builds a station with a deck at each end and sends the chairs or cabins round. A walker
boards one with the interact key, as any ride ([rides](rides.md)), and is let off at the far
station.

```ts
view.cableways.set({
  id: 'summit-express',
  title: 'Summit Express',
  kind: 'chairlift',
  line: [
    { latitude: 47.4241, longitude: -121.4162 },
    { latitude: 47.4171, longitude: -121.4254 },
  ],
});
```

## The cableway

| Field | Default | What it is |
|---|---|---|
| `id` | | Unique in the view, without a `#`. Setting one with an id in use replaces it. |
| `title` | | What the prompt names: "Ride the Summit Express". |
| `kind` | | `chairlift`, `gondola`, `tram` or `funicular`. |
| `line` | | From one station to the other, 2 to 64 points, one at each bend. |
| `towers` | spaced evenly | Where the towers stand, meters along the line. `[]` is none. |
| `height` | 10, 16 or 32 m | The rope over the ground at a tower. A tower is raised where a hill would come too near, not for buildings: give a height that clears them. A rope hangs at most 7% of its span. |
| `speed` | 5, 6, 9 or 4 m/s | Between the stations. |
| `headway` | 8 or 14 s | Between one chair or cabin and the next. |
| `seats` | 4, 6, 8 or 8 | Of a chair (2 to 8), gondola (2 to 6), tram or funicular (2 to 12). |
| `color` | by kind | `#rrggbb` of the chairs or cabins and the stations' roofs. |
| `deck` | gray | `#rrggbb` of the stations' decks. Lying [snow](snow.md) whitens them, and the roofs, by itself. |

A chairlift or gondola is a loop: out on the right, round a wheel, back on the left, slow through
the stations. A chairlift at 2.6 m/s or less keeps its speed through them, as an older one does.

A tram has two cabins on two ropes, a funicular two carriages on a track with a loop in the middle.
They leave together, pass half way and wait 25 seconds at the stations. A funicular's track runs
near the ground, smoother than it, and crosses a dip on piers; its carriages tilt with it. Towers,
`height` and `headway` do not apply to it, and `headway` does not to a tram.

`checkEarthCableway(cableway)` throws an error that says what is wrong, as `set` does.

## Riding

Every seat of a chair or cabin near the walker is in `view.rides.list()`, its scene
`cableway:<id>`. `view.rides.board()` takes the one in reach, and only one that is leaving the
station is offered. At the far station the view asks the ride to let the viewer off, which it does
at the first place with the deck under it, so `ridechange` reports `leaving` and then `left` with
the reason `exit`. Getting off on the way works as on any ride: asked twice, the walker is back where
they boarded.

`view.cableways.skip()` goes straight to where the chair or cabin comes into the far station, behind
the shade a forced exit uses. It moves the cableway's clock, so every carrier steps on together. It
returns false when the viewer rides none, or is nearly there.

`view.cableways.status(id)` says how long the line is, how long a trip takes, how many carriers run
and whether it is standing yet. Nothing stands until the ground at both stations has streamed; as
finer ground arrives the line is hung again.

## What it does not do

- It clears nothing. Trees and buildings under the line stay unless the host removes them with an
  [override](earth-view.md#overrides-replacing-mapped-places) whose area is a line and a width. A paved or snowy ground
  patch under each station keeps grass from showing through the deck.
- It cannot dig: a funicular where the real one runs in a cutting runs over the ground.
- It makes no sound. (A [replay](earth-replay.md) shows its carriers where they were.)
- Cable cars in the map tiles are not used to place any.
- Ropes and carriers are not solid. Towers and decks are.

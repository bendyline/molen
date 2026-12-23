# Drawing a road vehicle

Every car can have a module of its own, `cars/<slug>.mjs`. The shared builder
(`../road-vehicle-geometry.mjs`) turns a recipe's numbers into a complete, driveable car: shell,
glass, arches, shuts, wheels, cabin, collision parts. The module replaces the parts of that shape
that make a car recognisable, so two cars with similar numbers no longer look alike.

`cars/toyota-camry-2025.mjs`, `cars/porsche-911-2017.mjs`, `cars/ford-f-150-2025.mjs` and
`cars/fiat-500-2012.mjs` are worked examples of a sedan, a sports car, a pickup and a city car.

## Sources and marks

- Draw from public-domain, CC0, CC BY or CC BY-SA photographs, cited in the vehicle's README with
  author and licence, and from published dimensions. Never from commercial map imagery, or from
  photos that are all rights reserved, non-commercial, no-derivatives or of unknown licence
  ([ASSET-PACKS.md](../../../../content/ASSET-PACKS.md)).
- Where no open source settles a shape, use a plain generic one and say so in the README.
- No emblem, wordmark, model lettering or badge shape. Badge spots hold the builder's plain ring.
  Do not reproduce a trademarked grille outline or a maker's light signature: keep the size, place
  and general proportion of the lamp or grille and draw a generic graphic inside it
  ([NOTICE.md](../../../../content/entities/NOTICE.md)).

## The module

```js
/** 2025 Example: one sentence on what makes this car itself. */
export default {
  // biome-ignore format: point tables read best a row at a time
  lines: { hood: [[0.22, 0.68], [0.5, 0.47]] /* ... */ },
  omit: ['lamps'],
  // biome-ignore format: point tables read best a row at a time
  dress({ lamp, hoodLine, materials: { black, light } }) { /* ... */ },
  interior: { seats: 'bucket', dashForm: 'sweep', wheel: { hub: 'round' } },
};
```

Every entry is optional; what a module leaves out keeps the recipe's shape. A recipe's
top-level `"coachwork": false` ignores the module, for a before and after.

### `lines`: the body's curves

Read them off a side-on photo as proportions. `z` is a fraction of the length from the middle of
the car (+0.5 the nose, -0.5 the tail), `y` a fraction of the height from the ground, half-widths a
fraction of half the width. Lifts, setbacks and widths of parts are metres. A curve runs smoothly
through its points without overshoot; a third element `1` makes a point a corner.

| Key | Points | What it draws |
| --- | --- | --- |
| `hood` | `[z, y]` | the fender tops, windshield base to nose |
| `hoodSections` | `{ at: z, lift: [[u, m]] }` | the hood's height over that edge, across `u` (0 centre, 1 edge): a flat clamshell, a power bulge, a hood sunk between its wings (negative) |
| `belt` | `[z, y]` | the window line, rear glass to windshield base |
| `deck`, `deckSections` | as the hood | the trunk lid or bed rail, rear glass to tail |
| `roof` | `[z, y]` | the roof's edge above the side windows. The crown (`form.roofCrown`, metres) stands on top of it, and the two together must reach the car's height |
| `roofHalf` | `[z, k]` | the roof's half-width |
| `plan` | `[z, k]` | the body's half-width seen from above; its widest point is 1 |
| `sections` | `{ at: z, knots: [[t, k]] }` | the side from sill (`t` 0) to belt or hood edge (`t` 1). Every station has the same number of knots, and knot n runs on to knot n of the next as one crisp line: a rising sill crease, a shoulder, a haunch |
| `nose`, `tail` | `[y, m]` | how far each end stands back from its longest point: chin, bumper shelf, lid and lip |
| `windows` | see below | the daylight opening |

`windows` takes an `outline` of `[z, y, radius?]` points (`y` 0.6 and 1 are clipped to the belt and
the roof edge, so only corners you mean need exact heights), `posts` `[zAtBelt, zAtRoof, width m,
finish?]`, `frame` (black band, m), `radius` and `margin` (m), `trim` (`chrome`, `black`, `body`),
`trimEdge` (`all`, `lower`, `upper`), `trimWidth` (m), and the finish (`black`, `body`, `roof`) of
the `quarter` panel behind the glass and the `header` above it. `left` (the driver's side, +X) and
`right` hold entries that differ on one side, for asymmetric doors.

Panels are flat facets on purpose ([medium-fi](../../../../docs-src/guide/medium-fi.md)): five to
seven knots and four to six stations are enough. Keep neighbouring stations' knots at similar
heights, or the facets twist.

### `dress(kit)`: the car's own parts

`omit` leaves out a standard part (`lamps`, `tail`, `grille`, `intake`, `handles`, `mirrors`,
`badges`, `rail` for a sliding door's, `valance` for the low strip across each end, `tonneau` for an
open car's folded top) so `dress` can draw it. The kit holds the builder's dimensions, materials and these fittings, all laid on the
finished skin and cut where the drawn nose or tail turns:

| Fitting | Use |
| --- | --- |
| `lamp(end, side, outline, [[shape, material, lift?]], options)` | a dark housing with lit shapes in it |
| `opening(end, side, outline, options)`, `bars(end, side, outline, count, w, material, options)` | grilles, vents, intakes |
| `patch`, `block`, `line` | flat panels, raised panels, trim lines on an end |
| `sidePatch`, `sideBlock`, `sideLine` | the same on the body side: cladding, creases, side vents |
| `glassLine`, `glassPatch` | the same on the side glass and pillars, belt to roof edge: pillar trims, a painted fin, a van's door shuts |
| `hoodLine`, `hoodPatch` | hood and trunk shut lines, vents, stripes |
| `wingLamp` | headlamp parts lying in the wing tops; set the recipe's `form.hoodHalf` so the hood opens between them |
| `ellipse(cx, cy, rx, ry, n)`, `shrink(outline, w)` | outlines |

`end` is 1 for the nose and -1 for the tail; `side` is 1 or -1, or 0 for both. End coordinates are
`[u, y]` with `u` 0 at the centre and 1 at the corner, running on along the side beyond it. Side
coordinates are `[z, y]`, hood coordinates `[u, z]`. `fittings.mjs` documents the units of each.

### `interior`: the cabin

Keys here override the car's profile in `content/entities/source/interiors.json`.

- `dashForm`, `clusterForm`, `seats`, `rearSeats`, `doorCard`, `consoleForm`: the families in
  `CABIN_FORMS` (`cabin.mjs`).
- `wheel`: `{ rim, hub, spokes, trim }` from `WHEEL_FORMS` (`../cabin-parts.mjs`), or an older named
  style.
- The profile's own keys: `trim`, `dash`, `dashTop`, `band`, `lowerDash`, `headliner`, `seatInsert`,
  `seatStitch`, `vents`, `screen`, `screenSize`, `cluster`, `selector`, `knobs` and the rest
  (`../vehicle-interiors.mjs`).

## The recipe still matters

`models/recipe.json` keeps the car's published size, wheels, paint and every option the module does
not draw. Useful with a module: `mirrorShape` (`pod`, `blade`, `round`, `square`, `tall`),
`mirrorFoot` (`sail`, `door`), `handleStyle` (`pull`, `flap`, `flush`, `touch`), `archGap`,
`archShape`, `wheelStyle`, `spokes`, `noseRound`, `tailRound`, `roofCrown`, `grille*`, `intake*`,
`bumperTrim`, `exhaust*`, `plateSize`, `rearPlateY`, `badgeY`, `spareY`, `spareX`. The comments in
`../road-vehicle-geometry.mjs` describe each one. A plate holder needs a flat part of the face: set
its height clear of a bumper shelf.

## Budget

At most 30,000 triangles for the whole car. A module costs little: most of a car is its wheels and
cabin.

## Building and checking

```sh
node packages/entities/scripts/generate-fleet.mjs --ids=<slug>
node packages/entities/scripts/model-sheet.mjs --gpu --family=vehicles --ids=<slug>
node packages/entities/scripts/model-sheet.mjs --gpu --family=vehicles --operator --ids=<slug>
```

Compare the sheet with the photos from the same side: silhouette first, then window shape, then
lamps and grille, then creases. Then run `vehicle-proportions`, `road-enclosure`, `road-fascia`,
`plate-mounts` and `vehicle-interiors` from `packages/entities/test`.

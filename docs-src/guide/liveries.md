# Vehicle liveries

Liveries combine reusable paint regions and surface markings on one model. Cars, aircraft,
RVs, boats, cycles and transit use the same `livery` component. The `molen.entities` content
pack includes 560 photo-based choices across 202 vehicle types. Each of the 54 conventional aircraft has
four to seven real operators' schemes (264 in all), with real military markings and civil
operators' colors. The other types in the livery catalog have two choices each.
[Santa's Sleigh](aircraft.md#santas-sleigh) has a fixed red and gold finish.

Browse the [visual livery gallery](livery-gallery.md) for comparisons and evidence coverage,
or the [complete livery catalog](livery-catalog.md) for every vehicle, choice and source link.

## Choose a livery

Fetch and bind the entities pack as described in [reusable entities](entities.md). Read the
type's `livery.variants` for its ids, labels, paint recipes and provenance. Override only
`selected` when instantiating the type:

```json
{
  "id": "aircraft",
  "type": "molen.entities.aircraft.f_16b",
  "components": {
    "transform": { "pos": [0, 0, 0] },
    "livery": { "selected": "danish-et-612" }
  }
}
```

The F-16B has seven choices:
- four USAF units with their tail codes and serials: `usaf-wp-80fs` (the default), `usaf-sp-480fs`, `usaf-av-31fw` and `usaf-mc-gray`;
- the Royal Danish Air Force `danish-et-612`;
- the Israeli Air Force `iaf-netz-989`;
- the US Navy adversary `nsawc-07-blue-camouflage`.

The Danish scheme places roundels behind the canopy, the ET-612 serial aft of them, and small flags high on the fin, using photographs of both sides. Several references show two-seat F-16Ds, adapted to the F-16B model. Each recipe records its approximations and omitted details.

There is no F-4 model in this pack.

Change a scene entity from a script with `molen.patch('aircraft', 'livery',
{ selected: 'danish-et-612' })`. The client retains the model and replaces its appearance;
instances sharing a GLB keep independent liveries. Removing the component restores the
original materials. Selection is serializable and replays with the rest of the entity data;
it does not change vehicle physics.

Earth hosts can use the same choices:

```ts
const id = view.vehicles.spawn({
  type: 'molen.entities.vehicle.winnebago_view_2022',
  latitude: 47.61, longitude: -122.33, heading: 0,
  livery: 'bay-mist-ii-study',
});
const choices = view.vehicles.liveries(id);
view.vehicles.setLivery(id, 'silver-and-charcoal-study');
```

Earth preserves the selection across model unloading and terrain frame changes. Its lower-level
`EarthVehicles` and `EarthAircraft` APIs also accept a `livery` spawn option and expose
`setLivery(id, selected)`. A custom car `color` overrides the selected recipe's `body` paint;
choosing another livery replaces that override. Distant dimension-only traffic proxies continue
to show their ordinary body color; detailed markings appear on loaded models.

## Author model bindings once

A component owns three layers:

| Layer | Responsibility |
| --- | --- |
| `slots` | Model-owned semantic names such as `body`, `accent`, `roof`; exact GLB material names and an optional named subtree |
| `anchors` | Model-owned sticker projectors, attached to a slot's bounds in the model's rest pose |
| `variants` | Livery-owned colors, camouflage, artwork and provenance referencing those names |

Keep glass, lights, tires, cabin surfaces and paint in separate materials. Do not put a paint
slot on a material shared with the cockpit. A model revision can rename or split meshes,
change topology or replace its UV layout without rewriting the recipes. Preserve material
names, or update the slot binding once. If the shape changes substantially, review and adjust
its anchors once. The renderer reports missing surfaces and projectors that miss the model.

```json
{
  "selected": "blue",
  "slots": { "body": { "materials": ["body-paint"] } },
  "anchors": {
    "left-door": {
      "slot": "body",
      "position": [1, 0.5, 0.5],
      "size": [0.2, 0.08, 0.06],
      "rotation": [0, 1.5707963267948966, 0]
    }
  },
  "variants": [{
    "id": "blue",
    "label": "Blue with ivory stripe",
    "provenance": { "kind": "original", "note": "Original design.", "references": [] },
    "paints": { "body": { "color": "#557990", "roughness": 0.4, "metalness": 0.2 } },
    "markings": [{
      "anchor": "left-door",
      "graphic": {
        "label": "Ivory stripe",
        "shapes": [{ "color": "#e8e5d9", "points": [[0, 0.3], [1, 0.3], [1, 0.7], [0, 0.7]] }]
      }
    }]
  }]
}
```

Anchor positions are fractions of the selected surface bounds, measured from the minimum
corner. Size is width, height and depth as fractions of the bounds' longest dimension.
Rotation is XYZ Euler radians; the projector's +Z points out of the surface. A +X-side
projector uses `[0, PI/2, 0]`, a -X-side projector `[0, -PI/2, 0]`, and a top projector
`[-PI/2, 0, 0]`. Author each side separately so lettering reads correctly. Bind a slot to a
named subtree when a wing, mirror or other protrusion would make whole-body bounds unsuitable.

Markings clip to matching materials, follow the actual geometry, and remain attached to moving
rigid parts. Projection depth should reach only the intended panel. Thin two-sided panels are
supported. Skinned and morph-deformed surfaces are reported as unsupported. Livery updates use
the original bind pose even if a door or control surface has moved since loading.

## Paint and artwork

Paint replaces the base color map and material tint; vertex colors and original normal,
metalness, roughness and AO maps survive. This retains trim masks on older vehicles that share
a paint material with their tires. An empty `paints` object preserves the original finish. Camouflage adds a seeded,
low-frequency pattern using a private model-space UV channel:

```json
{
  "color": "#ffffff",
  "camouflage": { "colors": ["#4f5e49", "#79815a", "#ac9973"], "scale": 1, "seed": 17 }
}
```

This is box projection with seams at changes in dominant face direction, not a reproduction
of an aircraft's official paint masking diagram. The pattern ignores authored UVs and stays
fixed on animated parts. `style` picks the pattern's shape: `blotch` (the default; soft-edged
organic patches), `splinter` (hard-edged angular facets, as on Swedish and German splinter
schemes) or `digital` (square pixel blocks). Each color covers an equal share of the area. The
renderer chooses a UV channel unused by the model's textures. If all four channels are
occupied, it reports a warning and uses the base paint color to preserve those texture bindings.

A paint or a zone can take a clear lacquer: `clearcoat` from 0 to 1 and `clearcoatRoughness`
(default 0.1). The slot's material becomes three's physical material, with a second, glossy
layer that reflects the sky and the sun over the paint's own color, and the surroundings too on the
reflection subject (see the [sky guide](sky.md)). Polished car paint and enamel take 0.5 to 1;
leave it out for matt paint and invasion stripes. A physical material costs more to shade than a
standard one, so lacquer only the slots that show it.

Paint `zones` repaint part of a slot: two-tone splits, cheatlines, belly colors, fin tip bands
and anti-glare panels. A zone is a color, with optional roughness, metalness and clear lacquer,
and up to eight planes. A point is in the zone when `normal · u ≥ offset` holds for every plane, where `u` is
its position in the slot's normalized bounds (0–1 per axis, like anchor positions). One plane
makes a split, two make a band and several make a wedge or swoosh. The renderer cuts triangles exactly
along each plane, so the edges are sharp at any distance and follow the real surface. Later
zones paint over earlier ones:

```json
{
  "color": "#f4f4f0",
  "zones": [
    { "color": "#1d3a6b", "planes": [{ "normal": [0, -1, 0], "offset": -0.38 }] },
    { "color": "#c8102e", "planes": [
      { "normal": [0, 1, 0], "offset": 0.38 }, { "normal": [0, -1, 0], "offset": -0.44 }
    ] }
  ]
}
```

Graphics are ordered colored shapes in a 0–1 square, Y up. Each shape is an outer polygon with
optional `holes` (even-odd fill), so ring roundels, lettering counters and stencil cut-outs stay
open. They are rasterized with anti-aliased edges into one shared texture atlas per livery,
with no font or network dependency at runtime. Roundels, stars, bars, stripes, swoops and
lettering use this same format. Put artwork used by several markings in the component's
`graphics` map and reference it by id (`"graphic": "squadron-badge"`). `flip: true` on a marking
mirrors it, for art that faces forward on both sides. For labels, outline text from a font: the
aircraft authoring kit's `Canvas.text()` does this with the repository's OFL faces, or use
`buildTextMesh` from `@bendyline/molen-materials/text` and normalize its triangles into the
square while preserving the intended aspect ratio. See [fonts and lettering](typography.md).
The `graphic.label` field describes artwork for tools; it does not itself draw text.

All of a mesh's markings share one decal mesh named `livery:markings`. Its
`userData.liveryMarkings` lists each marking's anchor and index range, for tools that need to
locate one.

Custom three.js hosts call `applyLivery(modelInstance, data)` from `@bendyline/molen-client`.
Read its `warnings`, then call the returned `dispose()` before selecting another recipe or
disposing the model. It restores original materials and geometry and frees only its own
resources. It works on the calling thread: cutting an airliner's zones and projecting its
markings take 10 to 35 ms on a laptop, so a host that paints many models, such as aircraft parked
around an airport, paints them one at a time rather than all in one frame.
`createVehicleVisual` and `createAircraftVisual` accept the component as a third
argument and expose `setLivery(data)` to manage this lifetime for you.
An explicit livery takes precedence over the legacy `vehicle.color`; put custom colors in its
paint recipe. Earth handles that conversion for its `color` and `setColor` APIs and restores
the type's original recipe when a named livery is selected again.

## Roles: a host's own artwork

A host that puts its own artwork on a vehicle (an operator's emblem on the fin, its name on the
doors) names a **role**, never a model's anchors. A type's livery lists its `roles`, each a list of
places best first; a place is the `anchors` that each take a copy (one per side) and the variants
whose own art already stands there (`avoid`), for which the role tries its next place:

```json
"roles": {
  "emblem": [{ "anchors": ["role-fin-l", "role-fin-r"] }],
  "title": [{ "anchors": ["role-nose-l", "role-nose-r"], "avoid": ["357th-fg-hurry-home-honey"] }]
}
```

An instance carries its host artwork as `markings` (like `selected`, it belongs to the instance):
`[{ role: 'title', graphic }]`. Give the graphic its `aspect` (width over height): the anchor is
shrunk on one axis so the art fills it without stretching. When the livery is drawn
(`withLiveryMarkings` in `@bendyline/molen-schema`, which `applyLivery` calls), the markings join
the selected variant's own through copies of their places' anchors, so they ride over any
livery; a role the type lacks, or whose every place the variant fills, is left out.
`liveryRoles(data)` lists the roles the selected variant leaves room for, with each place's aspect
and number of copies. Earth's owned vehicles take them as `spawn({ markings })` and
`vehicles.setMarkings(id, markings)` and keep them through `setLivery`, `setColor` and re-anchors.

The roles of the shipped types live in `content/entities/liveries/livery-roles.json` (with any
marking-only slots that join a two-tone scheme's materials, so a logo is not cut where the color
changes) and are merged into the types by `generate-models.mjs`. In the engine repository, review
a placement with `node packages/entities/scripts/preview-livery-roles.mjs --ids=<type>`, which
renders every variant wearing a test emblem and title from the left front and the right rear into
`.artifacts/livery-roles/`. Text and arrows read left to right on both sides: no flip is needed.
Today the sedan, the six light aircraft and the P-51D have roles; a type without them takes no
host artwork.

## Reference evidence and the fleet

Every variant records `provenance.kind` (`photo`, `inspired` or `original`), an honest scope
note and source URLs. `photo` and `inspired` require references. Do not label a proposed
palette as a real unit or factory option without supporting evidence. Source photographs
are references for original artwork; they are not shipped as textures.

All 560 fleet choices link real-world photographs. The [gallery](livery-gallery.md) compares
every choice and records its scope, while the [catalog](livery-catalog.md#source-index) lists
source attribution. They use `inspired` provenance because paint values, model variants,
camouflage masks and simplified artwork are adaptations rather than exact replicas.

Name a variant by what it looks like. A civil aircraft scheme and every livery of a Bendy design
(the generic cars, motorhomes, cycles, transit and watercraft) take their id and label from their
colors ("White over navy belly", "Red", "Turquoise hull"); the make, model, operator or ship in the
photograph is named only in the provenance note and reference. The entities package's livery test
fails a Bendy livery whose id or label borrows any word but a color or finish from its reference.

Aircraft liveries are authored as design modules, one per aircraft, in
`packages/entities/scripts/liveries/aircraft/`. They use a small kit for lettering, insignia and
model-space placement, and `build-aircraft-liveries.mjs --ids=<slug>` builds them into the
catalog after applying every variant to the runtime model. The modules'
[authoring guide](https://github.com/bendyline/molen/blob/main/packages/entities/scripts/liveries/README.md)
covers the marking policy and workflow.

In the engine repository, `content/entities/source/liveries.json` is the editable catalog.
`generate-models.mjs` validates and merges it into the runtime type libraries; the individual
base-model definitions stay independent. Copy the `livery` component along with a source
bundle when extracting a standalone vehicle. `generate-liveries.mjs` validates photo references,
coverage and model bindings, then propagates the authored catalog. It does not invent fallback
palettes or overwrite recipes. Ordinary model builds only consume the catalog, so geometry work
cannot erase livery edits. The shared `scenes/liveries.scene.json` provides a small scene for inspection.

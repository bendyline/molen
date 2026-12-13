# Recognizable places and mapped props

The Protomaps profile can decode the `pois` MVT layer into renderer-neutral `TerrainPoiFeature`
records. Include `"poi"` in a terrain package's `features.layers`; the bundled Sammamish package
does so. POI names, categories, details, IDs and optional enriched brand/measurement fields survive
decoding. Label `min_zoom` is not a semantic filter: useful points marked 16–18 already exist in
the archive's zoom-15 tiles.

## Identity library

The Earth catalog recognizes **44 mapped source businesses** by exact aliases and verified source
IDs. Each match selects a descriptor model, the sign a place shows when it has no name to show: for
example, Walmart maps to `sign.mart_store`, Taco Bell maps to `sign.taco_place`, Best Buy maps to
`sign.electronics_store`, and The Home Depot maps to `sign.hardware_store`. The
[retail catalog](https://github.com/bendyline/molen/blob/main/content/earth/businesses/README.md) documents the
source data and mapping policy.

## Names on signs

A storefront sign shows the name the map gives its place, so a street reads as its real
counterpart does: Thai Tom and Samir's Mediterranean Grill on Seattle's University Way, スターバックス
and 大垣書店 on Kyoto's Karasuma-dori.

- **One name per chain.** A business the catalog recognizes shows the same name on every branch:
  its first alias, or the alias the map wrote in another script. Its plate, letters and accent band
  take its descriptor sign's palette (white on red for Safeway, green for Starbucks), never a logo,
  emblem, wordmark or brand typeface.
- **Its own name for everything else.** A place the catalog does not know shows its mapped name,
  cleaned of store numbers, a trailing parenthesized branch (`(Downtown)`) and decorative symbols.
  It takes a look from its category's family in the
  [sign looks](https://github.com/bendyline/molen/blob/main/content/earth/businesses/sign-looks.json)
  (`molen/sign-looks@3`), picked by the name, so every branch of a local chain matches.
- **Fallbacks.** A name the loaded faces cannot set falls back to the map's English name, then to
  the descriptor sign. So does a place without a name, and every place when the host passes
  `signNames: 'generic'`.

Names are set from glyph atlases (see [Fonts and lettering](typography.md#glyph-atlases)): the Earth
pack's Latin faces, plus any region pack that adds its scripts, such as the Kyoto pack's Japanese.
A tile's named signs are one mesh, two triangles a letter, drawn with one shared texture and
material: about 60 triangles a sign over the review sheet's sample names, where a descriptor model
is about 400. Letters are drawn while they are a few pixels tall and plates until they are under
two, then neither.

### Sign looks

A family in the looks document is three lists, and a place draws one entry from each by its own
hash of the place's name: a **palette** (plate and letter colors, optional band, trim and icon
colors), a **lettering** (a font role, case and letter spacing) and a **style**. The restaurant
family's 16 palettes, 14 letterings and 5 styles make over a thousand looks, and no two axes move
together, so a street does not repeat itself.

| Style | Built as |
| --- | --- |
| `plate` | a flat board, the storefront's fascia in its color so sign and band read as one |
| `framed` | a board with a painted line inside its edge |
| `cabinet` | a deeper box with a dark case round its face, like a lit sign |
| `pill` | a board with round ends |
| `letters` | no board: letters mounted on the fascia, each over its own shadow |
| `marquee` | a cabinet in a wide case set with bulbs, which blink in turn at night so a dark gap runs round the border |

Behind a board with a shape of its own (`framed`, `cabinet`, `pill`, `marquee`) the fascia, canopy and
pilasters take the letter color, so the board stands out; a palette's `accent` sets another.

- **A second line.** A lettering with a `second` line sets a descriptor apart from the name:
  *Lee's* over a small KITCHEN, *Samir's* over MEDITERRANEAN GRILL, PIZZERIA over *Pulcinella*,
  optionally between thin rules. The document's `descriptors` list the words (kitchen, burgers,
  café, boulangerie, warung); a run of them at the end or the start of the name is taken, never
  where that would leave a name under three letters, a name ending on *of* or *the*, or a name
  shorter than ten letters in pieces. Other names wrap onto two lines as before where that sets
  them larger.
- **Icons.** The document's `icons` rules map words to the atlas's pictograms: *burger*,
  *burgers* and ハンバーガー to a burger, *coffee*, *café*, *espresso* and 珈琲 to a cup, and so on
  for 51 icons. Words match whole and without case or accents (Barbershop is not a bar); a word in
  a script written without spaces matches anywhere in the name. The first rule that matches wins,
  so rules run from specific (hot dog) to general (restaurant, shop). With no word to go by, a
  rule's `classes` match the place's mapped class at half the rate. A family's `icons` share
  decides how many matched places show theirs: before the name, after it, or either side of a
  short one. A catalog chain shows no icon.
- **Projecting signs.** A family's `blades` share of places also hang a small board edge-on to
  the wall at the end of the bay, with the icon (or a short name) on both faces, for someone
  walking along the street. Frontages 14 m and wider take none.
- **No red cross.** A red cross on a light ground is a protected emblem, so where a look would
  draw the cross icon that way it is drawn in pharmacy green instead.
- **Case.** `upper` capitalizes; `title` gives a name mapped all in capitals its lower case back
  (PHO BAC as Pho Bac) for script and brush faces, which do not read in capitals.

In the engine repository, `node scripts/sign-sheet.mjs --signs` draws a sheet of sample names
through the real looks, atlas and sign mesh without a browser; edit the looks, rebuild the atlas
if icons changed (`node scripts/build-fonts.mjs`), and run it again.

Thirteen generic treatments cover grocery, restaurant, cafe, pharmacy, shop, department store,
shopping mall, outlet center, strip mall, casino, hotel (and motel), nightlife (clubs and beer
gardens; bars and pubs stay with restaurants) and theatre (with cinemas and arts centres). These
also support unnamed points with known categories; a mapped hotel building is a hotel even without
a point. Casinos and hotels keep all hours, clubs and theatres the evening.
Unknown identities keep the normal architectural fallback. This is a stylized descriptor library,
not a complete global business database.

Matching lives in
[the Earth business catalog](https://github.com/bendyline/molen/blob/main/content/earth/businesses/catalog.json).
A stable canonical ID selects an appearance; aliases and verified brand:wikidata IDs map source
records onto it. Explicit source IDs take precedence. An explicit conflicting ID blocks name-based
guesses. Name aliases must match exactly after punctuation/spacing normalization and pass category
checks. McDonald's Book Exchange remains a bookshop. Localized aliases can be added without
duplicating models.

The catalog's initial identifiers were verified against the
[OpenStreetMap Name Suggestion Index](https://github.com/osmlab/name-suggestion-index).
Names without explicit IDs are inferred matches; generic names can collide across countries, so
prefer source IDs and conservative alias additions.

At the finest detail level, using unmerged footprints (Protomaps zoom 15+), matching source IDs plus containment associate businesses with their
footprints; otherwise containment is used, including courtyard holes. No unbounded nearest-building
guess is made. Shared buildings retain independent storefronts, with stable nonoverlapping facade
bays. A directly identified supermarket can absorb its internal cafe/pharmacy signage. These are
conservative tenancy heuristics, not surveyed lease boundaries.

A single business directly identified by its footprint can color the whole shell. Containment-only
matches and shared tenants color only their own fascia,
canopy and entry accents. Existing residential/civic/tall-building styles and floor counts survive
when a shop is a ground-floor tenant. Whether a low building with a business becomes a store
shell at all depends on its region: North American and Southwest profiles build shops as shells
wherever they stand, and elsewhere a shop in a row or under flats keeps its region's building
and gains a frontage, unless it is purpose-built (free-standing on retail land, a catalog chain's
own building, or 600 m² and more). See
[rows, shops and places of worship](worldgen.md#rows-shops-and-places-of-worship).
Measured footprints/heights remain authoritative. Frontage is estimated
from the POI and nearby access lines; exact entrance location, sign location and tenant width are
generally absent from the archive.

## Signs by region and billboards

How a street signs depends on where it is: tall projecting signs and a column of tenants' boards
up the wall in Osaka, a fascia and one hanging sign on a British high street, pole signs and
bulletins along an American highway, and next to nothing by the road in Hawaii, Vermont or Kyoto.
The Earth pack's
[signage document](https://github.com/bendyline/molen/blob/main/content/earth/businesses/signage.json)
(`molen/signage@2`) holds about twenty-five profiles of this, each with the rules and formats it
is drawn from and links to its sources. A place takes the profile of the first **area** that holds
it (Kyoto city, Hong Kong, the US states without billboards, central New Delhi, São Paulo), else
the one **bound** to its architectural region (`jp`, `library.britain`, `us.pnw`, …), else the
default. A tile takes one profile, by its middle.

A profile's `storefront` part changes how storefronts sign:

| Field | Effect |
| --- | --- |
| `projecting` | multiplies the sign look family's share of projecting signs (0 for none) |
| `vertical` | share of projecting signs that are tall boards up the wall, the name set down them |
| `baysPerEdge` | on an edge too short for every tenant to have a bay a sign fits (3.6 m), the best-ranked take this many |
| `stack` | tenants past the bays hang their names in a column of boards up the wall, one a floor |
| `wall` | share of shop buildings with a free side wall facing a street that carry a large sign on it |
| `roof` | share of flat-roofed shop buildings with a sign on posts on the roof |

A profile's `night` part sets how its signs light after dark, as shares; an omitted one keeps the
engine's default (see [night lighting](night-lighting.md)):

| Field | Effect |
| --- | --- |
| `neon` | share of names in mounted letters that are neon tubes (default 0.35) |
| `animated` | share of neon signs that blink or pulse (default 0.1) |
| `digital` | share of roadside bulletins that are digital screens (default 0.2) |

The `las_vegas` profile, bound to the Strip and to downtown round Fremont Street by two areas, sets
70% neon, half of it moving, and screens on most bulletins.

A tall board sets Chinese, Japanese and Korean names one letter under another, turning the long
marks (ー, brackets) to run down the line; a short Latin name stacks in capitals; a longer one is
turned to read top to bottom. A wall that carries a sign takes no windows at any detail tier.

Its `roadside` part stands free-standing boards. Each `boards` kind (a bulletin on a mast, a
poster board on two posts, a street panel) has a size from the region's standard formats, the
road classes it stands by (`motorway`, `trunk`, `primary`, `secondary`, `street`), how many stand
along a kilometer, its setback and the land it may stand on. Boards stand at stations fixed on the
world grid along each road, so neighbouring tiles agree on them, each owned by the tile it stands
in; one that would stand at a junction, on another road, in a building or on water tries a little
way along the road, then gives up. A board by a fast road looks back along it at the traffic
coming; a poster board faces its street; a street panel stands across the pavement. `pylons` is
the share of free-standing shops with a forecourt on a main road that have their own pole sign:
their name in their storefront's look, a strip mall's tenants listed under the first. A point the
map tags `advertising=billboard` (or `poster_box`, `board`, `screen`, `totem`) stands a board
there whatever the profile, and seeded boards keep clear of it.

What a board's faces show is drawn by the profile's `content` weights:

- **place**: a mapped business in the same tile, its name in its storefront look and only facts
  from the map under it: its street, how far and which way (`Main Street · 350 m →`). Never a
  slogan or a number.
- **invented**: an advertiser from the
  [invented roster](https://github.com/bendyline/molen/blob/main/content/earth/businesses/advertisers.json)
  (`molen/advertisers@1`), every name built from the publisher's own marks, with a slogan in the
  profile's language and, where the region has one, a telephone number from a range set aside for
  fiction (the document's `phones`: NANP 555-01xx, ARCEP 01 99 00, the Bundesnetzagentur's Berlin
  drama numbers). An invented name the map gives a place in the tile is not shown.
- **service**, **vacant**, **abstract**: an offer with no name (`FRESH BREAD DAILY`), an empty
  board, a picture.

Boards are a second sign mesh per tile, drawn with the same atlas and material as the storefront
names but switching on their own, larger letters, and their panels cast shadows. With
`signNames: 'generic'`, or without the signage document, no board stands and every storefront signs
as before.

## External model manifests

The reusable definitions are JSON content, not package code. The landmarks ship in the
`molen.worldgen.default` content pack (role `landmarks`) and the business catalog in the
`molen.earth` pack (role `businesses`). `npx molen pack fetch https://molen.dev/packs/index.json`
brings both into a project. Their sources are in the engine repository's `content/`:

| What to edit | Source |
| --- | --- |
| Model index and file paths | [Landmark catalog](https://github.com/bendyline/molen/blob/main/content/worldgen/landmarks/catalog.json) |
| Burger-restaurant descriptor, source-inspired palette and frontage | [burger_restaurant.landmark.json](https://github.com/bendyline/molen/blob/main/content/worldgen/landmarks/burger_restaurant.landmark.json) |
| Unbranded grocery treatment | [grocery.landmark.json](https://github.com/bendyline/molen/blob/main/content/worldgen/landmarks/grocery.landmark.json) |
| Store aliases, source IDs and category matching | [Business catalog](https://github.com/bendyline/molen/blob/main/content/earth/businesses/catalog.json) |
| Lamp, bench, rack and charger geometry recipes | [Landmark library](https://github.com/bendyline/molen/blob/main/content/worldgen/landmarks/README.md) |
| Base building proportions and architectural rules | [Generic store style](https://github.com/bendyline/molen/blob/main/content/worldgen/styles/generic/store.archstyle.json) |
| Shared surface patterns | [Material library](https://github.com/bendyline/molen/blob/main/content/worldgen/materials/README.md) |

A `molen/landmark@1` sign manifest contains its stable model ID, text, initial-based emblem, palette,
wall/accent appearance and default standalone/shared storefront widths. Its optional
`storefront.style` selects a preferred building envelope when the business directly identifies a
low-rise host and the active pack contains that style. Shared tenants cannot select host massing.
The seven additional styles distinguish big-box retail, warehouse clubs, restaurants, department
stores, enclosed malls, strip malls and outlet centers. Broad frontages raise and enlarge their
fascia to remain readable on taller shells; source heights and floor counts still win. The building
generator adapts that treatment to a measured footprint; this is not a fixed building mesh.
Mapped-business descriptors use `symbol: "letters"` with initials derived from their generic
titles. Source recognition stays in the Earth catalog and the descriptor models stay generic; the
names a sign shows come from the map, set as described in [Names on signs](#names-on-signs).
Furniture uses `generator: "boxes"` with ordered
metric parts and optional detail tiers (0 near, 1 medium, 2 distant).

A host reads the documents from the packs and builds the libraries once, synchronously:
`createPlacesContent({ landmarks: { catalog, models }, businesses })` from
`@bendyline/molen-worldgen-earth/kernel` validates both and cross-checks every sign. Pass the
result as `places` to `semanticTileToBatch`, `createInThreadWorldgenGenerator` and
`createWorldgenSemanticRenderers`; a worker bridge takes the same content as plain documents, so
only data crosses the Worker boundary. Without `places`, mapped businesses are not recognized and
no street furniture is placed. Rendering cache keys include both content hashes, so palette and
recipe changes invalidate cached terrain render output.

To show names, add `signLooks` (the Earth pack's `sign-looks` document) and `glyphs` (every open
pack's `glyph-atlas` documents, the Earth pack's first); `signNames: 'generic'` leaves them off.
The renderers then need a `signMaterial`: `createSignMaterialAsync(backend, texture,
range)` from `@bendyline/molen-worldgen/client`, over `createSignAtlasTexture` of the atlas pages.
`loadEarthContent` and the Earth view do all of this: the content's `signAtlas()` reads the pages,
and the view's `signNames` option turns names off.

Landmarks alone are `createLandmarkLibrary({ catalog, models })` from
`@bendyline/molen-worldgen/kernel`, or `resolveLandmarkCatalogDocuments(catalog, readDocument)` for
just the definitions; pass definitions to `generateLandmarkModel(id, definitions, tier)` or
`new ModelLibrary(assetLoader, definitions)`. A `ModelLibrary` without definitions serves no
landmark models. Editing is not runtime hot reload: change the documents, rebuild the pack with
`molen pack build`, and reload.

## Extending the library

In your own project, put new or overriding landmark and catalog documents in a content pack of
your own (`molen pack build <dir>`) and list it in project.json `packs` after the default packs:
when two packs provide the same id, the later one wins. The steps below are how the engine's own
catalogs are extended in the engine repository.

1. Copy the nearest `.landmark.json`, assign a stable ID, and edit its parameters.
   Add the ID and relative file path to the landmark catalog. Adding a design that uses an
   existing generator needs no manual TypeScript registration.
2. For a new business identity, add its canonical ID, allowed source categories, exact aliases,
   verified source IDs and landmark reference to the Earth business catalog. To change a
   generic treatment, edit its landmark or category mapping.
3. For a mapped-business descriptor, use `symbol: "letters"` and derive `letters` from the generic
   title. Reserve other geometric marks for non-business category signs and props. A new silhouette
   needs a bounded generator implementation and schema update.
4. Increment the edited document version to record the revision. Run `molen validate <file>`
   for structural validation, then `pnpm -r build` in the engine repository to validate catalog
   cross-references. Content hashes handle cache invalidation independently of manual version
   bumps.
5. For behavioral or visual changes, add positive and misleading-name cases, a standalone and
   shared-building example, and inspect near/distant captures. Follow the
   [3D art guidelines](3d-art-guidelines.md).

The engine uses generic `BuildingRequest.appearance` and `storefronts` fields; geographic names
and category matching stay in the Earth adapter. Custom scenes can supply those same fields through
`worldgenBuilding`. Each storefront supplies an identity, local anchor, accent, model reference,
optional native sign size, and desired width. Canonical signs are 4 × 1.35 m, front +Z, base Y=0.
Signs and outdoor objects use shared instanced geometry and a shared vertex-color material. A
storefront may also carry a `sign` (text, plate, ink, optional band, font role, letter spacing,
and optionally a `style`, a `second` line, an `icon` and a projecting `blade`):
with a glyph atlas set on the batch (`glyphs`), it is set as a name in the batch's sign mesh
(`WorldgenBatchOutput.signs`); without one, or when the atlas lacks a letter, the sign model shows.

## Mapped outdoor objects

The adapter places mapped street lamps, benches, bicycle parking, charging stations and trees.
Human mode owns furniture; Land classes mode owns trees. A point in the half-open tile rectangle
[0,1) × [0,1) owns its placement; buffered copies do not create duplicates. Finest-level points
are ground-fitted, deduplicated and budgeted before procedural scatter.

When the source supplies them, tree height/crown diameter/leaf type, lamp height, numeric direction,
and bike-parking capacity influence the model. Missing dimensions use conservative defaults.
Without a mapped direction, a lamp faces the nearest street within 18 m, even where a sidewalk
mapped as its own line runs closer (a lamp in the planting strip has that sidewalk behind it);
with no street in reach it faces the nearest path. Motorways, trunk and primary roads and roads
of four or more lanes keep the mast-arm `street_lamp`, reaching over their traffic; other
streets, paths and plazas get the post-top `street_lamp.post` where the library holds it. A
mapped lamp height scales the arm's 7.2 m pole or the post's 4.8 m. Both light up after dark as
the surface's own lamps do (their lenses are lit parts: see [night lighting](night-lighting.md),
"Roads and signals").
A charging POI denotes a station, so the renderer places a representative pedestal rather than
inventing a surveyed bank of connectors. The library includes a red/white fast-charger variant.

Benches, bicycle parking and charging stations never stand in a lane. A road with no mapped width
or lanes is drawn as wide as its class implies (8 m for a secondary), often wider than it is: San
Francisco's Market Street maps each direction as a one-lane bus and taxi carriageway, and the
racks mapped beside them fell inside the drawn asphalt. Such a point steps out past the nearer
edge of the drawn carriageway, on the side it was mapped on, to the middle of the 1.8 m sidewalk
(0.9 m past the edge), and faces the street from there. One that would move more than 6 m, or
that carriageways box in, is a mapping slip and is left out. Bridges do not count (furniture
stands below them), and neither do paths. Lamps and trees stay where they are mapped, since
medians hold real ones, and a host's props (map overrides) stand where the host put them.

Mapped crowns reserve space from procedural scatter. Surface renderers can opt into
`details.preferMappedProps` to suppress inferred lamps near mapped ones; the explorer enables
this when its worldgen library is active. Synthetic and unmapped areas keep procedural fallbacks.
The ordinary Protomaps extract usually supplies position/category, not detailed species or dimensions.

## Repeatable visual review

Open [World Explorer with `?synthetic=1&stores=1&style=default`](https://molen.dev/play/world-explorer/?synthetic=1&stores=1&style=default)
to inspect all 44 mapped descriptor variants, four additional retail-center treatments, mixed tenants and outdoor
props. The original eight stores and interior walkthrough coordinates remain in place; the new
chains occupy the southern blocks and the retail centers flank them.
In the engine repository, the [store-library batch fixture](https://github.com/bendyline/molen/blob/main/packages/worldgen-earth/test/fixtures/store-library.batch.json)
supports deterministic close views:

```sh
molen worldgen preview --batch packages/worldgen-earth/test/fixtures/store-library.batch.json --out .artifacts/store-library.png --angles 4
```
The [U.S. retail batch](https://github.com/bendyline/molen/blob/main/packages/worldgen-earth/test/fixtures/us-retail-library.batch.json)
includes all 40 additions plus Target, including a courtyard mall and independent mixed tenants:

```sh
molen worldgen preview --batch packages/worldgen-earth/test/fixtures/us-retail-library.batch.json --out .artifacts/us-retail.png --angles 8
```

Raw model buffers are available through `generateLandmarkModel` and `generateSignModel`;
`encodeGlb` exports the same geometry for the static asset workflow.

The data and shapes are intentionally stylized. Mapping accuracy, coverage and source freshness
bound recognition. A sign treatment must not be interpreted as recovered photographic appearance.

## Font-backed sign names

Storefront sign designs select a `font` id or role and optional `letterSpacing`. Pass the host's
font library to `ModelLibrary` or the standalone sign generators; Earth content wires this
automatically. See [Fonts and lettering](typography.md) for loading faces and generating labels.

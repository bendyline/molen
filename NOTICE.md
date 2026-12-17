# NOTICE — third-party data, assets and trademarks in Molen

Molen's source code is licensed under the MIT License; see [LICENSE](LICENSE). That grant does NOT
extend to everything in this repository. Some tracked files are third-party open data redistributed
under their own terms, and some depict third-party trademarks that no license in this repository
can grant. This NOTICE is the authoritative inventory of those exceptions. It records paths,
sources, licenses and the attribution each source requires. Nothing here modifies LICENSE, and
nothing in LICENSE overrides the terms below.

If you fork, vendor, repackage or ship a product built on this repository, read this file first.
These need your attention in particular:

- The regional vector tiles are an ODbL 1.0 Derivative Database. ODbL is share-alike: it cannot
  be relicensed to MIT, and a derivative of it must itself be offered under ODbL 1.0. See §1. The
  Earth and worldgen packs also contain OpenStreetMap-derived data, and data under attribution
  licences (CC BY 4.0, Open Government Licences and others). See §9.
- Four pieces of the landmark and placement data are adapted from CC BY-SA 4.0 sources and stay
  under CC BY-SA 4.0: the Acrocorinth model, the Pierre Auger Observatory surface stations, the
  Sobremonte museum's building cutout, and SESC Pompeia's ground levels (São Paulo's GeoSampa
  elevation data). See §9.
- The Earth business catalog contains real source names for map matching; rendered signs use
  generic descriptor models. See §4a.
- The entities pack identifies 111 road-vehicle and motorhome models, 53 aircraft types and seven
  rail cars by their real manufacturer, model, type or year names. The names are identification
  only; the geometry carries no manufacturer mark. See §4b.
- Landmark and placement titles name real buildings and places, some of which are trademarks. See
  §4d.

**Section index**

| § | Section |
| --- | --- |
| §1 | Geospatial data — regional terrain packages |
| §2 | Geospatial data — OpenStreetMap-derived test fixtures |
| §3 | Brand identity data — OSM Name Suggestion Index |
| §4 | Trademarks — business identities (4a), vehicle, aircraft and rail identities (4b), aircraft liveries (4c), landmark names (4d) |
| §5 | Generated art assets |
| §6 | Webfonts |
| §7 | Ported and adapted code |
| §8 | Sound recordings |
| §9 | Landmark, placement and elevation data in the worldgen and Earth packs |
| §10 | Everything else |
| §11 | How the claims in this file were verified |
| — | Lettering fonts (end of file) |

---

## §1 Geospatial data — regional terrain packages

The World explorer also bundles packages under `examples/world-explorer/public/terrain/` for
`seattle-bellevue-sammamish`, `sydney`, `kyoto`, `yuma`, `new-delhi`, `oahu`, `las-vegas`,
`amsterdam`, and `rome`. Each directory carries `LICENSES.md`, `SOURCES.json`, and a hashed
`terrain-package.json`; those sidecars record its snapshot, bounds, files, and credits. The vector
data terms below apply to all these packages. Sydney, Kyoto, Yuma, and New Delhi use the
2026-10-23 Protomaps build and Mapzen elevation accessed on 2026-10-23; Oʻahu uses the 2026-11-21
Protomaps build and Mapzen elevation accessed on 2026-11-21; Las Vegas, Amsterdam, and Rome use the
2026-12-08 Protomaps build and Mapzen elevation accessed on 2026-12-08. Two packages add a
detail window cut from a later Protomaps build: Kyoto's `itami` window (2026-11-18) and
`seattle-bellevue-sammamish`'s `mount-rainier` window (2026-11-10). Elevation credits include
the global USGS and NOAA ETOPO1 sources. The `sammamish` and `seattle-bellevue-sammamish`
coverage reaches the Strait of Juan de Fuca, where the Terrarium tiles also carry Natural
Resources Canada's CDEM, so those two packages add "Canada terrain data contains information
licensed under the Open Government Licence – Canada"; Sydney also credits Geoscience Australia (CC BY 4.0),
Yuma's cross-border coverage credits INEGI Continental relief 2016 under its free-use terms, and
Amsterdam and Rome credit the European Union's EU-DEM (Copernicus free and open data policy). See
the
[upstream terrain attribution](https://github.com/tilezen/joerd/blob/master/docs/attribution.md).

The detailed byte counts and historical source inspection below describe the original Sammamish
fixture; the other packages' own manifests and notices describe their contents.

- **Path:** `examples/world-explorer/public/terrain/sammamish/`
- **Package-local notice:** [`examples/world-explorer/public/terrain/sammamish/LICENSES.md`](examples/world-explorer/public/terrain/sammamish/LICENSES.md)
- **Machine-readable provenance:** `.../SOURCES.json` and `.../terrain-package.json` (`"attribution"`)

About 21.7 MiB of compiled tiles for a region around Sammamish, Washington, used by the
world-explorer example. NOT covered by MIT.

### 1a. `elevation.pmtiles` — 14,719,561 bytes

| | |
| --- | --- |
| **Source** | Mapzen / Tilezen Terrain Tiles (AWS Open Data registry), Terrarium-encoded, then converted to Molen PNG16 tiles with one shared border sample on the east and south edges. Coverage bounds -123.15,46.95,-120.9,48.3; zoom 8-14. |
| **Underlying data** | United States 3DEP, GMTED2010 and SRTM (U.S. Geological Survey); NOAA ETOPO1; and, in the tiles at the northwest corner over the Strait of Juan de Fuca (for example 10/161/354, whose source header names `nrcan_cdem/cdem_dem_092B.tif`), Natural Resources Canada's Canadian Digital Elevation Model. |
| **License** | The USGS and NOAA sources are U.S. Government works, public domain, with a requested courtesy line. CDEM is under the Open Government Licence – Canada, which requires the acknowledgement below. |
| **Required attribution** | "Mapzen Terrain Tiles. United States 3DEP, GMTED2010, and SRTM terrain data courtesy of the U.S. Geological Survey. Global ETOPO1 terrain data, U.S. National Oceanic and Atmospheric Administration. Canada terrain data contains information licensed under the Open Government Licence – Canada." The package sidecars and manifest carry these credits; the archive's own embedded metadata predates the Canada and ETOPO1 credits and gains them at the next rebuild. |
| **Reference** | https://github.com/tilezen/joerd/blob/master/docs/attribution.md |

### 1b. `world.pmtiles` — 8,068,547 bytes

| | |
| --- | --- |
| **Source** | Protomaps Basemap build 20260906 (basemap version 4.15.2, planetiler 0.10.2, OSM replication time 2026-09-06T04:00:00Z), extracted to the bbox -122.12,47.55,-121.95,47.7. 476 tiles, zoom 0-15. |
| **Layers actually present** (read from the archive, not assumed) | boundaries (z0-15), buildings (z11-15), earth (z0-15), landcover (z0-7), landuse (z2-15), places (z1-15), pois (z5-15), roads (z3-15), water (z0-15). The `pmtiles extract` tool has no `--minzoom`, so the extract keeps every zoom from 0 up. The application reads only landcover/water/transportation/building/poi; the rest ship regardless, which is why they are credited here. |

Three separate licenses apply to this one file:

**(i) OpenStreetMap — Open Database License (ODbL) 1.0**

Applies to roads, buildings, water, landuse, earth, boundaries, places and pois.
Required attribution: "© OpenStreetMap contributors".
ODbL is a share-alike license. This archive is a Derivative Database: it cannot be relicensed
under MIT, and anyone who publicly uses a database derived from it must offer that derivative
under ODbL 1.0.
<https://www.openstreetmap.org/copyright> · <https://opendatacommons.org/licenses/odbl/1-0/>

**(ii) Daylight Landcover, derived from ESA WorldCover — CC BY 4.0**

Applies to the `landcover` layer, present at zoom 0-7 with the classes barren, glacier, farmland,
scrub, grassland, forest and urban_area (verified by decoding the archive's own tiles).
Required attribution: "© ESA WorldCover project; contains modified Copernicus Sentinel data
processed by the ESA WorldCover consortium", available under CC BY 4.0.
The ESA WorldCover vintage (2020 or 2021) is not recorded in the archive metadata and is therefore
not asserted here.
<https://esa-worldcover.org/en> · <https://creativecommons.org/licenses/by/4.0/>

**(iii) Natural Earth — public domain**

The Protomaps Basemap includes Natural Earth alongside OpenStreetMap; the archive's own metadata
describes its contents as "Basemap layers derived from OpenStreetMap and Natural Earth", and its
`boundaries` layer carries Natural Earth's `brk_a3` attribute. Natural Earth's terms of use place
all versions in the public domain and state that crediting the authors is unnecessary. Credited
here for completeness.
<https://www.naturalearthdata.com/about/terms-of-use/>

Reference for (i)-(iii): the tile producer's own data-license notice,
<https://github.com/protomaps/basemaps/blob/main/LICENSE_DATA.md>

Not present: the Protomaps default Light/Dark styles and their MIT-licensed tangrams/icons POI
icon set are not redistributed here, so that notice does not apply.

---

## §2 Geospatial data — OpenStreetMap-derived test fixtures

Cropped extracts of the §1b archive, committed so tests run without network access. Each carries
OpenStreetMap geometry and attributes and is therefore ODbL 1.0, share-alike, NOT covered by MIT.
Required attribution: "© OpenStreetMap contributors; Protomaps Basemap".

```
packages/terrain/test/fixtures/sammamish-parking.json                         34,810 bytes
packages/terrain/test/fixtures/sammamish-landcover.json                       12,272 bytes
packages/terrain/test/fixtures/sammamish-service-courts.json                  52,464 bytes
packages/terrain/test/fixtures/landcover-clip-failures.json                    9,060 bytes
packages/terrain/test/fixtures/yuma-alleys.json                               37,109 bytes
packages/terrain/test/fixtures/brooklyn-street-fit-clip.json                  16,110 bytes
packages/worldgen-earth/test/fixtures/sammamish-14-2634-5717.batch.json      242,157 bytes
packages/worldgen-earth/test/fixtures/sammamish-businesses.semantic.json      69,114 bytes
packages/worldgen-earth/test/fixtures/sammamish-shopping-center.batch.json     3,029 bytes
packages/worldgen-earth/test/fixtures/bellevue-square-parking.semantic.json   11,123 bytes
packages/worldgen-earth/test/fixtures/seattle-downtown-parking.semantic.json   9,426 bytes
```

The Yuma and Brooklyn fixtures come from other regional extracts of the same Protomaps basemap
(the Brooklyn clip from a Qualla tile whose build date was not recorded). Each fixture has a README
beside it recording the source tile, what was kept and what was dropped:

```
packages/terrain/test/fixtures/README.md          (all six terrain fixtures)
packages/worldgen-earth/test/fixtures/sammamish-14-2634-5717.README.md
packages/worldgen-earth/test/fixtures/sammamish-shopping-center.README.md
packages/worldgen-earth/test/fixtures/bellevue-square-parking.README.md
packages/worldgen-earth/test/fixtures/seattle-downtown-parking.README.md
packages/worldgen-earth/test/fixtures/store-library.README.md  (covers the businesses fixture)
```

No package publishes its tests; these fixtures are in the repository only.

Not OSM-derived, but listed so the distinction is on the record: `store-library.batch.json` and
`us-retail-library.batch.json` in the same directory are authored art-review blocks with no mapped
geometry. They do carry source-business identifiers for mapping tests — see §4.

---

## §3 Brand identity data — OSM Name Suggestion Index

- **Path:** `content/earth/businesses/catalog.json`
- **Local notice:** [`content/earth/businesses/README.md`](content/earth/businesses/README.md)

The canonical names, the alias strings used to match mapped features, and the Wikidata QIDs in
`brandIds` were transcribed from the OpenStreetMap Name Suggestion Index at revision
`44f3d1a395b63f1438ccc37687a9470720e4f42b`. The per-brand source files are linked in that README.

| | |
| --- | --- |
| **License** | 3-Clause BSD. `LICENSE.md` at that revision reads "Copyright 2026, name-suggestion-index contributors". The project states no separate terms for the index data, and its README says the project "is available under the 3-Clause BSD License". |
| **Notice** | The full BSD-3-Clause text, including the copyright line and disclaimer, is reproduced in the businesses README to satisfy the source-redistribution condition. |
| **Underlying facts** | Collected from OpenStreetMap and linked to Wikidata. |
| **Source** | https://github.com/osmlab/name-suggestion-index |

The generic sign geometry and source-inspired color palettes that these identities resolve to are
Molen's own authored work under MIT. Only the identity data comes from the NSI.

---

## §4 Trademarks

Three kinds of third-party name appear in this repository: business names that the Earth view
matches against map data and shows on storefront signs (4a); the manufacturer, model, type and
year names that identify the reference vehicles, aircraft and rail cars in the entities pack (4b);
and the names of the real buildings and places that landmark models and Earth placements depict
(4d). In each, the name is used to say what something *is*. The signs and vehicle models
reproduce no logo artwork, emblem geometry, wordmark or brand typeface; what the aircraft liveries
and the landmark models do reproduce of their subjects is set out in 4c and 4d.

### 4a. Business names in the Earth catalog and on storefront signs

- **Paths:** `content/earth/businesses/catalog.json`, `content/earth/businesses/sign-looks.json`,
  `packages/worldgen-earth/test/fixtures/us-retail-library.batch.json`,
  `packages/worldgen-earth/test/fixtures/store-library.batch.json`, and the tests under
  `packages/worldgen-earth/test/` that name places
- **Local notice:** [`content/earth/businesses/README.md`](content/earth/businesses/README.md)

A storefront sign shows the name the map gives the place it belongs to. Most names come straight
from the map data (OpenStreetMap through the Protomaps extract; see §1). For a business the Earth
catalog recognizes, every branch shows one display name instead: the catalog's first alias, or the
alias the map wrote in another script (マクドナルド). The catalog contains real company names,
aliases and stable source IDs to recognize those records and to choose that name.

The name is set in Molen's own lettering, never a brand typeface: the ten open-licensed faces of
the Earth sign atlas (Overpass, Molen Sign Serif and the display faces listed under "Lettering
fonts" below) and, for Kyoto, Molen Sign Gothic JP (see "Lettering fonts" and the glyph pack's notice). It stands
on a plain board (flat, framed, cased or round-ended) or as letters on the fascia, with an
optional plain accent band. A recognized chain's plate, letter and band colors are source-inspired
palettes taken from its descriptor sign; every other place takes a palette, a lettering and a
style from a curated family by category, each chosen by a hash of its name.

A sign for a place the catalog does not recognize may also show one of Molen's own generic
pictograms (`scripts/sign-icons.mjs`: a burger, a cup, a book, scissors) where a word of its
mapped name or its mapped class calls for one, beside the name or on a small projecting board.
They are category pictograms drawn for this project, chosen by the word and not by the business:
none depicts or is derived from any company's mark. A recognized chain's sign shows no pictogram,
and no sign carries an emblem, mark or logo-shaped geometry of the business it names. The cross
pictogram is never drawn red on a light plate, which would be the protected red cross emblem;
there it is drawn green.

Free-standing boards by the road (billboards, poster boards, a shop's own pole sign) follow the
same rules, set out in `content/earth/businesses/signage.json` and
`content/earth/businesses/advertisers.json`:

- A board for a real mapped place shows its name in the same look as its storefront sign, and
  under it only facts read from the map: the street it is on, how far it is and which way. It
  never carries a slogan, an offer, a telephone number or any other claim about the business.
  A shop's own pole sign shows its name and nothing else.
- Every other board is a fiction: an invented advertiser whose name is built from the
  publisher's own marks (Bendy, Molen, Qualla) and names no real business, a generic offer with
  no name at all, an empty board or a picture. An invented name that the map gives a place in the
  same tile is not shown.
- Telephone numbers appear only on those fictional boards, and only from ranges a regulator sets
  aside for films and fiction: NANP 555-0100 to 555-0199, ARCEP's numbers for audiovisual works
  (01 99 00), and the Bundesnetzagentur's Berlin drama numbers (030 23125). Each range's source is
  cited in the signage document. A region without a range checked at its source shows no numbers.
  No board carries a web address.
- With `signNames: 'generic'`, no board is built at all.

The descriptor models remain for places without a name and for hosts that ask for generic signs:
`mart_store`, `taco_place`, `electronics_store`, `hardware_store` and the rest, whose filenames,
model IDs, titles and wordmarks are generic and whose emblems are formed from the descriptor's
initials. Tests repeat some source names and identifiers to verify this behavior.

### 4b. Vehicle, motorhome, aircraft and rail identities in the entities pack

- **Paths:** `content/entities/source/vehicles/` (111 of its 129 bundles; the exceptions are
  listed below); `content/entities/source/aircraft/` (53 of its 54 bundles, all but the generic
  `airliner`), credited in `content/entities/source/AIRCRAFT-EXPANSION.md` and
  `aircraft-references.json`; the seven named rail bundles in `content/entities/source/rail/`
  (catalog: `content/entities/RAIL.md`); the rosters `content/entities/source/us-vehicles.json`,
  `regional-vehicles.json`, `variety-vehicles.json`, `rvs.json`, `mini-acura.json` and
  `mercedes-dodge.json`; the fleet catalog `content/entities/fleets/road.json`; the collection
  documents, review reports, contact sheets and scenes under `content/entities/`; and, in the
  built `molen.entities` pack, the `label`, `doc` and `spec.label` strings of
  `types/vehicle.types.json`, `types/aircraft.types.json` and `types/rail.types.json`.
- **Local notice:** [`content/entities/NOTICE.md`](content/entities/NOTICE.md), shipped inside the
  pack.

110 road vehicles (the U.S., regional, variety, MINI/Acura and Mercedes-AMG/Dodge collections)
and one motorhome (the 2022 Winnebago View 24D) are identified by manufacturer, model, model year
and, for the road vehicles, a trim name. 53 aircraft are identified by manufacturer and type
designation (from the P-51D Mustang and OH-6 to the Boeing 737-800, F-35A and CH-47F). Three
locomotives (GE ES44AC, EMD GP38-2, MPI MP36PH-3C), two Bombardier BiLevel cars and the two
Alweg monorail cars are identified by builder and model; the seven freight cars use generic class
names. Those names appear as asset IDs and slugs (`molen.entities.vehicle.ford_f_150_2025`,
`ford-f-150-2025`), as the `label`, `title` and `doc` strings of each bundle's `recipe.json`,
`source.json` and `entity.types.json`, in the rosters and reviews, and beside the manufacturer
reference URLs recorded for published dimensions. They say what each model is an interpretation
of; nothing else is taken from the maker. Dimensions are rounded authoring envelopes, trim is
simplified, and handling and flight tuning are game tuning.

The remaining vehicle bundles are Molen's own Bendy designs and carry no third-party identity:
`compact`, `pickup`, `sedan`, `suv`, `van`, `box-truck`, `electric-hatchback`, `offroad`,
`sports-coupe`, `station-wagon`, `taxi`, `auto-rickshaw`, `snowmobile` and the five
`bendy-class-*` motorhomes, as are every cycle, transit, watercraft and nature model and the
generic `airliner`. Their liveries' colors are studied from
photographs of real vehicles and vessels, but as with civil aircraft (4c) a livery's id and label
name only its colors ("Red", "White and navy"); the photographed make, model, operator or ship is
named only in its provenance note and reference, to identify the photograph
(`packages/entities/test/liveries.test.mjs` checks the names against the references).

**The geometry carries no mark.** Every model is an original low-poly interpretation that a
committed script builds from three.js primitives and committed parameters
(`packages/entities/scripts/generate-fleet.mjs` with `road-vehicle-geometry.mjs`,
`rv-geometry.mjs`, `fleet-geometry.mjs` and `vehicle-detail.mjs`; `generate-aircraft.mjs` with
`aircraft-geometry.mjs` and `aircraft-interiors.mjs`, and `models/generate.mjs` in each aircraft
bundle; `rail-locomotives.mjs` and `rail-freight.mjs`). No third-party mesh, texture, bitmap,
blueprint or CAD data is used. Since 2026-10-21 the road-vehicle and motorhome generators place a
plain chrome ring and disc where a badge would sit and emit no manufacturer emblem, wordmark,
model lettering, logo-shaped grille (the Jeep and Hummer bundles use a six-slot grille and the
BMW bundle a plain split grille), cab maker's star, coach name, livery or real registration.
Since 2026-12-08 their number plates are blank holders with no lettering; a host may draw a plate
on them, as the Earth view draws its region's standard plate with a made-up serial. The Bendy
models keep their `BENDY` house lettering. Rail models carry only the fictional reporting marks
`MLN` and `MLNX`, plain numbers and generic stencils; aircraft lettering is covered in 4c. GLBs
built from an `asset-lock.json` older than 2026-10-21 carry the generators' earlier badge
geometry, which did reproduce several makers' emblems and wordmarks, and builds before
2026-12-08 carry a fixed `MLN <yy>` or `BENDY` plate; a redistributor of those builds should
rebuild from source or re-fetch the pack after the next lock update.

### 4c. Aircraft liveries: operator schemes and military markings

- **Paths:** the aircraft entries of `content/entities/source/liveries.json`, their design
  modules in `packages/entities/scripts/liveries/`, the comparison sheets in
  `content/entities/livery-previews/`, the livery gallery and catalog guides, and, in the built
  `molen.entities` pack, the `livery` component of each type in `types/aircraft.types.json`

Every aircraft carries three to eight selectable liveries. Each is modeled on a real operator's
scheme, studied from public-domain or CC-licensed photographs that its
`provenance.references` link. No reference image pixels are traced, copied or shipped: every
marking is vector artwork drawn in the design modules, and lettering is outlined from the OFL
fonts in §6.

- **Military and government aircraft** show real national insignia (roundels, the U.S. star and
  bar, crosses), service titles (U.S. AIR FORCE, NAVY, ARMY, RAF ...), tail codes, serials and
  modex numbers as photographed, and squadron or unit tail art. The unit art is redrawn in
  simplified form, such as the VF-103 skull and crossbones, as original vector art. It is not a
  reproduction of any official emblem file and is not presented as an official or endorsed
  replica. No trademarked character or mascot is drawn, even where a real unit uses one: VF-31's
  Felix the Cat, for example, is left off.
- **Civil operators** (airlines, cargo and charter operators, police, air ambulance, corporate
  and flight-school fleets) are represented only by the layout and colors of their paint:
  cheatlines, belly and tail colors, and abstract tail stripes or blocks. No operator name, logo,
  emblem or wordmark is drawn. Plain functional words (POLICE, AMBULANCE, RESCUE) appear only
  where the photographed scheme carries them. Civil registrations are fictional, in the right
  national format, never the photographed aircraft's own. A civil variant's id and label describe
  its colors ("White over navy belly, navy tail"); only its provenance note names the operator
  whose scheme it follows, to identify the reference photograph.
- **Manufacturer marks** are not drawn: no maker's logo, wordmark or type badge appears on any
  livery.

A color scheme can itself be protected trade dress. These liveries are offered as recognizable
period and operator schemes for a simulation, not as an operator's branding. A host that must
avoid any operator association can replace a type's `livery` component with its own recipe.

### 4d. Landmark and placement names

- **Paths:** the landmark and structure catalogs and model folders of the worldgen pack
  (`content/worldgen/landmarks/`, `content/worldgen/structures/`,
  `content/worldgen/assets/places/**`) and their source bundles in
  `content/worldgen/source/places/**`; the Earth placements (`content/earth/structures/placements/**`,
  compiled from `content/earth/source/placements/**`).

Landmark models and Earth placements carry the real names of the buildings, monuments, venues and
sites they depict: for example the Space Needle, the Hollywood Sign, the Sydney Opera House,
stadiums and arenas under sponsors' naming-rights names, and hotel and resort brands. Some of
these names, and for some structures their appearance, are registered trademarks, and some owners
license images of their buildings. Where a country's copyright law has no commercial
freedom-of-panorama exception, recent buildings and public artworks can also remain protected by
their architects' or artists' copyright. Each model is Molen's own medium-fi reconstruction from
open map and elevation data, public-domain and CC0 reference images and published facts (§9); its
name says which place it depicts. No owner has licensed, endorsed or reviewed these models.

### Statement for all of §4

> All product names, company names, model names, building and venue names, logos, color schemes
> and other trade dress referred to in this repository are the property of their respective
> owners. Molen and Bendyline LLC are not affiliated with, endorsed by, sponsored by or approved by
> any of them, and no such relationship is implied. Business names are used to recognize real
> places that mapped data identifies and to label each place with the name the map gives it;
> vehicle, aircraft and rail names are used only to identify the real type that a model is an
> original interpretation of; landmark names identify the place a model depicts. The MIT
> License in LICENSE grants rights in this repository's software and data only; it grants no right,
> license or permission in any trademark, service mark, trade name or trade dress of any third
> party.
>
> Storefront signs set mapped names in Molen's own lettering on plain plates, with no source logo,
> emblem, wordmark or brand typeface; signs without a name use generic text and initial emblems.
> A roadside board names a real place only with facts from the map (its street, distance and
> direction); slogans and telephone numbers appear only on invented advertisers named from the
> publisher's own marks, and numbers only from ranges regulators reserve for fiction.
> The generated vehicle geometry uses plain badges and blank plates, not maker emblems or
> lettering. Aircraft liveries follow real operators' paint schemes: military liveries carry
> national insignia, titles, codes and unit art redrawn as original vector art, and civil
> liveries carry the operator's colors and layout without its name, logo or wordmark and with
> fictional registrations.
>
> A downstream redistributor's use of these names is that redistributor's own. Trademark analysis
> depends on use, context and likelihood of confusion, so a use that is descriptive in this
> repository may not be descriptive in your product. Take your own advice. The mapping catalog,
> sign looks, landmark pack and entity rosters are data. A host shows every storefront with its
> generic descriptor, and no business name, by setting `signNames: 'generic'` on the Earth view;
> every vehicle and aircraft type also carries a name-free `genericLabel` (`Full-size pickup`)
> and, for wheeled vehicles, a generic `bodyStyle` (`pickup`, `suv`, `motorhome`, …) that the
> Earth view reports beside the real name, so a host can show the fleet without any manufacturer,
> model or type name. Neither needs a change to engine code.

---

## §5 Generated art assets

```
assets/structures/red-barn/textures/weathered-red-wood-basecolor.png
    1254 × 1254, 2,549,478 bytes
    sha256 be339efd256e3b949b56f2bbe30dff6799fe487a709e6bcee12e146c64f52364
examples/lantern-dungeon/asset-src/shared/textures/limestone-source.png
    1254 × 1254, 3,137,449 bytes
    sha256 63a4b092e5d459d97452e7243246493546bd4012cac698eb26e35459ef54296d
```

Both are unmodified output of OpenAI's ChatGPT image generation, requested by Bendyline for this
repository. Each file carries its OpenAI-signed C2PA manifest, which records the generator as
`gpt-image` 2.0, the source type as `trainedAlgorithmicMedia` and a watermark, and creation dates
of 2026-09-03 (barn) and 2026-09-05 (limestone). Their prompts are recorded verbatim beside each
file, as are their hashes. These are the only AI-generated media in the repository.

OpenAI's terms of use assign ownership of output to the user who generated it, so no third-party
license or attribution obligation attaches to these two files. They are covered by LICENSE with the
rest of the repository, and so are the PBR maps derived from them and the GLBs that embed those
maps (`assets/structures/red-barn/**`, `examples/lantern-dungeon/asset-src/*/*/models/**` and
`examples/lantern-dungeon/public/assets/**`).

They are listed here only so a downstream redistributor can see what they are; nothing needs to be
carried forward. Per-file provenance:
[`assets/structures/red-barn/README.md`](assets/structures/red-barn/README.md) and
[`examples/lantern-dungeon/asset-src/README.md`](examples/lantern-dungeon/asset-src/README.md).

---

## §6 Webfonts

```
examples/home/public/fonts/hanken-grotesk-400.woff2
examples/home/public/fonts/hanken-grotesk-600.woff2
examples/home/public/fonts/molen-serif-400.woff2
docs-site/.vitepress/theme/fonts/hanken-grotesk.woff2
docs-site/.vitepress/theme/fonts/molen-serif-400.woff2
```

The samples home page (`examples/home`) and the documentation site (`docs-site`, published at
molen.dev) use two third-party typefaces, redistributed under the SIL Open Font License 1.1. Each
license, with its copyright line and any Reserved Font Names, is beside the files in both
directories:

| Typeface | Copyright | License file |
| --- | --- | --- |
| Hanken Grotesk (variable, v3.013) | © 2021 The Hanken Grotesk Project Authors; no Reserved Font Name | `LICENSE-HankenGrotesk-OFL-1.1.txt` |
| Molen Serif: a Latin subset of PT Serif Regular, renamed | © 2010 ParaType Ltd., Reserved Font Names "PT Sans", "PT Serif" and "ParaType" | `LICENSE-MolenSerif-OFL-1.1.txt` |

The two Hanken Grotesk files in `examples/home` are the same variable font. The fonts are not in
any npm package. OFL permits redistribution with the license; it does not permit selling the fonts
by themselves, and a modified version may not use a Reserved Font Name. The serif is a subset of
PT Serif (216 Latin characters, as Google Fonts serves it), and a subset is a modified version, so
since 2026-12-15 it is named Molen Serif: in the font's own name table, its file name and the CSS
that loads it. Only the names changed; its licence file says so above ParaType's notice.

---

## §7 Ported and adapted code

### Ported math

Asset builds replace Node's `Math` transcendental functions with JavaScript translations of C
math libraries, so every CPU computes the same bits (content/ASSET-PACKS.md, "Determinism"). The
two files are derivative works of that C code and carry its notices, not only LICENSE:

- `packages/worldgen/scripts/deterministic-math.mjs` translates V8's `src/base/ieee754.cc` as
  shipped in Node.js 24.18.0 (`deps/v8`). V8 adapted that file from fdlibm. Sun's fdlibm notice is
  reproduced in the file, as fdlibm requires, and V8's BSD 3-Clause license follows.
- `packages/worldgen/scripts/deterministic-pow.mjs` translates `math/pow.c`,
  `math/pow_log_data.c` and `math/exp_data.c` from Arm's optimized-routines, release v20.02
  (`Copyright (c) 2018, Arm Limited`, SPDX `MIT`; license below). glibc distributes the same
  algorithm and tables in `e_pow.c`, and the port is bit-exact with glibc 2.39's non-FMA build,
  but no glibc source text is used.

V8 (`deps/v8/LICENSE` in Node.js 24.18.0):

```text
Copyright 2014, the V8 project authors. All rights reserved.
Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are
met:

    * Redistributions of source code must retain the above copyright
      notice, this list of conditions and the following disclaimer.
    * Redistributions in binary form must reproduce the above
      copyright notice, this list of conditions and the following
      disclaimer in the documentation and/or other materials provided
      with the distribution.
    * Neither the name of Google Inc. nor the names of its
      contributors may be used to endorse or promote products derived
      from this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS
"AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT
LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR
A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT
OWNER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL,
SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT
LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE,
DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY
THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
```

Arm optimized-routines v20.02 (`LICENSE`):

```text
MIT License

Copyright (c) 1999-2019, Arm Limited.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### Adapted shader code and bundled binaries

- **"Hash without Sine"** by Dave Hoskins (<https://www.shadertoy.com/view/4djSRW>; MIT,
  "Copyright (c)2014 David Hoskins.") is the cell hash of eight shader functions, a GLSL copy and a
  TSL copy in each of `packages/client/src/weather/snow-cover.ts`,
  `packages/terrain/src/ground-material.ts`, `packages/worldgen/src/client/building-weathering.ts`
  and `packages/worldgen/src/client/scatter-material.ts`. Each site carries a comment, and the full
  MIT text ships in the `NOTICE.md` of `@bendyline/molen-client`, `@bendyline/molen-terrain` and
  `@bendyline/molen-worldgen`.
- `crates/molen-gpu/src/shaders/mesh.wgsl` translates three.js r184's GGX and Schlick BRDF, its
  DFG approximation and multiscatter term, and its ACES (Stephen Hill's fit), Cineon and Neutral
  tone-mapping chunks into WGSL. three.js's MIT notice ("Copyright © 2010-2026 three.js authors")
  is in the file's header. The crate is not published.
- The capture pages of `@bendyline/molen-tooling` bundle npm packages and three.js's copy of the
  Basis Universal transcoder. `packages/tooling/scripts/build-capture.mjs` writes their license
  texts to `dist/capture/THIRD-PARTY-NOTICES.md` and `dist/capture/basis/LICENSE.txt` (Apache 2.0
  with Binomial's NOTICE, then the BSD License of the Zstandard decoder compiled into the
  transcoder); see `packages/tooling/capture/licenses/`.
- Published packages carry their own notices: `packages/client/NOTICE.md` (sky and orbital
  references, the video encoder adapted from squisq, Hash without Sine),
  `packages/tooling/NOTICE.md` (capture pages), `packages/terrain/NOTICE.md` and
  `packages/worldgen/NOTICE.md` (Hash without Sine).
- Short, widely published snippets that are public domain or too small to carry authorship are
  used without a notice: the classic `fract(sin(dot(...)))` hash, interleaved gradient noise
  (Jimenez), a polynomial smooth maximum, cyrb53 (bryc, public domain), mulberry32, the murmur3
  finalizer, splitmix32 and FNV-1a.

---

## §8 Sound recordings

- **Path:** `content/sounds/` (`audio/**/*.mp3`, 411 clips behind 280 sounds), shipped as the
  `molen.sounds` pack
- **Local notice:** [`content/sounds/NOTICE.md`](content/sounds/NOTICE.md), generated by
  `content/sounds/tools/build.mjs` and shipped inside the pack
- **Machine-readable provenance:** `content/sounds/sources.json` (every origin's page, author,
  download URL, licence URL, date checked and SHA-256 of the downloaded bytes)

The pack redistributes trimmed, looped, loudness-normalized MP3 re-encodings of recordings and
music from 227 third-party sources, every one dedicated to the public domain under CC0 1.0 by its
author: 192 Freesound recordings, 17 BigSoundBank recordings (Joseph Sardin and contributors), 12
OpenGameArt items and 6 Kenney packs. Fourteen more loops are generated by `content/sounds/tools/synth.mjs` from
code alone and are the project's own work, also dedicated CC0. CC0 asks for no attribution; the
pack's NOTICE credits every source anyway. `fetch.mjs` refuses any origin that is not CC0-1.0, and
the bank's `license` policy rejects any other licence.

On 2026-12-15 every one of the 227 source pages was read again: each still shows CC0 1.0 (for
OpenGameArt, as the item's only licence), and every BigSoundBank author matches `sources.json`.
Each Freesound description was screened for signs that the uploader did not make the recording.
Generated audio is accepted only when its page names the tool that made it and that tool's terms
allow a CC0 release (see `content/sounds/README.md`, "Adding sounds"); no generated audio from a
third-party service is in the pack.

---

## §9 Landmark, placement and elevation data in the worldgen and Earth packs

- **Paths:** the landmark models and catalogs of `molen.worldgen.default`
  (`content/worldgen/{landmarks,structures,assets}/**`), the Earth pack's placements, site grades,
  land-cover patches, water features and road alignments (`content/earth/{structures,terrain,hydrology}/**`),
  and their source bundles (`content/worldgen/source/**`, `content/earth/source/**`,
  `content/earth/structures/evidence/**`)
- **Local notices:** [`content/worldgen/NOTICE.md`](content/worldgen/NOTICE.md) and
  [`content/earth/NOTICE.md`](content/earth/NOTICE.md), each shipped inside its pack, list every
  source with the credit and licence it requires

The landmark models and the Earth placements are Molen's own reconstructions, but their positions,
footprints, heights and ground grades are read from third-party geographic data, and the packs
carry those derived values. In summary:

- **OpenStreetMap** (ODbL 1.0), and the building datasets derived from it or distributed under it
  (Overture Maps buildings and Microsoft building footprints, ODbL 1.0; Google Open Buildings,
  CC BY 4.0 or ODbL 1.0), for placements, footprints, outlines and site frames. The derived data
  in both packs is offered under ODbL 1.0, with this repository as its source.
- **Elevation**, through Mapzen Terrain Tiles (with the Terrain Tiles source credits) and national
  and regional elevation models under CC BY 4.0, the Open Government Licences of the United
  Kingdom and Canada, Licence Ouverte 2.0, Datenlizenz Deutschland, the Taiwan Open Government Data
  License and the Copernicus DEM licence, among others. The pack notices list them.
- **CC BY-SA 4.0**, which stays share-alike in the derived data: the Acrocorinth model's walls
  (James A. Herbst, Corinth Excavations, American School of Classical Studies at Athens), the
  Pierre Auger Observatory surface-station positions (Pierre Auger Collaboration open data), and
  the Marquis of Sobremonte museum's building cutout (IDECOR and the Municipalidad de Córdoba),
  and SESC Pompeia's model and site grades (São Paulo's municipal elevation model via GeoSampa,
  Prefeitura do Município de São Paulo). Those models and placements are offered under
  CC BY-SA 4.0, not MIT.
- **Facts without a licence**: the Murchison Widefield Array tile and receiver positions (the MWA
  project's documentation states no licence; the same tile positions are published under MIT,
  MPL-2.0 and BSD licences, and the pack notices cite them) and the Bright Star Catalogue's star
  values in the sky pack (no licence exists anywhere; see `content/sky/NOTICE.md`). Molen ships
  them as facts, not under a licence.

**Reference images.** Each landmark's `reference-images.json` records the photographs and drawings
it was studied from. Only public-domain, CC0 and condition-free images are committed (110 files:
public domain, CC0, U.S. Government NAIP imagery and one under Datenlizenz Deutschland Zero 2.0,
each with a rights record under the place's `reference-rights/`; plus one public-domain Wikimedia Commons
photograph in `content/worldgen/source/qualla-structures/batches/research/imagery/`); CC BY and
CC BY-SA photographs are linked, not committed. No reference image ships in a pack.

**Research captures.** The source bundles in `content/worldgen/source/**` are excluded from the
pack but public in this repository. Besides Molen's own files they hold captures kept as
provenance: elevation samples and tiles (`terrain-sources/`, `terrain/terrain-*.png`, `.asc`
grids), map extracts (`native-map/`, `map-sources/`), operator spreadsheets, and short quoted
extracts of published texts (`reference-rights/`, `primary-source/`). Each keeps its owner's
terms; LICENSE does not cover them. Saved copies of web pages and the full extracted text of
articles and theses are no longer kept: on 2026-12-15 the 239 saved pages were removed and each
bundle's `reference-rights/source-pages.json` records instead the page's address, the hash of the
bytes read and its own words on copyright and reuse, and 13 full-text extractions became records
of the facts taken from them. `scripts/reference-material.mjs` keeps saved pages out of Git from
now on.

---

## §10 Everything else

Every other model, texture, palette, style pack and fixture in this repository is Molen's own
authored or procedurally generated work, covered by LICENSE. Notably:

- `content/entities/assets/**` (nature, aircraft, road vehicles, motorhomes, cycles, transit,
  watercraft) and `examples/lantern-dungeon/asset-src/*/*/models/**` are generated by committed
  scripts from committed parameters; no third-party model pack is vendored. The five tracked
  masters `content/entities/source/vehicles/{compact,pickup,sedan,suv,van}/models/source.glb` are
  Molen's own authored Bendy bodies. (The lantern-dungeon models embed the §5 texture, which
  carries no third-party obligation of its own.) The real-type identities those models carry are
  in §4b.
- The preview images beside the examples and package READMEs, the `preview.png` beside each
  entity and structure source bundle, and the contact sheets under `content/entities/` are Molen's
  own renders of its own models.
- The content packs built from `content/` carry their notices inside the pack:
  `content/earth/NOTICE.md` (with `content/earth/businesses/README.md` for §3 and §4),
  `content/entities/NOTICE.md`, `content/worldgen/NOTICE.md`, `content/sounds/NOTICE.md` (§8),
  `content/sky/NOTICE.md` (the Bright Star Catalogue), `content/glyphs-kyoto/NOTICE.md` (Noto Sans
  JP, OFL), `content/wildlife/NOTICE.txt` (Mammal Diversity Database, CC BY 4.0; Natural Earth),
  `content/ecology/NOTICE.txt` (RESOLVE Ecoregions 2017, CC BY 4.0) and
  `content/dioramas/NOTICE.md` (OpenStreetMap-derived placement points).
- Third-party icons: the U.S. state route symbols in `content/earth/source/signs/` and the signs
  built from them are adapted from OpenStreetMap Americana, CC0 1.0
  (`content/earth/signs/americana-LICENSE.txt`). The sign pictograms are Molen's own.
- Third-party audio: §8. Third-party fonts: §6 and "Lettering fonts".

npm dependencies are not vendored into the published packages: their licenses travel with the
packages themselves and are not restated here. The exceptions are the tooling capture pages and
the hosted sample and documentation builds, which bundle dependencies (§7).

---

## §11 How the claims in this file were verified

Every license statement above was checked against a primary source rather than from memory:

- Layer inventory, zoom ranges, tile count and embedded metadata of both `.pmtiles` archives were
  read directly from the archives with the `pmtiles` package already in this repo, and the
  landcover feature classes were confirmed by decoding the archives' own vector tiles. The
  `world.pmtiles` metadata carries attribution "© OpenStreetMap", description "Basemap layers
  derived from OpenStreetMap and Natural Earth", and planetiler build tags.
- Per-source terms for the vector tiles: the producer's own notice, protomaps/basemaps
  `LICENSE_DATA.md`.
- Elevation attribution wording: tilezen/joerd `docs/attribution.md`.
- ESA WorldCover credit wording: the Overture Maps attribution guidelines that `LICENSE_DATA.md`
  points to.
- Interactive-map attribution placement: the OSM Foundation Licence/Attribution Guidelines, which
  require the credit to be visible without user interaction (any corner of the map is acceptable).
- NSI license: `LICENSE.md` and `README.md` of osmlab/name-suggestion-index at the pinned revision.
- Fixture provenance: the first outline in `sammamish-14-2634-5717.batch.json` carries identity
  `f:35184401286210`, which is feature id 35184401286210 of tile 14/2634/5717 in the committed
  `world.pmtiles`.
- File sizes and SHA-256 digests: computed from the tracked files. The terrain package manifest's
  checksums are verified by `molen validate <manifest> --verify-files`.
- Terrain Tiles sources by tile: the `x-amz-meta-x-imagery-sources` header of each upstream
  Terrarium tile (for example 10/161/354 names `nrcan_cdem/cdem_dem_092B.tif` and ETOPO1).
- Aircraft model provenance (checked when the P-51D and OH-6 were the only aircraft; the 51 later
  types share `generate-aircraft.mjs`, `aircraft-geometry.mjs` and `aircraft-interiors.mjs`): the
  `models/generate.mjs` scripts import only Node built-ins, three.js and their own `interior.mjs`,
  and read only their committed `interior.json` and `source.json`. Cockpit lettering
  (`cockpit-lettering.mjs`) also reads the pinned OFL fonts.
- Sound licences: on 2026-12-15 each of the 227 third-party origins' pages was fetched and its
  licence block read (§8).
- Hash without Sine: the MIT header as distributed with the snippet in independent projects (for
  example taisei-project/taisei, `shader/lib/hash.glslh`); Shadertoy refuses automated reads.
- AI-generated media: every image and GLB was scanned for C2PA, IPTC and generator markers; only
  the two §5 files carry them.
- Road-vehicle, motorhome, cycle and watercraft provenance: `generate-fleet.mjs`,
  `road-vehicle-geometry.mjs`, `rv-geometry.mjs`, `fleet-geometry.mjs` and `vehicle-detail.mjs`
  import only Node built-ins, three.js (with its bundled opentype.js parser), the §7
  deterministic-math port and each other, contain no file read other than each bundle's
  committed `models/recipe.json`, `source.json` and `entity.types.json` and the pinned OFL font
  files that `lettering-outlines.mjs` outlines (see "Lettering fonts"), and have no network
  access. The absence of marks in §4b was checked by
  running the generators with the detail kit's text calls intercepted: every real-identity recipe
  emitted only its `MLN <yy>` plate (plus `WATER`/`POWER`/`LP` utility labels on the motorhome),
  and the source was searched for emblem, badge, wordmark and slot-count code paths. Since
  2026-12-08 plates are blank, and the road-vehicle generators contain no text calls; the rail
  generators letter only `MLN` and `MLNX`.
- Webfont licenses: the OFL texts beside the font files, including their copyright lines.

Where a fact could not be established, this file says so rather than guessing, as with the ESA
WorldCover vintage in §1. The elevation, MWA and star-catalogue licences that earlier versions
marked as unconfirmed were checked on 2026-12-15 against each source's own terms; §9 and the pack
notices record the results.

## Lettering fonts

The Earth content pack includes compiled outline subsets of Overpass and Overpass Mono
(copyright 2021 The Overpass Project Authors), and Molen Sign Serif, derived from Libre
Baskerville (copyright 2012 The Libre Baskerville Project Authors), and a distance-field glyph
atlas for storefront signs (`signs.glyphs.*`). The atlas holds Overpass and Molen Sign Serif and
seven display faces that exist only as distance fields in it:

- Pacifico (copyright 2018 The Pacifico Project Authors);
- Anton (copyright 2020 The Anton Project Authors);
- Caveat Brush (copyright 2015 Google Inc.);
- Poppins SemiBold (copyright 2020 The Poppins Project Authors);
- Molen Sign Slab, rasterized from Alfa Slab One (copyright 2016 The Alfa Slab One Project
  Authors, reserved font name "Alfa Slab");
- Molen Sign Round, rasterized from Lilita One (copyright 2011 Juan Montoreano, reserved font
  name "Lilita");
- Molen Sign Display, rasterized from Abril Fatface (copyright 2011 TypeTogether, reserved font
  names "Abril" and "Abril Fatface").

The last three carry names of Molen's own because their licenses reserve the originals. The
atlas's pictogram face ("Molen Sign Icons") is Molen's own work under MIT, drawn by
`scripts/sign-icons.mjs`. These font assets are licensed under SIL OFL 1.1, independently of the
engine's MIT license. Full license texts, pinned source revisions and generation hashes accompany
the assets in `content/earth/fonts/`. Original TTF inputs are in `content/earth/source/fonts/` and,
for the seven display faces, `content/earth/source/sign-fonts/`. No font binaries are shipped in
npm library packages.

The entities pack's models and liveries carry lettering outlined from Overpass, Overpass Mono
and Jost (copyright 2020 The Jost Project Authors), also under SIL OFL 1.1. This covers exterior
stencils, plates, house lettering, registrations, serials and titles, and cockpit legends baked
into font atlases. `packages/entities/scripts/lettering-outlines.mjs` reads the pinned TTFs
(`content/earth/source/fonts/` and `content/entities/fonts/Jost-500-Medium.ttf`, with
`Jost-OFL.txt` beside it) and writes glyph outlines as model geometry or livery polygons. No
font file is embedded in a GLB or the livery catalog. Cockpit legends use four full-ASCII bitmap
glyph atlases rasterized from Jost Medium, Overpass Regular and SemiBold, and Overpass Mono
SemiBold (`content/entities/source/aircraft/*/textures/cockpit-font-*.png`), and each aircraft GLB
embeds the atlases its cockpit uses; the entities pack therefore ships the Jost and Overpass OFL texts
(`content/entities/licenses/`) and their copyright lines in its NOTICE.

The Kyoto glyph pack (`content/glyphs-kyoto/`) holds a distance-field atlas of the Japanese
letters Kyoto's storefront names use, as Molen Sign Gothic JP, rasterized from Noto Sans JP Medium
(© 2014-2021 Adobe; Noto is a trademark of Google Inc.) under SIL OFL 1.1. Its OFL text, pinned
upstream revision and hashes are in `content/glyphs-kyoto/glyphs/` and the pack's NOTICE; the
original OTF input is in `content/glyphs-kyoto/source/fonts/`, outside the built pack.

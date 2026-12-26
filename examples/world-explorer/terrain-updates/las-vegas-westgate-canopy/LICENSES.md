# Data attribution

This package redistributes third-party open data. It is **not** covered by the repository's MIT
license: each dataset below keeps its own terms, and the OpenStreetMap-derived tiles are share-alike.
The repository root [NOTICE](../../../../../NOTICE.md) carries the full inventory.

- **Elevation** (`elevation.pmtiles`): Mapzen Terrain Tiles. United States 3DEP, GMTED2010, and
  SRTM terrain data courtesy of the U.S. Geological Survey.
- **Additional elevation source**: NOAA ETOPO1; Global ETOPO1 terrain data, U.S. National Oceanic and Atmospheric Administration. US public domain. [Source terms](https://github.com/tilezen/joerd/blob/master/docs/attribution.md#etopo1).
- **Roads, buildings, water, land use, earth and boundaries** (`world.pmtiles`):
  © OpenStreetMap contributors, distributed in the Protomaps Basemap under ODbL 1.0. ODbL is a
  share-alike license; a Derivative Database of these tiles must itself be offered under ODbL 1.0.
- **Landcover, zoom 0-7** (`world.pmtiles`, layer `landcover`): Daylight Landcover, derived from
  the ESA WorldCover dataset. © ESA WorldCover project; contains modified Copernicus Sentinel data
  processed by the ESA WorldCover consortium. Available under CC BY 4.0
  (<https://creativecommons.org/licenses/by/4.0/>). This layer is present at zoom 0-7 because the
  bbox extract keeps every zoom; the app does not render it.
- **Natural Earth**: public domain, no permission or credit required. The archive's own metadata
  describes its contents as "Basemap layers derived from OpenStreetMap and Natural Earth", and the
  `boundaries` layer carries Natural Earth's `brk_a3` attribute.

The producers document the per-source terms and the exact credit strings: Protomaps
[LICENSE_DATA.md](https://github.com/protomaps/basemaps/blob/main/LICENSE_DATA.md) for the vector
layers, Tilezen joerd
[docs/attribution.md](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) for the
elevation tiles. `SOURCES.json` records which layers this archive actually contains.

The elevation tiles were converted from Terrarium RGB into molen PNG16 tiles and given one shared
border sample on the east and south edges. They are not suitable for navigation.

## North Strip detail update

The four 15-level detail tiles and the four replaced base tiles retain their OpenStreetMap and
Protomaps attribution and ODbL 1.0 terms. The two private approaches to Avenue Fontainebleau
come from versioned OpenStreetMap ways 1232331978 and 1418135382. The roof uses the independently
mapped way 1418135381. The canopy is a generic height approximation and does not state a surveyed
or posted vehicle clearance. The Encore detail extracts only the existing building and POI layers.
Exact source identities and tile digests are in SOURCES.json.

## Westgate forecourt

The open arrival shelter follows mapped roof way 1183910831 version 3. The z15 roof polygon keeps its original footprint. The z14 correction clears the generalized copies of the same resort beneath the raised canopy and at the end of its covered sidewalk. Both vector payloads retain [OpenStreetMap and Protomaps attribution and ODbL 1.0](https://www.openstreetmap.org/copyright). The ground and roof values use the [public domain 2022 USGS survey](https://www.sciencebase.gov/catalog/item/648f0e9dd34ef77fcaffbe52). A [CC BY 2.0 exterior photograph by jasonwoodhead23](https://commons.wikimedia.org/wiki/File:West_gate_hotel_Las_Vegas_Nevada_2022_-_52074015973.jpg) establishes the shallow open-sided canopy. The output retains the North Strip detail update and all other incoming tile payloads.

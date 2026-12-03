# Earth content attribution

The authored region atlas entries and placement data use the repository's MIT license. The business
identity catalog includes BSD-3-Clause data from Name Suggestion Index; its complete copyright
and license notice is in [businesses/README.md](businesses/README.md).

Font outlines and their compiled subsets are licensed separately under SIL Open Font License
1.1: Overpass and Overpass Mono, copyright 2021 The Overpass Project Authors, and Molen Sign
Serif, derived from Libre Baskerville, copyright 2012 The Libre Baskerville Project Authors.
The derivative serif face has been renamed in accordance with the reserved-name terms.

The storefront sign glyph atlas (`fonts/signs.glyphs.*`) also holds distance fields of seven
display faces under the same license: Pacifico (copyright 2018 The Pacifico Project Authors),
Anton (copyright 2020 The Anton Project Authors), Caveat Brush (copyright 2015 Google Inc.),
Poppins (copyright 2020 The Poppins Project Authors), and three renamed in accordance with their
reserved-name terms: Molen Sign Slab from Alfa Slab One (copyright 2016 The Alfa Slab One Project
Authors), Molen Sign Round from Lilita One (copyright 2011 Juan Montoreano) and Molen Sign
Display from Abril Fatface (copyright 2011 TypeTogether). The atlas's pictograms are Molen's own
drawings under MIT.

Complete font notices: [Overpass](fonts/Overpass-OFL.txt),
[Libre Baskerville](fonts/LibreBaskerville-OFL.txt), [Pacifico](fonts/Pacifico-OFL.txt),
[Anton](fonts/Anton-OFL.txt), [Caveat Brush](fonts/CaveatBrush-OFL.txt),
[Poppins](fonts/Poppins-OFL.txt), [Alfa Slab One](fonts/AlfaSlabOne-OFL.txt),
[Lilita One](fonts/LilitaOne-OFL.txt), [Abril Fatface](fonts/AbrilFatface-OFL.txt).
Source revisions, modifications and reproduction instructions: [fonts/README.md](fonts/README.md).

The signage areas in `businesses/signage.json` (Vermont, Maine, Alaska) copy rings from
`signs/regions.atlas.json`, below; its other areas are rectangles of Molen's own. Its profiles'
notes and sources say which rules each rests on.

Road-sign country outlines in `signs/regions.atlas.json` derive from the same public-domain
Natural Earth country source as the architectural geography. See
[architecture-geography.NOTICE.txt](architecture-geography.NOTICE.txt) for provenance and
[signs/README.md](signs/README.md) for generation and national sign references. Sign conventions
are authored data; no proprietary typeface is redistributed.

U.S. state route artwork includes CC0-1.0 OpenStreetMap Americana vector symbols, adapted for
medium-fi signs, plus authored primitive shapes. See [signs/americana-LICENSE.txt](signs/americana-LICENSE.txt)
and [signs/README.md](signs/README.md) for pinned revisions, changes and reproduction commands.
The state boundary layer uses public-domain Natural Earth 1:50m admin-1 data; its upstream
revision, source URL and hash are retained in `source/signs/us-state-boundaries.json`.

The approach segments in `terrain/road-alignments.json` use Protomaps geometry from
© OpenStreetMap contributors under ODbL-1.0. The file records the source snapshots and
the photographed passages at the Ọ̀ṣun–Òṣogbo gate and the Van Nelle boiler-house chimney.

The Woodland Cemetery boundary in `world.atlas.json` derives from OpenStreetMap way 1349122414
under ODbL-1.0. © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).
The attributed outline is retained in the repository's `source/landmark-regions.json`.

# Airport data

Runway endpoints and dimensions: OurAirports, public domain,
https://ourairports.com/data/ . Imported from the Qualla airport cache.

Boeing Field layout and the apron layouts of other airports: © OpenStreetMap contributors,
ODbL-1.0, https://www.openstreetmap.org/copyright . The derived airport layout database and
retained source extract are available under https://opendatacommons.org/licenses/odbl/1-0/ .
See airports/README.md for scope, provenance and rebuilding.

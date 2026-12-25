# Earth content attribution

The authored region atlas entries, sign looks, plates, signage and other authored data use the
repository's MIT license. The placements, site grades, land-cover patches, water features and road
alignments are derived in part from the third-party geographic data listed under "Geographic
data" below, which keeps its own terms. The business identity catalog includes BSD-3-Clause data
from Name Suggestion Index; its complete copyright and license notice is in
[businesses/README.md](businesses/README.md).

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

# Geographic data

Each placement, site grade and patch records its source in the Molen repository
(https://github.com/bendyline/molen, `content/earth/source/**`, not included in this pack), which
is also where the ODbL derivative data below is offered.

**Placements** (`structures/placements/**`):

- Most positions, outlines and identities: © OpenStreetMap contributors, ODbL 1.0
  (https://www.openstreetmap.org/copyright).
- Building footprints and heights from Overture Maps Foundation (buildings theme, ODbL 1.0), Google
  Open Buildings v3 (CC BY 4.0 or ODbL 1.0) and Microsoft building footprints (ODbL 1.0).
- The 1,637 "Pierre Auger surface station" placements: station identifiers and positions from the
  Pierre Auger Observatory open data (`sdMap.csv`, https://opendata.auger.org/), © The Pierre
  Auger Collaboration, CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/). These
  placements are offered under CC BY-SA 4.0.
- The 128 Murchison Widefield Array Phase I tile placements and the receiver placements: survey
  positions from the MWA project's documentation (Curtin University), which states no licence;
  they are used as facts and no MWA file is redistributed. The same tile positions are published
  in the metafits tile tables of https://github.com/MWATelescope/mwa_pb (MIT License) and
  https://github.com/MWATelescope/mwalib (MPL-2.0) and in pyuvdata's `mwa_ant_pos.csv`
  (BSD-2-Clause), which these placements match to within 0.2 m. The MWA is located at
  Inyarrimanha Ilgari Bundara, the CSIRO Murchison Radio-astronomy Observatory; we acknowledge
  the Wajarri Yamaji People as the Traditional Owners and Native Title Holders of the site.

**Site grades** (`terrain/site-grades.json`) sample these elevation models where an entry's
`reference` names them:

- GEDTM30, Global Ensemble Digital Terrain Model 30 m (OpenGeoHub), doi:10.5281/zenodo.15645631,
  CC BY 4.0.
- 出典：国土地理院 (Geospatial Information Authority of Japan), 数値標高モデル DEM5A and 地理院タイル,
  加工して作成 (edited by Molen); GSI content terms of use.
- IGN, RGE ALTI®, Licence Ouverte / Open Licence 2.0 (Etalab).
- © Environment Agency copyright and/or database right 2022, all rights reserved, and Welsh
  Government LiDAR: contains public sector information licensed under the Open Government Licence
  v3.0.
- Copernicus DEM GLO-30: produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus
  Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all
  rights reserved.
- Bogotá: Modelo Digital de Terreno de la ciudad de Bogotá, año 2025, IDECA / Unidad
  Administrativa Especial de Catastro Distrital (UAECD) and Secretaría Distrital de Planeación
  (SDP); cartography by SIGLA S.A.S. under contracts SDP 1047/2024 and UAECD 369-2025; CC BY 4.0
  (https://datosabiertos.bogota.gov.co/dataset/modelo-digital-de-terreno-de-la-ciudad-de-bogota-ano-2025).
- Rio de Janeiro: Modelo Digital de Terreno (LiDAR 2019, 1:10,000), Instituto Pereira Passos
  (IPP), Prefeitura da Cidade do Rio de Janeiro, CC BY 4.0.
- São Paulo: the municipal elevation model via GeoSampa, Prefeitura do Município de São Paulo,
  Secretaria Municipal de Urbanismo e Licenciamento (SMUL) / GEOINFO, CC BY-SA 4.0
  (https://prefeitura.sp.gov.br/web/licenciamento/w/licen%C3%A7a-para-uso-de-dados-do-geosampa).
  The six SESC Pompeia grades derived from it are offered under CC BY-SA 4.0, not MIT.
- Mapzen Terrain Tiles, with the source credits its producer requires
  (https://github.com/tilezen/joerd/blob/master/docs/attribution.md; reproduced in full in the
  `molen.worldgen.default` notice).

**Level ground** (`terrain/level-ground.json`): street heights read from the Actueel
Hoogtebestand Nederland (AHN), Rijkswaterstaat and the Dutch water authorities, via PDOK, CC0 1.0
(https://service.pdok.nl/rws/ahn/wcs/v1_0).

**Land-cover patches and water features** (`terrain/landcover-patches.json`,
`hydrology/water-features.json`): outlines from © OpenStreetMap contributors (ODbL 1.0), seven
patch outlines from the ČÚZK orthophoto of the Czech Republic, © ČÚZK, CC BY 4.0, and one paving
patch at Atrio in Bogotá traced from the Ortoimagen zona urbana de Bogotá D.C. 2025 (Secretaría
Distrital de Planeación, Subsecretaría de Información; produced by SIGLA S.A.S., contract 1047
of 2024; published by IDECA / UAECD), CC BY 4.0
(https://datosabiertos.bogota.gov.co/dataset/servicio-web-geografico-ortoimagen-para-la-zona-urbana-de-la-ciudad-de-bogota-d-c-2025).

**Road alignments** (`terrain/road-alignments.json`): see above; one footway reroute follows the
PDOK aerial photograph, Beeldmateriaal Nederland, CC BY 4.0.

# Airport data

Runway endpoints and dimensions: OurAirports, public domain,
https://ourairports.com/data/ . Imported from the Qualla airport cache.

Boeing Field layout and the apron layouts of other airports: © OpenStreetMap contributors,
ODbL-1.0, https://www.openstreetmap.org/copyright . The derived airport layout database and
retained source extract are available under https://opendatacommons.org/licenses/odbl/1-0/ .
See airports/README.md for scope, provenance and rebuilding.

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

**Site grades** (`terrain/compiled/site-grades/**`) sample these elevation models where an entry's
`reference` names them in its source record:

- The Villa La Magia parterre stair contact grade uses the [Italy HRDM5m v1.3 national bare-earth elevation model](https://zenodo.org/records/24009736),
  by Mario Panza, Marina Muto, Mauro Rossi, Massimiliano Alvioli, Giulio Iovine and Ivan Marchesini under
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Approximate local grade controls follow the survey and the existing mapped uphill path.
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
- The Ringve Manor House grade uses Norway’s National Height Model at 1 m resolution,
  © Kartverket. The samples are resampled to a small site grid under [CC BY 4.0](https://www.kartverket.no/en/api-and-data/terms-of-use).
- The Andenes Lighthouse site grade uses Norway’s National Height Model at 1 m resolution,
  © Kartverket, [CC BY 4.0](https://www.kartverket.no/en/api-and-data/terms-of-use). The samples were
  resampled and registered to the local terrain datum, then blended at the lighthouse hilltop.
- National Museum of Finland original-building site grade uses the City of Helsinki City Survey Services 2021 elevation model (N2000), adjusted to the rendered terrain against local road controls, and the 2012 city orthophoto for pavement context. These municipal open releases are used under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See the [City of Helsinki open geographic data terms](https://www.hel.fi/en/decision-making/information-on-helsinki/maps-and-geospatial-data/make-better-use-of-geospatial-data/open-geographic-data).
- The Ōkuma Auditorium forecourt uses the [Tokyo Metropolitan Government Digital Twin bare-earth elevation release](https://shintosei.metro.tokyo.lg.jp/post_cp5_20241031/), as tiled by [Geological Survey of Japan/AIST and Q Map](https://tiles.gsj.jp/tiles/elev2/index.html#tokyo), under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The samples were resampled and tied to the native auditorium stair foot.
- Theatre Royal Hobart site grade uses the [Tasmania 2 metre Digital Elevation Model](https://www.thelist.tas.gov.au/app/content/data/geo-meta-data-record?detailRecordUID=71619d6d-bb60-490c-a461-504e2b37e2f3), The LIST © State of Tasmania, under [CC BY 3.0 Australia](https://creativecommons.org/licenses/by/3.0/au/). The original samples, accessed through [Source Cooperative](https://source.coop/alexgleith/tasmania-dem-2m), were resampled and locally tied to the rendered theatre approach.
- Colombo Independence Memorial Hall’s local stone apron uses the ODbL 1.0 podium outline from [OpenStreetMap contributors](https://www.openstreetmap.org/way/1078848223) and relative ground information from the credited Terrarium tiles below. The apron’s stone finish and ground contact are documented by [Nigel Swales, 2014, CC BY-SA 2.0](https://commons.wikimedia.org/wiki/File:Independence_sq_CMB_2014.jpeg) and [FaysaLBinDaruL, 2018, CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Lions_statue_at_Independence_Memorial_Hall,_Colombo.jpg).
- The Nusretiye Clock Tower apron in Galataport follows the ODbL 1.0 tower outline from [OpenStreetMap contributors](https://www.openstreetmap.org/way/1154598414) and the host-relative terrain credited below. The local paving and plinth contact use photographs by [Kadı Kadı, 2023, CC BY 2.0](https://commons.wikimedia.org/wiki/File:Tophane_Saat_Kulesi,_Galataport.jpg) and [Dosseman, 2024, CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Nusretiye_Mosque_exterior_and_clock_tower_from_Istanbul_Modern_museum_in_2024_5628.jpg).
- The small entrance landing at the Church of Saint Euphemianos, Lysi, follows Pavloscy’s [June 2010 CC0 photograph](https://commons.wikimedia.org/wiki/File:Lysi_Chapel.JPG). [OpenStreetMap contributors](https://www.openstreetmap.org/way/190662188) provide the ODbL 1.0 church footprint.
- The Markar Clock Tower footing uses the [OpenStreetMap tower location](https://www.openstreetmap.org/node/4377503094) under ODbL 1.0, the Mapzen terrain attribution below, and the [OpenGeoHub 30 m elevation cross-check](https://doi.org/10.5281/zenodo.15645631) under CC BY 4.0.
- The Panorama 1453 museum approach uses [Yasze’s CC0 entrance photograph](https://commons.wikimedia.org/wiki/File:Panorama1453TarihM%C3%BCzesi2024.jpg) and [Premeditated’s CC BY-SA 4.0 park photograph](https://commons.wikimedia.org/wiki/File:Panorama_1453_History_Museum_(2024).jpg). [OpenStreetMap contributors](https://www.openstreetmap.org/way/1315579195) provide the ODbL 1.0 approach.
- The Round Church at Preslav clears generated vegetation only inside the photographed paved ruin. [Izvora�s June 2010 public-domain photograph](https://commons.wikimedia.org/wiki/File:Preslav_fortress_20.jpg) and [the ODbL outline from OpenStreetMap contributors](https://www.openstreetmap.org/way/486119025) support the correction.
- Carthage Amphitheatre’s dry arena cover and mapped ruin cutouts use [Afek91’s April 2017 CC0 photograph](https://commons.wikimedia.org/wiki/File:Amphitheatre_of_Carthage_2.jpg) and the OpenStreetMap contributors’ ODbL 1.0 [west ruin](https://www.openstreetmap.org/way/153679399/2) and [east ruin](https://www.openstreetmap.org/way/153679412/2) outlines.
- Mapzen Terrain Tiles, with the source credits its producer requires
  (https://github.com/tilezen/joerd/blob/master/docs/attribution.md; reproduced in full in the
  `molen.worldgen.default` notice).
- The Sacred Heart Church site grade in Tombstone uses the [USGS Walnut Gulch 1 m bare-earth DEM](https://www.sciencebase.gov/catalog/item/5eaa501382cefae35a221375), released in the U.S. public domain.
- The Fray Bentos mill east hall grade is derived from Infraestructura de Datos Espaciales de Uruguay,
  [Ortoimágenes y modelos digitales de terreno y superficie de cobertura urbana](https://catalogodatos.gub.uy/dataset/ide-ortofotos-urbano),
  tile P19C5O7, 2017–2018. The 1 m bare-earth samples were resampled in the mill’s local coordinates
  and blended into the terrain under the [Licencia de Datos Abiertos – Uruguay](https://www.gub.uy/agencia-reguladora-compras-estatales/datos-y-estadisticas/datos/licencia-datos-abiertos).
  The same survey also supplies the bounded east utility block, east utility north entrance and east yard hall ground grids.
- The Split Rock Lighthouse site grade uses the public-domain [Minnesota Geospatial Information Office 0.5 m bare-earth DEM](https://mnatlas.org/metadata/dem_lidar_2025.html). The [USGS 2021 Lake Superior lidar](https://www.fisheries.noaa.gov/inport/item/69509) controls the active tower location and cleaning-room roof datum.
- The Cromer Lighthouse site grade uses the Environment Agency’s [2022 Composite 1 m bare-earth
  model, tile TG24sw](https://environment.data.gov.uk/tiles/collections/survey/lidar_composite_dtm/2022/1/TG2040).
  © Environment Agency copyright and/or database right 2022, licensed under the
  [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).
  Heights were resampled in the lighthouse frame and blended into the existing terrain.
- The Cape Charles Lighthouse site grade and tower phase use the public [2021 NOAA National Geodetic Survey Fisherman Island to Chincoteague lidar](https://www.fisheries.noaa.gov/inport/item/71095). The public [2015 USGS Eastern Shore DEM](https://www.fisheries.noaa.gov/inport/item/51444) corroborates the localized elevations.
- The Happisburgh Lighthouse site grade uses the Environment Agency’s time-stamped bare-earth
  models in tile TG33se from [April 1999](https://environment.data.gov.uk/tiles/collections/survey/lidar_tiles_dtm/1999/2/TG3530)
  and [January 2009](https://environment.data.gov.uk/tiles/collections/survey/lidar_tiles_dtm/2009/1/TG3530).
  © Environment Agency copyright and/or database right, licensed under the
  [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).
  The resampled elevations bracket the 2007 model and are blended into the surrounding terrain.
- The Fort Douglas Museum site grade uses the public-domain [USGS 3DEP Salt Lake County 1 m
  bare-earth DEM](https://www.sciencebase.gov/catalog/item/69670a15d4be02602c25693f). The
  [Utah Geospatial Resource Center 2023 first-return surface model](https://gis.utah.gov/products/sgid/elevation/lidar/#2023-salt-lake-county-utah),
  available under [CC BY 4.0](https://gis.utah.gov/documentation/policy/license/), informs the roof forms. No survey raster or aerial photograph is bundled.
- The Kettle Falls Hotel site grade uses the [USGS Rainy Lake 1 m bare-earth DEM](https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/1m/Projects/MN_RainyLake_2020_B20/TIFF/USGS_1M_15_x52y538_MN_RainyLake_2020_B20.tif),
  tile USGS 1M 15 x52y538 from the [Rainy Lake lidar survey](https://www.fisheries.noaa.gov/inport/item/76881).
  The public-domain heights were resampled in the hotel frame and blended into the surrounding terrain.
- The Fox Tucson Theatre site grade uses the public-domain USGS 3DEP [Eastern Pima County
  2015 one-meter bare-earth DEM, tile x50y357](https://www.sciencebase.gov/catalog/item/5eaa4e2882cefae35a2207cd).
  The surveyed elevations are resampled in the theatre frame and blended into the surrounding terrain.
- The Stanford Clock Tower site grade uses the public-domain [2020 USGS Santa Clara County
  bare-earth elevation survey](https://www.sciencebase.gov/catalog/item/60cc28f1d34e86b938a546d2).
  The corresponding [NOAA and USGS lidar point data](https://www.fisheries.noaa.gov/inport/item/64802)
  supplied the tower and colonnade survey. The point cloud and aerial images remain outside the pack.
- The Altria Theater site grade uses the [2025 City of Richmond one-foot bare-earth lidar
  DEM](https://www.fisheries.noaa.gov/inport/item/80311), distributed by NOAA under
  [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Local samples were
  converted to meters NAVD88, resampled and blended into the surrounding terrain.
- The Duke Chapel site grade uses the unrestricted [2015 North Carolina Floodplain Mapping Program bare-earth DEM for Durham County](https://www.fisheries.noaa.gov/inport/item/49413/full-list),
  tile `D03_37_20081102_20160228.tif`, distributed by NOAA Digital Coast. The sampled heights retain the
  NAVD88 vertical datum and are blended into the surrounding campus terrain.
  - The Fort Christian waterfront site grade uses public-domain [USGS 3DEP data for
    St Thomas](https://www.sciencebase.gov/catalog/item/6a753f201ba49b79d0c3489c), checked against
    the independent [2018 USGS survey](https://www.fisheries.noaa.gov/inport/item/60106). The sample
    grid retains the Virgin Islands Vertical Datum of 2009 and blends into surrounding terrain.
- The El Paso Museum of Art forecourt grade uses the public-domain [USGS TX RioGrand-FTWhit 2014 lidar bare-earth DEM](https://www.sciencebase.gov/catalog/item/5eacedd182cefae35a24b2b9),
  tile `x35y352`. The one-meter measurements retain NAVD88 and blend into the surrounding plaza.
- The Royal Ontario Museum local ground grid uses
  [Natural Resources Canada HRDEM](https://open.canada.ca/data/dataset/957782bf-847c-4644-a757-e383c0057995) under the
  [Open Government Licence – Canada](https://open.canada.ca/en/open-government-licence-canada).
  The 2023 TRCA-GTA survey is in CGVD2013 and blends into the surrounding terrain.
- The Manitoba Museum local ground grid uses
  [Natural Resources Canada HRDEM](https://open.canada.ca/data/dataset/957782bf-847c-4644-a757-e383c0057995) under the
  [Open Government Licence – Canada](https://open.canada.ca/en/open-government-licence-canada).
  The 2020 Manitoba Red River survey is in CGVD2013 and blends into the surrounding terrain.
- The Omni Homestead roadway and entrance grade use the public-domain [USGS West Chesapeake Bay Watershed 1 m bare-earth survey](https://www.usgs.gov/3d-elevation-program/about-3dep-products-services), raster 41952, acquired in 2018. The regular field preserves the surveyed local relief at the existing host datum.
- The Preston Mill lade grade uses two Scottish Remote Sensing Portal surveys,
  [Phase 1](https://www.data.gov.uk/dataset/a4411d01-c95d-44d5-9db0-db8c2b94bc5a/lidar-for-scotland-phase-1-dtm) and
  [Phase 3](https://www.data.gov.uk/dataset/f5055655-3b61-4767-9796-ab80f53909fb/lidar-for-scotland-phase-3-dtm).
  Crown copyright Scottish Government, SEPA and Scottish Water (2012), and Scottish Government,
  SEPA and Fugro (2020). The blended survey relief is relative to the native east path.
  [Open Government Licence 3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).
- The Faro Cathedral plaza and footing patch uses [Direção-Geral do Território mainland Portuguese lidar](https://dados.gov.pt/pt/datasets/dados-lidar-de-portugal-continental/) under CC BY 4.0,
  distributed as [Mapterhorn elevation tiles](https://mapterhorn.com/attribution/). The relative surface is translated to the retained host datum and blended into neighboring streets.
- The La Plata Museum 1912 review grade uses the [OpenGeoHub filtered global 30 m terrain model](https://doi.org/10.5281/zenodo.15645631),
  CC BY 4.0. The relief is aligned to the host terrain model and applies during the dated reconstruction.
- The exposed orchestra and immediate retaining terraces of the Roman Theatre of Cartagena use the Spanish IGN PNOA [2 m MDT02](https://centrodedescargas.cnig.es/CentroDescargas/modelo-digital-terreno-mdt02-segunda-cobertura) and [5 m MDT05](https://www.idee.es/csw-codsi-idee/srv/api/records/spaignwcs_mdt), CC BY 4.0 scne.es.
- The Cartagena stone land-cover patch follows the excavated seats, orchestra and stage visible in the 2016 and 2019 [IGN PNOA historical archive](https://www.ign.es/web/ide-area-nodo-ide-ign), CC BY 4.0 scne.es, and the credited July 2017 CC0 photographs in the bundle.
- The Georgia Guidestones historic site grade follows public-domain [USGS 3DEP 1 m bare-earth terrain](https://www.usgs.gov/3d-elevation-program). The dated grid uses the 2019 GA Statewide survey and is aligned to the retained Earth placement datum.

**Level ground** (`terrain/level-ground.json`): street heights read from the Actueel
Hoogtebestand Nederland (AHN), Rijkswaterstaat and the Dutch water authorities, via PDOK, CC0 1.0
(https://service.pdok.nl/rws/ahn/wcs/v1_0).

**Land-cover patches and water features** (`terrain/compiled/landcover-patches.json`,
`terrain/compiled/water-features.json`): outlines from © OpenStreetMap contributors (ODbL 1.0), seven
patch outlines from the ČÚZK orthophoto of the Czech Republic, © ČÚZK, CC BY 4.0, and one paving
patch at Atrio in Bogotá traced from the Ortoimagen zona urbana de Bogotá D.C. 2025 (Secretaría
Distrital de Planeación, Subsecretaría de Información; produced by SIGLA S.A.S., contract 1047
of 2024; published by IDECA / UAECD), CC BY 4.0
(https://datosabiertos.bogota.gov.co/dataset/servicio-web-geografico-ortoimagen-para-la-zona-urbana-de-la-ciudad-de-bogota-d-c-2025).

- The Tate’s Cairn station grade adapts tiles 7SE22D and 7SE23C from the [2020 digital terrain model](https://portal.csdi.gov.hk/csdi-webpage/metadata/cedd_rcd_1629267205233_87895/html) by the Civil Engineering and Development Department, Government of the Hong Kong SAR. The [Lands Department building records](https://portal.csdi.gov.hk/server/rest/services/common/landsd_rcd_1637211194312_35158/FeatureServer) guide the approximate apron and terrace heights. Both datasets use the [CSDI terms](https://portal.csdi.gov.hk/csdi-webpage/doc/TNC).
- The Red House yard and pond level in Tuen Mun use the [2020 digital terrain model](https://portal.csdi.gov.hk/csdi-webpage/metadata/cedd_rcd_1629267205233_87895/html) from the Civil Engineering and Development Department, Government of the Hong Kong SAR, [CSDI terms](https://portal.csdi.gov.hk/csdi-webpage/doc/TNC). Tile 5SE15C was sampled, averaged and blended with the surrounding terrain. The pond follows [OpenStreetMap way 1441714118](https://www.openstreetmap.org/way/1441714118), © OpenStreetMap contributors, ODbL 1.0.
- The Tainan terrain around the literature museum and Hayashi Department Store and the Taipei grade between Futai Street Mansion and Shin Kong Life Tower use the [2026 Taiwan Ministry of the Interior 20 m digital terrain model](https://data.gov.tw/dataset/178729), under the [Open Government Data License, version 1.0](https://data.gov.tw/license). The grid is resampled with approximate entrance grades and tapered into the regional terrain.
- The National Museum of Taiwan Literature forecourt follows the central flagstone approach in [Adece033090’s July 2025 photograph](https://commons.wikimedia.org/wiki/File:20250719國立臺灣文學館.jpg), under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Its connection uses [OpenStreetMap way 1505116016 v2](https://www.openstreetmap.org/way/1505116016/history/2), credited to OpenStreetMap contributors under ODbL 1.0.
- The stone apron at Boljoon Church follows the [August 2018 photograph by Carlo Joseph Moskito](https://commons.wikimedia.org/wiki/File:Boljoon_Church_facade_2.jpg) under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The connection follows [OpenStreetMap pedestrian plaza way 543054876](https://www.openstreetmap.org/way/543054876/history/6), under ODbL 1.0.
- The Fenari İsa Mosque south entrance court follows [Olos88’s September 2020 boulevard view](https://commons.wikimedia.org/wiki/File:Fenari_%C4%B0sa_Camii,_2020.jpg) under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) and [Afurkanakin’s April 2022 forecourt view](https://commons.wikimedia.org/wiki/File:Molla_Fenari_%C4%B0sa_Camii.jpg) and [Dosseman’s April 2023 entrance view](https://commons.wikimedia.org/wiki/File:Istanbul_Fenari_Isa_Mosque_exterior_south_side_4478.jpg) under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). It uses [OpenStreetMap mosque way 329095050 v22](https://www.openstreetmap.org/way/329095050/history/22) and [Vatan Boulevard way 1102727629 v8](https://www.openstreetmap.org/way/1102727629/history/8) under ODbL 1.0.
- The Red Monastery church’s immediate north and west stone walk and ochre earth court follow [Eng-Bavly’s May 2024 exterior photograph](https://commons.wikimedia.org/wiki/File:%D8%A7%D9%84%D8%AF%D9%8A%D8%B1_%D8%A7%D9%84%D8%A3%D8%AD%D9%85%D8%B1.jpg) under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The local court uses the alignment of [OpenStreetMap church way 515100191 v1](https://www.openstreetmap.org/way/515100191/history/1), credited to OpenStreetMap contributors under ODbL 1.0.
- The Williams–Brice Stadium immediate aprons follow the public-domain [2005 USDA NAIP orthophoto](https://imagery.geoplatform.gov/iipp/rest/services/NAIP/NAIP2005_CONUS/ImageServer) served by USFS and DOI GeoPlatform. Berniestew’s [public-domain October 2006 field photograph](https://commons.wikimedia.org/wiki/File:Williams-Brice_Stadium.jpg) establishes the clear pitch and sideline apron.
- The short lawn near the former Georgia Guidestones uses public-domain [USDA NAIP imagery](https://www.usgs.gov/centers/eros/science/usgs-eros-archive-aerial-photography-national-agriculture-imagery-program-naip) from October 7, 2023, from the USDA Farm Production and Conservation Business Center, Geospatial Enterprise Operations.
- The Foundry United Methodist Church apron in Washington, D.C. clips the 2023 Sidewalks and Stairs polygons from the District of Columbia Office of the Chief Technology Officer, DC GIS, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Original dataset](https://catalog.data.gov/dataset/sidewalks-2023).
- The Biloxi Lighthouse apron and walkway were traced from the 2021 U.S. Army Corps of Engineers and JALBTCX coastal orthophotography and the NOAA National Geodetic Survey 2023 Biloxi mosaic. NOAA dedicated its data under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). [USACE 2021 source](https://www.fisheries.noaa.gov/inport/item/74269) and [NOAA 2023 source](https://www.fisheries.noaa.gov/inport/item/72409).
- The Gothenburg Opera House foyer apron and upper quay follow the 2021 orthophoto from Göteborgs Stad, released under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). [Municipal dataset](https://opengeodata.goteborg.se/files/ortofoto/2021/ortofoto_2021_sv.pdf).
- The Lick Observatory west visitor apron follows USDA Farm Service Agency NAIP imagery acquired on May 30, 2024, in the [U.S. public domain](https://www.usgs.gov/national-map-supporting-themes).
- The Eiffel Tower Park apron in Paris, Tennessee follows USDA NAIP acquired on July 3, 2025, corroborated by the October 21, 2023 acquisition, both in the [U.S. public domain](https://www.usgs.gov/national-map-supporting-themes).
- The two Sacred Heart Church approach strips in Tombstone follow October 16, 2023, and July 26, 2025, [USDA NAIP imagery](https://www.usgs.gov/centers/eros/science/usgs-eros-archive-aerial-photography-national-agriculture-imagery-program-naip), released in the U.S. public domain. Imagery attribution is to USDA Farm Production and Conservation Business Center, Geospatial Enterprise Operations.
- The Split Rock Lighthouse exposed rock patch follows August 15, 2023, and September 27, 2025, [USDA NAIP imagery](https://www.usgs.gov/centers/eros/science/usgs-eros-archive-aerial-photography-national-agriculture-imagery-program-naip), released in the U.S. public domain. Imagery attribution is to USDA Farm Production and Conservation Business Center, Geospatial Enterprise Operations. [JMLAX101’s June 2012 photograph](https://commons.wikimedia.org/wiki/File:Spit_Rock_Lighthouse_2012.jpg) corroborates the exposed gray rock and is dedicated under CC0 1.0.
- The North Carolina Executive Mansion stair apron follows a [2025 CC0 exterior photograph by Willthacheerleader18](https://commons.wikimedia.org/wiki/File:Halloween_2025,_NC_Executive_Mansion.jpg).
- The Omni Homestead portico drive follows the 2021 [USDA NAIP orthophoto](https://www.fsa.usda.gov/programs-and-services/aerial-photography/imagery-programs/naip-imagery/) and [The Ninjaneer’s 2022 CC0 exterior photograph](https://commons.wikimedia.org/wiki/File:The_Homestead_Resort_in_Winter.jpg).

- The Alte Pinakothek north stair apron follows [Bavarian DOP20 RGB, 24 August 2024](https://geodaten.bayern.de/opengeodata/OpenDataDetail.html?active=SERVICE&pn=dop20rgb), Bayerische Vermessungsverwaltung, CC BY 4.0, and [OpenStreetMap way 119748211, version 11](https://www.openstreetmap.org/way/119748211/history/11), © OpenStreetMap contributors, ODbL 1.0. The paving is confined to the mapped stair join.

**Road alignments** (`terrain/road-alignments.json`): see above; one footway reroute follows the
PDOK aerial photograph, Beeldmateriaal Nederland, CC BY 4.0.

- The Fort Chambly entrance bridge follows [OpenStreetMap way 1567580551](https://www.openstreetmap.org/way/1567580551/history/1),
  © OpenStreetMap contributors (ODbL 1.0). The near-level approach follows the open
  [Jean-Philippe Boulet gate photograph](https://commons.wikimedia.org/wiki/File:Fort_Chambly_Entrance.JPG),
  [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), and the preview’s existing gate threshold.

# Airport data

Runway endpoints and dimensions: OurAirports, public domain,
https://ourairports.com/data/ . Imported from the Qualla airport cache.

Boeing Field layout and the apron layouts of other airports: © OpenStreetMap contributors,
ODbL-1.0, https://www.openstreetmap.org/copyright . The derived airport layout database and
retained source extract are available under https://opendatacommons.org/licenses/odbl/1-0/ .
See airports/README.md for scope, provenance and rebuilding.

- The National Theatre approach at Max-Joseph-Platz uses [Bavarian DGM1](https://geodaten.bayern.de/opengeodata/OpenDataDetail.html?pn=dgm1), Bayerische Vermessungsverwaltung, CC BY 4.0, and [OpenStreetMap way 445339808, version 6](https://www.openstreetmap.org/way/445339808/history/6), © OpenStreetMap contributors, ODbL 1.0. Relative grade controls cover the stair and its plaza connection.

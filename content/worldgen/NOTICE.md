# molen.worldgen.default notice

This pack's architectural styles, material graphs, scatter rules, props, interior catalog and model
geometry are Molen's own authored or procedurally generated work, licensed under the MIT License
with the rest of the Molen repository.

Its landmark and structure models are reconstructions of real places. Their positions, footprints,
heights, cutouts and ground grades are derived from the third-party geographic data listed below,
which keeps its own terms: the MIT License does not relicense it. OpenStreetMap-derived data is
offered under ODbL 1.0, and the four models adapted from CC BY-SA 4.0 data are offered under
CC BY-SA 4.0. Each model's source bundle in the Molen repository
(https://github.com/bendyline/molen, `content/worldgen/source/places/**`, not included in this
pack) records exactly which sources it used, in its `source.json`, `map-frame.json`,
`terrain-grid.json` or `relief-grid.json`; that repository is also where the ODbL derivative data
is offered.

## Share-alike (CC BY-SA 4.0)

These four models adapt data published under
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), and the adapted geometry and
values are offered under CC BY-SA 4.0, not MIT:

- **Acrocorinth** (`places/sw/sw8/acrocorinth`): wall courses adapted from archaeological wall
  data by James A. Herbst, Corinth Excavations, American School of Classical Studies at Athens.
  Changes: ellipsoidal projection conversion, local-frame rotation, rounded coordinates, selected
  and simplified courses, estimated heights and openings, medium-fi levels. No ASCSA endorsement.
- **Pierre Auger Observatory surface detector** (`places/63/63w/auger_surface_detector`) and the
  Auger site models that use the station map: station identifiers and positions from the Pierre
  Auger Observatory open data, `sdMap.csv` (https://opendata.auger.org/), © The Pierre Auger
  Collaboration.
- **Marquis of Sobremonte Provincial Historical Museum**
  (`places/6d/6d6/marquis_of_sobremonte_provincial_historical_museum`): building cutout from the
  heritage parcel outline of IDECOR / Mapas Córdoba and the Municipalidad de Córdoba
  (https://www.idecor.gob.ar/).
- **SESC Pompeia** (`places/6g/6gy/sesc_pompeia`): ground levels measured from the São Paulo
  municipal elevation models (MDT and MDS from the city's LiDAR survey) via GeoSampa, Prefeitura
  do Município de São Paulo, Secretaria Municipal de Urbanismo e Licenciamento (SMUL) / GEOINFO
  (https://geosampa.prefeitura.sp.gov.br; licence statement:
  https://prefeitura.sp.gov.br/web/licenciamento/w/licen%C3%A7a-para-uso-de-dados-do-geosampa).
  Changes: sampled levels, registered locally to the Rua Clélia road surface.

## Architectural styles by place

`regional.catalog.json` says which building styles stand in which cities, and in what proportion.
The styles and the choice of them are Molen's own estimates. Five sources went into the rest:

- **OpenStreetMap**: © OpenStreetMap contributors, ODbL 1.0
  (https://www.openstreetmap.org/copyright): the positions of most listed cities.
- **GeoNames** (https://www.geonames.org), CC BY 4.0: the populations that set how far a city's
  streets and its centre reach. Changes: turned into radii by a rule of Molen's.
- **Basisregistratie Adressen en Gebouwen (BAG)**, buildings by year of construction in the old
  centres of fourteen Dutch towns, Kadaster via PDOK, CC0 1.0
  (https://service.pdok.nl/lv/bag/wfs/v2_0). Read 24 December 2026.
- **Eurostat**, 2021 census, dwellings by period of construction (`cens_21dwop_r3`), © European
  Union, CC BY 4.0: the ages of buildings in 32 European entries. Changes: grouped into four periods.
- **United States Census Bureau**, American Community Survey 2018-2022, table B25034 (public
  domain): the ages of buildings in 19 entries of the United States.

## Map and building data

- **OpenStreetMap**: © OpenStreetMap contributors, ODbL 1.0
  (https://www.openstreetmap.org/copyright), mostly through the Protomaps basemap; identities,
  footprints, outlines and site frames of most models.
- **Overture Maps Foundation**, buildings theme: ODbL 1.0.
- **Google Open Buildings** v3: CC BY 4.0 or ODbL 1.0, at the user's choice.
- **Microsoft building footprints**: ODbL 1.0.
- **3DBAG** by tudelft3d and 3DGI: CC BY 4.0 (https://docs.3dbag.nl/en/copyright/). The Rembrandt
  Tower (`molen.worldgen.structure.rembrandt_tower`) and Montevideo
  (`molen.worldgen.structure.montevideo`) use its ground footprint and roof heights; the 2023 and
  2022 source responses and attribution are retained in `bag-source.json` in each source bundle.
  Molen converts the horizontal coordinates from RD New to WGS84, extracts roof elevations,
  regularizes architectural modules and creates an original procedural facade; these changes and
  the source quality flags are recorded in `map-frame.json`, `roof-envelope.json` and `spec.json`.
- **Queensland heritage register boundaries**: © State of Queensland, CC BY 4.0.
- **ACT Government** (Parliament House forecourt): © Australian Capital Territory, CC BY 4.0.
- **ČÚZK**, the Czech Office for Surveying, Mapping and Cadastre: ortho-imagery outlines, CC BY 4.0.
- **Bogotá 2025 urban orthophoto** (Ortoimagen zona urbana de Bogotá D.C. 2025): Secretaría
  Distrital de Planeación (SDP), Subsecretaría de Información; produced by SIGLA S.A.S. (contract
  1047 of 2024); published by IDECA / UAECD; CC BY 4.0. Outlines and bearings traced at BD Bacatá,
  Atrio and the Virgilio Barco and El Tintal libraries; no imagery is distributed.

## Elevation data

- **Mapzen Terrain Tiles** (AWS Open Data). Where a model's ground or relief samples these tiles,
  the sources behind them are credited as their producer requires
  (https://github.com/tilezen/joerd/blob/master/docs/attribution.md):
  - ArcticDEM terrain data DEM(s) were created from DigitalGlobe, Inc., imagery and funded under
    National Science Foundation awards 1043681, 1559691, and 1542736;
  - Australia terrain data © Commonwealth of Australia (Geoscience Australia) 2017;
  - Austria terrain data © offene Daten Österreichs – Digitales Geländemodell (DGM) Österreich;
  - Canada terrain data contains information licensed under the Open Government Licence – Canada;
  - Europe terrain data produced using Copernicus data and information funded by the European
    Union - EU-DEM layers;
  - Global ETOPO1 terrain data U.S. National Oceanic and Atmospheric Administration;
  - Mexico terrain data source: INEGI, Continental relief, 2016;
  - New Zealand terrain data Copyright 2011 Crown copyright (c) Land Information New Zealand and
    the New Zealand Government (All rights reserved);
  - Norway terrain data © Kartverket;
  - United Kingdom terrain data © Environment Agency copyright and/or database right 2015. All
    rights reserved;
  - United States 3DEP (formerly NED) and global GMTED2010 and SRTM terrain data courtesy of the
    U.S. Geological Survey.
- **Copernicus DEM GLO-30**: produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and ©
  Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA;
  all rights reserved.
- **DeltaDTM** v1.1.1, Maarten Pronk, Deltares / TU Delft: CC BY 4.0 (itself derived from
  Copernicus DEM, credited above).
- **Institut Cartogràfic i Geològic de Catalunya (ICGC)**: CC BY 4.0. The Pont del Diable model
  (`molen.worldgen.structure.pont_del_diable`) uses deck and roof elevations sampled from the
  [ICGC territorial elevation service](https://www.icgc.cat/ca/Geoinformacio-i-mapes/Geoinformacio-en-linia-Geoserveis/WMS-i-WCS-Elevacions/WMS-Elevacions-territorial)
  (2021–2023 terrain LiDAR, 2022 AMB surface LiDAR, 2024 surface photogrammetry). Molen rounded
  selected deck elevations, interpolated the occluded summit walkway and reconstructed the visible
  architecture; these changes and the retained measurements are in the model's
  `terrain-profile.json`. This is not an ICGC survey or endorsement of the reconstruction.
- **Germany**: © GeoBasis-DE / GeoSN (Saxony) and © GeoBasis-DE / LVermGeoRP (Rhineland-Palatinate),
  Datenlizenz Deutschland – Namensnennung 2.0 (dl-de/by-2-0, https://www.govdata.de/dl-de/by-2-0),
  data edited; © GDI-Th, Freistaat Thüringen, CC BY 4.0.
- **France**: IGN, RGE ALTI® and BD TOPO®, Licence Ouverte / Open Licence 2.0 (Etalab).
- **Spain**: derived from PNOA LiDAR, © Instituto Geográfico Nacional de España, CC BY 4.0.
- **Portugal**: Direção-Geral do Território (DGT), LiDAR mainland Portugal, CC BY 4.0.
- **United Kingdom**: Contains public sector information licensed under the Open Government Licence
  v3.0: © Environment Agency copyright and/or database right 2022, all rights reserved; Welsh
  Government LiDAR; Scottish Government, SEPA and Scottish Water LiDAR (© Crown copyright).
- **Finland**: National Land Survey of Finland and CSC–Paituli, elevation model 2 m, CC BY 4.0.
- **Latvia**: Latvian Geospatial Information Agency (LGIA), airborne laser scanning open data,
  CC BY 4.0.
- **Poland**: Główny Urząd Geodezji i Kartografii (GUGiK).
- **Netherlands**: AHN, Rijkswaterstaat, Kadaster and the Waterschappen, CC0.
- **Canada**: Natural Resources Canada, CDEM and HRDEM; contains information licensed under the
  Open Government Licence – Canada. Province of British Columbia, LidarBC: contains information
  licensed under the Open Government Licence – British Columbia.
- **Japan**: 出典：国土地理院 (Geospatial Information Authority of Japan), 地理院タイル and 数値標高モデル
  (DEM1A, DEM5A), 加工して作成 (edited by Molen); GSI content terms of use.
- **Taiwan**: 內政部地政司 2024 2024年版全臺灣20公尺網格數值地形模型DTM資料 (Ministry of the Interior,
  Department of Land Administration; DTM produced by the National Land Surveying and Mapping
  Center; https://data.gov.tw/dataset/169807). 此開放資料依政府資料開放授權條款 (Open Government Data
  License) 進行公眾釋出，使用者於遵守本條款各項規定之前提下，得利用之。 The Open Data is made available to
  the public under the Open Government Data License; users may use it when complying with the
  conditions and obligations of its terms: https://data.gov.tw/license. Some models read these
  heights from Terrarium tiles re-encoded by Migu (https://github.com/ianlkl11234s/mini-taiwan-terrain),
  which adds no terms of its own; Molen resampled them into terrain patches.
- **Hong Kong**: Lands Department, The Government of the Hong Kong Special Administrative Region,
  5 m digital terrain model, DATA.GOV.HK terms of use.
- **Colombia**: Modelo Digital de Terreno de la ciudad de Bogotá, año 2025: IDECA / Unidad
  Administrativa Especial de Catastro Distrital (UAECD) and Secretaría Distrital de Planeación
  (SDP), Bogotá D.C.; cartography by SIGLA S.A.S. under contracts SDP 1047/2024 and UAECD
  369-2025; CC BY 4.0
  (https://datosabiertos.bogota.gov.co/dataset/modelo-digital-de-terreno-de-la-ciudad-de-bogota-ano-2025).
  Sampled and resampled into terrain patches. A few building and terrace heights at BD Bacatá and
  the Virgilio Barco library were read as facts from the city's urban surface model (Empresa de
  Acueducto de Bogotá, CC BY-NC-SA 4.0); none of that model's data is copied or distributed.
- **Brazil**: Rio de Janeiro: Modelo Digital de Terreno (LiDAR 2019, 1:10,000), Instituto
  Pereira Passos (IPP), Prefeitura da Cidade do Rio de Janeiro, CC BY 4.0
  (https://pgeo3.rio.rj.gov.br/arcgis/rest/services/Cartografia/Modelo_Digital_de_Terreno__Lidar_2019__escala_1_10_000_/MapServer),
  sampled and resampled into terrain patches. São Paulo: see Share-alike above.
- **Australia**: Geoscience Australia, © Commonwealth of Australia, CC BY 4.0; Queensland
  Government, QldDEM, © State of Queensland, CC BY 4.0.
- **New Zealand**: Toitū Te Whenua Land Information New Zealand, national 1 m DEM and DSM, CC BY 4.0.
- **Public domain**: NASADEM (NASA), USGS 3DEP, NOAA, U.S. Government NAIP imagery and Natural
  Earth.

**Murchison Widefield Array**: the tile and receiver positions behind the MWA models are survey
facts from the MWA project (Curtin University), read from its documentation, which states no
licence; no MWA file is redistributed. The same 128 Phase I tile positions are published openly,
as the tile tables of the metafits files in https://github.com/MWATelescope/mwa_pb (MIT License)
and https://github.com/MWATelescope/mwalib (MPL-2.0), and in pyuvdata's `mwa_ant_pos.csv`
(BSD-2-Clause); Molen's positions agree with them to within 0.2 m. The MWA is located at
Inyarrimanha Ilgari Bundara, the CSIRO Murchison Radio-astronomy Observatory. We acknowledge the
Wajarri Yamaji People as the Traditional Owners and Native Title Holders of the observatory site.

Elevation samples are interpreted into relative terrain patches, grades and footings; they are
not surveyed replacements and no producer has reviewed them.

## Storefronts and trademarks

The storefront models are generic: their IDs, titles and wordmarks are descriptors such as
`mart_store` and `taco_place`, and every business emblem is formed from the descriptor's
initials, not from any company's logo. Some color palettes are inspired by real businesses and
remain as visual variants. Real company names appear only in the separate `molen.earth` business
catalog, which uses them to recognize mapped places and route them to these generic models.

Landmark and structure models carry the names of the real buildings, monuments, venues and sites
they depict, some of which are trademarks (for example sponsors' naming-rights venue names, hotel
and resort brands, and buildings whose names or images are registered marks). The name says which
place a model depicts; no owner has licensed, endorsed or reviewed the models.

All product names, company names, building and venue names, logos, color schemes and other trade
dress referred to in this pack are the property of their respective owners. Molen and Bendyline
LLC are not affiliated with, endorsed by, sponsored by or approved by any of them, and no such
relationship is implied. The MIT License grants rights in this pack's software and data only; it
grants no right in any third party's trademark, service mark, trade name or trade dress. A
redistributor's use of these marks is that redistributor's own.

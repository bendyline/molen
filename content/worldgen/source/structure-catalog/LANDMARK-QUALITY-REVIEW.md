# Landmark quality review

Snapshot of the review of the landmark models that this branch adds. Every row below comes from the review notes kept
while the models were rebuilt; the full list, one entry per model, is in
[landmark-quality-review.json](landmark-quality-review.json).

## Results

| Kind | Models | Rebuilt | Kept | Skipped | Landscape slab | Not on the map | Left alone | Grade 5 | Grade 4 | Grade 3 | Grade 2 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| museum or library | 1119 | 1036 | 40 | 41 | 0 | 2 | 0 | 94 | 612 | 320 | 10 |
| religious building | 1083 | 1028 | 37 | 17 | 0 | 1 | 0 | 103 | 694 | 224 | 7 |
| castle or fort | 748 | 697 | 13 | 37 | 0 | 1 | 0 | 54 | 438 | 192 | 13 |
| mountain | 363 | 41 | 3 | 2 | 311 | 6 | 0 | 1 | 28 | 11 | 1 |
| building | 277 | 257 | 11 | 7 | 0 | 1 | 1 | 27 | 162 | 61 | 7 |
| residence | 269 | 255 | 8 | 5 | 0 | 1 | 0 | 26 | 170 | 57 | 2 |
| industrial site | 245 | 212 | 10 | 21 | 0 | 2 | 0 | 12 | 125 | 73 | 2 |
| monument | 237 | 207 | 12 | 18 | 0 | 0 | 0 | 9 | 137 | 58 | 3 |
| venue | 206 | 197 | 2 | 6 | 0 | 1 | 0 | 12 | 143 | 41 | 1 |
| lighthouse | 165 | 157 | 6 | 2 | 0 | 0 | 0 | 20 | 114 | 21 | 2 |
| bridge | 159 | 150 | 4 | 3 | 0 | 0 | 2 | 32 | 77 | 38 | 3 |
| cave | 158 | 38 | 4 | 1 | 9 | 106 | 0 | 0 | 26 | 12 | 0 |
| civic building | 150 | 139 | 8 | 3 | 0 | 0 | 0 | 19 | 88 | 31 | 1 |
| cliff or canyon | 87 | 8 | 0 | 0 | 76 | 3 | 0 | 1 | 3 | 3 | 1 |
| transport | 84 | 74 | 3 | 6 | 0 | 0 | 1 | 2 | 48 | 23 | 1 |
| tower | 81 | 78 | 2 | 1 | 0 | 0 | 0 | 9 | 64 | 4 | 1 |
| waterfall | 79 | 69 | 0 | 0 | 10 | 0 | 0 | 0 | 59 | 10 | 0 |
| headland | 74 | 9 | 1 | 0 | 61 | 2 | 1 | 2 | 4 | 3 | 0 |
| dam | 74 | 67 | 1 | 3 | 2 | 1 | 0 | 1 | 28 | 28 | 10 |
| crater or volcano | 62 | 0 | 0 | 0 | 54 | 8 | 0 | 0 | 0 | 0 | 0 |
| rock formation | 25 | 16 | 0 | 0 | 9 | 0 | 0 | 0 | 15 | 1 | 0 |
| hot spring | 13 | 6 | 0 | 2 | 5 | 0 | 0 | 0 | 1 | 5 | 0 |
| **All** | 5758 | 4741 | 165 | 175 | 537 | 135 | 5 | 424 | 3036 | 1216 | 65 |

"Landscape slab" are models of terrain; all but 11 have since been taken off the map (see the findings). "Not on the map" are
records without a place, most of them caves, which were not reworked. "Left alone" are five models that
another session was working on.

Grades judge likeness against free photographs and the mapped plan: 5 unmistakable, 4 good, 3 fair, 2 weak. They are the
reviewer's own and not a second opinion.

## How the models were rebuilt

Most of the new models were built from a small set of generic shapes. They matched the name and rough size of a place but
not its look, and spent many of their triangles on repeated or hidden pieces. Each rebuilt model now has its own design: the
mapped outline from OpenStreetMap, volumes and roofs read from free photographs, and openings, trim and details added level
by level. Some places have no free photograph of their outside; those follow the mapped outline and
written descriptions, and their notes say so. The design language is described in [DESIGN-KIT.md](../DESIGN-KIT.md); the code is
`packages/worldgen/scripts/landmark-design-kit.mjs`. Every rebuilt model was looked at beside its photographs before it
was installed.

Triangles at each level, as the median of 240 rebuilt models taken evenly from the list:

| Level | Budget | Before | After |
| --- | ---: | ---: | ---: |
| skyline | 1,000 | 694 | 771 |
| district | 4,000 | 3,840 | 2,648 |
| street | 16,000 | 12,153 | 7,070 |
| closeup | 64,000 | 37,700 | 13,759 |

The rebuilt models look richer with fewer triangles, so there is room for more at the two near levels. It was left empty on
purpose: detail was added only where a photograph or the type of building supports it.

Sources are limited to public domain, CC0, CC BY and CC BY-SA photographs, OpenStreetMap, and open government data. No
commercial map, satellite or street-level imagery was used, not even as a check.

## Faults found in many models at once

| Fault | Where | State |
| --- | --- | --- |
| Models stood on the wrong building or an empty spot | see "Moved by 100 m or more" | corrected |
| Position, turn or size guessed where OpenStreetMap has no outline | about 200 places in countries with open aerial photographs | compared with those photographs and corrected |
| Upper storeys hovered above the lower ones | 570 designs | corrected in the kit |
| Loose pieces hung in the air | 109 models | corrected |
| Wall cornices, beams and name boards broke through the slope of the roof as colored lines | 1,282 designs with a cornice, about 30 temples with a beam | corrected in the kit |
| Chimneys sank into the roof until only the pots showed | found by the same scan | corrected in the kit |
| Models floated above or sank into sloping ground | bridges, dams, Dutch town buildings and others | true levels and terrain pads set |
| Generic map buildings showed through or beside a model | most city models; a second measurement found 440 placements whose cutout covered too little | outlines cut from the map buildings |
| Doors and windows faced into the building, sat past the end of a wall or were buried in a neighboring part | 139 models | corrected |
| Records named a wrong or outdated map object | about 98 places | corrected |
| A reference photograph showed another place of the same name | 12 records | removed; the models that had copied them were rebuilt |
| A place stood kilometers from its real site | Bull Rock Lighthouse 34 km, Tanoboase grove 90 km, Cimpe Castle 29 km, That Sikhottabong 12 km | moved |
| Ridge and hip tiles kept the general roof color on a roof of another color (red lines on a white roof) | 311 models checked, 191 changed | corrected in the kit |
| The app drew its own footway, carriageway or track beside or over the bridge model | 36 of the 142 bridges with a road record | mapped ways added to the record, outlines widened, a deck record for each arm or track |
| A bridge deck ended below the top of its bank, so the road ran into the hill or stopped at a pit | 65 of the 142 bridges with a road record | 61 bridges lifted to their banks with stretched piers, clearance cuts redrawn along the mapped road; the true deck levels were not measured |
| Main spans, towers and piers stood in the middle of the deck although the real ones are off center; some mapped towers were drawn twice | 28 of the 142 bridges with a road record, by up to 103 m (Silver Jubilee Bridge) | moved to their mapped or measured places from open aerial photographs and height surveys |
| Calandbrug lay almost on the water and its embankments were missing | Rotterdam | deck set to 13 m and both embankments shaped from the open Dutch height survey |
| Dams stood too high or too low, or their crest lines, gates and powerhouses were off | 39 dams compared with open height surveys and aerials: up to 15 m in height (Hatanagi I), up to 40 m beside the real line (Folsom's west bank), gates up to 90 m away (American Falls); Edersee stood 9 m too far up the lake and its gatehouses up to 35 m from their places | corrected from the surveys of the USGS, of Japan's GSI and of the State of Hesse; the real valley around each dam replaces the blurred published ground. 13 dams have no open survey and stay estimated |
| The water below a dam stood at the level of the lake above it, because the map holds both in one feature | Yellowtail Dam (a wall of water 136 m high), Hatanagi I (84 m), Rappbode (78 m), Edersee (42 m), Nimbus (13 m), Boegoeberg | each side given its own level in `content/earth/hydrology/water-features.json` |
| A reservoir was missing or too low, because the published heights were measured before it was filled or are blurred there | Ituango, Castanhão, Santo Antônio, Teles Pires, Se San 4, Yamba, Ikawa, Naruko, Olivenhain | the level set in the same file from operators' figures, map data or height surveys |
| The published ground lacks the chasm or cliff a bridge stands over | Long Ravine Trestle, Carrick-a-Rede | ground shaped from the mapped coastline and credited photographs |
| Trees grew through models | many, among them whole dam faces (Trinity Dam) | tree cutouts set; the full plan of all 62 kit-made dams keeps trees off |
| Large buildings lost all their windows at the far levels and turned too light from far away | 783 models at skyline distance, 13 of them at district distance too | such walls now take the average color of wall and glass |
| Distance errors in `spec.json` were copied, not measured | all new models | measured again |

## Faults that need work outside the models

These were found on the way and not changed, because they belong to the engine, the terrain data or shared tools.

1. **Terrain in the far north has a wrong zero level.** Of 612 places north of 57° N, 159 stand on published ground that
   is 9 to 70 m too high: Iceland about 65 m, Finland, St Petersburg and Karelia 11 to 24 m, Narvik about 34 m. The error
   equals the local difference between satellite heights and sea level, so the elevation source was used there without
   that correction. Water stays at its true level, so shores become cliffs. At Narvik the raised area ends in a 34 m step
   along latitude 68.4316, through the middle of the town. Small islets there, and some south of 57° N
   (beside Carrick-a-Rede), rise as tall spikes. South of 57° N the published heights agree with the open
   Copernicus model. The correction belongs in the terrain build.
2. **Some tidal waters are filled with a sloping plane** instead of sea level: the Mawddach estuary at Barmouth reads 25 to
   55 m, the Foyle at Derry 18 to 20 m, the bay of Lochranza 70 to 100 m. Where the map calls
   such water sea, the app already brings the ground down to sea level (Kyle of Tongue, Skye); estuaries mapped as river or
   plain water keep the false plane.
3. **A river has one water level per tile.** On a steep river the water cuts into one bank and hangs over the other, and a
   white wall of water marks the edge of the tile. For 142 waterfalls and dams, entries in
   `content/earth/source/water-features/` hide this; a sloping river surface in the engine would solve it for every
   river. In the same way, separate waters that share one map feature get one level: a lake and the river below its dam,
   or a chain of moats. A scan found 274 such features near the new models, most of them with their parts far from the model.
   Splitting them by level belongs in `packages/terrain/src/water-stages.ts`.
4. **Landscape slabs: removed (owner's decision, 1 January 2027).** The new mountains, canyons, headlands and volcanoes were
   flat-sided pieces of terrain laid over the real terrain. Of 530 terrain patches, 449 were coarser than the app's own
   ground, and 482 differed from it by less than 5% of the relief. 526 of these models are now symbolic records
   without a place, and their 1,508 terrain grades are gone. Four small craters keep a grade, because the published ground is too
   coarse for them (Wolfe Creek, Boxhole, Hickman, Aouelloul), and Zuma Rock has a new one, because both open height
   sources have a hole where it stands. Seven cave mouths and sinkholes stay: they are small pits set into the real ground.
   Objects that stood on a slab went with it and could come back on their own: the Himmelbjerget tower, the Cape Henry and
   Cape Palos lighthouses, the Victoria Falls Big Tree, the Mount Parish building, the Petroleum Museum at Miri, the
   Cape May-Lewes ferry and the Palatine Hill ruins.
   41 older landscape models that were on the map before this branch went the same day, among them Table Mountain, Diamond
   Head, Meteor Crater, Monument Valley, Devils Tower and Jebel Barkal. Where the published ground alone loses a famous
   shape, the shape is now in the ground: public-domain USGS heights draw Devils Tower, the Monument Valley buttes and the
   Garden of the Gods; mapped outlines and published heights draw Stac Lee, Skellig Michael, Tre Cime di Lavaredo, Petit
   Piton, Seongsan Ilchulbong and Surtsey. Mount Fuji, the White Cliffs of Dover, Deadvlei and Mokuʻāweoweo got the color
   of their rock. Three waterfalls keep their models, because nothing else in the app draws falling water: Niagara Falls,
   Angel Falls and Victoria Falls. Two places lost buildings with their slab and could come back as buildings only: the
   Red Clouds Golden Summit on Fanjingshan with its two halls, and the monastery cells of Skellig Michael.
   Color patches (`content/earth/source/landcover-patches/`) now lie over smaller mapped cover and over cover read
   from imagery, cross tile edges without a seam, and can name their rock as `broken` or `smooth`. Before, most of
   Uluṟu stayed the color of the plain.
5. **The published ground contains buildings in dense city centers.** In Hong Kong, Santiago, Johannesburg, Guayaquil and
   Mecca it rises and falls by 10 to 40 m within a block, so streets and buildings there stand on bumps. Narrow rock towers
   are the opposite case: Zuma Rock (now shaped by a grade), Wolf Rock and the summit of the Tiger Cave Temple are cut off by 60 to 250 m. On some
   shores the ground carries a false ridge or a blurred copy of a sea rock; terrain pads correct it at Percé Rock and the
   Carsaig Arches.
6. **`check-outward-faces.mjs --ids=` fails on Windows** with `ERR_UNSUPPORTED_ESM_URL_SCHEME`, because it imports a drive
   path without turning it into a file URL.
7. **Deriving the coarse levels fails for models made only of small loose pieces** ("Reduction removed the whole model"),
   even when their levels are drawn by hand.
8. **Steep streams that the map draws as plain water are leveled like ponds.** The burn at Edradour Distillery cut a trench
   through the hillside. A data entry hides it there; the rule is in `packages/terrain/src/water-stages.ts`. A scan found
   138 more places with plain water within 220 m of a model; most are real ponds or moats.
9. **Terrain grades that ask for a finer mesh than the app can draw are skipped without a word.** `surfaceSpacing` below about
   9 m has no effect in `packages/earth/src/client/site-grades.ts`; many small pads ask for 5 m. They still level the
   ground, on the ordinary mesh of about 18 m.
10. **Terrain grades in one 28 MB file: split (1 January 2027).** Each grade is now its own file in `content/earth/source/site-grades/`,
   filed by map cell like the placements, and the app reads the cells near the camera instead of the whole file at the start.
11. **`readPackSource` in `packages/pack/src/node.ts` opens every file of a pack at once.** With 12,543 model records that is
   more than Windows allows (`EMFILE`). A test that did the same now reads in groups; the function itself is unchanged.

## How the placements were checked

All placements were measured against the mapped outlines, the buildings in the app's own map tiles and the published
terrain. About 385 of the rebuilt models were also looked at in the app, among them all 62 dams of the kit. The others were
seen on rendered sheets beside their photographs, not in their surroundings.

Because outlines, heights and positions changed, `build-review-queue.mjs` now lists 4,893 placements whose recorded review
refers to an older placement. Before this review it was empty. None was marked as passed again.

## Decisions for the owner

- **The review queue:** look at the 4,893 placements in the app in batches, or accept the measured check for those whose model
  stayed on its building.
- **Niagara Falls and Angel Falls:** both keep an old, coarse model. Niagara is a blue-green block, and without it the map
  draws the upper river at the level of the gorge. Angel Falls shows gaps between the model and the cliff. Both need a new
  model of the falling water, like the one of Victoria Falls.
- **Tryfan and Glyder Fawr:** both still wear a faceted rock cap.
- **The terrain grade file:** the owner wants it split by map cell, after the current branch is merged.
- **The places under "Not rebuilt on purpose":** most have nothing left to see at the mapped spot, or show the same building
  as another landmark.
- **Places that no longer stand** but are placed as present-day `preview` models. They could become `historical`, which
  takes them off today's map: wan_chai_pier, old_fort_of_nassau, yen_chow_street_hawker_bazaar, city_of_paris_dry_goods_co,
  lake_edward_sanatorium, tinker_field, ray_winder_field, lumber_exchange, seton_palace,
  first_presbyterian_church_of_san_jose, takiyama_castle_tokyo, schiphol_airport_station, tumubao,
  museum_of_creation_and_earth_history, lookout_cay_at_lighthouse_point, bridge_to_nowhere, hales_bar_dam, boleskine_house.
  vondelkerk lost its roof in a fire on 1 January 2026, and the Børsen model shows the state before the fire of 2024.
- **The other way round:** seven `historical` records may show buildings that still stand, so the map hides them today. I did not
  check whether they do: art_project (a house in Amsterdam), museum_of_diplomatic_corps (a house in Vologda),
  new_brunswick_museum, museum_of_science_and_history, leila_s_hair_museum, burlingame_museum_of_pez_memorabilia and
  windorah_solar_farm.
- **Smaller doubts:**
  novaesium's plan lies under 179 modern houses; whitegate_refinery follows a process drawing; the piers of the Cikubang
  bridge are six on a photograph and four in the text; the main hall of kifune_shrine may stand elsewhere on its hill;
  yuquot_whalers_shrine is sacred to the Mowachaht/Muchalaht and may not belong on the map.
- **Two records for one building:** peak_tower and the_peak_terminus; viking_ring_fortress and aggersborg_ring_fortress;
  maritime_museum_of_barcelona and barcelona_royal_shipyard; library_of_trinity_college_dublin and
  the_old_library_trinity_college_dublin; duitse_huis and grand_hotel_karel_v; miguelete_tower and valencia_cathedral;
  kuthodaw_pagoda and tripitaka_tablets_at_kuthodaw_pagoda; martin_murphy_house and sunnyvale_heritage_park_museum;
  british_library_philatelic_collections and St Pancras.
- **Records whose text or position does not match:** c_h_moore_house stands in Clinton, Illinois, not Decatur;
  portinatx is the Punta des Moscarter lighthouse; north_of_england_lead_mining_museum is the Killhope museum;
  imperial_library_of_constantinople stands on the Stoudios basilica;
  guiana_space_centre has no position (it belongs near 5.2366, -52.7750); national_coach_museum stands on the old riding
  school, while its photographs show the building of 2015; skyrail_rainforest_cableway was moved to the Kuranda terminal,
  and Smithfield would be the other choice.

## Moved by 100 m or more

| Model | Meters |
| --- | ---: |
| tanoboase_sacred_grove_and_shrine | 89551 |
| bull_rock_lighthouse | 33748 |
| grand_staircase_escalante_national_monument | 31472 |
| cimpe_castle | 28621 |
| dinosaur_national_monument | 27856 |
| donington_le_heath_manor_house_museum | 19030 |
| kampung_laut_mosque | 14190 |
| lukang_ai_gate | 12764 |
| that_sikhottabong | 11856 |
| anaconda_smelter_stack | 9338 |
| robey_theatre | 8025 |
| skyrail_rainforest_cableway | 6754 |
| nakore_mosque | 5936 |
| fort_mcclellan | 5412 |
| philips_natuurkundig_laboratorium | 3987 |
| grip_stave_church | 3957 |
| muaro_jambi_temple_compounds | 3874 |
| ramones_museum | 3544 |
| nc_nean_distillery | 3158 |
| cobar_sound_chapel | 3121 |
| national_gallery_athens | 2819 |
| jefferson_barracks_military_post | 2772 |
| goodrich_castle | 2764 |
| museum_of_art_and_digital_entertainment | 2561 |
| chevron_richmond_refinery | 2342 |
| monastery_of_st_mary_magdalene | 1958 |
| arnhem_space_centre | 1817 |
| hubert_h_bancroft_ranch_house | 1618 |
| hagen_open_air_museum | 1591 |
| osowiec_fortress | 1589 |
| culebrita_lighthouse | 1565 |
| american_civil_war_museum | 1512 |
| karachi_nuclear_power_complex | 1502 |
| xuzhou_museum | 1459 |
| concordia_log_cabin_college_altenburg_missouri | 1456 |
| finnish_air_force_museum | 1421 |
| puhua_temple | 1346 |
| shifang_temple | 1346 |
| ntumbachushi_falls | 1288 |
| hohe_weg_lighthouse | 1277 |
| king_opera_house | 1276 |
| north_shore_beach_and_yacht_club | 1226 |
| yudonosan_shrine | 1224 |
| the_coffee_pot_roanoke_virginia | 1210 |
| nagoya_noh_theater | 1082 |
| newbattle_abbey | 1071 |
| dongba_culture_museum | 1046 |
| kakuda_space_center | 1025 |
| kilclief_castle | 1013 |
| fo_guang_shan_monastery | 931 |
| kerch_fortress | 917 |
| fort_bayard_washington_d_c | 881 |
| grianan_of_aileach | 875 |
| trapezitsa_fortress | 859 |
| prestongrange_museum | 831 |
| narnala | 829 |
| sumberawan | 821 |
| laura_ingalls_wilder_house | 804 |
| simeiz_observatory | 793 |
| edgar_thomson_steel_works | 774 |
| kiautschou_governor_s_hall | 765 |
| mount_khajeh | 750 |
| llovizna_falls | 739 |
| taganrog_museum_of_art | 735 |
| woodside_store | 726 |
| raesfeld_castle | 725 |
| epupa_falls | 706 |
| low_frequency_array | 693 |
| rein_abbey_norway | 686 |
| quiver_tree_forest | 679 |
| museum_of_greek_folk_art | 664 |
| rosyth_dockyard | 643 |
| taunton_castle | 640 |
| stephens_island_lighthouse | 628 |
| green_bank_observatory | 626 |
| tomb_of_the_eagles | 626 |
| cape_reinga | 625 |
| the_ethnographic_open_air_museum_of_latvia | 621 |
| sullenberger_aviation_museum | 613 |
| tomatin_distillery | 606 |
| estonian_open_air_museum | 595 |
| cape_byron | 594 |
| shwezigon_pagoda | 568 |
| old_cowtown_museum | 553 |
| great_plains_dinosaur_museum | 553 |
| fort_toulouse_and_fort_jackson | 553 |
| ezra_s_tomb | 549 |
| highland_folk_museum | 535 |
| matthew_t_scott_house | 523 |
| aoba_castle | 507 |
| the_storr | 505 |
| karlsborg_fortress | 500 |
| giant_ukrainian_radio_telescope | 498 |
| torna_fort | 494 |
| hongyanhe_nuclear_power_plant | 478 |
| kings_weston_roman_villa | 471 |
| wilton_fijenoord | 464 |
| lonin_museum_of_veps_ethnography | 455 |
| cardhu_distillery | 451 |
| chaukhandi_tombs | 451 |
| keningau_oath_stone | 448 |
| uleima_monastery | 446 |
| sent_imperial_palace | 445 |
| holyhead_maritime_museum | 432 |
| paul_w_bryant_museum | 421 |
| meghri_fortress | 418 |
| sinhagad | 417 |
| pk_porthcurno | 416 |
| mito_castle | 416 |
| sutters_mill | 410 |
| georgia_museum_of_agriculture_historic_village | 410 |
| fort_edward_johnson | 404 |
| purakaunui_falls | 403 |
| the_glenlivet_distillery | 399 |
| john_c_campbell_folk_school | 397 |
| herne_bay_museum_and_gallery | 385 |
| caddebostan_synagogue | 381 |
| barter_theatre | 379 |
| taichung_power_plant | 379 |
| castle_leod | 377 |
| campo_bahia | 376 |
| black_sea_shipyard | 373 |
| quang_trung_museum | 372 |
| douglas_southern_electric_tramway | 369 |
| tampaksiring_palace | 365 |
| brahan_castle | 364 |
| bellingrath_gardens_and_home | 353 |
| new_midleton_distillery | 351 |
| kistefos_museum_and_sculpture_park | 351 |
| china_aviation_museum | 351 |
| herzog_august_library | 346 |
| warkentin_house | 331 |
| mortlach_distillery | 329 |
| st_philip_s_castle | 329 |
| mykolayiv_shipyard | 329 |
| bodorgan_hall | 327 |
| kuwana_castle | 327 |
| monument_rocks_kansas | 323 |
| aughnanure_castle | 320 |
| mast_general_store | 316 |
| fantasy_of_flight | 310 |
| richmond_theatre_richmond_virginia | 310 |
| gairloch_museum | 310 |
| church_of_st_mary_draperis_istanbul | 306 |
| saikazaki | 306 |
| bridalveil_fall | 305 |
| rauma_shipyard | 302 |
| universal_islands_of_adventure | 299 |
| fort_belle_fontaine | 297 |
| mount_royal | 284 |
| montreal_laboratory | 281 |
| scmaglev_and_railway_park | 280 |
| museo_juan_manuel_fangio | 274 |
| lavenham_guildhall | 271 |
| imperial_war_museum_duxford | 269 |
| sumida_hokusai_museum | 268 |
| cloppenburg_museum_village | 267 |
| doomben_racecourse | 262 |
| royal_air_force_museum_midlands | 259 |
| komoro_castle | 258 |
| sod_house_cleo_springs_oklahoma | 256 |
| kodak_fortress | 256 |
| heard_museum | 253 |
| fort_gaspareaux | 249 |
| orkney_wireless_museum | 247 |
| ba_na_hills | 247 |
| batemans_brewery | 244 |
| mabee_gerrer_museum_of_art | 243 |
| ju_ming_museum | 241 |
| cape_agulhas | 239 |
| wat_nong_pah_pong | 236 |
| seneca_falls | 232 |
| truc_lam_monastery_of_da_lat | 231 |
| museum_of_life_and_science | 230 |
| wilson_hotel | 227 |
| antique_gas_and_steam_engine_museum | 226 |
| edo_tokyo_open_air_architectural_museum | 225 |
| republic_of_china_air_force_museum | 223 |
| glenglassaugh_distillery | 222 |
| traymore_hotel | 221 |
| yanmen_pass | 220 |
| castle_of_tavira | 217 |
| royal_whanganui_opera_house | 216 |
| fort_assinniboine | 212 |
| greenmount_homestead | 211 |
| newington_green_unitarian_church | 209 |
| hackness_martello_tower_and_battery | 208 |
| glenmorangie_distillery | 205 |
| zhanshan_temple | 205 |
| genoese_fortress_sudak | 203 |
| national_ranching_heritage_center | 202 |
| gowran_castle | 201 |
| woolwich_dockyard | 200 |
| horsetail_fall_yosemite | 199 |
| mutsu_kokubun_ji | 199 |
| presidio_of_santa_barbara | 197 |
| hensley_settlement | 197 |
| folly_theater | 196 |
| itsu_art_museum | 196 |
| criccieth_castle | 193 |
| clock_tower_of_guayaquil | 192 |
| omnisport_apeldoorn | 192 |
| petaluma_wildlife_natural_science_museum | 191 |
| glenfiddich | 191 |
| negros_museum | 191 |
| lohagad | 189 |
| taku_forts | 189 |
| villa_marina_isle_of_man | 188 |
| institute_for_contemporary_art_richmond | 186 |
| tun_sakaran_museum | 186 |
| overholser_mansion | 184 |
| grand_hotel_point_clear_alabama | 183 |
| viking_ship_museum_roskilde | 182 |
| double_island_point_light | 174 |
| fort_osage | 173 |
| bishop_s_palace_kirkwall | 172 |
| hakushu_distillery | 171 |
| los_pinguinos_natural_monument | 170 |
| guildhall_library | 170 |
| clynelish_distillery | 170 |
| sherlock_holmes_museum | 168 |
| frontier_culture_museum | 167 |
| fort_foote | 161 |
| mandalay_hill | 161 |
| thelnetham_windmill | 160 |
| seven_falls | 159 |
| samukawa_shrine | 155 |
| pailon_del_diablo | 154 |
| isles_of_scilly_museum | 153 |
| sunspot_solar_observatory | 152 |
| national_library_of_china | 152 |
| avoncroft_museum_of_historic_buildings | 150 |
| kanayama_castle | 150 |
| california_surf_museum | 149 |
| pettigrew_house | 149 |
| edison_and_ford_winter_estates | 149 |
| miscou_island_lighthouse | 149 |
| bourn_mansion | 146 |
| kristiansand_cannon_museum | 146 |
| middelaldercentret | 145 |
| rufus_castle | 143 |
| edradour_distillery | 143 |
| yanbol_synagogue | 143 |
| paterson_falls_hamilton | 140 |
| portishead_point_lighthouse | 140 |
| kalambo_falls | 140 |
| mortimer_fleishhacker_house | 136 |
| lilleshall_abbey | 136 |
| daizen_ji | 136 |
| finca_los_alamos | 135 |
| old_state_capitol_milledgeville_georgia | 134 |
| didymoteicho_fortress | 134 |
| rock_garden_of_chandigarh | 134 |
| national_railway_museum | 133 |
| oshi_castle | 133 |
| mouse_museum | 131 |
| dulber_palace | 130 |
| bullard_hotel | 129 |
| camden_fort_meagher | 129 |
| government_street_presbyterian_church | 127 |
| hinchingbrooke_house | 126 |
| pearl_s_buck_birthplace | 124 |
| cape_eluanbi | 122 |
| new_quay_lifeboat_station | 121 |
| joel_lane_house | 120 |
| sheep_s_head_lighthouse | 120 |
| james_r_browning_united_states_court_of_appeals_building | 119 |
| jietai_temple | 119 |
| washington_marriott_marquis | 117 |
| calouste_gulbenkian_museum | 116 |
| croagh_patrick | 113 |
| mausoleum_of_ahmad_shah_durrani | 113 |
| tahquamenon_falls | 112 |
| burnaby_village_museum | 111 |
| eihei_ji | 111 |
| xiantong_temple | 110 |
| old_castle_of_lieto | 108 |
| fort_leavenworth | 107 |
| shoeless_joe_jackson_museum | 107 |
| chimney_rock_nebraska | 106 |
| lighthouse_pub | 105 |
| fort_pleasant | 105 |
| waugoshance_light | 105 |
| fort_st_joseph_ontario | 105 |
| escondido_public_library | 103 |
| grace_hudson_museum | 101 |
| chatillon_demenil_house | 101 |
| abbey_theatre | 101 |
| tugela_falls | 101 |
| bao_quoc_temple | 101 |
| ballintubber_abbey | 100 |
| caerleon_roman_fortress_and_baths | 100 |

## Weakest models

| Model | What is missing or estimated |
| --- | --- |
| araklovon_castle | Broken dry stone walls up to about 3.5 m on the terrain. The outline is invented within the old extent, and the site identification is itself disputed. |
| archaeological_museum_of_paros | The photographs show only parts of the yard; which wing is two storeys, the place of the sarcophagus wall and the window layout are estimated. |
| archaeological_museum_of_patras | Only interior photographs. The domed entrance hall and barrel roofs are from general knowledge and the outline; all sizes estimated. ground:false; 8.2 m. |
| ardchattan_priory | Only the church ruin is built. Layout, size and position are estimated from photographs taken inside; no outside overview. The 98 m2 mapped outline is taken as a side chapel, not confirmed. Ardchattan House is left out. |
| arnhem_space_centre | Moved 1,817 m to the mapped spaceport. The one aerial photograph gives only the general look: shelter, sheds, containers, rail and masts are placed by estimate on or near the mapped buildings. Level pad; the ground varies by about 5 m. |
| bartinney_castle | Only the trig pillar and the stone-lined well seen in photographs; their positions relative to each other and to the anchor are estimated. The bank is left to the terrain. |
| beijing_street_church | Moved 31 m to the free corner at Xinkai Road so that it leaves the tracks. Neither a photograph nor a map entry was found: the form follows the one-line description in the bundle, position and size are estimated. The old model was about as good; the gain is the place. The heading in moved/ was set by hand, because no building is mapped there. |
| boegoeberg_dam | No photograph; record and map give no height or sluice positions, so a plain jointed wall with estimated height. |
| bohorodytska_fortress | Broken, grass-coloured banks on the earlier star-like outline. No mapped outline or usable plan: the line, gaps and heights are estimates, and the banks still look more regular than in the photographs. Real terrain, about 4 m of fall. No move. |
| british_school_at_athens | Position kept from the earlier 62 m move. No outside photograph exists in the sources: two storeys, tile hip roof, shutters and door side are estimates on the mapped outline. |
| caddebostan_synagogue | Moved 381 m onto the mapped synagogue; front not known from an open picture, plain walls. |
| canyon_sainte_anne | Falls, two hanging footbridges and dark rock shoulders on the real terrain. The published relief falls only about 25 m here (the real fall is far deeper) and has no narrow notch. Fall line and bridge positions are estimated along the old recipe's river points. Check water cutout and the old terrain cutout at install. |
| captain_whidbey_inn | No photograph of the inn (only a register plaque). Log lodge of 1907, chimneys and dormers are from general knowledge and estimated. |
| cathcart_castle | Only foundation stubs remain and no photograph of today exists: tower and enclosure footprint sizes and wall heights are estimated from an old survey drawing without a scale. No ground-level detail can be verified. |
| devipuram | The automatic move was undone; the model stays at its old position. Please check the position: the map has a lone label 840 m to the east beside the bypass, and no building at either spot. The old position lies between hills as the place is described. The photograph is only a portrait, so the form follows the published size and the Sri Yantra plan; colors, openings and statues are estimates. |
| dharma_drum_mountain | Follows terrain. Only a night view of one gateway (ref 11) shows the architecture: hall colors, storeys and windows are estimates, and the gateway's position is assumed. The carved hand stone of the brief photograph stands elsewhere and is not modelled. |
| fort_boreman | One photograph: bank, rail fence, flagstaff. Ring shape and size estimated. |
| fort_duffield | Memorial, shelters (on the three mapped squares), barrel crib from photographs; memorial and crib positions and the short bank are estimated. The real earthworks' line is not visible in the photos. |
| fort_morris | Irregular quadrangle from the marker text; its corners, size, height and the marker and gun positions are estimated. ground false; published ground -4.2..8.3 m (12.5 m). |
| fort_san_carlos | The fort is gone (mostly eroded). Only the marker and the cannon shown in photographs, placed at the old anchor; their exact position is not known. Wording on the marker reduced to the title. |
| fort_towson | No photograph; low foundations from the record text. Plan estimated. |
| gaoliang_bridge | No photograph of the bridge (the pictures are of the neighbourhood): form from the one-line record; all sizes estimated. |
| golden_gate_fields | No photograph shows the grandstand: its seats, roof, club blocks and heights are estimates on the mapped outline, front taken toward -z (east, the track). The green infield tote board is from photographs; its distance (z -132) and size are estimates. The track closed in 2024 as far as I know (not checked against any source here): owner should confirm the buildings still stand. ground:false. |
| gongkar_cho_monastery | No photograph of the outside: all elevations, the upper storey, gilded roofs and porch are estimated from the outline and common Tibetan monastery form. ground false (-1.4 to 1.6 m). |
| great_wall_of_qi | Story pin only: length, line and crest are invented after one photograph of a surviving stretch. Stands on terrain that changes about 20 m across it, so it steps down the slope; the site and heading are doubtful. |
| haleki_i_pihana_heiau_state_monument | No photograph shows the walls; platform walls, terraces and boulders are estimates on the mapped outline, following terrain (-20..2 m on the ridge). |
| helmshore_mills_textile_museum | No photograph shows the outside: stone, window rows, storeys, roofs and chimney are all estimated from the outline. Follows terrain, which rises about 11 m under the model. |
| heraion_of_argos | Remains placed from the named ruins on the map (temple platform 36 m east, 8 m south of the anchor); sizes estimated. Ruins are low and read faintly from far. Lead picture is a reconstruction drawing of the lost buildings and was not used. |
| independence_hotel | No photograph of the hotel (found ones show the coast); white balcony floors from general knowledge. |
| john_hart_dam | No photograph shows the dam (the record picture is a relief map of Vancouver Island); spillway, intake block and hoists estimated from the map. |
| kifune_shrine | Doubtful site: the map names the shrine 25 m north of this long building, and the real main sanctuary may be there. Halls and lantern row are estimates from photographs 1 and 3. ground: false, published ground varies 10 m. |
| kuwait_red_fort | Only an early black and white photograph: color, ranges inside, gate and all heights are estimates. |
| lower_se_san_2_dam | No photograph. Spillway position and seven bays estimated. Terrain is older than the dam (tree-surface heights), so the low embankment dips into it in places; crest height estimated to keep it mostly visible. Recorded 75 m height is far above what the terrain allows. |
| mausoleum_of_gasr_doga | No photograph was available. Size (16 x 11 x 9 m), stepped base and capitals come from the written facts; the low wall follows the mapped enclosure and is an assumption. Needs a photograph. |
| millennium_manor | Rebuilt on its real building as far as known: our map tiles lack the outline, so a 19 x 22 m rectangle of the mapped size is used at the new anchor. No photograph: orientation, front toward the road, vault, openings and heights are all estimates. |
| museo_carmen_funes | Only the interior is photographed; metal roof, skylight strips and blue trim follow it, the exterior is estimated. |
| museum_of_typography | Moved 4 m and turned to stand on its plot beside the map label. No outline is mapped and no photograph shows the outside: the building is a plain estimate. The bundle's own source record describes the wrong museum and should be removed. The heading in moved/ was set by hand, because no building is mapped there. |
| mutnovskaya_power_station | Yellow hall with low grey roof, small annexes on the mapped outlines, silencers and pipes. The only photograph is very distant: windows, pipes and vents are estimates. Flat pad (published heights vary 8 m). |
| nairn_falls_dam_and_generating_plant | Only a pre-dam photograph of the falls. Heights, three bays and house form estimated; the mapped second dam ring is read as the generating house. |
| nishan_reservoir | No photograph. Height, slopes and colors estimated; full mapped crest; no spillway mapped. |
| north_shields_fish_quay | The fish quay is an area, not one building. Modeled the mapped quay with fender posts and an open flat-roofed landing shed on its eastern part; where the shed stands is estimated. The white High Light in the photograph is a separate place. Ground: false; published heights vary by 6 m (water and bank). |
| norwegian_olympic_museum | No exterior photograph: massing follows mapped parts, brick and glazing are guesses. |
| pettigrew_house | Rebuilt on its real building. Front toward Cowper Street (north-east side of the outline) from the road data; one photograph of one corner only, so massing, heights and openings are estimated. ground: false. |
| phoebe_a_hearst_museum_of_anthropology | No photograph of Kroeber Hall (the ones found show Hearst Gymnasium and other buildings); pale concrete and fins are estimates. |
| pitt_rivers_museum | The mapped building behind the University Museum (not the museum of natural history). Only interior photographs; the exterior is inferred from the hall's roof form and general knowledge. |
| roman_and_medieval_aqueducts_of_patras | Layout of the Roman ruins and the medieval wall relative to each other is invented within the recorded envelope; sizes estimated. Roman piers are smoother than the real rubble. |
| rosemary_inn | Only one photograph (a shingled cabin of the inn): the main building form is estimated from the outline, in the cabin's materials. ground:false. |
| samuel_hydroelectric_dam | No photograph shows the dam. Layout follows the mapped crest and powerhouse outline; heights, bays and colors are estimated. The terrain is older than the dam. |
| savoy_theatre | No usable photograph of the theatre front; 1929 stone front, canopy and sign are estimates. The 1881 brick painting was not used. |
| se_san_dam | No photograph. Height about 60 m, spillway position, six bays and slopes estimated. Terrain is older than the dam: the northern crest is buried in the hillside and the south end stops high on low ground. |
| serra_da_mesa_dam | No photograph shows the dam; rock colour, batter and the two benches are estimated from the recorded type and height. The terrain buries most of the downstream face. |
| shi_family_grand_courtyard | No mapped buildings and only interior or detail photographs: the courtyard layout is estimated; the dark brick gateway with red doors and drum lions follows the brief photograph. ground:false. |
| spode_museum | Kept on the works outline and added plan:1 (the heritage centre by the street). Position of the CHINA 1770 front, roof layout and heights are estimated; photo 6 may not be on the side chosen. |
| st_helena_island_light | Position corrected by the move of the anchor (51 m, USGS NAIP and OSM node/582780860). House and passage now on the west side, about 25 m in all, gray-green roof. No photograph: windows, heights and colors estimated. |
| st_philip_s_castle | Moved 329 m to the mapped castle remains. No outline is mapped and only one photograph shows standing remains, so the wall layout is invented to match its character. The famous tunnels are underground and not modelled. |
| statue_of_bruce_lee_mostar | No photograph shows this statue (refs/alt are other places in Mostar). Stance, nunchaku, pedestal and the muted gilt-bronze color come from the earlier record and general knowledge: owner should check. |
| stephens_island_lighthouse | Position corrected by the move of the anchor (628 m, OSM way/989227844). Only the diameter fitted to the mapped footprint; height and details still from the recorded description, no photograph shows the tower. |
| teles_pires_dam | No photograph shows the dam. Heights, spillway position and bay count are estimated on the mapped crest and powerhouse outline. The terrain is older than the dam. |
| tienditas_bridge | Not cable-stayed as far as the photo shows. Deck humped 3 m (profile) because the smoothed ground lies up to 2.4 m above the straight record; check this and the line. Supports are unseen. |
| tono_dam | No photograph. Height, slopes and colors estimated. The headwall named in the old visual brief is not modelled, as neither map nor source shows it. |
| tower_of_amfikleia | No photo; square ruined stone tower with estimated size. |
| tumubao | Moved 52 m from the street into the open field. No photograph, no mapped remains: a worn stretch of rammed-earth wall in general form, not the real section. The owner may prefer to leave it out. The heading in moved/ was set by hand, because no building is mapped there. |
| unazuki_onsen | A hot spring town, not one building: modeled as a typical inn in the street style from the photos. Owner may prefer to drop it. |
| vilnius_university_library | No photograph shows the facade: the bronze door (photo 6) and a corridor only; photos 1-3 are a parade elsewhere. That door may belong to another university doorway. Front side and everything outside estimated. |
| ziwiyeh_castle | Moved 69 m uphill: the mapped point lies on the slope, the published terrain puts the summit there. No outline is mapped; the layout is a rough reading of one aerial photograph and its orientation is a guess. |

## Not rebuilt on purpose

| Model | Reason |
| --- | --- |
| 1st_german_bratwurst_museum | The anchor is at Muehlhausen (Bratwurstallee 1), where the museum is now. The only free picture of that site is a street sign, so nothing shows what the building looks like. The present model probably does not look like it. |
| aloalo | DOUBTFUL SITE: the article is about a kind of grave post, not one grave that can be named. The old model should be removed, or kept only if the owner wants a representative example. |
| anno_domini_gallery | No photograph shows this gallery (the refs are other San Jose buildings). |
| archaeological_museum_of_tegea | Only photos of exhibits; no facts on the exterior. |
| arizona_sonora_desert_museum | No photograph shows the museum buildings (interiors, animals and landscape only). The current model is unverified and looks doubtful. |
| azaka_castle | Only fragmentary earthworks under forest; the terrain already shows the mountain. The current slab should probably be removed. |
| bavinger_house | Demolished (the record itself ends with the bulldozer); nothing stands. The current model should be considered for removal. |
| beit_yaacov_rabi_meyr_synagogue | No photograph of the synagogue was available: the alternatives show other places. The map does not name the building either, so a new design would have been a guess. It needs a photograph and a confirmed address. |
| bluestonehenge | Nothing stands above ground: the stones were removed in prehistory and the excavated site is grass. The only picture is a digital reconstruction. The old model should be removed. |
| border_force_national_museum | The exhibition Seized! sits inside the building already shown by the Merseyside Maritime Museum placement at the same spot (1,0 m). Modelling it would show one building twice; the owner should retire this placement. |
| bottle_rock_power_plant | No photograph. |
| boulevard_of_sabana_grande | A pedestrian street, not an object; the live map shows it. Consider removing the old strip. |
| brest_castle_belarus | Nothing of the castle stands above ground (the only photograph is an excavation trench with a stone footing). The owner may want to remove the present model. |
| bruges_public_library | Photos show a parade, not the library. |
| burghead_fort | The fort is grass ramparts on a headland (photos 3-5), which is terrain. |
| ca_mau_gas_power_fertilizer_complex | No photograph and no mapped building. |
| california_shipbuilding_corporation | Wartime yard closed after 1945 and cleared; the site is port land. |
| cancun_underwater_museum | The work is submerged offshore; the catalog already records it as symbolic (content/earth/source/symbolic) with no placement, and nothing above ground stands at the pin. |
| cascade_siskiyou_national_monument | Natural landscape. |
| castle_an_dinas_st_columb_major | Earthwork hillfort only; nothing built to model. Suggest removing the old model so the hill shows. |
| cerro_nielol_natural_monument | Forested hill (natural landscape). |
| chang_lien_cheng_saxophone_museum | Downloaded photos show the Yuemei sugar factory, not this place; no mapped building. |
| cheay_areng_dam | A dam that was proposed and never built; the record says so and it has no place on the map. |
| church_of_st_thomas_aquinas_and_the_dominican_monastery_in_minsk | The church no longer exists; the map marks its site as open ground. The one historic photograph is titled Verklaerungs-Kirche and is not certainly this church, so nothing was modelled. Owner: consider removing the model. |
| cross_keys_virginia | A Civil War battlefield and locality with no building or photograph of its own; the kit cannot make a battlefield. |
| dabaotai_western_han_dynasty_mausoleum | Only interior photos of the tomb timbers; exterior unknown. |
| david_hasselhoff_museum | A basement display inside a hostel; no exterior photo. |
| dongli_story_house | The only photographs show another place (a school observatory, Taipei 101); nothing tells what the rice mill looks like. |
| duitse_huis | DUPLICATE: grand_hotel_karel_v already models this outline at the same anchor (batch q017). Owner should retire one of the two placements; the Duitse Huis photographs show interiors and one rear wing. |
| durham_university_oriental_museum | Interior photos only; needs an exterior photo. |
| effigy_mounds | Low earthworks are landform; the live terrain and woods show the place better than a slab. |
| embassy_of_sweden_athens | No photograph shows the building, so nothing can be judged or improved. |
| embassy_of_sweden_the_hague | Photographs show an interior, a logo and other streets; the exterior is unknown. |
| emfietzoglou_gallery_museum | No photograph. |
| fengyuan_museum_of_lacquer_art | Photos do not show the building. |
| festspiele_balver_hohle | A cave stage; the kit cannot make it and no photograph shows the entrance. |
| fillongley_castle | Only grassed earthworks remain; the photographs show nothing above the terrain. |
| first_jewish_synagogue_sacramento_california | The building is gone: only a historical marker on 7th Street remains and an office tower stands there. The current placement should be considered for removal. |
| fort_alexander_hawaii | The alt photographs show only the path and Hideaways Beach, none shows any part of the fort; nothing to model without inventing it. No photo of a marker either. Consider removing the old model. |
| fort_belknap_indian_reservation | A reservation and landscape, not an object; the live terrain shows it better. The current slab should probably be removed. |
| fort_corcoran | The earthwork is gone, the site is built over, and the only picture is a nearly blank survey sheet. Suggest removing the model. |
| fort_de_buade | Site never located; what is there now is the St Ignace Municipal Building with the state historic marker. The placement's replaceFootprint/cutout currently removes that building: consider withdrawing the model. |
| fort_fillmore | Nothing stands on the farmland site today and the only picture is a generic National Register plaque; no period view to model from. |
| fort_hertz | Putao, Myanmar. Only maps are available; no picture of the post and the exact site is unverified. |
| fort_lyon_virginia | The fort was dismantled in 1865 and nothing is left to show; the image is an old map. I suggest hiding or removing this model, because its banks cut through mapped houses. |
| fort_picolata | Only an 18th century plan and section; the tower and stockade are gone and no marker is shown. |
| fort_polk | Active Army post; no photograph or mapped outline shows any building at the anchor (photos are training scenes), so there is nothing to model without inventing it. |
| fort_ripley_minnesota_fort | Nothing of the post stands; photographs show only a painting, a plan and a marker with benches whose position relative to the anchor is unknown (the Fort Ripley label is 848 m away). Consider removing the old model. |
| fort_rucker | No photograph of any building (the pictures are people and a glider model); the place is a whole army post. |
| fort_sainte_anne_nova_scotia | Nothing shown standing: the only reference is an old plan of Port Dauphin. Suggest removing the old model. |
| fort_san_francisco_de_pupo | Only an 18th century Spanish plan and profile; nothing stands and the position is uncertain. |
| fort_scott_flint_river_georgia | The only picture is an old map; the site lies under Lake Seminole. Nothing stands. |
| forteviot_bronze_age_tomb | From general knowledge (no photograph of the site): excavated in 2009, the capstone lifted away and the field backfilled, so nothing is above ground. The photographs show the village. The old model should be removed. |
| franklin_s_fort | The blockhouse is gone and the only picture is the cannon Old Sacramento in a museum; no view or description of the building's form. |
| galata_mevlevi_lodge_museum | No photograph shows the lodge building (only its street fountain); left as it is. |
| gedong_arca_museum_bedulu | No photograph. |
| gerdkuh | The photographs show only the bare rock mountain, which the terrain already draws; no masonry can be made out. Consider removing the present model. |
| glyder_fawr | Landscape: covered by the Glyder Fach relief model. |
| grace_evangelical_and_reformed_church | No photograph of this church; the only reference shows Kerr Mill. The mapped place point is 7 m east, 19 m north of the anchor. |
| graeme_hall_nature_sanctuary | A wetland nature sanctuary; photographs show only a sign, a drive and a sluice, no building. |
| gran_olo_hydroelectric_power_plant | No photograph and no mapped building. |
| griffin_warrior_tomb | From general knowledge and the record: a shaft grave about one meter below ground, excavated 2015; nothing stands above ground. The photographs show the palace of Nestor. The old model should be removed. |
| guanfu_museum | Interior photos only. |
| gusto_shipyard | Yard closed; large modern halls are mapped on the site. Photographs 2-4 are old records from Schiedam that I could not tie to this spot; owner may want to check whether the office building with the cupola survives. |
| hakusan_castle | Only a locator map; the site is earth banks in woodland. |
| hastings_mill | The sawmill is gone; the photographs are historic views and a modern harbour. The anchor lies on an unrelated modern building (the Hastings Mill memorial is about 120 m south), so a reconstruction would replace it. |
| haughley_castle | Today this is only an earth mound with a moat, a landform the kit cannot make, and nothing shows the lost buildings. |
| hayton_castle | No photograph of the house (photos show the gates and nearby farm buildings). |
| hodegon_monastery | A lost monastery with no surveyed plan and nothing standing to model. |
| holy_rosary_cathedral_semarang | No exterior photo of the cathedral: the alternates show Lawang Sewu and the brief photo the interior. |
| horseley_ironworks | Works gone; the spot is now streets with houses and small firms. Photographs show its bridges elsewhere. |
| house_of_bread_monastery | The only photographs show St Michael's Cathedral in Toronto, not this place (also the picture used for the bundle); nothing tells what it looks like. |
| hunters_point_power_plant | Plant demolished (no building mapped). Photograph 1 shows Gateway Generating Station, another plant. |
| ile_maroia_laji | No photograph and no mapped building; nothing tells what the house looks like. |
| imashirozuka_kofun | Wooded earthwork with a moat: landform the kit cannot make well. |
| imperial_library_of_constantinople | Nothing is known of how the library looked, so nothing is designed. The placement stands on the mapped Stoudios monastery basilica, a different site: owner should move or remove it. |
| isle_of_barra_distillery | No photograph of the distillery (the two show a river and a bridge); the named marker lies 682 m away. |
| jalaur_dam | No mapped dam line, no photograph of the dam, and the terrain shows no dam at the river bend. |
| kanishka_stupa | The stupa no longer stands; only excavation history. Consider removing the current slab model. |
| killowen_castle | In Coleraine (River Bann), not Killarney. No standing fabric and no picture of the castle; photographs show only the river and bridges. The cutout removes today's buildings. |
| kiyosato_museum_of_photographic_arts | No photograph of the building; nothing to model from. |
| lambir_hills_national_park | A natural rainforest park: the terrain and forest show it better. The current tree clump could be removed. |
| laurel_garden_arena | Demolished in the 1950s; no photograph of it; mapped buildings of today stand on and around the spot. |
| linden_assembly | GM plant demolished; retail and warehouse buildings stand there now. |
| liverpool_castle | Gone place, hidden by default: the castle was demolished in the 18th century. Left out on request. |
| lookout_cay_at_lighthouse_point | Not redesigned: neither photo shows Serenity Bay BBQ (one is the arrival gate at an unmapped spot, one a pier and ship), so nothing to model it from. Current model left as is; owner may want the landmark dropped from the lighthouse category. |
| maizuru_naval_arsenal | The naval arsenal no longer exists as such; the photographs are 1945 views and ships, and none can be tied to a present building. The current model stands on ground with no mapped building (the successor shipyard is about 150-200 m north); consider removing it. |
| marlborough_castle | Nothing of the castle stands; only the prehistoric mound, which belongs to the terrain. |
| mayfield_brewery | Gone; shops and offices stand there now. Only a fire insurance map among the photographs. |
| mayo_mansion_ashland_kentucky | No usable picture: the two house photographs sit beside Paintsville street views and show a school cross, so they are probably the Paintsville Mayo Mansion, not the Ashland one. Current model left. |
| mepkin_abbey | No photo of the abbey church (grounds, statue, graves and the lost plantation house only). |
| merton_abbey_works | Morris's Merton Abbey printworks were demolished; the map has only a memorial naming the site and nothing stands above ground. The owner may want to remove the current reconstruction. |
| middelheim_open_air_sculpture_museum | No photograph of the anchor building; the site is a sculpture park, and the white house in photograph 2 has no identified outline. |
| miguelete_tower | Duplicate: the Valencia Cathedral landmark already models El Micalet (designs/h010.mjs), about 40 m north of this placement. Owner call: retire the miguelete-tower placement and asset rather than build a second tower. |
| moku_ula | Buried royal island; nothing stands there and no palace should be invented. The current fence model records a temporary state (and may have burned in the 2023 Lahaina fire: not verified); the owner may want it removed. |
| monkey_mia | The place is known for its beach and dolphins; no photo shows a building. The mapped locality lies 229 m east of the model; not moved. |
| municipal_archaeological_museum_of_cartagena | Only interior photographs; the outline looks like a city block with the museum inside. Old model should be checked or removed. |
| museum_of_international_propaganda | The photographs are of Mission San Rafael, a different place; nothing shows this storefront. |
| museum_of_neon_art | Photographs show only the signs indoors; the street front is unknown. |
| narrow_gauge_railway_museum | All photographs are interiors; nothing shows the exterior. The current brick station-like model may stand. A same-named map point 32 m away was not used. |
| national_coracle_centre | No photograph shows the centre and no building is mapped at the anchor; Cenarth Falls is a separate placement 144 m east. |
| natural_bridge_caverns | The real thing is a limestone slab over a sunken hollow. The kit cannot cut into the ground, and an arch on top of it is wrong. I suggest that the owner removes this model. |
| naval_radiological_defense_laboratory | No photograph of the laboratory (the pictures are unidentified sheds at Hunters Point and a parked car); the mapped building at the anchor sits among new housing and nothing shows it is the laboratory. |
| nederlandsche_scheepsbouw_maatschappij | The only outside photograph shows the company's old gate on Conradstraat on Oostenburg, about 3 km from this hall at the NDSM wharf; the other is a 1950s ship launch. Neither says what this hall looks like, and the gate's exact position is not in our map data. Left as it is. |
| newark_velodrome | The track is long gone (the site is Vailsburg Park) and the only photograph is of a highway sign; nothing to model. The old model should be considered for removal by the owner. |
| norfolk_naval_shipyard | A sprawling yard: neither the hammerhead crane nor a dry dock has a mapped position near the anchor. The invented old model is better removed so the live map shows the real buildings. |
| northern_dynasties_tombs_of_ci_county | DOUBTFUL SITE: a county-wide group of tombs; the anchor is a county article point with no mapped mound, and the photographs show a museum in Niigata, Japan, and a figurine. Nothing to place truthfully; the old model should be removed. |
| oakland_long_wharf | A railway trestle and wharf 3.4 km long that was removed long ago; the kit has no trestle or track, and the drawing shows only the rail approach. |
| ocean_park_aquarium | The only photograph is a caribou; nothing shows the building. A same-named map point 51 m north-east was not used. |
| old_fort_of_nassau | The fort was demolished and a hotel built on the site; no photo shows any remains. |
| oosterenkstadion | The Oosterenk stadium has been demolished; the mapped building at this spot is the newer stadium that replaced it. The old model should be removed or the entry renamed to the present stadium. |
| outdoor_sculpture_gallery_of_psychiko | No photograph. |
| palace_of_the_fans | Demolished 1911; a 5,854 m2 mapped building and its neighbors (City Gospel Mission in the photographs) stand there now. |
| paul_gauguin_interpretation_centre | The photographs are Gauguin paintings; nothing shows the building. |
| pickfair | The original house was demolished in 1990; all photographs and postcards show it and none shows the present building. |
| platja_d_en_bossa | A beach and resort strip; no photo shows the building at the anchor. The model stands in for a whole neighbourhood. |
| postal_philatelic_museum_of_greece | Photographs are interiors only; the current facade is an estimate that cannot be checked. |
| prideaux_castle | A wooded hillfort earthwork; the terrain shows it better than a model. Owner may prefer to remove the placement. |
| ps_rothsay_castle | A ship lost in 1831, not a building; nothing stands at Lavan Sands and the kit cannot make ships. The existing steamer is a fair likeness if the owner wants one. |
| pwllheli_and_llanbedrog_tramway | Vanished tramway ; the anchor lies beside modern houses and nothing of it stands there. The placement should be retired. |
| richmond_hill_inn | The Asheville inn burned in 2009 and nothing is mapped there; the record's photographs show the Richmond Hill Inn motel in Ontario. The current model should be retired. |
| rio_grande_del_norte_national_monument | All photographs show the gorge itself, which the live terrain already has. Nothing stands at the anchor. The nearest famous object is the Rio Grande Gorge Bridge 20 km south, and the kit does not make bridges. Recommendation: remove the slab, or give this entry a bridge model made by hand. |
| rivers_bridge_state_historic_site | The record has no placement to draw on (no model is placed in the world). Measured drawings of the Confederate Memorial Pavilion now exist in the photo sheet and could be used once the owner places it. |
| round_oak_steelworks | The works were demolished in the 1980s and the photograph is a portrait of a man. Suggest removing the model; an artwork of the same name is mapped 457 m away. |
| salmeniko_castle | The only photo is a distant crag with no readable masonry; the current enclosure is invented and the owner may want it removed. |
| sambor_dam | A dam that was proposed and never built; the record says so and it has no place on the map. |
| santa_susana_field_laboratory | A dispersed test site; the pictures show a distant aerial view, a 1958 reactor facility and a cave. No standing structure can be identified at the anchor, and the test stands are not shown closely enough. |
| schiphol_airport_station | The station lies underground below Schiphol Plaza and the round building in the photograph is gone, so there is nothing to model at the anchor. Suggest removing the model. |
| scotts_bluff_national_monument | Remove the slab. The sight is the bluff itself, and the live terrain already shows it: it rises about 100 m with steep sides, and Eagle Rock and Mitchell Pass are in the right places. No photograph shows the visitor center (about 75 m west and 620 m south of the anchor), so it is left to the map. |
| sham_shui_po_ferry_pier | Gone place, hidden by default: the pier was closed and removed. Left out on request. |
| shidao_bay_industrial_landmark | No photograph and no mapped building. |
| shigaraki_palace | Nothing stands: the palace is excavation marks and buried post bases; the one photo shows white outlines on bare ground. |
| sitabuldi_fort | Photographs show only the army gate and a memorial garden, no building is mapped, and the line of the fort walls is not known. The current model is invented and could be withdrawn. |
| skmaqn_port_la_joye_fort_amherst | Only low grassed earthworks remain, which terrain shows; no structure to model. The lighthouse in one photograph is a different object. Suggest removing the old model. |
| sodium_reactor_experiment | Removed (story: demolished); nothing mapped. A 1958 photograph of the buildings exists if the owner wants a period model. |
| spartia_temple | A sanctuary known from rescue excavation with nothing visible above ground; the photographs show the Neolithic site of Sesklo. |
| st_louis_cardinals_hall_of_fame_and_museum | No exterior photograph (only an induction stage, City Hall and the demolished stadium). |
| stanley_fort | Active PLA post; the only photograph shows the Cape D'Aguilar earth station, not Stanley Fort, and no outline is mapped or period picture of the guns supplied. |
| stonehenge_cursus | Faint banks in grassland; terrain. |
| streetlife_museum_of_transport | The photographs show High Street gates, a toad figure, a phone box and the river, not the museum building. |
| sulitjelma_hotel | No photograph in the batch; the bundle cites a Kanstad view that was not available to check, so nothing was redrawn. |
| taganrog_lighthouse | No photograph shows a lighthouse (port views only) and the record does not describe the tower. |
| tahtakuslar_ethnography_museum | No photograph. |
| takhini_hot_springs | Skip: the photographs (refs 11, 16) show the old 2005-2008 pool, but the map now has Eclipse Nordic Hot Springs there, of which no photograph exists; at the mapped spring point only a small creek remains, which terrain and map water show. The old slab should go. |
| takiyama_castle_tokyo | Only earthworks remain: sunken paths, moats and baileys in a wooded park. The terrain and the woods show that better than any model, so the present block should be removed. The one mapped building is a small shrine that no photograph shows. |
| tamarack_resort | The only photo is a view from the hill; nothing shows a building, and the position is a resort label. |
| tanais_archaeological_reserve_museum | Photographs show the excavation, a reed hut and a tower, not the mapped costume museum; the reserve point is 192 m away with no mapped wall lines. |
| tareq_rajab_museum | Only interior photographs. |
| temple_of_demeter_amphictyonis | Nothing of the sanctuary stands and its position is uncertain; the photographs show the Leonidas monument at Thermopylae. |
| tems_swiya_museum | No photograph. |
| the_bay_lights | An artwork of lights on the west span of the Bay Bridge, which has its own bridge model; the photographs show only the bridge by day, so there is nothing separate to show. |
| the_engine_collection | Only photographs of engines indoors were found, so nothing shows what the buildings look like. The present sheds follow the mapped outline and were left as they are. |
| the_hellenic_library_of_the_onassis_foundation | Only an interior of the library; the point at the anchor names the Greek Evangelical Church, so the placement may be the wrong building. Owner check. |
| the_kazoo_museum | Only interior photographs; nothing says what the building looks like outside. The installed model (red brick, large windows) is invented. |
| the_peak_terminus | The mapped outline here (68.6 by 28.6 m) is the Peak Tower itself, which has its own model (peak_tower). The terminus is a station inside its base, so the two stand on the same ground: the placement of the_peak_terminus should be removed. |
| the_whale_museum | The photographs show Friday Harbor and Roche Harbor, not the museum. The old model was built from a photograph that is not in this batch. |
| tianjin_museum_of_modern_history | The photographs show protected houses and plaques on Hebei Road, not clearly the museum. |
| tinker_field | The grandstands were demolished (the story says so; 2015 from general knowledge) and the mapped site is an open field with a memorial. The owner should decide whether to remove the model; photographs show the old entrance. |
| tomb_of_princess_linhe | An excavated underground grave with no placement and no photograph; nothing stands above ground. |
| tonbridge_priory | The priory was demolished for the railway by 1842. The current model covers the real library building and should be removed. |
| tripitaka_tablets_at_kuthodaw_pagoda | Not redesigned: the Kuthodaw Pagoda landmark at the same spot already shows all 729 white shrines in their three courts, and no other shrine plots are mapped. The current model duplicates it and should be removed from the map (your decision). |
| tryfan | Landscape: covered by the Glyder Fach relief model. |
| unicorn_cave | The photograph shows a sunk mouth in a forest hollow. The kit cave is a rock face standing out of a slope; tried, it made a mound that does not look like the place. The present model should be judged by the owner (the move to the grotto is recorded in moved/unicorn_cave.json). |
| untung_jawa_amsterdam_island | The story is about a dock that sank; nothing of it is visible, and the photograph shows a present-day green village office instead. Neither says what the dock looked like. The model stands in the middle of village houses: better to remove it. |
| varanger_sami_museum | No photograph of the building (only museum objects); the current model likely does not look like it. Needs a photo. |
| vent_haven_museum | Only interior photographs; the old model has a blank dark panel on its front that should be looked at. |
| west_end_gasworks | The anchor lies on the Light+Co apartments (mapped 38 m high) and the present model covers them. The small brick building of the 1999 photograph cannot be located on the map and may no longer stand. Recommend removing this landmark or giving it a confirmed position. |
| weston_and_gauley_bridge_turnpike | The only photo shows a bare dirt road in woods: no bridge or built work. The current model's retaining bank and culvert are not supported by it. |
| wolfburn_distillery | Only an inside photograph of the stills is available, so the model is left as it is. OpenStreetMap's distillery point lies 63 m north of the anchor, between two other sheds; which building is the distillery could not be confirmed, so it was not moved. |
| wulai_atayal_museum | The photographs show Wulai village and Japanese houses, not the museum. |
| wulai_hot_spring | Nothing built is visible at the point: the photographs show loose river stones and informal pools, which are landform and water. The owner may prefer to remove the current model. |
| wuriyanga_mosque | No photograph and no mapped building, so there is nothing to base a better model on. |
| yamanaka_castle | Grass earthworks with grid moats: the kit cannot dig terrain. The current slab cuts into the live terrain and should probably be removed. |
| yangbajain_geothermal_field | A geothermal field, a landscape: the mapped buildings near the anchor belong to a grid test base, not the plant. Recommend removing the slab model. |
| yonggu_mausoleum | An earth tumulus that the terrain already shows as a bump of about 11 m; the only photograph shows the Yungang grottoes. The old model should be removed. |

## Web pages used for facts

Each model's own record names its photographs, map objects and licenses. Facts for these places were also checked on:

- Listed buildings and small museums: [Bullard Hotel, NRHP](https://npgallery.nps.gov/AssetDetail/NRIS/88000435), [Bullard Hotel](https://en.wikipedia.org/wiki/Bullard_Hotel), [Tioga Hotel, NRHP](https://npgallery.nps.gov/AssetDetail/NRIS/80000821), [Tioga Hotel](https://en.wikipedia.org/wiki/Tioga_Hotel), [Garrison House](https://en.wikipedia.org/wiki/Memphis_Tennessee_Garrison_House) and its [nomination](https://wvculture.org/wp-content/uploads/2021/03/Memphis-tennessee-garrison-house.pdf), [Union Bay Post Office](https://en.wikipedia.org/wiki/Union_Bay_Post_Office) and the [Comox Valley register](https://www.comoxvalleyrd.ca/media/17086), [Apron Museum](https://en.wikipedia.org/wiki/Apron_Museum), [World Kite Museum](https://en.wikipedia.org/wiki/World_Kite_Museum), its [history page](https://www.worldkitemuseum.com/history) and [Washington Coast Magazine](https://washingtoncoastmagazine.com/?p=1636)
- Houses: [Bellingrath history](https://bellingrath.org/history/), [Bellingrath Gardens and Home](https://en.wikipedia.org/wiki/Bellingrath_Gardens_and_Home), [Hope Residence, Dezeen](https://www.dezeen.com/2018/02/17/hope-residence-john-lautner-bob-dolores-hope-concrete-volcano-palm-springs-modernism-week/), [Hope Residence](https://en.wikipedia.org/wiki/Hope_Residence), [Hope Residence, PCAD](https://pcad.lib.washington.edu/building/18392), [Millennium Manor](https://en.wikipedia.org/wiki/Millennium_Manor), [Millennium Manor, WBIR](https://wbir.com/article/entertainment/places/abandoned-places/tennessee-abandoned-places-millennium-manor/51-489a739a-2d0a-4911-906d-6cd3550713e4), [Millennium Manor, Smoky Mountains](https://www.smokymountains.org/?p=17614), [Wonder House](https://en.wikipedia.org/wiki/Wonderhouse), [its history page](https://wonderhousebartow.squarespace.com/history), [Wonder House, Atlas Obscura](https://www.atlasobscura.com/places/wonder-house), [Round House, Nunspeet](https://en.wikipedia.org/wiki/Round_House_(Nunspeet,_Netherlands)), [Round House, Traces of War](https://www.tracesofwar.com/sights/146416/Het-Ronde-Huis-The-Round-House.htm)
- Religious buildings: [Chester Cathedral Library](https://en.wikipedia.org/wiki/Chester_Cathedral_Library) with list entries [1376394](https://historicengland.org.uk/listing/the-list/list-entry/1376394) and [1376397](https://historicengland.org.uk/listing/the-list/list-entry/1376397), [Nakore Mosque](https://en.wikipedia.org/wiki/Nakore_Mosque), [Belém Brazil Temple](https://en.wikipedia.org/wiki/Bel%C3%A9m_Brazil_Temple), [Belém Temple open house](https://newsroom.churchofjesuschrist.org/article/belem-brazil-temple-open-house), [Black Madonna Shrine](https://en.wikipedia.org/wiki/Black_Madonna_Shrine_and_Grottos), [Black Madonna Shrine, Atlas Obscura](https://atlasobscura.com/places/black-madonna-shrine), [Kalachakra Stupa](https://en.wikipedia.org/wiki/Kalachakra_Stupa_(Greece)), [its inauguration](https://buddhism-today.org/kalachakra-stupa-inauguration/), [Zülfaris Synagogue](https://en.wikipedia.org/wiki/Z%C3%BClfaris_Synagogue), [Zülfaris, turkishjews.com](https://turkishjews.com/synagogues-zulfaris)
- Forts, works and museums: [Fort Willem II](https://en.wikipedia.org/wiki/Fort_Willem_II,_Ungaran), Atlas of Mutual Heritage [6900](https://www.atlasofmutualheritage.nl/en/id/6900) and [9430](https://www.atlasofmutualheritage.nl/en/id/9430), [Wester Suikerraffinaderij](https://en.wikipedia.org/wiki/Wester_Suikerraffinaderij), [Waterloo sugar factory](https://en.wikipedia.org/wiki/Waterloo_sugar_factory), [Brooketon Colliery](https://en.wikipedia.org/wiki/Brooketon_Colliery), [Archaeological Museum of Chios](https://en.wikipedia.org/wiki/Archaeological_Museum_of_Chios), [Chios museum, A66](https://a66architects.com/?p=290), [Rancho Mirage Library](https://en.wikipedia.org/wiki/Rancho_Mirage_Library_and_Observatory), its [dome](https://ashdome.com/domes/rancho-mirage-observatory) and [observatory](https://www.palmspringslife.com/rancho-mirage-observatory), [Macon Speedway](https://en.wikipedia.org/wiki/Macon_Speedway), its [history](https://maconracing.com/about) and [track data](https://myracepass.com/tracks/2052/info)
- Bridges and dams: [Victoria Bridge, Structurae](https://structurae.net/en/structures/victoria-bridge-1898), [Pont Victoria](https://en.wikipedia.com/wiki/Pont_Victoria), Library and Archives Canada [one](https://epe.lac-bac.gc.ca/100/205/301/ic/cdc/montreal/d250.html) and [two](https://epe.lac-bac.gc.ca/100/205/301/ic/cdc/stlauren/hist/hi_victoria1898.htm), [Victoria Bridge, CSCE](https://legacy.csce.ca/en/historic-site/victoria-bridge/), [Palo Verde Dam](https://en.wikipedia.org/wiki/Palo_Verde_Dam), [Palo Verde, USBR](https://usbr.gov/projects/index.php?id=201), [Palo Verde, Structurae](https://structurae.net/en/structures/palo-verde-diversion-dam), [La Grange Dam](https://en.wikipedia.org/wiki/La_Grange_Dam), [La Grange, TID](https://www.tid.org/facilities/la-grange-dam/), [Owyhee Dam, USBR](https://www.usbr.gov/projects/index.php?id=315), [Owyhee Dam](https://en.wikipedia.org/wiki/Owyhee_Dam), [Naruko Dam, Structurae](https://structurae.net/en/structures/naruko-dam), [Naruko Dam](https://en.wikipedia.com/wiki/Naruko_Dam)
- Water levels: [Se San 4](https://news.laodong.vn/xa-hoi/muc-nuoc-cac-ho-thuy-dien-mien-trung-tay-nguyen-ngay-79-1762671.ldo), Hidroituango from [ANLA](https://www.anla.gov.co/noticias-anla/la-anla-aclara-que-hidroituango-esta-facultada-para-realizar-las-acciones-necesarias-para-alcanzar-el-total-de-su-capacidad-util), [Forbes Colombia](https://forbes.co/2026/11/10/actualidad/el-embalse-de-hidroituango-alcanzo-la-cota-420-y-contribuira-a-afrontar-el-periodo-mas-retador-de-el-nino/) and [El Tiempo](https://www.eltiempo.com/colombia/medellin/hidroituango-que-sigue-tras-terminar-obras-de-la-presa-390548), [Castanhão](https://mais.opovo.com.br/jornal/opiniao/2017/03/cassio-borges-finalidades-do-castanhao.html), [Santo Antônio, ANA](https://www.gov.br/ana/pt-br/sala-de-situacao/rio-madeira/boletins/diario/boletim_05_madeira_publica-1783016585.53.pdf/@@download/file), [Teles Pires](https://en.wikipedia.org/wiki/Teles_Pires_Dam), [Lake Inari](https://en.wikipedia.org/wiki/Lake_Inari)

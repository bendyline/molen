# World Explorer building diversity review

How generated buildings looked in towns around the world, why most of them were wrong for
their place, what the November 2026 pass changed, and what is still open. It follows the
whole-scene [visual review](VISUAL-REVIEW.md), the [ground-level review](GROUND-LEVEL-REVIEW.md)
and the [medium-fi style guide](../../docs-src/guide/medium-fi.md). A second pass, which looked at
the engine itself against photographs of 31 places, is in the
[world survey review](WORLD-SURVEY-REVIEW.md); the counts below (27 families, 513 regional
styles, 56 regions) are this pass's and have since grown.

## Method and limits

One zoom-15 basemap tile was taken for each of 36 towns (Nafplio, Ioannina, Mykonos, Siena, Ronda,
Dubrovnik, Rothenburg, York, Delft, Paris, Bergen, Suzdal, Fes, Cairo, Yazd, Jaipur, Hoi An, Ubud,
Pingyao, Seoul, San Miguel de Allende, Cusco, Ouro Preto, New Orleans, Santa Fe, Boston,
Stellenbosch, Lagos, Nairobi, Lamu, Safranbolu, Melbourne, Wellington, Suva, Buenos Aires,
Kalamata) and run through the real pipeline in Node: the Protomaps decoder, the Earth tile
adapter with the shipped packs and business catalog, and the batch generator at High. Each run
reports the style every building was given, its roof, its party walls and its vertex cost. A
crop of each town was rendered with `molen worldgen preview`, before and after. The same probes
were run on the Seattle, Sydney, Kyoto, Yuma and Delhi packages with real ground and interiors
on, against a build of the previous commit, to measure what the changes cost.

Limits. The town tiles have no elevation, so they were generated on flat ground. The preview
page's light is not the Earth view's, so its frames show form, material and hue, not value: no
town outside the five packaged regions was judged in the Earth view itself, and no palette here
was matched to an orthophoto. Family assignments are authored priors drawn from general
knowledge of each region's building, not from a survey. Nothing was measured on WebGPU or in a
browser frame loop; costs are vertices, material groups and generation time.

## What was wrong

1. **A building left its region as soon as the map stopped describing it.** The regional styles
   were reached only through a building type or a `residential`, `commercial` or `industrial`
   land-use polygon. Protomaps keeps no building type, and most of the world's towns have no
   such polygon, so the footprint fell through to the pack's last rules: a generic North
   American house under 600 m², a generic commercial block over it. Fes was 0% regional (132
   hipped and 50 gabled roofs over a medina of roof terraces), Jaipur 0%, Yazd 0%, Nairobi 5%,
   Boston 8%, Hoi An 20%.
2. **A shop turned its building into a store.** Any low building holding a recognized business
   became `generic.store`, a single-storey retail shell: 116 of Nafplio's 531 buildings, 136 of
   Bergen's 525, 103 of Dubrovnik's 449. A guest house or a hostel made its building a mid-rise
   hotel (77 in Cusco), and a gallery made it a museum (40 in Santa Fe).
3. **Larger buildings were modern everywhere.** Flats, shops and civic buildings were rendered
   concrete under a white membrane in every family, so an old town's blocks, which are its
   houses built larger, lost both wall and roof. With the mapped heights common in European
   centers, 50% of Nafplio's roofs, 63% of Siena's and 79% of central Paris's were flat.
4. **Clay tile was tan.** The Mediterranean roof palette was `#b58e73` and `#9c7664`: a dusty
   beige at 58% lightness, outside the guide's own pitched-roof band.
5. **Fourteen families covered the world.** One family (stucco under grey standing-seam metal)
   stood for Mexico, the Andes, Brazil, the Caribbean and all of Africa south of the Sahara;
   one for France, Germany, Russia and Central Asia. Each family had one wall material and one
   roof material, so a street varied in color only. Brick shared the siding's texture scale and
   drew bricks two and a half times too tall.
6. **Irregular plans could not take a pitched roof.** Only rectilinear footprints decompose into
   ridged wings. Others got one sloping plane under 400 m² and a flat roof over it; a courtyard
   block or a plan wider than a ridge spans went flat too. 43% of Siena's footprints and 35% of
   central Paris's are not rectilinear.
7. **Rows were roofed as detached houses.** Nothing knew that footprints touched: 80% of Ronda's
   buildings, 73% of Delft's and 89% of Boston's share a wall with a neighbour, and 20–38% of
   all wall edges in those towns are party walls. Each house drew windows on them, hipped its
   roof down onto its neighbours, and ran its ridge along its own long side.
8. **A place of worship was one building.** Every church, mosque and temple was a stone nave
   under a slate gable, and only when its footprint was at least 180 m² and carried the POI's
   own id. The basemap gives the religion (`kind_detail`); nothing read it.
9. **Slender towers were offices.** Any building over 35 m took the glass-and-panel tower
   style, a 50 m² bell tower included.
10. **Chimneys everywhere, nothing else on a roof.** Every house style carried the same brick
    chimney, in Fiji as in Yorkshire; roof terraces were bare.

## What changed

- **Every building keeps its region.** Each regional profile ends in rules for footprints the
  map neither types nor puts on labelled land: small ones are its houses, a row is its row
  houses, large or tall ones its flats or its commercial blocks. Nothing leaves the family for
  want of a land-use polygon.
- **Twenty-seven families, nine uses.** The world's envelopes are bound to 27 construction
  families in place of 14 (see the table below), and three new sub-regions sit above their
  countries: the Cyclades (whitewashed flat roofs, unlike the tiled mainland), Mediterranean
  France (Roman tile, not slate) and the North American Northeast (brick rows and clapboard). A
  family lists several wall and roof materials, each with its own palette and texture scale, so
  a street mixes brick, render and board at their true course sizes.
- **Roofs follow the tradition and the use.** Clay tile is terracotta. Where a town's larger
  buildings are built like its houses (`urban: 'traditional'`), flats, shops and civic
  buildings take the family's walls and keep a pitched roof through the height those roofs were
  built to: four storeys of brick under slate in Britain, eight under a mansard in France.
  Traditions of flat roofs (the Maghreb, the Gulf, South Asia, the Cyclades) are flat throughout.
- **A hipped roof for any outline.** `roof.fallback: 'hipped'` covers a footprint no ridge fits
  with slopes rising from every wall, courtyard walls included, to a level deck. Irregular
  plans, courtyard blocks and broad halls keep their neighbours' roof; with a steep slope and a
  low deck it is a mansard on any plan.
- **Party walls.** The Earth adapter probes each outline edge for a neighbour's footprint on its
  far side. Shared walls take no windows, doors, trim or storefronts; the building is labelled
  `attached` when it gives a fifth of its outline to neighbours, which selects the family's row
  house; and a pitched roof in a row is gabled with its ridge turned to the row
  (`roof.partyRidge`): eaves to the street in Britain, France and the Mediterranean, a gable
  to the street in the Low Countries, Germany and Scandinavia.
- **Shops keep their buildings.** Outside the regions that build shops as store shells (North
  America, the Southwest, and the neutral fallback), a business gives its building a frontage
  and a sign and leaves the building its region's, unless it stands free on retail land, is a
  catalog chain's own building, or covers 600 m². A lodging, museum, theatre, library or civic
  POI takes over the exterior only of a building large enough to be one.
- **Places of worship by religion.** A place of worship takes its family's `worship` style (its
  region's walls and roof, tall narrow windows) and a crown from its religion: a dome on a drum
  for Orthodox and Oriental churches, a tower under a spire or a belfry for Western ones, a dome
  and a minaret for a mosque, a stepped tower for a Hindu or Jain temple. Chapels down to 25 m²
  are recognized, and so is a hall-sized building with a place of worship's point and no shops
  in it.
- **Up close.** A share of each family's houses has a porch: a step, two posts and a canopy
  (44 vertices). Shutters and door leaves are painted one of the family's colors (Aegean blue,
  Mediterranean green, Baltic white) instead of the trim darkened. Chimneys stand only where
  winters have them, and roof terraces carry water tanks or solar heaters (two new box models,
  instanced, near detail only).
- **Slender towers stay masonry.** The tower style needs a 250 m² floor plate, and in
  traditional families starts at 50 m or fifteen storeys.

| Family | Regions | Walls | Roofs |
| --- | --- | --- | --- |
| `north_american` | North America, Pacific Northwest | Lap siding, some shingle and brick | Asphalt shingle |
| `northeastern` | US Northeast, lower Great Lakes | Brick, clapboard | Asphalt, slate |
| `southwestern` | US Southwest | Stucco | Mostly flat, some tile |
| `northern` | Nordic countries, Iceland, Baltics | Painted board, render | Dark tile, sheet |
| `atlantic` | Britain, Ireland | Brick, render, sandstone | Slate, brown tile |
| `lowland` | Low Countries | Dark brick | Red and dark pantile |
| `french` | France | Limestone, cream render | Slate, zinc, mansards in town |
| `continental` | Germany, Alps, Eastern Europe | Pastel render, some brick | Steep red clay tile |
| `east_slavic` | Russia, Central Asia, Caucasus | Painted board, brick | Painted sheet |
| `mediterranean` | Italy, Iberia, Greece, Adriatic, Anatolia, southern France | Warm render, limestone | Terracotta |
| `aegean` | Cyclades | Limewash | Flat |
| `arid` | Maghreb, Iran, Arabia, Nile | Sand and rose render, adobe | Flat |
| `levantine` | Levant | Limestone | Mostly flat |
| `tropical_masonry` | West, East and Central Africa, Madagascar | Render, earth | Corrugated sheet |
| `south_african` | Southern Africa | Render, brick | Tile, sheet |
| `tropical_timber` | Pacific islands, Caribbean | Painted board | Corrugated sheet |
| `latin` | Mexico, Central America, Colombia | Painted render | Flat, clay tile, sheet |
| `andean` | Peru, Bolivia, Ecuador | Whitewash, adobe, brick | Clay tile, sheet |
| `brazilian` | Brazil | White and pastel render | Clay tile |
| `southern_cone` | Argentina, Uruguay, Paraguay | Render, brick | Flat, tile |
| `east_asian` | Japan | Render | Grey tile |
| `sinic` | China, Korea, Taiwan | Render, grey brick | Flat, grey tile |
| `south_asian` | South Asia | Painted render | Flat |
| `southeast_asian` | Southeast Asia, Philippines | Yellow and pastel render | Clay tile, sheet |
| `australian` | Australia | Brick, weatherboard | Terracotta and concrete tile, sheet |
| `oceanian` | New Zealand, Chile, remote islands | Weatherboard | Corrugated sheet |
| `neutral` | Unclassified | Render | Tile |

## Measured

Share of buildings in a regional style, and share of flat roofs, on the same tile before and
after:

| Town | Buildings | Regional | Flat roofs | Material groups |
| --- | --- | --- | --- | --- |
| Nafplio, Greece | 531 | 67% → 98% | 50% → 3% | 19 → 13 |
| Mykonos, Greece | 958 | 81% → 99% | 18% → 100% | 19 → 14 |
| Siena, Italy | 1,153 | 79% → 90% | 63% → 24% | 21 → 17 |
| Paris (4e), France | 948 | 84% → 97% | 79% → 16% | 19 → 17 |
| Delft, Netherlands | 3,102 | 88% → 99% | 24% → 5% | 20 → 14 |
| Bergen, Norway | 525 | 54% → 94% | 65% → 33% | 21 → 17 |
| Fes, Morocco | 242 | 0% → 99% | 13% → 100% | 17 → 10 |
| Yazd, Iran | 94 | 0% → 97% | 55% → 100% | 17 → 10 |
| Jaipur, India | 743 | 0% → 99% | 12% → 100% | 18 → 11 |
| Hoi An, Vietnam | 9,232 | 20% → 100% | 6% → 17% | 23 → 18 |
| Nairobi, Kenya | 3,549 | 5% → 100% | 5% → 4% | 17 → 15 |
| Cusco, Peru | 1,041 | 74% → 95% | 30% → 29% | 23 → 19 |
| Boston, USA | 1,704 | 8% → 96% | 23% → 50% | 24 → 24 |
| Melbourne, Australia | 1,928 | 20% → 96% | 31% → 18% | 22 → 19 |

Siena's remaining flat roofs come from its mapped heights (a median of 30 m in a town of
four- and five-storey houses), which push its blocks past the pitched limit. Boston's rise is
its four-storey brick rows, which are flat-roofed.

Fewer material groups means fewer draws: a town now uses its family's materials instead of
those of two or three unrelated fallback styles. Generation time fell on most tiles (Nafplio
982 → 543 ms, Hoi An 2,093 → 1,045 ms in Node) because party walls no longer build facades.

What the detail budget reaches, on real tiles with interiors on (buildings a walker can enter,
at the 320,000-vertex WebGL budget and the 900,000 one):

| Tile | Before | After |
| --- | --- | --- |
| Wallingford, Seattle | 93 / 449 | 81 / 428 |
| Capitol Hill, Seattle | 44 / 216 | 38 / 211 |
| Downtown Seattle | 25 / 64 | 29 / 77 |
| Sammamish | 115 / 418 | 111 / 413 |
| Paddington, Sydney | 75 / 367 | 64 / 582 |
| Gion, Kyoto | 0 / 137 | 0 / 126 |
| Old Delhi | 40 / 292 | 35 / 292 |

House districts pay 3–15% at the compact budget and up to 8% at the full one; downtown and
terrace districts gain. Toggling the additions one at a time on the Wallingford tile (81
buildings at the compact budget) shows where it goes: without party walls it reaches 80,
without porches 82, and with the flat fallback in place of deck roofs 85. The rest is
classification: buildings that were cheap generic boxes are now their region's flats and
commercial blocks, with more windows. Paddington's terraces, once 393 generic houses, now fit
the full budget whole. A walker's nearest-first queue, which decides what is detailed on foot,
is unchanged.

The pack holds 513 regional styles in place of 336 (646 styles in all, from 469). Validating
them at load takes about 0.3 s in Node with the documents already read, up from 0.2 s, once per
context (the page and each worker). The explorer's core style pack, which compresses its small
documents together, grows from 2.17 MB to 2.35 MB.

## December 2026: architectural styles by city

The families say what a region's houses are made of. They had nothing to say of its town centres:
a downtown block in Milan, Dublin or Oslo was the family's wall with punched windows, five storeys
of it, where the street has giant orders, pedimented windows, rusticated arcades and balustrades.

**What was added.**

- An ornament kit in the worldgen kernel (`facade.details.ornament`): window heads, arches,
  arcades and shopfronts, rustication, quoins, giant orders, belts, cornices with dentils,
  modillions or brackets, balustrades, pediments, porticos, shaped gables, dormers, oriels, iron
  and stone balconies, piers, sun screens, portals and corner turrets, fitted to the bays and
  storeys a building has.
- 86 styles made with it (`content/ecology/source/architecture-styles.mjs`), from the Italian
  palazzo, the classical exchange, Haussmann, Gründerzeit and Georgian to Art Deco, panel housing,
  Brutalism, the glass tower, the medina house, the haveli, the Straits shophouse, the shikumen
  lane house and the Japanese pencil building.
- Where they stand and in what proportion (`architecture-mix.mjs`): 128 mixes for 176 cities and
  74 atlas regions, written to the regional catalog as `styleMixes` and `stylePlans`.
- A dense centre told from the map (`setting: "core"`), and the walls that face a street
  (`streetEdges`), so ornament is spent on the front and a court stays plain.

**What the proportions rest on.** The age of a place's buildings, times what was built in each
period. Ages come from the 2021 EU census for 32 mixes and the American Community Survey for 8; the
other 88 are judgements, marked `estimate` in the source. Which styles each period built is a
judgement everywhere: no survey counts buildings by style. Correct either in one place and
regenerate.

**Measured** on zoom-15 tiles of ten centres at High. Shares of all buildings: Paris 57%
Haussmann and 13% older French classical; London 28% Georgian and 15% Victorian terraces; Dublin 24%
Georgian, 12% Victorian terraces and 10% Edwardian baroque; Oslo 23% plain neoclassical and 22%
Gründerzeit; Edinburgh 43% tenements; Milan 26% Umbertine, 12% postwar and 11% classical exchange;
Vienna 28% Gründerzeit and 12% Ringstrasse palace; New York 34% brownstone rows and 13% Chicago
commercial; Singapore 53% shophouses; Tokyo 76% its family's own houses. What stays plain in the
European ones is mostly sheds and kiosks under 45 m². Every tile stayed in the vertex and material
budgets it had. A detailed building costs 0.9 to 1.7 times what it did, so at one budget fewer are
detailed (Dublin 233 to 176, London 113 to 88, Paris 74 to 63, Singapore 103 to 92, New York 63 to
54, Milan 96 to 94). In the explorer, the minute after opening on central Milan built 76 tiles with
the styles and 71 without. The regional catalog grew from 100 KB to 139 KB compressed.

**Rules worth keeping.**

- A row is drawn whole or not at all. A front whose columns or fins stop half way reads as broken;
  one without them reads as plain. Members that do not all fit are set wider apart first.
- Density alone does not make an old centre: Tokyo's suburbs are as built-up as Milan. Party walls,
  storeys and size tell them apart.
- A use moves into its city's architecture. A bank, a hotel or a ministry took one worldwide
  exterior before; only stations, malls, halls and the like still do.

**Still open.** Mapped roof shapes and construction dates are not in the basemap, so a street's
period is a draw, not a fact, and neighbours of one real terrace may differ. A distant building shows its style's
color and roof, not its ornament.

## December 2026: the other continents

The pass above was judged in ten centres, eight of them in Europe or New York. This one asked the same question
everywhere else: is a building in the middle of Lagos, Lima or Hyderabad built like the city's?

**Method.** One zoom-15 basemap tile of 142 centres outside Europe, run through the Earth adapter at
High in Node, before and after, counting the style each building is given. *Plain* is the share left to
the region's ordinary houses and blocks. A list of the 547 cities outside Europe with a million people
(GeoNames) was held against the places the catalog knows. Nineteen centres were then looked at in the explorer.

**What was wrong.**

1. **483 of those 547 cities had no entry of their own.** They read a table written for their region,
   countryside included, and that said mostly *plain*: 99% in Bamako, 91% in Old Delhi and
   Kinshasa, 88% in Jeddah.
2. **A centre was found only where the map was full.** The basemap has few of Old Delhi's or
   Dakar's buildings, so the ground did not read as built up, and the plots invented to fill it were
   the region's plain houses whatever the city, in Dakar mostly bungalows behind garden walls.
3. **A slim tower took a low style.** Hong Kong had arcaded shophouses of thirty floors: a style had no
   height it was built to.
4. **Blocks of flats were read as in Europe.** In Seoul, Istanbul or São Paulo the ordinary block of nine
   storeys or more is a tower among others.
5. **Styles were missing**, most of them outside Europe.
6. **Five faults of the first pass, in every city, Europe's included.** A style that named one
   material in two sets of colors (red brick and yellow) was drawn only in the last set: 66 of
   the 86 styles, so Chicago had no red brick and London's terraces were of one color. The door of a
   house two windows wide stood in the middle and took both ground-floor windows, or the bay. A front narrower
   than its style's bay had no window at all. A front of an odd number of bays had a pilaster at
   one end and none at the other. And on a slope, or on rough elevation data as in Cairo, the shops and
   arcades stood at the building's level floor, up to three storeys above the street.

**What was added.**

- 18 styles, 104 in all: San Francisco's bay Victorians, New England's triple-deckers, Montreal's plexes,
  Toronto's bay-and-gables, Pueblo revival, Lima's box balconies, Valparaíso's painted sheet, Andean brick, the
  brick-filled concrete frame, Curaçao's gables, the Red Sea roshan house, Armenian tuff, the
  Soviet sun screen, the Tibetan house, the Dutch Indies house, the tong lau, and two residential towers (the
  estate slab and the balcony tower). Thirteen regional houses the pack already had now stand in
  town rows as well, among them Cartagena's, the Newari, Malagasy, Ethiopian and Bhutanese houses and the
  Brazilian sobrado.
- 101 groups of cities (`architecture-mix-cities.mjs`), 789 places; 1,004 with the first pass's.
  Each has a `centre`, inside which it is downtown whatever the map shows, and unmapped lots there
  are built in the city's styles at their height, in rows on the street.
- The storeys each style was built to, and a plan for regions where flats are towers.
- The five faults above, put right in the generator and the kernel.

**Measured** (medians over each region's centres):

| Region | Centres | Buildings read as a centre | Plain |
| --- | --- | --- | --- |
| Africa | 23 | 50% → 100% | 79% → 27% |
| Middle East and Iran | 14 | 45% → 100% | 62% → 19% |
| Caucasus, Central Asia, Siberia | 12 | 40% → 100% | 51.5% → 25% |
| South Asia and the Himalaya | 12 | 64.5% → 100% | 76.5% → 16% |
| Southeast Asia | 12 | 84.5% → 100% | 48.5% → 13.5% |
| East Asia | 15 | 72% → 100% | 59% → 11% |
| Australia, New Zealand, Pacific | 9 | 90% → 100% | 34% → 15% |
| United States and Canada | 19 | 82% → 100% | 30% → 14% |
| Latin America and the Caribbean | 26 | 70% → 100% | 51% → 13% |

Over all 142 the plain share went from 55.0% to 16.0%. What leads now, as a share of all buildings on the
tile: Armenian tuff 55% in Yerevan, Malagasy highland houses 68% in Antananarivo, Newari
houses 69% in Kathmandu, roshan houses 34% in Jeddah, tong lau 47% in Hong Kong with
68% of its towers estate slabs, mid-rises 51% in Osaka, villas 31% in Seoul,
havelis 29% in Old Delhi, bay Victorians 53% in San Francisco, plexes 56% in
Montreal, Pueblo revival 84% in Santa Fe, box-balcony houses 29% in Lima, painted sheet
55% in Valparaíso, arcades 49% in Havana and gables 73% in Willemstad.

The most still plain (percent): amman 99, denpasar 61, marrakesh 59, muscat 55, samarkand 47, asuncion 43, jeddah 41, accra 40, damascus 40, lagos 38, khartoum 37, nairobi 35, bamako 35, honolulu 35. Some of these are right: Amman's plain family is its limestone blocks,
and the Marrakesh tile is the new town, outside the medina. The rest are towns whose ordinary streets are low plain houses.

**What it costs.** Against the regions' plain houses alone, one vertex budget details fewer buildings: Old Delhi 485 to 148,
Jeddah 223 to 155, Hong Kong 86 to 68, São Paulo 74 to 61, Lima 141 to 128, Milan 96 to 93, London 113 to 89. At the
smallest budget São Paulo's tile, which had 28 detailed buildings, has none: its blocks are drawn with more
storeys. The regional catalog grew from 139 KB to 176 KB compressed.

**What the proportions rest on.** Ages are American Community Survey for 19 groups in the United States and
the EU census for the 32 in Europe; the other 179 are judgements, marked `estimate`. No open census of building
ages was found and read for a country outside those two, which is the first thing to correct. City positions are
OpenStreetMap's (ODbL), populations GeoNames' (CC BY 4.0).

**Rules worth keeping.**

- A front starts at its street. Wherever the building's level floor is, its shops and its door belong at the pavement.
- A share of blocks is a share of whole streets. A few percent of yards in a downtown is not a garden here and
  there but one street that has nothing else.
- A town the map has no buildings for still has a middle. Give a listed city a `centre` rather than wait for
  the map to look dense.

**Still open.** The footway in front of invented rows is reserved but not drawn, so in Dakar and Old Delhi they
stand on bare ground. All the rows of one invented block are of one style. 94 of the 547 cities still read their
region's table, 79 of them in China; Srinagar, which has houses of its own kind, is the one most worth adding. The
ages outside Europe and the United States need census tables of their own.

## Still open

Ordered by what a viewer would notice first.

1. **None of this has been seen in the Earth view outside five regions.** The explorer has no
   Mediterranean, European, African or Latin American package. The palettes are in band and
   plausible in the preview; they need frames under the Earth rig, and a region package or two
   (a Greek town, a brick terrace town, a medina) to take them in. Done since through the
   hosted world terrain: see the [world survey review](WORLD-SURVEY-REVIEW.md), which moved
   the clay tile and stone palettes.
2. **Families are countries wide.** Naples and Lisbon share a palette; Kerala and Sri Lanka get
   Delhi's flat roofs; Lima gets the highland's tile; the churches of Poland get spires and
   those of Romania too. More sub-regions cost a rectangle and a family each.
3. **Mapped heights are trusted.** Siena's data makes half its center 30–100 m tall. A check
   against the neighbours' heights, or a cap by footprint, would catch it. The world survey
   pass bounds guessed heights by the neighbours' and draws slender mapped towers as shafts;
   a mapped height is still believed.
4. **Deck roofs are level on top.** A true straight skeleton would bring an irregular plan's
   slopes to ridges. From the street the deck is hidden; from the air it reads as a flat
   terracotta patch in the middle of a roof.
5. **A long footprint is still one building.** Party walls make rows of mapped houses read as
   rows; a terrace mapped as one outline is still roofed as one shed (visual review item 23).
6. **Doors face the longest free wall, not the street,** as before (ground-level review item 3).
   Party walls at least rule out the shared ones.
7. **Windows are one texture per family.** Sash, casement, shuttered and arched openings would
   each be a shared window graph and a material group.
8. **Crowns are five forms.** No onion dome, pagoda, stupa, twin towers or crossing lantern; a
   Buddhist temple and a synagogue are told by their walls and roof alone.
9. **Roof furniture is two models,** on flat roofs only. Chimney pots on a terrace, solar
   heaters on a tiled slope and satellite dishes would need a sloped anchor.
10. **The regional content repeats itself.** Each of 27 profiles lists the 120 explicit
    precedent rules ahead of its own (1.0 MB of JSON, 58 KB gzipped); a shared rule prefix in
    the format would shrink it tenfold. Facade variants are whole style documents; made a
    parameter of the rule that selects them, they would cost nothing to ship.
11. **Mapped roof shape, color and material** remain unread: the Protomaps basemap does not
    carry them (visual review item 22).

## Cost rules

- A family's materials are draws. Each wall or roof material a family adds is a material group
  in every batch that holds one of its buildings; the finest tiles admit 24 at High and 16 at
  Balanced. Three wall materials and two roofs is the working limit.
- A style is a document to download and validate at load. Homes, flats, shops and towers come
  in three facade rhythms; sheds, barns, civic buildings and places of worship in one. That is
  19 documents a family and 513 in all; a new family adds 19, about 7 KB of pack and 6 ms of
  validation.
- Party walls are the cheapest detail there is: they remove geometry, and generation time with
  it. Anything that reads the neighbours (a continuous cornice, a shared ridge) should start
  from them.
- A deck roof is four vertices a wall and a cap, where a flat roof is the cap alone. It is the
  costliest of this pass's additions in a house district, and still worth it where the roofs
  are the town.

## Reproduction

In the engine repository, with the packages built:

```sh
node content/ecology/source/build-architecture.mjs          # regenerate the regional styles
node packages/worldgen-earth/scripts/generate-structure-atlas.mjs
node packages/tooling/dist/cli.mjs worldgen preview --pack content/worldgen --batch town.batch.json --out town.png
```

A town's batch comes from decoding its zoom-15 tile with `createProtomapsTerrainMvtDecoder`,
adapting it with `semanticTileToBatch` and the shipped regional catalogs, and writing the
buildings near a point as a `molen/worldgen-batch@1` document.

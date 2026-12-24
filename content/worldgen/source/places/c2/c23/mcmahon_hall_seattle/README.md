# McMahon Hall, Seattle — mcmahon_hall_seattle

Brutalist 1965 residence hall by Kirk, Wallace, McKinley and Associates on the University of Washington North Campus hillside: two 11-storey board-formed concrete towers on the mapped stepped plan, joined at a lobby core that two covered concrete footbridges reach from Little Canoe Channel Northeast at the third floor. Heavy concrete panels, recessed windows, projecting balcony trays and a thin dark eave distinguish the towers. A low commons wing with a roof patio fills the downhill east side.

![Molen preview](preview.png)

Built by `content/worldgen/source/places/c2/c23/mcmahon_hall_seattle/models/generate-mcmahon-hall.mjs` with the shared emitter
`packages/worldgen/scripts/place-master-emitter.mjs`: 9805 triangles,
6 materials, no embedded bitmaps. The runtime asset is `molen.worldgen.structure.mcmahon_hall_seattle`; its runtime
levels come from the landmark LOD generator after import.

## Frame

`footprint.json` holds the mapped outlines this recipe follows, already in the model frame: +X
along heading 0.023422 rad from the anchor [-122.303794, 47.658175], +Y up from the
ground there (42.76 m). The placement in
`content/earth/source/placements` uses the same anchor and heading.

## Dimensions

- Plan: OSM way 30922162 (McMahon Hall, 1965), mapped as Protomaps building 35184403010994 in two tile pieces; covered footbridges OSM ways 608469477 and 608469478 and the covered gallery 608469479 behind them (https://www.openstreetmap.org/way/30922162)
- An 11-story residence hall built in 1965; clusters of rooms share a living room, bathroom and balcony (https://hfs.uw.edu/live-on-campus/undergraduate-housing/mcmahon-hall/)
- Kirk, Wallace, McKinley and Associates, 1965 (AIA Seattle Honor Award 1966); exposed concrete structure and facade; all clusters have balconies, many facing east to Lake Washington (https://www.sosbrutalism.org/cms/19037765)
- A North tower and a South tower, each of 11 floors of clusters (https://en.wikipedia.org/wiki/Housing_at_the_University_of_Washington)
- Board-formed Brutalist concrete; two joined towers; balconies extending like trays or drawers; covered concrete entry bridges spanning the sloping site; lower floors among trees (https://sah-archipedia.org/buildings/WA-01-033-0085-15)
- Ground from the region DEM (footprint.json): Whitman Court at the bridge ends 6.3 to 7.3 m above the ground at the anchor, the east service drive about 4.7 m below it (footprint.json)
- The fixed elevation uses registered USGS bare earth and the paved north approach along Little Canoe Channel Northeast. Both covered walks slope up to the shared gallery. See placement-report.json for the measured street and deck levels. (content/earth/source/placements/c2/c23/seattle.mcmahon-hall.json)

## Limitations

- Storey heights are estimated (3.5 m for the two hillside floors, 2.9 m above); the third floor at the bridge level is inferred from the mapped bridges and the DEM.
- The ground falls about seven metres below the bridges. The Seattle site uses USGS 3DEP King County 2021 bare earth registered to the sidewalk levels. Terrain beyond the surveyed patch and the exact transition under each abutment are approximate.
- The east faces of the towers are not mapped above the commons wing: their cluster bays, and the place and depth of each balcony, are a deterministic stand-in pattern, not a survey.
- The commons wing is modelled as two levels (dining below, lounges above) with a roof patio, from its footprint, the slope and the basement dining room; its height is estimated.
- Upper punched windows, recessed divisions, dark eaves and solid board-formed panels are simplified from the open 2016 and 2020 exterior photographs by Joe Mabel. Stair shafts and penthouses are estimated; the Halprin landscape and trees are not modelled.
- Original deterministic geometry from mapped footprints, published dimensions and general knowledge of the building; not a survey, photogrammetric reconstruction or replica of any third-party model. No photographs or generated bitmaps are embedded.

## Rebuild

```sh
node content/worldgen/source/places/c2/c23/mcmahon_hall_seattle/models/generate-mcmahon-hall.mjs          # add --check to verify
```

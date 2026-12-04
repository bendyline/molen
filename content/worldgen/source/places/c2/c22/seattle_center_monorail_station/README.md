# Seattle Center Monorail Station — seattle_center_monorail_station

The Seattle Center terminal of the 1962 Alweg monorail, raised over the south end of Next 50 Plaza between the Armory and MoPOP: three platforms in the Spanish solution (side platforms north and south of the two guideway beams, a centre platform between them) whose edges follow the mapped tracks to their buffer stops, joined across the west end by a concourse at platform level; a white folded-plate canopy on thin round steel columns over the mapped station; a broad three-flight stair and a glass lift from the plaza to the concourse; open concrete bents under the platforms that carry the beams on their cross girders; clear glass guards, yellow edge strips, benches, a ticket booth at the stair foot and a red SEATTLE CENTER sign over the stair head.

![Molen preview](preview.png)

Built by `content/worldgen/source/places/c2/c22/seattle_center_monorail_station/models/generate-seattle-center-monorail-station.mjs` with the shared emitter
`packages/worldgen/scripts/place-master-emitter.mjs`: 3050 triangles,
7 materials, no embedded bitmaps. The runtime asset is `molen.worldgen.structure.seattle_center_monorail_station`; its runtime
levels come from the landmark LOD generator after import.

## Frame

`footprint.json` holds the mapped outlines this recipe follows, already in the model frame: +X
along heading 0.023711 rad from the anchor [-122.3499964, 47.6212345], +Y up from the
ground there (40.13 m). The placement in
`content/earth/source/placements` uses the same anchor and heading.

## Dimensions

- Plan: the mapped station 35184533698265 (OSM way 161609433, layer 3) gives the canopy and the frame; tracks 35184767044738 and 35184767044787 (OSM ways 394955906 and 394955955) end at buffer stops at x = 6.13 and 6.70 and continue east as the bridge 35184376843890 (OSM way 4755058); the mapped platforms 333355314, 333355315 and 333355317 run to x = 52.4–53.8; the Seattle Monorail Concourse (OSM 637649471) lies across the west end (footprint.json)
- Beam running surface at world 45.80 m (model 5.67 m above the origin at 40.13 m), platforms at beam top + 0.95 = 6.62 m with edges 1.60 m from the track centrelines; beams 0.90 x 1.50 m drawn by the host, carried here on bent caps at beam top - 1.50 every 10.35 m or less; train envelope 1.60 m either side of a track from beam top - 1.30 to + 3.40 kept clear; platform edge from 2 m to over 45 m back from each beam end (Molen World Explorer monorail contract (content/earth/source/placements/c2/c22/seattle.monorail-seattle-center.json guideways))
- Opened March 24, 1962 for the Century 21 Exposition; an elevated straddle-beam (Alweg) line of 0.9 miles with no intermediate stops; the Seattle Center station is elevated above the south end of Next 50 Plaza and has three platforms in the Spanish solution, two side platforms for alighting and a centre platform for boarding; trains are 37 m long and 3.12 m wide (https://en.wikipedia.org/wiki/Seattle_Center_Monorail)
- Ground from the region DEM: 40.13 m on the concourse, 40.16 m at the stair foot, 39.42 m at the plaza door of the lift (39.28 m at its north-west corner), falling to about 38.1 m under the north-east platform ends and rising to about 41 m under the south platform (footprint.json)

## Limitations

- The station is a medium-fi rendition, not a survey: the folded-plate canopy, its column grid, the concourse depth, the stair (three flights of 14 leaning risers from the plaza on the station axis), the glass lift at the north-west corner and the ticket booth are designed to the mapped outline and the shared monorail contract rather than taken from drawings or photographs.
- Platform edges follow the mapped track lines at 1.60 m, not the mapped platform polygons, which stand about 2 m off the tracks; the centre platform tapers from 6.9 m at the concourse to 3.3 m at its east end, as the mapped tracks converge.
- The maintenance base under the real platforms is left as an open structure of bents; the 2027 renovation (accessible entrance, platform screen doors, extended roof) is not shown.
- Columns run 3 m below the origin so they meet the drawn ground anywhere under the station; the stair foot ends in a ramped toe 0.65 m deep to meet the plaza within that tolerance.
- Original deterministic geometry from mapped footprints, published dimensions and general knowledge of the building; not a survey, photogrammetric reconstruction or replica of any third-party model. No photographs or generated bitmaps are embedded.

## Rebuild

```sh
node content/worldgen/source/places/c2/c22/seattle_center_monorail_station/models/generate-seattle-center-monorail-station.mjs          # add --check to verify
```

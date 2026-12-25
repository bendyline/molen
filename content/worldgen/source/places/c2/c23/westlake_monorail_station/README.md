# Westlake Center Monorail Station — westlake_monorail_station

The southern terminal of the Seattle Center Monorail at the third floor of Westlake Center. The two guideway beams run over the Fifth Avenue sidewalk 2.25 m apart and end in a gray concrete pylon near Pine Street. Its octagonal head carries two round lamps and a round blue and black MONORAIL sign, and blue letters run up its shaft. A white ribbed canopy curves up from the mall over the open track and hangs from white trusses. The platform lies in the mall front, over two storeys of dark windows between pale piers. A glass stair and lift tower stands at the corner of Fifth and Pine.

![Molen preview](preview.png)

Built by `content/worldgen/source/places/c2/c23/westlake_monorail_station/models/generate-westlake-monorail-station.mjs` with the shared emitter
`packages/worldgen/scripts/place-master-emitter.mjs`: 4313 triangles,
8 materials, no embedded bitmaps. The runtime asset is `molen.worldgen.structure.westlake_monorail_station`; its runtime
levels come from the landmark LOD generator after import.

## Frame

`footprint.json` holds the mapped outlines this recipe follows, already in the model frame: +X
along heading 2.125528 rad from the anchor [-122.33679, 47.611857], +Y up from the
ground there (36.37 m). The placement in
`content/earth/source/placements` uses the same anchor and heading.

## Dimensions

- Plan: the mapped station strip 35184705444144 (OSM way 333355312, layer 1) gives the frame; the monorail 35184665712170 (OSM way 293623338) ends in two tracks 2.25 m apart at buffer stops at x = 0.03 and -0.18; the mapped platform 333355316 lies inside the Westlake Center mall part 35184408958146 (OSM way 36869314), whose Fifth Avenue front stands 1.73 m from the west track; the tower part 35184703395981 (OSM way 331307149) starts behind it at x = 36 (footprint.json)
- Beam running surface at world 45.60 m (model 9.23 m above the origin at 36.37 m), platforms at beam top + 0.95 = 10.18 m with edges 1.60 m from the track centrelines; beams 0.90 x 1.50 m drawn by the host, carried here on pier caps at beam top - 1.50 every 10 m and run on to the pylon at the south end; train envelope 1.60 m either side of a track from beam top - 1.30 to + 3.40 kept clear; both platform edges run from 1.4 m past the beam ends to 46.3 m along them (Molen World Explorer monorail contract (content/earth/source/placements/c2/c23/seattle.monorail-westlake.json guideways))
- The Westlake Center terminal is on the third floor of the mall and has a direct elevator to street level; the tracks narrow into gauntlet tracks 4 to 5 ft apart, so only one train uses the station at a time; the southern terminal moved from its location over Pine Street into Westlake Center in 1988; trains are 37 m long and 3.12 m wide (https://en.wikipedia.org/wiki/Seattle_Center_Monorail)
- Ground from the region DEM: 36.37 m at the west buffer stop, 36.55–36.70 m at the Fifth and Pine corner of the mall, falling to 35.34 m at the platforms north end (footprint.json)

## Limitations

- Pylon, sign, canopy, trusses and mall front follow two open photographs from the street, of 2009 and 2022. Their sizes are estimated from the 3.12 m wide train and the 2.25 m between the tracks; the sign is a simplified drawing of the emblem.
- The mapped mall front stands only 1.73 m from the west track, so the west platform lies inside the mall outline: the placement cuts the mall back to 4.6 m behind its front for the platform and the tower, and the model supplies the front below the platform and the mall wall with doors behind it.
- The 1.4 m walkway on the street side of the outer beam and the crossing behind the pylon are ours, not the station's: they let a rider leave a train on the outer beam. The real station reaches that train from the platform.
- The stair and lift tower at the Fifth and Pine corner is our own design; the real station is reached through the mall, whose interior is not modelled.
- Stair flights lean their risers back 45 degrees for the walker; the first flight starts with a ramped toe so it meets the drawn ground within 0.6 m of the DEM.
- Original deterministic geometry from mapped footprints, published dimensions and general knowledge of the building; not a survey, photogrammetric reconstruction or replica of any third-party model. No photographs or generated bitmaps are embedded.

## Rebuild

```sh
node content/worldgen/source/places/c2/c23/westlake_monorail_station/models/generate-westlake-monorail-station.mjs          # add --check to verify
```

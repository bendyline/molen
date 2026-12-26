/**
 * Emit the Westlake Center Monorail station master from westlake-monorail-station-model.mjs. The
 * placement (content/earth/source/placements/c2/c23/seattle.monorail-westlake.json) takes its
 * elevation, guideway, lift stops and building cutout from the model module's exports.
 */
import { emitPlaceMaster } from '../../../../../../../../packages/worldgen/scripts/place-master-emitter.mjs';
import {
  BEAM_TOP,
  buildWestlakeStation,
  ELEVATION,
  PLATFORM,
  smooth,
  surfaces,
} from './westlake-monorail-station-model.mjs';

await emitPlaceMaster({
  generator: import.meta.url,
  planId: 'westlake_monorail_station',
  title: 'Westlake Center Monorail Station',
  brief:
    'The southern terminal of the Seattle Center Monorail at the third floor of Westlake Center. The two guideway beams run over the Fifth Avenue sidewalk 2.25 m apart and end in a gray concrete pylon near Pine Street. Its octagonal head carries two round lamps and a round blue and black MONORAIL sign, and blue letters run up its shaft. A white ribbed canopy curves up from the mall over the open track and hangs from white trusses. The platform lies in the mall front, over two storeys of dark windows between pale piers. A glass stair and lift tower stands at the corner of Fifth and Pine.',
  surfaces,
  smooth,
  build: buildWestlakeStation,
  modules: ['westlake-monorail-station-model.mjs'],
  camera: { position: [-27, 9, 31], lookAt: [9, 7.5, -1] },
  dimensions: [
    {
      fact: 'Plan: the mapped station strip 35184705444144 (OSM way 333355312, layer 1) gives the frame; the monorail 35184665712170 (OSM way 293623338) ends in two tracks 2.25 m apart at buffer stops at x = 0.03 and -0.18; the mapped platform 333355316 lies inside the Westlake Center mall part 35184408958146 (OSM way 36869314), whose Fifth Avenue front stands 1.73 m from the west track; the tower part 35184703395981 (OSM way 331307149) starts behind it at x = 36',
      source: 'footprint.json',
    },
    {
      fact: `Beam running surface at world 45.60 m (model ${BEAM_TOP} m above the origin at ${ELEVATION} m), platforms at beam top + 0.95 = ${PLATFORM} m with edges 1.60 m from the track centrelines; beams 0.90 x 1.50 m drawn by the host, carried here on pier caps at beam top - 1.50 every 10 m and run on to the pylon at the south end; train envelope 1.60 m either side of a track from beam top - 1.30 to + 3.40 kept clear; both platform edges run from 1.4 m past the beam ends to 46.3 m along them`,
      source:
        'Molen World Explorer monorail contract (content/earth/source/placements/c2/c23/seattle.monorail-westlake.json guideways)',
    },
    {
      fact: 'The Westlake Center terminal is on the third floor of the mall and has a direct elevator to street level; the tracks narrow into gauntlet tracks 4 to 5 ft apart, so only one train uses the station at a time; the southern terminal moved from its location over Pine Street into Westlake Center in 1988; trains are 37 m long and 3.12 m wide',
      source: 'https://en.wikipedia.org/wiki/Seattle_Center_Monorail',
    },
    {
      fact: 'Ground from the region DEM: 36.37 m at the west buffer stop, 36.55–36.70 m at the Fifth and Pine corner of the mall, falling to 35.34 m at the platforms north end',
      source: 'footprint.json',
    },
  ],
  limitations: [
    'Pylon, sign, canopy, trusses and mall front follow two open photographs from the street, of 2009 and 2022. Their sizes are estimated from the 3.12 m wide train and the 2.25 m between the tracks; the sign is a simplified drawing of the emblem.',
    'The mapped mall front stands only 1.73 m from the west track, so the west platform lies inside the mall outline: the placement cuts the mall back to 4.6 m behind its front for the platform and the tower, and the model supplies the front below the platform and the mall wall with doors behind it.',
    'The 1.4 m walkway on the street side of the outer beam and the crossing behind the pylon are ours, not the station\'s: they let a rider leave a train on the outer beam. The real station reaches that train from the platform.',
    'The stair and lift tower at the Fifth and Pine corner is our own design; the real station is reached through the mall, whose interior is not modelled.',
    'Stair flights lean their risers back 45 degrees for the walker; the first flight starts with a ramped toe so it meets the drawn ground within 0.6 m of the DEM.',
  ],
});

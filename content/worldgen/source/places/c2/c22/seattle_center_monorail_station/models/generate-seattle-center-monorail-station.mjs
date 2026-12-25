/**
 * Emit the Seattle Center Monorail station master from seattle-center-monorail-station-model.mjs.
 * The placement (content/earth/source/placements/c2/c22/seattle.monorail-seattle-center.json)
 * takes its elevation, guideway and lift stops from the model module's exports.
 */
import { emitPlaceMaster } from '../../../../../../../../packages/worldgen/scripts/place-master-emitter.mjs';
import {
  BEAM_TOP,
  buildSeattleCenterStation,
  ELEVATION,
  PLATFORM,
  smooth,
  surfaces,
} from './seattle-center-monorail-station-model.mjs';

await emitPlaceMaster({
  generator: import.meta.url,
  planId: 'seattle_center_monorail_station',
  title: 'Seattle Center Monorail Station',
  brief:
    'The Seattle Center terminal of the 1962 Alweg monorail, between the Armory and MoPOP: three raised platforms along the two guideway beams, which end here at buffer stops. Black steel frames with curved arms carry a low roof of light corrugated metal, and a clear barrel vault with white ribs runs over each track. White mesh guards line the platforms, with a round white and blue ticket booth on the concourse and globe lamps past the roof. The red letters ALWEG MONORAIL stand on the south edge near the west corner. A broad stair and a glass lift lead up from the plaza to the concourse, and open concrete bents carry the platforms and the beams.',
  surfaces,
  smooth,
  build: buildSeattleCenterStation,
  modules: ['seattle-center-monorail-station-model.mjs'],
  camera: { position: [-34, 19, 44], lookAt: [12, 6, 0] },
  runtimeLodOverlay: {
    module: 'seattle-center-monorail-station-model.mjs',
    export: 'buildSkyline',
    errorMeters: 3,
    authoredLevels: {
      district: { export: 'buildDistrict', errorMeters: 0.8 },
      street: { export: 'buildSeattleCenterStation', errorMeters: 0.3 },
    },
  },
  dimensions: [
    {
      fact: 'Plan: the mapped station 35184533698265 (OSM way 161609433, layer 3) gives the canopy and the frame; tracks 35184767044738 and 35184767044787 (OSM ways 394955906 and 394955955) end at buffer stops at x = 6.13 and 6.70 and continue east as the bridge 35184376843890 (OSM way 4755058); the mapped platforms 333355314, 333355315 and 333355317 run to x = 52.4–53.8; the Seattle Monorail Concourse (OSM 637649471) lies across the west end',
      source: 'footprint.json',
    },
    {
      fact: `Beam running surface at world 45.80 m (model ${BEAM_TOP} m above the origin at ${ELEVATION} m), platforms at beam top + 0.95 = ${PLATFORM} m with edges 1.60 m from the track centrelines; beams 0.90 x 1.50 m drawn by the host, carried here on bent caps at beam top - 1.50 every 10.35 m or less; train envelope 1.60 m either side of a track from beam top - 1.30 to + 3.40 kept clear; platform edge from 2 m to over 45 m back from each beam end`,
      source:
        'Molen World Explorer monorail contract (content/earth/source/placements/c2/c22/seattle.monorail-seattle-center.json guideways)',
    },
    {
      fact: 'Opened March 24, 1962 for the Century 21 Exposition; an elevated straddle-beam (Alweg) line of 0.9 miles with no intermediate stops; the Seattle Center station is elevated above the south end of Next 50 Plaza and has three platforms in the Spanish solution, two side platforms for alighting and a centre platform for boarding; trains are 37 m long and 3.12 m wide',
      source: 'https://en.wikipedia.org/wiki/Seattle_Center_Monorail',
    },
    {
      fact: 'Ground from the region DEM: 40.13 m on the concourse, 40.16 m at the stair foot, 39.42 m at the plaza door of the lift (39.28 m at its north-west corner), falling to about 38.1 m under the north-east platform ends and rising to about 41 m under the south platform',
      source: 'footprint.json',
    },
  ],
  limitations: [
    'Roof, frames, vaults, guards, booth, lamps and sign follow open photographs of 2013 to 2026; their sizes are estimated from the mapped track spacing. The stair, the glass lift and the bents are designed to the shared monorail contract, which sets the platforms 6.62 m above the plaza. A photograph from the east shows the real platforms about 5 m above the yard; here it is 8 m.',
    'Platform edges follow the mapped track lines at 1.60 m, not the mapped platform polygons, which stand about 2 m off the tracks; the centre platform tapers from 6.9 m at the concourse to 3.3 m at its east end, as the mapped tracks converge.',
    'Left out: the three stairs at the east end, the fare gates of the concourse, the fences and gates along the tracks (the platforms stay open for boarding), the screens, and the walls and doors of the maintenance base under the platforms. The renovation of 2027 is not shown.',
    'Columns run 3 m below the origin so they meet the drawn ground anywhere under the station; the stair foot ends in a ramped toe 0.65 m deep to meet the plaza within that tolerance.',
  ],
});

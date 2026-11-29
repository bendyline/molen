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
    "The southern terminal of the Seattle Center Monorail on the third floor of Westlake Center, where the two guideway beams come down Fifth Avenue over the sidewalk as gauntlet track 2.25 m apart and end at buffer stops short of Pine Street: a U-shaped platform level wrapping the beam ends (a west platform set into the mall's Fifth Avenue front, an end concourse past the buffers and a narrow east platform over the curb lane, edges 1.60 m from the tracks), enclosed in glass between dark green-grey steel mullions under a shallow arched metal roof on arched ribs; the mall's shopfront and doors behind the west platform; concrete T-piers on the sidewalk carrying the beams and the east platform; a glass stair and lift tower at the mall's Fifth and Pine corner, its lift opening on the Fifth Avenue sidewalk and a switchback stair behind a lobby open to it; WESTLAKE CENTER lettered on a dark fascia along Fifth Avenue and toward Pine Street.",
  surfaces,
  smooth,
  build: buildWestlakeStation,
  modules: ['westlake-monorail-station-model.mjs'],
  camera: { position: [38, 24, 44], lookAt: [12, 6, -2] },
  dimensions: [
    {
      fact: 'Plan: the mapped station strip 35184705444144 (OSM way 333355312, layer 1) gives the frame; the monorail 35184665712170 (OSM way 293623338) ends in two tracks 2.25 m apart at buffer stops at x = 0.03 and -0.18; the mapped platform 333355316 lies inside the Westlake Center mall part 35184408958146 (OSM way 36869314), whose Fifth Avenue front stands 1.73 m from the west track; the tower part 35184703395981 (OSM way 331307149) starts behind it at x = 36',
      source: 'footprint.json',
    },
    {
      fact: `Beam running surface at world 45.60 m (model ${BEAM_TOP} m above the origin at ${ELEVATION} m), platforms at beam top + 0.95 = ${PLATFORM} m with edges 1.60 m from the track centrelines; beams 0.90 x 1.50 m drawn by the host, carried here on pier caps at beam top - 1.50 every 10 m; train envelope 1.60 m either side of a track from beam top - 1.30 to + 3.40 kept clear; both platform edges run from 1.4 m past the beam ends to 46.3 m along them`,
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
    'The station is a medium-fi rendition, not a survey: the enclosure, arched roof, end concourse, piers and the stair and lift tower at the Fifth and Pine corner are designed to the mapped outlines and the shared monorail contract rather than taken from drawings or photographs; the real station is reached mainly through the mall, whose interior is not modelled.',
    'The mapped mall front stands only 1.73 m from the west track, so the west platform lies inside the mall outline: the placement cuts the mall back to 4.6 m behind its front for the platform, the concourse and the tower, and the model supplies a shopfront below the platform and the mall wall with doors behind it.',
    'The east platform (2.0 m wide) overhangs the Fifth Avenue curb lane; it and both beams stand on T-piers on the sidewalk between the beams, so no support stands in the carriageway.',
    'Stair flights lean their risers back 45 degrees for the walker; the first flight starts with a ramped toe so it meets the drawn ground within 0.6 m of the DEM.',
  ],
});

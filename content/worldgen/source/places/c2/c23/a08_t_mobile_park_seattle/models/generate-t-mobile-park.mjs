/** Emits the T-Mobile Park master from t-mobile-park-model.mjs: spec, review scene, manifest, README. */
import { emitPlaceMaster } from '../../../../../../../../packages/worldgen/scripts/place-master-emitter.mjs';
import { buildMaster, surfaces } from './t-mobile-park-model.mjs';

await emitPlaceMaster({
  generator: import.meta.url,
  planId: 'A08',
  title: 'T-Mobile Park, Seattle',
  wikidataId: 'Q1193117',
  brief:
    'Retro ballpark on its SoDo block: a horseshoe of dark-green seat bands wrapping home plate in the south-west corner and the first- and third-base lines, a sun canopy and light towers on the upper deck, left-field bleachers under the big scoreboard, natural grass with a red-brown infield opening north-east toward downtown, a red-and-blond brick facade with arched bays and the home-plate rotunda, and the three-panel retractable roof parked open over the railway on exposed dark-green tri-chord trusses, tripod legs and its north and south runways.',
  surfaces,
  build: buildMaster,
  modules: ['t-mobile-park-model.mjs'],
  runtimeLodOverlay: {
    module: 't-mobile-park-model.mjs',
    export: 'buildSkyline',
    errorMeters: 4,
    authoredLevels: {
      district: { export: 'buildDistrict', errorMeters: 1.2 },
      street: { export: 'buildStreet', errorMeters: 0.4 },
      closeup: { export: 'buildCloseup', errorMeters: 0 },
    },
  },
  dimensions: [
    {
      fact: 'Plan: mapped OSM building 52776561141580 (outer ring), stands 35185823923355, steps 35185823923340-52, left-field bleachers 35185823923344, parked roof 35185823923353/54 and runways 35185823923342/43; field, warning track and infield from the mapped pitch and sand polygons',
      source: 'footprint.json',
    },
    {
      fact: 'Field: 331 ft left, 401 ft centre, 326 ft right, natural grass; home-plate entry rotunda at First Avenue South and South Atlantic Street (the south-west corner)',
      source: 'https://en.wikipedia.org/wiki/T-Mobile_Park',
    },
    {
      fact: 'Roof: three panels, panels 1 and 3 span 631 ft and panel 2 655 ft; 217 ft clear at second base with the centre panel highest, highest truss 275 ft; south runway 100 ft high, north runway 50 ft, lower to keep downtown views; tri-chord trusses with triangular downturned legs on eight-wheel trucks',
      source: 'https://www.djc.com/special/safeco/10053886.htm',
    },
    {
      fact: 'Retractable roof of about 9 acres stacks over the BNSF tracks east of the ballpark, partly over the right-field stands; skewed 8 degrees to suit the field',
      source: 'https://en.wikipedia.org/wiki/T-Mobile_Park',
    },
    {
      fact: 'Exposed steel painted dark green; facade of red and blond brick; four main entrances at the corners; home-plate rotunda',
      source: 'https://portal.djc.com/special/safeco/10053885.htm',
    },
    {
      fact: 'Centre-field scoreboard 56.7 ft high by 201.5 ft wide (2013); bleachers above left field below it',
      source: 'https://pcad.lib.washington.edu/building/4552',
    },
  ],
  limitations: [
    'Home plate, foul lines (5.5 deg off the grid) and the infield are fitted to the mapped infield sand; stand rakes, deck heights (lower bowl to 12 m, upper deck 20.5-35 m, canopy 39 m) and the bleacher level are estimated from the mapped heights and photographs.',
    'Seat tiers are stepped bands of about 1.1 m per row with aisle strips; concourses, suites, the Pen, bullpens and signage are reduced to plain masses, glazing and a dark screen.',
    'The parked roof is an interpretation: panel widths (62-66 m), stacking order and offsets are fitted to the mapped roof outline and the 8 deg skew; trusses are drawn as a few members per bay, and the runways as box girders with face lattice.',
    'The brick facade repeats one arched-bay rhythm on every side; gate canopies, team-store fronts and the parking garage south of Edgar Martinez Drive are not modelled.',
  ],
});

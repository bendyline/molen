/**
 * Seattle Central Library (OMA with LMN, 2004): five shifted platforms (staff, meeting, books
 * spiral, headquarters) and the in-between spaces (living room, mixing chamber, reading room)
 * wrapped in one faceted skin of glass under a diamond steel grid. Each skin plane spans
 * between two platform edges, so the model is a loft of plan sections, one per platform edge,
 * on the mapped block in footprint.json: +X runs along Fifth Avenue from Spring Street to
 * Madison Street, +Z faces Fourth Avenue, y = 0 is the Fourth Avenue sidewalk.
 */

import { emitPlaceMaster } from '../../../../../../../../packages/worldgen/scripts/place-master-emitter.mjs';
import { buildMaster, surfaces } from './library-form.mjs';

await emitPlaceMaster({
  generator: import.meta.url,
  planId: 'A04',
  title: 'Seattle Central Library',
  wikidataId: 'Q2531939',
  brief:
    'The 2004 OMA/LMN Central Library on the block between Fourth and Fifth Avenues, Madison and Spring Streets: a stack of shifted platforms wrapped in one faceted skin of glass under a light diamond steel grid. Two-storey storefront and a covered plaza under the cantilevered meeting platform on Fourth Avenue, the sloping living-room roof falling to Fifth Avenue, the books-spiral box cantilevered over Spring Street, the reading-room slopes, and the headquarters platform cantilevered over Fifth Avenue and Madison Street, with the core penthouse on the roof.',
  surfaces,
  modules: ['library-form.mjs'],
  runtimeLodOverlay: {
    module: 'library-form.mjs',
    export: 'buildSkyline',
    errorMeters: 2.9,
    authoredLevels: {
      district: { export: 'buildDistrict', errorMeters: 0.30 },
      street: { export: 'buildStreet', errorMeters: 0.25 },
    },
  },
  build: buildMaster,
  dimensions: [
    {
      fact: 'Plan: the mapped OSM building 35184409145274 (the block outline, with its chamfered corners) and its roof parts 35184830292122/26/28/31, which show the flat headquarters roof and the reading-room slopes toward Spring Street, Fourth Avenue and Madison Street',
      source: 'footprint.json',
    },
    {
      fact: '11 storeys, 185 ft (56.4 m) to the roof, 362,987 sq ft; address 1000 Fourth Avenue on the block bounded by Fourth and Fifth Avenues and Madison and Spring Streets; level 1 faces Fourth Avenue, level 3 faces Fifth Avenue',
      source: 'https://en.wikipedia.org/wiki/Seattle_Central_Library',
    },
    {
      fact: 'Diamond grid 4 ft wide by 7 ft tall (4 ft on a side); nearly 10,000 diamonds over about 130,000 sq ft of curtain wall; platforms from bottom to top: staff, living room, meeting, mixing chamber, four-level books platform, reading room, one-storey headquarters cantilevering up to 28 ft; 213 ft concrete core in the southwest quadrant',
      source:
        'https://enr.com/articles/29464-seattle-146-s-eccentric-145-book-behemoth-146-shatters-stereotypes',
    },
    {
      fact: 'Diamonds 7 ft tall at their tallest and 4 ft wide at their widest; the Fourth Avenue entrance sits beneath a large cantilevered section; the grade change between the entrances fits a staff level between the two public floors',
      source:
        'https://homepages.bluffton.edu/~SULLIVANM/washington/seattle/library/northandwest.html',
    },
    {
      fact: 'Platforms cantilever up to 52 ft; a diamond steel grid ties the platform trusses together and carries the curtain wall',
      source: 'https://www.mka.com/projects/seattle-central-library/',
    },
    {
      fact: 'Level 3 living room along Fifth Avenue reaches 50 ft in height; Books Spiral on levels 6 through 9',
      source:
        'https://spl.org/hours-and-locations/central-library/central-library-highlights/central-library-architecture',
    },
  ],
  limitations: [
    'Platform heights and plan offsets are read from street photographs (the Fifth Avenue elevation and the views from Fourth and Madison and Fifth and Spring) and the mapped roof parts; they are estimates, not survey levels.',
    'Every skin plane spans straight between two platform edges, so the folds are simplified: the V-shaped plane under the books platform at Fourth and Madison, the sloped columns at the Fifth and Spring corner and the headquarters bevel toward Madison Street are approximations.',
    'Glass is clear, mesh-laminated (light) or seen from below per plane; the scattered opaque diamonds and the interior (red floor, yellow escalators, books spiral) are not modelled.',
    'The original elevation archive places a depression under the block and Fifth Avenue. The geographic placement uses a local one-metre USGS grade and keeps the native road network. The door and sill profiles are exterior visualization estimates.',
  ],
});

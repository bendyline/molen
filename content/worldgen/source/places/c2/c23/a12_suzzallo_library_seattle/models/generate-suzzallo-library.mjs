import { emitPlaceMaster } from '../../../../../../../../packages/worldgen/scripts/place-master-emitter.mjs';
import { buildMaster, surfaces } from './suzzallo-form.mjs';

await emitPlaceMaster({
  generator: import.meta.url,
  planId: 'A12',
  title: 'Suzzallo Library, Seattle',
  wikidataId: 'Q7651462',
  brief:
    'Collegiate Gothic library on Red Square: the 1926 west wing with eleven tall pointed stained-glass windows between brick buttresses topped by terra-cotta figures and stone pinnacles, three west portals, a pierced cast-stone parapet, end oriels and a slate gable with copper cresting; the angled 1935 south wing in the same dress; and the 1963 concrete-and-glass east wing.',
  surfaces,
  modules: ['suzzallo-form.mjs'],
  runtimeLodOverlay: {
    module: 'suzzallo-form.mjs',
    export: 'buildSkyline',
    errorMeters: 3.0,
    authoredLevels: {
      district: { export: 'buildDistrict', errorMeters: 0.45 },
    },
  },
  build: buildMaster,
  dimensions: [
    {
      fact: 'Plan: the mapped OSM building 52776561088698 and its parts 35185476291734 (west wing), 35185476291733 (east wing) and 35185476291732 (lobby)',
      source: 'footprint.json',
    },
    {
      fact: 'Graduate Reading Room on the west front is 250 ft long, 52 ft wide and 65 ft high; its tall leaded windows hold 35 ft stained-glass panels',
      source: 'https://en.wikipedia.org/wiki/Suzzallo_Library',
    },
    {
      fact: 'Eleven 36 ft pointed-arch windows separated by brick and terra-cotta buttresses; 18 terra-cotta figures in niches atop buttresses capped with pinnacles; three cast-stone figures over the three west portals',
      source: 'https://lib.uw.edu/suzzallo/visit/tour',
    },
    {
      fact: 'Sandstone, precast stone, terra cotta and brick walls under a slate roof with copper decorative grillwork',
      source: 'https://sah-archipedia.org/node/79313',
    },
    {
      fact: 'West wing 1926, south wing 1935, modernist concrete-and-glass east wing 1963',
      source: 'https://en.wikipedia.org/wiki/Suzzallo_Library',
    },
  ],
  limitations: [
    'Eave, ridge and floor heights are estimated from the reading-room height and photographs; the mapped height (20 m) is a roof-line approximation.',
    'Window tracery is reduced to mullions and transoms; figures are blocky stand-ins at medium-fi scale; coats of arms are plain shields.',
    'The south wing is a straight 13.5 m wing on the mapped centreline; its end bays and the 1963 wing elevations are simplified.',
    'The separate Allen Library (1990) to the north is not part of this model.',
  ],
});

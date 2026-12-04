/**
 * Emit the Sutro Tower master from sutro-tower-model.mjs, with a hand-authored skyline level
 * (buildSutroTowerSkyline) that keeps the banded hourglass legs, the crossarm and the three
 * orange-topped masts within 1,000 triangles, and a hand-authored district level
 * (buildSutroTowerDistrict): automatic simplification of slender trusses loses them first, and
 * merges each leg's paint bands into one color.
 */
import { emitPlaceMaster } from '../../../../../../../../packages/worldgen/scripts/place-master-emitter.mjs';
import { buildSutroTower, surfaces } from './sutro-tower-model.mjs';

await emitPlaceMaster({
  generator: import.meta.url,
  planId: 'sutro_tower',
  title: 'Sutro Tower',
  wikidataId: 'Q650097',
  brief:
    "San Francisco's 977 ft TV and radio tower on Mount Sutro: three clad legs banded in aviation orange and white that lean in from a 150 ft triangle to a 60 ft waist at the third deck and splay out to the crossarm deck; X-bracing between triangular truss decks at about 55, 114, 168 and 198 m; the crossarm's three girders along the 100 ft antenna triangle, each reaching some 14 m past the legs; three lattice masts with orange tops and red beacons, guyed to the crossarm tips; drum dishes under the lower decks; concrete piers on the hilltop.",
  surfaces,
  build: buildSutroTower,
  modules: ['sutro-tower-model.mjs'],
  runtimeLodOverlay: {
    module: 'sutro-tower-model.mjs',
    export: 'buildSutroTowerSkyline',
    errorMeters: 2,
    authoredLevels: { district: { export: 'buildSutroTowerDistrict', errorMeters: 0.6 } },
  },
  dimensions: [
    {
      fact: 'Plan and heights of the mapped OSM building 52776561962267 (298 m) and its parts: the three legs in 26 m parts from 0 to 232.25 m (triangular sections 3.3 m on a side, flat face inward; 35185722917013–15, 35185722937124–28, 35185722941837–46, 35185722917007–12, 35185722944294–96), the triangular truss decks 52776576423866 (53–57 m), 52776576423865 (112.5–116.5 m), 52776576423864 (165.75–169.75 m) and 52776576423863 (196.25–200.25 m), each a ring 1.9 m wide whose centreline passes through the legs, the crossarm deck 52776576423867 (228.25–232.25 m) whose girders run 14.4 m past each leg along the triangle sides, and the masts 35185706318661, 35185722949330 and 35185722949331 (232.25–298 m, about 17.7 m from the axis); the legs stand southeast, west and northeast of the anchor (footprint.json)',
      source: 'footprint.json',
    },
    {
      fact: 'Antenna spire 297.8 m (977 ft); base elevation 254.2 m (834 ft); base triangle legs spaced 45.7 m (150 ft) on a side, waist triangle 18.3 m (60 ft), antenna triangle 30.5 m (100 ft); a platform near the top at 232 m (761 ft); three upper antenna assemblies; first transmissions July 4, 1973',
      source: 'https://en.wikipedia.org/wiki/Sutro_Tower',
    },
    {
      fact: "The Tower's colors are white and aviation orange; the base is at an elevation of 834 feet; the tower is 977 feet high",
      source: 'https://www.sutrotower.com/faq',
    },
    {
      fact: "A permit application to remove hundreds of siding panels from the legs by 2023, creating 'open truss legs'",
      source: 'https://www.sutrotower.com/about',
    },
    {
      fact: 'Photographed January 2020: clad legs in orange and white bands, a white deck below the crossarm, the crossarm girders as lattice reaching past the legs, lattice masts with solid orange tops guyed to the crossarm tips',
      source:
        'https://commons.wikimedia.org/wiki/File:Sutro_Tower_during_antenna_modifications,_January_2020.JPG',
    },
    {
      fact: 'Photographed August 2022: X-bracing in every face between the decks; orange decks at about 55, 114 and 168 m and the waist at the third; dishes under the lower decks; the transmitter building beside the base',
      source: 'https://commons.wikimedia.org/wiki/File:Sunrise_at_Twin_Peaks_view_Sutro_Tower.jpg',
    },
  ],
  limitations: [
    'The legs follow one straight line from the published 150 ft base triangle to the 60 ft waist at the third deck and another to the 100 ft antenna triangle at the crossarm; the mapped 26 m leg parts agree within about a metre. Leg sections are the mapped 3.3 m triangles throughout, not measured.',
    'The legs are drawn clad, as photographed in 2020 and 2022; the sources do not say whether the siding removal planned by 2023 took place.',
    'The paint follows the mapped 26 m leg parts in alternating bands with orange at the ground, which matches the deck colors in the photographs; band edges on the real legs are not measured. The masts are galvanized lattice to 281.5 m and an orange radome above, estimated from photographs.',
    'Decks and the crossarm are Warren girders of 0.7 m chords and 0.45 m diagonals with a walkway; face bracing is one X of 0.5 m members per panel. Antennas other than six drum dishes per lower deck, cables other than four strands per mast, ladders, the elevator, lights and railings are omitted.',
    'The transmitter building and other mapped buildings at the foot are not part of the model and stay as mapped.',
  ],
});

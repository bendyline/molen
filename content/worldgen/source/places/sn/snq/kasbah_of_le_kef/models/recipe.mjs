// Kasbah of Le Kef: The fortress above Le Kef: high ochre stone walls round a sloping parade on the hilltop, a tall gate block at the southwest with a striped arch and square windows under projecting lintels, battlemented curtain walls and massive bastions that fall far down on the side of the town. Built on the mapped outline, with the lane left open through the gate.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kasbah_of_le_kef',
  title: 'Kasbah of Le Kef',
  anchor: [8.7128164,36.1820289],
  heading: 3,
  description: 'The fortress above Le Kef: high ochre stone walls round a sloping parade on the hilltop, a tall gate block at the southwest with a striped arch and square windows under projecting lintels, battlemented curtain walls and massive bastions that fall far down on the side of the town. Built on the mapped outline, with the lane left open through the gate.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'c0a176', trim: 'cfb48a', roof: 'ab9672', base: 'a58a62', glass: '3a332b', door: '5a3a22' },
  mat: { wall: 'stone_drywall', trim: 'stone_sandstone', roof: 'gravel', base: 'stone_drywall' },
  masses: [
    {
      of: {
        ring: [[-29.4,40.2],[-31.5,41.1],[-25.3,52.8],[-23.1,54.2],[-12.7,48.8],[-14.6,44.6],[-18.7,45],[-21.4,39.8],[-23.4,37.2]]
      },
      y: -15,
      h: 19.6,
      floors: 1,
      face: 'blank',
      roof: { type: 'none' }
    },
    {
      of: {
        ring: [[-33,32.6],[-29.4,40],[-31.5,41.1],[-25.3,52.8],[-23.1,54.2],[-12.7,48.8],[-14.6,44.6],[-18.7,45],[-21.4,39.8],[-23,36.8],[-25.2,32]]
      },
      y: 4.6,
      h: 6.4,
      floors: 1,
      face: { bay: 3.6, w: 1, h: 0.24, sillAt: 0.5, lights: [1,1], surround: 'lintel', trim: 'd3b484' },
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: {
        ring: [[-23,36.8],[-2,24.3],[2.8,31.6],[0.8,34.8],[2.3,37.1],[-12.4,46.4],[-12.7,48.8],[-18,51.4]],
        holes: [[[-7.3,32.3],[-19.8,39],[-17.2,44],[-4.6,37.8]]]
      },
      y: -16,
      h: 23,
      floors: [15,4.6,3.4],
      face: { bay: 4.2, w: 0.9, h: 0.32, sillAt: 0.4, lights: [1,1], surround: 'lintel', rows: { "0": { style: 'blank' } } },
      courtFace: {
        style: 'arched',
        bay: 4.4,
        w: 2.6,
        h: 0.7,
        sillAt: 0.02,
        lights: [1,1],
        rows: { "0": { style: 'blank' }, "2": { style: 'slits', bay: 3, w: 0.5, h: 0.3 } }
      },
      cornice: 'eaves',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: {
        ring: [[2.8,31.6],[0.8,34.8],[18.4,21.3],[16.6,19.5],[33.4,2.4],[19.7,-8.2],[9.4,2.5],[17.2,8.1],[1.5,21],[7.6,27.2]]
      },
      y: -17,
      h: 23,
      floors: [16.4,3.4,3.2],
      face: {
        bay: 4,
        w: 1.1,
        h: 0.4,
        lights: [1,1],
        surround: 'lintel',
        rows: { "0": { style: 'blank' }, "1": { style: 'arched', bay: 6, w: 1.6, h: 0.56, lights: [1,1] } }
      },
      cornice: 'eaves',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { ring: [[33.4,2.4],[47.7,-12.8],[47.8,-21.2],[43,-24.8],[37.1,-27.2],[31.3,-26.9],[24.3,-18.3],[19.7,-8.2]] },
      y: -16,
      h: 20.4,
      floors: [16,4.4],
      face: { bay: 4.6, w: 0.9, h: 0.3, lights: [1,1], surround: 'lintel', rows: { "0": { style: 'blank' } } },
      cornice: 'eaves',
      roof: { type: 'flat', parapet: 1, crenel: { w: 1.6, gap: 1, h: 0.9 } }
    },
    {
      of: { ring: [[24.3,-18.3],[7.6,-32.4],[-2.2,-26.6],[19.7,-8.2]] },
      y: -9,
      h: 17.4,
      floors: [12,3.4],
      face: { style: 'slits', bay: 5, w: 0.5, h: 0.3, rows: { "0": { style: 'blank' } } },
      faces: { "0": 'blank' },
      cornice: 'eaves',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.9, gap: 0.7, h: 1.1, style: 'pointed' } }
    },
    {
      of: { ring: [[-12.4,-32.3],[-41,-2.6],[-35.9,7.3],[-2.2,-26.6]] },
      y: 0,
      h: 11.4,
      floors: [8.2,3.2],
      face: {
        style: 'arched',
        bay: 6.2,
        w: 1.7,
        h: 0.36,
        sillAt: 0.5,
        lights: [1,1],
        surround: 'none',
        rows: { "1": { style: 'slits', bay: 6.2, w: 0.5, h: 0.3 } }
      },
      faces: { "0": { style: 'slits', bay: 6, w: 0.4, h: 0.16 } },
      cornice: 'eaves',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.9, gap: 0.7, h: 1.1, style: 'pointed' } }
    },
    {
      of: { ring: [[-41.9,13.6],[-33,32.6],[-25.2,32],[-35.9,7.3]] },
      y: -3,
      h: 11.6,
      floors: [8.4,3.2],
      face: {
        style: 'arched',
        bay: 6.2,
        w: 1.7,
        h: 0.36,
        sillAt: 0.42,
        lights: [1,1],
        surround: 'none',
        rows: { "1": { style: 'slits', bay: 6.2, w: 0.5, h: 0.3 } }
      },
      faces: { "0": { style: 'slits', bay: 6, w: 0.4, h: 0.16 } },
      cornice: 'eaves',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.9, gap: 0.7, h: 1.1, style: 'pointed' } }
    },
    {
      of: { ring: [[-12.4,-32.3],[-24.4,-44],[-2.3,-55],[9.8,-47],[7.6,-32.4],[-2.2,-26.6]] },
      y: 0,
      h: 13.4,
      floors: [10.4,3],
      face: { style: 'slits', bay: 5, w: 0.5, h: 0.3, rows: { "0": { style: 'blank' } } },
      cornice: 'eaves',
      roof: { type: 'flat', parapet: 1, crenel: { w: 1.6, gap: 1, h: 0.9 } }
    },
    {
      of: { ring: [[-43.1,-4.6],[-48.9,3.9],[-44,14.7],[-41.9,13.6],[-35.9,7.3],[-41,-2.6]] },
      y: -3,
      h: 12.8,
      floors: [9.8,3],
      face: { style: 'slits', bay: 4, w: 0.5, h: 0.3, rows: { "0": { style: 'blank' } } },
      cornice: 'eaves',
      roof: { type: 'flat', parapet: 1, crenel: { w: 1.6, gap: 1, h: 0.9 } }
    }
  ],
  parts: [
    {
      t: 'gate',
      at: [-28,35.6],
      deg: 64.5,
      y: -2.4,
      w: 7.4,
      h: 7.2,
      thick: 8.2,
      arches: [{"w":3.6,"h":4.9}],
      cornice: 'none'
    },
    {
      t: 'gate',
      at: [-31.95,37.45],
      deg: 64.5,
      y: -2.4,
      w: 5.8,
      h: 6.7,
      thick: 0.45,
      slot: 'trim',
      color: 'dcc194',
      arches: [{"w":3.6,"h":4.9}],
      cornice: 'band'
    },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: '2c2a28',
      lines: [
        [[-31.277452251542993,0.7,39.40029983291721],[-31.299044991528863,1.1506930349778277,39.35502971211305],0.24],
        [[-31.378542778202068,1.6526825026897254,39.18835913632167],[-31.48783167151822,2.028442683379752,38.959230206588266],0.24],
        [[-31.658655736794618,2.3871169250819957,38.60109010596281],[-31.830604015056256,2.601862122489213,38.240593043799144],0.24],
        [[-32.05362062423418,2.7350531919010104,37.773028999336816],[-32.24883700909296,2.7395878692596023,37.363749337224014],0.24],
        [[-32.47295574465124,2.6167832975051004,36.893874636753566],[-32.646718514948475,2.410068614880999,36.52957341292706],0.24],
        [[-32.82059647549427,2.0594014493936306,36.16503068772227],[-32.93309867462327,1.688793249394035,35.92916492225503],0.24],
        [[-33.01690251485211,1.1905971117894931,35.75346651744424],[-33.042371244790885,0.740997266721333,35.7000702147142],0.24]
      ]
    },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: 'efe6d2',
      lines: [
        [[-31.30309748514788,1.1905971117894933,39.346533482555756],[-31.370496803496838,1.6161906956866035,39.20522787308835],0.24],
        [[-31.499403524505723,2.05940144939363,38.93496931227772],[-31.644230519558498,2.3634904110075516,38.631333202824656],0.24],
        [[-31.847044255348756,2.6167832975051,38.20612536324643],[-32.036120807893255,2.7297045203993395,37.8097181272716],0.24],
        [[-32.266379375765815,2.7350531919010104,37.32697100066318],[-32.45639032623357,2.630937784758755,36.92860475870336],0.24],
        [[-32.66134426320538,2.3871169250819957,36.49890989403718],[-32.8087603927244,2.0898164729528625,36.18984555129171],0.24],
        [[-32.941457221797926,1.652682502689725,35.91164086367832],[-33.01250727165237,1.2303049562976507,35.7626813364411],0.24]
      ]
    },
    {
      t: 'dome',
      at: [-40.6,4.6],
      y: 9.6,
      r: 1.6,
      n: 8,
      drum: 1.8,
      wins: 4,
      rise: 1.4,
      shape: 'dome',
      dome: 'c0a176',
      roofSlot: 'wall',
      finial: false
    },
    {
      t: 'dome',
      at: [16.4,-20.6],
      y: 8.6,
      r: 1.6,
      n: 8,
      drum: 1.8,
      wins: 4,
      rise: 1.4,
      shape: 'dome',
      dome: 'c0a176',
      roofSlot: 'wall',
      finial: false
    },
    { near: 2, t: 'rods', color: '2f3133', lines: [[[-37.6,-0.3,44.9],[-39.8,0.1,46.1],0.2]] },
    { near: 2, t: 'rods', color: '2f3133', lines: [[[-40.1,-0.3,40.9],[-42.3,0.1,42.1],0.2]] }
  ],
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

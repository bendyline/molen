// Lincoln Castle: Lincoln Castle: a ring of crenellated limestone curtain walls with the arched East Gate between two round turrets, the Observatory Tower and the Lucy Tower shell keep on grassy mottes, the Victorian prison and the Crown Court inside.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lincoln_castle',
  title: 'Lincoln Castle',
  anchor: [-0.5409,53.2349],
  heading: 0,
  description: 'Lincoln Castle: a ring of crenellated limestone curtain walls with the arched East Gate between two round turrets, the Observatory Tower and the Lucy Tower shell keep on grassy mottes, the Victorian prison and the Crown Court inside.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -100,
    z: -105,
    step: 9,
    nx: 22,
    h: [0,1.3,2.4,2.8,3.1,3,2.7,2.2,1.8,1.4,1,0.8,0.5,0.3,0.1,0,-0.1,-0.2,-0.2,-0.1,-0.1,0,0.2,1.7,2.8,3.3,3.5,3.5,3.2,2.8,2.5,2.1,1.7,1.5,1.2,1,0.8,0.6,0.3,0.2,0.1,0.1,0,-0.1,0.2,1.7,2.7,3.3,3.5,3.5,3.3,3,2.7,2.5,2.3,2.2,2,1.8,1.6,1.4,1.2,0.9,0.7,0.4,0.3,0.1,0,1.5,2.4,3,3.2,3.1,3,2.9,2.8,2.7,2.7,2.7,2.7,2.6,2.5,2.3,2.1,1.7,1.3,1,0.7,0.3,-0.3,1.1,2.1,2.5,2.7,2.7,2.5,2.5,2.5,2.6,2.7,2.9,3,3.1,3.1,3.1,2.9,2.5,2.1,1.6,1.1,0.7,-0.5,0.9,1.7,2.1,2.2,2.2,2.1,2.1,2.1,2.2,2.4,2.6,2.9,3.1,3.2,3.3,3.3,3.2,2.8,2.3,1.7,1.2,-0.7,0.7,1.5,1.8,1.8,1.6,1.5,1.5,1.5,1.6,1.7,2,2.3,2.6,2.9,3.2,3.4,3.5,3.3,2.9,2.3,1.6,-0.9,0.5,1.2,1.4,1.3,1.1,1,1,1,1,1.1,1.3,1.6,2,2.4,2.8,3.2,3.5,3.6,3.3,2.7,1.9,-1,0.3,0.9,1,0.8,0.6,0.5,0.5,0.5,0.5,0.5,0.7,1,1.3,1.8,2.3,2.8,3.2,3.5,3.4,2.9,2,-1.2,0.1,0.7,0.7,0.4,0.1,0,0,0.1,0.2,0.2,0.3,0.5,0.8,1.2,1.7,2.3,2.8,3.2,3.2,2.7,2,-1.3,-0.2,0.3,0.2,-0.1,-0.3,-0.4,-0.3,-0.1,0,0.1,0.2,0.3,0.5,0.7,1.1,1.7,2.2,2.6,2.7,2.4,1.6,-1.4,-0.3,0.1,-0.1,-0.5,-0.8,-0.9,-0.7,-0.5,-0.2,-0.1,0.1,0.2,0.3,0.5,0.7,1.2,1.6,2,2.1,1.8,1.2,-1.4,-0.4,-0.2,-0.4,-0.9,-1.3,-1.4,-1.1,-0.8,-0.5,-0.2,-0.1,0.1,0.2,0.3,0.4,0.8,1.1,1.4,1.5,1.3,0.9,-1.5,-0.5,-0.3,-0.7,-1.2,-1.5,-1.7,-1.4,-1.1,-0.8,-0.4,-0.2,0.1,0.2,0.2,0.4,0.6,0.8,1,1.1,0.8,0.5,-1.6,-0.7,-0.5,-0.7,-1.2,-1.5,-1.7,-1.5,-1.3,-1,-0.5,-0.2,0.1,0.2,0.4,0.5,0.6,0.7,0.8,0.7,0.5,0.1,-1.9,-0.8,-0.4,-0.4,-0.6,-0.8,-1,-0.9,-0.8,-0.6,-0.4,-0.2,0.2,0.4,0.6,0.8,1,1,1,0.8,0.3,-0.2,-2.3,-1.1,-0.3,0.2,0.4,0.4,0.2,0.1,0,-0.1,-0.2,-0.1,0.2,0.6,1,1.4,1.6,1.5,1.3,0.9,0.3,-0.4,-2.8,-1.4,-0.2,0.8,1.5,1.7,1.6,1.3,0.8,0.4,0,-0.2,0.1,0.7,1.3,1.9,2.2,2.1,1.7,1.1,0.3,-0.6,-3.4,-1.9,-0.3,1.2,2.3,2.8,2.8,2.3,1.5,0.7,0.1,-0.3,0,0.6,1.4,2.2,2.5,2.4,1.9,1.2,0.2,-0.8,-4.1,-2.5,-0.7,1.1,2.4,3.2,3.2,2.6,1.6,0.6,-0.2,-0.8,-0.6,0.1,1,1.9,2.4,2.3,1.8,0.9,-0.1,-1.2,-4.8,-3.3,-1.5,0.3,1.7,2.6,2.7,2.1,1.1,0.1,-0.9,-1.6,-1.4,-0.7,0.3,1.2,1.6,1.5,1,0.3,-0.7,-1.7,-5.7,-4.3,-2.6,-0.9,0.5,1.4,1.6,1,0.1,-0.9,-1.8,-2.5,-2.4,-1.7,-0.8,0,0.4,0.4,0,-0.6,-1.4,-2.3,-6.7,-5.5,-3.9,-2.4,-1.1,-0.3,-0.1,-0.6,-1.3,-2.2,-3,-3.6,-3.5,-2.9,-2.1,-1.4,-1,-0.9,-1.2,-1.6,-2.3,-3,-7.9,-6.8,-5.5,-4.2,-3.2,-2.5,-2.3,-2.5,-3.1,-3.7,-4.3,-4.8,-4.6,-4.2,-3.6,-2.9,-2.6,-2.4,-2.5,-2.8,-3.1,-3.7,-9.2,-8.3,-7.2,-6.2,-5.4,-4.8,-4.6,-4.6,-4.8,-5.2,-5.6,-5.8,-5.7,-5.4,-4.9,-4.5,-4.1,-3.9,-3.8,-3.9,-4.1,-4.5]
  }
};

const design = {
  tone: {
    wall: 'bfa886',
    wall2: 'a4604a',
    trim: 'cdbb9a',
    roof: '565c62',
    roof2: '6f8a45',
    base: 'a08e72',
    glass: '2c2e30',
    door: '3c2c20'
  },
  mat: { wall: 'stone_limestone', wall2: 'brick', roof: 'slate', roof2: 'gravel', trim: 'stone_limestone' },
  masses: [
    {
      of: { ring: [[71,-42],[75,-38],[82,-42],[83,-47],[78,-49],[74,-46]] },
      h: 12,
      floors: 2,
      face: { style: 'slits', bay: 4, w: 0.5, h: 0.35, head: 'pointed', surround: 'none' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.8, h: 0.8 } },
      y: 0.02
    },
    {
      of: { ring: [[44,79],[57,81],[59,70],[46,68]] },
      h: 19,
      floors: 2,
      face: { style: 'slits', bay: 4, w: 0.5, h: 0.35, head: 'pointed', surround: 'none' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.8, h: 0.8 } },
      y: 0.02
    },
    {
      of: { circle: [54.5,77,3,10,0] },
      h: 26,
      floors: 2,
      face: { style: 'slits', bay: 4, w: 0.5, h: 0.35, head: 'pointed', surround: 'none' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.8, h: 0.8 } },
      y: 0.02
    },
    {
      of: { circle: [78,34,3.6,12,0] },
      h: 15,
      floors: 2,
      face: { style: 'slits', bay: 4, w: 0.5, h: 0.35, head: 'pointed', surround: 'none' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.8, h: 0.8 } },
      y: 0.02
    },
    {
      of: { circle: [79,47,3.6,12,0] },
      h: 15,
      floors: 2,
      face: { style: 'slits', bay: 4, w: 0.5, h: 0.35, head: 'pointed', surround: 'none' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.8, h: 0.8 } },
      y: 0.02
    },
    {
      of: { ring: [[11,50],[37,49],[24.5,73],[2,64],[-15,52],[-10,43]] },
      h: 9,
      floors: 3,
      slot: 'wall2',
      face: { style: 'arched', bay: 3.4, w: 1.1, h: 0.55 },
      courses: true,
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24 },
      y: 0.02
    },
    {
      of: { ring: [[-10,43],[6,14],[31,32],[28,46],[11,50]] },
      h: 8.4,
      floors: 3,
      slot: 'wall2',
      face: { style: 'arched', bay: 3.2, w: 1, h: 0.55 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24 },
      y: 0.02
    },
    {
      of: { ring: [[28,46],[31,32],[40,32],[32,46]] },
      h: 8,
      floors: 2,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3 },
      roof: { type: 'hip', pitch: 26 },
      y: 0.02
    },
    {
      of: { ring: [[-53,23],[-35,32],[-28,20],[-59,1],[-66,14]] },
      h: 8,
      floors: 3,
      slot: 'wall2',
      face: { style: 'arched', bay: 3.6, w: 1, h: 0.5 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 28 },
      y: 0.02
    },
    {
      of: { ring: [[-48,-22],[-32,-54],[-47,-62],[-77,-20],[-72,-13],[-66,-1],[-61,-7],[-56,-10]] },
      h: 9.5,
      floors: 2,
      face: { style: 'gothic', bay: 4.4, w: 1.6, h: 0.55 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 1, gap: 0.9, h: 0.7 } },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'wall',
      closed: true,
      thick: 2.6,
      h: 10,
      crenel: { w: 1.2, gap: 1, h: 1 },
      path: [[-89,-72],[-86,-80],[-84,-98],[-64,-101],[-7,-80],[5,-75],[73,-45],[79,-40],[80,-15],[79,18],[76,38],[80,46],[63,71],[46,75],[35,83],[18,87],[3,87],[-18,84],[-38,77],[-56,66],[-70,60],[-89,50],[-96,42],[-95,2],[-93,-24],[-91,-60]]
    },
    {
      t: 'gate',
      at: [79,40.5],
      deg: 90,
      w: 10,
      h: 13.5,
      thick: 6,
      arches: [{"w":4.6,"h":8,"head":"pointed"}],
      crenel: true
    },
    { t: 'gate', at: [-89,-76], deg: 90, w: 9, h: 12, thick: 5, arches: [{"w":3.6,"h":6,"head":"round"}], crenel: true },
    { t: 'turned', at: [52,75], n: 14, slot: 'roof2', color: '6f8a45', layers: [[-3,18.5],[6,8.5]] },
    { t: 'turned', at: [-49,76], n: 14, slot: 'roof2', color: '6f8a45', layers: [[-3,23.5],[9,12.5]] },
    {
      t: 'wall',
      closed: true,
      thick: 2.2,
      h: 15,
      crenel: { w: 1, gap: 0.8, h: 0.8 },
      path: [[-37,76],[-38.18837358517097,81.2066048694107],[-41.5181223776952,85.38197778961636],[-46.32974879252423,87.69913494618189],[-51.67025120747577,87.69913494618189],[-56.4818776223048,85.38197778961636],[-59.81162641482903,81.2066048694107],[-61,76],[-59.81162641482903,70.7933951305893],[-56.48187762230481,66.61802221038364],[-51.67025120747577,64.30086505381811],[-46.32974879252423,64.30086505381811],[-41.5181223776952,66.61802221038364],[-38.18837358517097,70.7933951305893]]
    },
    { t: 'flag', at: [54.5,27,77], h: 6, color: 'c02c30' }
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

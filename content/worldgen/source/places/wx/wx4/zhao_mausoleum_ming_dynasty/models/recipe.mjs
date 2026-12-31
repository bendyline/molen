// Zhao Mausoleum (Ming dynasty): Tomb of the Longqing Emperor among the Ming tombs north of Beijing. A red double-eaved hall on a marble terrace, a gate and a stone altar lead up a walled court to the square castle with its memorial tower, behind which a round wall encloses the wooded burial mound.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'zhao_mausoleum_ming_dynasty',
  title: 'Zhao Mausoleum (Ming dynasty)',
  anchor: [116.21094623,40.29071726],
  heading: -38,
  description: 'Tomb of the Longqing Emperor among the Ming tombs north of Beijing. A red double-eaved hall on a marble terrace, a gate and a stone altar lead up a walled court to the square castle with its memorial tower, behind which a round wall encloses the wooded burial mound.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[-11.88,12.61],[12.54,12.05],[12.11,-12.57],[-12.17,-12.18]] },
    { ring: [[-6.23,-8.7],[-5.88,8.63],[8.84,8.28],[8.54,-8.72]] },
    {
      ring: [[-43.84,-19],[-38.69,-14.11],[-32.81,-9.81],[-26.72,-6.5],[-16.52,-4.02],[-11.97,-3.93],[-12.14,-9.27],[-16.09,-9.75],[-24.44,-11.65],[-29.3,-14.29],[-30.63,-11.86],[-36.83,-16.12],[-43.91,-22.24]]
    },
    {
      ring: [[12.2,-5.27],[22.06,-8.27],[29.84,-12.31],[35.98,-16.47],[41.9,-21.1],[41.49,-25.74],[32.08,-17.77],[30.31,-20.31],[26.15,-17.21],[19.23,-12.79],[16.47,-11.48],[12.25,-10.15]]
    }
  ],
  parts: [],
  ground: {
    x: -71.1,
    z: -149,
    step: 14,
    nx: 11,
    h: [4,4.7,5.5,6.6,6.2,5.9,5.3,4.9,3.5,1.6,0.8,4.1,5.2,6.8,8.6,9.5,9.2,8.6,7.3,5.9,4,2.1,3.1,5.2,7.8,10.7,12.7,13.2,12.6,11.5,9.2,6.9,4.5,3,5.5,8.9,12.4,14.8,15.9,15.4,13.5,11.7,8.8,5.8,3.2,5.8,8.9,12.1,14.7,15.7,15.6,14,12.4,8.9,5.1,3.5,5,7.1,10.1,12.4,13.9,14,13.2,11.1,8.2,4.2,2.9,3.3,4.8,7.2,9.7,11.9,11.6,10.7,8.9,6.7,3.7,0.8,0.7,1.8,4.3,7.4,9,8.6,7.4,5.5,4,1.9,-1.7,-1.8,-0.8,1.3,4,5.5,5.2,3.8,2.1,1.2,-0.4,-4.2,-4,-3.1,-1.2,1.4,2.6,2.8,1.6,0.1,-0.6,-1.6,-5.5,-5.7,-5.4,-3.4,-1.1,0.9,1.4,0.4,-1.1,-2.4,-3.2,-6.6,-6.8,-6.2,-4.5,-2.6,-0.6,-0.6,-1.1,-2.3,-3.9,-4.5,-7.3,-6.8,-6.9,-6.2,-4.5,-2.9,-2.1,-2.3,-2.8,-3.8,-4.4,-7.9,-7.6,-7.8,-7.4,-6.3,-4.6,-3.6,-3.6,-3.6,-4.1,-4.8,-7.9,-7.9,-7.9,-7.7,-6.5,-5.1,-4.4,-4.1,-4.3,-5.2,-5.5,-8.3,-8.1,-7.9,-7.9,-6.1,-4.8,-4.8,-4.8,-5.5,-6.2,-6.7,-9.4,-8.8,-8.2,-7.3,-5.9,-4.8,-4.8,-5.3,-6.1,-6.8,-6.8,-10.8,-9.9,-9.1,-7.9,-6.1,-5,-4.9,-5.7,-6.2,-6.8,-7.1,-13.4,-12.3,-10.6,-8.2,-5.9,-4.8,-4.8,-5.5,-6.2,-7.1,-7.9,-15.5,-13.7,-11.3,-8.6,-5.9,-4.8,-5.4,-6.3,-6.9,-8.3,-9.3,-15.9,-14.4,-11.7,-9.6,-7.4,-6.5,-7,-8.4,-8.9,-9.6,-10.6,-16.1,-14.6,-12.5,-10.6,-8.9,-8.6,-9.6,-10.9,-11.3,-10.8,-11.8,-16.3,-14.5,-12.8,-11.6,-10.5,-10.4,-11.4,-12.9,-13,-13.1,-13.4,-16.4,-14.3,-13,-12.4,-11.3,-11,-13.3,-14.2,-14.3,-14.5,-14.7,-16.5,-14.6,-13.5,-12.8,-12.1,-13,-14.6,-15.4,-15.7,-15.8,-15.7]
  }
};

const design = {
  bury: 4,
  deg: -1,
  tone: {
    wall: '9f9a8e',
    wall2: 'a8433a',
    roof: 'c98a3f',
    roof2: '6f8353',
    trim: 'dcd8cd',
    base: 'd9d5ca',
    glass: '5a2f2a',
    door: '6b2822',
    gold: 'cf9a3a'
  },
  mat: {
    wall: 'brick',
    wall2: 'plaster_lime',
    roof: 'tile_glazed',
    roof2: 'thatch',
    trim: 'stone_marble',
    base: 'stone_marble'
  },
  masses: [
    {
      of: 'plan',
      h: 9.4,
      floors: 1,
      face: 'blank',
      base: { h: 1.1, out: 0.25, color: 'c9c4b8' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 1.2, gap: 0.6, h: 0.9 }, color: 'a8a397' }
    },
    {
      of: 'plan:1',
      grow: -1.9,
      y: 9.4,
      h: 5.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', n: 1, w: 3.2, h: 0.66, sillAt: 0.04, glass: '3a2a26', surround: 'arch' },
      base: { h: 0.9, out: 0.3, color: 'd9d5ca' },
      cornice: 'none',
      roof: { type: 'flared', rise: 3.2, top: 1.7, over: 2, lift: 0.7 }
    },
    {
      of: 'plan:1',
      grow: -3.1,
      y: 16.2,
      h: 1.9,
      floors: 1,
      slot: 'wall2',
      color: '3d7383',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', dir: 0, rise: 4.4, over: 2.2, lift: 0.9, gablet: 0.5, gableColor: 'a8433a' }
    },
    {
      of: 'plan:2',
      h: 6.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: 'a8a397' }
    },
    {
      of: 'plan:3',
      h: 6.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: 'a8a397' }
    },
    {
      of: {
        ring: [[-45.8,-21.4],[-59.4,-42.4],[-66.9,-69.7],[-65.2,-101.6],[-52.9,-124.7],[-35.9,-138.3],[-15.3,-144.7],[-14.5,-142.6],[-34.6,-136.6],[-51.5,-123.5],[-63.3,-101],[-65,-70],[-57.7,-43.1],[-43.9,-22.2]]
      },
      h: 7.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat', color: 'a8a397', crenel: { w: 1.6, gap: 0.9, h: 0.9 }, parapet: 0.3 }
    },
    {
      of: {
        ring: [[-15.3,-144.7],[8.3,-143.9],[30.5,-134.9],[48.1,-118.9],[58.8,-98.6],[62.2,-79.2],[54.1,-44.8],[43.8,-22.8],[41.5,-25.7],[47.7,-34.5],[58.5,-67.9],[60.2,-83.7],[54.2,-104.9],[41.6,-123.1],[22.6,-137],[0.3,-142],[-14.5,-142.6]]
      },
      h: 7.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat', color: 'a8a397', crenel: { w: 1.6, gap: 0.9, h: 0.9 }, parapet: 0.3 }
    },
    {
      of: {
        ring: [[-36,-30],[-52,-46],[-60,-71],[-58,-99],[-46,-120],[-26,-133],[0,-138],[21,-132],[38,-119],[50,-101],[55,-83],[53,-66],[42,-38],[34,-30],[0,-34]]
      },
      h: 4.6,
      floors: 1,
      slot: 'roof2',
      color: '6f8353',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 13, top: 9, over: 0.1, slot: 'roof2', color: '6f8353' }
    },
    {
      of: { rect: [-42.9,77.4,2.1,199,-1] },
      h: 4.1,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: { h: 0.7, out: 0.12 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 32, over: 0.45 }
    },
    {
      of: { rect: [44.7,76.2,2.1,199,-1] },
      h: 4.1,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: { h: 0.7, out: 0.12 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 32, over: 0.45 }
    },
    {
      of: { rect: [-22.8,176,36,1.7,-1] },
      h: 4.1,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: { h: 0.7, out: 0.12 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 32, over: 0.45 }
    },
    {
      of: { rect: [31.8,175.2,27,1.7,-1] },
      h: 4.1,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: { h: 0.7, out: 0.12 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 32, over: 0.45 }
    },
    {
      of: { rect: [6.3,175.6,21,9.4,-1] },
      h: 1.2,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'base', color: 'd4cfc3' }
    },
    {
      of: { rect: [6.3,175.6,16.6,6.6,-1] },
      y: 1.2,
      h: 4.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 3.3, w: 2.6, h: 0.62, frame: '8c342b' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 4.6, over: 1.7, lift: 0.7, gableColor: 'a8433a' }
    },
    {
      of: { rect: [3.9,133,38,25,-1] },
      h: 2,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: { h: 0.4, out: 0.25 },
      cornice: 'simple',
      roof: { type: 'flat', slot: 'base', color: 'cfcabd' }
    },
    {
      of: { rect: [3.9,131.4,30.4,16.8,-1] },
      y: 2,
      h: 5.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 5, w: 4.1, h: 0.58, sillAt: 0.06, lights: [8,4], frame: '8c342b', glass: '7a332b' },
      base: false,
      pilasters: { bay: 5, w: 0.7, d: 0.18, color: '9c3a31', caps: false },
      cornice: 'none',
      roof: { type: 'flared', rise: 3.6, top: 1.9, over: 2.1, lift: 0.6 }
    },
    {
      of: { rect: [3.9,131.4,27,13.4,-1] },
      y: 9.4,
      h: 1.9,
      floors: 1,
      slot: 'wall2',
      color: '35687c',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 5.6, over: 2.5, lift: 1, gablet: 0.5, gableColor: 'a8433a' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, w: 3.6, h: 4.8, head: 'round', surround: 'arch', color: '4a2a24' },
    { t: 'bands', mass: 15, ys: [4.05], h: 1.35, out: 0.24, color: '35687c' },
    { t: 'bands', mass: 15, ys: [4.5], h: 0.4, out: 0.3, color: '4a9a86' },
    { t: 'bands', mass: 13, ys: [3.6], h: 0.9, out: 0.14, color: '35687c' },
    { t: 'bands', mass: 1, ys: [4.3], h: 1, out: 0.16, color: '35687c' },
    { t: 'balustrade', mass: 14, edges: [0,1,2,3], kind: 'stone', color: 'dedace' },
    { t: 'steps', mass: 14, edge: 0, x: 8, n: 5, w: 4, h: 2, out: 3.6 },
    { t: 'steps', mass: 14, edge: 0, x: 19, n: 5, w: 6.4, h: 2, out: 3.6 },
    { t: 'steps', mass: 14, edge: 0, x: 30, n: 5, w: 4, h: 2, out: 3.6 },
    { t: 'box', at: [4.4,9.9,142.2], size: [1.5,2.1,0.3], slot: 'trim', color: '2f5a97', deg: -1 },
    {
      t: 'gate',
      at: [3.9,85.3],
      deg: -1,
      w: 24.6,
      h: 4.8,
      thick: 2.6,
      slot: 'wall2',
      arches: [{"u":0.18,"w":2.6,"h":3.4},{"u":0.5,"w":3.2,"h":3.9},{"u":0.82,"w":2.6,"h":3.4}],
      cornice: 'none',
      roof: { type: 'flared', rise: 2.2, over: 1, lift: 0.35 }
    },
    { t: 'box', at: [2.9,0,31.9], size: [6.6,1.25,1.5], slot: 'base', color: 'd4cfc3' },
    {
      t: 'boxes',
      slot: 'base',
      color: 'cfcabd',
      at: [[0.4,1.2,31.9,0.62,1.05,0.62],[1.65,1.2,31.9,0.62,1.05,0.62],[2.9,1.2,31.9,0.62,1.4,0.62],[4.15,1.2,31.9,0.62,1.05,0.62],[5.4,1.2,31.9,0.62,1.05,0.62]]
    }
  ],
  eastern: 'cn'
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

// Joseph Lytle House: Yellow Queen Anne house with a round corner bay ringed by two tiers of porch, a steep dark roof with small gables, a tall central chimney and a raised stone basement.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'joseph_lytle_house',
  title: 'Joseph Lytle House',
  anchor: [-123.89121803,46.98400048],
  heading: -90,
  description: 'Yellow Queen Anne house with a round corner bay ringed by two tiers of porch, a steep dark roof with small gables, a tall central chimney and a raised stone basement.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -15.2,
    z: -10.1,
    step: 6,
    nx: 7,
    h: [-4.9,-3.3,-1.7,-0.3,1,2.4,4.2,-4.2,-2.7,-1.1,0.3,1.5,2.8,4.7,-3.6,-2.1,-0.6,0.7,2,3.5,5.5,-3,-1.5,-0.2,1.2,2.5,4.1,6.2,-2.4,-1.1,0.2,1.4,2.8,4.3,6.5]
  }
};

const design = {
  front: 0,
  tone: { wall: 'd6cd74', trim: 'f4f0e0', roof: '50525a', base: '8c877c', glass: '2c3236', door: '6a3a28' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_asphalt', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0.9,-0.2,19.4,10.4,0] },
      h: 8.4,
      floors: [1.9,3.3,3.2],
      face: {
        style: 'victorian',
        bay: 2.7,
        w: 1.05,
        h: 0.62,
        sillAt: 0.2,
        frame: 'f4f0e0',
        trim: 'f4f0e0',
        rows: { "0": { style: 'cottage', bay: 3, w: 0.9, h: 0.4 } }
      },
      base: { h: 1.9, out: 0.12 },
      courses: [1,2],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 46, over: 0.7 }
    },
    {
      of: { circle: [-7,3.2,2.8,12] },
      y: 0.03,
      h: 8.9,
      floors: [1.9,3.3,3.7],
      face: { style: 'victorian', bay: 2.2, w: 0.9, h: 0.62, sillAt: 0.2, frame: 'f4f0e0', trim: 'f4f0e0' },
      base: { h: 1.9, out: 0.1 },
      courses: [2],
      cornice: 'eaves',
      roof: { type: 'cone', rise: 2.3, over: 1.1 }
    }
  ],
  parts: [
    { t: 'turned', at: [-7,3.2], n: 12, color: 'f4f0e0', layers: [[1.75,3.95],[2.05,3.95]] },
    { t: 'turned', at: [-7,3.2], n: 12, color: '50525a', layers: [[4.85,4.25],[5,4.2],[5.4,2.9]] },
    { t: 'turned', at: [-7,3.2], n: 12, color: 'f4f0e0', layers: [[5.4,3.75],[5.65,3.75]] },
    {
      t: 'turned',
      at: [-6.3575017426323575,6.84378868614517],
      layers: [[2.05,0.11],[4.85,0.11]],
      n: 8,
      color: 'f4f0e0',
      near: 1
    },
    {
      t: 'turned',
      at: [-8.081775307474125,6.738327597063232],
      layers: [[2.05,0.11],[4.85,0.11]],
      n: 8,
      color: 'f4f0e0',
      near: 1
    },
    {
      t: 'turned',
      at: [-9.57023597069829,5.86155726125301],
      layers: [[2.05,0.11],[4.85,0.11]],
      n: 8,
      color: 'f4f0e0',
      near: 1
    },
    {
      t: 'turned',
      at: [-10.498418729717473,4.404602171491479],
      layers: [[2.05,0.11],[4.85,0.11]],
      n: 8,
      color: 'f4f0e0',
      near: 1
    },
    {
      t: 'turned',
      at: [-10.66399185434381,2.6850595264477577],
      layers: [[2.05,0.11],[4.85,0.11]],
      n: 8,
      color: 'f4f0e0',
      near: 1
    },
    {
      t: 'turned',
      at: [-10.03086256386927,1.0777671855011293],
      layers: [[2.05,0.11],[4.85,0.11]],
      n: 8,
      color: 'f4f0e0',
      near: 1
    },
    {
      t: 'turned',
      at: [-8.737044782307796,-0.06690609357802968],
      layers: [[2.05,0.11],[4.85,0.11]],
      n: 8,
      color: 'f4f0e0',
      near: 1
    },
    {
      t: 'turned',
      at: [-6.3575017426323575,6.84378868614517],
      layers: [[5.65,0.11],[8.55,0.11]],
      n: 8,
      color: 'f4f0e0',
      near: 1
    },
    {
      t: 'turned',
      at: [-8.081775307474125,6.738327597063232],
      layers: [[5.65,0.11],[8.55,0.11]],
      n: 8,
      color: 'f4f0e0',
      near: 1
    },
    {
      t: 'turned',
      at: [-9.57023597069829,5.86155726125301],
      layers: [[5.65,0.11],[8.55,0.11]],
      n: 8,
      color: 'f4f0e0',
      near: 1
    },
    {
      t: 'turned',
      at: [-10.498418729717473,4.404602171491479],
      layers: [[5.65,0.11],[8.55,0.11]],
      n: 8,
      color: 'f4f0e0',
      near: 1
    },
    {
      t: 'turned',
      at: [-10.66399185434381,2.6850595264477577],
      layers: [[5.65,0.11],[8.55,0.11]],
      n: 8,
      color: 'f4f0e0',
      near: 1
    },
    {
      t: 'turned',
      at: [-10.03086256386927,1.0777671855011293],
      layers: [[5.65,0.11],[8.55,0.11]],
      n: 8,
      color: 'f4f0e0',
      near: 1
    },
    {
      t: 'turned',
      at: [-8.737044782307796,-0.06690609357802968],
      layers: [[5.65,0.11],[8.55,0.11]],
      n: 8,
      color: 'f4f0e0',
      near: 1
    },
    {
      t: 'box',
      at: [-6.3575017426323575,2.05,6.84378868614517],
      size: [0.12,0.75,0.12],
      color: 'f4f0e0',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-7.051660067254837,2.05,6.899639338834426],
      size: [0.12,0.75,0.12],
      color: 'f4f0e0',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-7.743988308240069,2.05,6.824428423517573],
      size: [0.12,0.75,0.12],
      color: 'f4f0e0',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-8.409960392496014,2.05,6.620820324365559],
      size: [0.12,0.75,0.12],
      color: 'f4f0e0',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-9.025983926922436,2.05,6.296027959798159],
      size: [0.12,0.75,0.12],
      color: 'f4f0e0',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [-9.57023597069829,2.05,5.86155726125301], size: [0.12,0.75,0.12], color: 'f4f0e0', deg: 0, near: 2 },
    {
      t: 'box',
      at: [-10.023436123839977,2.05,5.332799569828234],
      size: [0.12,0.75,0.12],
      color: 'f4f0e0',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-10.369529544982857,2.05,4.728486390350804],
      size: [0.12,0.75,0.12],
      color: 'f4f0e0',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-10.59625570214062,2.05,4.070025818479583],
      size: [0.12,0.75,0.12],
      color: 'f4f0e0',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-10.695582708163306,2.05,3.38074414824377],
      size: [0.12,0.75,0.12],
      color: 'f4f0e0',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-10.66399185434381,2.05,2.6850595264477577],
      size: [0.12,0.75,0.12],
      color: 'f4f0e0',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-10.502602262428077,2.05,2.007616927647108],
      size: [0.12,0.75,0.12],
      color: 'f4f0e0',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-10.21713123916931,2.05,1.372415093638345],
      size: [0.12,0.75,0.12],
      color: 'f4f0e0',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-9.817691737885927,2.05,0.801956366066416],
      size: [0.12,0.75,0.12],
      color: 'f4f0e0',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-9.318434102048503,2.05,0.31644952975354546],
      size: [0.12,0.75,0.12],
      color: 'f4f0e0',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-8.737044782307796,2.05,-0.06690609357802968],
      size: [0.12,0.75,0.12],
      color: 'f4f0e0',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-6.3575017426323575,5.6499999999999995,6.84378868614517],
      size: [0.12,0.75,0.12],
      color: 'f4f0e0',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-7.051660067254837,5.6499999999999995,6.899639338834426],
      size: [0.12,0.75,0.12],
      color: 'f4f0e0',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-7.743988308240069,5.6499999999999995,6.824428423517573],
      size: [0.12,0.75,0.12],
      color: 'f4f0e0',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-8.409960392496014,5.6499999999999995,6.620820324365559],
      size: [0.12,0.75,0.12],
      color: 'f4f0e0',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-9.025983926922436,5.6499999999999995,6.296027959798159],
      size: [0.12,0.75,0.12],
      color: 'f4f0e0',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-9.57023597069829,5.6499999999999995,5.86155726125301],
      size: [0.12,0.75,0.12],
      color: 'f4f0e0',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-10.023436123839977,5.6499999999999995,5.332799569828234],
      size: [0.12,0.75,0.12],
      color: 'f4f0e0',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-10.369529544982857,5.6499999999999995,4.728486390350804],
      size: [0.12,0.75,0.12],
      color: 'f4f0e0',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-10.59625570214062,5.6499999999999995,4.070025818479583],
      size: [0.12,0.75,0.12],
      color: 'f4f0e0',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-10.695582708163306,5.6499999999999995,3.38074414824377],
      size: [0.12,0.75,0.12],
      color: 'f4f0e0',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-10.66399185434381,5.6499999999999995,2.6850595264477577],
      size: [0.12,0.75,0.12],
      color: 'f4f0e0',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-10.502602262428077,5.6499999999999995,2.007616927647108],
      size: [0.12,0.75,0.12],
      color: 'f4f0e0',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-10.21713123916931,5.6499999999999995,1.372415093638345],
      size: [0.12,0.75,0.12],
      color: 'f4f0e0',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-9.817691737885927,5.6499999999999995,0.801956366066416],
      size: [0.12,0.75,0.12],
      color: 'f4f0e0',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-9.318434102048503,5.6499999999999995,0.31644952975354546],
      size: [0.12,0.75,0.12],
      color: 'f4f0e0',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-8.737044782307796,5.6499999999999995,-0.06690609357802968],
      size: [0.12,0.75,0.12],
      color: 'f4f0e0',
      deg: 0,
      near: 2
    },
    { t: 'gable', near: 0, edge: 0, u: 0.66, w: 3.6, h: 1.4, rise: 1.8, out: 0.4, window: true },
    { t: 'gable', near: 0, edge: 3, u: 0.5, w: 3.8, h: 1.2, rise: 2, out: 0.4, window: true },
    { t: 'window', edge: 0, u: 0.56, y: 4.6, w: 1.3, h: 3, head: 'round' },
    { t: 'box', at: [7.6,1.75,6], size: [5.6,0.25,2], color: 'f4f0e0', deg: 0 },
    { t: 'box', at: [7.6,4.85,5.9], size: [5.9,0.35,2], color: '50525a', deg: 0 },
    { t: 'box', at: [7.6,7.75,5.7], size: [5.6,0.3,1.5], color: '50525a', deg: 0 },
    { t: 'turned', at: [5.1,6.8], layers: [[2,0.11],[4.85,0.11]], n: 8, color: 'f4f0e0', near: 1 },
    { t: 'turned', at: [5.1,6.2], layers: [[5.2,0.1],[7.75,0.1]], n: 8, color: 'f4f0e0', near: 1 },
    { t: 'box', at: [5.1,0,6.8], size: [0.25,1.75,0.25], color: 'f4f0e0', deg: 0, near: 1 },
    { t: 'turned', at: [7.6,6.8], layers: [[2,0.11],[4.85,0.11]], n: 8, color: 'f4f0e0', near: 1 },
    { t: 'turned', at: [7.6,6.2], layers: [[5.2,0.1],[7.75,0.1]], n: 8, color: 'f4f0e0', near: 1 },
    { t: 'box', at: [7.6,0,6.8], size: [0.25,1.75,0.25], color: 'f4f0e0', deg: 0, near: 1 },
    { t: 'turned', at: [10.2,6.8], layers: [[2,0.11],[4.85,0.11]], n: 8, color: 'f4f0e0', near: 1 },
    { t: 'turned', at: [10.2,6.2], layers: [[5.2,0.1],[7.75,0.1]], n: 8, color: 'f4f0e0', near: 1 },
    { t: 'box', at: [10.2,0,6.8], size: [0.25,1.75,0.25], color: 'f4f0e0', deg: 0, near: 1 },
    { t: 'box', at: [7.6,2.8,6.85], size: [5.2,0.1,0.1], color: 'f4f0e0', deg: 0, near: 1 },
    { t: 'box', at: [7.6,6,6.25], size: [5.2,0.1,0.1], color: 'f4f0e0', deg: 0, near: 1 },
    { t: 'steps', edge: 0, near: 1, x: 17.4, w: 1.8, h: 1.8, n: 8 },
    { t: 'chimneys', at: [[-0.5,2.2,15.8,1.1,0.8]], color: '6e6258' }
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

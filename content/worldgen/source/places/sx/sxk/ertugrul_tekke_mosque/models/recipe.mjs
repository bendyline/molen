// Ertuğrul Tekke Mosque: Ertuğrul Tekke Mosque in Yıldız, Istanbul: a two-storey timber mosque and lodge painted pale green with darker trim and arched upper windows, a slender white minaret at one corner and the domed cream stone tombs beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ertugrul_tekke_mosque',
  title: 'Ertuğrul Tekke Mosque',
  anchor: [29.00853614,41.04567974],
  heading: 149.03624347,
  description: 'Ertuğrul Tekke Mosque in Yıldız, Istanbul: a two-storey timber mosque and lodge painted pale green with darker trim and arched upper windows, a slender white minaret at one corner and the domed cream stone tombs beside it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-3.77,14.67],[-3.81,17.8],[3.26,17.84],[3.4,14.52],[8.85,14.63],[8.92,9.69],[6,9.77],[5.99,-12.56],[8.93,-12.63],[8.89,-17.38],[-8.99,-17.35],[-9.03,-11.58],[-5.71,-11.44],[-5.67,9.08],[-9.3,9],[-9.34,14.75]]
    }
  ],
  parts: [],
  ground: {
    x: -13.9,
    z: -22,
    step: 6,
    nx: 7,
    h: [2.1,1.3,0.6,-0.1,-0.7,-1.5,-2.2,2,1.1,0.4,-0.3,-0.9,-1.7,-2.5,1.8,1,0.3,-0.4,-1.1,-1.9,-2.7,1.7,1,0.3,-0.4,-1.2,-2,-2.8,1.6,0.9,0.2,-0.5,-1.2,-2,-3,1.6,0.9,0.2,-0.4,-1.1,-2,-3,1.7,1,0.3,-0.4,-1.2,-2.1,-3,1.8,1,0.3,-0.4,-1.2,-2.1,-2.9,1.9,1.1,0.4,-0.3,-1.2,-2,-2.7]
  }
};

const design = {
  front: 0,
  tone: { wall: 'b4bcaa', trim: '5f7464', roof: '7c6a62', base: 'c8b596', glass: '3a434a', door: '5a3424' },
  mat: { wall: 'wood_painted_lap', roof: 'tile_flat', base: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 8.4,
      floors: 2,
      face: {
        style: 'classical',
        bay: 2.6,
        w: 1.15,
        h: 0.62,
        sillAt: 0.2,
        frame: '7a4a34',
        trim: '5f7464',
        surround: 'lintel',
        rows: {
          "1": {
            style: 'classical',
            bay: 2.6,
            w: 1.15,
            h: 0.68,
            sillAt: 0.2,
            frame: '7a4a34',
            trim: '5f7464',
            surround: 'arch',
            head: 'round'
          }
        }
      },
      courses: [1],
      quoins: '5f7464',
      cornice: 'classical',
      corniceColor: '5f7464',
      base: { h: 1.4, out: 0.1, color: 'c8b596' },
      roof: { type: 'hip', pitch: 22, over: 0.6 }
    },
    {
      of: { rect: [13.4,2,6.56,6.56,0] },
      h: 4.4,
      floors: 1,
      color: 'c8b596',
      face: { style: 'arched', bay: 3, w: 0.8, h: 2.9, n: 1, sillAt: 0.1, frame: '3a342c', surround: 'arch', trim: 'c8b596' },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [13.4,2,2.72,8,22.5] },
      y: 4.4,
      h: 1.6,
      floors: 1,
      color: 'c8b596',
      face: 'blank',
      base: false,
      cornice: 'classical',
      roof: { type: 'dome', rise: 2.64, over: 0.25, ribs: true, color: '6e7880' }
    },
    {
      near: 1,
      of: { rect: [13.5,-8.1,5.904,5.904,0] },
      h: 4.4,
      floors: 1,
      color: 'c8b596',
      face: { style: 'arched', bay: 3, w: 0.7, h: 2.9, n: 1, sillAt: 0.1, frame: '3a342c', surround: 'arch', trim: 'c8b596' },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      near: 1,
      of: { circle: [13.5,-8.1,2.4480000000000004,8,22.5] },
      y: 4.4,
      h: 1.6,
      floors: 1,
      color: 'c8b596',
      face: 'blank',
      base: false,
      cornice: 'classical',
      roof: { type: 'dome', rise: 2.3760000000000003, over: 0.25, ribs: true, color: '6e7880' }
    }
  ],
  parts: [
    { t: 'front', mass: 1, edge: 0, shape: 'arch', w: 4.32, h: 1.5, thick: 0.3, color: 'c8b596' },
    { t: 'front', mass: 1, edge: 1, shape: 'arch', w: 4.32, h: 1.5, thick: 0.3, color: 'c8b596' },
    { t: 'front', mass: 1, edge: 2, shape: 'arch', w: 4.32, h: 1.5, thick: 0.3, color: 'c8b596' },
    { t: 'front', mass: 1, edge: 3, shape: 'arch', w: 4.32, h: 1.5, thick: 0.3, color: 'c8b596' },
    {
      t: 'turned',
      at: [10.280000000000001,-1.12],
      layers: [[0,0.6],[5.2,0.45],[5.6,0.55],[6.1,0.12]],
      color: 'c8b596',
      n: 8
    },
    { t: 'turned', at: [16.52,-1.12], layers: [[0,0.6],[5.2,0.45],[5.6,0.55],[6.1,0.12]], color: 'c8b596', n: 8 },
    {
      t: 'turned',
      at: [10.280000000000001,5.12],
      layers: [[0,0.6],[5.2,0.45],[5.6,0.55],[6.1,0.12]],
      color: 'c8b596',
      n: 8
    },
    { t: 'turned', at: [16.52,5.12], layers: [[0,0.6],[5.2,0.45],[5.6,0.55],[6.1,0.12]], color: 'c8b596', n: 8 },
    { t: 'turned', at: [13.4,2], layers: [[8.64,0.18],[9.24,0.3],[10.040000000000001,0.03]], color: 'c9a24a', n: 8 },
    { near: 1, t: 'front', mass: 3, edge: 0, shape: 'arch', w: 3.8880000000000003, h: 1.5, thick: 0.3, color: 'c8b596' },
    { near: 1, t: 'front', mass: 3, edge: 1, shape: 'arch', w: 3.8880000000000003, h: 1.5, thick: 0.3, color: 'c8b596' },
    { near: 1, t: 'front', mass: 3, edge: 2, shape: 'arch', w: 3.8880000000000003, h: 1.5, thick: 0.3, color: 'c8b596' },
    { near: 1, t: 'front', mass: 3, edge: 3, shape: 'arch', w: 3.8880000000000003, h: 1.5, thick: 0.3, color: 'c8b596' },
    {
      near: 1,
      t: 'turned',
      at: [10.692,-10.908],
      layers: [[0,0.6],[5.2,0.45],[5.6,0.55],[6.1,0.12]],
      color: 'c8b596',
      n: 8
    },
    {
      near: 1,
      t: 'turned',
      at: [16.308,-10.908],
      layers: [[0,0.6],[5.2,0.45],[5.6,0.55],[6.1,0.12]],
      color: 'c8b596',
      n: 8
    },
    {
      near: 1,
      t: 'turned',
      at: [10.692,-5.292],
      layers: [[0,0.6],[5.2,0.45],[5.6,0.55],[6.1,0.12]],
      color: 'c8b596',
      n: 8
    },
    {
      near: 1,
      t: 'turned',
      at: [16.308,-5.292],
      layers: [[0,0.6],[5.2,0.45],[5.6,0.55],[6.1,0.12]],
      color: 'c8b596',
      n: 8
    },
    {
      near: 1,
      t: 'turned',
      at: [13.5,-8.1],
      layers: [[8.376000000000001,0.18],[8.975999999999999,0.3],[9.776,0.03]],
      color: 'c9a24a',
      n: 8
    },
    { t: 'box', at: [7.6,0,10.6], size: [2.8,5,2.8], color: 'c8b596' },
    { t: 'minaret', at: [7.6,10.6], r: 0.95, h: 20, balconies: 1, top: 'dome', topColor: '6e7880', color: 'e6e3da' },
    { t: 'door', mass: 0, edge: 6, u: 0.3, w: 1.6, h: 2.8, steps: 2, hood: true }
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

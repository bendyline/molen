// Camden Fort Meagher: Casemate block of the coastal fort above Crosshaven: thick concrete and stone walls under a grassed top, with the photographed gateway of two ringed columns and a round arch at its north-west end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'camden_fort_meagher',
  title: 'Camden Fort Meagher',
  anchor: [-8.2775867,51.8087574],
  heading: 0.693476,
  description: 'Casemate block of the coastal fort above Crosshaven: thick concrete and stone walls under a grassed top, with the photographed gateway of two ringed columns and a round arch at its north-west end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-5.12,9.92],[6.01,9.81],[5.77,5.76],[3.2,6.26],[3.27,-11.44],[-5.07,-10.94]]}], parts: [] };

const design = {
  front: 4,
  tone: { wall: '8f8875', roof: '7b7a6c', roof2: '71824e', trim: 'a39c88', base: '7a7464', glass: '2a2c2b', door: '3b3a35' },
  mat: { wall: 'stone_ashlar', roof: 'gravel', roof2: 'gravel', trim: 'stone_ashlar', base: 'stone_ashlar' },
  masses: [
    {
      of: {
        ring: [[-5.1,9.9],[6,9.8],[5.8,5.8],[3.2,6.3],[3.3,-11.4],[1.3,-11.3],[1.3,-9],[-2.7,-9],[-2.7,-11.1],[-5.1,-10.9]]
      },
      h: 4,
      floors: 1,
      face: { style: 'slits', bay: 4, w: 0.5, h: 0.22, sillAt: 0.5 },
      faces: { "4": 'blank', "5": 'blank', "6": 'blank', "7": 'blank', "8": 'blank' },
      base: { h: 0.5, out: 0.14 },
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      y: 3.95,
      h: 1.05,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'hip', slot: 'roof2', color: '71824e', pitch: 24, top: 1.3, over: 0.25 }
    }
  ],
  parts: [
    { t: 'bands', mass: 1, ys: [0], h: 0.5, out: 0.22, color: 'a39c88' },
    { t: 'door', mass: 0, edge: 6, w: 2, h: 3.1, head: 'round', surround: 'arch', lights: [2,2], color: '3b3a35' },
    { t: 'box', at: [-2.25,0,-11.05], size: [1,1,1], color: 'a39c88', slot: 'trim' },
    {
      t: 'turned',
      at: [-2.25,-11.05],
      slot: 'trim',
      color: 'a39c88',
      layers: [[1,0.4],[1.55,0.4],[1.55,0.5],[2.05,0.5],[2.05,0.4],[2.5,0.4],[2.5,0.5],[3,0.5],[3,0.4],[3.4,0.4],[3.4,0.5],[3.96,0.5]]
    },
    { t: 'box', at: [0.85,0,-11.05], size: [1,1,1], color: 'a39c88', slot: 'trim' },
    {
      t: 'turned',
      at: [0.85,-11.05],
      slot: 'trim',
      color: 'a39c88',
      layers: [[1,0.4],[1.55,0.4],[1.55,0.5],[2.05,0.5],[2.05,0.4],[2.5,0.4],[2.5,0.5],[3,0.5],[3,0.4],[3.4,0.4],[3.4,0.5],[3.96,0.5]]
    },
    { t: 'box', at: [-0.7,3.3,-9.35], size: [3.98,0.75,0.6], color: 'a39c88', slot: 'trim' },
    {
      t: 'sheet',
      slot: 'roof2',
      color: '4f7a33',
      faces: [
        [[3.5,5.35,-11.72],[1.9,5.4,-11.72],[1.5,4.3,-11.75],[2.2,3.2,-11.75],[3.1,2.6,-11.72],[3.5,3.1,-11.72]],
        [[1.9,5.4,-11.7],[0.2,5.45,-11.7],[0.1,4.7,-11.73],[0.9,4.35,-11.73],[1.6,4.2,-11.73]],
        [[0.2,5.45,-11.68],[-3.2,5.4,-11.5],[-3.4,4.9,-11.52],[-1.8,4.55,-11.7],[0.1,4.7,-11.7]],
        [[3.62,5.3,-11.4],[3.62,5.35,-5.4],[3.62,4.1,-5.8],[3.62,3.4,-8.2],[3.62,2.3,-10.2],[3.62,2.7,-11.4]]
      ]
    }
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

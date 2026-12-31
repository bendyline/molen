// Barking Abbey: Barking Abbey: the low footings of the abbey church laid out on the green, with the stumps of its piers, and east of them the Curfew Tower, a ragstone gatehouse with a pointed archway, a large traceried window, battlements and a corner stair turret.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'barking_abbey',
  title: 'Barking Abbey',
  anchor: [0.07489311,51.53602576],
  heading: 91,
  description: 'Barking Abbey: the low footings of the abbey church laid out on the green, with the stumps of its piers, and east of them the Curfew Tower, a ragstone gatehouse with a pointed archway, a large traceried window, battlements and a corner stair turret.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -20.4,
    z: -101.9,
    step: 6,
    nx: 8,
    h: [1.8,1.8,1.8,1.7,1.6,1.6,1.5,1.5,1.8,1.8,1.8,1.7,1.6,1.6,1.6,1.5,1.8,1.8,1.8,1.7,1.6,1.6,1.6,1.6,1.9,1.8,1.8,1.7,1.7,1.7,1.6,1.6,1.9,1.8,1.8,1.8,1.8,1.7,1.6,1.6,1.8,1.8,1.8,1.8,1.8,1.7,1.6,1.6,1.8,1.8,1.7,1.7,1.7,1.7,1.6,1.6,1.8,1.7,1.7,1.6,1.6,1.5,1.5,1.5,1.7,1.7,1.6,1.5,1.4,1.4,1.4,1.4,1.6,1.5,1.4,1.4,1.4,1.4,1.4,1.4,1.5,1.4,1.3,1.2,1.2,1.2,1.2,1.3,1.4,1.3,1.1,1.1,1,1,1.1,1.1,1.3,1.1,1,0.9,0.8,0.8,0.9,1,1.2,0.9,0.7,0.7,0.6,0.7,0.8,0.8,1,0.8,0.5,0.5,0.5,0.5,0.6,0.7,0.9,0.6,0.4,0.3,0.2,0.3,0.4,0.6,0.7,0.5,0.2,0.1,0.1,0.2,0.3,0.5,0.6,0.3,0.1,0,0,0.1,0.2,0.4,0.5,0.2,0,-0.1,-0.1,0,0.2,0.3,0.4,0.1,-0.1,-0.2,-0.2,-0.1,0.1,0.3,0.3,0.1,-0.1,-0.2,-0.2,-0.1,0,0.2,0.2,0,-0.2,-0.2,-0.2,-0.1,0,0.2,0.2,0,-0.2,-0.2,-0.2,-0.1,0,0.2,0.2,0,-0.2,-0.2,-0.2,-0.1,0,0.1]
  }
};

const design = {
  front: 0,
  tone: { wall: 'b0a58c', trim: 'cfc6b0', roof: '7a766c', base: '96907e', door: '3a2e24', glass: '343a40' },
  mat: { wall: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,0.5,0.5,0]},"h":0.1,"hidden":true}],
  parts: [
    { t: 'wall', path: [[-8,31],[8,31]], h: 0.6, thick: 0.9, color: '96907e' },
    { t: 'wall', path: [[-8,30],[-8,7]], h: 0.6, thick: 0.9, color: '96907e' },
    { t: 'wall', path: [[-8,4],[-8,-6]], h: 0.6, thick: 0.9, color: '96907e' },
    { t: 'wall', path: [[8,31],[8,-6]], h: 0.6, thick: 0.9, color: '96907e' },
    { t: 'wall', path: [[-8,-6],[-16,-6]], h: 0.6, thick: 0.9, color: '96907e' },
    { t: 'wall', path: [[-16,-6],[-16,-16]], h: 0.6, thick: 0.9, color: '96907e' },
    { t: 'wall', path: [[-16,-16],[-8,-16]], h: 0.6, thick: 0.9, color: '96907e' },
    { t: 'wall', path: [[8,-6],[16,-6]], h: 0.6, thick: 0.9, color: '96907e' },
    { t: 'wall', path: [[16,-6],[16,-16]], h: 0.6, thick: 0.9, color: '96907e' },
    { t: 'wall', path: [[16,-16],[8,-16]], h: 0.6, thick: 0.9, color: '96907e' },
    { t: 'wall', path: [[-8,-16],[-8,-37]], h: 0.6, thick: 0.9, color: '96907e' },
    { t: 'wall', path: [[8,-16],[8,-37]], h: 0.6, thick: 0.9, color: '96907e' },
    { t: 'wall', path: [[8,-37],[-8,-37]], h: 0.6, thick: 0.9, color: '96907e' },
    { t: 'wall', path: [[-8,-23],[-1,-23]], h: 0.6, thick: 0.9, color: '96907e' },
    { t: 'wall', path: [[1,-23],[8,-23]], h: 0.6, thick: 0.9, color: '96907e' },
    { t: 'box', at: [-4.2,0,29], size: [1.1,0.5,1.25], color: '96907e' },
    { t: 'box', at: [-4.2,0,24.736], size: [1.1,0.5,1.25], color: '96907e' },
    { t: 'box', at: [-4.2,0,20.472], size: [1.1,0.5,1.25], color: '96907e' },
    { t: 'box', at: [-4.2,0,16.208], size: [1.1,0.5,1.25], color: '96907e' },
    { t: 'box', at: [-4.2,0,11.943999999999999], size: [1.1,0.5,1.25], color: '96907e' },
    { t: 'box', at: [-4.2,0,7.68], size: [1.1,0.5,1.25], color: '96907e' },
    { t: 'box', at: [-4.2,0,3.415999999999997], size: [1.1,0.5,1.25], color: '96907e' },
    { t: 'box', at: [-4.2,0,-0.8480000000000025], size: [1.1,0.5,1.25], color: '96907e' },
    { t: 'box', at: [-4.2,0,-5.112000000000002], size: [1.1,0.5,1.25], color: '96907e' },
    { t: 'box', at: [4.2,0,29], size: [1.1,0.5,1.25], color: '96907e' },
    { t: 'box', at: [4.2,0,24.736], size: [1.1,0.5,1.25], color: '96907e' },
    { t: 'box', at: [4.2,0,20.472], size: [1.1,0.5,1.25], color: '96907e' },
    { t: 'box', at: [4.2,0,16.208], size: [1.1,0.5,1.25], color: '96907e' },
    { t: 'box', at: [4.2,0,11.943999999999999], size: [1.1,0.5,1.25], color: '96907e' },
    { t: 'box', at: [4.2,0,7.68], size: [1.1,0.5,1.25], color: '96907e' },
    { t: 'box', at: [4.2,0,3.415999999999997], size: [1.1,0.5,1.25], color: '96907e' },
    { t: 'box', at: [4.2,0,-0.8480000000000025], size: [1.1,0.5,1.25], color: '96907e' },
    { t: 'box', at: [4.2,0,-5.112000000000002], size: [1.1,0.5,1.25], color: '96907e' },
    {
      t: 'gate',
      at: [-3.638,-93.951],
      deg: 0,
      w: 7.1,
      h: 11,
      thick: 6.6,
      arches: [{"w":3.5,"h":4.9,"head":"pointed"}],
      trim: 'cfc6b0',
      crenel: { w: 0.9, gap: 0.7, h: 0.9 }
    },
    { t: 'box', at: [-3.638,5.6,-90.591], size: [7.3,0.28,0.2], color: 'cfc6b0' },
    {
      t: 'window',
      at: [-3.638,-90.64099999999999],
      deg: 0,
      y: 7.1,
      w: 2.8,
      h: 3,
      head: 'pointed',
      lights: [3,3],
      surround: 'hood'
    },
    { t: 'window', at: [-3.638,-90.64099999999999], deg: 0, y: 5.95, w: 0.6, h: 0.8, head: 'round' },
    { t: 'box', at: [-6.9879999999999995,0,-90.351], size: [0.9,4.5,0.7], color: 'cfc6b0' },
    { t: 'box', at: [-6.9879999999999995,4.5,-90.50099999999999], size: [0.8,4,0.45], color: 'cfc6b0' },
    { t: 'box', at: [-0.2879999999999998,0,-90.351], size: [0.9,4.5,0.7], color: 'cfc6b0' },
    { t: 'box', at: [-0.2879999999999998,4.5,-90.50099999999999], size: [0.8,4,0.45], color: 'cfc6b0' },
    { t: 'box', at: [-3.638,5.6,-97.31099999999999], size: [7.3,0.28,0.2], color: 'cfc6b0' },
    {
      t: 'window',
      at: [-3.638,-97.261],
      deg: 180,
      y: 7.1,
      w: 2.8,
      h: 3,
      head: 'pointed',
      lights: [3,3],
      surround: 'hood'
    },
    { t: 'window', at: [-3.638,-97.261], deg: 180, y: 5.95, w: 0.6, h: 0.8, head: 'round' },
    { t: 'box', at: [-6.9879999999999995,0,-97.55099999999999], size: [0.9,4.5,0.7], color: 'cfc6b0' },
    { t: 'box', at: [-6.9879999999999995,4.5,-97.401], size: [0.8,4,0.45], color: 'cfc6b0' },
    { t: 'box', at: [-0.2879999999999998,0,-97.55099999999999], size: [0.9,4.5,0.7], color: 'cfc6b0' },
    { t: 'box', at: [-0.2879999999999998,4.5,-97.401], size: [0.8,4,0.45], color: 'cfc6b0' },
    { t: 'turned', at: [-7.2379999999999995,-96.55099999999999], layers: [[0,1.25],[13.4,1.15]], color: 'b0a58c', n: 8 },
    {
      t: 'turned',
      at: [-7.2379999999999995,-96.55099999999999],
      layers: [[13.4,1.35],[13.9,1.35]],
      color: 'cfc6b0',
      n: 8
    },
    { t: 'box', at: [-6.2379999999999995,13.9,-96.55099999999999], size: [0.55,0.6,0.55], color: 'cfc6b0' },
    { t: 'box', at: [-7.2379999999999995,13.9,-95.55099999999999], size: [0.55,0.6,0.55], color: 'cfc6b0' },
    { t: 'box', at: [-8.238,13.9,-96.55099999999999], size: [0.55,0.6,0.55], color: 'cfc6b0' },
    { t: 'box', at: [-7.2379999999999995,13.9,-97.55099999999999], size: [0.55,0.6,0.55], color: 'cfc6b0' }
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

// Staats Mill Covered Bridge: A bright red covered bridge of 1887 over a pond, on squared sandstone abutments. A high open strip shows the truss under a pale metal roof, which reaches out over the open ends.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'staats_mill_covered_bridge',
  title: 'Staats Mill Covered Bridge',
  anchor: [-81.6869983,38.7947189],
  heading: 104.03624,
  description: 'A bright red covered bridge of 1887 over a pond, on squared sandstone abutments. A high open strip shows the truss under a pale metal roof, which reaches out over the open ends.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  masses: [],
  tone: { wall: 'b23a3a', trim: 'a03434', roof: 'ccd3d4', base: '9c8f7a' },
  mat: { wall: 'wood_vertical', trim: 'wood_vertical', roof: 'metal_corrugated', base: 'stone_ashlar' },
  parts: [
    {
      t: 'coveredbridge',
      at: [0,0],
      len: 30.6,
      w: 4.83,
      h: 4.35,
      rise: 1.45,
      vent: 1.05,
      truss: 'howe',
      bays: 12,
      portal: { shape: 'flat', w: 4.25, h: 3.95 },
      drop: 3.4,
      abut: 3.4,
      stone: '9c8f7a',
      timber: '5e4a3e',
      over: 0.62,
      gable: 1.32
    },
    {
      t: 'sheet',
      faces: [
        [[-16.5,4.409999999999999,-2.935],[-16.5,4.409999999999999,2.935],[-16.5,5.78,0]],
        [[-16.5,4.069999999999999,-2.415],[-16.5,4.069999999999999,2.415],[-16.5,4.409999999999999,2.415],[-16.5,4.409999999999999,-2.415]],
        [[16.5,5.78,0],[16.5,4.409999999999999,2.935],[16.5,4.409999999999999,-2.935]],
        [[16.5,4.409999999999999,-2.415],[16.5,4.409999999999999,2.415],[16.5,4.069999999999999,2.415],[16.5,4.069999999999999,-2.415]]
      ],
      color: 'a03434',
      slot: 'wall'
    },
    {
      t: 'sheet',
      color: 'b23a3a',
      slot: 'wall',
      faces: [
        [[-15.75,0,-2.38],[-16.2,3.3,-2.38],[-15.3,3.3,-2.38],[-15.3,0,-2.38]],
        [[-15.3,0,2.38],[-15.3,3.3,2.38],[-16.2,3.3,2.38],[-15.75,0,2.38]],
        [[15.3,0,-2.38],[15.3,3.3,-2.38],[16.2,3.3,-2.38],[15.75,0,-2.38]],
        [[15.75,0,2.38],[16.2,3.3,2.38],[15.3,3.3,2.38],[15.3,0,2.38]]
      ]
    },
    { t: 'boxes', color: 'b23a3a', slot: 'wall', near: 1, at: [[0,-0.78,-2.43,30.4,1,0.12],[0,-0.78,2.43,30.4,1,0.12]] },
    {
      t: 'rods',
      color: '8c2f2f',
      near: 1,
      lines: [
        [[-15.2,3.1,-2.3],[-16.45,4.3,-2.3],0.11],
        [[-15.2,3.4,-2.45],[-15.2,4.2,-3],0.08],
        [[-15.2,3.1,2.3],[-16.45,4.3,2.3],0.11],
        [[-15.2,3.4,2.45],[-15.2,4.2,3],0.08],
        [[15.2,3.1,-2.3],[16.45,4.3,-2.3],0.11],
        [[15.2,3.4,-2.45],[15.2,4.2,-3],0.08],
        [[15.2,3.1,2.3],[16.45,4.3,2.3],0.11],
        [[15.2,3.4,2.45],[15.2,4.2,3],0.08]
      ]
    },
    {
      t: 'rods',
      color: '5e4a3e',
      near: 2,
      lines: [
        [[-12.75,3.42,-2.42],[-12.75,4.3,-2.98],0.07],
        [[-10.2,3.42,-2.42],[-10.2,4.3,-2.98],0.07],
        [[-7.65,3.42,-2.42],[-7.65,4.3,-2.98],0.07],
        [[-5.1000000000000005,3.42,-2.42],[-5.1000000000000005,4.3,-2.98],0.07],
        [[-2.5500000000000007,3.42,-2.42],[-2.5500000000000007,4.3,-2.98],0.07],
        [[0,3.42,-2.42],[0,4.3,-2.98],0.07],
        [[2.549999999999999,3.42,-2.42],[2.549999999999999,4.3,-2.98],0.07],
        [[5.099999999999998,3.42,-2.42],[5.099999999999998,4.3,-2.98],0.07],
        [[7.649999999999999,3.42,-2.42],[7.649999999999999,4.3,-2.98],0.07],
        [[10.2,3.42,-2.42],[10.2,4.3,-2.98],0.07],
        [[12.75,3.42,-2.42],[12.75,4.3,-2.98],0.07],
        [[-12.75,3.42,2.42],[-12.75,4.3,2.98],0.07],
        [[-10.2,3.42,2.42],[-10.2,4.3,2.98],0.07],
        [[-7.65,3.42,2.42],[-7.65,4.3,2.98],0.07],
        [[-5.1000000000000005,3.42,2.42],[-5.1000000000000005,4.3,2.98],0.07],
        [[-2.5500000000000007,3.42,2.42],[-2.5500000000000007,4.3,2.98],0.07],
        [[0,3.42,2.42],[0,4.3,2.98],0.07],
        [[2.549999999999999,3.42,2.42],[2.549999999999999,4.3,2.98],0.07],
        [[5.099999999999998,3.42,2.42],[5.099999999999998,4.3,2.98],0.07],
        [[7.649999999999999,3.42,2.42],[7.649999999999999,4.3,2.98],0.07],
        [[10.2,3.42,2.42],[10.2,4.3,2.98],0.07],
        [[12.75,3.42,2.42],[12.75,4.3,2.98],0.07]
      ]
    }
  ],
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

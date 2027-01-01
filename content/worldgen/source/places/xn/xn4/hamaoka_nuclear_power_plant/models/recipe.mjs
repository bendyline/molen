// Hamaoka Nuclear Power Plant: Hamaoka on the Enshu coast: blank warm-grey reactor and turbine blocks of different heights, a white vent stack braced by a steel lattice, and the tall panelled tsunami wall toward the sea.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hamaoka_nuclear_power_plant',
  title: 'Hamaoka Nuclear Power Plant',
  anchor: [138.1454,34.6211],
  heading: 0,
  description: 'Hamaoka on the Enshu coast: blank warm-grey reactor and turbine blocks of different heights, a white vent stack braced by a steel lattice, and the tall panelled tsunami wall toward the sea.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[38.06,-37.07],[46.9,-32.65],[48.38,-35.11],[62.87,-27.98],[88.92,-80.32],[77.86,-85.97],[80.32,-90.89],[68.53,-96.54],[66.07,-91.62],[52.55,-98.5],[59.43,-112.02],[14.96,-133.89],[23.07,-150.59],[-16.98,-170.5],[-21.65,-161.65],[-45.49,-173.69],[-73.99,-115.7],[-75.71,-116.44],[-79.64,-109.07],[-77.67,-108.09],[-79.15,-105.63],[8.08,-62.38],[6.85,-59.93],[-91.43,-108.58],[-129.03,-32.65],[-82.34,-9.31],[-88.48,2.73],[-80.38,6.91],[-74.48,-5.38],[-55.31,3.96],[-21.16,-64.59],[-17.47,-62.87],[-48.43,-0.22],[-43.03,2.24],[-37.62,-8.57],[11.77,16]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'bdb5a6', wall2: 'd0c9ba', trim: '6a6a66', roof: '8e8a80', base: '86827a', glass: '3c444a' },
  mat: { wall: 'concrete_plain', wall2: 'concrete_plain', roof: 'membrane', trim: 'concrete_plain' },
  masses: [
    {
      of: 'plan',
      h: 22,
      floors: 2,
      face: { style: 'slits', bay: 9, w: 1.2, h: 0.2 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { ring: [[46,-122],[-6,-122],[-6,-66],[46,-66]] },
      y: 22,
      h: 24,
      floors: 2,
      slot: 'wall2',
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: { ring: [[-30,-150],[-66,-150],[-66,-112],[-30,-112]] },
      y: 22,
      h: 18,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { ring: [[-50,-88],[-110,-88],[-110,-38],[-50,-38]] },
      y: 22,
      h: 12,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat', parapet: 1 }
    }
  ],
  parts: [
    { t: 'turned', at: [-30,-100], layers: [[22,3.6],[90,2.8],[90,3.4],[92,3.4]], color: 'eceae4', near: 0, n: 8 },
    {
      t: 'rods',
      lines: [
        [[-21,22,-91],[-25.95,76,-95.95],0.5],
        [[-39,22,-91],[-34.05,76,-95.95],0.5],
        [[-39,22,-109],[-34.05,76,-104.05],0.5],
        [[-21,22,-109],[-25.95,76,-104.05],0.5]
      ],
      color: '9a9e9c',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[-21,22,-91],[-37.7625,35.5,-92.2375],0.2],
        [[-22.2375,35.5,-92.2375],[-37.7625,35.5,-92.2375],0.2],
        [[-39,22,-91],[-37.7625,35.5,-107.7625],0.2],
        [[-37.7625,35.5,-92.2375],[-37.7625,35.5,-107.7625],0.2],
        [[-39,22,-109],[-22.2375,35.5,-107.7625],0.2],
        [[-37.7625,35.5,-107.7625],[-22.2375,35.5,-107.7625],0.2],
        [[-21,22,-109],[-22.2375,35.5,-92.2375],0.2],
        [[-22.2375,35.5,-107.7625],[-22.2375,35.5,-92.2375],0.2],
        [[-22.2375,35.5,-92.2375],[-36.525,49,-93.475],0.2],
        [[-23.475,49,-93.475],[-36.525,49,-93.475],0.2],
        [[-37.7625,35.5,-92.2375],[-36.525,49,-106.525],0.2],
        [[-36.525,49,-93.475],[-36.525,49,-106.525],0.2],
        [[-37.7625,35.5,-107.7625],[-23.475,49,-106.525],0.2],
        [[-36.525,49,-106.525],[-23.475,49,-106.525],0.2],
        [[-22.2375,35.5,-107.7625],[-23.475,49,-93.475],0.2],
        [[-23.475,49,-106.525],[-23.475,49,-93.475],0.2],
        [[-23.475,49,-93.475],[-35.2875,62.5,-94.7125],0.2],
        [[-24.7125,62.5,-94.7125],[-35.2875,62.5,-94.7125],0.2],
        [[-36.525,49,-93.475],[-35.2875,62.5,-105.2875],0.2],
        [[-35.2875,62.5,-94.7125],[-35.2875,62.5,-105.2875],0.2],
        [[-36.525,49,-106.525],[-24.7125,62.5,-105.2875],0.2],
        [[-35.2875,62.5,-105.2875],[-24.7125,62.5,-105.2875],0.2],
        [[-23.475,49,-106.525],[-24.7125,62.5,-94.7125],0.2],
        [[-24.7125,62.5,-105.2875],[-24.7125,62.5,-94.7125],0.2],
        [[-24.7125,62.5,-94.7125],[-34.05,76,-95.95],0.2],
        [[-25.95,76,-95.95],[-34.05,76,-95.95],0.2],
        [[-35.2875,62.5,-94.7125],[-34.05,76,-104.05],0.2],
        [[-34.05,76,-95.95],[-34.05,76,-104.05],0.2],
        [[-35.2875,62.5,-105.2875],[-25.95,76,-104.05],0.2],
        [[-34.05,76,-104.05],[-25.95,76,-104.05],0.2],
        [[-24.7125,62.5,-105.2875],[-25.95,76,-95.95],0.2],
        [[-25.95,76,-104.05],[-25.95,76,-95.95],0.2]
      ],
      color: '9a9e9c',
      near: 1
    },
    { t: 'box', at: [-20,0,68], size: [210,20,3], color: 'cdc9bf', deg: 0 },
    { t: 'box', at: [-125,0,68], size: [1.2,20.3,3.5], color: '7c7c78', deg: 0, slot: 'trim' },
    { t: 'box', at: [-111,0,68], size: [1.2,20.3,3.5], color: '7c7c78', deg: 0, slot: 'trim' },
    { t: 'box', at: [-97,0,68], size: [1.2,20.3,3.5], color: '7c7c78', deg: 0, slot: 'trim' },
    { t: 'box', at: [-83,0,68], size: [1.2,20.3,3.5], color: '7c7c78', deg: 0, slot: 'trim' },
    { t: 'box', at: [-69,0,68], size: [1.2,20.3,3.5], color: '7c7c78', deg: 0, slot: 'trim' },
    { t: 'box', at: [-55,0,68], size: [1.2,20.3,3.5], color: '7c7c78', deg: 0, slot: 'trim' },
    { t: 'box', at: [-41,0,68], size: [1.2,20.3,3.5], color: '7c7c78', deg: 0, slot: 'trim' },
    { t: 'box', at: [-27,0,68], size: [1.2,20.3,3.5], color: '7c7c78', deg: 0, slot: 'trim' },
    { t: 'box', at: [-13,0,68], size: [1.2,20.3,3.5], color: '7c7c78', deg: 0, slot: 'trim' },
    { t: 'box', at: [1,0,68], size: [1.2,20.3,3.5], color: '7c7c78', deg: 0, slot: 'trim' },
    { t: 'box', at: [15,0,68], size: [1.2,20.3,3.5], color: '7c7c78', deg: 0, slot: 'trim' },
    { t: 'box', at: [29,0,68], size: [1.2,20.3,3.5], color: '7c7c78', deg: 0, slot: 'trim' },
    { t: 'box', at: [43,0,68], size: [1.2,20.3,3.5], color: '7c7c78', deg: 0, slot: 'trim' },
    { t: 'box', at: [57,0,68], size: [1.2,20.3,3.5], color: '7c7c78', deg: 0, slot: 'trim' },
    { t: 'box', at: [71,0,68], size: [1.2,20.3,3.5], color: '7c7c78', deg: 0, slot: 'trim' },
    { t: 'box', at: [85,0,68], size: [1.2,20.3,3.5], color: '7c7c78', deg: 0, slot: 'trim' },
    { t: 'box', at: [-20,6.5,68], size: [210.4,0.9,3.3], color: '7c7c78', deg: 0, slot: 'trim' },
    { t: 'box', at: [-20,13,68], size: [210.4,0.9,3.3], color: '7c7c78', deg: 0, slot: 'trim' }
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

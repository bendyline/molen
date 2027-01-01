// The Covered Bridge That Outlasted Everything: A very long covered bridge of weathered brown vertical boards with a narrow open strip under the eaves, white arched portals with red-brown gables, and rubble stone piers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'knights_ferry_covered_bridge',
  title: 'The Covered Bridge That Outlasted Everything',
  anchor: [-120.663895,37.81974873],
  heading: 60.80251,
  description: 'A very long covered bridge of weathered brown vertical boards with a narrow open strip under the eaves, white arched portals with red-brown gables, and rubble stone piers.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones. The deck is fitted to the published ground at both banks; its true level was not measured."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  masses: [],
  tone: { wall: '7b5a41', trim: 'e6e1d6', roof: '4c4640', base: '8b7a62' },
  mat: { wall: 'wood_vertical', trim: 'wood_painted_lap', roof: 'metal_corrugated', base: 'stone_drywall' },
  parts: [
    {
      t: 'coveredbridge',
      at: [0,0],
      len: 116.8,
      w: 6.1,
      h: 4.9,
      rise: 1.9,
      vent: 0.4,
      truss: 'howe',
      bays: 36,
      portal: { shape: 'arch', w: 5, h: 4.75, rise: 0.95, color: '96584a' },
      drop: 11,
      abut: 3.4,
      stone: '8b7a62',
      timber: '6e523c',
      piers: [[-29.2,3.2],[0,3.2],[29.2,3.2]],
      over: 0.6,
      gable: 1.1
    },
    {
      t: 'boxes',
      color: 'e6e1d6',
      slot: 'trim',
      near: 1,
      at: [[-58.53,0,-2.78,0.2,4.2,0.42],[-58.55,3.9,-2.78,0.3,0.3,0.6],[-58.53,0,2.78,0.2,4.2,0.42],[-58.55,3.9,2.78,0.3,0.3,0.6],[58.53,0,-2.78,0.2,4.2,0.42],[58.55,3.9,-2.78,0.3,0.3,0.6],[58.53,0,2.78,0.2,4.2,0.42],[58.55,3.9,2.78,0.3,0.3,0.6]]
    },
    {
      t: 'rods',
      color: 'e6e1d6',
      near: 1,
      lines: [
        [[-58.52,3.86,-2.56],[-58.52,4.235029763717788,-2.3651316032288943],0.11],
        [[-58.52,4.235029763717788,-2.3651316032288943],[-58.52,4.552964645562817,-1.8101933598375615],0.11],
        [[-58.52,4.552964645562817,-1.8101933598375615],[-58.52,4.765401941861061,-0.9796695868546297],0.11],
        [[-58.52,4.765401941861061,-0.9796695868546297],[-58.52,4.84,1.567547902908612e-16],0.11],
        [[-58.52,4.84,1.567547902908612e-16],[-58.52,4.765401941861061,0.97966958685463],0.11],
        [[-58.52,4.765401941861061,0.97966958685463],[-58.52,4.552964645562817,1.810193359837562],0.11],
        [[-58.52,4.552964645562817,1.810193359837562],[-58.52,4.235029763717788,2.3651316032288943],0.11],
        [[-58.52,4.235029763717788,2.3651316032288943],[-58.52,3.86,2.56],0.11],
        [[58.52,3.86,-2.56],[58.52,4.235029763717788,-2.3651316032288943],0.11],
        [[58.52,4.235029763717788,-2.3651316032288943],[58.52,4.552964645562817,-1.8101933598375615],0.11],
        [[58.52,4.552964645562817,-1.8101933598375615],[58.52,4.765401941861061,-0.9796695868546297],0.11],
        [[58.52,4.765401941861061,-0.9796695868546297],[58.52,4.84,1.567547902908612e-16],0.11],
        [[58.52,4.84,1.567547902908612e-16],[58.52,4.765401941861061,0.97966958685463],0.11],
        [[58.52,4.765401941861061,0.97966958685463],[58.52,4.552964645562817,1.810193359837562],0.11],
        [[58.52,4.552964645562817,1.810193359837562],[58.52,4.235029763717788,2.3651316032288943],0.11],
        [[58.52,4.235029763717788,2.3651316032288943],[58.52,3.86,2.56],0.11]
      ]
    }
  ],
  bury: 2.5,
  raise: { by: [5.25, -0.004279, 0], foot: -11, top: -1 }
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

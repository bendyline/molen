// Karachi Nuclear Power Complex: Units 2 and 3 of the Karachi nuclear power complex on the Arabian Sea: two broad concrete containments with shallow domes, 213 m apart, each beside its turbine hall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'karachi_nuclear_power_complex',
  title: 'Karachi Nuclear Power Complex',
  anchor: [66.7749484,24.8518272],
  heading: 0,
  description: 'Units 2 and 3 of the Karachi nuclear power complex on the Arabian Sea: two broad concrete containments with shallow domes, 213 m apart, each beside its turbine hall.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -156.4,
    z: -157.9,
    step: 16,
    nx: 21,
    h: [6.9,6.1,6.1,6.1,6.1,7,7.2,6.4,5,3.7,2.8,2.3,2.3,2.5,3.4,4.2,5.1,5.1,5.1,3.6,3.2,6.9,6.1,6.1,6.1,6.1,7,7.2,6.4,5.6,4.6,3.7,3.2,3.2,3.2,3.4,4.1,4.1,4.1,4.1,3.4,3.2,5.9,5.2,5.2,5.2,5.2,6,7,6.4,6.1,5,3.7,3.2,3.2,3.2,3.2,3.3,3.3,3.3,3.3,3.2,3.8,5.3,5.2,5.2,5.2,5.2,5.3,6,6.2,5.6,4.7,3.7,3.2,3.2,3,2.3,2.3,2.3,2.3,3.1,3.9,4.1,3.6,3.7,4.3,4.3,3.7,3.6,3.7,3.8,3.7,3.5,2.9,2.4,2.4,2.3,2,1.3,1.3,1.3,1.5,3,3.9,2.6,3.1,2.6,1.9,1.7,1.1,1,1.5,1.7,1.7,1.5,1.4,1.4,1.4,1.2,0.4,-0.4,-0.4,0.3,2,3.6,2.2,2.2,0.8,-0.2,-0.8,-1.1,-1.1,0,0.5,0.1,0.1,0.5,0.5,0.5,0.3,-0.6,-1.5,-2.1,-0.8,1,2.4,1.5,1.3,0,-1.4,-1.8,-2.3,-1.9,-0.8,-0.1,-0.4,-0.7,-0.2,0.2,0.2,0,-1,-2.4,-2.8,-1.2,0.2,1.3,1.5,1,0.5,-0.8,-1.8,-2.3,-1.9,-1.2,-0.6,-0.4,-0.4,-0.2,0.2,0.2,0,-1.1,-2.9,-2.9,-1.2,-0.1,0.5,2,1.5,1,0.1,-1.3,-1.8,-1.8,-1.4,-1,-0.3,0.2,0.3,0.6,0.5,0,-1,-2.4,-2.4,-1.1,-0.4,-0.3,2.5,2.3,1.3,0.2,-0.8,-1.7,-1.8,-1.8,-1.4,-0.6,0,0.5,1.1,0.9,0,-1,-1.8,-1.8,-1,-0.9,-0.9,3,3,2,0.2,-0.8,-1.5,-1.8,-1.8,-1.8,-1.3,-0.4,0.4,0.9,0.8,-0.3,-1.2,-1.8,-1.8,-1,-0.9,-0.9,2,2.7,1.8,0.2,-0.8,-0.9,-1.5,-1.6,-1.6,-1.2,-0.4,0.2,0.4,0.5,-1,-1.8,-1.8,-1.7,-1,-0.9,-0.9,0.3,0.9,0.9,0.2,-0.6,-0.7,-0.7,-0.7,-0.7,-0.8,-0.3,0.2,0.2,-0.1,-0.9,-1.7,-1.6,-0.9,-0.9,-0.9,-0.9,-0.9,-0.7,0.1,0.2,1,1.1,1.1,1.1,0.5,0.2,0.2,0.6,0.8,0.2,0,-0.7,0.2,-0.8,-0.9,-0.9,-0.9,-0.1,-0.9,-0.8,0.2,1,2,2.1,2.1,1.4,0.6,0.6,1.1,0.8,0.2,0.3,1,1,0.2,0.1,-0.7,-0.9,0.7,-0.1,-0.8,0.2,1.9,2.9,3.1,2.4,1.5,1,1,1.1,1.1,1,1.2,1.9,1.1,1,0.3,0.1,-0.6,0.9,-0.1,-1.5,-0.6,2,3.7,3.4,2.5,1.5,1.1,1.5,1.9,1.9,1.9,2,2.1,1.1,0.4,-0.5,-0.7,-1.3,0.2,-0.8,-1.7,-0.9,1.2,3.8,3.9,3.2,2.3,1.9,2.4,2.9,2.7,2,1.4,1.3,0.4,-0.5,-1.4,-2.2,-2.5,-0.8,-1.7,-2.4,-1.5,0.4,3.1,4,3.5,2.6,2.2,2.7,3.2,2.7,1.2,0.4,-0.2,-0.5,-1.4,-2.4,-3.3,-3.5,-1.1,-2,-2.8,-2.4,-0.6,2.2,3.8,3.1,1.9,1.5,2.1,2.4,1.5,0.2,-1,-1.4,-1.4,-1.8,-2.7,-3.6,-3.8,-1,-1.5,-2.4,-2.3,-1,1.3,2.8,2.1,1,0.6,0.9,1,0.3,-0.8,-2.3,-2.3,-1.8,-1.8,-2.3,-3.1,-3.3,-0.9,-1,-1.5,-1.8,-1,0.5,1.2,0.9,0.1,-0.3,-0.3,-0.3,-0.6,-1.7,-2.9,-2.8,-2.3,-1.8,-1.8,-2.3,-2.7,-0.5,-0.6,-1,-1.5,-0.9,0,0.2,-0.1,-0.6,-0.9,-0.9,-0.9,-1.2,-2.1,-2.9,-3.2,-2.9,-1.9,-2.1,-2.2,-2.9,0.2,0,-0.6,-0.9,-0.9,0,0.2,-0.4,-0.8,-0.9,-0.9,-0.9,-1.2,-2.1,-3.2,-3.7,-3.1,-2.4,-3,-3.1,-3.6]
  }
};

const design = {
  tone: { wall: 'e2e0d8', wall2: 'c3c1ba', trim: '6d8ea6', roof: 'a3a7a6', base: '9a9c9a', glass: '4a6070' },
  mat: { wall: 'metal_painted', wall2: 'concrete_plain', roof: 'metal_painted', trim: 'metal_painted' },
  masses: [
    {
      of: { ring: [[-152.12,-128.87],[-150.65,-24.67],[-65.96,-25.87],[-67.43,-130.08]] },
      h: 38,
      floors: 4,
      face: { style: 'ribbon', h: 0.18, sillAt: 0.55 },
      base: { h: 4, out: 0.12, color: '9a9c9a' },
      cornice: 'band',
      roof: { type: 'gable', pitch: 4, dir: 90, over: 0.3, maxGable: 120 }
    },
    {
      of: { rect: [-103.15,-5.435000000000002,60,38.47,0] },
      h: 26,
      floors: 4,
      slot: 'wall2',
      face: { style: 'modern', bay: 8, w: 1.4, h: 0.22 },
      base: false,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-137.15,41.8,26,54,0] },
      h: 22,
      floors: 3,
      slot: 'wall2',
      face: { style: 'modern', bay: 8, w: 1.2, h: 0.2 },
      base: false,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-69.15,41.8,26,54,0] },
      h: 22,
      floors: 3,
      slot: 'wall2',
      face: { style: 'modern', bay: 8, w: 1.2, h: 0.2 },
      base: false,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-103.15,70.8,40,24,0] },
      h: 32,
      floors: 3,
      slot: 'wall2',
      face: 'blank',
      base: false,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { ring: [[67.43,-152.23],[68.9,-48.02],[153.59,-49.23],[152.12,-153.43]] },
      h: 38,
      floors: 4,
      face: { style: 'ribbon', h: 0.18, sillAt: 0.55 },
      base: { h: 4, out: 0.12, color: '9a9c9a' },
      cornice: 'band',
      roof: { type: 'gable', pitch: 4, dir: 90, over: 0.3, maxGable: 120 }
    },
    {
      of: { rect: [110.46,-19.39,60,57.260000000000005,0] },
      h: 26,
      floors: 4,
      slot: 'wall2',
      face: { style: 'modern', bay: 8, w: 1.4, h: 0.22 },
      base: false,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [76.46,37.24,26,54,0] },
      h: 22,
      floors: 3,
      slot: 'wall2',
      face: { style: 'modern', bay: 8, w: 1.2, h: 0.2 },
      base: false,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [144.45999999999998,37.24,26,54,0] },
      h: 22,
      floors: 3,
      slot: 'wall2',
      face: { style: 'modern', bay: 8, w: 1.2, h: 0.2 },
      base: false,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [110.46,66.24000000000001,40,24,0] },
      h: 32,
      floors: 3,
      slot: 'wall2',
      face: 'blank',
      base: false,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: {
        ring: [[-58.99,161.8],[74.66,162.94],[74.45,187.01],[61.1,186.88],[60.84,217.41],[16.22,217.03],[16.43,192.28],[2.13,192.16],[1.91,218.3],[-48.12,217.87],[-47.92,194.79],[-59.27,194.69]]
      },
      h: 16,
      floors: 3,
      face: { style: 'ribbon', h: 0.4 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.9 }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-103.15,37.8],
      layers: [[0,27],[52,27],[57.1,25.110000000000003],[62.54,19.71],[66.96000000000001,11.34],[69,0.4]],
      color: 'c3c1ba',
      n: 14,
      slot: 'wall2',
      far: 0
    },
    {
      t: 'turned',
      at: [-103.15,37.8],
      layers: [[0,27],[49,27],[49,27.9],[52,27.9],[52,26.6],[57.1,25.110000000000003],[62.54,19.71],[66.96000000000001,11.34],[69,0.4]],
      color: 'c3c1ba',
      n: 40,
      slot: 'wall2',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[-76.03,1,37.8],[-76.03,49,37.8],0.32],
        [[-89.59,1,61.286608950633976],[-89.59,49,61.286608950633976],0.32],
        [[-116.71000000000001,1,61.286608950633976],[-116.71000000000001,49,61.286608950633976],0.32],
        [[-130.27,1,37.8],[-130.27,49,37.8],0.32],
        [[-116.71000000000002,1,14.313391049366025],[-116.71000000000002,49,14.313391049366025],0.32],
        [[-89.59,1,14.313391049366022],[-89.59,49,14.313391049366022],0.32]
      ],
      color: 'aeaca5',
      slot: 'wall2',
      near: 2
    },
    {
      t: 'turned',
      at: [-103.15,37.8],
      layers: [[26,27.16],[26.7,27.16]],
      color: 'aeaca5',
      n: 40,
      slot: 'wall2',
      near: 2
    },
    {
      t: 'turned',
      at: [-103.15,37.8],
      layers: [[46,27.2],[46,29.4],[53,29.4],[53,25.6]],
      color: 'c3c1ba',
      n: 40,
      slot: 'wall2',
      near: 1
    },
    {
      t: 'turned',
      at: [-63.150000000000006,21.799999999999997],
      layers: [[0,2.5],[28.8,2],[72,1.8]],
      color: 'd8d8d4',
      n: 12,
      slot: 'wall2',
      near: 0
    },
    {
      t: 'turned',
      at: [-63.150000000000006,21.799999999999997],
      layers: [[69.6,1.92],[71.4,1.92]],
      color: 'b8463a',
      n: 16,
      slot: 'wall2',
      near: 1
    },
    {
      t: 'turned',
      at: [110.46,33.24],
      layers: [[0,27],[52,27],[57.1,25.110000000000003],[62.54,19.71],[66.96000000000001,11.34],[69,0.4]],
      color: 'c3c1ba',
      n: 14,
      slot: 'wall2',
      far: 0
    },
    {
      t: 'turned',
      at: [110.46,33.24],
      layers: [[0,27],[49,27],[49,27.9],[52,27.9],[52,26.6],[57.1,25.110000000000003],[62.54,19.71],[66.96000000000001,11.34],[69,0.4]],
      color: 'c3c1ba',
      n: 40,
      slot: 'wall2',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[137.57999999999998,1,33.24],[137.57999999999998,49,33.24],0.32],
        [[124.02,1,56.726608950633974],[124.02,49,56.726608950633974],0.32],
        [[96.9,1,56.72660895063398],[96.9,49,56.72660895063398],0.32],
        [[83.33999999999999,1,33.24],[83.33999999999999,49,33.24],0.32],
        [[96.89999999999998,1,9.75339104936603],[96.89999999999998,49,9.75339104936603],0.32],
        [[124.02,1,9.753391049366027],[124.02,49,9.753391049366027],0.32]
      ],
      color: 'aeaca5',
      slot: 'wall2',
      near: 2
    },
    {
      t: 'turned',
      at: [110.46,33.24],
      layers: [[26,27.16],[26.7,27.16]],
      color: 'aeaca5',
      n: 40,
      slot: 'wall2',
      near: 2
    },
    {
      t: 'turned',
      at: [110.46,33.24],
      layers: [[46,27.2],[46,29.4],[53,29.4],[53,25.6]],
      color: 'c3c1ba',
      n: 40,
      slot: 'wall2',
      near: 1
    },
    {
      t: 'turned',
      at: [150.45999999999998,17.240000000000002],
      layers: [[0,2.5],[28.8,2],[72,1.8]],
      color: 'd8d8d4',
      n: 12,
      slot: 'wall2',
      near: 0
    },
    {
      t: 'turned',
      at: [150.45999999999998,17.240000000000002],
      layers: [[69.6,1.92],[71.4,1.92]],
      color: 'b8463a',
      n: 16,
      slot: 'wall2',
      near: 1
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

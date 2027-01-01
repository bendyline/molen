// Koopvaarders Lock: The Koopvaarders lock at Den Helder: a sea lock of about ninety meters with double gate recesses at both heads, mitre gates that point outward, a road bridge at the seaward end and a small control building on the quay.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'koopvaarders_lock',
  title: 'Koopvaarders Lock',
  anchor: [4.78727574,52.94699102],
  heading: -64,
  description: 'The Koopvaarders lock at Den Helder: a sea lock of about ninety meters with double gate recesses at both heads, mitre gates that point outward, a road bridge at the seaward end and a small control building on the quay.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-15.33,14.53],[-17.32,11.69],[-20.7,11.74],[-22.34,14.95],[-21.98,19.77],[-15.06,19.2]]}],
  parts: []
};

const design = {
  bury: 1.2,
  ground: false,
  tone: {
    wall: 'a39c8e',
    wall2: '39504a',
    trim: 'd8d6cf',
    roof: '74787a',
    base: '8d877b',
    glass: '4c626c',
    door: '39444a',
    metal: '8b9296'
  },
  mat: { wall: 'concrete_plain', wall2: 'metal_painted', trim: 'concrete_plain', roof: 'membrane', base: 'concrete_plain' },
  masses: [
    {
      of: 'plan',
      h: 6.6,
      floors: [3.2,3.4],
      color: 'c9c3b6',
      face: { style: 'modern', bay: 3, w: 1.4, h: 0.42, rows: { "1": { ribbon: true, h: 0.64, mullion: 1.3, sillAt: 0.24 } } },
      base: { h: 0.4, out: 0.04 },
      cornice: 'band',
      corniceColor: '5a6468',
      roof: { type: 'flat', color: '74787a' }
    },
    {
      of: { rect: [-58.3,0.2,8.66,0.7,108.85] },
      y: -5,
      h: 5.95,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'trim', color: '8f8a80' }
    },
    {
      of: { rect: [-58.1,8.25,8.52,0.7,-112.05] },
      y: -5,
      h: 5.95,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'trim', color: '8f8a80' }
    },
    {
      of: { rect: [58.2,-8.2,8.43,0.7,67.69] },
      y: -5,
      h: 5.95,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'trim', color: '8f8a80' }
    },
    {
      of: { rect: [58.75,-0.2,8.46,0.7,-75.64] },
      y: -5,
      h: 5.95,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'trim', color: '8f8a80' }
    },
    {
      of: { rect: [-73.3,5.4,24,8.4,85.4] },
      y: 0.25,
      h: 0.75,
      floors: 1,
      slot: 'wall2',
      color: '5f6b6e',
      face: 'blank',
      base: false,
      roof: { type: 'flat', color: '55585a' }
    },
    {
      of: { rect: [-66.6,20,3.6,3.2,85.4] },
      h: 3.4,
      floors: 1,
      color: 'c9c3b6',
      face: { ribbon: true, h: 0.45, mullion: 1, sillAt: 0.36 },
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[-79.6,-2.7],[-68.3,-3.7],[-68.3,-5.6],[-58.3,-6.3]],
      thick: 1.3,
      h: 0.5,
      color: 'b3ac9e',
      near: 0
    },
    { t: 'wall', path: [[-58.3,-4.5],[-53.4,-4.6]], thick: 1.3, h: 0.54, color: 'b3ac9e', near: 1 },
    {
      t: 'wall',
      path: [[-53.6,-6.6],[-43,-7.4],[-43,-5.4],[41.7,-11.8],[41.7,-13.7],[52.6,-14.4]],
      thick: 1.3,
      h: 0.5,
      color: 'b3ac9e',
      near: 0
    },
    { t: 'wall', path: [[52.6,-12.6],[56.6,-12.8]], thick: 1.3, h: 0.54, color: 'b3ac9e', near: 1 },
    { t: 'wall', path: [[56.6,-14.6],[67.4,-15.5],[67.4,-13.6],[84,-13]], thick: 1.3, h: 0.5, color: 'b3ac9e', near: 0 },
    { t: 'wall', path: [[84,3.9],[68.7,3.7],[68.7,5.7],[57.9,6.4]], thick: 1.3, h: 0.54, color: 'b3ac9e', near: 0 },
    { t: 'wall', path: [[57.9,4.6],[53.6,4.9]], thick: 1.3, h: 0.5, color: 'b3ac9e', near: 1 },
    {
      t: 'wall',
      path: [[53.6,6.8],[42.2,7.4],[42.2,5.7],[-41.6,11.9],[-41.6,13.9],[-52.8,14.6]],
      thick: 1.3,
      h: 0.54,
      color: 'b3ac9e',
      near: 0
    },
    { t: 'wall', path: [[-52.8,12.6],[-56.5,12.9]], thick: 1.3, h: 0.5, color: 'b3ac9e', near: 1 },
    {
      t: 'wall',
      path: [[-56.5,14.8],[-67.4,15.7],[-67.4,13.7],[-78.4,14.6]],
      thick: 1.3,
      h: 0.54,
      color: 'b3ac9e',
      near: 0
    },
    { t: 'balustrade', near: 1, mass: 1, edges: [2], kind: 1, y: 5.95, h: 1, color: 'd9d9d2' },
    { t: 'balustrade', near: 1, mass: 2, edges: [0], kind: 1, y: 5.95, h: 1, color: 'd9d9d2' },
    { t: 'balustrade', near: 1, mass: 3, edges: [2], kind: 1, y: 5.95, h: 1, color: 'd9d9d2' },
    { t: 'balustrade', near: 1, mass: 4, edges: [0], kind: 1, y: 5.95, h: 1, color: 'd9d9d2' },
    { t: 'balustrade', near: 1, mass: 5, edges: [0,2], kind: 1, y: 0.75, h: 1.1, d: -0.2, color: 'e2e2dc' },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: '8b9296',
      at: [[-57.5,0,-7.6,2.6,1.2,1.2,-4],[-57.5,0,16,2.6,1.2,1.2,-4],[57.2,0,-16.2,2.6,1.2,1.2,-4],[58.4,0,8,2.6,1.2,1.2,-4],[-48,0,-9.2,2.6,1.2,1.2,-4],[-48,0,16.4,2.6,1.2,1.2,-4],[47,0,-15.8,2.6,1.2,1.2,-4],[48,0,8.8,2.6,1.2,1.2,-4]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: '2f3234',
      at: [[-34,0,-8.38,0.4,1.05,0.4,0],[-34,0,13,0.4,1.05,0.4,0],[-20,0,-9.44,0.4,1.05,0.4,0],[-20,0,11.96,0.4,1.05,0.4,0],[-6,0,-10.49,0.4,1.05,0.4,0],[-6,0,10.92,0.4,1.05,0.4,0],[8,0,-11.55,0.4,1.05,0.4,0],[8,0,9.88,0.4,1.05,0.4,0],[22,0,-12.61,0.4,1.05,0.4,0],[22,0,8.83,0.4,1.05,0.4,0],[36,0,-13.66,0.4,1.05,0.4,0],[36,0,7.79,0.4,1.05,0.4,0]]
    },
    {
      t: 'rods',
      near: 1,
      color: '9aa0a2',
      lines: [
        [[-62,0,-9],[-62,8,-9],0.09],
        [[-30,0,-10.5],[-30,8,-10.5],0.09],
        [[4,0,-13],[4,8,-13],0.09],
        [[36,0,-15.6],[36,8,-15.6],0.09],
        [[62,0,-18.5],[62,8,-18.5],0.09],
        [[-62,0,18.6],[-62,8,18.6],0.09],
        [[4,0,13.4],[4,8,13.4],0.09],
        [[38,0,11],[38,8,11],0.09],
        [[62,0,9],[62,8,9],0.09]
      ]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'c9ccca',
      at: [[-62,8,-9,1.1,0.16,0.4,90],[-30,8,-10.5,1.1,0.16,0.4,90],[4,8,-13,1.1,0.16,0.4,90],[36,8,-15.6,1.1,0.16,0.4,90],[62,8,-18.5,1.1,0.16,0.4,90],[-62,8,18.6,1.1,0.16,0.4,90],[4,8,13.4,1.1,0.16,0.4,90],[38,8,11,1.1,0.16,0.4,90],[62,8,9,1.1,0.16,0.4,90]]
    },
    {
      t: 'rods',
      near: 1,
      color: 'c4483e',
      lines: [[[-78.5,1.1,-8],[-73.8,1.1,-7.7],0.07],[[-68,1.1,18.6],[-72.6,1.1,18.9],0.07]]
    },
    {
      t: 'rods',
      color: '5b4a38',
      lines: [
        [[-86,-3,17.5],[-86,2.2,17.5],0.3],
        [[-94,-3,18.1],[-94,2.2,18.1],0.3],
        [[-102,-3,18.7],[-102,2.2,18.7],0.3],
        [[-110,-3,19.3],[-110,2.2,19.3],0.3]
      ]
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

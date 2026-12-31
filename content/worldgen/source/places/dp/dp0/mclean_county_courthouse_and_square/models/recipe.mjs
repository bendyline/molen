// McLean County Courthouse and Square: The old McLean County Courthouse in Bloomington: a pale stone block with a rusticated arched ground floor, columned pediments on all four sides, a roof balustrade and a tall drum with clock faces under a dark copper dome.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mclean_county_courthouse_and_square',
  title: 'McLean County Courthouse and Square',
  anchor: [-88.99415108,40.48001527],
  heading: -90,
  description: 'The old McLean County Courthouse in Bloomington: a pale stone block with a rusticated arched ground floor, columned pediments on all four sides, a roof balustrade and a tall drum with clock faces under a dark copper dome.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[12.14,-13.32],[12.14,-15.14],[5.56,-14.91],[5.56,-16.5],[-7.16,-16.05],[-6.93,-14.46],[-13.52,-14.46],[-13.29,-12.41],[-21.69,-11.96],[-21.47,-5.6],[-21.92,-5.6],[-21.01,13.48],[-12.61,13.25],[-12.61,15.29],[-6.02,15.07],[-6.02,16.66],[6.47,16.2],[6.69,14.61],[13.05,14.39],[13.05,12.57],[21.46,12.11],[21.23,5.3],[21.68,5.3],[20.55,-13.55]]
    }
  ],
  parts: []
};

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'cbbe9e', trim: 'd8ceb0', base: 'ab9f86', roof: '77726a', glass: '2b323a', door: '3a2c22' },
  mat: { wall: 'stone_limestone', trim: 'stone_limestone', base: 'stone_limestone', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 8,
      floors: [2.4,5.6],
      color: 'bfb192',
      face: {
        style: 'arched',
        bay: 3.9,
        w: 1.9,
        h: 0.72,
        sillAt: 0.12,
        lights: [2,3],
        surround: 'arch',
        rows: { "0": { head: 'flat', h: 0.55, surround: 'flat', w: 1.4 } }
      },
      base: { h: 0.6, out: 0.2 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -0.15,
      y: 8,
      h: 10,
      floors: 2,
      face: { bay: 3.9, w: 1.5, h: 0.62, lights: [2,2], surround: 'hood', rows: { "0": { surround: 'pediment' } } },
      base: false,
      quoins: 'd8ceb0',
      cornice: 'classical',
      corniceScale: 2,
      dentils: true,
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { circle: [0,0,6.6,8,22.5] },
      y: 18,
      h: 5,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'classical',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 1,
      edge: 3,
      w: 12.6,
      depth: 1.1,
      y: 8,
      h: 8.4,
      n: 4,
      r: 0.42,
      order: 'corinthian',
      ped: 3,
      open: true,
      near: 1
    },
    {
      t: 'portico',
      mass: 1,
      edge: 15,
      w: 12.4,
      depth: 1.1,
      y: 8,
      h: 8.4,
      n: 4,
      r: 0.42,
      order: 'corinthian',
      ped: 3,
      open: true,
      near: 1
    },
    {
      t: 'portico',
      mass: 1,
      edge: 10,
      w: 17,
      depth: 1.1,
      y: 8,
      h: 8.4,
      n: 6,
      r: 0.42,
      order: 'corinthian',
      ped: 3,
      open: true,
      near: 1
    },
    {
      t: 'portico',
      mass: 1,
      edge: 22,
      w: 11.2,
      depth: 1.1,
      y: 8,
      h: 8.4,
      n: 4,
      r: 0.42,
      order: 'corinthian',
      ped: 3,
      open: true,
      near: 1
    },
    { t: 'balustrade', mass: 1, edges: 'all', y: 10.5, h: 1.1, near: 2 },
    { t: 'arcade', mass: 0, edge: 3, depth: 1.2, h: 6.2, bay: 3.9, w: 2.6, thick: 0.6, head: 'round', near: 2 },
    { t: 'door', mass: 0, edge: 3, w: 2.6, h: 4.6, head: 'round' },
    { t: 'steps', mass: 0, edge: 3, n: 8, w: 11, h: 1.6, out: 4 },
    {
      t: 'dome',
      at: [0,0],
      y: 23,
      r: 4.9,
      drum: 4.6,
      rise: 5.6,
      shape: 'dome',
      n: 16,
      wins: 16,
      columns: 12,
      ribs: 12,
      dome: '5e3b30',
      lantern: true
    },
    { t: 'boxes', slot: 'trim', color: 'd8ceb0', near: 1, at: [[0,19,6.15,3.2,3.6,0.5,0]] },
    { t: 'boxes', slot: 'trim', color: 'f0ede2', near: 1, at: [[0,19.7,6.45,2,2,0.14,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '35302a',
      near: 1,
      at: [[0,20.6,6.54,0.12,0.9,0.06,0],[0,20.6,6.55,0.7,0.12,0.06,0]]
    },
    { t: 'boxes', slot: 'trim', color: 'd8ceb0', near: 1, at: [[6.15,19,3.7657889073781115e-16,3.2,3.6,0.5,90]] },
    { t: 'boxes', slot: 'trim', color: 'f0ede2', near: 1, at: [[6.45,19.7,3.9494859272502143e-16,2,2,0.14,90]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '35302a',
      near: 1,
      at: [[6.54,20.6,4.004595033211845e-16,0.12,0.9,0.06,90],[6.55,20.6,4.0107182672075816e-16,0.7,0.12,0.06,90]]
    },
    { t: 'boxes', slot: 'trim', color: 'd8ceb0', near: 1, at: [[7.531577814756223e-16,19,-6.15,3.2,3.6,0.5,180]] },
    { t: 'boxes', slot: 'trim', color: 'f0ede2', near: 1, at: [[7.898971854500429e-16,19.7,-6.45,2,2,0.14,180]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '35302a',
      near: 1,
      at: [[8.00919006642369e-16,20.6,-6.54,0.12,0.9,0.06,180],[8.021436534415163e-16,20.6,-6.55,0.7,0.12,0.06,180]]
    },
    { t: 'boxes', slot: 'trim', color: 'd8ceb0', near: 1, at: [[-6.15,19,-1.1297366722134334e-15,3.2,3.6,0.5,270]] },
    { t: 'boxes', slot: 'trim', color: 'f0ede2', near: 1, at: [[-6.45,19.7,-1.1848457781750643e-15,2,2,0.14,270]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '35302a',
      near: 1,
      at: [[-6.54,20.6,-1.2013785099635533e-15,0.12,0.9,0.06,270],[-6.55,20.6,-1.2032154801622745e-15,0.7,0.12,0.06,270]]
    },
    { t: 'finial', at: [0,0], y: 36.4, h: 4, kind: 'spire', color: '6f8a70' }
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

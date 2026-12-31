// Colțea Church: Coltea Church in Bucharest: a cream Brancovan-style Orthodox church with an open porch of stone columns and arches, a carved string course, and two slim white octagonal towers with dark caps over brown tiled roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'coltea_church',
  title: 'Colțea Church',
  anchor: [26.1033886,44.434668],
  heading: 78,
  description: 'Coltea Church in Bucharest: a cream Brancovan-style Orthodox church with an open porch of stone columns and arches, a carved string course, and two slim white octagonal towers with dark caps over brown tiled roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'd2c2a2', trim: 'e9e4d8', roof: '8a5a44', base: 'b4a589', glass: '2f3440', door: '4a2e20' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: {
        ring: [[4.9,9.2],[5.3,1.5],[7.2,-0.3],[7.8,-1.9],[7.7,-3.7],[7.2,-5.5],[5.6,-7.2],[5.7,-9.8],[5,-11.7],[4,-13],[2.5,-13.9],[0.6,-14.3],[-1.2,-14.1],[-2.7,-13.3],[-3.9,-11.8],[-4.7,-10.2],[-4.8,-7.4],[-6.4,-6],[-7.2,-4.2],[-6.8,-0.9],[-5.1,1.2],[-5.4,9.2]]
      },
      h: 8,
      floors: [4,4],
      face: { style: 'arched', bay: 3.6, w: 0.8, h: 0.5, surround: 'arch', trim: 'e9e4d8', rows: { "1": { w: 0.7, h: 0.42 } } },
      courses: [1],
      base: { h: 0.7, out: 0.15 },
      cornice: 'corbel',
      corniceColor: 'e9e4d8',
      roof: { type: 'hip', pitch: 30, over: 0.9 }
    },
    {
      of: { rect: [-0.2,12.4,10.6,6.2,0] },
      y: 4.3,
      h: 1.6,
      floors: 1,
      color: 'd2c2a2',
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'hip', pitch: 26, over: 0.8 }
    },
    { of: { rect: [-0.2,12.4,10.6,6.2,0] }, h: 0.6, hidden: true }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 2,
      edges: [0],
      depth: 0,
      thick: 0.45,
      h: 4.3,
      bay: 2.65,
      w: 2.1,
      open: 3.5,
      head: 'round',
      color: 'e9e4d8',
      roof: 0
    },
    {
      t: 'arcade',
      mass: 2,
      edges: [1,3],
      depth: 0,
      thick: 0.45,
      h: 4.3,
      bay: 3,
      w: 2.3,
      open: 3.5,
      head: 'round',
      color: 'e9e4d8',
      roof: 0
    },
    { t: 'door', mass: 0, edge: 21, w: 1.8, h: 3, head: 'round' },
    {
      t: 'dome',
      at: [-0.6,6],
      y: 9.5,
      r: 2.7,
      n: 8,
      drum: 8,
      rise: 2.6,
      wins: 8,
      shape: 'kicked',
      ribs: 8,
      dome: '4a3c36',
      roofSlot: 'wall',
      finial: 'cross',
      finialH: 1.6,
      color: 'e9e4d8'
    },
    {
      t: 'dome',
      at: [0,-3.4],
      y: 9.5,
      r: 2.6500000000000004,
      n: 8,
      drum: 8,
      rise: 2.6,
      wins: 8,
      shape: 'kicked',
      ribs: 8,
      dome: '4a3c36',
      roofSlot: 'wall',
      finial: 'cross',
      finialH: 1.6,
      color: 'e9e4d8'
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

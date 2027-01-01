// Carrollton Covered Bridge: A red covered bridge with vertical boards and a narrow open strip under a dark roof. Diagonal braces cut the corners of the portals, and a white ornament of four petals marks each gable.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'carrollton_covered_bridge',
  title: 'Carrollton Covered Bridge',
  anchor: [-80.0864917,39.0901494],
  heading: 35.942,
  description: 'A red covered bridge with vertical boards and a narrow open strip under a dark roof. Diagonal braces cut the corners of the portals, and a white ornament of four petals marks each gable.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones. The deck is fitted to the published ground at both banks; its true level was not measured."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  masses: [],
  tone: { wall: 'a2483b', trim: 'a2483b', roof: '4a4f51', base: '9a8667' },
  mat: { wall: 'wood_vertical', trim: 'wood_painted_lap', roof: 'metal_painted', base: 'stone_ashlar' },
  parts: [
    {
      t: 'coveredbridge',
      at: [0,0],
      len: 49,
      w: 5.1,
      h: 4.4,
      rise: 1.8,
      vent: 0.45,
      truss: 'x',
      bays: 15,
      portal: { shape: 'cant', w: 4.2, h: 3.75, cut: 0.95 },
      drop: 8,
      abut: 3.4,
      stone: '9a8667',
      timber: '6d4b3e',
      over: 0.42,
      gable: 0.4
    },
    {
      t: 'boxes',
      color: 'a2483b',
      slot: 'wall',
      near: 1,
      at: [[0,-0.95,-2.57,45.4,1.15,0.12],[0,-0.95,2.57,45.4,1.15,0.12]]
    },
    {
      t: 'sheet',
      color: 'a2483b',
      slot: 'trim',
      near: 1,
      faces: [[[-24.58,4.25,-2.6],[-24.58,4.25,2.6],[-24.58,6.12,0]],[[24.58,6.12,0],[24.58,4.25,2.6],[24.58,4.25,-2.6]]]
    },
    {
      t: 'boxes',
      color: '8c3b30',
      slot: 'trim',
      near: 1,
      at: [[-24.6,4.05,0,0.12,0.22,5.15],[24.6,4.05,0,0.12,0.22,5.15]]
    },
    {
      t: 'rods',
      color: '8c3b30',
      near: 2,
      lines: [
        [[-24.57,2.55,-2.35],[-24.57,4.02,-0.95],0.11],
        [[-24.57,2.55,2.35],[-24.57,4.02,0.95],0.11],
        [[24.57,2.55,-2.35],[24.57,4.02,-0.95],0.11],
        [[24.57,2.55,2.35],[24.57,4.02,0.95],0.11]
      ]
    },
    {
      t: 'sheet',
      color: 'f1efe8',
      slot: 'base',
      near: 1,
      faces: [
        [[-24.66,5.15,0],[-24.66,5.44,0.075],[-24.66,5.74,0],[-24.66,5.44,-0.075]],
        [[-24.66,5.09,0],[-24.66,4.8,-0.075],[-24.66,4.5,0],[-24.66,4.8,0.075]],
        [[-24.66,5.045,0.32],[-24.66,5.12,0.62],[-24.66,5.195,0.32],[-24.66,5.12,0.03]],
        [[-24.66,5.195,-0.32],[-24.66,5.12,-0.62],[-24.66,5.045,-0.32],[-24.66,5.12,-0.03]],
        [[24.66,5.44,-0.075],[24.66,5.74,0],[24.66,5.44,0.075],[24.66,5.15,0]],
        [[24.66,4.8,0.075],[24.66,4.5,0],[24.66,4.8,-0.075],[24.66,5.09,0]],
        [[24.66,5.12,0.03],[24.66,5.195,0.32],[24.66,5.12,0.62],[24.66,5.045,0.32]],
        [[24.66,5.12,-0.03],[24.66,5.045,-0.32],[24.66,5.12,-0.62],[24.66,5.195,-0.32]]
      ]
    },
    { t: 'boxes', color: 'a39f94', slot: 'base', at: [[-6.5,-1.75,0,1.2,0.75,6],[6.5,-1.75,0,1.2,0.75,6]] },
    { t: 'rods', color: 'a39f94', slot: 'base', lines: [[[-6.5,-8,-2.2],[-6.5,-1.7,-2.2],0.48]] },
    { t: 'rods', color: 'a39f94', slot: 'base', lines: [[[-6.5,-8,2.2],[-6.5,-1.7,2.2],0.48]] },
    { t: 'rods', color: 'a39f94', slot: 'base', lines: [[[6.5,-8,-2.2],[6.5,-1.7,-2.2],0.48]] },
    { t: 'rods', color: 'a39f94', slot: 'base', lines: [[[6.5,-8,2.2],[6.5,-1.7,2.2],0.48]] }
  ],
  bury: 2.5,
  raise: { by: [2.85, 0.034694, 0], foot: -8, top: -1 }
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

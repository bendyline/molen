// North Dakota Heritage Center: The North Dakota Heritage Center in Bismarck: a tall glass cube set corner-first in a forecourt of round sandstone concretions, flanked by rust-red metal boxes, flat white canopies and long blank walls of pale stone.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'north_dakota_heritage_center',
  title: 'North Dakota Heritage Center',
  anchor: [-100.78001943,46.81930677],
  heading: 1.273,
  description: 'The North Dakota Heritage Center in Bismarck: a tall glass cube set corner-first in a forecourt of round sandstone concretions, flanked by rust-red metal boxes, flat white canopies and long blank walls of pale stone.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-15.03,-19.36],[-44.78,12.36],[-60.52,12.51],[-60.1,49.08],[-28.84,49],[-21.32,56.4],[-19.52,54.52],[-24.17,47.47],[-23.94,21.51],[-7.39,2.74],[29.6,2.74],[49.68,23.14],[61.07,11.85],[36.4,-13.15],[29.65,-13.2],[29.55,-45.49],[29.72,-56.32],[-14.84,-56.35]]
    },
    {
      ring: [[29.65,-13.2],[36.4,-13.15],[61.07,11.85],[49.68,23.14],[49.81,29.06],[70.85,29],[70.79,16.74],[78.35,16.57],[78.46,-5.9],[100.12,-6.19],[100.14,-14.36],[134.68,-14.32],[134.63,-34.75],[104.6,-34.69],[104.48,-30.4],[99.17,-30.48],[99.09,-42.74],[69.67,-42.71],[69.57,-38.01],[65.07,-38.11],[65.03,-49.55],[35.39,-49.51],[35.28,-45.61],[29.55,-45.49]]
    },
    { ring: [[-38.88,65.98],[-16.33,87.96],[-1.14,72.29],[-19.52,54.52],[-21.32,56.4],[-28.84,49],[-39.06,49.23]] }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 9,
  tone: { wall: 'ccb498', wall2: '713e40', trim: 'd9d8d4', roof: '6b6964', base: 'a8957c', glass: '4e7d80', door: '39434d' },
  mat: { wall: 'stone_limestone', wall2: 'metal_painted', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 9.4,
      floors: 1,
      face: 'blank',
      base: { h: 0.4, out: 0.06 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: 'plan:1',
      h: 8.6,
      floors: 2,
      face: { style: 'ribbon', h: 0.22 },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: 'plan:2',
      h: 6,
      floors: 1,
      face: { style: 'modern', bay: 6, w: 2.4 },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-15,5.6,11,7.2,0] },
      y: 0.02,
      h: 13.6,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      faces: { "0": { style: 'modern', n: 2, w: 3, h: 0.28, sillAt: 0.02 } },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [21,5.6,11,7.2,0] },
      y: 0.02,
      h: 13.6,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      faces: { "0": { style: 'modern', n: 2, w: 3, h: 0.28, sillAt: 0.02 } },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [3,9,15,15,45] },
      y: 0.02,
      h: 20,
      floors: 5,
      face: { style: 'curtain', bay: 1.8, frame: 'e4e8e8' },
      base: false,
      cornice: 'modern',
      corniceColor: 'e4e6e4',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'box', at: [-13,4.7,10.4], size: [15,0.4,4], color: 'e2e3e0' },
    { t: 'box', at: [19,4.7,10.4], size: [15,0.4,4], color: 'e2e3e0' },
    {
      t: 'rock',
      at: [-19,27],
      w: 3.6,
      d: 3.24,
      h: 2.6,
      seed: 1,
      shape: 'boulder',
      rough: 0.08,
      color: 'b98a50',
      slot: 'base'
    },
    {
      t: 'rock',
      at: [-11,38],
      w: 2.8,
      d: 2.52,
      h: 1.9,
      seed: 2,
      shape: 'boulder',
      rough: 0.08,
      color: 'b98a50',
      slot: 'base'
    },
    {
      t: 'rock',
      at: [-9,22],
      w: 2.4,
      d: 2.16,
      h: 1.7,
      seed: 3,
      shape: 'boulder',
      rough: 0.08,
      color: 'b98a50',
      slot: 'base'
    },
    {
      t: 'rock',
      at: [2,30],
      w: 3.8,
      d: 3.42,
      h: 2.9,
      seed: 4,
      shape: 'boulder',
      rough: 0.08,
      color: 'b98a50',
      slot: 'base'
    },
    {
      t: 'rock',
      at: [14,37],
      w: 3.2,
      d: 2.8800000000000003,
      h: 2.4,
      seed: 5,
      shape: 'boulder',
      rough: 0.08,
      color: 'b98a50',
      slot: 'base'
    },
    {
      t: 'rock',
      at: [12,23],
      w: 2.2,
      d: 1.9800000000000002,
      h: 1.5,
      seed: 6,
      shape: 'boulder',
      rough: 0.08,
      color: 'b98a50',
      slot: 'base'
    },
    {
      t: 'rock',
      at: [22,28],
      w: 3,
      d: 2.7,
      h: 2.1,
      seed: 7,
      shape: 'boulder',
      rough: 0.08,
      color: 'b98a50',
      slot: 'base'
    },
    {
      t: 'rock',
      at: [27,40],
      w: 2.6,
      d: 2.3400000000000003,
      h: 1.8,
      seed: 8,
      shape: 'boulder',
      rough: 0.08,
      color: 'b98a50',
      slot: 'base'
    },
    {
      t: 'rock',
      at: [1,45],
      w: 2.4,
      d: 2.16,
      h: 1.5,
      seed: 9,
      shape: 'boulder',
      rough: 0.08,
      color: 'b98a50',
      slot: 'base'
    },
    {
      t: 'rock',
      at: [-20,46],
      w: 2,
      d: 1.8,
      h: 1.3,
      seed: 10,
      shape: 'boulder',
      rough: 0.08,
      color: 'b98a50',
      slot: 'base'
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

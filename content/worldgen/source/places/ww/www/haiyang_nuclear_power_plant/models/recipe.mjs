// Haiyang Nuclear Power Plant: Haiyang Nuclear Power Plant: two AP1000 units, each a tall grey containment drum with a blue band and a stepped conical top, with long white turbine halls with blue eaves and rows of roof vents.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'haiyang_nuclear_power_plant',
  title: 'Haiyang Nuclear Power Plant',
  anchor: [121.38333333,36.70833333],
  heading: 0,
  description: 'Haiyang Nuclear Power Plant: two AP1000 units, each a tall grey containment drum with a blue band and a stepped conical top, with long white turbine halls with blue eaves and rows of roof vents.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'd9dbda', roof: 'c2c5c4' },
  mat: { wall: 'concrete_panel', roof: 'membrane' },
  masses: [
    {
      of: { rect: [-140,-139,64,129,-6] },
      h: 36,
      color: 'e4e6e6',
      face: 'blank',
      courses: false,
      base: { h: 5, out: 0.25, color: '9aa4ac' },
      cornice: 'band',
      corniceColor: '3f6196',
      corniceScale: 3,
      roof: { type: 'flat', parapet: 1.2, color: 'c2c5c4' }
    },
    {
      of: { rect: [67,-162,64,130,-6] },
      h: 36,
      color: 'e4e6e6',
      face: 'blank',
      courses: false,
      base: { h: 5, out: 0.25, color: '9aa4ac' },
      cornice: 'band',
      corniceColor: '3f6196',
      corniceScale: 3,
      roof: { type: 'flat', parapet: 1.2, color: 'c2c5c4' }
    },
    {
      of: { rect: [-110,-36,62,66,-6] },
      h: 24,
      color: 'e4e6e6',
      face: 'blank',
      courses: false,
      base: { h: 5, out: 0.25, color: '9aa4ac' },
      cornice: 'band',
      corniceColor: '3f6196',
      corniceScale: 3,
      roof: { type: 'flat', parapet: 1.2, color: 'c2c5c4' }
    },
    {
      of: { rect: [99,-58,62,66,-6] },
      h: 24,
      color: 'e4e6e6',
      face: 'blank',
      courses: false,
      base: { h: 5, out: 0.25, color: '9aa4ac' },
      cornice: 'band',
      corniceColor: '3f6196',
      corniceScale: 3,
      roof: { type: 'flat', parapet: 1.2, color: 'c2c5c4' }
    },
    {
      of: { rect: [-110,8,40,30,-6] },
      h: 14,
      color: 'e4e6e6',
      face: 'blank',
      courses: false,
      base: { h: 5, out: 0.25, color: '9aa4ac' },
      cornice: 'band',
      corniceColor: '3f6196',
      corniceScale: 3,
      roof: { type: 'flat', parapet: 1.2, color: 'c2c5c4' }
    },
    {
      of: { rect: [99,-12,40,30,-6] },
      h: 14,
      color: 'e4e6e6',
      face: 'blank',
      courses: false,
      base: { h: 5, out: 0.25, color: '9aa4ac' },
      cornice: 'band',
      corniceColor: '3f6196',
      corniceScale: 3,
      roof: { type: 'flat', parapet: 1.2, color: 'c2c5c4' }
    }
  ],
  parts: [
    { t: 'turned', at: [-112,-48], layers: [[0,22],[56,22]], color: 'd9dbda', slot: 'wall', n: 14 },
    { t: 'turned', at: [-112,-48], layers: [[56,22.6],[63,22.6]], color: '3f6196', slot: 'wall', n: 14 },
    { t: 'turned', at: [-112,-48], layers: [[63,22],[73,13]], color: 'c9ccca', slot: 'wall', n: 14 },
    { t: 'turned', at: [-112,-48], layers: [[73,13],[82,13]], color: 'd9dbda', slot: 'wall', n: 14 },
    { t: 'turned', at: [-112,-48], layers: [[82,13.6],[84,13.6],[88,0.5]], color: 'b9bdbd', slot: 'wall', n: 14 },
    { t: 'turned', at: [97,-70], layers: [[0,22],[56,22]], color: 'd9dbda', slot: 'wall', n: 14 },
    { t: 'turned', at: [97,-70], layers: [[56,22.6],[63,22.6]], color: '3f6196', slot: 'wall', n: 14 },
    { t: 'turned', at: [97,-70], layers: [[63,22],[73,13]], color: 'c9ccca', slot: 'wall', n: 14 },
    { t: 'turned', at: [97,-70], layers: [[73,13],[82,13]], color: 'd9dbda', slot: 'wall', n: 14 },
    { t: 'turned', at: [97,-70], layers: [[82,13.6],[84,13.6],[88,0.5]], color: 'b9bdbd', slot: 'wall', n: 14 },
    {
      t: 'box',
      at: [-157.5280370235643,36,-181.40009337372453],
      size: [11,3.6,9],
      color: 'aeb3b5',
      slot: 'wall',
      deg: -6,
      near: 1
    },
    {
      t: 'box',
      at: [-131.6704677439892,36,-184.11783341868352],
      size: [11,3.6,9],
      color: 'aeb3b5',
      slot: 'wall',
      deg: -6,
      near: 1
    },
    {
      t: 'box',
      at: [-155.22841083167592,36,-159.52061167562252],
      size: [11,3.6,9],
      color: 'aeb3b5',
      slot: 'wall',
      deg: -6,
      near: 1
    },
    {
      t: 'box',
      at: [-129.3708415521008,36,-162.2383517205815],
      size: [11,3.6,9],
      color: 'aeb3b5',
      slot: 'wall',
      deg: -6,
      near: 1
    },
    {
      t: 'box',
      at: [-152.92878463978755,36,-137.6411299775205],
      size: [11,3.6,9],
      color: 'aeb3b5',
      slot: 'wall',
      deg: -6,
      near: 1
    },
    {
      t: 'box',
      at: [-127.07121536021245,36,-140.3588700224795],
      size: [11,3.6,9],
      color: 'aeb3b5',
      slot: 'wall',
      deg: -6,
      near: 1
    },
    {
      t: 'box',
      at: [-150.6291584478992,36,-115.7616482794185],
      size: [11,3.6,9],
      color: 'aeb3b5',
      slot: 'wall',
      deg: -6,
      near: 1
    },
    {
      t: 'box',
      at: [-124.77158916832407,36,-118.47938832437748],
      size: [11,3.6,9],
      color: 'aeb3b5',
      slot: 'wall',
      deg: -6,
      near: 1
    },
    {
      t: 'box',
      at: [-148.3295322560108,36,-93.88216658131648],
      size: [11,3.6,9],
      color: 'aeb3b5',
      slot: 'wall',
      deg: -6,
      near: 1
    },
    {
      t: 'box',
      at: [-122.47196297643569,36,-96.59990662627547],
      size: [11,3.6,9],
      color: 'aeb3b5',
      slot: 'wall',
      deg: -6,
      near: 1
    },
    {
      t: 'box',
      at: [49.4719629764357,36,-204.40009337372453],
      size: [11,3.6,9],
      color: 'aeb3b5',
      slot: 'wall',
      deg: -6,
      near: 1
    },
    {
      t: 'box',
      at: [75.3295322560108,36,-207.11783341868352],
      size: [11,3.6,9],
      color: 'aeb3b5',
      slot: 'wall',
      deg: -6,
      near: 1
    },
    {
      t: 'box',
      at: [51.77158916832407,36,-182.52061167562252],
      size: [11,3.6,9],
      color: 'aeb3b5',
      slot: 'wall',
      deg: -6,
      near: 1
    },
    {
      t: 'box',
      at: [77.62915844789917,36,-185.2383517205815],
      size: [11,3.6,9],
      color: 'aeb3b5',
      slot: 'wall',
      deg: -6,
      near: 1
    },
    {
      t: 'box',
      at: [54.07121536021245,36,-160.6411299775205],
      size: [11,3.6,9],
      color: 'aeb3b5',
      slot: 'wall',
      deg: -6,
      near: 1
    },
    {
      t: 'box',
      at: [79.92878463978755,36,-163.3588700224795],
      size: [11,3.6,9],
      color: 'aeb3b5',
      slot: 'wall',
      deg: -6,
      near: 1
    },
    {
      t: 'box',
      at: [56.37084155210083,36,-138.7616482794185],
      size: [11,3.6,9],
      color: 'aeb3b5',
      slot: 'wall',
      deg: -6,
      near: 1
    },
    {
      t: 'box',
      at: [82.22841083167593,36,-141.47938832437748],
      size: [11,3.6,9],
      color: 'aeb3b5',
      slot: 'wall',
      deg: -6,
      near: 1
    },
    {
      t: 'box',
      at: [58.6704677439892,36,-116.88216658131648],
      size: [11,3.6,9],
      color: 'aeb3b5',
      slot: 'wall',
      deg: -6,
      near: 1
    },
    {
      t: 'box',
      at: [84.52803702356431,36,-119.59990662627547],
      size: [11,3.6,9],
      color: 'aeb3b5',
      slot: 'wall',
      deg: -6,
      near: 1
    },
    { t: 'turned', at: [-64,-14], layers: [[0,5.5],[12,5.5],[12.88,0.2]], color: 'e2e2dc', slot: 'wall', n: 8, near: 1 },
    { t: 'turned', at: [-64,0], layers: [[0,5.5],[12,5.5],[12.88,0.2]], color: 'e2e2dc', slot: 'wall', n: 8, near: 1 },
    { t: 'turned', at: [143,-44], layers: [[0,5.5],[12,5.5],[12.88,0.2]], color: 'e2e2dc', slot: 'wall', n: 8, near: 1 },
    { t: 'turned', at: [143,-30], layers: [[0,5.5],[12,5.5],[12.88,0.2]], color: 'e2e2dc', slot: 'wall', n: 8, near: 1 }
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

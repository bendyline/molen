// Sidi M'Cid Bridge: Sidi M'Cid Bridge: pale stone portal towers with a tall pointed arch and three small arches above, dark cables, fan stays and a thin deck high over the Rhumel gorge. The portals stand at their mapped places, 153 m apart.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sidi_m_cid_bridge',
  title: 'Sidi M\'Cid Bridge',
  anchor: [6.6143042995978245,36.372493897587375],
  heading: -43.72697,
  description: 'Sidi M\'Cid Bridge: pale stone portal towers with a tall pointed arch and three small arches above, dark cables, fan stays and a thin deck high over the Rhumel gorge. The portals stand at their mapped places, 153 m apart.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones. The deck is fitted to the published ground at both banks; its true level was not measured."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  cornice: 'none',
  ground: false,
  tone: { base: '8d7d66', wall: 'a89b85', trim: 'bcb19c' },
  mat: { base: 'stone_granite', wall: 'stone_ashlar', trim: 'stone_limestone' },
  masses: [],
  parts: [
    {
      t: 'deck',
      path: [[-79.569,0,0],[79.569,0,0]],
      w: 6.4,
      thick: 0.35,
      lanes: 1,
      walk: 0.8,
      color: '46494b',
      deck: '626264',
      walkColor: '807c73',
      drop: 30,
      girders: { n: 2, h: 0.8, w: 0.35, in: 0.3, color: '3f4244' },
      parapet: { style: 'rail', h: 1.3, bars: [0.5,1], every: 2, color: '3f4244' }
    },
    {
      t: 'truss',
      from: [-79,-1.1,-3.3],
      to: [79,-1.1,-3.3],
      h: 1,
      bays: 64,
      type: 'x',
      r: 0.1,
      web: 0.06,
      color: '3f4244',
      ties: false,
      near: 2
    },
    {
      t: 'truss',
      from: [-79,-1.1,3.3],
      to: [79,-1.1,3.3],
      h: 1,
      bays: 64,
      type: 'x',
      r: 0.1,
      web: 0.06,
      color: '3f4244',
      ties: false,
      near: 2
    },
    {
      t: 'archbridge',
      at: [-65.38,0],
      deg: 90,
      len: 10.6,
      w: 3.8,
      y: 15,
      drop: 15.6,
      spans: [[0,6.2,3.8,1.8]],
      pointed: 0.9,
      parapet: false,
      ring: 0.45,
      course: { h: 0.4, out: 0.25 },
      deck: 'a89b85'
    },
    {
      t: 'archbridge',
      at: [-65.38,0],
      deg: 90,
      len: 9.4,
      w: 3.4,
      y: 20.5,
      drop: 5.4,
      spans: [[-2.3,1.45,0.72,1.2],[0,1.45,0.72,1.2],[2.3,1.45,0.72,1.2]],
      parapet: false,
      ring: 0.25,
      deck: 'a89b85'
    },
    { t: 'box', at: [-65.38,20.5,0], size: [4.4,0.7,10.2], deg: 0, color: 'bcb19c' },
    { t: 'box', at: [-65.38,-26,0], size: [6.4,25.3,11.6], deg: 0, color: '8d7d66' },
    { t: 'box', at: [-65.38,-0.65,0], size: [7,0.6,12.2], deg: 0, color: 'bcb19c' },
    {
      t: 'archbridge',
      at: [80.32,0],
      deg: 90,
      len: 10.6,
      w: 3.8,
      y: 15,
      drop: 15.6,
      spans: [[0,6.2,3.8,1.8]],
      pointed: 0.9,
      parapet: false,
      ring: 0.45,
      course: { h: 0.4, out: 0.25 },
      deck: 'a89b85'
    },
    {
      t: 'archbridge',
      at: [80.32,0],
      deg: 90,
      len: 9.4,
      w: 3.4,
      y: 20.5,
      drop: 5.4,
      spans: [[-2.3,1.45,0.72,1.2],[0,1.45,0.72,1.2],[2.3,1.45,0.72,1.2]],
      parapet: false,
      ring: 0.25,
      deck: 'a89b85'
    },
    { t: 'box', at: [80.32,20.5,0], size: [4.4,0.7,10.2], deg: 0, color: 'bcb19c' },
    { t: 'box', at: [80.32,-13,0], size: [6.4,12.3,11.6], deg: 0, color: '8d7d66' },
    { t: 'box', at: [80.32,-0.65,0], size: [7,0.6,12.2], deg: 0, color: 'bcb19c' },
    {
      t: 'cable',
      from: [-65.38,20.2,-3.55],
      to: [80.32,20.2,-3.55],
      sag: 17.9,
      r: 0.2,
      color: '3f4244',
      hang: { every: 4.1, y: [0.2,0.2], r: 0.045, color: '3f4244' }
    },
    { t: 'cable', from: [-65.38,20.2,-3.55], to: [-90.18,0.2,-3.55], r: 0.2, color: '3f4244' },
    { t: 'cable', from: [-65.38,19.3,-3.55], to: [-51.38,0.3,-3.3], r: 0.07, color: '3f4244', near: 1 },
    { t: 'cable', from: [-65.38,19.3,-3.55], to: [-41.38,0.3,-3.3], r: 0.07, color: '3f4244', near: 1 },
    { t: 'cable', from: [-65.38,19.3,-3.55], to: [-31.38,0.3,-3.3], r: 0.07, color: '3f4244', near: 1 },
    { t: 'cable', from: [-65.38,19.3,-3.55], to: [-21.38,0.3,-3.3], r: 0.07, color: '3f4244', near: 1 },
    { t: 'cable', from: [80.32,20.2,-3.55], to: [105.12,0.2,-3.55], r: 0.2, color: '3f4244' },
    { t: 'cable', from: [80.32,19.3,-3.55], to: [66.32,0.3,-3.3], r: 0.07, color: '3f4244', near: 1 },
    { t: 'cable', from: [80.32,19.3,-3.55], to: [56.32,0.3,-3.3], r: 0.07, color: '3f4244', near: 1 },
    { t: 'cable', from: [80.32,19.3,-3.55], to: [46.32,0.3,-3.3], r: 0.07, color: '3f4244', near: 1 },
    { t: 'cable', from: [80.32,19.3,-3.55], to: [36.32,0.3,-3.3], r: 0.07, color: '3f4244', near: 1 },
    {
      t: 'cable',
      from: [-65.38,20.2,3.55],
      to: [80.32,20.2,3.55],
      sag: 17.9,
      r: 0.2,
      color: '3f4244',
      hang: { every: 4.1, y: [0.2,0.2], r: 0.045, color: '3f4244' }
    },
    { t: 'cable', from: [-65.38,20.2,3.55], to: [-90.18,0.2,3.55], r: 0.2, color: '3f4244' },
    { t: 'cable', from: [-65.38,19.3,3.55], to: [-51.38,0.3,3.3], r: 0.07, color: '3f4244', near: 1 },
    { t: 'cable', from: [-65.38,19.3,3.55], to: [-41.38,0.3,3.3], r: 0.07, color: '3f4244', near: 1 },
    { t: 'cable', from: [-65.38,19.3,3.55], to: [-31.38,0.3,3.3], r: 0.07, color: '3f4244', near: 1 },
    { t: 'cable', from: [-65.38,19.3,3.55], to: [-21.38,0.3,3.3], r: 0.07, color: '3f4244', near: 1 },
    { t: 'cable', from: [80.32,20.2,3.55], to: [105.12,0.2,3.55], r: 0.2, color: '3f4244' },
    { t: 'cable', from: [80.32,19.3,3.55], to: [66.32,0.3,3.3], r: 0.07, color: '3f4244', near: 1 },
    { t: 'cable', from: [80.32,19.3,3.55], to: [56.32,0.3,3.3], r: 0.07, color: '3f4244', near: 1 },
    { t: 'cable', from: [80.32,19.3,3.55], to: [46.32,0.3,3.3], r: 0.07, color: '3f4244', near: 1 },
    { t: 'cable', from: [80.32,19.3,3.55], to: [36.32,0.3,3.3], r: 0.07, color: '3f4244', near: 1 }
  ],
  bury: 0.9,
  raise: { by: [14.5, -0.006284, 0], foot: -26, top: -4 }
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

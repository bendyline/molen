// No Hands Bridge: No Hands Bridge: three wide concrete arches of weathered grey on heavy piers above the American River, a projecting ledge and a thin dark rail beside the trail. Spans (40.5 m) and rise are estimates.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mountain_quarries_bridge',
  title: 'No Hands Bridge',
  anchor: [-121.04178946,38.91255296],
  heading: -46.34472,
  description: 'No Hands Bridge: three wide concrete arches of weathered grey on heavy piers above the American River, a projecting ledge and a thin dark rail beside the trail. Spans (40.5 m) and rise are estimates.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones. The deck is fitted to the published ground at both banks; its true level was not measured."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  cornice: 'none',
  ground: false,
  tone: { base: 'a59e8e', wall: 'ada696', trim: 'bcb6a7' },
  mat: { base: 'concrete_plain', wall: 'concrete_plain', trim: 'concrete_plain' },
  masses: [],
  parts: [
    {
      t: 'archbridge',
      path: [[-75.328,0,0],[75.328,0,0]],
      w: 5.4,
      drop: 23,
      spans: [[-44.67,40.5,14,1.5],[0,40.5,14,1.5],[44.67,40.5,14,1.5]],
      ring: 0.8,
      color: 'ada696',
      ringColor: 'b9b3a4',
      course: { h: 0.45, out: 0.45, down: 0.15, color: 'bcb6a7' },
      pilasters: { out: 0.55, share: 0.7, top: 2.4, w: 4.2, color: 'a59e8e' },
      parapet: { style: 'rail', h: 1.1, bars: [0.55,1], every: 2.4, color: '4c4a46' },
      deck: '93836c'
    },
    { t: 'box', at: [-22.33,-23,0], size: [7.6,8,9.2], deg: 0, color: '9b9485' },
    { t: 'box', at: [-22.33,-15,0], size: [6.4,1.2,7.8], deg: 0, color: 'aaa393' },
    { t: 'box', at: [22.33,-23,0], size: [7.6,8,9.2], deg: 0, color: '9b9485' },
    { t: 'box', at: [22.33,-15,0], size: [6.4,1.2,7.8], deg: 0, color: 'aaa393' }
  ],
  bury: 2.5,
  raise: { by: [8.7, 0.01062, 0], foot: -23, top: -1.5 }
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

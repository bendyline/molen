// Cullen Viaduct: Cullen Viaduct: eight tall round arches of rough grey-brown stone on slim piers, with a string course and a solid parapet, now a path. Arch count and sizes are estimated from photographs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cullen_viaduct',
  title: 'Cullen Viaduct',
  anchor: [-2.8301546841765086,57.69212569290361],
  heading: 31.93,
  description: 'Cullen Viaduct: eight tall round arches of rough grey-brown stone on slim piers, with a string course and a solid parapet, now a path. Arch count and sizes are estimated from photographs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  cornice: 'none',
  tone: { base: '827a6e', wall: '827a6e', trim: '978d7e' },
  mat: { base: 'stone_granite', wall: 'stone_granite', trim: 'stone_granite' },
  masses: [],
  parts: [
    {
      t: 'archbridge',
      path: [[-102,0,0],[-51,1.377,0],[0,1.836,0],[51,1.377,0],[102,0,0]],
      w: 5.4,
      drop: 22,
      spans: [[-73.5,17.2,8.6,1.5],[-52.5,17.2,8.6,1.5],[-31.5,17.2,8.6,1.5],[-10.5,17.2,8.6,1.5],[10.5,17.2,8.6,1.5],[31.5,17.2,8.6,1.5],[52.5,17.2,8.6,1.5],[73.5,17.2,8.6,1.5]],
      ring: 0.85,
      ringColor: '998674',
      course: { h: 0.45, out: 0.35, color: '9b9282' },
      pilasters: { out: 0.35, share: 0.75, top: 9.8 },
      parapet: { style: 'solid', h: 1.2, t: 0.45, color: '807a6f', cap: '9d968a' },
      deck: '8a8272'
    },
    { t: 'box', at: [-84,0.51,-2.6], size: [1.5,1.55,0.78], deg: 0, color: '8c857a', near: 1, slot: 'trim' },
    { t: 'box', at: [-84,0.51,2.6], size: [1.5,1.55,0.78], deg: 0, color: '8c857a', near: 1, slot: 'trim' },
    { t: 'box', at: [-63,1.07,-2.6], size: [1.5,1.55,0.78], deg: 0, color: '8c857a', near: 1, slot: 'trim' },
    { t: 'box', at: [-63,1.07,2.6], size: [1.5,1.55,0.78], deg: 0, color: '8c857a', near: 1, slot: 'trim' },
    { t: 'box', at: [-42,1.48,-2.6], size: [1.5,1.55,0.78], deg: 0, color: '8c857a', near: 1, slot: 'trim' },
    { t: 'box', at: [-42,1.48,2.6], size: [1.5,1.55,0.78], deg: 0, color: '8c857a', near: 1, slot: 'trim' },
    { t: 'box', at: [-21,1.67,-2.6], size: [1.5,1.55,0.78], deg: 0, color: '8c857a', near: 1, slot: 'trim' },
    { t: 'box', at: [-21,1.67,2.6], size: [1.5,1.55,0.78], deg: 0, color: '8c857a', near: 1, slot: 'trim' },
    { t: 'box', at: [0,1.86,-2.6], size: [1.5,1.55,0.78], deg: 0, color: '8c857a', near: 1, slot: 'trim' },
    { t: 'box', at: [0,1.86,2.6], size: [1.5,1.55,0.78], deg: 0, color: '8c857a', near: 1, slot: 'trim' },
    { t: 'box', at: [21,1.67,-2.6], size: [1.5,1.55,0.78], deg: 0, color: '8c857a', near: 1, slot: 'trim' },
    { t: 'box', at: [21,1.67,2.6], size: [1.5,1.55,0.78], deg: 0, color: '8c857a', near: 1, slot: 'trim' },
    { t: 'box', at: [42,1.48,-2.6], size: [1.5,1.55,0.78], deg: 0, color: '8c857a', near: 1, slot: 'trim' },
    { t: 'box', at: [42,1.48,2.6], size: [1.5,1.55,0.78], deg: 0, color: '8c857a', near: 1, slot: 'trim' },
    { t: 'box', at: [63,1.07,-2.6], size: [1.5,1.55,0.78], deg: 0, color: '8c857a', near: 1, slot: 'trim' },
    { t: 'box', at: [63,1.07,2.6], size: [1.5,1.55,0.78], deg: 0, color: '8c857a', near: 1, slot: 'trim' },
    { t: 'box', at: [84,0.51,-2.6], size: [1.5,1.55,0.78], deg: 0, color: '8c857a', near: 1, slot: 'trim' },
    { t: 'box', at: [84,0.51,2.6], size: [1.5,1.55,0.78], deg: 0, color: '8c857a', near: 1, slot: 'trim' }
  ],
  ground: false,
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

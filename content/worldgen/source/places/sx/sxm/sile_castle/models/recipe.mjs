// Şile Castle: Şile Castle on its rock islet in the Black Sea: a tall square tower of pale cream stone, restored in 2015, with small battlements all round and a few small dark windows high on each face.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sile_castle',
  title: 'Şile Castle',
  anchor: [29.60917968,41.1815972],
  heading: 65.55604522,
  description: 'Şile Castle on its rock islet in the Black Sea: a tall square tower of pale cream stone, restored in 2015, with small battlements all round and a few small dark windows high on each face.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[5.99,5.26],[6.02,-4.6],[-5.45,-4.87],[-5.97,5.5]]}], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'd6c49c', trim: 'c8b48a', base: 'b7a57e' },
  mat: { wall: 'stone_limestone', base: 'stone_limestone', trim: 'stone_limestone' },
  masses: [{"of":"plan","h":0.5,"hidden":true}],
  parts: [
    {
      t: 'prism',
      of: { ring: [[6,5.3],[6,-4.6],[-5.5,-4.9],[-6,5.5]] },
      h: 14.6,
      inset: 0.25,
      color: 'd6c49c',
      rows: [
        { y: 6.6, h: 0.8, w: 0.45, bay: 4.4, hood: false, frame: 'b8a47c', color: '241f1a', edges: [0,1,2,3] },
        { y: 10.4, h: 1.3, w: 0.75, bay: 4.2, hood: false, frame: 'b8a47c', color: '241f1a', edges: [0,1,2,3] }
      ]
    },
    {
      t: 'wall',
      path: [[5.45,4.75],[-5.45,4.95],[-4.95,-4.35],[5.45,-4.05],[5.45,4.75]],
      h: 1.2,
      thick: 0.6,
      y: 14.6,
      crenel: { w: 0.75, gap: 0.6, h: 0.6 },
      color: 'd6c49c'
    },
    { t: 'box', at: [6.02,0,0.3], size: [0.16,2.4,1.5], color: '3a2e22', deg: 0 }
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

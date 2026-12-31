// Cape Breton Miners Museum: The Cape Breton Miners’ Museum at Quarry Point, Glace Bay: a low red-brick building with angled wings and a heavy dark fascia, a clerestory strip and a tall brick tower with a glazed face and slanted top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cape_breton_miners_museum',
  title: 'Cape Breton Miners Museum',
  anchor: [-59.94195512,46.19302389],
  heading: 88.264,
  description: 'The Cape Breton Miners’ Museum at Quarry Point, Glace Bay: a low red-brick building with angled wings and a heavy dark fascia, a clerestory strip and a tall brick tower with a glazed face and slanted top.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[3.95,13.02],[12.86,12.46],[21.71,20.38],[28.38,18.72],[26.85,7.72],[31.97,2.7],[27.34,-1.57],[26.66,-12.97],[20.45,-12.96],[20.68,-20.59],[-12.83,-20.17],[-13.11,-11.07],[-18.06,-11.43],[-18.12,4.49],[-31.77,4.49],[-31.47,8.01],[-16.19,8.68],[-3.54,21.06]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 0,
  tone: { wall: '8a4537', trim: '45403b', roof: '6a6761', base: '6d6760', glass: '3c5262', door: '2b2b2b' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 3.9,
      floors: 1,
      face: { style: 'modern', bay: 7.5, w: 2.6, h: 0.4 },
      faces: { "0": { style: 'curtain', bay: 1.6, frame: '2b2b2b' } },
      base: { h: 0.4, out: 0.08 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: 0.35,
      y: 3.9,
      h: 0.7,
      face: 'blank',
      color: '3f3a35',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [6,-3,24,22,0] },
      y: 4.6,
      h: 2.3,
      floors: 1,
      face: { style: 'ribbon', h: 0.55, frame: '2b2b2b' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [6,-3,25.4,23.4,0] },
      y: 6.9,
      h: 0.8,
      face: 'blank',
      color: '3f3a35',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 9, over: 0.3 }
    },
    {
      of: { rect: [-3.5,-3,5.6,4.6,0] },
      y: 0.02,
      h: 17,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'shed', pitch: 46, down: 0, color: '45403b' }
    }
  ],
  parts: [
    { t: 'relief', mass: 4, edge: 0, w: 4, y: 7.8, h: 9, d: 0.12, color: '3c5262' },
    { t: 'relief', mass: 4, edge: 0, w: 4.1, y: 8, h: 0.12, d: 0.2, color: 'b9bcbd' },
    { t: 'relief', mass: 4, edge: 0, w: 4.1, y: 9.7, h: 0.12, d: 0.2, color: 'b9bcbd' },
    { t: 'relief', mass: 4, edge: 0, w: 4.1, y: 11.4, h: 0.12, d: 0.2, color: 'b9bcbd' },
    { t: 'relief', mass: 4, edge: 0, w: 4.1, y: 13.1, h: 0.12, d: 0.2, color: 'b9bcbd' },
    { t: 'relief', mass: 4, edge: 0, w: 4.1, y: 14.8, h: 0.12, d: 0.2, color: 'b9bcbd' },
    { t: 'relief', mass: 4, edge: 0, w: 4.1, y: 16.5, h: 0.12, d: 0.2, color: 'b9bcbd' },
    { t: 'relief', mass: 4, edge: 0, w: 0.14, y: 7.8, h: 9, d: 0.22, color: 'b9bcbd' },
    { t: 'door', mass: 0, edge: 0, w: 3.4, h: 2.8, lights: [4,1] },
    { t: 'flag', at: [-13,19], h: 11, color: 'c4262e' }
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

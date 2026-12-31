// National Museum and Research Center of Altamira: The Altamira museum above Santillana del Mar: long low buildings with pale concrete walls, ochre-gold metal boxes rising from them, a recessed glazed entrance under a dark canopy and turf roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'national_museum_and_research_center_of_altamira',
  title: 'National Museum and Research Center of Altamira',
  anchor: [-4.12237854,43.37737527],
  heading: -3.945,
  description: 'The Altamira museum above Santillana del Mar: long low buildings with pale concrete walls, ochre-gold metal boxes rising from them, a recessed glazed entrance under a dark canopy and turf roofs.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-1.35,-11.7],[0.53,-23.11],[-57.55,-23.19],[-57.45,-2.52],[-55.96,16.94],[5.48,9.22],[6.26,23.2],[57.44,22.37],[53.79,-13.12]]
    }
  ],
  parts: [],
  ground: {
    x: -65,
    z: -27.3,
    step: 6,
    nx: 23,
    h: [-3.9,-4.1,-4.2,-4.4,-4.5,-4.5,-4.6,-4.5,-4.5,-4.4,-4.3,-4.3,-4.2,-4.2,-4.2,-4.2,-4.3,-4.4,-4.6,-4.8,-5.1,-5.3,-5.5,-2.8,-3,-3.1,-3.2,-3.2,-3.3,-3.3,-3.3,-3.3,-3.3,-3.3,-3.2,-3.2,-3.1,-3.2,-3.2,-3.3,-3.5,-3.7,-4,-4.3,-4.6,-4.9,-1.7,-1.9,-1.9,-2,-2,-2.1,-2.1,-2.2,-2.2,-2.2,-2.2,-2.2,-2.1,-2.1,-2.2,-2.2,-2.4,-2.6,-2.9,-3.2,-3.5,-3.8,-4.1,-0.7,-0.8,-0.8,-0.9,-0.9,-1,-1,-1.1,-1.2,-1.2,-1.2,-1.2,-1.1,-1.2,-1.2,-1.3,-1.5,-1.7,-2,-2.3,-2.6,-2.9,-3.2,0.3,0.3,0.3,0.2,0.2,0.1,0,0,-0.1,-0.3,-0.4,-0.4,-0.5,-0.5,-0.6,-0.7,-0.9,-1.1,-1.4,-1.7,-2,-2.3,-2.5,1.4,1.3,1.3,1.3,1.2,1.2,1.1,1,0.8,0.6,0.5,0.3,0.2,0.1,0,-0.1,-0.3,-0.5,-0.8,-1.1,-1.4,-1.7,-2,2.4,2.4,2.4,2.4,2.3,2.2,2.1,1.9,1.7,1.5,1.3,1,0.8,0.6,0.5,0.3,0.2,0,-0.3,-0.5,-0.8,-1.1,-1.4,3.3,3.2,3.3,3.3,3.2,3.2,3,2.9,2.6,2.4,2.1,1.7,1.4,1.2,1,0.8,0.6,0.5,0.2,0,-0.3,-0.6,-0.8,3.9,3.8,3.8,3.8,3.7,3.7,3.5,3.4,3.1,2.9,2.5,2.2,1.8,1.6,1.4,1.2,1,0.9,0.7,0.6,0.3,0,-0.2,4.4,4.4,4.3,4.3,4.3,4.2,4.1,3.9,3.6,3.3,2.9,2.5,2.1,1.9,1.7,1.5,1.4,1.3,1.2,1,0.8,0.6,0.4,4.8,4.7,4.7,4.6,4.6,4.5,4.3,4.1,3.9,3.5,3.2,2.8,2.4,2.2,2,1.9,1.8,1.7,1.6,1.5,1.3,1.1,1]
  }
};

const design = {
  front: 2,
  tone: {
    wall: 'bdb6a6',
    wall2: 'a98f45',
    trim: 'd2ccbc',
    roof: '8e8b80',
    roof2: '6d7f45',
    base: '9a9284',
    glass: '3b4a52',
    door: '2e3338'
  },
  mat: { wall: 'concrete_panel', wall2: 'metal_painted', roof: 'membrane', roof2: 'gravel' },
  masses: [
    {
      of: 'plan',
      h: 4.4,
      floors: 1,
      face: { style: 'ribbon', h: 0.24, sillAt: 0.62 },
      faces: { "2": 'blank', "3": 'blank' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.35, slot: 'roof2' }
    },
    {
      of: { rect: [-49,-3,15,36,0] },
      y: 0.02,
      h: 6.3,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: { rect: [-25,-13,30,13,0] },
      y: 4.4,
      h: 2,
      floors: 1,
      slot: 'wall2',
      face: { style: 'ribbon', h: 0.42 },
      base: false,
      cornice: 'none',
      roof: { type: 'shed', pitch: 6, down: 270, slot: 'roof2' }
    },
    {
      of: { rect: [24,1,34,15,0] },
      y: 4.4,
      h: 1.8,
      floors: 1,
      slot: 'wall2',
      face: { style: 'ribbon', h: 0.42 },
      base: false,
      cornice: 'none',
      roof: { type: 'shed', pitch: 6, down: 90, slot: 'roof2' }
    },
    { of: { rect: [-57.3,-4,1.4,21,0] }, h: 4.9, face: 'blank', base: false, cornice: 'none', roof: { type: 'flat' } }
  ],
  parts: [
    { t: 'box', at: [-58.15,1.9,-5.5], size: [0.12,3.8,9.5], color: '34454e' },
    { t: 'box', at: [-58.25,1.9,-10.2], size: [0.06,3.8,0.1], color: 'd8d8d0' },
    { t: 'box', at: [-58.25,1.9,-9.02], size: [0.06,3.8,0.1], color: 'd8d8d0' },
    { t: 'box', at: [-58.25,1.9,-7.84], size: [0.06,3.8,0.1], color: 'd8d8d0' },
    { t: 'box', at: [-58.25,1.9,-6.659999999999999], size: [0.06,3.8,0.1], color: 'd8d8d0' },
    { t: 'box', at: [-58.25,1.9,-5.4799999999999995], size: [0.06,3.8,0.1], color: 'd8d8d0' },
    { t: 'box', at: [-58.25,1.9,-4.3], size: [0.06,3.8,0.1], color: 'd8d8d0' },
    { t: 'box', at: [-58.25,1.9,-3.119999999999999], size: [0.06,3.8,0.1], color: 'd8d8d0' },
    { t: 'box', at: [-58.25,1.9,-1.9399999999999995], size: [0.06,3.8,0.1], color: 'd8d8d0' },
    { t: 'box', at: [-58.25,1.9,-0.7599999999999998], size: [0.06,3.8,0.1], color: 'd8d8d0' },
    { t: 'box', at: [-59.4,4.1,-5.5], size: [3.2,0.45,11.6], color: '3d3b37' },
    { t: 'box', at: [-58.12,3.1,1.6], size: [0.06,0.42,0.3], color: '6c675d' },
    { t: 'box', at: [-58.12,3.1,2.12], size: [0.06,0.42,0.3], color: '6c675d' },
    { t: 'box', at: [-58.12,3.1,2.64], size: [0.06,0.42,0.3], color: '6c675d' },
    { t: 'box', at: [-58.12,3.1,3.16], size: [0.06,0.42,0.3], color: '6c675d' },
    { t: 'box', at: [-58.12,3.1,3.68], size: [0.06,0.42,0.3], color: '6c675d' },
    { t: 'box', at: [-58.12,3.1,4.2], size: [0.06,0.42,0.3], color: '6c675d' },
    { t: 'box', at: [-58.12,3.1,4.720000000000001], size: [0.06,0.42,0.3], color: '6c675d' },
    { t: 'box', at: [-58.12,3.1,5.24], size: [0.06,0.42,0.3], color: '6c675d' },
    { t: 'box', at: [-58.12,3.1,5.76], size: [0.06,0.42,0.3], color: '6c675d' },
    { t: 'box', at: [-58.12,3.1,6.279999999999999], size: [0.06,0.42,0.3], color: '6c675d' }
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

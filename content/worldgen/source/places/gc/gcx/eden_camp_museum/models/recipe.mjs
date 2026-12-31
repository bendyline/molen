// Eden Camp Museum: Eden Camp near Malton is a museum of the Second World War in the huts of a former prisoner of war camp: low single-storey huts with shallow gabled corrugated roofs, pale panel or brick walls and green doors and window frames.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'eden_camp_museum',
  title: 'Eden Camp Museum',
  anchor: [-0.77968501,54.15137563],
  heading: -67.38,
  description: 'Eden Camp near Malton is a museum of the Second World War in the huts of a former prisoner of war camp: low single-storey huts with shallow gabled corrugated roofs, pale panel or brick walls and green doors and window frames.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[6.19,3.61],[6.1,-2.99],[-6.21,-2.97],[-6.11,3.62]] },
    { ring: [[-6.06,-6.26],[6.25,-6.28],[6.15,-12.87],[-5.92,-12.75]] },
    { ring: [[5.83,14.55],[5.73,7.96],[-6.41,7.9],[-6.48,14.56]] }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'aaa89a', trim: 'e4e2d8', roof: '59584c', base: '8d8a80', glass: '39454a', door: '2f6b45', wall2: 'a4634a' },
  mat: { wall: 'concrete_panel', wall2: 'brick', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      h: 2.7,
      floors: 1,
      face: {
        style: 'modern',
        bay: 2.6,
        w: 1.3,
        h: 0.45,
        sillAt: 0.35,
        lights: [3,2],
        surround: 'flat',
        glass: '39454a',
        frame: '3f6e4c',
        trim: '3f6e4c'
      },
      color: 'aaa89a',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 21, over: 0.3, color: '59584c', verge: 'board', gableColor: 'aaa89a' }
    },
    {
      of: 'plan:1',
      h: 2.7,
      floors: 1,
      face: {
        style: 'modern',
        bay: 2.6,
        w: 1.3,
        h: 0.45,
        sillAt: 0.35,
        lights: [3,2],
        surround: 'flat',
        glass: '39454a',
        frame: '3f6e4c',
        trim: '3f6e4c'
      },
      color: '9a9c8e',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 21, over: 0.3, color: '59584c', verge: 'board', gableColor: '9a9c8e' }
    },
    {
      of: 'plan:2',
      h: 2.7,
      floors: 1,
      face: {
        style: 'modern',
        bay: 2.6,
        w: 1.3,
        h: 0.45,
        sillAt: 0.35,
        lights: [3,2],
        surround: 'flat',
        glass: '39454a',
        frame: '3f6e4c',
        trim: '3f6e4c'
      },
      color: 'a4634a',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 21, over: 0.3, color: '59584c', verge: 'board', gableColor: 'a4634a' },
      slot: 'wall2'
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, w: 1.1, h: 2.1, color: '2f6b45', surround: true },
    { t: 'door', mass: 1, edge: 0, w: 1.1, h: 2.1, color: '2f6b45' },
    { t: 'door', mass: 2, edge: 0, w: 1.1, h: 2.1, color: '2f6b45' },
    { t: 'relief', mass: 0, edge: 0, w: 2.8, y: 2.75, h: 0.6, d: 0.14, color: 'f2f0ea' },
    { t: 'relief', mass: 0, edge: 0, w: 2, y: 2.93, h: 0.22, d: 0.18, color: '2a3a6a' },
    { t: 'chimneys', at: [[-3,-0.3,4.6,0.5,0.5],[3,-13,4.6,0.5,0.5]] }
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

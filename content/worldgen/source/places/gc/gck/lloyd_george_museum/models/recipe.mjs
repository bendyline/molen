// Lloyd George Museum: The Lloyd George Museum at Llanystumdwy: a low white rendered house with a hipped slate roof and green window frames beside the road, a taller gabled wing behind, and a dark rubble wall with gate piers topped by urns and a bust of David Lloyd George.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lloyd_george_museum',
  title: 'Lloyd George Museum',
  anchor: [-4.26959628,52.92181572],
  heading: -45,
  description: 'The Lloyd George Museum at Llanystumdwy: a low white rendered house with a hipped slate roof and green window frames beside the road, a taller gabled wing behind, and a dark rubble wall with gate piers topped by urns and a bust of David Lloyd George.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'd9d8d0', roof: '666a70', base: '8a867c', trim: 'c6c4ba', glass: '38464c', door: '23503e' },
  mat: { wall: 'plaster_lime', roof: 'slate' },
  masses: [
    {
      of: { rect: [4.55,-4.1,14.9,11.2,0] },
      h: 3.6,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 2.3,
        w: 1.15,
        h: 0.55,
        lights: [3,4],
        sillAt: 0.24,
        surround: 'flat',
        frame: '23503e',
        trim: '23503e'
      },
      cornice: 'eaves',
      corniceColor: '23503e',
      roof: { type: 'hip', pitch: 27, over: 0.35 }
    },
    {
      of: { rect: [-7.4,-0.25,9,13.9,0] },
      h: 3.45,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 2.3,
        w: 1.15,
        h: 0.55,
        lights: [3,4],
        sillAt: 0.24,
        surround: 'flat',
        frame: '23503e',
        trim: '23503e'
      },
      cornice: 'eaves',
      corniceColor: '23503e',
      roof: { type: 'hip', pitch: 27, over: 0.35 },
      y: 0.02
    },
    {
      of: { rect: [-2.4,5.75,11.2,9.5,0] },
      h: 4.8,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 2.3,
        w: 1.15,
        h: 0.55,
        lights: [3,4],
        sillAt: 0.24,
        surround: 'flat',
        frame: '23503e',
        trim: '23503e'
      },
      cornice: 'eaves',
      corniceColor: 'd9d8d0',
      roof: { type: 'gable', pitch: 28, dir: 90, over: 0.3 },
      y: 0.03
    }
  ],
  parts: [
    { t: 'chimneys', at: [[-1,-4,6.6,1.2,0.7],[-7.4,0,6.6,0.7,1.2]], pots: 2 },
    { t: 'wall', path: [[-13,-11.4],[3,-11.4],[8.2,-11.2]], h: [1.3,1.3,2.2], thick: 0.55, color: '57544e' },
    { t: 'wall', path: [[14.4,-11.2],[18,-11]], h: 1.8, thick: 0.55, color: '57544e' },
    { t: 'box', at: [9,0,-11.2], size: [1.15,3.6,1.15], color: '57544e' },
    { t: 'box', at: [9,3.6,-11.2], size: [1.4,0.25,1.4], color: '8a867c' },
    {
      t: 'turned',
      at: [9,-11.2],
      color: '8e8a7e',
      layers: [[3.85,0.25],[4,0.14],[4.2,0.36],[4.5,0.42],[4.62,0.18],[4.95,0.05]]
    },
    { t: 'box', at: [13.6,0,-11.2], size: [1.15,3.6,1.15], color: '57544e' },
    { t: 'box', at: [13.6,3.6,-11.2], size: [1.4,0.25,1.4], color: '8a867c' },
    {
      t: 'turned',
      at: [13.6,-11.2],
      color: '8e8a7e',
      layers: [[3.85,0.25],[4,0.14],[4.2,0.36],[4.5,0.42],[4.62,0.18],[4.95,0.05]]
    },
    {
      t: 'rods',
      lines: [
        [[9.6,0,-11.2],[9.6,2.5,-11.2],0.025],
        [[10.025,0,-11.2],[10.025,2.5,-11.2],0.025],
        [[10.45,0,-11.2],[10.45,2.5,-11.2],0.025],
        [[10.875,0,-11.2],[10.875,2.5,-11.2],0.025],
        [[11.3,0,-11.2],[11.3,2.5,-11.2],0.025],
        [[11.725,0,-11.2],[11.725,2.5,-11.2],0.025],
        [[12.15,0,-11.2],[12.15,2.5,-11.2],0.025],
        [[12.575,0,-11.2],[12.575,2.5,-11.2],0.025],
        [[13,0,-11.2],[13,2.5,-11.2],0.025],
        [[9.6,2.5,-11.2],[13,2.5,-11.2],0.05]
      ],
      color: '1e2022',
      near: 2
    },
    { t: 'box', at: [5.5,1.05,-11.72], size: [1.6,0.55,0.08], color: 'e4e2d8' },
    { t: 'box', at: [1.6,0,-10.45], size: [0.55,1.5,0.55], color: 'c8c2b2' },
    {
      t: 'statue',
      kind: 'bust',
      at: [1.6,-10.45],
      y: 1.5,
      deg: 180,
      h: 0.95,
      pedestal: [0,0],
      color: '6f8a78',
      wear: 'suit',
      beard: false
    },
    { t: 'rods', lines: [[[1.6,1.9,-9.68],[1.6,1.9,-9.76],0.7]], color: '4a4e50' }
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

// Põltsamaa Castle: Põltsamaa Castle: a yard closed by a long rubble stone curtain, the roofless stone shell of the burnt palace with rows of empty window openings, a tall square tower with a glazed arcaded top, and cream ranges under red tile roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'poltsamaa_castle',
  title: 'Põltsamaa Castle',
  anchor: [25.967587,58.6545956],
  heading: 41,
  description: 'Põltsamaa Castle: a yard closed by a long rubble stone curtain, the roofless stone shell of the burnt palace with rows of empty window openings, a tall square tower with a glazed arcaded top, and cream ranges under red tile roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'ddd0a8', trim: 'f0ead8', roof: 'ad5539', base: '8d8272', glass: '2f363c', door: '4a3a2c' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', base: 'stone_drywall', wall2: 'stone_drywall' },
  masses: [
    {
      of: { rect: [-25,-41.5,58,22,0] },
      h: 7,
      floors: 2,
      face: { bay: 3.4, w: 1.1, h: 0.55, lights: [2,2], surround: 'flat', trim: 'f0ead8', frame: 'e8e2d0' },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.45 }
    },
    {
      of: { rect: [-48,2,13.2,34.6,0] },
      h: 7,
      floors: 2,
      face: { bay: 3.4, w: 1.1, h: 0.55, lights: [2,2], surround: 'flat', trim: 'f0ead8', frame: 'e8e2d0' },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.45 }
    },
    {
      of: { rect: [-2,44.6,44,15,0] },
      h: 4,
      floors: 1,
      face: { bay: 3.4, w: 1.1, h: 0.55, lights: [2,2], surround: 'flat', trim: 'f0ead8', frame: 'e8e2d0' },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.45 }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[15,-15.4],[54.2,-15.4]],
      h: 7,
      thick: 1.6,
      ragged: 0.001,
      color: 'a49682',
      step: 2.2,
      holes: [
        { edge: 0, at: 3.266666666666667, w: 1.8, h: 2.8, sill: 2.6, head: 'flat' },
        { edge: 0, at: 9.8, w: 1.8, h: 2.8, sill: 2.6, head: 'flat' },
        { edge: 0, at: 16.333333333333332, w: 1.8, h: 2.8, sill: 2.6, head: 'flat' },
        { edge: 0, at: 22.86666666666667, w: 1.8, h: 2.8, sill: 2.6, head: 'flat' },
        { edge: 0, at: 29.400000000000002, w: 1.8, h: 2.8, sill: 2.6, head: 'flat' },
        { edge: 0, at: 35.93333333333334, w: 1.8, h: 2.8, sill: 2.6, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[15,-15.4],[54.2,-15.4]],
      h: 8,
      thick: 1.52,
      ragged: 0.28,
      color: '948674',
      step: 2.2,
      y: 7,
      holes: [
        { edge: 0, at: 3.266666666666667, w: 1.6, h: 2.6, sill: 1.4, head: 'flat' },
        { edge: 0, at: 9.8, w: 1.6, h: 2.6, sill: 1.4, head: 'flat' },
        { edge: 0, at: 16.333333333333332, w: 1.6, h: 2.6, sill: 1.4, head: 'flat' },
        { edge: 0, at: 22.86666666666667, w: 1.6, h: 2.6, sill: 1.4, head: 'flat' },
        { edge: 0, at: 29.400000000000002, w: 1.6, h: 2.6, sill: 1.4, head: 'flat' },
        { edge: 0, at: 35.93333333333334, w: 1.6, h: 2.6, sill: 1.4, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[54.2,-15.4],[54,-53.9]],
      h: 7,
      thick: 1.6,
      ragged: 0.001,
      color: 'a49682',
      step: 2.2,
      holes: [
        { edge: 0, at: 3.2083766230845705, w: 1.8, h: 2.8, sill: 2.6, head: 'flat' },
        { edge: 0, at: 9.625129869253712, w: 1.8, h: 2.8, sill: 2.6, head: 'flat' },
        { edge: 0, at: 16.041883115422852, w: 1.8, h: 2.8, sill: 2.6, head: 'flat' },
        { edge: 0, at: 22.458636361591996, w: 1.8, h: 2.8, sill: 2.6, head: 'flat' },
        { edge: 0, at: 28.875389607761136, w: 1.8, h: 2.8, sill: 2.6, head: 'flat' },
        { edge: 0, at: 35.29214285393028, w: 1.8, h: 2.8, sill: 2.6, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[54.2,-15.4],[54,-53.9]],
      h: 7,
      thick: 1.52,
      ragged: 0.2,
      color: '948674',
      step: 2.2,
      y: 7,
      holes: [
        { edge: 0, at: 3.2083766230845705, w: 1.6, h: 2.6, sill: 1.4, head: 'flat' },
        { edge: 0, at: 9.625129869253712, w: 1.6, h: 2.6, sill: 1.4, head: 'flat' },
        { edge: 0, at: 16.041883115422852, w: 1.6, h: 2.6, sill: 1.4, head: 'flat' },
        { edge: 0, at: 22.458636361591996, w: 1.6, h: 2.6, sill: 1.4, head: 'flat' },
        { edge: 0, at: 28.875389607761136, w: 1.6, h: 2.6, sill: 1.4, head: 'flat' },
        { edge: 0, at: 35.29214285393028, w: 1.6, h: 2.6, sill: 1.4, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[54,-53.9],[15,-53.6]],
      h: 7,
      thick: 1.6,
      ragged: 0.001,
      color: 'a49682',
      step: 2.2,
      holes: [
        { edge: 0, at: 3.900115382908562, w: 1.8, h: 2.8, sill: 2.6, head: 'flat' },
        { edge: 0, at: 11.700346148725687, w: 1.8, h: 2.8, sill: 2.6, head: 'flat' },
        { edge: 0, at: 19.500576914542812, w: 1.8, h: 2.8, sill: 2.6, head: 'flat' },
        { edge: 0, at: 27.300807680359934, w: 1.8, h: 2.8, sill: 2.6, head: 'flat' },
        { edge: 0, at: 35.101038446177064, w: 1.8, h: 2.8, sill: 2.6, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[54,-53.9],[15,-53.6]],
      h: 6,
      thick: 1.52,
      ragged: 0.3,
      color: '948674',
      step: 2.2,
      y: 7,
      holes: [
        { edge: 0, at: 3.900115382908562, w: 1.6, h: 2.6, sill: 1.4, head: 'flat' },
        { edge: 0, at: 11.700346148725687, w: 1.6, h: 2.6, sill: 1.4, head: 'flat' },
        { edge: 0, at: 19.500576914542812, w: 1.6, h: 2.6, sill: 1.4, head: 'flat' },
        { edge: 0, at: 27.300807680359934, w: 1.6, h: 2.6, sill: 1.4, head: 'flat' },
        { edge: 0, at: 35.101038446177064, w: 1.6, h: 2.6, sill: 1.4, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[15,-53.6],[15.2,-15.4]],
      h: 7,
      thick: 1.6,
      ragged: 0.001,
      color: 'a49682',
      step: 2.2,
      holes: [
        { edge: 0, at: 3.8200523556621575, w: 1.8, h: 2.8, sill: 2.6, head: 'flat' },
        { edge: 0, at: 11.460157066986472, w: 1.8, h: 2.8, sill: 2.6, head: 'flat' },
        { edge: 0, at: 19.100261778310788, w: 1.8, h: 2.8, sill: 2.6, head: 'flat' },
        { edge: 0, at: 26.7403664896351, w: 1.8, h: 2.8, sill: 2.6, head: 'flat' },
        { edge: 0, at: 34.38047120095942, w: 1.8, h: 2.8, sill: 2.6, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[15,-53.6],[15.2,-15.4]],
      h: 6.6,
      thick: 1.52,
      ragged: 0.3,
      color: '948674',
      step: 2.2,
      y: 7,
      holes: [
        { edge: 0, at: 3.8200523556621575, w: 1.6, h: 2.6, sill: 1.4, head: 'flat' },
        { edge: 0, at: 11.460157066986472, w: 1.6, h: 2.6, sill: 1.4, head: 'flat' },
        { edge: 0, at: 19.100261778310788, w: 1.6, h: 2.6, sill: 1.4, head: 'flat' },
        { edge: 0, at: 26.7403664896351, w: 1.6, h: 2.6, sill: 1.4, head: 'flat' },
        { edge: 0, at: 34.38047120095942, w: 1.6, h: 2.6, sill: 1.4, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[28.9,-39.6],[40.1,-39.8],[40.4,-27.4],[28.8,-27.3]],
      h: 9,
      thick: 1,
      ragged: 0.45,
      color: '948674',
      step: 2.2,
      closed: true
    },
    {
      t: 'tower',
      at: [20,-19.5],
      w: 9,
      d: 9,
      h: 24,
      stages: [1,1,1,1],
      shrink: 1,
      belfry: { n: 1, w: 1.3, h: 0.55 },
      slot: 'wall',
      color: 'a49682',
      top: 'none',
      quoins: '8c6656',
      y: 0.02
    },
    { t: 'box', at: [20,24,-19.5], size: [9.8,0.5,9.8], color: 'b9ad98', deg: 0 },
    { t: 'box', at: [20,24.5,-19.5], size: [8.2,2.8,8.2], color: '3a454e', deg: 0 },
    { t: 'box', at: [15.8,24.5,-15.3], size: [0.4,2.4,0.4], color: 'e8e4da', deg: 0, near: 1 },
    { t: 'box', at: [15.8,24.5,-23.7], size: [0.4,2.4,0.4], color: 'e8e4da', deg: 0, near: 1 },
    { t: 'box', at: [15.8,24.5,-23.7], size: [0.4,2.4,0.4], color: 'e8e4da', deg: 0, near: 1 },
    { t: 'box', at: [24.2,24.5,-23.7], size: [0.4,2.4,0.4], color: 'e8e4da', deg: 0, near: 1 },
    { t: 'box', at: [17.9,24.5,-15.3], size: [0.4,2.4,0.4], color: 'e8e4da', deg: 0, near: 1 },
    { t: 'box', at: [17.9,24.5,-23.7], size: [0.4,2.4,0.4], color: 'e8e4da', deg: 0, near: 1 },
    { t: 'box', at: [15.8,24.5,-21.6], size: [0.4,2.4,0.4], color: 'e8e4da', deg: 0, near: 1 },
    { t: 'box', at: [24.2,24.5,-21.6], size: [0.4,2.4,0.4], color: 'e8e4da', deg: 0, near: 1 },
    { t: 'box', at: [20,24.5,-15.3], size: [0.4,2.4,0.4], color: 'e8e4da', deg: 0, near: 1 },
    { t: 'box', at: [20,24.5,-23.7], size: [0.4,2.4,0.4], color: 'e8e4da', deg: 0, near: 1 },
    { t: 'box', at: [15.8,24.5,-19.5], size: [0.4,2.4,0.4], color: 'e8e4da', deg: 0, near: 1 },
    { t: 'box', at: [24.2,24.5,-19.5], size: [0.4,2.4,0.4], color: 'e8e4da', deg: 0, near: 1 },
    { t: 'box', at: [22.1,24.5,-15.3], size: [0.4,2.4,0.4], color: 'e8e4da', deg: 0, near: 1 },
    { t: 'box', at: [22.1,24.5,-23.7], size: [0.4,2.4,0.4], color: 'e8e4da', deg: 0, near: 1 },
    { t: 'box', at: [15.8,24.5,-17.4], size: [0.4,2.4,0.4], color: 'e8e4da', deg: 0, near: 1 },
    { t: 'box', at: [24.2,24.5,-17.4], size: [0.4,2.4,0.4], color: 'e8e4da', deg: 0, near: 1 },
    { t: 'box', at: [24.2,24.5,-15.3], size: [0.4,2.4,0.4], color: 'e8e4da', deg: 0, near: 1 },
    { t: 'box', at: [24.2,24.5,-23.7], size: [0.4,2.4,0.4], color: 'e8e4da', deg: 0, near: 1 },
    { t: 'box', at: [15.8,24.5,-15.3], size: [0.4,2.4,0.4], color: 'e8e4da', deg: 0, near: 1 },
    { t: 'box', at: [24.2,24.5,-15.3], size: [0.4,2.4,0.4], color: 'e8e4da', deg: 0, near: 1 },
    { t: 'box', at: [20,27,-19.5], size: [9.4,0.7,9.4], color: 'e4e0d4', deg: 0 },
    {
      t: 'wall',
      path: [[54.5,-15],[54.5,46]],
      h: 10.5,
      thick: 2,
      ragged: 0.08,
      color: 'a49682',
      step: 2.2,
      holes: [
        { edge: 0, at: 3.05, w: 0.8, h: 1.3, sill: 7, head: 'flat' },
        { edge: 0, at: 9.15, w: 0.8, h: 1.3, sill: 7, head: 'flat' },
        { edge: 0, at: 15.25, w: 0.8, h: 1.3, sill: 7, head: 'flat' },
        { edge: 0, at: 21.35, w: 0.8, h: 1.3, sill: 7, head: 'flat' },
        { edge: 0, at: 27.45, w: 0.8, h: 1.3, sill: 7, head: 'flat' },
        { edge: 0, at: 33.55, w: 0.8, h: 1.3, sill: 7, head: 'flat' },
        { edge: 0, at: 39.65, w: 0.8, h: 1.3, sill: 7, head: 'flat' },
        { edge: 0, at: 45.75, w: 0.8, h: 1.3, sill: 7, head: 'flat' },
        { edge: 0, at: 51.85, w: 0.8, h: 1.3, sill: 7, head: 'flat' },
        { edge: 0, at: 57.95, w: 0.8, h: 1.3, sill: 7, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[54.5,46],[46,52],[21,52]],
      h: 8,
      thick: 2,
      ragged: 0.12,
      color: 'a49682',
      step: 2.2,
      holes: [
        { edge: 2, at: 2.5, w: 0.8, h: 1.2, sill: 5, head: 'flat' },
        { edge: 2, at: 7.5, w: 0.8, h: 1.2, sill: 5, head: 'flat' },
        { edge: 2, at: 12.5, w: 0.8, h: 1.2, sill: 5, head: 'flat' },
        { edge: 2, at: 17.5, w: 0.8, h: 1.2, sill: 5, head: 'flat' },
        { edge: 2, at: 22.5, w: 0.8, h: 1.2, sill: 5, head: 'flat' }
      ]
    },
    { t: 'wall', path: [[-25,52],[-48,40],[-48,20]], h: 7, thick: 1.8, ragged: 0.15, color: 'a49682', step: 2.2 },
    { t: 'box', at: [-37.6,0,45.4], size: [3.6,4,2.4], color: '8c5a48', deg: 27.5 },
    { t: 'box', at: [-37.6,0,45.4], size: [2.4,3,2.5], color: '2c241e', deg: 27.5 },
    { t: 'dormers', mass: 0, edges: [0,2], bay: 9, w: 1.3, h: 1.3, roof: 'gable', near: 1 },
    { t: 'dormers', mass: 1, edges: [1], bay: 8, w: 1.3, h: 1.3, roof: 'gable', near: 1 },
    { t: 'door', mass: 0, edge: 0, u: 0.4, w: 1.8, h: 2.8, head: 'round' },
    {
      t: 'chimneys',
      at: [[-40,-41.5,17,1,1],[-22,-41.5,17,1,1],[-4,-41.5,17,1,1],[-48,-6,13.5,1,1],[-48,12,13.5,1,1]],
      color: 'e0d8c4'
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

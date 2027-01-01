// Raesfeld Castle: Schloss Raesfeld, a moated brick castle: the main castle on its island with the tall stepped spire, a steep red-roofed wing with a round tower, and the outer castle with its square tower, chapel and coach house.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'raesfeld_castle',
  title: 'Raesfeld Castle',
  anchor: [6.8274334,51.7640719],
  heading: 0.3665191429188092,
  description: 'Schloss Raesfeld, a moated brick castle: the main castle on its island with the tall stepped spire, a steep red-roofed wing with a round tower, and the outer castle with its square tower, chapel and coach house.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -63,
    z: -60.1,
    step: 6,
    nx: 24,
    h: [-0.5,-0.6,-0.8,-0.8,-0.8,-0.8,-0.8,-0.9,-0.8,-0.8,-0.7,-0.6,-0.5,-0.3,-0.2,-0.2,-0.1,0,0.1,0.2,0.3,0.4,0.5,0.6,-0.5,-0.7,-0.8,-0.8,-0.8,-0.8,-0.8,-0.8,-0.8,-0.7,-0.7,-0.5,-0.4,-0.3,-0.2,-0.1,-0.1,0,0.2,0.3,0.4,0.4,0.5,0.6,-0.5,-0.7,-0.8,-0.8,-0.8,-0.8,-0.8,-0.8,-0.8,-0.7,-0.6,-0.5,-0.3,-0.3,-0.2,-0.1,0,0.1,0.2,0.3,0.4,0.5,0.5,0.6,-0.5,-0.6,-0.7,-0.8,-0.8,-0.8,-0.8,-0.8,-0.7,-0.6,-0.6,-0.4,-0.3,-0.2,-0.2,-0.1,0,0.1,0.3,0.3,0.4,0.5,0.6,0.6,-0.5,-0.6,-0.7,-0.8,-0.8,-0.8,-0.8,-0.8,-0.7,-0.5,-0.5,-0.4,-0.3,-0.2,-0.1,-0.1,0,0.2,0.3,0.4,0.4,0.5,0.6,0.7,-0.5,-0.6,-0.7,-0.7,-0.7,-0.7,-0.7,-0.7,-0.6,-0.5,-0.4,-0.3,-0.3,-0.2,-0.1,0,0.1,0.2,0.3,0.4,0.5,0.5,0.6,0.7,-0.4,-0.5,-0.6,-0.6,-0.7,-0.6,-0.6,-0.6,-0.5,-0.4,-0.4,-0.3,-0.2,-0.1,-0.1,0,0.1,0.3,0.4,0.4,0.5,0.6,0.6,0.7,-0.4,-0.5,-0.5,-0.5,-0.6,-0.5,-0.5,-0.5,-0.4,-0.4,-0.3,-0.2,-0.1,0,0,0.1,0.2,0.3,0.4,0.5,0.5,0.6,0.7,0.7,-0.3,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.3,-0.3,-0.2,-0.1,0,0.1,0.1,0.2,0.3,0.3,0.4,0.5,0.6,0.6,0.7,0.7,-0.2,-0.3,-0.2,-0.2,-0.3,-0.3,-0.3,-0.3,-0.2,-0.2,-0.1,-0.1,0,0.1,0.2,0.2,0.3,0.4,0.4,0.5,0.6,0.7,0.7,0.7,-0.1,-0.1,-0.1,-0.1,-0.1,-0.2,-0.2,-0.1,-0.1,-0.1,0,0,0.1,0.1,0.2,0.3,0.3,0.4,0.5,0.5,0.6,0.7,0.7,0.7,0.1,0.1,0.1,0.1,0,0,0,0,0,0.1,0.1,0.1,0.2,0.2,0.3,0.3,0.4,0.4,0.5,0.6,0.6,0.7,0.7,0.7,0.2,0.3,0.3,0.2,0.2,0.2,0.2,0.2,0.2,0.2,0.2,0.2,0.3,0.3,0.4,0.4,0.4,0.5,0.5,0.6,0.7,0.7,0.7,0.7,0.4,0.4,0.4,0.4,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.4,0.4,0.5,0.5,0.5,0.6,0.6,0.7,0.7,0.7,0.7,0.6,0.6,0.6,0.6,0.5,0.5,0.5,0.5,0.4,0.4,0.4,0.4,0.4,0.5,0.5,0.5,0.6,0.6,0.7,0.7,0.7,0.7,0.7,0.6,0.6,0.8,0.8,0.7,0.6,0.7,0.7,0.6,0.6,0.6,0.6,0.6,0.5,0.6,0.6,0.6,0.6,0.6,0.7,0.7,0.7,0.7,0.7,0.6,0.6,0.9,0.9,0.8,0.8,0.8,0.8,0.8,0.7,0.7,0.7,0.7,0.7,0.7,0.7,0.7,0.7,0.7,0.7,0.7,0.7,0.7,0.6,0.6,0.6,1,1,1,0.9,0.9,0.9,0.9,0.9,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.7,0.7,0.7,0.7,0.7,0.7,0.6,0.6,0.6,1.1,1.1,1.1,1.1,1,1,1.1,1,1,0.9,0.9,0.9,0.9,0.9,0.8,0.8,0.8,0.7,0.7,0.7,0.6,0.6,0.6,0.6,1.3,1.3,1.3,1.2,1.2,1.2,1.2,1.2,1.1,1,1,1,1,0.9,0.9,0.9,0.8,0.8,0.7,0.7,0.6,0.6,0.6,0.5,1.5,1.5,1.4,1.4,1.4,1.4,1.4,1.3,1.2,1.1,1.1,1.1,1,1,1,0.9,0.9,0.8,0.7,0.7,0.7,0.6,0.6,0.5]
  }
};

const design = {
  tone: { wall: 'a57660', wall2: 'b49176', roof: '98533e', roof2: '5c646e', trim: 'cbb795', base: '857b6e', door: '4f3a2c' },
  mat: { wall: 'brick', wall2: 'brick', roof: 'tile_flat', roof2: 'slate' },
  front: 0,
  masses: [
    {
      of: { ring: [[-19,-3],[-49,12],[-42.5,26],[-13.5,11.5]] },
      h: 13,
      floors: 3,
      face: { style: 'cottage', bay: 3, w: 1.2, h: 0.55, surround: 'lintel', frame: 'd8cdb4' },
      courses: true,
      cornice: 'eaves',
      base: { h: 1.2, out: 0.2 },
      roof: { type: 'gable', pitch: 52, verge: 'coped' }
    },
    {
      of: { ring: [[-49.8,22],[-37.5,17.5],[-27.8,38.5],[-40.5,44.5]] },
      y: 0.02,
      h: 12.5,
      floors: 3,
      face: { style: 'classical', bay: 2.8, w: 1.25, h: 0.6, surround: 'lintel' },
      courses: true,
      cornice: 'classical',
      base: { h: 1.2, out: 0.2 },
      roof: { type: 'mansard', lower: 2.2, lowerRise: 3.6, upper: 30, color: '5c646e' }
    },
    {
      of: { rect: [-38.8,48.3,9.6,9.6,-25] },
      y: 0.03,
      h: 29,
      floors: [1,1,1,1,1,1],
      face: { style: 'cottage', bay: 3.4, w: 1.1, h: 0.5, surround: 'lintel' },
      courses: true,
      cornice: 'classical',
      quoins: true,
      roof: { type: 'pyramid', rise: 8.5, color: '4d545d' }
    },
    {
      of: { circle: [-22,-4,5.6,16] },
      y: 0.04,
      h: 11.5,
      floors: 3,
      face: { style: 'cottage', bay: 3.4, w: 1.1, h: 0.5 },
      courses: true,
      cornice: 'eaves',
      roof: { type: 'cone', rise: 6.2, finial: 'ball' }
    },
    {
      near: 1,
      of: { ring: [[-58.5,16.5],[-49,12.3],[-44.8,23],[-54,26]] },
      y: 0.05,
      h: 4.5,
      floors: 1,
      face: { style: 'cottage', bay: 2.6 },
      roof: { type: 'hip', pitch: 16, color: '7d4738' }
    },
    {
      near: 1,
      of: { ring: [[-33,33.5],[-22.5,38.5],[-35,44.6],[-37,40]] },
      y: 0.06,
      h: 4,
      floors: 1,
      face: { style: 'cottage', bay: 2.6 },
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { ring: [[28,-41],[38.1,-41],[42.4,-5.6],[40.4,19],[30.4,19.5],[32.2,-5.2]] },
      h: 6.6,
      floors: 2,
      face: { style: 'cottage', bay: 3.2, w: 1.1, h: 0.55, surround: 'lintel', frame: 'd8cdb4' },
      courses: true,
      cornice: 'eaves',
      slot: 'wall2',
      roof: { type: 'gable', pitch: 50, gables: [] }
    },
    {
      of: { ring: [[20.6,-53],[43.3,-55.8],[45,-41.9],[22.3,-39.3]] },
      y: 0.02,
      h: 7.4,
      floors: 2,
      face: { style: 'cottage', bay: 3.2, w: 1.1, h: 0.55, surround: 'lintel' },
      courses: true,
      slot: 'wall2',
      roof: { type: 'gable', pitch: 50, verge: 'coped' }
    },
    {
      of: { rect: [40.4,22.8,8.8,8.8,8] },
      y: 0.03,
      h: 23,
      floors: [1,1,1,1,1],
      face: { style: 'cottage', bay: 3, w: 1, h: 0.45, surround: 'lintel' },
      courses: true,
      cornice: 'classical',
      quoins: true,
      roof: { type: 'bell', rise: 6.5, color: '474d56' }
    },
    {
      of: { ring: [[-25.3,-33.4],[-11.5,-49.3],[-5.9,-38.5],[-16.9,-25.9]] },
      h: 6.4,
      floors: 2,
      face: { style: 'cottage', bay: 3, w: 1, h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 50, verge: 'stepped' }
    },
    {
      of: { ring: [[-11.5,-49.3],[9.2,-51.7],[10.6,-40.4],[-5.9,-38.5]] },
      y: 0.02,
      h: 6.4,
      floors: 2,
      face: { style: 'cottage', bay: 3, w: 1, h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 50, verge: 'stepped' }
    },
    {
      of: { ring: [[58.4,-25],[69,-26.8],[65.8,-41],[62.6,-45.3],[57,-40.5]] },
      h: 8,
      floors: 1,
      face: { style: 'gothic', bay: 3.6, w: 1.3, h: 0.6 },
      cornice: 'eaves',
      base: { h: 0.8, out: 0.2 },
      roof: { type: 'gable', pitch: 52 }
    }
  ],
  parts: [
    { t: 'dormers', near: 1, mass: 1, n: 6, w: 1.3, h: 1.5, roof: 'round' },
    { t: 'dormers', near: 1, mass: 0, n: 5, w: 1, h: 1, roof: 'shed' },
    {
      t: 'turned',
      at: [-38.8,48.3],
      layers: [[34,3.1],[35,3.3],[35.2,2.7],[40.6,2.7],[41,3.3],[41.8,3.1],[43,2.3],[43.8,1.9]],
      color: '6f9486',
      n: 8
    },
    {
      t: 'turned',
      at: [-38.8,48.3],
      layers: [[43.6,1.6],[47.6,1.6],[48,2.1],[48.8,2],[50,1.4],[50.8,0.6],[51,0.7],[53,0.65],[53.6,0.9],[54.4,0.5],[55,0.12],[57,0.07]],
      color: '7ea393',
      n: 8
    },
    {
      t: 'boxes',
      near: 1,
      color: '2b3138',
      at: [[-38.8,36.3,50.98,0.9,2.8,0.2,0],[-36.905,36.3,50.195,0.9,2.8,0.2,45],[-36.12,36.3,48.3,0.9,2.8,0.2,90],[-36.905,36.3,46.405,0.9,2.8,0.2,135],[-38.8,36.3,45.62,0.9,2.8,0.2,180],[-40.695,36.3,46.405,0.9,2.8,0.2,225],[-41.48,36.3,48.3,0.9,2.8,0.2,270],[-40.695,36.3,50.195,0.9,2.8,0.2,315]]
    },
    {
      t: 'boxes',
      color: '2b3138',
      near: 1,
      at: [[-38.8,44.6,49.9,0.55,2.2,0.16,0],[-37.669,44.6,49.431,0.55,2.2,0.16,45],[-37.2,44.6,48.3,0.55,2.2,0.16,90],[-37.669,44.6,47.169,0.55,2.2,0.16,135],[-38.8,44.6,46.7,0.55,2.2,0.16,180],[-39.931,44.6,47.169,0.55,2.2,0.16,225],[-40.4,44.6,48.3,0.55,2.2,0.16,270],[-39.931,44.6,49.431,0.55,2.2,0.16,315]]
    },
    {
      t: 'turned',
      at: [40.4,22.8],
      layers: [[29,1.5],[31.4,1.5],[31.7,1.9],[32.6,1.5],[33.4,0.6],[34,0.2],[36,0.08]],
      color: '474d56',
      n: 8,
      near: 1
    },
    { t: 'turned', at: [29.5,-3.5], layers: [[0,1.7],[11,1.7]], color: 'a57660', n: 8, near: 1 },
    {
      t: 'turned',
      at: [29.5,-3.5],
      layers: [[10.9,2.125],[11.5,2.465],[12.6,1.87],[13.4,0.68],[14,0.51],[14.4,0.85],[14.9,0.1],[16,0.06]],
      color: '444b55',
      n: 8,
      near: 1
    },
    { t: 'turned', at: [58.6,-25.6], layers: [[0,1.1],[12.5,1.1]], color: 'a57660', n: 8, near: 1 },
    {
      t: 'turned',
      at: [58.6,-25.6],
      layers: [[12.4,1.375],[13,1.595],[14.1,1.2100000000000002],[14.9,0.44000000000000006],[15.5,0.33],[15.9,0.55],[16.4,0.1],[17.5,0.06]],
      color: '444b55',
      n: 8,
      near: 1
    },
    { t: 'turned', at: [68.3,-27.2], layers: [[0,1.1],[12.5,1.1]], color: 'a57660', n: 8, near: 1 },
    {
      t: 'turned',
      at: [68.3,-27.2],
      layers: [[12.4,1.375],[13,1.595],[14.1,1.2100000000000002],[14.9,0.44000000000000006],[15.5,0.33],[15.9,0.55],[16.4,0.1],[17.5,0.06]],
      color: '444b55',
      n: 8,
      near: 1
    },
    { t: 'door', near: 1, at: [31.5,3.9], deg: 94.2, w: 3.2, h: 4, head: 'round', surround: true, color: '4f3a2c' },
    { t: 'door', near: 1, at: [-32.38,28.5], deg: -114.8, w: 2.2, h: 3.4, head: 'round', hood: 'pediment' }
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

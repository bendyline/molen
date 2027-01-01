// Theatre Royal, Newcastle: The Theatre Royal on Grey Street, Newcastle: a sandstone front with six tall Corinthian columns on pedestals carrying a pediment with a carved coat of arms, over the pavement, between wings with balustrades and urns.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'theatre_royal_newcastle',
  title: 'Theatre Royal, Newcastle',
  anchor: [-1.6117541,54.9728325],
  heading: 69.677,
  description: 'The Theatre Royal on Grey Street, Newcastle: a sandstone front with six tall Corinthian columns on pedestals carrying a pediment with a carved coat of arms, over the pavement, between wings with balustrades and urns.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'b9a280', trim: 'c8b494', base: 'a8906e', roof: '6a6c6e', glass: '2b333a', door: '5a3a24' },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: {
        ring: [[-17.9,33.1],[-3.8,34],[10.7,34.2],[17.6,34.4],[16,-17.5],[14.9,-37.3],[-16,-38.6],[-16.2,-30.6],[-4.5,-30.3],[-5.5,4.1],[-17.4,3.7]]
      },
      h: 15,
      floors: [5.2,5.2,4.6],
      face: {
        style: 'palazzo',
        bay: 3.4,
        w: 1.5,
        h: 0.62,
        frame: 'e4ddcc',
        trim: 'c8b494',
        rows: {
          "0": { style: 'arched', bay: 3.4, w: 1.6, h: 0.66, sillAt: 0.1, surround: 'arch' },
          "1": { surround: 'pediment' },
          "2": { head: 'round', surround: 'arch' }
        }
      },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.6,
      dentils: true,
      pilasters: { bay: 6.8, w: 0.8, d: 0.25, y: 5.2, color: 'c8b494' },
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [5,-20,18,20,0] },
      y: 0.05,
      h: 21,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: 'a89478',
      roof: { type: 'gable', pitch: 22, over: 0.2 }
    },
    {
      of: { rect: [1.5,9,21,30,0] },
      y: 14.9,
      h: 1.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: 'a89478',
      roof: { type: 'hip', pitch: 20 }
    },
    {
      of: { rect: [3.4000000000000004,35.75,14.8,4.299999999999997,0] },
      y: 13.4,
      h: 2.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'classical',
      color: 'c8b494',
      corniceScale: 1.5,
      dentils: true,
      roof: { type: 'gable', dir: 90, pitch: 23, over: 0.45, gableColor: 'b9a280' }
    }
  ],
  parts: [
    { t: 'box', at: [-3.1,-0.4,37.1], size: [1.5,3,1.5], color: 'a8906e' },
    { t: 'box', at: [-3.1,2.6,37.1], size: [1.7,0.25,1.7], color: 'c8b494' },
    {
      t: 'turned',
      near: 1,
      at: [-3.1,37.1],
      color: 'b9a280',
      layers: [[2.85,0.7000000000000001],[3.354,0.6160000000000001],[3.41,0.56],[12.280000000000001,0.47600000000000003]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-3.1,37.1],
      color: 'c8b494',
      layers: [[12.280000000000001,0.47600000000000003],[13.064,0.7560000000000001],[13.4,0.812]]
    },
    { t: 'box', at: [-0.5,-0.4,37.1], size: [1.5,3,1.5], color: 'a8906e' },
    { t: 'box', at: [-0.5,2.6,37.1], size: [1.7,0.25,1.7], color: 'c8b494' },
    {
      t: 'turned',
      near: 1,
      at: [-0.5,37.1],
      color: 'b9a280',
      layers: [[2.85,0.7000000000000001],[3.354,0.6160000000000001],[3.41,0.56],[12.280000000000001,0.47600000000000003]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-0.5,37.1],
      color: 'c8b494',
      layers: [[12.280000000000001,0.47600000000000003],[13.064,0.7560000000000001],[13.4,0.812]]
    },
    { t: 'box', at: [2.1,-0.4,37.1], size: [1.5,3,1.5], color: 'a8906e' },
    { t: 'box', at: [2.1,2.6,37.1], size: [1.7,0.25,1.7], color: 'c8b494' },
    {
      t: 'turned',
      near: 1,
      at: [2.1,37.1],
      color: 'b9a280',
      layers: [[2.85,0.7000000000000001],[3.354,0.6160000000000001],[3.41,0.56],[12.280000000000001,0.47600000000000003]]
    },
    {
      t: 'turned',
      near: 1,
      at: [2.1,37.1],
      color: 'c8b494',
      layers: [[12.280000000000001,0.47600000000000003],[13.064,0.7560000000000001],[13.4,0.812]]
    },
    { t: 'box', at: [4.7,-0.4,37.1], size: [1.5,3,1.5], color: 'a8906e' },
    { t: 'box', at: [4.7,2.6,37.1], size: [1.7,0.25,1.7], color: 'c8b494' },
    {
      t: 'turned',
      near: 1,
      at: [4.7,37.1],
      color: 'b9a280',
      layers: [[2.85,0.7000000000000001],[3.354,0.6160000000000001],[3.41,0.56],[12.280000000000001,0.47600000000000003]]
    },
    {
      t: 'turned',
      near: 1,
      at: [4.7,37.1],
      color: 'c8b494',
      layers: [[12.280000000000001,0.47600000000000003],[13.064,0.7560000000000001],[13.4,0.812]]
    },
    { t: 'box', at: [7.3,-0.4,37.1], size: [1.5,3,1.5], color: 'a8906e' },
    { t: 'box', at: [7.3,2.6,37.1], size: [1.7,0.25,1.7], color: 'c8b494' },
    {
      t: 'turned',
      near: 1,
      at: [7.3,37.1],
      color: 'b9a280',
      layers: [[2.85,0.7000000000000001],[3.354,0.6160000000000001],[3.41,0.56],[12.280000000000001,0.47600000000000003]]
    },
    {
      t: 'turned',
      near: 1,
      at: [7.3,37.1],
      color: 'c8b494',
      layers: [[12.280000000000001,0.47600000000000003],[13.064,0.7560000000000001],[13.4,0.812]]
    },
    { t: 'box', at: [9.9,-0.4,37.1], size: [1.5,3,1.5], color: 'a8906e' },
    { t: 'box', at: [9.9,2.6,37.1], size: [1.7,0.25,1.7], color: 'c8b494' },
    {
      t: 'turned',
      near: 1,
      at: [9.9,37.1],
      color: 'b9a280',
      layers: [[2.85,0.7000000000000001],[3.354,0.6160000000000001],[3.41,0.56],[12.280000000000001,0.47600000000000003]]
    },
    {
      t: 'turned',
      near: 1,
      at: [9.9,37.1],
      color: 'c8b494',
      layers: [[12.280000000000001,0.47600000000000003],[13.064,0.7560000000000001],[13.4,0.812]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-3.1,34.9],
      color: 'b9a280',
      layers: [[2.85,0.625],[3.3000000000000003,0.55],[3.35,0.5],[12.4,0.425]]
    },
    { t: 'turned', near: 1, at: [-3.1,34.9], color: 'c8b494', layers: [[12.4,0.425],[13.1,0.675],[13.4,0.725]] },
    {
      t: 'turned',
      near: 1,
      at: [9.9,34.9],
      color: 'b9a280',
      layers: [[2.85,0.625],[3.3000000000000003,0.55],[3.35,0.5],[12.4,0.425]]
    },
    { t: 'turned', near: 1, at: [9.9,34.9], color: 'c8b494', layers: [[12.4,0.425],[13.1,0.675],[13.4,0.725]] },
    { t: 'turned', at: [3.4,37.75], color: 'c8b494', layers: [[16.3,0.2],[16.9,0.75],[17.7,0.45],[18,0.1]] },
    { t: 'box', at: [1.7,16.2,37.98], size: [2,0.55,0.15], color: 'c8b494' },
    { t: 'box', at: [5.1,16.2,37.98], size: [2,0.55,0.15], color: 'c8b494' },
    { t: 'flag', at: [3.4,35], y: 18.8, h: 4, color: 'a3303a' },
    { t: 'door', at: [-1.8,34.3], w: 2, h: 3.6, lights: [2,3], color: '5a3a24' },
    { t: 'door', at: [3.4,34.3], w: 2, h: 3.6, lights: [2,3], color: '5a3a24' },
    { t: 'door', at: [8.6,34.3], w: 2, h: 3.6, lights: [2,3], color: '5a3a24' },
    { t: 'balustrade', mass: 0, edges: [0,2,3,10], kind: 'stone', y: 15.5, d: -0.2 },
    {
      t: 'turned',
      near: 1,
      at: [-17.6,32.9],
      color: 'b9a280',
      layers: [[15.6,0.45],[16.9,0.35],[17.1,0.2],[17.6,0.45],[18.1,0.15],[18.5,0.05]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-11,33.4],
      color: 'b9a280',
      layers: [[15.6,0.45],[16.9,0.35],[17.1,0.2],[17.6,0.45],[18.1,0.15],[18.5,0.05]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-4.6,33.8],
      color: 'b9a280',
      layers: [[15.6,0.45],[16.9,0.35],[17.1,0.2],[17.6,0.45],[18.1,0.15],[18.5,0.05]]
    },
    {
      t: 'turned',
      near: 1,
      at: [11.4,34.1],
      color: 'b9a280',
      layers: [[15.6,0.45],[16.9,0.35],[17.1,0.2],[17.6,0.45],[18.1,0.15],[18.5,0.05]]
    },
    {
      t: 'turned',
      near: 1,
      at: [17.3,34.2],
      color: 'b9a280',
      layers: [[15.6,0.45],[16.9,0.35],[17.1,0.2],[17.6,0.45],[18.1,0.15],[18.5,0.05]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-17.2,20],
      color: 'b9a280',
      layers: [[15.6,0.45],[16.9,0.35],[17.1,0.2],[17.6,0.45],[18.1,0.15],[18.5,0.05]]
    },
    {
      t: 'turned',
      near: 1,
      at: [17.2,20],
      color: 'b9a280',
      layers: [[15.6,0.45],[16.9,0.35],[17.1,0.2],[17.6,0.45],[18.1,0.15],[18.5,0.05]]
    },
    { t: 'turned', at: [-3.8,36.8], color: 'b9a280', layers: [[15.8,0.45],[16.8,0.3],[17.4,0.45],[18,0.05]] },
    { t: 'turned', at: [10.6,37], color: 'b9a280', layers: [[15.8,0.45],[16.8,0.3],[17.4,0.45],[18,0.05]] }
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

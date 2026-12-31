// Cliffe Fort: Cliffe Fort: the Victorian Thames fort, a curved granite battery of large arched gun ports and a long straight two-storey barracks with rows of small windows round an open yard, with square bastion blocks at the corners and dark patched flat roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cliffe_fort',
  title: 'Cliffe Fort',
  anchor: [0.4558042,51.4636],
  heading: 70,
  description: 'Cliffe Fort: the Victorian Thames fort, a curved granite battery of large arched gun ports and a long straight two-storey barracks with rows of small windows round an open yard, with square bastion blocks at the corners and dark patched flat roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-18.1,-49.72],[-34.37,-52.87],[-43.4,-13.39],[-43.66,4.72],[-36.21,22.88],[-7.3,46.26],[-0.58,50.09],[6.01,52.1],[13.4,53.01],[43.34,51.23],[43.72,50.18],[43.19,41.88],[40.82,16.86],[31.25,15.95],[31.24,-33.54],[38.99,-35.27],[39.79,-42.9],[28.94,-44.08],[28.18,-39.8],[-18.71,-44.79],[-25.55,-7.49],[-22.71,-6.06],[-14.7,-34.03],[23.97,-29.85],[22.65,-14.29],[22.66,24.31],[34.41,23.04],[34.95,37.29],[24.12,37.7],[5.09,36.12],[-15.87,19.78],[-21.12,13.52],[-24.15,8.26],[-26.32,1.14],[-25.92,-7.03]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: '8d8575', trim: 'b9ab85', roof: '4f4c45', base: '6f695c', glass: '22231f' },
  mat: { wall: 'stone_granite', roof: 'membrane', trim: 'stone_limestone', base: 'stone_drywall' },
  masses: [
    {
      of: 'plan',
      h: 7.6,
      floors: [3.8,3.8],
      face: {
        style: 'georgian',
        bay: 3.3,
        w: 1.1,
        h: 0.55,
        surround: 'lintel',
        trim: 'b9ab85',
        glass: '22231f',
        frame: '6a6256',
        lights: [2,2]
      },
      faces: {
        "1": {
          style: 'arched',
          bay: 6,
          w: 3,
          h: 0.5,
          head: 'segment',
          sillAt: 0.2,
          surround: 'arch',
          trim: 'a69c86',
          glass: '1c1b19',
          frame: '4a453c',
          lights: [1,1],
          rows: { "0": 'blank' }
        },
        "2": {
          style: 'arched',
          bay: 6,
          w: 3,
          h: 0.5,
          head: 'segment',
          sillAt: 0.2,
          surround: 'arch',
          trim: 'a69c86',
          glass: '1c1b19',
          frame: '4a453c',
          lights: [1,1],
          rows: { "0": 'blank' }
        },
        "3": {
          style: 'arched',
          bay: 6,
          w: 3,
          h: 0.5,
          head: 'segment',
          sillAt: 0.2,
          surround: 'arch',
          trim: 'a69c86',
          glass: '1c1b19',
          frame: '4a453c',
          lights: [1,1],
          rows: { "0": 'blank' }
        },
        "4": {
          style: 'arched',
          bay: 6,
          w: 3,
          h: 0.5,
          head: 'segment',
          sillAt: 0.2,
          surround: 'arch',
          trim: 'a69c86',
          glass: '1c1b19',
          frame: '4a453c',
          lights: [1,1],
          rows: { "0": 'blank' }
        },
        "5": {
          style: 'arched',
          bay: 6,
          w: 3,
          h: 0.5,
          head: 'segment',
          sillAt: 0.2,
          surround: 'arch',
          trim: 'a69c86',
          glass: '1c1b19',
          frame: '4a453c',
          lights: [1,1],
          rows: { "0": 'blank' }
        },
        "6": {
          style: 'arched',
          bay: 6,
          w: 3,
          h: 0.5,
          head: 'segment',
          sillAt: 0.2,
          surround: 'arch',
          trim: 'a69c86',
          glass: '1c1b19',
          frame: '4a453c',
          lights: [1,1],
          rows: { "0": 'blank' }
        },
        "7": {
          style: 'arched',
          bay: 6,
          w: 3,
          h: 0.5,
          head: 'segment',
          sillAt: 0.2,
          surround: 'arch',
          trim: 'a69c86',
          glass: '1c1b19',
          frame: '4a453c',
          lights: [1,1],
          rows: { "0": 'blank' }
        },
        "8": {
          style: 'arched',
          bay: 6,
          w: 3,
          h: 0.5,
          head: 'segment',
          sillAt: 0.2,
          surround: 'arch',
          trim: 'a69c86',
          glass: '1c1b19',
          frame: '4a453c',
          lights: [1,1],
          rows: { "0": 'blank' }
        }
      },
      base: { h: 0.6, out: 0.2 },
      courses: [1],
      cornice: 'band',
      roof: { type: 'flat', parapet: { h: 0.5, t: 0.7 } }
    },
    {
      of: { rect: [35.5,-39.5,9,8.4,-7] },
      y: 0.02,
      h: 9.2,
      floors: [4.4,4.4],
      face: {
        style: 'georgian',
        bay: 3.3,
        w: 1.1,
        h: 0.55,
        surround: 'lintel',
        trim: 'b9ab85',
        glass: '22231f',
        frame: '6a6256',
        lights: [2,2]
      },
      base: { h: 0.6 },
      cornice: 'band',
      roof: { type: 'flat', parapet: { h: 0.5, t: 0.6 } }
    },
    {
      of: { rect: [38.6,46.6,10.4,10.4,0] },
      y: 0.02,
      h: 9.2,
      floors: [4.4,4.4],
      face: {
        style: 'georgian',
        bay: 3.3,
        w: 1.1,
        h: 0.55,
        surround: 'lintel',
        trim: 'b9ab85',
        glass: '22231f',
        frame: '6a6256',
        lights: [2,2]
      },
      base: { h: 0.6 },
      cornice: 'band',
      roof: { type: 'flat', parapet: { h: 0.5, t: 0.6 } }
    }
  ],
  parts: [
    { t: 'turned', at: [-33,-32], slot: 'base', color: '5d584d', layers: [[7.65,3.4],[8.3,3.2]] },
    { t: 'turned', at: [-36,-9], slot: 'base', color: '5d584d', layers: [[7.65,3.4],[8.3,3.2]] },
    { t: 'turned', at: [-32,13], slot: 'base', color: '5d584d', layers: [[7.65,3.4],[8.3,3.2]] },
    { t: 'turned', at: [-19,31], slot: 'base', color: '5d584d', layers: [[7.65,3.4],[8.3,3.2]] },
    { t: 'turned', at: [-2,43], slot: 'base', color: '5d584d', layers: [[7.65,3.4],[8.3,3.2]] },
    {
      t: 'chimneys',
      at: [[27,-22,9.4,1,1.6],[27,-2,9.4,1,1.6],[37,30,9.4,1,1.6],[14,-37,9.4,1.6,1],[-6,-40,9.4,1.6,1]],
      color: '7d7568'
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

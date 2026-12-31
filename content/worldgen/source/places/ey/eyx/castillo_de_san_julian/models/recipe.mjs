// Castillo de San Julián: Hilltop battery above Cartagena: a squat round stone tower, long pale ashlar walls around a yard with arched casemates, and radio masts.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'castillo_de_san_julian',
  title: 'Castillo de San Julián',
  anchor: [-0.96591667,37.58156389],
  heading: -14,
  description: 'Hilltop battery above Cartagena: a squat round stone tower, long pale ashlar walls around a yard with arched casemates, and radio masts.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-24.77,2.39],[-22.71,3.87],[-20.13,4.28],[-17.49,3.47],[-15.65,1.97],[-14.57,-0.44],[-14.63,-3.13],[-15.77,-5.36],[-17.78,-7.09],[-20.31,-7.72],[-21.85,-7.38],[-24.73,-5.65],[-25.87,-3.99],[-26.16,-1.86],[-25.92,0.14]]
    },
    { ring: [[2.24,-20.88],[16.08,0.87],[20.73,-2.12],[6.89,-23.86]] },
    { ring: [[-19.74,-13.92],[8.49,-33.22],[5.1,-38.21],[-22.96,-18.63]] }
  ],
  parts: [],
  ground: {
    x: -35.9,
    z: -50.1,
    step: 6,
    nx: 13,
    h: [-16.1,-15.3,-14.4,-13.4,-12.4,-11.4,-10.7,-10.2,-9.7,-9.5,-9.4,-9.5,-9.8,-14.2,-13.3,-12.5,-11.5,-10.5,-9.6,-9,-8.4,-7.9,-7.6,-7.4,-7.6,-7.9,-12.5,-11.6,-10.6,-9.6,-8.6,-7.8,-7.2,-6.6,-6.3,-6.1,-5.9,-6,-6.2,-10.8,-9.8,-8.9,-8,-7,-6.2,-5.6,-5,-4.7,-4.5,-4.4,-4.6,-4.8,-9.2,-8.1,-7.2,-6.3,-5.4,-4.8,-4.2,-3.7,-3.4,-3.1,-3.1,-3.2,-3.3,-7.9,-6.8,-5.9,-4.9,-4,-3.4,-2.9,-2.5,-2.2,-1.9,-2,-2.1,-2.2,-6.7,-5.6,-4.6,-3.7,-3,-2.4,-1.8,-1.4,-1.1,-0.8,-0.9,-1,-1.2,-5.8,-4.6,-3.5,-2.6,-1.9,-1.5,-1,-0.6,-0.3,-0.1,-0.1,-0.1,-0.3,-5.2,-4,-2.9,-1.9,-1.2,-0.7,-0.2,0.2,0.5,0.6,0.6,0.6,0.3,-4.6,-3.4,-2.3,-1.3,-0.7,-0.1,0.3,0.7,1.1,1.2,1.2,1.2,0.9,-4.6,-3.3,-2,-0.9,-0.2,0.5,0.8,1.2,1.5,1.5,1.6,1.5,1.3,-4.6,-3.3,-2,-0.9,-0.1,0.6,1.1,1.5,1.8,1.9,1.9,1.8,1.6]
  }
};

const design = {
  tone: { wall: 'b7a78a', trim: 'd2c6ac', base: '9d8f76', roof: '9a9284', glass: '2c2a28', door: '43352a', metal: '8d9092' },
  mat: { wall: 'stone_ashlar', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 10.5,
      floors: 2,
      face: { style: 'slits', bay: 7, w: 0.9, h: 0.28, sillAt: 0.4 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: 'plan:1',
      h: 4.2,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 1.6, h: 0.66, sillAt: 0, trim: 'e6dfcf' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: 'plan:2',
      h: 4.2,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 1.6, h: 0.66, sillAt: 0, trim: 'e6dfcf' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    {
      t: 'rampart',
      path: [[-31,9],[-4,11],[25,5],[27,-30],[6,-45],[-31,-22]],
      closed: true,
      h: 5.4,
      batter: 0.9,
      walk: 1.6,
      slope: 0,
      parapet: { h: 0.8, t: 0.6 },
      color: 'b7a78a',
      top: 'a89c86'
    },
    { t: 'door', mass: 0, edge: 4, w: 1.3, h: 2.6 },
    {
      t: 'rods',
      color: '8d9092',
      lines: [
        [[-23.200000000000003,10.5,-3.5],[-22.75,22,-3.5],0.09],
        [[-22,10.5,-3.5],[-22.450000000000003,22,-3.5],0.09],
        [[-22.6,22,-3.5],[-22.6,25,-3.5],0.05],
        [[-23.155,11.65,-3.5],[-22.045,12.35,-3.5],0.05],
        [[-23.065,13.95,-3.5],[-22.135,14.649999999999999,-3.5],0.05],
        [[-22.975,16.25,-3.5],[-22.225,16.95,-3.5],0.05],
        [[-22.885,18.549999999999997,-3.5],[-22.315,19.249999999999996,-3.5],0.05],
        [[-22.795,20.85,-3.5],[-22.405,21.55,-3.5],0.05],
        [[-18.200000000000003,10.5,-1],[-17.75,19,-1],0.09],
        [[-17,10.5,-1],[-17.450000000000003,19,-1],0.09],
        [[-17.6,19,-1],[-17.6,22,-1],0.05],
        [[-18.155,11.35,-1],[-17.045,12.049999999999999,-1],0.05],
        [[-18.065,13.05,-1],[-17.135,13.75,-1],0.05],
        [[-17.975,14.75,-1],[-17.225,15.45,-1],0.05],
        [[-17.885,16.45,-1],[-17.315,17.15,-1],0.05],
        [[-17.795,18.15,-1],[-17.405,18.849999999999998,-1],0.05],
        [[26.4,0,-22],[26.85,17,-22],0.09],
        [[27.6,0,-22],[27.15,17,-22],0.09],
        [[27,17,-22],[27,20,-22],0.05],
        [[26.445,1.7000000000000002,-22],[27.555,2.4000000000000004,-22],0.05],
        [[26.535,5.1,-22],[27.465,5.8,-22],0.05],
        [[26.625,8.5,-22],[27.375,9.2,-22],0.05],
        [[26.715,11.899999999999999,-22],[27.285,12.599999999999998,-22],0.05],
        [[26.805,15.3,-22],[27.195,16,-22],0.05],
        [[-2.6,0,-33],[-2.15,17,-33],0.09],
        [[-1.4,0,-33],[-1.85,17,-33],0.09],
        [[-2,17,-33],[-2,20,-33],0.05],
        [[-2.5549999999999997,1.7000000000000002,-33],[-1.445,2.4000000000000004,-33],0.05],
        [[-2.465,5.1,-33],[-1.5350000000000001,5.8,-33],0.05],
        [[-2.375,8.5,-33],[-1.625,9.2,-33],0.05],
        [[-2.285,11.899999999999999,-33],[-1.715,12.599999999999998,-33],0.05],
        [[-2.195,15.3,-33],[-1.8050000000000002,16,-33],0.05]
      ]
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

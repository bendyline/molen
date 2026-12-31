// Sooke Harbour House: White clapboard waterfront lodge with several dark gabled roofs, long white balconies toward the harbour and red brick chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sooke_harbour_house',
  title: 'Sooke Harbour House',
  anchor: [-123.72748908,48.35640533],
  heading: -56.31,
  description: 'White clapboard waterfront lodge with several dark gabled roofs, long white balconies toward the harbour and red brick chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-30.67,-9.99],[-29.9,-9.56],[-32.6,-5.37],[-14.55,6.67],[-13.51,5.03],[-2.39,12.4],[-1.34,17.19],[6.3,15.42],[7.08,18.73],[11.42,17.74],[11.7,18.51],[17.69,17.13],[17.59,16.25],[22.97,15.04],[21.21,7.39],[19.56,7.78],[18.25,2.22],[14.34,3.16],[14.72,4.81],[13.68,5.03],[13.29,3.37],[9.71,4.09],[10.1,5.74],[8.89,6.07],[8.28,3.37],[9.28,2],[24.57,-1.53],[25.24,0.9],[30.96,-0.53],[30.3,-2.95],[33.6,-3.72],[30.91,-15.28],[10.82,-10.71],[-0.41,-18.25],[-1.9,-15.83],[-5.8,-18.47],[-12.96,-7.74],[-25.44,-16.1],[-26.5,-14.45],[-27.37,-15.06]]
    }
  ],
  parts: []
};

const design = {
  front: 2,
  tone: { wall: 'e8e6df', trim: 'f4f2ec', roof: '474a4e', base: '8f887a', glass: '33404a', door: '4a3a30' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_asphalt' },
  masses: [
    {
      of: 'plan',
      h: 6.4,
      floors: 2,
      face: { style: 'cottage', bay: 3, w: 1.6, h: 0.62, frame: 'eeebe2' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 28, over: 0.6 }
    },
    {
      of: { rect: [-1,-1,12,20,0] },
      h: 9.6,
      y: 0.02,
      floors: 3,
      face: { style: 'cottage', bay: 3, w: 1.8, h: 0.66, frame: 'eeebe2' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 32, dir: 90, over: 0.8 }
    },
    {
      of: { rect: [15,-5.5,12,11,-10] },
      h: 9,
      y: 0.03,
      floors: 3,
      face: { style: 'cottage', bay: 3, w: 1.6, frame: 'eeebe2' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 36, dir: 90, over: 0.6 }
    }
  ],
  parts: [
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: 'eeeae0',
      at: [[-32.6485,0,-2.9524999999999997,0.22,2.88,0.22,33.533307918456536],[-29.88816666666667,0,-1.123166666666666,0.22,2.88,0.22,33.533307918456536],[-27.127833333333335,0,0.706166666666667,0.22,2.88,0.22,33.533307918456536],[-24.3675,0,2.5355,0.22,2.88,0.22,33.533307918456536],[-21.607166666666664,0,4.364833333333333,0.22,2.88,0.22,33.533307918456536],[-18.84683333333333,0,6.194166666666667,0.22,2.88,0.22,33.533307918456536],[-16.0865,0,8.0235,0.22,2.88,0.22,33.533307918456536],[-23.900000000000002,2.8600000000000003,1.83,20.274368054269903,0.24,2,33.533307918456536],[-32.6485,3.1,-2.9524999999999997,0.22,2.88,0.22,33.533307918456536],[-29.88816666666667,3.1,-1.123166666666666,0.22,2.88,0.22,33.533307918456536],[-27.127833333333335,3.1,0.706166666666667,0.22,2.88,0.22,33.533307918456536],[-24.3675,3.1,2.5355,0.22,2.88,0.22,33.533307918456536],[-21.607166666666664,3.1,4.364833333333333,0.22,2.88,0.22,33.533307918456536],[-18.84683333333333,3.1,6.194166666666667,0.22,2.88,0.22,33.533307918456536],[-16.0865,3.1,8.0235,0.22,2.88,0.22,33.533307918456536],[-23.900000000000002,5.96,1.83,20.274368054269903,0.24,2,33.533307918456536]]
    },
    {
      near: 1,
      t: 'rods',
      color: 'eeeae0',
      lines: [
        [[-32.665,3.6500000000000004,-2.9276],[-16.103,3.6500000000000004,8.048399999999999],0.06],
        [[-32.665,4.1,-2.9276],[-16.103,4.1,8.048399999999999],0.06]
      ]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: 'eeeae0',
      at: [[-6.4879999999999995,0,15.05,0.22,2.88,0.22,0],[-3.7439999999999998,0,15.05,0.22,2.88,0.22,0],[-1,0,15.05,0.22,2.88,0.22,0],[1.7439999999999998,0,15.05,0.22,2.88,0.22,0],[4.4879999999999995,0,15.05,0.22,2.88,0.22,0],[-1,2.8600000000000003,13.9,11.2,0.24,2.6,0],[-6.4879999999999995,3.1,15.05,0.22,2.88,0.22,0],[-3.7439999999999998,3.1,15.05,0.22,2.88,0.22,0],[-1,3.1,15.05,0.22,2.88,0.22,0],[1.7439999999999998,3.1,15.05,0.22,2.88,0.22,0],[4.4879999999999995,3.1,15.05,0.22,2.88,0.22,0],[-1,5.96,13.9,11.2,0.24,2.6,0]]
    },
    {
      near: 1,
      t: 'rods',
      color: 'eeeae0',
      lines: [
        [[-6.4879999999999995,3.6500000000000004,15.08],[4.4879999999999995,3.6500000000000004,15.08],0.06],
        [[-6.4879999999999995,4.1,15.08],[4.4879999999999995,4.1,15.08],0.06]
      ]
    },
    {
      t: 'boxes',
      slot: 'base',
      color: 'a4523e',
      at: [[-18,6,-3,1.3,6,1.3,33],[6,8,-6,1.3,5.2,1.3,0],[20,8,-8,1.1,5.4,1.1,0]]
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

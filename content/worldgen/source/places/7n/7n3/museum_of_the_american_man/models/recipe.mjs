// Museum of the American Man: Museu do Homem Americano: a low earth-pink stucco museum with sloped parapets, and at the entrance a deep fascia with large metal letters carried on slim grey-green square posts.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_of_the_american_man',
  title: 'Museum of the American Man',
  anchor: [-42.70080277,-9.03256458],
  heading: -29.745,
  description: 'Museu do Homem Americano: a low earth-pink stucco museum with sloped parapets, and at the entrance a deep fascia with large metal letters carried on slim grey-green square posts.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-30.4,14.05],[-3.84,13.94],[-3.85,6.81],[1.64,0.78],[7.16,5.97],[2.01,6.08],[1.9,12.81],[9.03,12.81],[9.18,7.8],[12.7,11.16],[23.19,0.52],[13.67,-8.99],[27.53,-8.88],[27.35,13.43],[37.53,13.46],[37.53,-12.68],[4.24,-12.69],[4.46,-9.5],[10.93,-9.54],[10.9,-8.88],[2.96,-1.53],[1.49,-1.35],[0.95,-12.86],[-3.66,-13.13],[-3.48,-14.03],[-30.29,-14.07],[-30.21,-13.02],[-38,-13.05],[-38.07,-6.98],[-30.29,-6.94]]
    }
  ],
  parts: [],
  ground: {
    x: -42.2,
    z: -18.2,
    step: 6,
    nx: 15,
    h: [-2.2,-1.9,-1.5,-1.1,-0.9,-0.8,-0.7,-0.7,-0.9,-1,-1.1,-1.3,-1.4,-1.6,-2,-1.9,-1.8,-1.5,-1.2,-0.9,-0.7,-0.6,-0.6,-0.6,-0.7,-0.9,-1,-1.2,-1.4,-1.9,-1.7,-1.6,-1.4,-1.1,-0.9,-0.6,-0.4,-0.3,-0.3,-0.5,-0.6,-0.8,-0.9,-1.3,-1.8,-1.6,-1.5,-1.2,-1,-0.7,-0.5,-0.2,0,0,-0.2,-0.3,-0.5,-0.8,-1.2,-1.6,-1.4,-1.3,-1.1,-0.8,-0.6,-0.3,0,0.3,0.3,0.1,0,-0.2,-0.7,-1.1,-1.5,-1.1,-1,-0.9,-0.7,-0.4,-0.1,0.2,0.4,0.4,0.4,0.3,-0.1,-0.6,-1,-1.4,-0.9,-0.8,-0.8,-0.5,-0.2,0.1,0.4,0.4,0.4,0.4,0.3,0,-0.4,-0.9,-1.1,-0.7,-0.7,-0.7,-0.4,-0.1,0.2,0.4,0.4,0.4,0.4,0.1,-0.2,-0.5,-0.7,-0.9]
  }
};

const design = {
  front: 0,
  tone: { wall: 'ab8070', trim: 'ab8070', roof: '6f6660', base: '8a675a', glass: '2e3234', door: '3a3230' },
  mat: { wall: 'stucco', roof: 'membrane', trim: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 5.2,
      floors: 1,
      face: { style: 'modern', bay: 5, w: 1.2, h: 0.35 },
      roof: { type: 'flat', parapet: 0.7 }
    },
    { of: { rect: [-19,-3,17,14,0] }, h: 7.4, floors: 1, face: 'blank', roof: { type: 'shed', down: 180, pitch: 14 } },
    {
      of: { rect: [31,1,9,17,0] },
      h: 6.4,
      floors: 1,
      face: { style: 'slits', bay: 3, w: 0.6, h: 0.5 },
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'box', at: [-17,3.6,17.2], size: [17,2.8,0.5], color: 'ab8070', deg: 0 },
    { t: 'box', at: [-17,6.1,15.6], size: [17,0.3,3.6], color: '6f6660', deg: 0 },
    { t: 'box', at: [-24.6,0,17.2], size: [0.45,3.6,0.45], color: '5a7068', deg: 0 },
    { t: 'box', at: [-17,0,17.2], size: [0.45,3.6,0.45], color: '5a7068', deg: 0 },
    { t: 'box', at: [-9.4,0,17.2], size: [0.45,3.6,0.45], color: '5a7068', deg: 0 },
    { t: 'box', at: [-22.33,5.25,17.5], size: [0.5412,0.85,0.08], color: 'c9a060', deg: 0 },
    { t: 'box', at: [-22.33,5.53,17.55], size: [0.19679999999999997,0.28,0.06], color: '6a4e3a', deg: 0 },
    { t: 'box', at: [-21.509999999999998,5.25,17.5], size: [0.5412,0.85,0.08], color: 'c9a060', deg: 0 },
    { t: 'box', at: [-21.509999999999998,5.53,17.55], size: [0.19679999999999997,0.28,0.06], color: '6a4e3a', deg: 0 },
    { t: 'box', at: [-20.69,5.25,17.5], size: [0.5412,0.85,0.08], color: 'c9a060', deg: 0 },
    { t: 'box', at: [-20.69,5.53,17.55], size: [0.19679999999999997,0.28,0.06], color: '6a4e3a', deg: 0 },
    { t: 'box', at: [-19.87,5.25,17.5], size: [0.5412,0.85,0.08], color: 'c9a060', deg: 0 },
    { t: 'box', at: [-19.87,5.53,17.55], size: [0.19679999999999997,0.28,0.06], color: '6a4e3a', deg: 0 },
    { t: 'box', at: [-19.05,5.25,17.5], size: [0.5412,0.85,0.08], color: 'c9a060', deg: 0 },
    { t: 'box', at: [-19.05,5.53,17.55], size: [0.19679999999999997,0.28,0.06], color: '6a4e3a', deg: 0 },
    { t: 'box', at: [-17.41,5.25,17.5], size: [0.5412,0.85,0.08], color: 'c9a060', deg: 0 },
    { t: 'box', at: [-17.41,5.53,17.55], size: [0.19679999999999997,0.28,0.06], color: '6a4e3a', deg: 0 },
    { t: 'box', at: [-16.59,5.25,17.5], size: [0.5412,0.85,0.08], color: 'c9a060', deg: 0 },
    { t: 'box', at: [-16.59,5.53,17.55], size: [0.19679999999999997,0.28,0.06], color: '6a4e3a', deg: 0 },
    { t: 'box', at: [-14.95,5.25,17.5], size: [0.5412,0.85,0.08], color: 'c9a060', deg: 0 },
    { t: 'box', at: [-14.95,5.53,17.55], size: [0.19679999999999997,0.28,0.06], color: '6a4e3a', deg: 0 },
    { t: 'box', at: [-14.13,5.25,17.5], size: [0.5412,0.85,0.08], color: 'c9a060', deg: 0 },
    { t: 'box', at: [-14.13,5.53,17.55], size: [0.19679999999999997,0.28,0.06], color: '6a4e3a', deg: 0 },
    { t: 'box', at: [-13.31,5.25,17.5], size: [0.5412,0.85,0.08], color: 'c9a060', deg: 0 },
    { t: 'box', at: [-13.31,5.53,17.55], size: [0.19679999999999997,0.28,0.06], color: '6a4e3a', deg: 0 },
    { t: 'box', at: [-12.49,5.25,17.5], size: [0.5412,0.85,0.08], color: 'c9a060', deg: 0 },
    { t: 'box', at: [-12.49,5.53,17.55], size: [0.19679999999999997,0.28,0.06], color: '6a4e3a', deg: 0 },
    { t: 'box', at: [-11.67,5.25,17.5], size: [0.5412,0.85,0.08], color: 'c9a060', deg: 0 },
    { t: 'box', at: [-11.67,5.53,17.55], size: [0.19679999999999997,0.28,0.06], color: '6a4e3a', deg: 0 },
    { t: 'box', at: [-20.6,4.1,17.5], size: [0.5940000000000001,0.85,0.08], color: 'c9a060', deg: 0 },
    { t: 'box', at: [-20.6,4.38,17.55], size: [0.216,0.28,0.06], color: '6a4e3a', deg: 0 },
    { t: 'box', at: [-19.7,4.1,17.5], size: [0.5940000000000001,0.85,0.08], color: 'c9a060', deg: 0 },
    { t: 'box', at: [-19.7,4.38,17.55], size: [0.216,0.28,0.06], color: '6a4e3a', deg: 0 },
    { t: 'box', at: [-18.8,4.1,17.5], size: [0.5940000000000001,0.85,0.08], color: 'c9a060', deg: 0 },
    { t: 'box', at: [-18.8,4.38,17.55], size: [0.216,0.28,0.06], color: '6a4e3a', deg: 0 },
    { t: 'box', at: [-17.9,4.1,17.5], size: [0.5940000000000001,0.85,0.08], color: 'c9a060', deg: 0 },
    { t: 'box', at: [-17.9,4.38,17.55], size: [0.216,0.28,0.06], color: '6a4e3a', deg: 0 },
    { t: 'box', at: [-17,4.1,17.5], size: [0.5940000000000001,0.85,0.08], color: 'c9a060', deg: 0 },
    { t: 'box', at: [-17,4.38,17.55], size: [0.216,0.28,0.06], color: '6a4e3a', deg: 0 },
    { t: 'box', at: [-16.1,4.1,17.5], size: [0.5940000000000001,0.85,0.08], color: 'c9a060', deg: 0 },
    { t: 'box', at: [-16.1,4.38,17.55], size: [0.216,0.28,0.06], color: '6a4e3a', deg: 0 },
    { t: 'box', at: [-15.2,4.1,17.5], size: [0.5940000000000001,0.85,0.08], color: 'c9a060', deg: 0 },
    { t: 'box', at: [-15.2,4.38,17.55], size: [0.216,0.28,0.06], color: '6a4e3a', deg: 0 },
    { t: 'box', at: [-14.3,4.1,17.5], size: [0.5940000000000001,0.85,0.08], color: 'c9a060', deg: 0 },
    { t: 'box', at: [-14.3,4.38,17.55], size: [0.216,0.28,0.06], color: '6a4e3a', deg: 0 },
    { t: 'box', at: [-13.4,4.1,17.5], size: [0.5940000000000001,0.85,0.08], color: 'c9a060', deg: 0 },
    { t: 'box', at: [-13.4,4.38,17.55], size: [0.216,0.28,0.06], color: '6a4e3a', deg: 0 },
    { t: 'door', edge: 0, x: 13.4, w: 4, h: 3, color: '2e3234' }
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

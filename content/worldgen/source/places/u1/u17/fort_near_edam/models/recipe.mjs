// Fort near Edam: A long low concrete fort of the Defence Line of Amsterdam inside its moat: a continuous front with arched windows and green steel doors, chimneys and an iron rail on the roof, earth on top and projecting gun casemates at the ends.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_near_edam',
  title: 'Fort near Edam',
  anchor: [5.06739227,52.51787002],
  heading: -1.02303019,
  description: 'A long low concrete fort of the Defence Line of Amsterdam inside its moat: a continuous front with arched windows and green steel doors, chimneys and an iron rail on the roof, earth on top and projecting gun casemates at the ends.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[17.54,-3.43],[23.75,-4.96],[23.77,-5.69],[10.33,-5.93],[10.22,-10.47],[9.69,-11.02],[5.33,-11.1],[5.39,-14.74],[2.68,-15.5],[2.7,-26.96],[5.61,-26.9],[5.64,-28.54],[10,-28.47],[10.07,-32.46],[6.44,-32.52],[5.01,-34.37],[3.39,-34.93],[-3.34,-34.88],[-5.19,-32.73],[-8.83,-32.79],[-8.9,-28.61],[-4.54,-28.73],[-4.57,-27.09],[-1.84,-27.04],[-1.93,-11.6],[-11.02,-11.58],[-11.57,-11.04],[-12.2,-6.14],[-24.56,-6.18],[-24.57,-5.64],[-18.6,-3.89],[-11.15,-3.76],[-11.21,-0.86],[-17.03,-0.96],[-17.04,-0.05],[-11.61,1.13],[-10.69,0.61],[-4.15,0.73],[-4.17,11.81],[-6.53,11.77],[-8.01,13.19],[-8.05,15.56],[-68.55,15.2],[-68.8,18.65],[-70.28,20.08],[-72.44,18.95],[-80.76,16.44],[-81.13,16.97],[-62.94,26.57],[-62.71,33.85],[-61.64,34.95],[-56.01,35.24],[-55.1,34.88],[-50.24,27.53],[61.88,27.35],[64.35,31.93],[68.34,32.01],[70.48,24.41],[81.08,20.78],[80.91,20.24],[73.45,21],[68.5,22.74],[67.68,18],[66.26,16.16],[65,15.77],[8.48,15.85],[8.62,7.68],[7.92,6.57],[3.93,6.14],[3.85,0.69],[10.39,0.62],[11.29,1.36],[17.3,0.38],[17.31,-0.53],[10.41,-0.47],[10.29,-3.56]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'aa9f87', base: '87806d', trim: 'c2b9a2', roof: '6c7149', glass: '282c2c', door: '3f5240', wall2: '7b8272' },
  mat: { wall: 'concrete_plain', base: 'concrete_plain', roof: 'gravel', trim: 'concrete_plain' },
  masses: [
    {
      of: 'plan',
      h: 5.2,
      floors: 1,
      face: { style: 'arched', bay: 4.4, w: 1.2, h: 0.42, sillAt: 0.24, surround: 'arch' },
      base: { h: 0.5, out: 0.1 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.35 }
    },
    {
      of: { rect: [0,19.6,118,8,0] },
      y: 5.2,
      h: 0.4,
      floors: 1,
      face: 'blank',
      color: '6c7149',
      cornice: 'none',
      roof: { type: 'hip', rise: 1.8, over: 0.1 }
    }
  ],
  parts: [
    { t: 'door', at: [-49.4,27.55], deg: 0, w: 1.3, h: 2.7, head: 'segment', color: '3f5240' },
    { t: 'door', at: [-39,27.53], deg: 0, w: 1.3, h: 2.7, head: 'segment', color: '3f5240' },
    { t: 'door', at: [-26,27.51], deg: 0, w: 1.3, h: 2.7, head: 'segment', color: '3f5240' },
    { t: 'door', at: [-13,27.49], deg: 0, w: 1.3, h: 2.7, head: 'segment', color: '3f5240' },
    { t: 'door', at: [13,27.45], deg: 0, w: 1.3, h: 2.7, head: 'segment', color: '3f5240' },
    { t: 'door', at: [26,27.43], deg: 0, w: 1.3, h: 2.7, head: 'segment', color: '3f5240' },
    { t: 'door', at: [39,27.41], deg: 0, w: 1.3, h: 2.7, head: 'segment', color: '3f5240' },
    { t: 'door', at: [52,27.39], deg: 0, w: 1.3, h: 2.7, head: 'segment', color: '3f5240' },
    {
      t: 'chimneys',
      at: [[-55,25.3,7,0.8,0.8,0],[-45,25.3,7,0.8,0.8,0],[-35,25.3,7,0.8,0.8,0],[-25,25.3,7,0.8,0.8,0],[-15,25.3,7,0.8,0.8,0],[-5,25.3,7,0.8,0.8,0],[5,25.3,7,0.8,0.8,0],[15,25.3,7,0.8,0.8,0],[25,25.3,7,0.8,0.8,0],[35,25.3,7,0.8,0.8,0],[45,25.3,7,0.8,0.8,0],[55,25.3,7,0.8,0.8,0]],
      pots: 1
    },
    {
      t: 'rods',
      near: 2,
      color: '4a4c48',
      lines: [
        [[-60,6.6,26.6],[60,6.6,26.6],0.05],
        [[-60,5.5,26.6],[-60,6.6,26.6],0.04],
        [[-57,5.5,26.6],[-57,6.6,26.6],0.04],
        [[-54,5.5,26.6],[-54,6.6,26.6],0.04],
        [[-51,5.5,26.6],[-51,6.6,26.6],0.04],
        [[-48,5.5,26.6],[-48,6.6,26.6],0.04],
        [[-45,5.5,26.6],[-45,6.6,26.6],0.04],
        [[-42,5.5,26.6],[-42,6.6,26.6],0.04],
        [[-39,5.5,26.6],[-39,6.6,26.6],0.04],
        [[-36,5.5,26.6],[-36,6.6,26.6],0.04],
        [[-33,5.5,26.6],[-33,6.6,26.6],0.04],
        [[-30,5.5,26.6],[-30,6.6,26.6],0.04],
        [[-27,5.5,26.6],[-27,6.6,26.6],0.04],
        [[-24,5.5,26.6],[-24,6.6,26.6],0.04],
        [[-21,5.5,26.6],[-21,6.6,26.6],0.04],
        [[-18,5.5,26.6],[-18,6.6,26.6],0.04],
        [[-15,5.5,26.6],[-15,6.6,26.6],0.04],
        [[-12,5.5,26.6],[-12,6.6,26.6],0.04],
        [[-9,5.5,26.6],[-9,6.6,26.6],0.04],
        [[-6,5.5,26.6],[-6,6.6,26.6],0.04],
        [[-3,5.5,26.6],[-3,6.6,26.6],0.04],
        [[0,5.5,26.6],[0,6.6,26.6],0.04],
        [[3,5.5,26.6],[3,6.6,26.6],0.04],
        [[6,5.5,26.6],[6,6.6,26.6],0.04],
        [[9,5.5,26.6],[9,6.6,26.6],0.04],
        [[12,5.5,26.6],[12,6.6,26.6],0.04],
        [[15,5.5,26.6],[15,6.6,26.6],0.04],
        [[18,5.5,26.6],[18,6.6,26.6],0.04],
        [[21,5.5,26.6],[21,6.6,26.6],0.04],
        [[24,5.5,26.6],[24,6.6,26.6],0.04],
        [[27,5.5,26.6],[27,6.6,26.6],0.04],
        [[30,5.5,26.6],[30,6.6,26.6],0.04],
        [[33,5.5,26.6],[33,6.6,26.6],0.04],
        [[36,5.5,26.6],[36,6.6,26.6],0.04],
        [[39,5.5,26.6],[39,6.6,26.6],0.04],
        [[42,5.5,26.6],[42,6.6,26.6],0.04],
        [[45,5.5,26.6],[45,6.6,26.6],0.04],
        [[48,5.5,26.6],[48,6.6,26.6],0.04],
        [[51,5.5,26.6],[51,6.6,26.6],0.04],
        [[54,5.5,26.6],[54,6.6,26.6],0.04],
        [[57,5.5,26.6],[57,6.6,26.6],0.04],
        [[60,5.5,26.6],[60,6.6,26.6],0.04]
      ]
    },
    { t: 'sign', at: [0,27.48], deg: 0, y: 3.9, h: 0.55, text: 'FORT BIJ EDAM', color: '5a5346' }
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

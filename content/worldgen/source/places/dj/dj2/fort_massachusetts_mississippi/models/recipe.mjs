// Fort Massachusetts (Mississippi): Fort Massachusetts on Ship Island: a D shaped fort of red brick with a curved seaward wall pierced by small square embrasures, a grassed top with gun positions and a parade ringed by brick arches.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_massachusetts_mississippi',
  title: 'Fort Massachusetts (Mississippi)',
  anchor: [-88.97212381,30.21233486],
  heading: 87.70938996,
  description: 'Fort Massachusetts on Ship Island: a D shaped fort of red brick with a curved seaward wall pierced by small square embrasures, a grassed top with gun positions and a parade ringed by brick arches.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '9b604b', base: '7d5a4a', roof: '77823f', trim: 'a89a86', glass: '1b1714' },
  mat: { wall: 'brick', roof: 'gravel' },
  masses: [
    {
      of: {
        ring: [[14.5,-24.7],[12.3,-20.9],[-12.5,-20.4],[-15.5,-23.6],[-25.8,-24],[-28.8,-19.2],[-30.9,-13.1],[-31.6,-6.9],[-31.7,-3.9],[-31.1,0.1],[-29.8,5.3],[-28.6,8.2],[-25.2,13.4],[-21,18],[-16,21.8],[-10.4,24.4],[-4.3,25.9],[1.9,26.2],[8.2,25.1],[14.2,23],[19.5,19.6],[24,15.4],[27.6,10.4],[30.4,4.8],[31.7,-1.3],[31.9,-7.5],[31.1,-13.7],[28.8,-19.8],[25.2,-25.6]],
        holes: [
          [[18,-11],[-18,-11],[-20.5,-6],[-20,1],[-17,7],[-12,12],[-6,14.8],[1,15.6],[8,14.5],[13.5,11.5],[18,6.5],[20.5,0],[20.5,-6]]
        ]
      },
      h: 6.8,
      face: { style: 'slits', bay: 5.2, w: 0.9, h: 0.13, sillAt: 0.2 },
      courtFace: {
        style: 'arched',
        bay: 5.2,
        w: 3.4,
        h: 4.6,
        sillAt: 0.02,
        head: 'round',
        frame: '6e4535',
        trim: 'aa7862',
        lights: [1,1]
      },
      base: { h: 0.6, out: 0.15 },
      cornice: 'band',
      corniceColor: '8a6656',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[-22,-18],[-25,-10],[-26,-3],[-24.5,5],[-20.5,12],[-14,17.5],[-6,20.6],[2,21],[10,19.5],[17,15.5],[22.5,9.5],[25.5,2],[26,-7],[24,-15],[21,-20]],
      h: 1.7,
      thick: 6,
      y: 6.8,
      color: '77823f'
    },
    {
      t: 'boxes',
      color: '9c968a',
      at: [[-16,8.5,20,3.4,0.25,3.4,40],[2,8.5,21.5,3.4,0.25,3.4,0],[19,8.5,13.5,3.4,0.25,3.4,-40],[26,8.5,-6,3.4,0.25,3.4,-90]]
    },
    { t: 'turned', at: [15.5,-8.5], color: 'a06a54', layers: [[0,2.6],[8,2.5],[8.1,2.8],[8.5,2.8]] },
    { t: 'door', at: [0,-20.6], deg: 180, w: 2.6, h: 3.4, color: '2c2018' }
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

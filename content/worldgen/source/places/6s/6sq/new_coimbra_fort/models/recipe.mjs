// New Coimbra Fort: Forte de Coimbra on the slope above the Paraguay River: white walls with many corners and small battlements climb the hill, a walled lower terrace faces the river, and on it stand a long white two-storey building with blue doors and orange tiled roofs and a gun terrace behind it. The walls are traced from a vertical photograph, because nothing of the fort is mapped.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'new_coimbra_fort',
  title: 'New Coimbra Fort',
  anchor: [-57.7922469,-19.9201962],
  heading: 22,
  description: 'Forte de Coimbra on the slope above the Paraguay River: white walls with many corners and small battlements climb the hill, a walled lower terrace faces the river, and on it stand a long white two-storey building with blue doors and orange tiled roofs and a gun terrace behind it. The walls are traced from a vertical photograph, because nothing of the fort is mapped.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -56.2,
    z: -87.2,
    step: 6,
    nx: 18,
    h: [36.3,34.9,33.3,31.8,30.5,29.1,27.6,26.1,24.6,23.1,21.5,19.5,16.8,14.1,11.5,8.9,6.6,4.6,33.7,32.3,30.8,29.5,28.4,27.2,25.7,24.1,22.7,21.1,19.4,17.6,15,12.5,10,7.9,6,4.2,31,29.6,28.2,27,26,24.8,23.3,21.9,20.7,19.1,17.3,15.5,13.4,11.2,9.2,7.3,5.5,3.7,28.3,26.9,25.5,24.3,23.2,22.1,20.8,19.6,18.5,17.3,15.5,13.8,12.2,10.2,8.3,6.6,4.9,3.2,25.5,24.1,22.8,21.5,20.4,19.3,18.1,17.1,16.3,15.4,13.8,12.2,10.6,8.9,7.3,5.7,4.2,2.6,22.6,21.2,19.9,18.7,17.6,16.8,16,15.2,14.3,13.3,12,10.4,9,7.7,6.2,4.8,3.5,1.9,19.5,18.3,17.2,16.3,15.5,14.7,14.1,13.4,12.4,11.3,10.2,8.9,7.7,6.4,5.1,3.7,2.5,1.2,16.7,15.9,15,14.1,13.3,12.6,12.1,11.6,10.7,9.7,8.8,7.6,6.4,5.1,3.9,2.6,1.4,0.1,14.3,13.7,12.8,11.9,11.1,10.5,10.2,9.9,9.3,8.3,7.3,6.3,5.1,3.9,2.7,1.5,0.2,-1.1,11.8,11.3,10.6,9.9,9.3,8.8,8.5,8.2,7.8,6.9,5.9,5.1,4,2.9,1.8,0.5,-0.8,-2.3,9.1,9,8.8,8.1,7.6,7.1,6.8,6.5,6.2,5.6,4.8,4,3,1.9,0.8,-0.4,-1.9,-3.4,7,6.9,6.8,6.3,5.8,5.4,5.3,5.2,4.9,4.5,3.7,2.9,2,0.9,-0.3,-1.5,-3,-4.6,4.9,4.8,4.7,4.5,4.3,4.3,4.2,4,3.7,3.4,2.6,1.8,0.8,-0.4,-1.6,-2.9,-4.2,-5.8,2.8,2.9,3,3.1,3.1,3.1,3.2,3,2.6,2.1,1.4,0.5,-0.5,-1.7,-2.9,-4.2,-5.4,-7,1.3,1.3,1.5,1.6,1.7,1.8,2,1.9,1.4,0.9,0.3,-0.7,-1.8,-3,-4.2,-5.6,-7,-8.4,-0.2,-0.2,0,0.1,0.3,0.4,0.5,0.6,0.1,-0.4,-0.9,-1.8,-3.2,-4.5,-5.8,-7.2,-8.6,-9.9,-1.8,-1.7,-1.6,-1.4,-1.3,-1.2,-1.1,-1,-1.2,-1.7,-2.6,-3.6,-4.9,-6.2,-7.4,-8.8,-10.2,-11.5,-3.3,-3.2,-3.1,-2.9,-2.8,-2.7,-2.6,-2.6,-2.8,-3.7,-4.6,-5.5,-6.8,-8,-9.1,-10.3,-11.6,-12.8,-4.8,-4.7,-4.5,-4.4,-4.3,-4.2,-4.2,-4.4,-4.7,-5.5,-6.5,-7.6,-8.7,-9.6,-10.6,-11.6,-12.9,-14.1,-6.3,-6.1,-6,-5.9,-5.8,-5.7,-5.7,-6.1,-6.6,-7.3,-8.2,-9,-9.8,-10.8,-11.8,-13,-14.2,-15.4,-7.8,-7.8,-7.6,-7.4,-7.3,-7.1,-7.1,-7.6,-8.1,-8.6,-9.3,-10.2,-11,-11.9,-13.1,-14.2,-15.1,-15.9,-9.7,-9.5,-9.2,-8.9,-8.7,-8.7,-8.7,-9.1,-9.5,-9.9,-10.5,-11.3,-12.1,-12.9,-13.8,-14.6,-15.5,-16.2,-11.4,-11.3,-10.9,-10.6,-10.5,-10.5,-10.5,-10.6,-11,-11.3,-11.6,-12.1,-12.7,-13.3,-14.1,-15,-15.8,-16.5,-13,-13,-12.7,-12.4,-12.3,-12.3,-12.3,-12.3,-12.5,-12.4,-12.3,-12.6,-13.2,-13.8,-14.5,-15.3,-16.1,-16.5,-14.3,-14.6,-14.4,-14.2,-14.1,-14.1,-13.9,-13.6,-13.5,-13.3,-13.1,-13.1,-13.7,-14.3,-14.7,-15.2,-15.7,-16.1]
  }
};

const design = {
  tone: { wall: 'e9e6dc', trim: 'f0ede4', roof: 'c27a50', roof2: 'a89d8b', base: 'd9d4c6', glass: '4a7ba6', door: '3f78ad' },
  mat: { wall: 'plaster_lime', trim: 'plaster_lime', roof: 'tile_ceramic', roof2: 'gravel', base: 'plaster_lime' },
  masses: [
    {
      of: {
        ring: [[26.63,-10.35],[30.97,-8.51],[33.69,10.94],[33.32,31.63],[23.6,32.99],[25.75,40.85],[9.91,38.52],[6.76,48.52],[-7.16,35.66],[-23.86,41.38],[-22.76,25.02],[-21.56,15.28],[-15.75,7.29],[20.98,-9.09]]
      },
      h: 5.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 1.1, slot: 'roof2', color: 'a89d8b', coping: 'f0ede4' }
    },
    {
      of: { ring: [[15.37,-19.15],[20.98,-9.09],[-12.73,11.72],[-16.48,-0.12]] },
      h: 11,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 1, slot: 'roof2', color: 'a89d8b', crenel: { w: 3, gap: 1.3, h: 0.7 } }
    },
    {
      of: { ring: [[25.56,11.14],[-5.07,28.14],[-8.18,21.69],[16.8,8.52],[12.43,-1.02],[17.37,-4.04]] },
      y: 5.5,
      h: 7,
      floors: [3.6,3.4],
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.15,
        h: 0.6,
        lights: [2,2],
        surround: 'none',
        glass: '4a7ba6',
        frame: '3f78ad',
        rows: { "0": { h: 0.72, sillAt: 0.06 } }
      },
      base: false,
      cornice: 'simple',
      roof: { type: 'hip', pitch: 18, over: 0.4 }
    },
    {
      of: { ring: [[4.12,5.11],[7.79,11.65],[-9.34,20.11],[-12.83,12.99]] },
      y: 5.5,
      h: 6,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.15,
        h: 0.6,
        lights: [2,2],
        surround: 'none',
        glass: '4a7ba6',
        frame: '3f78ad',
        rows: { "0": { h: 0.72, sillAt: 0.06 } }
      },
      base: false,
      cornice: 'simple',
      roof: { type: 'hip', pitch: 18, over: 0.4 }
    },
    {
      of: { ring: [[-10.15,21.15],[-7.62,25.88],[-19.27,31.62],[-21.8,26.89]] },
      y: 5.5,
      h: 3.4,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.15,
        h: 0.6,
        lights: [2,2],
        surround: 'none',
        glass: '4a7ba6',
        frame: '3f78ad',
        rows: { "0": { h: 0.72, sillAt: 0.06 } }
      },
      base: false,
      cornice: 'simple',
      roof: { type: 'hip', pitch: 18, over: 0.3 }
    },
    {
      of: { ring: [[-15.87,13.6],[-10.76,19.65],[-18.28,23.41],[-23.94,21.59],[-20.67,17.49]] },
      y: 5.5,
      h: 3.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'hip', pitch: 16, over: 0.3 }
    },
    {
      of: { ring: [[-4.89,-64.99],[-0.3,-56.17],[-4.89,-53.29],[-9.73,-61.19]] },
      h: 3.2,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.15,
        h: 0.6,
        lights: [2,2],
        surround: 'none',
        glass: '4a7ba6',
        frame: '3f78ad',
        rows: {  }
      },
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.3, color: 'c98d70' }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[30.42,-9.62],[35.8,-18.16],[12.44,-22.59],[9.09,-44.86],[14.02,-53.02],[4.28,-56.78],[-10.76,-82.55],[-15.11,-62.82],[-7.39,-50.84],[-19.51,-31.25],[-32.52,-34.73],[-51.5,-24.49],[-39.87,-12.24],[-24.3,-11.34],[-16.81,7.2]],
      h: 5.2,
      thick: 1.3,
      crenel: { w: 1.3, gap: 0.9, h: 0.9, t: 0.6 }
    },
    { t: 'wall', near: 1, path: [[-9.66,-21.37],[-3.78,-9.36]], h: 2.6, thick: 1.2 },
    { t: 'flag', at: [14.06,34.79], y: 5.6, h: 11, color: '3f8f4f' },
    { t: 'door', near: 1, mass: 2, edge: 0, w: 2, h: 3, color: '3f78ad' }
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

// Castle of Lorca: Castle of Lorca: the Alfonsina tower, a massive square keep of ocher stone 30 m high with a few small windows, and the long broken curtain walls of rammed earth and masonry that run along the ridge to the Espolón tower.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'castle_of_lorca',
  title: 'Castle of Lorca',
  anchor: [-1.7059355,37.6773922],
  heading: 70,
  description: 'Castle of Lorca: the Alfonsina tower, a massive square keep of ocher stone 30 m high with a few small windows, and the long broken curtain walls of rammed earth and masonry that run along the ridge to the Espolón tower.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[10,12.48],[10.13,-11.36],[-10.87,-11.71],[-11.07,12.36]]}],
  parts: [],
  ground: {
    x: -88.5,
    z: -112,
    step: 17,
    nx: 9,
    h: [-29.5,-23.1,-18.3,-14.7,-11.7,-9.7,-9,-10.1,-13.1,-27.3,-21,-16,-12.5,-9.3,-7,-6.9,-8.5,-11.6,-26.1,-19.8,-14.5,-10.5,-7.4,-5.6,-5.6,-7.1,-10.2,-25.4,-18.8,-13.1,-8.8,-5.9,-4.3,-4.1,-5.3,-8.1,-24.3,-17.7,-12.2,-7.8,-4.6,-2.8,-2.5,-3.6,-6.2,-23.7,-17.1,-11.8,-7.3,-3.9,-1.8,-1.2,-2.3,-4.8,-23.1,-16.5,-11.1,-6.6,-3.1,-0.8,-0.1,-1.2,-3.9,-22.2,-15.7,-10.4,-6,-2.4,0,0.9,-0.2,-2.7,-21.8,-15.2,-9.9,-5.6,-1.9,0.5,1.5,0.9,-1.4,-20.9,-14.2,-8.9,-4.6,-1.2,0.7,1.7,1.2,-0.9,-19.4,-12.8,-7.7,-3.7,-1.1,0.4,1.1,0.9,-1,-17.6,-11.2,-6.4,-2.9,-0.7,0.5,1,0.7,-1.2,-16,-9.6,-4.8,-1.7,-0.2,0.8,1,0.1,-2.1,-14.7,-8.4,-3.5,-0.7,0.4,1,0.8,-0.5,-3.2,-12.8,-6.5,-1.8,0.5,1.1,1.3,0.8,-1.1,-4.5,-10.7,-4.7,-0.5,1.5,2,1.5,0.1,-2.5,-6.1,-9,-3.3,0.6,2.6,2.8,1.6,-0.5,-3.8,-7.9,-7.2,-1.6,2.1,3.8,3.3,1.4,-1.5,-5.4,-9.9,-5.3,-0.4,2.4,3.5,2.7,0.4,-2.9,-7.1,-12.1,-4,0.4,2.8,3.1,1.9,-0.7,-4.6,-9.1,-14.7,-3.1,0.8,2.7,2.6,0.6,-2.7,-7.1,-12,-17.5,-3.4,-0.2,1.1,0.7,-1.8,-5.7,-10.3,-15.3,-20.4,-5.1,-2.6,-1.9,-2.5,-5.2,-9.3,-14,-19,-23.8,-8.3,-6.5,-6.3,-7.6,-10.1,-13.8,-18.3,-22.9,-27.5]
  }
};

const design = {
  front: 1,
  tone: { wall: 'c2a273', wall2: 'b48a62', trim: 'd2b88c', base: 'ad9068', roof: '9c8b70', glass: '2e2a26', door: '4c3626' },
  mat: { wall: 'stone_sandstone', wall2: 'earth_adobe', trim: 'stone_sandstone', base: 'stone_ashlar', roof: 'gravel' },
  masses: [
    {
      of: 'plan',
      h: 28.6,
      floors: [8,7.4,7.6,5.6],
      face: {
        bay: 6.4,
        w: 0.32,
        h: 0.24,
        lights: [1,1],
        surround: 'none',
        sill: false,
        sillAt: 0.42,
        rows: {
          "0": null,
          "2": { n: 1, w: 1.5, h: 0.42, head: 'pointed', lights: [1,1], surround: 'arch', sillAt: 0.42 },
          "3": null
        }
      },
      base: { h: 1.6, out: 0.35 },
      quoins: 'cdb184',
      roof: { type: 'flat', parapet: 1.4, coping: 'd2b88c', thick: 1.2 }
    },
    {
      of: { rect: [-66,260,13.8,14.6,30] },
      h: 18.6,
      floors: [7,6,5.6],
      face: { bay: 6, w: 0.32, h: 0.24, lights: [1,1], surround: 'none', sill: false },
      base: { h: 1, out: 0.25 },
      roof: { type: 'flat', parapet: 1.4, coping: 'd2b88c', thick: 0.9 }
    }
  ],
  parts: [
    { t: 'door', edge: 1, y: 1.6, w: 1.5, h: 2.8, head: 'pointed', steps: 8 },
    {
      t: 'tower',
      at: [1.5,3],
      y: 28.6,
      w: 5.4,
      d: 4.2,
      h: 2.6,
      stages: 1,
      belfry: false,
      face: 'blank',
      top: 'flat',
      parapet: 0.4,
      cornice: 'none',
      deg: 0
    },
    { t: 'rods', color: '6a6a66', lines: [[[-5,30,-5],[-5,38,-5],0.09]] },
    { t: 'sheet', color: 'b8322a', slot: 'trim', faces: [[[-5,37.8,-5],[-5,36.2,-5],[-2.6,36,-4.6],[-2.6,37.6,-4.6]]] },
    {
      t: 'wall',
      slot: 'wall2',
      path: [[-58,251],[-47,206],[-3,184],[13,104],[27,62],[29,-30],[18,-72]],
      h: 5.6,
      thick: 1.6,
      ragged: 0.3,
      step: 3
    },
    {
      t: 'wall',
      slot: 'wall2',
      path: [[-74,252],[-81,180],[-79,92],[-71,4],[-77,-50],[-74,-108]],
      h: 5.6,
      thick: 1.6,
      ragged: 0.3,
      step: 3
    },
    { t: 'wall', slot: 'wall', path: [[-11.4,9],[-30,12],[-42,22]], h: 5, thick: 1.4, ragged: 0.35, step: 2.4 },
    {
      t: 'tower',
      at: [-81,180],
      w: 6,
      d: 6,
      h: 7.4,
      stages: 1,
      belfry: false,
      face: 'blank',
      slot: 'wall2',
      top: 'flat',
      parapet: 0.6,
      cornice: 'none',
      deg: 8
    },
    {
      t: 'tower',
      at: [-79,92],
      w: 6,
      d: 6,
      h: 8.4,
      stages: 1,
      belfry: false,
      face: 'blank',
      slot: 'wall2',
      top: 'flat',
      parapet: 0.6,
      cornice: 'none',
      deg: 2
    },
    {
      t: 'tower',
      at: [-71,4],
      w: 6,
      d: 6,
      h: 9.4,
      stages: 1,
      belfry: false,
      face: 'blank',
      slot: 'wall2',
      top: 'flat',
      parapet: 0.6,
      cornice: 'none',
      deg: -6
    },
    {
      t: 'tower',
      at: [-77,-50],
      w: 6,
      d: 6,
      h: 7.4,
      stages: 1,
      belfry: false,
      face: 'blank',
      slot: 'wall2',
      top: 'flat',
      parapet: 0.6,
      cornice: 'none',
      deg: 2
    },
    {
      t: 'tower',
      at: [-47,206],
      w: 6,
      d: 6,
      h: 8.4,
      stages: 1,
      belfry: false,
      face: 'blank',
      slot: 'wall2',
      top: 'flat',
      parapet: 0.6,
      cornice: 'none',
      deg: 28
    },
    {
      t: 'tower',
      at: [13,104],
      w: 6,
      d: 6,
      h: 9.4,
      stages: 1,
      belfry: false,
      face: 'blank',
      slot: 'wall2',
      top: 'flat',
      parapet: 0.6,
      cornice: 'none',
      deg: -12
    },
    {
      t: 'tower',
      at: [28,10],
      w: 6,
      d: 6,
      h: 7.4,
      stages: 1,
      belfry: false,
      face: 'blank',
      slot: 'wall2',
      top: 'flat',
      parapet: 0.6,
      cornice: 'none',
      deg: 2
    },
    {
      t: 'tower',
      at: [-43,23],
      n: 'round',
      w: 4.6,
      h: 6.4,
      stages: 1,
      belfry: false,
      slits: false,
      top: 'flat',
      parapet: 0.4,
      cornice: 'none'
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

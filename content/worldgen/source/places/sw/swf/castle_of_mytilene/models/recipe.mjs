// Castle of Mytilene: Castle of Mytilene: long battlemented walls of reddish brown volcanic stone with round and square towers round a hill above the town. The keep of the Gattilusio family stands on the highest ground at the south-east, Ottoman buildings lie inside the walls, and the lower castle runs down to the old harbor on the north.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'castle_of_mytilene',
  title: 'Castle of Mytilene',
  anchor: [26.5624786,39.1118472],
  heading: 118,
  description: 'Castle of Mytilene: long battlemented walls of reddish brown volcanic stone with round and square towers round a hill above the town. The keep of the Gattilusio family stands on the highest ground at the south-east, Ottoman buildings lie inside the walls, and the lower castle runs down to the old harbor on the north.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[15.85,-20.29],[-16.27,-20],[-15.76,20.92],[16.15,20.75]],
      holes: [[[-9.22,12.99],[6.31,12.6],[5.96,-13.71],[-9.69,-13.54]]]
    }
  ],
  parts: [],
  ground: {
    x: -113.1,
    z: -188.6,
    step: 21,
    nx: 17,
    h: [-21.7,-18.3,-13.1,-7.9,-2.8,1.4,4.5,7,8.2,8.3,7.5,6.1,3.5,0.6,-2.8,-5.8,-8.2,-22,-17.4,-11.9,-6.3,-0.5,4,7.3,9.7,11,11.3,10.7,9,6.7,3.8,0.7,-2.2,-4.9,-21.7,-17,-11.6,-5.1,0.7,5.1,8.8,11.3,12.3,12.5,12.1,10.3,8.1,5.3,2.5,0.1,-2.6,-20.9,-16.7,-11.1,-4.6,1,5.5,9.2,12,12.9,12.8,12.4,10.8,8.7,6.1,3.2,0.8,-1.4,-21.2,-16.5,-10.7,-4.6,1,5.4,9.1,12,13,12.8,12.1,10.6,8.6,6,2.9,0.7,-1.1,-21.5,-16.6,-10.9,-5.2,0,4.7,8.7,11.2,12.4,12.4,11.6,9.8,7.6,4.9,1.9,0,-1.7,-21.3,-17.2,-11.4,-6.2,-1.4,3.6,7.5,9.9,11.1,11.3,10.5,8.6,6.1,3.3,1,-0.8,-2.4,-21.2,-17.4,-12.2,-7.3,-2.3,2.1,5.8,8.2,9.3,9.5,8.8,7,4.5,1.9,-0.2,-1.7,-3.2,-21.9,-17.3,-13.5,-8.6,-4,0.2,3.9,5.9,6.8,7,6.5,5,2.9,0.6,-1.2,-2.7,-3.8,-24.3,-17.7,-14.2,-9.9,-5.6,-1.3,1.8,3.7,4.4,4.1,3.7,2.7,1.2,-0.7,-2.3,-3.6,-4.3,-29.7,-19.8,-14.8,-11.7,-7.2,-3.4,-0.4,1.7,2,1.6,1.1,0.2,-1.3,-2.6,-3.6,-4.5,-4.7,-34.8,-23.3,-15.8,-13,-9.3,-5.5,-2.2,-0.4,-0.2,-0.6,-1.4,-2.3,-3.5,-4.6,-5.2,-5.4,-5,-39,-29.5,-18.6,-13.8,-11.4,-7.4,-4.3,-2.4,-2.2,-2.7,-3.6,-4.8,-5.7,-6.5,-6.8,-6.8,-6.2,-40.3,-35.8,-23,-15.7,-12.6,-9.4,-6.7,-4.7,-4.2,-4.7,-5.8,-7.2,-7.8,-8.6,-9.3,-8.9,-8,-39.6,-34.4,-23,-17.9,-14.7,-11.5,-9,-7,-6.2,-6.3,-7.4,-8.8,-9.7,-10.5,-11.2,-10.8,-10.1,-38.5,-30.6,-22,-19.1,-16.9,-13.7,-11.4,-9.5,-8.7,-9,-9.7,-10.9,-11.7,-12.4,-12.8,-12.6,-12,-40,-35.3,-26.3,-22.3,-19.2,-16.2,-13.8,-11.7,-11.1,-11.5,-12.1,-12.9,-13.7,-14.3,-14.3,-14.1,-13.9,-38.4,-32.8,-26.3,-24.6,-21.6,-18.7,-16.3,-14.4,-13.6,-13.5,-14.1,-14.9,-15.6,-15.9,-15.8,-15.6,-15.5,-38.4,-32.8,-28.2,-26.4,-24.4,-21.7,-19.3,-17.3,-16.1,-15.9,-16.1,-16.8,-17.6,-17.8,-17.6,-17.3,-17.4,-39,-36.4,-31.3,-28.1,-26.6,-24.5,-22.4,-20.5,-19.2,-18.5,-18.4,-18.9,-19.6,-19.8,-19.8,-19.4,-19.4,-39,-38.5,-34.4,-30.4,-28.6,-27.4,-25.4,-23.8,-22.8,-22,-21.7,-21.5,-21.7,-21.6,-21.4,-21.2,-21.1,-38.5,-38.9,-36.9,-32.8,-30.2,-29.3,-27.9,-26.6,-25.9,-25.3,-24.9,-24.5,-24.1,-23.8,-23.5,-23.4,-23.2,-38.3,-38.8,-38.5,-35.5,-32.2,-30.9,-30.3,-28.8,-28.3,-27.9,-27.1,-27.3,-26.5,-26.3,-26.1,-25.9,-25.4,-38.2,-38.4,-38.9,-37.3,-33.8,-32.4,-31.4,-30,-31.6,-30.1,-29.1,-29.6,-28.5,-28.6,-28.3,-27.8,-27.3,-38.3,-38.3,-38.7,-38.5,-37.1,-36.7,-34.9,-35.4,-38.3,-36.6,-36,-33.4,-30.1,-30.2,-30.3,-29.5,-28.8]
  }
};

const design = {
  front: 0,
  tone: {
    wall: 'a8937f',
    wall2: 'b9a690',
    trim: 'c2b09a',
    base: '94806e',
    roof: '9c8c7a',
    roof2: 'a8684f',
    glass: '2e2a27',
    door: '4a3728'
  },
  mat: {
    wall: 'stone_drywall',
    wall2: 'stone_sandstone',
    trim: 'stone_sandstone',
    base: 'stone_drywall',
    roof: 'gravel',
    roof2: 'tile_ceramic'
  },
  masses: [
    {
      of: 'plan',
      h: 5,
      floors: 1,
      slot: 'wall2',
      face: { style: 'islamic', bay: 4.4, w: 1, h: 0.4, sillAt: 0.3, lights: [1,2], surround: 'arch' },
      courtFace: { bay: 3.6, w: 2.3, h: 0.7, sillAt: 0.02, head: 'round', lights: [1,1], surround: 'none', glass: '3a322c' },
      cornice: 'simple',
      roof: { type: 'hip', slot: 'roof2', pitch: 22, over: 0.4, top: 1.8 }
    },
    {
      of: { ring: [[67,11.8],[70.2,-2],[59.6,-4.2],[56.6,9.5]] },
      h: 5.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'islamic', bay: 4.4, w: 1, h: 0.4, sillAt: 0.3, lights: [1,2], surround: 'arch' },
      cornice: 'simple',
      roof: { type: 'hip', slot: 'roof2', pitch: 22, over: 0.4 }
    },
    {
      of: {
        ring: [[46.1,71.6],[57.4,73.6],[56.1,80.1],[51.2,79.3],[50.5,82.8],[44.4,81.8],[43.6,86.2],[60.7,89.2],[64.5,68.2],[47.1,65.2]]
      },
      h: 4.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'islamic', bay: 4.4, w: 1, h: 0.4, sillAt: 0.3, lights: [1,2], surround: 'arch' },
      cornice: 'simple',
      roof: { type: 'hip', slot: 'roof2', pitch: 22, over: 0.4 }
    },
    {
      of: { ring: [[35.7,133.4],[36.8,120.2],[22.2,118.5],[20.8,131.6]] },
      h: 5,
      floors: 1,
      slot: 'wall2',
      face: { style: 'islamic', bay: 4.4, w: 1, h: 0.4, sillAt: 0.3, lights: [1,2], surround: 'arch' },
      cornice: 'simple',
      roof: { type: 'hip', slot: 'roof2', pitch: 22, over: 0.4 }
    },
    {
      of: { ring: [[17.1,246.1],[9.5,239.7],[5.2,241.6],[1.2,250.7],[13.9,255.4]] },
      h: 4.6,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [66,-128,34,9,-8] },
      h: 10,
      floors: 2,
      face: { style: 'islamic', bay: 5, w: 1, h: 0.4, sillAt: 0.3, lights: [1,2], surround: 'arch' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1, crenel: { w: 1.4, gap: 0.8, h: 1.2, t: 0.5 } }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[183,-40],[173,20],[150,62],[112,90],[62,106],[2,104],[-37,88],[-46,40],[-43,-20],[-40,-72],[-28,-112],[4,-148],[28,-172]],
      h: 10,
      thick: 2.2,
      crenel: { w: 1.4, gap: 0.8, h: 1.2, t: 0.5 }
    },
    {
      t: 'wall',
      path: [[183,-40],[186,-88],[150,-130],[118,-160]],
      h: 10,
      thick: 2.2,
      crenel: { w: 1.4, gap: 0.8, h: 1.2, t: 0.5 }
    },
    {
      t: 'tower',
      at: [183,-40],
      r: 7.5,
      n: 10,
      h: 13.5,
      stages: 1,
      belfry: false,
      face: 'blank',
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.4, gap: 0.8, h: 1.2, t: 0.5 }
    },
    {
      t: 'tower',
      at: [150,62],
      r: 8,
      n: 10,
      h: 13.5,
      stages: 1,
      belfry: false,
      face: 'blank',
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.4, gap: 0.8, h: 1.2, t: 0.5 }
    },
    {
      t: 'tower',
      at: [62,106],
      r: 7,
      n: 10,
      h: 13,
      stages: 1,
      belfry: false,
      face: 'blank',
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.4, gap: 0.8, h: 1.2, t: 0.5 }
    },
    {
      t: 'tower',
      at: [112,90],
      w: 8,
      d: 8,
      h: 14,
      deg: 35,
      stages: 1,
      belfry: false,
      face: { bay: 99, w: 0.5, h: 0.16, surround: 'none', lights: [1,1] },
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.4, gap: 0.8, h: 1.2, t: 0.5 },
      near: 1
    },
    {
      t: 'tower',
      at: [-37,88],
      r: 7,
      n: 10,
      h: 13,
      stages: 1,
      belfry: false,
      face: 'blank',
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.4, gap: 0.8, h: 1.2, t: 0.5 }
    },
    {
      t: 'tower',
      at: [-46,40],
      w: 7.4,
      d: 7.4,
      h: 13,
      deg: 0,
      stages: 1,
      belfry: false,
      face: { bay: 99, w: 0.5, h: 0.16, surround: 'none', lights: [1,1] },
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.4, gap: 0.8, h: 1.2, t: 0.5 },
      near: 1
    },
    {
      t: 'tower',
      at: [-43,-20],
      w: 7.4,
      d: 7.4,
      h: 13,
      deg: 0,
      stages: 1,
      belfry: false,
      face: { bay: 99, w: 0.5, h: 0.16, surround: 'none', lights: [1,1] },
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.4, gap: 0.8, h: 1.2, t: 0.5 },
      near: 1
    },
    {
      t: 'tower',
      at: [-40,-72],
      r: 6.6,
      n: 10,
      h: 13,
      stages: 1,
      belfry: false,
      face: 'blank',
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.4, gap: 0.8, h: 1.2, t: 0.5 },
      near: 1
    },
    {
      t: 'tower',
      at: [-28,-112],
      w: 7.6,
      d: 7.6,
      h: 13.4,
      deg: 40,
      stages: 1,
      belfry: false,
      face: { bay: 99, w: 0.5, h: 0.16, surround: 'none', lights: [1,1] },
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.4, gap: 0.8, h: 1.2, t: 0.5 },
      near: 1
    },
    {
      t: 'tower',
      at: [4,-148],
      r: 7,
      n: 10,
      h: 13,
      stages: 1,
      belfry: false,
      face: 'blank',
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.4, gap: 0.8, h: 1.2, t: 0.5 }
    },
    {
      t: 'tower',
      at: [186,-88],
      r: 7.5,
      n: 10,
      h: 13.5,
      stages: 1,
      belfry: false,
      face: 'blank',
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.4, gap: 0.8, h: 1.2, t: 0.5 }
    },
    {
      t: 'tower',
      at: [150,-130],
      w: 8,
      d: 8,
      h: 14,
      deg: 42,
      stages: 1,
      belfry: false,
      face: { bay: 99, w: 0.5, h: 0.16, surround: 'none', lights: [1,1] },
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.4, gap: 0.8, h: 1.2, t: 0.5 },
      near: 1
    },
    { t: 'wall', near: 1, path: [[199,-34],[187,26],[161,74],[122,102]], h: 4.4, thick: 1.8 },
    {
      t: 'tower',
      at: [191,8],
      r: 8.5,
      n: 10,
      h: 6.6,
      stages: 1,
      belfry: false,
      face: 'blank',
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.4, gap: 0.8, h: 1.2, t: 0.5 },
      near: 1
    },
    {
      t: 'wall',
      path: [[28,-172],[70,-180],[118,-160],[124,-118],[98,-90],[58,-88],[30,-118]],
      h: 13.5,
      thick: 2.2,
      crenel: { w: 1.4, gap: 0.8, h: 1.2, t: 0.5 },
      closed: true
    },
    {
      t: 'tower',
      at: [28,-172],
      w: 10,
      d: 10,
      h: 18,
      deg: 10,
      stages: 1,
      belfry: false,
      face: { bay: 99, w: 0.5, h: 0.16, surround: 'none', lights: [1,1] },
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.4, gap: 0.8, h: 1.2, t: 0.5 }
    },
    {
      t: 'tower',
      at: [70,-180],
      w: 9,
      d: 9,
      h: 18.5,
      deg: 0,
      stages: 1,
      belfry: false,
      face: { bay: 99, w: 0.5, h: 0.16, surround: 'none', lights: [1,1] },
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.4, gap: 0.8, h: 1.2, t: 0.5 }
    },
    {
      t: 'tower',
      at: [118,-160],
      r: 6.6,
      n: 10,
      h: 18,
      stages: 1,
      belfry: false,
      face: 'blank',
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.4, gap: 0.8, h: 1.2, t: 0.5 }
    },
    {
      t: 'tower',
      at: [124,-118],
      w: 10.5,
      d: 10.5,
      h: 21,
      deg: 12,
      stages: 1,
      belfry: false,
      face: { bay: 99, w: 0.5, h: 0.16, surround: 'none', lights: [1,1] },
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.4, gap: 0.8, h: 1.2, t: 0.5 }
    },
    {
      t: 'tower',
      at: [98,-90],
      w: 9,
      d: 9,
      h: 18,
      deg: 40,
      stages: 1,
      belfry: false,
      face: { bay: 99, w: 0.5, h: 0.16, surround: 'none', lights: [1,1] },
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.4, gap: 0.8, h: 1.2, t: 0.5 }
    },
    {
      t: 'tower',
      at: [58,-88],
      w: 9,
      d: 9,
      h: 18.5,
      deg: 0,
      stages: 1,
      belfry: false,
      face: { bay: 99, w: 0.5, h: 0.16, surround: 'none', lights: [1,1] },
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.4, gap: 0.8, h: 1.2, t: 0.5 }
    },
    {
      t: 'tower',
      at: [30,-118],
      w: 9.6,
      d: 9.6,
      h: 17.5,
      deg: 40,
      stages: 1,
      belfry: false,
      face: { bay: 99, w: 0.5, h: 0.16, surround: 'none', lights: [1,1] },
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.4, gap: 0.8, h: 1.2, t: 0.5 }
    },
    { t: 'flag', at: [124,21,-118], h: 7, color: '2f6fb5' },
    {
      t: 'gate',
      at: [78,-89],
      deg: 2,
      w: 9,
      h: 14,
      thick: 5,
      arches: [{"w":3.4,"h":5.4}],
      cornice: 'none',
      crenel: { w: 1.4, gap: 0.8, h: 1.2, t: 0.5 }
    },
    {
      t: 'wall',
      path: [[-37,88],[-72,128],[-88,176],[-99,246],[-52,262],[-4,276],[34,290],[58,262],[66,218],[82,160],[112,90]],
      h: 8,
      thick: 2.2,
      crenel: { w: 1.4, gap: 0.8, h: 1.2, t: 0.5 }
    },
    {
      t: 'tower',
      at: [-100,250],
      r: 9,
      n: 10,
      h: 14,
      stages: 1,
      belfry: false,
      face: 'blank',
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.4, gap: 0.8, h: 1.2, t: 0.5 }
    },
    {
      t: 'tower',
      at: [-52,262],
      r: 6,
      n: 10,
      h: 11,
      stages: 1,
      belfry: false,
      face: 'blank',
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.4, gap: 0.8, h: 1.2, t: 0.5 },
      near: 1
    },
    {
      t: 'tower',
      at: [-88,176],
      w: 7,
      d: 7,
      h: 11,
      deg: 10,
      stages: 1,
      belfry: false,
      face: { bay: 99, w: 0.5, h: 0.16, surround: 'none', lights: [1,1] },
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.4, gap: 0.8, h: 1.2, t: 0.5 },
      near: 1
    },
    {
      t: 'tower',
      at: [66,218],
      r: 6,
      n: 10,
      h: 11,
      stages: 1,
      belfry: false,
      face: 'blank',
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.4, gap: 0.8, h: 1.2, t: 0.5 },
      near: 1
    },
    {
      t: 'tower',
      at: [82,160],
      w: 7,
      d: 7,
      h: 11.4,
      deg: 20,
      stages: 1,
      belfry: false,
      face: { bay: 99, w: 0.5, h: 0.16, surround: 'none', lights: [1,1] },
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.4, gap: 0.8, h: 1.2, t: 0.5 },
      near: 1
    },
    {
      t: 'tower',
      at: [-4,276],
      r: 6,
      n: 10,
      h: 11,
      stages: 1,
      belfry: false,
      face: 'blank',
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.4, gap: 0.8, h: 1.2, t: 0.5 },
      near: 1
    },
    {
      t: 'gate',
      at: [38.5,287],
      deg: -45,
      w: 12,
      h: 10.5,
      thick: 6.6,
      arches: [{"w":3.8,"h":5.6}],
      cornice: 'none',
      crenel: { w: 1.4, gap: 0.8, h: 1.2, t: 0.5 }
    },
    {
      t: 'gate',
      at: [-73,130],
      near: 1,
      deg: 60,
      w: 9,
      h: 9.4,
      thick: 5,
      arches: [{"w":3,"h":4.6}],
      cornice: 'none',
      crenel: { w: 1.4, gap: 0.8, h: 1.2, t: 0.5 }
    },
    {
      t: 'dome',
      near: 1,
      at: [6,249],
      y: 4.6,
      r: 3.4,
      n: 10,
      drum: 0.7,
      rise: 2.38,
      wins: 0,
      dome: 'a08a76',
      roofSlot: 'roof'
    },
    {
      t: 'dome',
      near: 1,
      at: [11.4,245.6],
      y: 4.6,
      r: 2.4,
      n: 10,
      drum: 0.7,
      rise: 1.68,
      wins: 0,
      dome: 'a08a76',
      roofSlot: 'roof'
    },
    {
      t: 'wall',
      near: 1,
      path: [[96,-40],[120,-28],[136,-6]],
      h: [5.4,7.6,6.4],
      thick: 1.3,
      ragged: 0.3,
      step: 1.4,
      holes: [
        { edge: 0, at: 13, n: 4, bay: 5.2, w: 2.6, h: 2.8, sill: 1.6, head: 'round' },
        { edge: 1, at: 13, n: 4, bay: 5.2, w: 2.6, h: 3, sill: 1.8, head: 'round' }
      ]
    },
    {
      t: 'wall',
      near: 2,
      path: [[86,30],[92,30],[92,36],[86,36]],
      closed: true,
      h: 6.4,
      thick: 1,
      ragged: 0.35,
      step: 1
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

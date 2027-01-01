// Norwegian Museum of Cultural History: The Norwegian Museum of Cultural History on Bygdoy: the tarred Gol stave church with its steep stacked shingle roofs, gable ornaments and ridge turret, and the low main museum buildings by the entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'norwegian_museum_of_cultural_history',
  title: 'Norwegian Museum of Cultural History',
  anchor: [10.68628661,59.90689585],
  heading: 60.866,
  description: 'The Norwegian Museum of Cultural History on Bygdoy: the tarred Gol stave church with its steep stacked shingle roofs, gable ornaments and ridge turret, and the low main museum buildings by the entrance.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building and 4 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    { ring: [[-34.62,-10.14],[34.61,-10.12],[34.69,-26.87],[-34.68,-26.97]] },
    { ring: [[7.4,18.08],[8.37,0.97],[-0.61,-7.82],[-2.61,26.21]] },
    { ring: [[7.07,-26.84],[-3.34,-59.21],[-15.51,-55.19],[-6.13,-26.83]] },
    { ring: [[-23.08,-29.93],[-8.72,-34.79],[-15.51,-55.19],[-29.46,-50.46]] }
  ],
  ground: {
    x: -201.5,
    z: -64.4,
    step: 11,
    nx: 23,
    h: [5.4,5.1,4.9,4.9,4.8,4.8,4.8,4.7,4.3,3.7,3.1,2.5,2.1,1.6,1.4,1.2,1,0.9,0.7,0.6,0.5,0.3,0.1,6,5.6,5.3,5.1,4.9,4.9,4.7,4.5,4,3.5,2.9,2.3,1.9,1.5,1.3,1.1,0.9,0.8,0.6,0.5,0.3,0.1,-0.1,6.7,6.2,5.8,5.4,5.1,4.9,4.7,4.3,3.8,3.2,2.6,2.1,1.8,1.5,1.3,1,0.8,0.7,0.5,0.4,0.2,-0.1,-0.2,7.5,6.9,6.3,5.7,5.3,5,4.6,4.2,3.6,3.1,2.5,2.1,1.7,1.4,1.2,1,0.8,0.6,0.4,0.2,0.1,-0.2,-0.4,8.2,7.5,6.7,6.1,5.6,5.1,4.6,4.2,3.6,3.1,2.5,2.1,1.7,1.4,1.1,0.9,0.7,0.5,0.4,0.1,-0.1,-0.3,-0.4,8.8,8,7.2,6.5,5.8,5.3,4.7,4.2,3.6,3,2.5,2,1.6,1.3,1,0.8,0.6,0.4,0.2,0,-0.2,-0.3,-0.5,9.3,8.5,7.7,6.9,6.1,5.5,4.9,4.2,3.6,3,2.4,2,1.5,1.2,0.9,0.6,0.5,0.3,0,-0.1,-0.3,-0.4,-0.6,9.8,9,8.1,7.3,6.5,5.6,4.9,4.3,3.6,2.9,2.3,1.8,1.4,1.1,0.8,0.6,0.4,0.1,0,-0.2,-0.4,-0.5,-0.6,10.3,9.5,8.6,7.7,6.8,5.9,5.1,4.3,3.5,2.7,2.1,1.6,1.2,0.9,0.6,0.4,0.2,0,-0.1,-0.3,-0.4,-0.6,-0.6,10.9,10.1,9.1,8.1,7.1,6.1,5.1,4.2,3.3,2.5,1.9,1.4,1,0.7,0.5,0.3,0.1,-0.2,-0.2,-0.5,-0.5,-0.7,-0.7,11.6,10.7,9.6,8.5,7.3,6.1,5.1,4.2,3.2,2.3,1.7,1.3,0.9,0.6,0.3,0.1,-0.1,-0.3,-0.5,-0.6,-0.6,-0.7,-0.8,12.4,11.4,10.2,8.8,7.5,6.1,5,4,3.1,2.3,1.6,1.2,0.8,0.5,0.3,0.1,-0.2,-0.4,-0.5,-0.7,-0.7,-0.8,-0.9,13.2,12.2,10.8,9.2,7.7,6.2,4.9,3.9,3.1,2.3,1.6,1.2,0.9,0.6,0.3,0,-0.3,-0.5,-0.6,-0.8,-0.9,-0.9,-0.9,14.2,13.2,11.6,9.7,8,6.3,4.9,3.9,3,2.4,1.8,1.5,1,0.7,0.3,0,-0.2,-0.4,-0.7,-0.9,-0.9,-0.9,-0.9,15.1,14.1,12.3,10.3,8.3,6.4,5,3.9,3.2,2.6,2,1.6,1.2,0.8,0.4,0.1,-0.2,-0.5,-0.6,-0.8,-0.9,-0.9,-0.9,15.7,14.6,12.8,10.8,8.6,6.6,5.1,4,3.3,2.7,2.2,1.9,1.4,0.9,0.5,0.1,-0.2,-0.5,-0.7,-0.9,-0.9,-0.9,-0.8]
  }
};

const design = {
  tone: { wall: '4a3226', trim: '6a5040', roof: '53423a', base: '77726a', glass: '241c18', door: '2a1a12' },
  mat: { wall: 'wood_vertical', roof: 'shingle_cedar', base: 'stone_granite', trim: 'wood_vertical' },
  masses: [
    {
      of: { rect: [-188.7,83.7,14,10.5,-60.9] },
      y: 0,
      h: 2.6,
      floors: 1,
      face: { style: 'slits', bay: 1.6, w: 0.5, h: 0.45 },
      color: '4a3226',
      cornice: 'none',
      roof: { type: 'hip', pitch: 38, over: 0.6, color: '53423a' },
      base: { h: 0.5, color: '77726a' }
    },
    {
      of: { rect: [-188.8945341521694,84.0495088892142,9.6,7.4,-60.9] },
      y: 2.6,
      h: 3.6,
      floors: 1,
      face: 'blank',
      color: '4a3226',
      cornice: 'none',
      roof: { type: 'gable', pitch: 50, dir: -60.9, over: 0.55, gableColor: '3a2a22', color: '53423a' }
    },
    {
      of: { rect: [-188.99180122825408,84.22426333382128,7,5,-60.9] },
      y: 6.2,
      h: 3.4,
      floors: 1,
      face: 'blank',
      color: '4a3226',
      cornice: 'none',
      roof: { type: 'gable', pitch: 56, dir: -60.9, over: 0.55, gableColor: '3a2a22', color: '53423a' }
    },
    {
      of: { rect: [-188.99180122825408,84.22426333382128,3,3,-60.9] },
      y: 11.6,
      h: 2.4,
      floors: 1,
      face: 'blank',
      color: '4a3226',
      cornice: 'none',
      roof: { type: 'gable', pitch: 52, dir: -60.9, over: 0.35, gableColor: '3a2a22', color: '53423a' }
    },
    {
      of: { rect: [-188.99180122825408,84.22426333382128,2,2,-60.9] },
      y: 14.6,
      h: 1.5,
      floors: 1,
      face: 'blank',
      color: '4a3226',
      cornice: 'none',
      roof: { type: 'pyramid', rise: 4.4, over: 0.35, color: '53423a' }
    },
    {
      of: { rect: [-185.10111818486615,77.23408554953755,3.6,6,-60.9] },
      y: 0,
      h: 4.4,
      floors: 1,
      face: 'blank',
      color: '4a3226',
      cornice: 'none',
      roof: { type: 'gable', pitch: 48, dir: -60.9, over: 0.55, gableColor: '3a2a22', color: '53423a' }
    },
    {
      of: { apse: [-184.22571450010386,75.66129554807372,2.6,-60.9,10,0.3] },
      h: 3,
      floors: 1,
      face: 'blank',
      color: '4a3226',
      cornice: 'none',
      roof: { type: 'cone', rise: 2.6, color: '53423a' }
    },
    {
      of: { rect: [-192.4934159673032,90.51542333967663,2.8,3.8,-60.9] },
      y: 0,
      h: 3,
      floors: 1,
      face: 'blank',
      color: '4a3226',
      cornice: 'none',
      roof: { type: 'gable', pitch: 52, dir: -60.9, over: 0.35, gableColor: '3a2a22', color: '53423a' }
    },
    {
      of: 'part:0',
      h: 7,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.3, h: 0.55, surround: 'flat', frame: 'f2eee2', trim: 'f2eee2' },
      color: 'd9c9a0',
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, over: 0.5 }
    },
    {
      of: 'part:1',
      h: 6.5,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.3, h: 0.55, surround: 'flat', frame: 'f2eee2', trim: 'f2eee2' },
      color: 'd9c9a0',
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, over: 0.5 }
    },
    {
      of: 'part:2',
      h: 5,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.3, h: 0.55, surround: 'flat', frame: 'f2eee2', trim: 'f2eee2' },
      color: 'd9c9a0',
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, over: 0.5 }
    },
    {
      of: 'part:3',
      h: 4,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.3, h: 0.55, surround: 'flat', frame: 'f2eee2', trim: 'f2eee2' },
      color: 'd9c9a0',
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, over: 0.5 }
    }
  ],
  parts: [
    { t: 'finial', at: [-188.99180122825408,84.22426333382128], y: 19.7, h: 1.8, kind: 'cross' },
    {
      t: 'rods',
      color: '4a3226',
      lines: [
        [[-186.46285725005194,9.6,79.68064777403686],[-186.07378894571315,10.299999999999999,78.98162999560849],0.14],
        [[-186.07378894571315,10.299999999999999,78.98162999560849],[-185.636087103332,11,78.19523499487657],0.11]
      ]
    },
    {
      t: 'rods',
      color: '4a3226',
      lines: [
        [[-191.32621105428683,9.6,88.41837000439152],[-191.71527935862562,10.299999999999999,89.11738778281989],0.14],
        [[-191.71527935862562,10.299999999999999,89.11738778281989],[-192.15298120100678,11,89.9037827835518],0.11]
      ]
    },
    {
      t: 'rods',
      color: '4a3226',
      lines: [
        [[-187.24099385872952,13.2,81.07868333089361],[-186.85192555439073,13.899999999999999,80.37966555246524],0.14],
        [[-186.85192555439073,13.899999999999999,80.37966555246524],[-186.41422371200957,14.6,79.59327055173331],0.11]
      ]
    },
    {
      t: 'rods',
      color: '4a3226',
      lines: [
        [[-190.74260859777866,13.2,87.36984333674896],[-191.13167690211745,13.899999999999999,88.06886111517733],0.14],
        [[-191.13167690211745,13.899999999999999,88.06886111517733],[-191.56937874449858,14.6,88.85525611590924],0.11]
      ]
    },
    { t: 'finial', at: [-184.37161511423093,75.92342721498436], y: 6.6, h: 1, kind: 'cross' },
    { t: 'finial', at: [-193.17428549989611,91.73870445192628], y: 4.9, h: 1, kind: 'cross' },
    { t: 'door', mass: 7, edge: 3, w: 1.4, h: 2.6, head: 'round' }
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

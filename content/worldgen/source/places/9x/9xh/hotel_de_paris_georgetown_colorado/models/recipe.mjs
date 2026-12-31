// Hotel de Paris (Georgetown, Colorado): Louis Dupuy’s Hotel de Paris of 1875: two storeys of yellow scored stucco with red-brown window hoods and bracketed cornice, an iron balcony along the upper floor and its name painted large across the side wall with an eagle.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hotel_de_paris_georgetown_colorado',
  title: 'Hotel de Paris (Georgetown, Colorado)',
  anchor: [-105.69583503,39.70579263],
  heading: -73.496,
  description: 'Louis Dupuy’s Hotel de Paris of 1875: two storeys of yellow scored stucco with red-brown window hoods and bracketed cornice, an iron balcony along the upper floor and its name painted large across the side wall with an eagle.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-13.94,-11.1],[-13.62,11.8],[14.53,11.37],[14.21,-11.53]]}], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'd9ae5a', trim: 'a5442c', roof: '57504a', base: '8d7a62', glass: '2c3036', door: '5a2e22' },
  mat: { wall: 'stucco', roof: 'membrane', base: 'stone_sandstone', trim: 'wood_painted_lap' },
  masses: [
    {
      of: 'plan',
      h: 9.2,
      floors: [4.6,4.2],
      face: { style: 'victorian', bay: 2.35, w: 1, h: 0.68, head: 'segment', surround: 'hood', trim: 'a5442c', frame: 'e8e0cc' },
      faces: { "0": 'blank', "3": 'blank' },
      cornice: 'corbel',
      corniceColor: 'a5442c',
      corniceScale: 1.7,
      dentils: true,
      roof: { type: 'flat', parapet: 0.55, coping: 'a5442c' }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'trim', color: '7a3828', at: [[14.95,4.55,0,1,0.14,21.6]] },
    {
      t: 'rods',
      near: 1,
      color: '2a2624',
      lines: [
        [[15.4,5.55,-10.8],[15.4,5.55,10.8],0.06],
        [[15.4,4.65,-10.8],[15.4,5.55,-10.8],0.03],
        [[15.4,4.65,-10],[15.4,5.55,-10],0.03],
        [[15.4,4.65,-9.200000000000001],[15.4,5.55,-9.200000000000001],0.03],
        [[15.4,4.65,-8.4],[15.4,5.55,-8.4],0.03],
        [[15.4,4.65,-7.6000000000000005],[15.4,5.55,-7.6000000000000005],0.03],
        [[15.4,4.65,-6.800000000000001],[15.4,5.55,-6.800000000000001],0.03],
        [[15.4,4.65,-6],[15.4,5.55,-6],0.03],
        [[15.4,4.65,-5.2],[15.4,5.55,-5.2],0.03],
        [[15.4,4.65,-4.4],[15.4,5.55,-4.4],0.03],
        [[15.4,4.65,-3.6000000000000005],[15.4,5.55,-3.6000000000000005],0.03],
        [[15.4,4.65,-2.8000000000000007],[15.4,5.55,-2.8000000000000007],0.03],
        [[15.4,4.65,-2],[15.4,5.55,-2],0.03],
        [[15.4,4.65,-1.1999999999999993],[15.4,5.55,-1.1999999999999993],0.03],
        [[15.4,4.65,-0.40000000000000036],[15.4,5.55,-0.40000000000000036],0.03],
        [[15.4,4.65,0.40000000000000036],[15.4,5.55,0.40000000000000036],0.03],
        [[15.4,4.65,1.1999999999999993],[15.4,5.55,1.1999999999999993],0.03],
        [[15.4,4.65,2],[15.4,5.55,2],0.03],
        [[15.4,4.65,2.8000000000000007],[15.4,5.55,2.8000000000000007],0.03],
        [[15.4,4.65,3.5999999999999996],[15.4,5.55,3.5999999999999996],0.03],
        [[15.4,4.65,4.4],[15.4,5.55,4.4],0.03],
        [[15.4,4.65,5.199999999999999],[15.4,5.55,5.199999999999999],0.03],
        [[15.4,4.65,6],[15.4,5.55,6],0.03],
        [[15.4,4.65,6.800000000000001],[15.4,5.55,6.800000000000001],0.03],
        [[15.4,4.65,7.600000000000001],[15.4,5.55,7.600000000000001],0.03],
        [[15.4,4.65,8.400000000000002],[15.4,5.55,8.400000000000002],0.03],
        [[15.4,4.65,9.2],[15.4,5.55,9.2],0.03],
        [[15.4,4.65,10],[15.4,5.55,10],0.03],
        [[15.4,4.65,10.8],[15.4,5.55,10.8],0.03]
      ]
    },
    { t: 'boxes', slot: 'trim', color: '26221f', at: [[14.79,7.75,0.2,0.14,0.95,8]] },
    { t: 'boxes', slot: 'trim', color: 'e8e0c8', at: [[0.5,3.5,-11.62,20,1.7,0.08]] },
    {
      t: 'sheet',
      near: 1,
      slot: 'trim',
      color: '3a5478',
      faces: [[[0.9,5.25,-11.6],[-1.6,7.6,-11.6],[-0.4,5.25,-11.6]],[[0.1,5.25,-11.6],[2.6,7.6,-11.6],[1.4,5.25,-11.6]]]
    },
    { t: 'boxes', slot: 'trim', color: '26221f', at: [[12.6,9.3,-11.75,1.9,2.2,0.14]] },
    { t: 'statue', at: [8,-10.9], y: 9.75, h: 1.5, pedestal: [0.6,0.4] },
    { t: 'chimneys', at: [[2,-10.8,10.9,0.8,0.7],[-8,-10.8,10.9,0.8,0.7],[2,10.8,10.9,0.8,0.7]] },
    { t: 'door', edge: 2, u: 0.5, w: 1.9, h: 3.5, steps: 1, hood: 'pediment', color: '5a2e22' },
    { t: 'door', edge: 2, u: 0.73, w: 1.1, h: 3.1, steps: 1, color: '5a2e22' },
    { t: 'sign', at: [14.91,0.2], deg: -90, y: 7.93, h: 0.58, text: 'HOTEL DE PARIS', color: 'e8e2c8', w: 7.4 },
    {
      t: 'sign',
      at: [0.5,-11.72],
      deg: 180,
      y: 3.75,
      h: 1.2,
      text: 'HOTEL DE PARIS',
      color: '3a5478',
      w: 14,
      weight: 0.19
    },
    {
      t: 'sign',
      at: [12.6,-11.86],
      deg: 180,
      y: 9.45,
      h: 0.34,
      text: 'THE\nHOTEL\nDE PARIS\nMUSEUM',
      color: 'e8e2c8',
      w: 1.7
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

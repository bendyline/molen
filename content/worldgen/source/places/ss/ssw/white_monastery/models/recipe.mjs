// White Monastery: The White Monastery church of Saint Shenoute near Sohag: a huge rectangle of battered white limestone walls with a flaring top cornice and two rows of small windows, a roofless nave with columns and a domed sanctuary at the east end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'white_monastery',
  title: 'White Monastery',
  anchor: [31.6457397,26.5345521],
  heading: 53,
  description: 'The White Monastery church of Saint Shenoute near Sohag: a huge rectangle of battered white limestone walls with a flaring top cornice and two rows of small windows, a roofless nave with columns and a domed sanctuary at the east end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'cdc1a7', trim: 'ddd3bc', roof: 'b9ad94', base: 'ab9d80', glass: '2a2620', door: '4a3626' },
  mat: { wall: 'stone_limestone', roof: 'gravel', trim: 'stone_limestone' },
  masses: [
    {
      of: {
        ring: [[-20,38.1],[18.2,38.1],[20.3,-36.6],[-19.5,-37.1]],
        holes: [[[-16.6,34.8],[14.9,34.8],[16.8,-20],[-16.2,-20]]]
      },
      h: 12.4,
      floors: [6,6.4],
      face: { style: 'arched', bay: 4.4, w: 0.9, h: 0.45, sillAt: 0.3, surround: 'lintel', trim: 'ddd3bc' },
      courtFace: { style: 'arched', bay: 4.4, w: 1.4, h: 0.55, sillAt: 0.3, surround: 'lintel', trim: 'ddd3bc' },
      base: { h: 0.8, out: 0.6 },
      cornice: 'classical',
      corniceScale: 2.4,
      corniceColor: 'ddd3bc',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [0.2,-27.6,30,15,0] },
      y: 12.4,
      h: 3.4,
      floors: 1,
      face: { style: 'arched', bay: 3.4, w: 0.9, h: 0.55, sillAt: 0.3, surround: 'lintel', trim: 'ddd3bc' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    {
      t: 'dome',
      at: [0.2,-27.6],
      y: 15.8,
      r: 6,
      drum: 1.2,
      rise: 4.6,
      n: 'round',
      wins: 0,
      dome: 'ddd3bc',
      roofSlot: 'wall',
      finial: 'cross',
      finialH: 2
    },
    {
      t: 'dome',
      at: [-10.5,-27.6],
      y: 15.8,
      r: 3,
      drum: 0.6,
      rise: 2.4,
      wins: 0,
      dome: 'ddd3bc',
      roofSlot: 'wall',
      finial: 'cross',
      finialH: 1.2
    },
    {
      t: 'dome',
      at: [10.9,-27.6],
      y: 15.8,
      r: 3,
      drum: 0.6,
      rise: 2.4,
      wins: 0,
      dome: 'ddd3bc',
      roofSlot: 'wall',
      finial: 'cross',
      finialH: 1.2
    },
    { t: 'door', mass: 0, edge: 0, w: 2.6, h: 4.4, head: 'flat', hood: true },
    { t: 'door', mass: 0, edge: 3, x: 45, w: 2, h: 3.6, head: 'flat', hood: true },
    {
      t: 'rods',
      lines: [
        [[8.2,7.6,-19.9],[7.999423297454589,8.935125603737886,-19.9],0.3],
        [[7.999423297454589,8.935125603737886,-19.9],[7.407750943219353,10.203302434705348,-19.9],0.3],
        [[7.407750943219353,10.203302434705348,-19.9],[6.454651859744239,11.340938811152402,-19.9],0.3],
        [[6.454651859744239,11.340938811152402,-19.9],[5.187918414869869,12.290988894808178,-19.9],0.3],
        [[5.187918414869869,12.290988894808178,-19.9],[3.6710699129404656,13.005813207414516,-19.9],0.3],
        [[3.6710699129404656,13.005813207414516,-19.9],[1.9801674716505155,13.44956747309094,-19.9],0.3],
        [[1.9801674716505155,13.44956747309094,-19.9],[0.2000000000000005,13.6,-19.9],0.3],
        [[0.2000000000000005,13.6,-19.9],[-1.5801674716505147,13.44956747309094,-19.9],0.3],
        [[-1.5801674716505147,13.44956747309094,-19.9],[-3.2710699129404643,13.005813207414516,-19.9],0.3],
        [[-3.2710699129404643,13.005813207414516,-19.9],[-4.787918414869868,12.29098889480818,-19.9],0.3],
        [[-4.787918414869868,12.29098889480818,-19.9],[-6.054651859744236,11.340938811152403,-19.9],0.3],
        [[-6.054651859744236,11.340938811152403,-19.9],[-7.007750943219352,10.20330243470535,-19.9],0.3],
        [[-7.007750943219352,10.20330243470535,-19.9],[-7.59942329745459,8.935125603737884,-19.9],0.3],
        [[-7.59942329745459,8.935125603737884,-19.9],[-7.8,7.6000000000000005,-19.9],0.3]
      ],
      color: 'b29a7c'
    },
    { t: 'door', at: [0.2,-19.9], w: 2.2, h: 3.8, head: 'round' },
    { t: 'column', at: [-7,-12], h: 6, r: 0.42, order: 'corinthian', color: 'b7a48a', near: 1 },
    { t: 'column', at: [-7,-4], h: 6, r: 0.42, order: 'corinthian', color: 'b7a48a', near: 1 },
    { t: 'column', at: [-7,4], h: 6, r: 0.42, order: 'corinthian', color: 'b7a48a', near: 1 },
    { t: 'column', at: [-7,12], h: 6, r: 0.42, order: 'corinthian', color: 'b7a48a', near: 1 },
    { t: 'column', at: [-7,20], h: 6, r: 0.42, order: 'corinthian', color: 'b7a48a', near: 1 },
    { t: 'column', at: [-7,28], h: 6, r: 0.42, order: 'corinthian', color: 'b7a48a', near: 1 },
    { t: 'column', at: [7,-12], h: 6, r: 0.42, order: 'corinthian', color: 'b7a48a', near: 1 },
    { t: 'column', at: [7,-4], h: 6, r: 0.42, order: 'corinthian', color: 'b7a48a', near: 1 },
    { t: 'column', at: [7,4], h: 6, r: 0.42, order: 'corinthian', color: 'b7a48a', near: 1 },
    { t: 'column', at: [7,12], h: 6, r: 0.42, order: 'corinthian', color: 'b7a48a', near: 1 },
    { t: 'column', at: [7,20], h: 6, r: 0.42, order: 'corinthian', color: 'b7a48a', near: 1 },
    { t: 'column', at: [7,28], h: 6, r: 0.42, order: 'corinthian', color: 'b7a48a', near: 1 }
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

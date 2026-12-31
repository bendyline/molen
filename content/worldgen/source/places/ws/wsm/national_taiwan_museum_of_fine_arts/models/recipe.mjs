// National Taiwan Museum of Fine Arts: The National Taiwan Museum of Fine Arts in Taichung: a very long, low block of rough pale stone with few windows, huge exhibition banners, a glazed block at one end and a shaded ground-floor colonnade.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'national_taiwan_museum_of_fine_arts',
  title: 'National Taiwan Museum of Fine Arts',
  anchor: [120.66354884,24.14149475],
  heading: -2.121,
  description: 'The National Taiwan Museum of Fine Arts in Taichung: a very long, low block of rough pale stone with few windows, huge exhibition banners, a glazed block at one end and a shaded ground-floor colonnade.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-11.72,47.12],[-12.31,62.91],[-0.06,63.36],[1.24,13.52],[31.53,5.37],[60.13,6.15],[60.77,-11],[91.82,-10.12],[91.42,0.49],[119.22,1.25],[119.65,-25.45],[113.39,-25.68],[114.15,-46.38],[90.46,-46.98],[90.74,-61.69],[38.72,-63.35],[38.12,-47.01],[22.05,-47.61],[21.78,-40.53],[8.71,-41.02],[8.33,-30.66],[-13.72,-31.48],[-13.11,-48.09],[-88.53,-50.88],[-89.55,-23.38],[-116.51,-24.38],[-119.28,43.14]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 26,
  tone: { wall: 'b7a68b', wall2: '8f9497', trim: 'cfc6b4', roof: '96938c', base: '77736b', glass: '34434c', door: '2f3438' },
  mat: { wall: 'stone_limestone', roof: 'gravel' },
  masses: [
    {
      of: 'plan',
      grow: -4.5,
      h: 5,
      floors: 1,
      face: { style: 'curtain', bay: 2.6, frame: '555c60' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      y: 5,
      h: 10.5,
      floors: 2,
      face: 'blank',
      faces: {
        "2": { style: 'ribbon', h: 0.3, sillAt: 0.3 },
        "4": { style: 'ribbon', h: 0.3, sillAt: 0.3 },
        "22": { style: 'ribbon', h: 0.3, sillAt: 0.3 }
      },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8, coping: true }
    },
    {
      of: { rect: [-105,40.5,24,16,-2.5] },
      y: 0.02,
      h: 13.5,
      floors: 4,
      face: { style: 'curtain', bay: 2, frame: 'b9bec0' },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [32,-38,46,28,0] },
      y: 15.5,
      h: 4,
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    { t: 'column', at: [-116.27235154513815,42.41199939406084], h: 5, r: 0.38, color: 'cfc6b4' },
    { t: 'column', at: [-109.07732145019774,42.67947263179097], h: 5, r: 0.38, color: 'cfc6b4' },
    { t: 'column', at: [-101.88229135525734,42.946945869521095], h: 5, r: 0.38, color: 'cfc6b4' },
    { t: 'column', at: [-94.68726126031693,43.214419107251224], h: 5, r: 0.38, color: 'cfc6b4' },
    { t: 'column', at: [-87.49223116537652,43.481892344981354], h: 5, r: 0.38, color: 'cfc6b4' },
    { t: 'column', at: [-80.29720107043612,43.74936558271148], h: 5, r: 0.38, color: 'cfc6b4' },
    { t: 'column', at: [-73.1021709754957,44.016838820441606], h: 5, r: 0.38, color: 'cfc6b4' },
    { t: 'column', at: [-65.90714088055529,44.28431205817173], h: 5, r: 0.38, color: 'cfc6b4' },
    { t: 'column', at: [-58.71211078561488,44.55178529590186], h: 5, r: 0.38, color: 'cfc6b4' },
    { t: 'column', at: [-51.517080690674476,44.81925853363199], h: 5, r: 0.38, color: 'cfc6b4' },
    { t: 'column', at: [-44.32205059573407,45.08673177136211], h: 5, r: 0.38, color: 'cfc6b4' },
    { t: 'column', at: [-37.12702050079365,45.35420500909224], h: 5, r: 0.38, color: 'cfc6b4' },
    { t: 'column', at: [-29.93199040585324,45.62167824682236], h: 5, r: 0.38, color: 'cfc6b4' },
    { t: 'column', at: [-22.736960310912835,45.88915148455249], h: 5, r: 0.38, color: 'cfc6b4' },
    { t: 'column', at: [-15.541930215972414,46.15662472228262], h: 5, r: 0.38, color: 'cfc6b4' },
    {
      t: 'box',
      at: [-82.33296960204875,11.9,44.67437719652816],
      size: [17,6,0.2],
      deg: -2.1289742708745742,
      color: '3f8f9c'
    },
    {
      t: 'box',
      at: [-82.33891345177608,11.6,44.83426675419351],
      size: [9.350000000000001,1.6,0.08],
      deg: -2.1289742708745742,
      color: 'ded6c4'
    },
    {
      t: 'box',
      at: [-62.34677489388094,11.9,45.41735841244518],
      size: [19,6,0.2],
      deg: -2.1289742708745742,
      color: 'a84a48'
    },
    {
      t: 'box',
      at: [-62.35271874360828,11.6,45.57724797011052],
      size: [10.450000000000001,1.6,0.08],
      deg: -2.1289742708745742,
      color: 'ded6c4'
    },
    {
      t: 'box',
      at: [-40.36196071489636,11.9,46.234637749953905],
      size: [21,6,0.2],
      deg: -2.1289742708745742,
      color: '7a2b24'
    },
    {
      t: 'box',
      at: [-40.3679045646237,11.6,46.39452730761924],
      size: [11.55,1.6,0.08],
      deg: -2.1289742708745742,
      color: 'ded6c4'
    },
    {
      t: 'box',
      at: [-61.34560770543276,7,45.40454198647062],
      size: [22,1.1,0.1],
      deg: -2.1289742708745742,
      color: 'e4ded0'
    },
    {
      t: 'box',
      at: [-103.34819329426162,10.5,44.693694708142004],
      size: [8,6,2],
      deg: -2.1289742708745742,
      color: '8f9497'
    },
    {
      t: 'box',
      at: [-103.3868283174893,10.5,45.73297683296673],
      size: [6.4,4.4,0.12],
      deg: -2.1289742708745742,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [-23.51486164397798,6.2,50.66354877803525],
      size: [18,0.45,9],
      deg: -2.1289742708745742,
      color: '7d8285'
    },
    { t: 'column', at: [-30.64376641070176,54.0010203999345], h: 6, r: 0.3, color: '7d8285' },
    { t: 'column', at: [-16.653430114984307,54.521107251076415], h: 6, r: 0.3, color: '7d8285' },
    {
      t: 'box',
      at: [-23.370723288090076,7.6,46.7862270046507],
      size: [12,3,0.12],
      deg: -2.1289742708745742,
      slot: 'glass'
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

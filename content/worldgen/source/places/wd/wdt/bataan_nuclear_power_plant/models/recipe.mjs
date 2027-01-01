// Bataan Nuclear Power Plant: The Bataan nuclear power station at Morong, never fuelled: windowless grey concrete blocks in steps around a tall round containment with a stair and duct shaft up its face.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bataan_nuclear_power_plant',
  title: 'Bataan Nuclear Power Plant',
  anchor: [120.3140549,14.6290265],
  heading: 63.435,
  description: 'The Bataan nuclear power station at Morong, never fuelled: windowless grey concrete blocks in steps around a tall round containment with a stair and duct shaft up its face.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[27.35,-66.17],[-1.21,-56.21],[4.48,-39.81],[-9.61,-34.9],[-12.58,-43.17],[-14.13,-42.65],[-20.07,-59.83],[-14.39,-61.52],[-17.36,-70.43],[-37.52,-63.71],[-36.6,-61],[-39.58,-60.22],[-37,-53.12],[-34.28,-54.02],[-31.95,-47.05],[-31.44,-47.43],[-29.37,-41.23],[-27.96,-41.49],[-23.69,-29.99],[-28.86,-28.06],[-32.86,-39.42],[-38.29,-37.62],[-39.58,-42.14],[-42.68,-41.11],[-43.2,-42],[-47.07,-40.71],[-45.65,-36.45],[-78.34,-25.34],[-57.41,36.81],[-81.57,45.08],[-80.67,47.14],[-82.47,48.17],[-83.25,49.73],[-83.63,51.15],[-83.51,52.83],[-81.57,55.41],[-80.27,56.06],[-77.82,56.31],[-72.14,53.99],[-65.55,72.47],[-40.74,63.55],[-42.16,59.93],[-8.18,47.53],[-5.98,54.12],[0.6,51.92],[5.25,65.87],[17.78,61.48],[18.69,64.2],[23.21,62.9],[22.44,60.58],[26.05,59.16],[25.41,57.86],[26.57,57.48],[26.96,58.64],[31.6,57.09],[25.41,39.14],[23.86,39.65],[21.53,32.67],[25.02,31.51],[24.25,29.19],[27.35,28.15],[28.12,30.47],[32,29.18],[31.6,28.02],[36,26.34],[36.78,28.67],[34.07,33.45],[36.26,40.03],[45.83,44.82],[50.08,45.33],[53.32,47.27],[53.19,48.17],[54.09,50.24],[56.55,50.5],[57.97,48.95],[58.23,47.78],[64.81,45.59],[66.37,44.43],[67.53,42.75],[67.92,40.68],[67.91,38.74],[65.85,32.54],[70.89,30.86],[69.86,27.11],[77.21,24.66],[77.35,25.04],[79.68,24.27],[79.68,23.63],[81.22,23.11],[80.97,22.34],[82.13,21.94],[79.41,14.45],[76.31,15.48],[72.05,3.35],[73.99,2.69],[59.01,-39.68],[83.29,-48.21],[75.27,-71.59],[38.98,-59.06],[38.46,-60.61],[30.19,-57.65]]
    }
  ],
  parts: []
};

const design = {
  front: 41,
  ground: false,
  tone: { wall: '9c988a', roof: '7d7a70', trim: 'b0ac9e', base: '827e72' },
  mat: { wall: 'concrete_plain' },
  masses: [
    { of: 'plan', h: 13, face: 'blank', base: false, cornice: 'band', roof: { type: 'flat', parapet: 1 } },
    {
      of: { rect: [2,24,82,30,0] },
      y: 0.02,
      h: 27,
      face: 'blank',
      base: false,
      cornice: 'band',
      color: '9c988a',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [-28,26,16,28,0] },
      y: 0.02,
      h: 31,
      face: 'blank',
      base: false,
      cornice: 'band',
      color: 'a29e90',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [45,6,30,44,0] },
      y: 0.02,
      h: 41,
      face: 'blank',
      base: false,
      cornice: 'band',
      color: '97938a',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [30,31,58,28,0] },
      y: 0.02,
      h: 20,
      face: 'blank',
      base: false,
      cornice: 'band',
      color: 'a5a193',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [-52,8,30,42,0] },
      y: 0.02,
      h: 19,
      face: 'blank',
      base: false,
      cornice: 'band',
      color: '9c988a',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [8,-52,46,18,0] },
      y: 0.02,
      h: 17,
      face: 'blank',
      base: false,
      cornice: 'band',
      color: '9c988a',
      roof: { type: 'flat', parapet: 0.9 }
    }
  ],
  parts: [
    {
      t: 'turned',
      slot: 'wall',
      at: [-4,-2],
      n: 12,
      color: 'a6a294',
      far: 0,
      layers: [[0,19],[54,19],[56,19.4],[58.4,0.2]]
    },
    { t: 'turned', slot: 'wall', at: [-4,-2], n: 32, color: 'a6a294', layers: [[0,19],[54,19]], near: 1 },
    {
      t: 'turned',
      slot: 'wall',
      at: [-4,-2],
      n: 32,
      color: 'aca89a',
      layers: [[54,19.6],[55.6,19.6],[56.2,18.4],[58,10],[58.6,0.2]],
      near: 1
    },
    { t: 'turned', slot: 'trim', at: [-4,-2], n: 32, color: '8a867a', layers: [[30,19.12],[30.3,19.12]], near: 1 },
    { t: 'turned', slot: 'trim', at: [-4,-2], n: 32, color: '8a867a', layers: [[38,19.12],[38.3,19.12]], near: 1 },
    { t: 'turned', slot: 'trim', at: [-4,-2], n: 32, color: '8a867a', layers: [[46,19.12],[46.3,19.12]], near: 1 },
    { t: 'box', at: [5,0,17.2], size: [4.4,61,3], color: 'b8b4a6', slot: 'trim' },
    { t: 'box', at: [5,30,18.85], size: [4.8,0.45,0.5], color: '6e6a60', slot: 'trim', near: 1 },
    { t: 'box', at: [5,32.6,18.85], size: [4.8,0.45,0.5], color: '6e6a60', slot: 'trim', near: 1 },
    { t: 'box', at: [5,35.2,18.85], size: [4.8,0.45,0.5], color: '6e6a60', slot: 'trim', near: 1 },
    { t: 'box', at: [5,37.8,18.85], size: [4.8,0.45,0.5], color: '6e6a60', slot: 'trim', near: 1 },
    { t: 'box', at: [5,40.4,18.85], size: [4.8,0.45,0.5], color: '6e6a60', slot: 'trim', near: 1 },
    { t: 'box', at: [5,43,18.85], size: [4.8,0.45,0.5], color: '6e6a60', slot: 'trim', near: 1 },
    { t: 'box', at: [5,45.6,18.85], size: [4.8,0.45,0.5], color: '6e6a60', slot: 'trim', near: 1 },
    { t: 'box', at: [5,48.2,18.85], size: [4.8,0.45,0.5], color: '6e6a60', slot: 'trim', near: 1 },
    { t: 'box', at: [5,50.8,18.85], size: [4.8,0.45,0.5], color: '6e6a60', slot: 'trim', near: 1 },
    { t: 'box', at: [5,53.4,18.85], size: [4.8,0.45,0.5], color: '6e6a60', slot: 'trim', near: 1 },
    { t: 'box', at: [5,56,18.85], size: [4.8,0.45,0.5], color: '6e6a60', slot: 'trim', near: 1 },
    { t: 'box', at: [5,58.6,18.85], size: [4.8,0.45,0.5], color: '6e6a60', slot: 'trim', near: 1 },
    {
      t: 'rods',
      color: '5a5a56',
      lines: [
        [[-20,55,-2],[-20,63,-2],0.12],
        [[-4,55,15],[-4,63,15],0.12],
        [[12,55,-14],[12,63,-14],0.12],
        [[-4,55,-20],[-4,63,-20],0.12],
        [[33,41,-14],[33,49,-14],0.12],
        [[57,41,-14],[57,49,-14],0.12],
        [[57,41,26],[57,49,26],0.12],
        [[33,41,26],[33,49,26],0.12],
        [[-30,27,36],[-30,36,36],0.1],
        [[-4,27,37],[-4,36,37],0.1],
        [[24,27,37],[24,36,37],0.1]
      ],
      near: 1
    },
    { t: 'door', at: [-14,45.2], deg: 0, w: 4, h: 4.6, color: '55584e' },
    { t: 'box', at: [10,9,45.1], size: [4,1.6,0.2], color: 'c8c4b4', slot: 'trim', near: 2 },
    { t: 'box', at: [24,9,45.1], size: [4,1.6,0.2], color: 'c8c4b4', slot: 'trim', near: 2 },
    { t: 'turned', slot: 'wall', at: [30.6,82], n: 16, color: '9c988a', layers: [[0,4.5],[9,4.5],[10,0.2]] }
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

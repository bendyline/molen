// Boekentoren: University library of Ghent by Henry van de Velde: a tall pale concrete book tower with narrow vertical window rows and a glazed belvedere on top, above low flat-roofed ranges round courtyards.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'boekentoren',
  title: 'Boekentoren',
  anchor: [3.72530947,51.04456727],
  heading: 1.975,
  description: 'University library of Ghent by Henry van de Velde: a tall pale concrete book tower with narrow vertical window rows and a glazed belvedere on top, above low flat-roofed ranges round courtyards.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-65.83,24.95],[-60.95,24.97],[-60.99,23.66],[-49.34,23.81],[-49.58,60.45],[-49.37,61.01],[-33.58,61.21],[-33.23,60.64],[-33.16,57.07],[34.46,57.18],[34.52,58.87],[60.45,58.91],[60.81,58.71],[60.89,49.88],[64.25,49.77],[67.05,38.02],[55.72,36.53],[55.58,37.67],[35.09,37.43],[35.06,9.26],[32.25,9.35],[32.64,-17.33],[41.67,-17.08],[42,-29.29],[43.32,-29.15],[43.38,-32.53],[47.71,-32.5],[48.04,-39.27],[43.9,-39.32],[44.1,-44.59],[43.72,-44.57],[43.84,-46.46],[43.48,-46.45],[43.42,-53.2],[43.99,-53.22],[43.93,-54.91],[44.3,-54.92],[44.14,-59.8],[24.96,-60.46],[24.81,-59.32],[-53.79,-61.68],[-53.97,-50.78],[-58.11,-50.83],[-66.23,2.42],[-55.66,3.75],[-55.38,-4.33],[-49.56,-4.35],[-47.71,-5.35],[-47.38,-6.3],[-47.43,-7.81],[-39.9,-7.5],[-40.34,6.97],[-48.79,6.9],[-49.51,7.86],[-66.01,8.61],[-66.38,9],[-66.41,24.4]],
      holes: [
        [[-49.61,-33.09],[-44.91,-32.87],[-44.57,-44.91],[-49.27,-45.12]],
        [[-32.92,47.85],[-6.24,47.87],[-6.21,21.58],[-32.69,21.74]],
        [[-27.74,7.48],[22.65,8.93],[23.35,-25.27],[-26.65,-26.56]],
        [[-28.16,-32.14],[-24.59,-32.07],[-24.11,-45.43],[-27.68,-45.49]],
        [[-2.41,44.74],[2.28,44.77],[2.17,35.94],[-2.33,36.09]],
        [[26.52,44.87],[31.4,44.7],[31.29,36.06],[26.6,36.03]],
        [[27.28,-25.6],[30.29,-25.7],[30.34,-35.1],[27.52,-35]]
      ]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'd9d7ce', trim: 'e6e4dc', roof: '6e7276', base: '9c9a92', glass: '2e3840', door: '3a342c' },
  mat: { wall: 'concrete_plain', trim: 'concrete_plain', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 9.5,
      floors: [4.6,4.9],
      face: { style: 'ribbon', bay: 3, h: 0.46, surround: 'none' },
      courtFace: { style: 'modern', bay: 3, w: 2.4, h: 0.6 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: {
        ring: [[26.87,-40.14],[41.97,-40.14],[41.97,-42.34],[44.17,-42.34],[44.17,-57.44],[41.97,-57.44],[41.97,-59.64],[26.87,-59.64],[26.87,-57.44],[24.67,-57.44],[24.67,-42.34],[26.87,-42.34]]
      },
      h: 52,
      floors: [9.5,3.27,3.27,3.27,3.27,3.27,3.27,3.27,3.27,3.27,3.27,3.27,3.27,3.27],
      face: { bay: 2.3, w: 1.15, h: 0.62, surround: 'none', sill: false, lights: [1,2], glass: '2e3840', rows: { "0": 'blank' } },
      pilasters: { bay: 2.3, w: 0.55, d: 0.34, y: 9.5, under: 0.2, caps: false },
      roof: { type: 'flat', parapet: 0.8 },
      y: 0.03
    },
    {
      of: {
        ring: [[28.22,-41.69],[40.62,-41.69],[40.62,-43.69],[42.62,-43.69],[42.62,-56.09],[40.62,-56.09],[40.62,-58.09],[28.22,-58.09],[28.22,-56.09],[26.22,-56.09],[26.22,-43.69],[28.22,-43.69]]
      },
      y: 52,
      h: 9.6,
      floors: 2,
      face: { style: 'curtain', bay: 2.6, frame: 'e6e4dc', glass: '3a4a56' },
      pilasters: { bay: 5.2, w: 0.9, d: 0.3, caps: false, under: -0.6 },
      cornice: 'band',
      base: false,
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: {
        ring: [[27.42,-40.89],[41.42,-40.89],[41.42,-42.89],[43.42,-42.89],[43.42,-56.89],[41.42,-56.89],[41.42,-58.89],[27.42,-58.89],[27.42,-56.89],[25.42,-56.89],[25.42,-42.89],[27.42,-42.89]]
      },
      y: 61.6,
      h: 0.8,
      floors: 1,
      face: 'blank',
      base: false,
      slot: 'trim',
      roof: { type: 'flat' }
    },
    {
      of: {
        ring: [[31.12,-45.39],[37.72,-45.39],[37.72,-46.59],[38.92,-46.59],[38.92,-53.19],[37.72,-53.19],[37.72,-54.39],[31.12,-54.39],[31.12,-53.19],[29.92,-53.19],[29.92,-46.59],[31.12,-46.59]]
      },
      y: 62.4,
      h: 3.6,
      floors: 1,
      face: { style: 'modern', bay: 2, w: 1.4, h: 0.6 },
      base: false,
      cornice: 'band',
      roof: { type: 'flat' }
    }
  ],
  parts: [{"t":"rods","color":"5a5c60","near":1,"lines":[[[34.42,66,-49.89],[34.42,70,-49.89],0.14]]}],
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

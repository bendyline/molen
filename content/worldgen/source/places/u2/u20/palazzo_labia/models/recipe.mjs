// Palazzo Labia: Baroque palace of white stone on Campo San Geremia in Venice, with two tall floors of arched windows and balconies under a row of small attic windows and a balustrade.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'palazzo_labia',
  title: 'Palazzo Labia',
  anchor: [12.32537731,45.44318778],
  heading: 63.435,
  description: 'Baroque palace of white stone on Campo San Geremia in Venice, with two tall floors of arched windows and balconies under a row of small attic windows and a balustrade.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[12.2,17.05],[28.88,16.48],[28.78,7.77],[30.94,7.68],[30.85,6.46],[30.57,6.55],[30.75,-0.85],[37.87,-0.57],[38.53,-12.66],[8.55,-15.93],[8.36,-14.62],[5.93,-14.9],[6.02,-15.56],[-30.24,-19.87],[-38.67,-19.4],[-37.73,-9.56],[-32.67,20.13]],
      holes: [
        [[-2.41,5.52],[8.55,5.62],[8.83,-5.72],[-2.22,-6.1]],
        [[-24.15,-11.9],[-23.77,-4.23],[-20.21,-4.32],[-20.5,-12.18]],
        [[-23.3,2.33],[-19.83,1.97],[-20.12,-1.23],[-23.49,-1.03]],
        [[-22.83,7.96],[-19.46,7.77],[-19.65,4.87],[-23.02,5.06]]
      ]
    }
  ],
  parts: []
};

const design = {
  front: 16,
  tone: { wall: 'e4ddcf', trim: 'f1ece0', base: 'c9c0ae', roof: '9a6a50', glass: '3b4450', door: '3c2a1e' },
  mat: { wall: 'stone_limestone', base: 'stone_ashlar', roof: 'tile_ceramic' },
  masses: [
    {
      of: 'plan',
      h: 23,
      floors: [3.4,2.8,6,6,3.6],
      base: { h: 1, out: 0.15 },
      courses: [2,3,4],
      cornice: 'classical',
      corniceScale: 1.2,
      face: {
        style: 'arched',
        bay: 3.6,
        w: 1.25,
        h: 0.66,
        sillAt: 0.14,
        surround: 'arch',
        rows: {
          "0": { head: 'flat', w: 1.1, h: 0.42, sillAt: 0.3, surround: 'flat' },
          "1": { head: 'flat', w: 1, h: 0.55, surround: 'flat' },
          "4": { head: 'flat', w: 1.05, h: 0.45, sillAt: 0.28, surround: 'flat' }
        }
      },
      courtFace: { style: 'arched', bay: 4.5 },
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'balustrade', edges: [16,0,15,12], y: 23.5 },
    { t: 'balcony', edge: 16, u: 0.04807692307692307, w: 2.1, depth: 0.6, y: 6.5 },
    { t: 'balcony', edge: 16, u: 0.04807692307692307, w: 2.1, depth: 0.5, y: 12.5 },
    { t: 'balcony', edge: 16, u: 0.14423076923076922, w: 2.1, depth: 0.6, y: 6.5 },
    { t: 'balcony', edge: 16, u: 0.14423076923076922, w: 2.1, depth: 0.5, y: 12.5 },
    { t: 'balcony', edge: 16, u: 0.24038461538461536, w: 2.1, depth: 0.6, y: 6.5 },
    { t: 'balcony', edge: 16, u: 0.24038461538461536, w: 2.1, depth: 0.5, y: 12.5 },
    { t: 'balcony', edge: 16, u: 0.3365384615384615, w: 2.1, depth: 0.6, y: 6.5 },
    { t: 'balcony', edge: 16, u: 0.3365384615384615, w: 2.1, depth: 0.5, y: 12.5 },
    { t: 'balcony', edge: 16, u: 0.43269230769230765, w: 2.1, depth: 0.6, y: 6.5 },
    { t: 'balcony', edge: 16, u: 0.43269230769230765, w: 2.1, depth: 0.5, y: 12.5 },
    { t: 'balcony', edge: 16, u: 0.9134615384615384, w: 2.1, depth: 0.6, y: 6.5 },
    { t: 'balcony', edge: 16, u: 0.9134615384615384, w: 2.1, depth: 0.5, y: 12.5 },
    { t: 'balcony', edge: 16, u: 0.67, w: 14, depth: 0.9, y: 6.5 },
    { t: 'balcony', edge: 16, u: 0.67, w: 14, depth: 0.8, y: 12.5 },
    { t: 'portal', edge: 16, u: 0.71, w: 4.2, h: 5.6, d: 0.45, doorW: 2.4, doorH: 4.4, head: 'round', color: 'ddd6c6' },
    { t: 'flag', at: [-28,18], y: 23, h: 8 }
  ],
  bury: 1.05
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

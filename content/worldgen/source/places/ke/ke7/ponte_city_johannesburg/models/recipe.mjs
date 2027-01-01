// Ponte City: Ponte City in Johannesburg: a 173 m hollow concrete cylinder of flats with dark window bands, a great lit advertising crown and a curved parking podium.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ponte_city_johannesburg',
  title: 'Ponte City',
  anchor: [28.0571631,-26.1905785],
  heading: -5.7,
  description: 'Ponte City in Johannesburg: a 173 m hollow concrete cylinder of flats with dark window bands, a great lit advertising crown and a curved parking podium.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-19.64,9.04],[-13.66,16.64],[-5.21,20.99],[4.47,21.14],[13.21,17.17],[19.34,9.7],[21.61,0.5],[19.58,-8.86],[13.9,-16.69],[5.15,-20.79],[-4.52,-20.95],[-13,-16.96],[-21.67,-0.31]],
      holes: [
        [[-13.93,-4.93],[-14.67,2.54],[-11.34,9.6],[-5.03,13.73],[2.44,14.47],[9.5,11.14],[13.64,4.82],[14.38,-2.64],[11.02,-9.44],[4.73,-13.84],[-2.76,-14.32],[-6.36,-13.33]]
      ]
    },
    {
      ring: [[-43.81,38.13],[3.57,38.28],[10.66,37.37],[17.11,34.79],[29.75,26.9],[37.42,14.74],[40.72,0.53],[38.88,-13.39],[32.61,-26.13],[27.68,-30.66],[15.68,-37.25],[2.46,-39.64],[0.38,-21.54],[9.84,-19.25],[17.04,-13.14],[21.02,-4.4],[20.86,5.28],[16.79,13.76],[8.92,19.7],[-2.76,23.38],[-43.66,23.07]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'a9a8a3', trim: 'bdbcb6', roof: '6f6f6c', base: '8b8984', glass: '29333c' },
  mat: { wall: 'concrete_plain', trim: 'concrete_plain' },
  masses: [
    {
      of: 'plan',
      h: 161,
      floors: 52,
      face: { style: 'modern', bay: 2.4, w: 1.75, h: 0.55, glass: '39434c', frame: '8a8c8e' },
      courtFace: { style: 'modern', bay: 2.4, w: 1.75, h: 0.55, glass: '39434c', frame: '8a8c8e' },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: 0.45,
      y: 161,
      h: 12,
      floors: 1,
      face: 'blank',
      color: '1f4f9a',
      cornice: 'band',
      corniceColor: 'd8d8d4',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: 'plan:1',
      h: 27,
      floors: 8,
      face: { style: 'ribbon', h: 0.45, glass: '22272b' },
      roof: { type: 'flat', parapet: 1 }
    }
  ],
  parts: [
    { t: 'fins', mass: 0, edges: 'all', bay: 4.8, d: 0.42, w: 0.3, y: 6, h: 155, color: 'b9b7b1', near: 2 },
    { t: 'bands', mass: 1, ys: [2.2,9.4], h: 0.7, out: 0.14, color: 'e8e8e4' }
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

// Sendai City Tomizawa Site Museum: The buried forest museum: a smooth oval drum of grey concrete with panel joints, and a low sloping concrete name wall at the approach.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sendai_city_tomizawa_site_museum',
  title: 'Sendai City Tomizawa Site Museum',
  anchor: [140.87256201,38.2227878],
  heading: -33.69,
  description: 'The buried forest museum: a smooth oval drum of grey concrete with panel joints, and a low sloping concrete name wall at the approach.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-19.67,-10.16],[-22.6,-6.19],[-27.22,2.01],[-27.54,5.46],[-26.57,8.65],[-23.39,11.9],[-19.68,13.53],[-12.91,14.37],[-4.91,12.94],[4,10.15],[14.22,5.39],[21.38,0.58],[23.46,-1.7],[26.45,-6.18],[27.43,-8.93],[27.04,-10.87],[24.37,-13.21],[17.35,-14.52],[10.9,-14.58],[2.38,-13.21],[-3.47,-11.2],[-5.89,-9.7],[-7.57,-11.39],[-5.95,-12.56],[-7.51,-14.45],[-9.59,-13.02],[-11.09,-14.58],[-13.69,-12.37],[-15.18,-13.93]]
    }
  ],
  parts: []
};

const design = {
  front: 7,
  ground: false,
  tone: { wall: 'a9a9a4', trim: 'c2c2bc', roof: '8e908c', base: '7e7e78', glass: '3a464c', door: '34383a' },
  mat: { wall: 'concrete_panel', roof: 'membrane', trim: 'concrete_plain' },
  masses: [
    {
      of: 'plan',
      h: 10.5,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'band',
      corniceScale: 0.5,
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [2.6,5.2,7.8], h: 0.07, d: 0.03, color: '8a8a84' },
    {
      t: 'fins',
      mass: 0,
      edges: [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19],
      bay: 3.4,
      w: 0.07,
      d: 0.04,
      h: 10.4,
      color: '8f8f89',
      near: 2
    },
    { t: 'box', at: [-8,0,23], size: [11,1.3,0.8], color: 'b4b4ae' },
    { t: 'box', at: [-8,1.3,22.8], size: [11,0.45,0.4], color: 'a4a49e' },
    { t: 'sign', at: [-8,23.42], y: 0.55, h: 0.55, text: 'TOMIZAWA SITE MUSEUM', color: '2c2e30', w: 9.5 }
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

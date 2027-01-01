// Temple Bar Gallery and Studios: Temple Bar Gallery and Studios in Dublin: a white rendered corner block with a tall dark-framed glazed bay wrapping the corner above a black ground floor, large dark windows along Temple Bar and the gallery name beside the corner.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'temple_bar_gallery_and_studios',
  title: 'Temple Bar Gallery and Studios',
  anchor: [-6.26392191,53.34572476],
  heading: -5.44,
  description: 'Temple Bar Gallery and Studios in Dublin: a white rendered corner block with a tall dark-framed glazed bay wrapping the corner above a black ground floor, large dark windows along Temple Bar and the gallery name beside the corner.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-28.37,5.27],[-20.79,4.57],[-6.16,5.24],[4.44,4.82],[4.91,14.89],[29.96,15.13],[30.33,-5.78],[24.56,-5.26],[24.53,-14.39],[2.56,-11.12],[2.63,-10.04],[-7.17,-8.64],[-7.42,-9.74],[-30.32,-6.19]]
    }
  ],
  parts: []
};

const design = {
  front: 4,
  tone: { wall: 'd9d6cc', trim: 'bdbab0', roof: '6c6c6a', base: '2c2c2e', door: '2a2a2c', glass: '39454e' },
  mat: { wall: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 13.6,
      floors: [4.2,3.2,3.2,3],
      face: {
        style: 'modern',
        bay: 4.4,
        w: 2.4,
        h: 0.6,
        sillAt: 0.24,
        lights: [3,2],
        frame: '33353a',
        rows: { "0": { style: 'shop', bay: 4.4, frame: '222224' } }
      },
      faces: { "4": 'blank', "5": 'blank' },
      cornice: 'band',
      corniceColor: '55565a',
      roof: { type: 'flat', parapet: 0.8, coping: '55565a' }
    },
    {
      of: { rect: [29.1,9.8,3,11.6,0] },
      y: 4.4,
      h: 7.8,
      floors: 2,
      base: false,
      color: '33353a',
      face: { style: 'curtain', bay: 1.9, glass: '46545e', frame: '2a2c30' },
      cornice: 'band',
      corniceColor: '33353a',
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: { rect: [17,5,17,12,0] },
      y: 13.6,
      h: 2.8,
      floors: 1,
      base: false,
      face: { style: 'modern', bay: 4.4, w: 2.4, h: 0.6, sillAt: 0.24, lights: [3,2], frame: '33353a' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'box', at: [10,4.6,15.08], size: [4.5,6.8,0.12], color: '33353a' },
    {
      t: 'window',
      at: [10,15.18],
      deg: 0,
      y: 4.9,
      w: 3.9,
      h: 2.8,
      head: 'flat',
      surround: 'none',
      lights: [3,2],
      frame: '4a4c52'
    },
    {
      t: 'window',
      at: [10,15.18],
      deg: 0,
      y: 8.3,
      w: 3.9,
      h: 2.8,
      head: 'flat',
      surround: 'none',
      lights: [3,2],
      frame: '4a4c52'
    },
    { t: 'box', at: [17.2,4.6,15.08], size: [4.5,6.8,0.12], color: '33353a' },
    {
      t: 'window',
      at: [17.2,15.18],
      deg: 0,
      y: 4.9,
      w: 3.9,
      h: 2.8,
      head: 'flat',
      surround: 'none',
      lights: [3,2],
      frame: '4a4c52'
    },
    {
      t: 'window',
      at: [17.2,15.18],
      deg: 0,
      y: 8.3,
      w: 3.9,
      h: 2.8,
      head: 'flat',
      surround: 'none',
      lights: [3,2],
      frame: '4a4c52'
    },
    { t: 'box', at: [24,4.6,15.08], size: [4.5,6.8,0.12], color: '33353a' },
    {
      t: 'window',
      at: [24,15.18],
      deg: 0,
      y: 4.9,
      w: 3.9,
      h: 2.8,
      head: 'flat',
      surround: 'none',
      lights: [3,2],
      frame: '4a4c52'
    },
    {
      t: 'window',
      at: [24,15.18],
      deg: 0,
      y: 8.3,
      w: 3.9,
      h: 2.8,
      head: 'flat',
      surround: 'none',
      lights: [3,2],
      frame: '4a4c52'
    },
    { t: 'box', at: [8,0,15.1], size: [4.4,3.5,0.16], color: '232325' },
    { t: 'box', at: [13.2,0,15.1], size: [4.4,3.5,0.16], color: '232325' },
    { t: 'box', at: [18.4,0,15.1], size: [4.4,3.5,0.16], color: '232325' },
    {
      t: 'window',
      at: [8,15.24],
      deg: 0,
      y: 0.5,
      w: 3.8,
      h: 2.6,
      head: 'flat',
      surround: 'none',
      lights: [3,1],
      frame: '303032'
    },
    {
      t: 'window',
      at: [13.2,15.24],
      deg: 0,
      y: 0.5,
      w: 3.8,
      h: 2.6,
      head: 'flat',
      surround: 'none',
      lights: [3,1],
      frame: '303032'
    },
    {
      t: 'window',
      at: [18.4,15.24],
      deg: 0,
      y: 0.5,
      w: 3.8,
      h: 2.6,
      head: 'flat',
      surround: 'none',
      lights: [3,1],
      frame: '303032'
    },
    { t: 'door', at: [24,15.06], deg: 0, w: 2.2, h: 3, color: '28282a' },
    {
      t: 'window',
      at: [30.29,-2.6],
      deg: -89,
      y: 5.2,
      w: 3,
      h: 2.3,
      head: 'flat',
      surround: 'none',
      lights: [3,2],
      frame: '33353a'
    },
    {
      t: 'window',
      at: [30.29,-2.6],
      deg: -89,
      y: 8.4,
      w: 3,
      h: 2.3,
      head: 'flat',
      surround: 'none',
      lights: [3,2],
      frame: '33353a'
    },
    {
      t: 'sign',
      text: 'TEMPLE BAR GALLERY + STUDIOS',
      at: [30.14,7.4],
      deg: -90,
      y: 3.35,
      h: 0.42,
      w: 10,
      color: '2a2a2c'
    },
    { t: 'box', at: [30.12,1.7,4.2], size: [0.12,1.2,1.6], color: 'd8b830', near: 1 },
    { t: 'box', at: [30.12,1.7,6.2], size: [0.12,1.2,1.6], color: 'd8b830', near: 1 },
    { t: 'box', at: [30.12,1.7,8.2], size: [0.12,1.2,1.6], color: 'd8b830', near: 1 },
    { t: 'door', at: [30.1,12.6], deg: -90, w: 1.8, h: 3, color: '28282a' },
    { t: 'door', at: [30.29,-2.4], deg: -89, w: 2.6, h: 3, color: '28282a' }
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

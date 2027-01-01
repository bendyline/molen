// Wilson Hotel: The Wilson Hotel of 1890 in Anacortes: a three-storey corner block painted red, with black storefronts under a pale belt, two rows of narrow windows, a tall arched window over the arched entrance, a corbelled brick cornice with a parapet, and a tan four-storey annex beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wilson_hotel',
  title: 'Wilson Hotel',
  anchor: [-122.6130236,48.5156174],
  heading: -0.013758,
  description: 'The Wilson Hotel of 1890 in Anacortes: a three-storey corner block painted red, with black storefronts under a pale belt, two rows of narrow windows, a tall arched window over the arched entrance, a corbelled brick cornice with a parapet, and a tan four-storey annex beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 5,
  ground: false,
  tone: { wall: '9a3a36', wall2: 'b49a72', trim: 'd8cfbe', roof: '625f5a', base: '6a2c2a', glass: '303c44', door: '2a2426' },
  mat: { wall: 'brick', wall2: 'brick', roof: 'membrane' },
  masses: [
    {
      of: {
        ring: [[2.86,-8.6],[4.64,-8.6],[4.45,10.58],[-1.09,10.39],[-1.29,15.33],[22.44,15.73],[22.84,-14.93],[2.86,-15.1]]
      },
      h: 12.6,
      floors: [4.6,4,4],
      face: {
        style: 'arched',
        bay: 2.2,
        w: 0.95,
        h: 0.68,
        head: 'round',
        surround: 'arch',
        trim: 'a8443c',
        frame: 'e4ded0',
        lights: [1,2],
        edge: 0.5,
        rows: {
          "0": {
            style: 'shop',
            bay: 3.4,
            w: 2.8,
            h: 0.78,
            head: 'flat',
            surround: 'flat',
            frame: '202226',
            glass: '283036',
            trim: '2a2a2e'
          },
          "1": {
            style: 'arched',
            bay: 2.2,
            w: 0.95,
            h: 0.68,
            head: 'segment',
            surround: 'hood',
            trim: 'b4564c',
            frame: 'e4ded0',
            lights: [1,2],
            edge: 0.5
          }
        }
      },
      faces: {
        "0": 'blank',
        "1": 'blank',
        "2": 'blank',
        "3": 'blank',
        "6": {
          style: 'arched',
          bay: 2.2,
          w: 0.95,
          h: 0.68,
          head: 'round',
          surround: 'arch',
          trim: 'a8443c',
          frame: 'e4ded0',
          lights: [1,2],
          edge: 0.5,
          rows: {
            "0": { style: 'shop', bay: 6.5, w: 1.5, h: 0.72, head: 'flat', surround: 'flat', frame: '202226', trim: '2a2a2e' },
            "1": {
              style: 'arched',
              bay: 2.2,
              w: 0.95,
              h: 0.68,
              head: 'segment',
              surround: 'hood',
              trim: 'b4564c',
              frame: 'e4ded0',
              lights: [1,2],
              edge: 0.5
            }
          }
        },
        "7": 'blank'
      },
      base: { h: 0.45, out: 0.08 },
      courses: [2],
      cornice: 'corbel',
      corniceColor: 'a2403a',
      dentils: true,
      roof: { type: 'flat', parapet: 1, coping: 'd8cfbe' }
    },
    {
      of: {
        ring: [[-22.45,-15.72],[2.86,-15.1],[2.86,-3.26],[-2.08,-3.46],[-2.08,0.1],[-7.62,0.1],[-7.82,8.01],[-22.85,7.62]]
      },
      h: 12.8,
      floors: [4,2.9,2.9,2.9],
      slot: 'wall2',
      face: {
        bay: 3.2,
        w: 1.1,
        h: 0.55,
        lights: [1,2],
        surround: 'flat',
        trim: 'cdb995',
        frame: '4a3a30',
        head: 'flat',
        rows: {
          "0": {
            style: 'shop',
            bay: 3.4,
            w: 2.8,
            h: 0.78,
            head: 'flat',
            surround: 'flat',
            frame: '202226',
            glass: '283036',
            trim: '2a2a2e'
          }
        }
      },
      base: { h: 0.4 },
      courses: [1],
      cornice: 'simple',
      corniceColor: 'c2ab82',
      roof: { type: 'flat', parapet: 0.7, coping: 'c2ab82' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'bands', ys: [4.45], h: 0.34, out: 0.2, edges: [4,5,6], color: 'd8cfbe' },
    { t: 'bands', ys: [11.5], h: 0.16, out: 0.12, edges: [5,6], color: 'a8443c', near: 1 },
    {
      t: 'boxes',
      color: 'a2403a',
      at: [[22.86,4.6,-14.65,0.34,7.3,0.55],[22.77,4.6,-8.4,0.34,7.3,0.55],[22.69,4.6,-1.6,0.34,7.3,0.55],[22.64,4.6,2.2,0.34,7.3,0.55],[22.55,4.6,8.6,0.34,7.3,0.55],[22.46,4.6,15.4,0.34,7.3,0.55],[3.1,4.6,-15.12,0.55,7.3,0.34],[9,4.6,-15.07,0.55,7.3,0.34],[17,4.6,-15,0.55,7.3,0.34],[22.6,4.6,-14.95,0.55,7.3,0.34]]
    },
    {
      t: 'boxes',
      color: 'a2403a',
      at: [[22.84,0,-14.65,0.5,4.4,0.8],[22.75,0,-8.4,0.5,4.4,0.8],[22.67,0,-1.6,0.5,4.4,0.8],[22.62,0,2.2,0.5,4.4,0.8],[22.53,0,8.6,0.5,4.4,0.8],[22.44,0,15.4,0.5,4.4,0.8],[3.1,0,-15.1,0.8,4.4,0.5],[9,0,-15.05,0.8,4.4,0.5],[17,0,-14.98,0.8,4.4,0.5],[22.6,0,-14.93,0.8,4.4,0.5]]
    },
    {
      t: 'boxes',
      color: 'a2403a',
      at: [[22.74,13.4,-14.65,0.6,0.75,0.75],[22.65,13.4,-8.4,0.6,0.75,0.75],[22.57,13.4,-1.6,0.6,0.75,0.75],[22.52,13.4,2.2,0.6,0.75,0.75],[22.43,13.4,8.6,0.6,0.75,0.75],[22.34,13.4,15.4,0.6,0.75,0.75],[3.1,13.4,-15,0.75,0.75,0.6],[9,13.4,-14.95,0.75,0.75,0.6],[17,13.4,-14.88,0.75,0.75,0.6],[22.6,13.4,-14.83,0.75,0.75,0.6]]
    },
    {
      t: 'window',
      mass: 0,
      edge: 5,
      u: 0.38,
      y: 8.75,
      w: 2.3,
      h: 3.3,
      head: 'round',
      surround: 'arch',
      trim: 'd8cfbe',
      frame: 'e4ded0',
      lights: [3,3]
    },
    { t: 'sign', mass: 0, edge: 5, u: 0.38, y: 7.85, text: '1890', h: 0.55, color: 'e8e2d4' },
    {
      t: 'door',
      mass: 0,
      edge: 5,
      u: 0.38,
      w: 2.3,
      h: 3.9,
      head: 'round',
      surround: 'arch',
      trim: 'd8cfbe',
      color: '2a2426',
      steps: 0
    },
    { t: 'door', mass: 0, edge: 6, u: 0.76, w: 1, h: 2.6, color: '55585c', surround: 'flat', steps: 0 }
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

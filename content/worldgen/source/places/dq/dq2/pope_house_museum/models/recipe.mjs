// Pope House Museum: The Pope House Museum in Raleigh, the 1900s home of Dr. Manassa T. Pope: a narrow two-storey red brick house with a gabled roof, an enclosed upper porch of yellow clapboard with a band of salmon-framed windows over brick piers at the street end, and a low rear addition.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'pope_house_museum',
  title: 'Pope House Museum',
  anchor: [-78.63823466,35.77370164],
  heading: 90,
  description: 'The Pope House Museum in Raleigh, the 1900s home of Dr. Manassa T. Pope: a narrow two-storey red brick house with a gabled roof, an enclosed upper porch of yellow clapboard with a band of salmon-framed windows over brick piers at the street end, and a low rear addition.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '95584a', trim: 'cf9270', roof: '5e6064', base: '7c4c40', door: '2a2224', glass: '333d45' },
  mat: { wall: 'brick', roof: 'shingle_asphalt' },
  masses: [
    {
      of: { rect: [-0.35,-0.8,7.1,12.2,0] },
      h: 6.1,
      floors: [3.2,2.9],
      face: {
        style: 'victorian',
        bay: 3.4,
        w: 0.95,
        h: 0.56,
        sillAt: 0.24,
        lights: [2,2],
        head: 'flat',
        surround: 'flat',
        frame: 'cf9270',
        trim: 'cf9270',
        edge: 0.8,
        rows: {
          "0": {
            style: 'victorian',
            bay: 3.4,
            w: 0.95,
            h: 0.56,
            sillAt: 0.24,
            lights: [2,2],
            head: 'segment',
            surround: 'hood',
            frame: 'cf9270',
            trim: '8a4a3c',
            edge: 0.8
          }
        }
      },
      faces: { "0": 'blank' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 30, dir: 90, over: 0.4, gableColor: '95584a', verge: 'board' }
    },
    {
      of: { rect: [-1.3,-7.7,4.6,1.9,0] },
      y: 0.02,
      h: 3.2,
      floors: 1,
      color: 'd5bc7c',
      face: {
        style: 'victorian',
        bay: 2,
        w: 0.95,
        h: 0.56,
        sillAt: 0.24,
        lights: [2,2],
        head: 'flat',
        surround: 'flat',
        frame: 'cf9270',
        trim: 'cf9270',
        edge: 0.8
      },
      cornice: 'eaves',
      roof: { type: 'shed', pitch: 18, down: -90 }
    },
    {
      of: { rect: [-0.35,6.85,7.1,3.1,0] },
      y: 0.02,
      h: 3.15,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.35,6.95,7.45,3.4,0] },
      y: 3.15,
      h: 2.85,
      floors: 1,
      base: false,
      color: 'd5bc7c',
      face: {
        style: 'georgian',
        bay: 1.32,
        w: 0.9,
        h: 0.5,
        sillAt: 0.42,
        lights: [2,3],
        surround: 'flat',
        frame: 'cf9270',
        trim: 'cf9270',
        edge: 0.2
      },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 22, over: 0.45 }
    }
  ],
  parts: [
    { t: 'door', at: [-2.2,8.42], deg: 0, w: 1.05, h: 2.6, color: '2a2224', surround: 'flat' },
    {
      t: 'window',
      head: 'flat',
      surround: 'none',
      at: [1.1,8.42],
      deg: 0,
      y: 0.9,
      w: 2.3,
      h: 1.6,
      lights: [3,2],
      frame: 'cf9270'
    },
    { t: 'box', at: [1.1,0.75,8.5], size: [2.5,2.1,0.1], color: '243650' },
    { t: 'sign', text: 'POPE HOUSE\nMUSEUM', at: [1.1,8.58], deg: 0, y: 1.75, h: 0.3, w: 2.2, color: 'e8d28a' },
    { t: 'box', at: [-3.55,0,8.5], size: [0.55,3.1,0.35], color: '8a4a3c' },
    { t: 'box', at: [-1.3,0,8.5], size: [0.55,3.1,0.35], color: '8a4a3c' },
    { t: 'box', at: [2.85,0,8.5], size: [0.55,3.1,0.35], color: '8a4a3c' },
    { t: 'box', at: [-0.35,3,8.6], size: [7.6,0.22,0.2], color: 'cf9270' },
    { t: 'chimneys', at: [[-0.35,-3.5,9.3,0.6,0.6]], color: '8a4a3c' }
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

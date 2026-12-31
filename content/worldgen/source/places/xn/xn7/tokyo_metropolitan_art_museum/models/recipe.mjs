// Tokyo Metropolitan Art Museum: The Tokyo Metropolitan Art Museum in Ueno Park by Kunio Maekawa: blocks faced with dark red-brown brick tile with few small windows and flat tops, a row of four stepped gallery blocks, and glazed entrances on an inner court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tokyo_metropolitan_art_museum',
  title: 'Tokyo Metropolitan Art Museum',
  anchor: [139.77304426,35.71717603],
  heading: 29.197,
  description: 'The Tokyo Metropolitan Art Museum in Ueno Park by Kunio Maekawa: blocks faced with dark red-brown brick tile with few small windows and flat tops, a row of four stepped gallery blocks, and glazed entrances on an inner court.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-4.56,-13.18],[-4.67,-32.27],[-10.75,-32.21],[-10.52,-34.28],[1.3,-34.51],[1.31,-29.51],[41.04,-29.5],[40.9,-37.2],[49.26,-37.14],[49.36,-25.53],[65.08,-25.72],[65.02,-50.68],[33.99,-50.55],[34.01,-45.56],[13.82,-45.39],[13.83,-49.84],[2.78,-49.77],[2.66,-44.99],[-29.24,-44.92],[-29.25,-49.92],[-56.91,-49.74],[-57.23,-51.78],[-64.9,-51.1],[-64.7,-34.83],[-62.81,-33.94],[-62.85,-30.04],[-59.48,-29.97],[-59.58,-22.7],[-56.54,-22.73],[-56.43,-13.08],[-50.56,-13.02],[-50.67,-10.73],[-53.17,-10.73],[-52.96,-1.4],[-49.92,-1.44],[-49.81,8.22],[-44.6,8.09],[-44.5,10.25],[-47.32,10.17],[-47.12,19.49],[-43.96,19.67],[-43.85,29.32],[-38.1,29.17],[-37.98,31.87],[-40.8,31.79],[-40.8,41.23],[-37.76,41.19],[-37.65,50.86],[14.44,50.63],[14.32,31.53],[5.21,31.63],[5.2,29.13],[8.03,29.21],[7.91,10.13],[-1.32,10],[-1.3,8.05],[2.28,7.99],[2.16,-11.1],[-7.16,-10.89],[-7.26,-13.06]]
    },
    {
      ring: [[35.04,38.28],[56.3,38.08],[56.23,31.99],[65.35,31.91],[65.01,0.98],[50.58,0.99],[50.4,-7.78],[34.24,-7.37]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 47,
  tone: { wall: '79483c', trim: 'a9a49a', roof: '6a6864', base: '6a5248', glass: '35444c', door: '3a3430' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 10.5,
      floors: 2,
      face: { style: 'modern', bay: 6.5, w: 1.5, h: 0.34 },
      faces: { "0": { style: 'curtain', bay: 2.6 }, "5": { style: 'curtain', bay: 2.6 }, "52": 'blank' },
      base: { h: 0.4, out: 0.08 },
      cornice: 'band',
      corniceColor: '8d6054',
      roof: { type: 'flat', parapet: 0.7, coping: true }
    },
    {
      of: { rect: [-31.5,39.6,15,15,0] },
      y: 0.02,
      h: 16,
      floors: 3,
      face: { style: 'slits', bay: 7, w: 0.9, h: 0.5, rows: { "0": 'blank', "1": 'blank' } },
      base: false,
      cornice: 'band',
      corniceColor: '8d6054',
      roof: { type: 'flat', parapet: 0.6, coping: true }
    },
    {
      of: { rect: [-34.8,18,15,15,0] },
      y: 0.02,
      h: 16.5,
      floors: 3,
      face: { style: 'slits', bay: 7, w: 0.9, h: 0.5, rows: { "0": 'blank', "1": 'blank' } },
      base: false,
      cornice: 'band',
      corniceColor: '8d6054',
      roof: { type: 'flat', parapet: 0.6, coping: true }
    },
    {
      of: { rect: [-41,-3,15,15,0] },
      y: 0.02,
      h: 17,
      floors: 3,
      face: { style: 'slits', bay: 7, w: 0.9, h: 0.5, rows: { "0": 'blank', "1": 'blank' } },
      base: false,
      cornice: 'band',
      corniceColor: '8d6054',
      roof: { type: 'flat', parapet: 0.6, coping: true }
    },
    {
      of: { rect: [-44.5,-23,15,15,0] },
      y: 0.02,
      h: 17.5,
      floors: 3,
      face: { style: 'slits', bay: 7, w: 0.9, h: 0.5, rows: { "0": 'blank', "1": 'blank' } },
      base: false,
      cornice: 'band',
      corniceColor: '8d6054',
      roof: { type: 'flat', parapet: 0.6, coping: true }
    },
    {
      of: 'plan:1',
      h: 11,
      floors: 2,
      face: { style: 'modern', bay: 6, w: 1.6, h: 0.4, rows: { "0": { style: 'curtain', bay: 2.6, h: 0.8 } } },
      cornice: 'band',
      corniceColor: '8d6054',
      roof: { type: 'flat', parapet: 0.7, coping: true }
    }
  ],
  parts: [
    { t: 'canopy', mass: 0, edge: 47, w: 18, depth: 1.6, y: 6.2, thick: 1.1, color: 'b5b0a6' },
    { t: 'sign', at: [50,38.7], text: 'TOKYO METROPOLITAN ART MUSEUM', h: 0.6, y: 4.6, w: 12, color: 'e4e0d8' }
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

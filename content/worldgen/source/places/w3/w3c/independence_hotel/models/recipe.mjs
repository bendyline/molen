// Independence Hotel: Independence Hotel in Sihanoukville: a white modernist hotel of stacked balcony floors on a seaside point, with a rounded end and a flat-roofed top storey.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'independence_hotel',
  title: 'Independence Hotel',
  anchor: [103.49519115,10.61731353],
  heading: 22.38,
  description: 'Independence Hotel in Sihanoukville: a white modernist hotel of stacked balcony floors on a seaside point, with a rounded end and a flat-roofed top storey.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-39.15,19.72],[-38.84,17.38],[-10.13,16.98],[-9.73,2.53],[12.29,2.03],[12.72,23.12],[49.17,23.02],[49.41,8.96],[52.18,7.19],[55.03,4.11],[56.35,0.39],[56.11,-3.31],[53.77,-7.43],[51.46,-9.97],[46.86,-11.89],[41.8,-11.07],[37.27,-6.66],[37.04,-23.4],[6.86,-22.71],[6.7,-6.14],[-0.93,-6.17],[-0.97,-9.33],[0.77,-9.73],[2.18,-10.94],[2.97,-14.44],[2.12,-17.27],[0.09,-18.33],[-2.41,-18.26],[-4.04,-17.59],[-5.65,-15.33],[-5.74,-12.44],[-4.57,-10.38],[-2.82,-9.2],[-2.78,-6.05],[-30.14,-6.2],[-29.49,-0.76],[-55.54,-0.83],[-56.42,20.17]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'f1eee6', trim: 'faf8f2', roof: 'c9c4b8', base: 'c7c0b0', glass: '33505a', door: '4a3a2a' },
  mat: { wall: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 22,
      floors: [4.2,3,3,3,3,3,2.8],
      face: { style: 'ribbon', h: 0.55, rows: { "0": { style: 'modern', bay: 4, w: 2.6, h: 0.7 } } },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [24,-4,16,22,0] },
      y: 22,
      h: 4,
      face: { style: 'ribbon', h: 0.6 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [24,-4,20,26,0] },
      y: 26.2,
      h: 0.5,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: 'faf8f2',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'bands', ys: [4.3,7.3,10.3,13.3,16.3,19.3], d: 0.9, h: 0.3 },
    { t: 'fins', edges: [1,5,33,35], y: 4.4, h: 17.4, bay: 4, w: 0.22, d: 0.9 },
    { t: 'canopy', edge: 3, w: 14, depth: 5, y: 4, thick: 0.4, posts: 4, r: 0.3 }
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

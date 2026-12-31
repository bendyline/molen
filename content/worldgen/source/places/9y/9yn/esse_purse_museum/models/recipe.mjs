// ESSE Purse Museum: The ESSE Purse Museum on South Main Street in Little Rock: a low white painted brick store with a white panel front over a black base, a wide window under a red soffit, a red ESSE sign and a black silhouette of a woman walking a dog on the side wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'esse_purse_museum',
  title: 'ESSE Purse Museum',
  anchor: [-92.27348422,34.73400044],
  heading: 10.784,
  description: 'The ESSE Purse Museum on South Main Street in Little Rock: a low white painted brick store with a white panel front over a black base, a wide window under a red soffit, a red ESSE sign and a black silhouette of a woman walking a dog on the side wall.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-21.44,-6.79],[-21.14,7.89],[21.46,7.27],[21.11,-7.65]]}], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e8e6e0', trim: 'eeece6', roof: '8a8780', base: '1c1c1e', glass: '39444c', door: '2a2a2c' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 4.8,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, coping: 'd8d6d0' }
    }
  ],
  parts: [
    { t: 'relief', mass: 0, edge: 0, w: 14.4, y: 0, h: 1, d: 0.08, color: '18181a' },
    { t: 'relief', mass: 0, edge: 0, w: 14.4, y: 1, h: 3.9, d: 0.05, color: 'f4f4f2' },
    { t: 'relief', mass: 0, edge: 0, u: 0.08, w: 0.05, y: 1, h: 3.9, d: 0.08, color: 'c8c8c4' },
    { t: 'relief', mass: 0, edge: 0, u: 0.22, w: 0.05, y: 1, h: 3.9, d: 0.08, color: 'c8c8c4' },
    { t: 'relief', mass: 0, edge: 0, u: 0.36, w: 0.05, y: 1, h: 3.9, d: 0.08, color: 'c8c8c4' },
    { t: 'relief', mass: 0, edge: 0, u: 0.5, w: 0.05, y: 1, h: 3.9, d: 0.08, color: 'c8c8c4' },
    { t: 'relief', mass: 0, edge: 0, u: 0.64, w: 0.05, y: 1, h: 3.9, d: 0.08, color: 'c8c8c4' },
    { t: 'relief', mass: 0, edge: 0, u: 0.78, w: 0.05, y: 1, h: 3.9, d: 0.08, color: 'c8c8c4' },
    { t: 'relief', mass: 0, edge: 0, u: 0.92, w: 0.05, y: 1, h: 3.9, d: 0.08, color: 'c8c8c4' },
    { t: 'relief', mass: 0, edge: 0, u: 0.55, w: 6.4, y: 0.5, h: 2.9, d: 0.1, color: '2c363e' },
    { t: 'relief', mass: 0, edge: 0, u: 0.55, w: 6.8, y: 3.4, h: 0.5, d: 1, color: 'b02c26' },
    { t: 'relief', mass: 0, edge: 0, u: 0.55, w: 6, y: 1.05, h: 0.4, d: 0.35, color: '4a6a3a' },
    { t: 'relief', mass: 0, edge: 0, u: 0.42, w: 0.08, y: 0.5, h: 2.9, d: 0.14, color: 'd8d8d6' },
    { t: 'relief', mass: 0, edge: 0, u: 0.55, w: 0.08, y: 0.5, h: 2.9, d: 0.14, color: 'd8d8d6' },
    { t: 'relief', mass: 0, edge: 0, u: 0.68, w: 0.08, y: 0.5, h: 2.9, d: 0.14, color: 'd8d8d6' },
    { t: 'door', mass: 0, edge: 0, u: 0.86, w: 1.4, h: 2.7, color: '2a2a2c' },
    { t: 'relief', mass: 0, edge: 0, x: 1.4, w: 0.01, y: 1.55, h: 0.6, d: 0.13, color: '161618' },
    { t: 'relief', mass: 0, edge: 0, x: 2.02, w: 0.14, y: 1.55, h: 0.6, d: 0.13, color: '161618' },
    { t: 'relief', mass: 0, edge: 0, x: 2.2199999999999998, w: 0.14, y: 1.55, h: 0.6, d: 0.13, color: '161618' },
    { t: 'relief', mass: 0, edge: 0, x: 2.44, w: 0.14, y: 1.55, h: 0.6, d: 0.13, color: '161618' },
    { t: 'relief', mass: 0, edge: 0, x: 2.66, w: 0.14, y: 1.55, h: 0.6, d: 0.13, color: '161618' },
    { t: 'relief', mass: 0, edge: 0, x: 2.88, w: 0.14, y: 1.55, h: 0.6, d: 0.13, color: '161618' },
    { t: 'relief', mass: 0, edge: 0, x: 3.25, w: 0.14, y: 1.55, h: 0.6, d: 0.13, color: '161618' },
    { t: 'relief', mass: 0, edge: 0, u: 0.93, w: 1.8, y: 3.9, h: 1.1, d: 0.55, color: 'c02a24' },
    { t: 'relief', mass: 0, edge: 0, u: 0.93, w: 1.3, y: 4.25, h: 0.4, d: 0.6, color: 'f4f2ee' },
    {
      t: 'sheet',
      color: '161618',
      faces: [
        [[-13.4,0.5,-7.0396],[-11.2,0.5,-7.08624],[-12,2.4,-7.06928],[-12.6,2.5,-7.05656]],
        [[-12.6,2.4,-7.05656],[-12,2.4,-7.06928],[-11.7,3.6,-7.07564],[-12.5,3.6,-7.05868]],
        [[-12.45,3.75,-7.05974],[-12.05,3.65,-7.06822],[-11.75,3.9,-7.07458],[-11.85,4.3,-7.07246],[-12.3,4.35,-7.06292],[-12.55,4.1,-7.05762]],
        [[-12.4,3.4,-7.0608],[-12.3,3.15,-7.06292],[-14.2,2.75,-7.02264],[-14.2,2.9,-7.02264]],
        [[-14.2,2.9,-7.02264],[-14.2,2.8,-7.02264],[-17.6,2.05,-6.95056],[-17.6,2.15,-6.95056]],
        [[-18.4,1.7,-6.9336],[-17.4,1.25,-6.9548000000000005],[-15.2,1.45,-7.00144],[-15,2,-7.00568],[-16,2.25,-6.9844800000000005],[-17.6,2.15,-6.95056]],
        [[-18.4,1.7,-6.9336],[-17.8,2,-6.94632],[-18.5,2.75,-6.93148],[-18.9,2.6,-6.923]],
        [[-18.5,2.75,-6.93148],[-19.9,2.35,-6.9018],[-19.8,2.2,-6.90392],[-18.8,2.4,-6.92512]],
        [[-17.8,1.4,-6.94632],[-18.9,0.45,-6.923],[-18.65,0.4,-6.9283],[-17.4,1.3,-6.9548000000000005]],
        [[-17.2,1.35,-6.95904],[-17.6,0.4,-6.95056],[-17.35,0.4,-6.95586],[-16.9,1.4,-6.9654]],
        [[-15.7,1.5,-6.99084],[-15.2,0.4,-7.00144],[-14.95,0.45,-7.00674],[-15.25,1.5,-7.00038]],
        [[-15.3,1.6,-6.99932],[-14,0.75,-7.02688],[-13.9,0.95,-7.029],[-15.1,1.95,-7.00356]]
      ]
    },
    { t: 'boxes', color: 'b8b6b0', slot: 'trim', at: [[-8,5.3,0,2,0.9,2],[6,5.3,-2,3,0.8,2]] }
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

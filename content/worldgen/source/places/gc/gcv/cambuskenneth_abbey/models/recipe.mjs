// Cambuskenneth Abbey: The free-standing bell tower of Cambuskenneth Abbey near Stirling: a tall square sandstone tower in three stages with paired lancet windows, flat corner buttresses, a battlemented parapet and a small stair turret rising at one corner.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cambuskenneth_abbey',
  title: 'Cambuskenneth Abbey',
  anchor: [-3.91814484,56.12346704],
  heading: 0,
  description: 'The free-standing bell tower of Cambuskenneth Abbey near Stirling: a tall square sandstone tower in three stages with paired lancet windows, flat corner buttresses, a battlemented parapet and a small stair turret rising at one corner.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '8e8270', trim: 'a89a82', base: '766c5c', glass: '26292c', door: '3a2c20' },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0,0.1,10,10.2,1] },
      h: 19.6,
      floors: [6.6,6,7],
      face: {
        style: 'lancet',
        bay: 3.6,
        w: 1.3,
        h: 0.66,
        n: 2,
        sillAt: 0.16,
        lights: [2,3],
        surround: 'arch',
        rows: {
          "0": { style: 'lancet', bay: 3.6, w: 0.7, h: 0.34, n: 1, sillAt: 0.16, lights: [2,3], surround: 'arch' },
          "1": { style: 'lancet', bay: 3.6, w: 0.9, h: 0.56, n: 2, sillAt: 0.16, lights: [2,3], surround: 'arch' }
        }
      },
      base: { h: 1.1, out: 0.3 },
      courses: [1,2],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.2, crenel: { w: 0.8, gap: 0.65, h: 0.55 }, coping: 'a89a82' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, w: 1.7, h: 3, head: 'pointed', hood: 'pediment' },
    { t: 'buttresses', mass: 0, edges: [0,1,2,3], n: 2, w: 1.1, d: 0.55, h: 18.6 },
    { t: 'turned', at: [-4.5,4.6], layers: [[0,1.35],[22.6,1.35],[22.8,1.6],[23.3,1.6]], n: 8, color: '8e8270' },
    { t: 'turned', at: [-4.5,4.6], layers: [[23.3,1.35],[25.8,0.05]], n: 8, color: 'a89a82' }
  ],
  bury: 1.15
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

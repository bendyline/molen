// PK Porthcurno: Eastern House at Porthcurno, the telegraph station of 1903 to 1904 that now holds the museum: a long white two-storey concrete building with flat roofs, seven tall bays with a sill band and a decorated cornice between two lower extensions. Drawn from the mapped outline, open lidar and the public listing text; no open photograph of the outside was found.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'pk_porthcurno',
  title: 'PK Porthcurno',
  anchor: [-5.6549656,50.0467366],
  heading: 0.732017,
  description: 'Eastern House at Porthcurno, the telegraph station of 1903 to 1904 that now holds the museum: a long white two-storey concrete building with flat roofs, seven tall bays with a sill band and a decorated cornice between two lower extensions. Drawn from the mapped outline, open lidar and the public listing text; no open photograph of the outside was found.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'eceae4', trim: 'f4f3ee', roof: '8d8f90', base: 'd6d3ca', glass: '34444f', door: '3a5a78' },
  mat: { wall: 'stucco', trim: 'stucco', roof: 'membrane', base: 'concrete_plain' },
  masses: [
    {
      of: { ring: [[-7.35,13.6],[7.25,13.6],[6.95,-14],[-7.05,-14]] },
      h: 8.9,
      floors: [3.9,5],
      face: { style: 'classical', n: 7, w: 1.5, h: 0.66, lights: [2,3], frame: 'f4f3ee', surround: 'none' },
      faces: { "0": 'blank', "2": 'blank' },
      base: { h: 0.45 },
      courses: true,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.55 }
    },
    {
      of: { ring: [[-7.05,-14],[6.95,-14],[6.7,-23.6],[-6.9,-24.2]] },
      h: 7.9,
      floors: [3.8,4.1],
      face: { style: 'classical', n: 2, w: 1.5, h: 0.62, lights: [2,3], frame: 'f4f3ee', surround: 'none' },
      faces: { "2": 'blank' },
      base: { h: 0.45 },
      courses: true,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { ring: [[-7.6,22.8],[7.5,23.5],[7.25,13.6],[-7.35,13.6]] },
      h: 7.9,
      floors: [3.7,4.2],
      face: { style: 'classical', n: 2, w: 1.25, h: 0.48, lights: [2,2], frame: 'f4f3ee', surround: 'none' },
      faces: { "0": { n: 3, w: 2.9, h: 0.5, lights: [4,2], surround: 'none' } },
      base: { h: 0.45 },
      courses: true,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 2, w: 2.2, h: 2.6, lights: [2,1], color: '34444f' },
    { t: 'door', mass: 0, edge: 1, u: 0.22, w: 1.4, h: 2.7, surround: true, hood: true },
    { t: 'door', mass: 0, edge: 1, u: 0.78, w: 1.4, h: 2.7, surround: true, hood: true },
    { t: 'box', at: [-3.2,9.4,-6], size: [2.6,1.5,3.4], color: 'd9d8d2' },
    { t: 'box', at: [2.8,9.4,6.5], size: [1.6,1.1,1.6], color: 'b9bcbc' }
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

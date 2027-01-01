// Norwegian Fishing Village Museum: The Norwegian Fishing Village Museum at Å in Lofoten: a red boarded boathouse with a broad dark gable roof edged in pale blue, three wide arched openings in the gable front and a loft hatch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'norwegian_fishing_village_museum',
  title: 'Norwegian Fishing Village Museum',
  anchor: [12.98205964,67.88137305],
  heading: 32.005,
  description: 'The Norwegian Fishing Village Museum at Å in Lofoten: a red boarded boathouse with a broad dark gable roof edged in pale blue, three wide arched openings in the gable front and a loft hatch.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[9.32,-7.45],[-9.77,-6.8],[-9.45,7.06],[9.68,6.51]]}], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: '9a3a30', trim: '6a9ab0', roof: '3c4046', base: '706a62', glass: '2e363c', door: '3a2420' },
  mat: { wall: 'wood_vertical', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 3.6,
      floors: 1,
      face: { style: 'cottage', bay: 3.4, w: 1, h: 0.4, frame: 'eeeae2', trim: 'eeeae2' },
      faces: { "3": 'blank' },
      base: { h: 0.3 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 33, dir: 0, gables: [1,3], over: 0.6, verge: 'board', gableColor: '9a3a30', maxGable: 18 }
    }
  ],
  parts: [
    { t: 'relief', mass: 0, edge: 3, u: 0.22, w: 3.7, y: 0, h: 3.15, d: 0.06, color: 'b4463a' },
    { t: 'door', mass: 0, edge: 3, u: 0.22, w: 3.1, h: 2.9, head: 'segment', color: '241a18' },
    { t: 'relief', mass: 0, edge: 3, u: 0.5, w: 3.7, y: 0, h: 3.15, d: 0.06, color: 'b4463a' },
    { t: 'door', mass: 0, edge: 3, u: 0.5, w: 3.1, h: 2.9, head: 'segment', color: '241a18' },
    { t: 'relief', mass: 0, edge: 3, u: 0.78, w: 3.7, y: 0, h: 3.15, d: 0.06, color: 'b4463a' },
    { t: 'door', mass: 0, edge: 3, u: 0.78, w: 3.1, h: 2.9, head: 'segment', color: '241a18' },
    { t: 'relief', mass: 0, edge: 3, w: 13.8, y: 3.35, h: 0.3, d: 0.12, color: 'b4463a' },
    { t: 'relief', mass: 0, edge: 3, w: 1.7, y: 4.1, h: 1.9, d: 0.12, color: '6a9ab0' },
    { t: 'relief', mass: 0, edge: 3, w: 1.4, y: 4.25, h: 1.6, d: 0.16, color: 'a8332c' },
    { t: 'box', at: [12.6,0,-7.6], size: [0.18,3,0.18], deg: 0, color: '5a4a40' },
    { t: 'box', at: [12.6,2.2,-7.6], size: [0.12,1.5,1.5], deg: 0, color: 'f0ece4' },
    { t: 'box', at: [12.68,2.55,-7.6], size: [0.04,0.8,0.8], deg: 0, color: 'b4322c' }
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

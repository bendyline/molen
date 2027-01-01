// Assateague Light: Assateague Light in Virginia: a tall conical brick tower in broad red and white bands with a black gallery and lantern, entered through a small red gabled house above the pine woods.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'assateague_light',
  title: 'Assateague Light',
  anchor: [-75.3560254,37.9111773],
  heading: 63.435,
  description: 'Assateague Light in Virginia: a tall conical brick tower in broad red and white bands with a black gallery and lantern, entered through a small red gabled house above the pine woods.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '96382f', trim: 'eeece5', roof: '45474b', base: '7a453a', glass: '303b43', door: 'e8e6df' },
  mat: { wall: 'brick', trim: 'wood_painted_lap', roof: 'slate', base: 'brick' },
  masses: [
    {
      of: { ring: [[4,-0.8],[7.8,5.3],[1.6,9.3],[-2.3,3.4],[0.3,4],[2.6,3],[3.5,1.9]] },
      h: 4.6,
      floors: 1,
      color: '96382f',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      corniceColor: 'eeece5',
      roof: { type: 'gable', pitch: 38, over: 0.3, color: '45474b', maxGable: 20 }
    },
    {
      of: { ring: [[4.5,0.3],[9,-2.8],[12.3,2.1],[7.7,5]] },
      h: 3,
      floors: 1,
      color: '96382f',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      corniceColor: 'eeece5',
      roof: { type: 'gable', pitch: 36, over: 0.3, color: '45474b', maxGable: 20 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 1, w: 1.3, h: 2.5 },
    {
      t: 'beacon',
      at: [0,0],
      h: 36.4,
      r: 4.5,
      top: 2.45,
      curve: 0,
      color: '9a382e',
      marks: [[5.2,10.4,"eeede7"],[15.6,20.8,"eeede7"],[26,31.2,"eeede7"]],
      door: false,
      windows: { n: 5, deg: [50,230], from: 9, to: 33.5, w: 0.6, h: 1, frame: false },
      gallery: { out: 0.95, style: 'brackets', color: '1f2125' },
      watch: { r: 2, h: 2.4, out: 0.4, color: '24262a' },
      lantern: { r: 1.6, h: 2.4, sill: 0.4, n: 10, color: '1f2125', roof: '1f2125', top: 'dome', rise: 1, ball: 0.35, vane: true }
    }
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

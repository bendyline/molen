// İsmet İnönü House Museum: The İsmet İnönü House Museum on Heybeliada: a white and rose painted island house of three storeys with a projecting gabled bay, pink window frames, white balcony rails and a low garden fence.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ismet_inonu_house_museum',
  title: 'İsmet İnönü House Museum',
  anchor: [29.0935156,40.87815054],
  heading: -65.225,
  description: 'The İsmet İnönü House Museum on Heybeliada: a white and rose painted island house of three storeys with a projecting gabled bay, pink window frames, white balcony rails and a low garden fence.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-9.39,-7.05],[-9.14,7.5],[9.36,7.17],[8.69,-7.2]]}],
  parts: [],
  ground: {
    x: -13.8,
    z: -11.6,
    step: 6,
    nx: 7,
    h: [1.9,0.9,-0.2,-1.2,-2.1,-2.9,-3.7,2.1,1.1,0.1,-1,-1.8,-2.7,-3.6,2.1,1.3,0.3,-0.8,-1.9,-2.8,-3.7,2.1,1.3,0.3,-0.9,-2,-2.9,-3.8,1.9,1,0.2,-1,-2.1,-3.2,-4.1]
  }
};

const design = {
  front: 2,
  tone: { wall: 'e9e0da', trim: 'cf8b8f', roof: '7a5a4e', base: 'b9aca2', glass: '3c444c', door: '6a3a30', wall2: 'e9e0da' },
  mat: { wall: 'wood_painted_lap', roof: 'tile_flat' },
  masses: [
    {
      of: 'plan',
      grow: -0.3,
      h: 9.6,
      floors: [3.2,3.2,3.2],
      face: { style: 'victorian', bay: 3.2, w: 1.2, h: 0.62, lights: [2,2], surround: 'flat', trim: 'cf8b8f', frame: 'f4f1ea' },
      courses: [1,2],
      cornice: 'eaves',
      corniceColor: 'f2eee8',
      quoins: 'cf8b8f',
      base: { h: 0.8, out: 0.1 },
      roof: { type: 'hip', pitch: 24, over: 0.7 }
    },
    {
      of: { rect: [8.9,3.6,2.4,6,0] },
      h: 11.8,
      y: 0.02,
      floors: [3.2,3.2,3.2,2.2],
      face: { style: 'victorian', bay: 2.6, w: 1.5, h: 0.62, lights: [2,2], surround: 'flat', trim: 'cf8b8f', frame: 'f4f1ea' },
      courses: [1,2,3],
      cornice: 'eaves',
      corniceColor: 'f2eee8',
      quoins: 'cf8b8f',
      roof: { type: 'gable', pitch: 25, dir: 0, over: 0.8, verge: 'board' }
    }
  ],
  parts: [
    { t: 'balcony', mass: 0, edge: 2, u: 0.75, w: 6.4, depth: 1.3, y: 3.3, color: 'f4f2ec' },
    { t: 'balcony', mass: 0, edge: 2, u: 0.75, w: 6.4, depth: 1.3, y: 6.5, color: 'f4f2ec' },
    { t: 'balcony', mass: 1, edge: 1, w: 4.4, depth: 0.6, y: 9.7, color: 'a9484c' },
    { t: 'relief', mass: 1, edge: 1, w: 5, y: 6.1, h: 0.55, d: 0.08, color: '5d7a68' },
    { t: 'relief', mass: 0, edge: 2, u: 0.74, w: 6.6, y: 6, h: 0.45, d: 0.08, color: '5d7a68' },
    { t: 'door', mass: 0, edge: 2, u: 0.75, w: 1.4, h: 2.6, head: 'round' },
    { t: 'wall', path: [[11.8,7],[11.8,-7]], thick: 0.3, h: 1.3, color: 'eeebe4' },
    { t: 'flag', at: [10.6,3.6], y: 5.5, h: 2.2, color: 'c4202c' }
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

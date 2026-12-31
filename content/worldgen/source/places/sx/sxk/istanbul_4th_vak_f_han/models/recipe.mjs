// Istanbul 4th Vakıf Han: Six-storey pale stone office block of the First National Architecture movement, with tall pointed and round arches, projecting bays, deep eaves and domed round corner towers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'istanbul_4th_vak_f_han',
  title: 'Istanbul 4th Vakıf Han',
  anchor: [28.97403714,41.01588921],
  heading: 22.38,
  description: 'Six-storey pale stone office block of the First National Architecture movement, with tall pointed and round arches, projecting bays, deep eaves and domed round corner towers.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[35.73,15.76],[37.62,-0.36],[35.78,-0.09],[36.74,-16.08],[-24.84,-16.55],[-25.88,0.45],[-36.56,-0.03],[-37.32,15.87]]
    }
  ],
  parts: [],
  ground: {
    x: -42.5,
    z: -21.7,
    step: 6,
    nx: 16,
    h: [-2.8,-2.7,-2.6,-2.4,-2.1,-1.7,-1.3,-0.9,-0.5,-0.1,0.2,0.5,0.7,0.8,0.9,0.9,-2.6,-2.5,-2.3,-2.1,-1.8,-1.5,-1.1,-0.7,-0.2,0.2,0.5,0.8,1,1.1,1.2,1.1,-2.3,-2.2,-2,-1.8,-1.6,-1.2,-0.9,-0.4,0,0.4,0.8,1.1,1.3,1.4,1.4,1.4,-2,-1.9,-1.8,-1.6,-1.3,-1,-0.6,-0.2,0.2,0.7,1,1.3,1.6,1.6,1.7,1.7,-1.8,-1.7,-1.6,-1.3,-1.1,-0.7,-0.3,0.1,0.5,0.9,1.3,1.6,1.8,1.9,1.9,1.9,-1.5,-1.4,-1.3,-1.1,-0.8,-0.4,0,0.4,0.8,1.2,1.6,1.8,2,2.2,2.2,2.1,-1.3,-1.2,-1,-0.8,-0.5,-0.1,0.3,0.7,1.1,1.5,1.9,2.2,2.3,2.4,2.4,2.4,-1,-0.9,-0.7,-0.5,-0.2,0.2,0.6,1,1.4,1.8,2.2,2.5,2.6,2.7,2.7,2.7,-0.7,-0.6,-0.4,-0.2,0.1,0.5,0.9,1.3,1.7,2.1,2.4,2.7,2.9,2.9,3,2.9]
  }
};

const design = {
  front: 7,
  tone: { wall: 'd5cfbf', trim: 'e3ddce', roof: '6a6258', base: 'bfb8a6', glass: '313942', door: '3f2c20' },
  mat: { wall: 'stone_limestone', roof: 'tile_ceramic', roof2: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 24,
      floors: [5,4.4,3.4,3.4,3.4,3.4],
      face: {
        style: 'arched',
        bay: 4.1,
        w: 2.1,
        h: 0.66,
        rows: {
          "0": { w: 3, h: 0.82 },
          "1": { w: 3, h: 0.78 },
          "2": { head: 'flat', w: 1.5, h: 0.6 },
          "3": { head: 'flat', w: 1.5, h: 0.6 },
          "4": { head: 'flat', w: 1.5, h: 0.6 },
          "5": { head: 'round', w: 1.8, h: 0.68 }
        }
      },
      courses: [2,5],
      cornice: 'corbel',
      pilasters: { bay: 8.2, w: 0.8, d: 0.25, edges: [7] },
      roof: { type: 'hip', pitch: 16, over: 1.1 }
    },
    {
      of: { circle: [32.6,12.2,4.4,16] },
      h: 27.6,
      floors: [5,4.4,3.4,3.4,3.4,3.4,3.6],
      face: { style: 'arched', bay: 3, w: 1.2, h: 0.62 },
      courses: [2,5,6],
      cornice: 'classical',
      roof: { type: 'dome', rise: 4.6, ribs: true, finial: 'ball', color: 'b9b7ae', slot: 'roof2' }
    },
    {
      of: { circle: [-33.4,12.4,3.8,16] },
      h: 27,
      floors: [5,4.4,3.4,3.4,3.4,3.4,3],
      face: { style: 'arched', bay: 2.8, w: 1.1, h: 0.62 },
      courses: [2,5,6],
      cornice: 'classical',
      roof: { type: 'dome', rise: 4, ribs: true, finial: 'ball', color: 'b9b7ae', slot: 'roof2' }
    }
  ],
  parts: [
    { t: 'bay', edge: 7, u: 0.18, w: 7, depth: 0.9, y: 9.4, h: 10.2, floors: 3, shape: 'box' },
    { t: 'bay', edge: 7, u: 0.5, w: 7, depth: 0.9, y: 9.4, h: 10.2, floors: 3, shape: 'box' },
    { t: 'bay', edge: 7, u: 0.82, w: 7, depth: 0.9, y: 9.4, h: 10.2, floors: 3, shape: 'box' },
    { t: 'relief', edge: 7, u: 0.5, y: 4.55, w: 70, h: 0.5, d: 0.5, color: 'e3ddce' }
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

// Schomburg Center for Research in Black Culture: The Schomburg Center for Research in Black Culture on Lenox Avenue at 135th Street in Harlem: a red brick library block with a long glazed ground floor and a ribbon of windows, a tall square brick shaft near the corner and a pale stone and glass corner pavilion.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'schomburg_center_for_research_in_black_culture',
  title: 'Schomburg Center for Research in Black Culture',
  anchor: [-73.94099095,40.81463851],
  heading: -60.524,
  description: 'The Schomburg Center for Research in Black Culture on Lenox Avenue at 135th Street in Harlem: a red brick library block with a long glazed ground floor and a ribbon of windows, a tall square brick shaft near the corner and a pale stone and glass corner pavilion.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 2,
  tone: { wall: '8a4f3f', trim: 'c9c6bc', roof: '6b6660', base: '6a5850', glass: '3e5661', door: '37444a' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: {
        ring: [[-21,15.3],[25.8,14.6],[27.5,9.8],[27.2,2.4],[29.9,-0.6],[29.25,-12.8],[-1.3,-12.1],[-4,-15.5],[-10.5,-15.2],[-10.4,1.1],[-21,3]]
      },
      h: 18.4,
      floors: [4.8,4,4.6,5],
      face: { style: 'ribbon', h: 0.52, frame: '555a5c' },
      faces: {
        "0": {
          style: 'ribbon',
          h: 0.52,
          frame: '555a5c',
          rows: { "0": { style: 'curtain', h: 0.82, bay: 2.4 }, "2": 'blank', "3": { style: 'slits', bay: 6.4, w: 0.5, h: 0.7 } }
        }
      },
      base: { h: 0.4, out: 0.06 },
      cornice: 'band',
      corniceColor: 'b9a996',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-25.4,9.3,9,12.6,0] },
      h: 11.6,
      floors: [4.6,3.5,3.5],
      color: 'c4c0b5',
      face: { style: 'curtain', bay: 2.2, frame: '6d7678' },
      faces: { "2": 'blank', "3": 'blank' },
      cornice: 'modern',
      base: false,
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [-18.4,12.9,5.4,5.6,0] },
      y: 0.02,
      h: 27,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'band',
      corniceColor: 'a5978a',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [8,-3,24,14,0] },
      y: 18.4,
      h: 3.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'band',
      corniceColor: 'a5978a',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    { t: 'canopy', mass: 0, edge: 0, x: 7, w: 10, depth: 2.6, y: 3.9, thick: 0.9, color: 'a8aaa8' },
    {
      t: 'sign',
      mass: 0,
      edge: 0,
      x: 18,
      text: 'SCHOMBURG CENTER\nFOR RESEARCH IN BLACK CULTURE',
      h: 0.8,
      y: 6.2,
      w: 20,
      color: 'f0eee6',
      board: '8a4f3f'
    },
    { t: 'box', near: 1, at: [-15.4,0.1,15.55], size: [2.4,3.2,0.14], color: '93a0a4' },
    { t: 'box', near: 1, at: [-12.6,0.1,15.55], size: [2.4,3.2,0.14], color: '93a0a4' },
    { t: 'box', near: 1, at: [10,6.4,15.6], size: [1.4,4.2,0.12], color: '5a3a6c' },
    { t: 'box', near: 1, at: [14,6.4,15.6], size: [1.4,4.2,0.12], color: '5a3a6c' },
    { t: 'box', near: 1, at: [18,6.4,15.6], size: [1.4,4.2,0.12], color: '5a3a6c' },
    { t: 'box', near: 1, at: [-30.15,5.2,9.3], size: [0.14,2.4,6], color: '6c2f55' }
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

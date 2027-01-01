// Hales Bar Dam: Hales Bar: only the powerhouse still stands, a long riverside hall with a blank concrete river end, a dark generator hall, a cream windowed hall and a taller block at the shore. Heights are estimated from the photographs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hales_bar_dam',
  title: 'Hales Bar Dam',
  anchor: [-85.5382809,35.04662658],
  heading: 21,
  description: 'Hales Bar: only the powerhouse still stands, a long riverside hall with a blank concrete river end, a dark generator hall, a cream windowed hall and a taller block at the shore. Heights are estimated from the photographs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  masses: [
    {
      of: { ring: [[-80.5,-8.1],[-50.5,-8.9],[-50,13.2],[-80,14]] },
      h: 20,
      face: 'blank',
      color: '85847c',
      roof: { type: 'flat', parapet: 1.2, color: '6e5444' },
      cornice: 'band',
      corniceColor: '7c5140',
      base: false
    },
    {
      of: { ring: [[-51.1,-8.4],[-8.6,-9.6],[-8,11.5],[-50.5,12.7]] },
      h: 19,
      floors: 1,
      color: '77766e',
      face: {
        style: 'modern',
        bay: 4.6,
        w: 2.4,
        h: 0.62,
        head: 'flat',
        lights: [2,4],
        glass: '3d464a',
        frame: '6a675c',
        sillAt: 0.25
      },
      roof: { type: 'flat', parapet: 0.9, color: '6e5444' },
      base: { h: 4, out: 0.6, color: '5f5e57' }
    },
    {
      of: { ring: [[-9.1,-10],[53.4,-11.7],[54,10.3],[-8.5,12.1]] },
      h: 18,
      floors: 3,
      color: 'b9ab8c',
      face: {
        style: 'modern',
        bay: 4.4,
        w: 2.2,
        h: 0.72,
        head: 'flat',
        lights: [2,4],
        glass: '3d464a',
        frame: '6a675c',
        sillAt: 0.14
      },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.1 },
      pilasters: { bay: 8.8, w: 0.9, d: 0.35, color: 'c4b698' },
      base: { h: 3, out: 0.7, color: '77746a' }
    },
    {
      of: { ring: [[52.9,-12.3],[83.4,-13.2],[84,10],[53.4,10.9]] },
      h: 27,
      floors: 5,
      color: 'ad9f82',
      face: {
        style: 'modern',
        bay: 5,
        w: 2.2,
        h: 0.55,
        head: 'flat',
        lights: [2,4],
        glass: '3d464a',
        frame: '6a675c',
        sillAt: 0.22
      },
      courses: [1,4],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.4 },
      base: { h: 3, out: 0.7, color: '77746a' }
    }
  ],
  parts: [
    { t: 'box', at: [-81.7,7,3], size: [2.6,3.4,7], deg: 1.6, color: '7a3a30' },
    { t: 'box', at: [-80.7,15.6,-3.4], size: [0.3,1.5,1], deg: 1.6, color: 'cfd6cf' },
    { t: 'box', at: [-80.6,15.6,-1.9], size: [0.3,1.5,1], deg: 1.6, color: 'cfd6cf' },
    { t: 'box', at: [-80.6,15.6,-0.4], size: [0.3,1.5,1], deg: 1.6, color: 'cfd6cf' },
    { t: 'box', at: [-80.6,15.6,1], size: [0.3,1.5,1], deg: 1.6, color: 'cfd6cf' },
    { t: 'box', at: [-80.5,15.6,2.5], size: [0.3,1.5,1], deg: 1.6, color: 'cfd6cf' },
    { t: 'box', at: [-80.4,15.6,5.2], size: [0.3,1.5,1], deg: 1.6, color: 'cfd6cf' },
    { t: 'box', at: [-80.4,15.6,6.6], size: [0.3,1.5,1], deg: 1.6, color: 'cfd6cf' },
    { t: 'box', at: [-80.3,15.6,8.1], size: [0.3,1.5,1], deg: 1.6, color: 'cfd6cf' }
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

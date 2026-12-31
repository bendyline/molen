// Wigmore Hall: London’s 1901 concert hall behind 36 Wigmore Street: a tan terracotta street front with rows of arched windows and a gable, an iron and glass canopy lettered Wigmore Hall on white columns, and the long brick hall running back to Welbeck Way.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wigmore_hall',
  title: 'Wigmore Hall',
  anchor: [-0.14831098,51.51683369],
  heading: 164.181,
  description: 'London’s 1901 concert hall behind 36 Wigmore Street: a tan terracotta street front with rows of arched windows and a gable, an iron and glass canopy lettered Wigmore Hall on white columns, and the long brick hall running back to Welbeck Way.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'b88a5c', trim: 'd0ab7c', roof: '6d6a64', base: 'a99a82', glass: '2f383e', door: '7d2b24' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: { rect: [-0.1,-23.7,13.8,14,0] },
      h: 17.5,
      floors: [4.6,3.8,3.2,3,2.9],
      face: 'blank',
      faces: {
        "2": {
          style: 'arched',
          bay: 2.9,
          w: 1.3,
          h: 0.62,
          head: 'segment',
          surround: 'arch',
          trim: 'd0ab7c',
          frame: 'e8e4d8',
          rows: {
            "0": 'blank',
            "2": { style: 'georgian', bay: 2.2, w: 1.4, h: 0.7, surround: 'flat', trim: 'd0ab7c', frame: 'e8e4d8' },
            "3": { style: 'arched', bay: 2.2, w: 1.1, h: 0.62, head: 'segment', surround: 'arch', trim: 'd0ab7c', frame: 'e8e4d8' }
          }
        }
      },
      base: false,
      courses: [1,2,4],
      cornice: 'classical',
      corniceColor: 'd0ab7c',
      dentils: true,
      roof: { type: 'gable', pitch: 37, dir: 90, gableColor: 'b88a5c', verge: 'coped' }
    },
    {
      of: { rect: [-0.1,7.5,13.7,46.4,0] },
      h: 11.5,
      floors: 1,
      color: '8f5a46',
      face: 'blank',
      base: false,
      roof: { type: 'gable', pitch: 24, over: 0.1, dir: 90, gableColor: '8f5a46' }
    }
  ],
  parts: [
    { t: 'box', at: [-0.1,0,-30.73], size: [13.8,4.6,0.14], color: 'd0ab7c' },
    { t: 'window', at: [-3.4,-30.84], deg: 180, y: 0.6, w: 5, h: 3.2, head: 'flat', lights: [4,3], frame: '2a2724' },
    { t: 'door', at: [3.3,-30.84], deg: 180, w: 2.6, h: 3.6, color: '3a2a22' },
    { t: 'box', at: [3.3,4.1,-32.25], size: [5.6,0.75,3], color: '23211f' },
    { t: 'sheet', faces: [[[6.1,4.85,-33.75],[0.5,4.85,-33.75],[0.5,5.9,-30.8],[6.1,5.9,-30.8]]], color: '9fb1b4' },
    { t: 'sign', at: [3.3,-33.77], deg: 180, y: 4.25, h: 0.45, text: 'WIGMORE HALL', color: 'e6dcc0', w: 5.2, d: 0.05 },
    { t: 'rods', color: 'e8e6de', lines: [[[1.1,0,-33.55],[1.1,4.1,-33.55],0.2],[[5.5,0,-33.55],[5.5,4.1,-33.55],0.2]] },
    {
      t: 'window',
      at: [-2.9,-30.78],
      deg: 180,
      y: 5.1,
      w: 2.6,
      h: 3,
      head: 'round',
      surround: 'arch',
      trim: 'd0ab7c',
      lights: [3,4],
      frame: 'e8e4d8'
    },
    {
      t: 'window',
      at: [2.7,-30.78],
      deg: 180,
      y: 5.9,
      w: 2.4,
      h: 2.4,
      head: 'round',
      surround: 'arch',
      trim: 'd0ab7c',
      lights: [3,3],
      frame: 'e8e4d8'
    },
    { t: 'window', at: [-1.5,-30.8], deg: 180, y: 18.2, w: 1.1, h: 1.7, head: 'round', trim: 'd0ab7c', frame: 'e8e4d8' },
    {
      t: 'window',
      at: [1.2999999999999998,-30.8],
      deg: 180,
      y: 18.2,
      w: 1.1,
      h: 1.7,
      head: 'round',
      trim: 'd0ab7c',
      frame: 'e8e4d8'
    },
    { t: 'finial', at: [-0.1,-30.5], y: 22.4, kind: 'spire', h: 1.6 },
    { t: 'door', at: [-1.7000000000000002,30.75], w: 1.6, h: 2.8, color: '7d2b24', head: 'round', surround: 'arch' },
    { t: 'door', at: [1.5,30.75], w: 1.6, h: 2.8, color: '7d2b24', head: 'round', surround: 'arch' }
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

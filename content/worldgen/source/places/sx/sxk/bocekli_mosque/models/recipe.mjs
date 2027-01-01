// Böcekli Mosque: Böcekli Mosque in Kadıköy: a low two-storey cream mosque with two rows of arched windows under a red tile hipped roof with deep eaves, and a free-standing pale yellow gateway with a pointed arch before it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bocekli_mosque',
  title: 'Böcekli Mosque',
  anchor: [29.08444631,40.97846642],
  heading: 147.26477373,
  description: 'Böcekli Mosque in Kadıköy: a low two-storey cream mosque with two rows of arched windows under a red tile hipped roof with deep eaves, and a free-standing pale yellow gateway with a pointed arch before it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[5.1,7.29],[7.65,7.07],[7.81,-10.26],[0.8,-10.2],[-7.23,-4.38],[-6.93,9.75],[5.39,10.17]]}],
  parts: []
};

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'd9d0b6', trim: 'ece5d2', roof: '9c5a42', base: 'a89d88', glass: '2f3336', door: '4a3a2c' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'plaster_lime' },
  masses: [
    {
      of: 'plan',
      h: 7.2,
      floors: [3.6,3.4],
      face: {
        style: 'arched',
        bay: 2.7,
        w: 1.25,
        h: 0.68,
        sillAt: 0.14,
        lights: [2,3],
        frame: 'eee8d8',
        surround: 'arch',
        rows: { "0": { style: 'islamic', bay: 2.7, w: 1.6, h: 0.66, sillAt: 0.14, head: 'pointed', lights: [3,3] } }
      },
      base: { h: 0.6, out: 0.1 },
      courses: true,
      cornice: 'none',
      roof: { type: 'hip', pitch: 22, over: 0.95 }
    }
  ],
  parts: [
    {
      t: 'gate',
      at: [11.6,0.5],
      deg: 90,
      w: 4.8,
      h: 4.9,
      thick: 0.9,
      color: 'ded29c',
      arches: [{"w":2.8,"h":3.9,"head":"pointed"}]
    },
    { t: 'box', at: [11.6,4.9,0.5], size: [1.1,0.25,5.1], color: 'c9bd86', deg: 0 },
    { t: 'wall', path: [[11.6,-10],[11.6,-2.2]], h: 0.9, thick: 0.35, color: 'ded29c' },
    {
      t: 'rods',
      color: '3a3d3c',
      lines: [
        [[11.6,2.1,-10],[11.6,2.1,-2.2],0.05],
        [[11.6,0.9,-9.75],[11.6,2.2,-9.75],0.03],
        [[11.6,0.9,-9.3],[11.6,2.2,-9.3],0.03],
        [[11.6,0.9,-8.85],[11.6,2.2,-8.85],0.03],
        [[11.6,0.9,-8.4],[11.6,2.2,-8.4],0.03],
        [[11.6,0.9,-7.95],[11.6,2.2,-7.95],0.03],
        [[11.6,0.9,-7.5],[11.6,2.2,-7.5],0.03],
        [[11.6,0.9,-7.05],[11.6,2.2,-7.05],0.03],
        [[11.6,0.9,-6.6],[11.6,2.2,-6.6],0.03],
        [[11.6,0.9,-6.15],[11.6,2.2,-6.15],0.03],
        [[11.6,0.9,-5.7],[11.6,2.2,-5.7],0.03],
        [[11.6,0.9,-5.25],[11.6,2.2,-5.25],0.03],
        [[11.6,0.9,-4.8],[11.6,2.2,-4.8],0.03],
        [[11.6,0.9,-4.35],[11.6,2.2,-4.35],0.03],
        [[11.6,0.9,-3.8999999999999995],[11.6,2.2,-3.8999999999999995],0.03],
        [[11.6,0.9,-3.45],[11.6,2.2,-3.45],0.03],
        [[11.6,0.9,-3],[11.6,2.2,-3],0.03],
        [[11.6,0.9,-2.55],[11.6,2.2,-2.55],0.03]
      ]
    },
    { t: 'wall', path: [[11.6,3],[11.6,9.6]], h: 0.9, thick: 0.35, color: 'ded29c' },
    {
      t: 'rods',
      color: '3a3d3c',
      lines: [
        [[11.6,2.1,3],[11.6,2.1,9.6],0.05],
        [[11.6,0.9,3.25],[11.6,2.2,3.25],0.03],
        [[11.6,0.9,3.7],[11.6,2.2,3.7],0.03],
        [[11.6,0.9,4.15],[11.6,2.2,4.15],0.03],
        [[11.6,0.9,4.6],[11.6,2.2,4.6],0.03],
        [[11.6,0.9,5.05],[11.6,2.2,5.05],0.03],
        [[11.6,0.9,5.5],[11.6,2.2,5.5],0.03],
        [[11.6,0.9,5.95],[11.6,2.2,5.95],0.03],
        [[11.6,0.9,6.4],[11.6,2.2,6.4],0.03],
        [[11.6,0.9,6.85],[11.6,2.2,6.85],0.03],
        [[11.6,0.9,7.3],[11.6,2.2,7.3],0.03],
        [[11.6,0.9,7.75],[11.6,2.2,7.75],0.03],
        [[11.6,0.9,8.2],[11.6,2.2,8.2],0.03],
        [[11.6,0.9,8.65],[11.6,2.2,8.65],0.03],
        [[11.6,0.9,9.100000000000001],[11.6,2.2,9.100000000000001],0.03]
      ]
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

// Miscou Island Lighthouse: Miscou Island Lighthouse in New Brunswick: a tall white shingled octagonal tower with red window frames, a red gallery and red domed lantern, held by long guy wires, with a small red-roofed white shed beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'miscou_island_lighthouse',
  title: 'Miscou Island Lighthouse',
  anchor: [-64.4929634,48.0092701],
  heading: -0.076772,
  description: 'Miscou Island Lighthouse in New Brunswick: a tall white shingled octagonal tower with red window frames, a red gallery and red domed lantern, held by long guy wires, with a small red-roofed white shed beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'f1f0eb', trim: 'eceae3', roof: '8c332c', base: 'aaa598', glass: '303c45', door: '8c332c' },
  mat: { wall: 'wood_painted_lap', trim: 'wood_painted_lap', roof: 'shingle_asphalt', base: 'concrete_plain' },
  masses: [
    {
      of: { ring: [[15.5,2.5],[16.5,-2.6],[8.6,-4],[7.8,0.9]] },
      h: 2.8,
      floors: 1,
      color: 'edebe4',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'a5352c' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 32, over: 0.3, color: '8c332c', maxGable: 20 }
    },
    {
      of: { ring: [[29.5,7.5],[37.6,7.8],[38,2.6],[29.7,2]] },
      h: 3.2,
      floors: 1,
      color: '4d4f50',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'f0efe9' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 32, over: 0.3, color: '8c332c', maxGable: 20 }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 19.8,
      r: 5,
      top: 2.65,
      n: 8,
      color: 'f1f0eb',
      door: { deg: 270, w: 1, h: 2.2 },
      windows: { n: 3, deg: 0, from: 5.5, to: 15.5, w: 0.8, h: 1.25, frame: 'a5352c' },
      gallery: { out: 0.6, style: 'plain', color: 'a5352c', deck: 'a5352c' },
      lantern: {
        r: 1.75,
        h: 2.1,
        sill: 0.8,
        n: 12,
        color: 'dedcd5',
        sillColor: 'a5352c',
        roof: 'a5352c',
        top: 'dome',
        rise: 1.3,
        vane: true,
        ball: 0.3
      }
    },
    {
      t: 'rods',
      color: '55585a',
      lines: [
        [[9.641814145298088,0,11.49066664678467],[2.1211991119655793,16,2.5279466622926274],0.07],
        [[-9.641814145298088,0,11.49066664678467],[-2.1211991119655793,16,2.5279466622926274],0.07],
        [[8.603646545265695,0,-12.287280664334874],[1.892802239958453,16,-2.703201746153672],0.07],
        [[-8.603646545265688,0,-12.28728066433488],[-1.8928022399584512,16,-2.7032017461536735],0.07]
      ]
    },
    {
      t: 'rods',
      color: 'b9bbbd',
      lines: [
        [[1.9,20,-0.5],[1.9,26.3,-0.5],0.06],
        [[1.5,24.6,-0.5],[2.4,24.6,-0.5],0.05],
        [[1.5,25.6,-0.5],[2.4,25.6,-0.5],0.05]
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

// New Brighton Lighthouse: New Brighton (Perch Rock) Lighthouse at the mouth of the Mersey: a gracefully waisted white granite tower with a dark weathered foot, a high door with a ladder, a white corbelled gallery and a red-capped lantern, standing alone on the foreshore.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'new_brighton_lighthouse',
  title: 'New Brighton Lighthouse',
  anchor: [-3.0423025,53.4443269],
  heading: 0,
  description: 'New Brighton (Perch Rock) Lighthouse at the mouth of the Mersey: a gracefully waisted white granite tower with a dark weathered foot, a high door with a ladder, a white corbelled gallery and a red-capped lantern, standing alone on the foreshore.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'f1f0ea', trim: 'eae8e1', roof: 'a93b2e', base: '4c4a44', glass: '33404a', door: '6b4a35' },
  mat: { wall: 'stone_granite', trim: 'stone_granite', base: 'stone_granite' },
  masses: [],
  parts: [
    { t: 'rock', at: [0,0], w: 14, d: 13, h: 0.9, shape: 'table', rough: 0.1, seed: 5, color: '5a5548' },
    {
      t: 'beacon',
      at: [0,0],
      h: 21.4,
      r: 3.75,
      top: 2.35,
      curve: 0.55,
      flare: 0.35,
      color: 'f2f1eb',
      marks: [[0,3.3,"4f4c44"]],
      door: { deg: 0, w: 1, h: 2.1, y: 5.4 },
      windows: { n: 3, deg: 0, from: 10, to: 18.6, w: 0.5, h: 0.85 },
      gallery: { out: 0.95, style: 'corbel', color: 'd9d7cf', deck: 'eae8e1' },
      watch: { r: 1.95, h: 1.4, out: 0.3, color: 'f2f1eb' },
      lantern: {
        r: 1.65,
        h: 2.1,
        sill: 0.35,
        n: 12,
        bars: 'diamond',
        color: '26282c',
        roof: 'a93b2e',
        sillColor: 'a93b2e',
        top: 'dome',
        rise: 1.35,
        vane: true
      }
    },
    {
      t: 'rods',
      color: '3a322c',
      lines: [
        [[-0.35,0.3,4.15],[-0.35,5.6,3.45],0.06],
        [[0.35,0.3,4.15],[0.35,5.6,3.45],0.06],
        [[-0.35,1,4.057547169811321],[0.35,1,4.057547169811321],0.035],
        [[-0.35,1.7,3.9650943396226417],[0.35,1.7,3.9650943396226417],0.035],
        [[-0.35,2.4,3.872641509433963],[0.35,2.4,3.872641509433963],0.035],
        [[-0.35,3.1,3.7801886792452835],[0.35,3.1,3.7801886792452835],0.035],
        [[-0.35,3.8,3.687735849056604],[0.35,3.8,3.687735849056604],0.035],
        [[-0.35,4.5,3.595283018867925],[0.35,4.5,3.595283018867925],0.035],
        [[-0.35,5.2,3.5028301886792454],[0.35,5.2,3.5028301886792454],0.035]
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

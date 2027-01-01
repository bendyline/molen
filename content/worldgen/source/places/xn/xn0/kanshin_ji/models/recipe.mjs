// Kanshin-ji: The Kondo of Kanshin-ji at Kawachinagano: a broad temple hall with vermilion posts, white plaster panels and lattice doors on a low stone platform, under a large gray tiled hip-and-gable roof with a red gable and a front porch over the steps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kanshin_ji',
  title: 'Kanshin-ji',
  anchor: [135.5985726,34.43737801],
  heading: -70.82099197,
  description: 'The Kondo of Kanshin-ji at Kawachinagano: a broad temple hall with vermilion posts, white plaster panels and lattice doors on a low stone platform, under a large gray tiled hip-and-gable roof with a red gable and a front porch over the steps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  eastern: 'jp',
  ground: false,
  tone: { wall: 'e2ddd0', trim: 'a4553c', roof: '62676c', base: 'a8a292', glass: '3a2e22', door: '5a3c2a' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'wood_painted_lap', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [1.7,-0.2,20.6,23,0] },
      y: 1.2,
      h: 5,
      floors: 1,
      face: { style: 'shoji', bay: 3.4, w: 2.2, h: 0.55, sillAt: 0.14, frame: '4a3426' },
      pilasters: { bay: 3.4, w: 0.36, d: 0.2, color: 'a4553c' },
      cornice: 'simple',
      corniceColor: 'a4553c',
      base: false,
      roof: {
        type: 'irimoya',
        pitch: 34,
        dir: 90,
        over: 3,
        lift: 1,
        gablet: 0.55,
        gableColor: 'a4553c',
        cap: '50545a',
        rafters: 'a4553c',
        brackets: 'a4553c'
      }
    }
  ],
  parts: [
    { t: 'box', at: [1.7,0,-0.2], size: [24.6,1.2,26.8], color: 'a8a292' },
    { t: 'balustrade', mass: 0, y: 0, h: 0.8, color: 'a4553c' },
    { t: 'bands', mass: 0, ys: [0.2,3.8], h: 0.3, d: 0.22, color: 'a4553c' },
    { t: 'colonnade', mass: 0, edge: 3, depth: 3.4, h: 4.4, bay: 3.6, r: 0.24, color: 'a4553c', beam: 0.4, rise: 1.2 },
    {
      t: 'boxes',
      at: [[-11.3,0,-0.2,0.5,1.2,7],[-11.8,0,-0.2,0.5,0.8999999999999999,7],[-12.3,0,-0.2,0.5,0.6,7],[-12.8,0,-0.2,0.5,0.30000000000000004,7]],
      color: 'b4ae9e'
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

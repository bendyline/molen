// Zora Neale Hurston Museum of Fine Arts: The Zora Neale Hurston National Museum of Fine Arts on Kennedy Boulevard in Eatonville: a small flat-fronted white stucco building with a plain parapet rising to a little step in the middle, glass double doors behind black iron gates and a long red name board.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'zora_neale_hurston_museum_of_fine_arts',
  title: 'Zora Neale Hurston Museum of Fine Arts',
  anchor: [-81.38204214,28.6185618],
  heading: 86.82,
  description: 'The Zora Neale Hurston National Museum of Fine Arts on Kennedy Boulevard in Eatonville: a small flat-fronted white stucco building with a plain parapet rising to a little step in the middle, glass double doors behind black iron gates and a long red name board.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[9.02,7.74],[9.6,-7.46],[-9.27,-7.98],[-9.55,1.98],[-1.95,2.15],[-1.98,7.39]]}], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'd8d3c2', trim: 'c8c2b0', roof: '8a8680', base: '9a948a', glass: '2c3840', door: '26292c' },
  mat: { wall: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 4.6,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.45, coping: true }
    }
  ],
  parts: [
    { t: 'box', at: [9.2,5,0.2], size: [0.4,0.32,2], color: 'd8d3c2' },
    { t: 'box', at: [9.2,5.32,0.2], size: [0.42,0.25,0.8], color: 'd8d3c2' },
    { t: 'door', edge: 0, u: 0.2, w: 2.3, h: 2.8, lights: [2,1], color: '2a2e32' },
    {
      t: 'rods',
      lines: [
        [[9.62,0,2.66],[9.62,2.7,2.66],0.035],
        [[9.62,0,3.023636363636364],[9.62,2.7,3.023636363636364],0.035],
        [[9.62,0,3.3872727272727277],[9.62,2.7,3.3872727272727277],0.035],
        [[9.62,0,5.9327272727272735],[9.62,2.7,5.9327272727272735],0.035],
        [[9.62,0,6.296363636363637],[9.62,2.7,6.296363636363637],0.035],
        [[9.62,0,6.66],[9.62,2.7,6.66],0.035]
      ],
      color: '1c1e20',
      near: 1
    },
    {
      t: 'window',
      edge: 0,
      u: 0.47,
      y: 1.5,
      w: 1.6,
      h: 0.55,
      head: 'flat',
      surround: 'flat',
      lights: [6,1],
      frame: 'd0ccbc'
    },
    { t: 'box', at: [9.462000000000002,2.95,-0.9639999999999995], size: [0.08,0.9,6.6], color: '8e2428' },
    {
      t: 'sign',
      at: [9.522,-0.9639999999999995],
      deg: -90,
      y: 3.05,
      h: 0.34,
      text: 'ZORA NEALE HURSTON\nNATIONAL MUSEUM OF FINE ARTS',
      color: 'f0ece0',
      w: 6.2
    },
    { t: 'box', at: [9.66,3.15,-5.9799999999999995], size: [0.08,1.35,2.3], color: 'e8e6dc' },
    {
      t: 'rods',
      lines: [[[9.74,4.1,-6.88],[9.74,4.1,-5.079999999999999],0.12],[[9.74,3.6,-6.88],[9.74,3.6,-5.579999999999999],0.08]],
      color: '5a4a48',
      near: 2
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

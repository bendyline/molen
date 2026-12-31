// Puente de los Peligros: Puente de los Peligros, Murcia: two broad stone vaults, a strong pointed central cutwater running up as a buttress, black iron lattice railing and lamp standards. Spans and rise are measured from photographs; the elevation model puts the river bed about 1 m below the deck, so the terrain hides most of the vaults until the channel is graded.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'puente_de_los_peligros',
  title: 'Puente de los Peligros',
  anchor: [-1.1315858,37.9827686],
  heading: 74.407,
  description: 'Puente de los Peligros, Murcia: two broad stone vaults, a strong pointed central cutwater running up as a buttress, black iron lattice railing and lamp standards. Spans and rise are measured from photographs; the elevation model puts the river bed about 1 m below the deck, so the terrain hides most of the vaults until the channel is graded.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  cornice: 'none',
  tone: { base: 'a8957a', wall: 'a8957a', trim: 'bcae95' },
  mat: { base: 'stone_sandstone', wall: 'stone_sandstone', trim: 'stone_sandstone' },
  masses: [],
  parts: [
    {
      t: 'archbridge',
      path: [[-24,0,0],[0,0.432,0],[24,0,0]],
      w: 10,
      drop: 13,
      spans: [[-11,17.4,7.2,1.25],[11,17.4,7.2,1.25]],
      ring: 0.85,
      course: { h: 0.35, out: 0.35 },
      pilasters: false,
      cutwaters: false,
      parapet: { style: 'rail', h: 1.15, bars: [0.12,0.55,1], every: 0.75, color: '262827' },
      deck: '74726e',
      walk: 1.9,
      walkColor: 'a8a298',
      lanes: 2
    },
    { t: 'box', at: [0,-12.3,-5.55], size: [3.4,12.2,1.1], deg: 0, color: 'b4a387' },
    { t: 'box', at: [0,-0.25,-5.65], size: [3.8,0.35,1.35], deg: 0, color: 'c3b69e' },
    { t: 'box', at: [0,0.35,-5.2], size: [1.3,1.55,1.1], deg: 0, color: 'bcae95' },
    {
      t: 'sheet',
      faces: [
        [[-2.6,-13,-5],[0,-13,-8.6],[0,-5.6,-8.6],[-2.6,-5.6,-5]],
        [[2.6,-13,-5],[0,-13,-8.6],[0,-5.6,-8.6],[2.6,-5.6,-5]],
        [[-2.6,-5.6,-5],[0,-5.6,-8.6],[0,-4.2,-5]],
        [[2.6,-5.6,-5],[0,-5.6,-8.6],[0,-4.2,-5]]
      ],
      color: 'a8957a',
      slot: 'wall'
    },
    {
      t: 'rods',
      lines: [[[0,0.432,-5.2],[0,4.032,-5.2],0.09],[[-0.45,3.532,-5.2],[0.45,3.532,-5.2],0.05]],
      color: '2c2d2c'
    },
    {
      t: 'boxes',
      at: [[-0.45,3.582,-5.2,0.26,0.38,0.26],[0.45,3.582,-5.2,0.26,0.38,0.26],[0,4.032,-5.2,0.3,0.42,0.3]],
      color: 'cfc8a8'
    },
    {
      t: 'rods',
      lines: [
        [[-22.6,0.025199999999999972,-4.8],[-22.6,3.6252,-4.8],0.09],
        [[-23.05,3.1252,-4.8],[-22.150000000000002,3.1252,-4.8],0.05]
      ],
      color: '2c2d2c'
    },
    {
      t: 'boxes',
      at: [[-23.05,3.1752,-4.8,0.26,0.38,0.26],[-22.150000000000002,3.1752,-4.8,0.26,0.38,0.26],[-22.6,3.6252,-4.8,0.3,0.42,0.3]],
      color: 'cfc8a8'
    },
    {
      t: 'rods',
      lines: [
        [[22.6,0.025199999999999945,-4.8],[22.6,3.6252,-4.8],0.09],
        [[22.150000000000002,3.1252,-4.8],[23.05,3.1252,-4.8],0.05]
      ],
      color: '2c2d2c'
    },
    {
      t: 'boxes',
      at: [[22.150000000000002,3.1752,-4.8,0.26,0.38,0.26],[23.05,3.1752,-4.8,0.26,0.38,0.26],[22.6,3.6252,-4.8,0.3,0.42,0.3]],
      color: 'cfc8a8'
    },
    { t: 'box', at: [0,-12.3,5.55], size: [3.4,12.2,1.1], deg: 0, color: 'b4a387' },
    { t: 'box', at: [0,-0.25,5.65], size: [3.8,0.35,1.35], deg: 0, color: 'c3b69e' },
    { t: 'box', at: [0,0.35,5.2], size: [1.3,1.55,1.1], deg: 0, color: 'bcae95' },
    {
      t: 'sheet',
      faces: [
        [[-2.6,-13,5],[0,-13,8.6],[0,-5.6,8.6],[-2.6,-5.6,5]],
        [[2.6,-13,5],[0,-13,8.6],[0,-5.6,8.6],[2.6,-5.6,5]],
        [[-2.6,-5.6,5],[0,-5.6,8.6],[0,-4.2,5]],
        [[2.6,-5.6,5],[0,-5.6,8.6],[0,-4.2,5]]
      ],
      color: 'a8957a',
      slot: 'wall'
    },
    { t: 'rods', lines: [[[0,0.432,5.2],[0,4.032,5.2],0.09],[[-0.45,3.532,5.2],[0.45,3.532,5.2],0.05]], color: '2c2d2c' },
    {
      t: 'boxes',
      at: [[-0.45,3.582,5.2,0.26,0.38,0.26],[0.45,3.582,5.2,0.26,0.38,0.26],[0,4.032,5.2,0.3,0.42,0.3]],
      color: 'cfc8a8'
    },
    {
      t: 'rods',
      lines: [
        [[-22.6,0.025199999999999972,4.8],[-22.6,3.6252,4.8],0.09],
        [[-23.05,3.1252,4.8],[-22.150000000000002,3.1252,4.8],0.05]
      ],
      color: '2c2d2c'
    },
    {
      t: 'boxes',
      at: [[-23.05,3.1752,4.8,0.26,0.38,0.26],[-22.150000000000002,3.1752,4.8,0.26,0.38,0.26],[-22.6,3.6252,4.8,0.3,0.42,0.3]],
      color: 'cfc8a8'
    },
    {
      t: 'rods',
      lines: [
        [[22.6,0.025199999999999945,4.8],[22.6,3.6252,4.8],0.09],
        [[22.150000000000002,3.1252,4.8],[23.05,3.1252,4.8],0.05]
      ],
      color: '2c2d2c'
    },
    {
      t: 'boxes',
      at: [[22.150000000000002,3.1752,4.8,0.26,0.38,0.26],[23.05,3.1752,4.8,0.26,0.38,0.26],[22.6,3.6252,4.8,0.3,0.42,0.3]],
      color: 'cfc8a8'
    }
  ],
  ground: false,
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

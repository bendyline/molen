// Caraffa Fine Arts Museum: Cordoba art museum: an old cream stone palace with a curved colonnade, joined to a new wing of pale concrete carrying long green glass boxes with diagonal braces.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'caraffa_fine_arts_museum',
  title: 'Caraffa Fine Arts Museum',
  anchor: [-64.18328611,-31.4284228],
  heading: 9.462,
  description: 'Cordoba art museum: an old cream stone palace with a curved colonnade, joined to a new wing of pale concrete carrying long green glass boxes with diagonal braces.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'd6c8a6', wall2: 'b4b0a8', trim: 'e2d8bc', roof: '9a9890', base: 'a99e88', glass: '86b4ac', door: '4a5a4a' },
  mat: { wall: 'stone_limestone', wall2: 'concrete_plain', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: {
        ring: [[-54.2,5.7],[-50.8,12.1],[-48.4,18.7],[-47.5,25.7],[-47.9,32.8],[-37.8,34.7],[-35.5,20.4],[-33,4],[-49,2.8]]
      },
      h: 13.5,
      floors: 1,
      face: 'blank',
      base: { h: 2.6, out: 0.25 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.6 }
    },
    {
      of: {
        ring: [[-33,-6.5],[-3.7,-13.8],[8.2,-35.2],[22.7,-27.3],[17,-16.5],[31.5,-8.6],[23.2,6.5],[14.6,1.5],[12.7,4.3],[54.2,27.1],[51.3,32.8],[46.1,29.8],[44,32.5],[8,12.9],[-10.6,-1.1],[-16.4,0.2],[-11.9,19.3],[-32.9,20.2],[-33,4]]
      },
      h: 5.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'modern', bay: 4, w: 2.6, h: 0.55 },
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-22,-1,32,16,0] },
      y: 8,
      h: 5.4,
      floors: 1,
      slot: 'trim',
      color: 'a8ccc4',
      face: { style: 'curtain', bay: 1.6, glass: '86b4ac', frame: 'cfe0da' },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-7,-16.5,26,15,0] },
      y: 12.6,
      h: 5.2,
      floors: 1,
      slot: 'trim',
      color: 'a8ccc4',
      face: { style: 'curtain', bay: 1.6, glass: '86b4ac', frame: 'cfe0da' },
      roof: { type: 'flat' }
    },
    { of: { rect: [-13,-2.5,6,9,0] }, y: 5.4, h: 2.6, floors: 1, slot: 'wall2', face: 'blank', roof: { type: 'flat' } },
    { of: { rect: [-4,-15.5,10,9,0] }, y: 5.4, h: 7.2, floors: 1, slot: 'wall2', face: 'blank', roof: { type: 'flat' } }
  ],
  parts: [
    { t: 'column', at: [-54.41680414751167,7.210239703365575], y: 2.6, h: 9.4, r: 0.55, order: 'ionic' },
    { t: 'column', at: [-52.750804147511666,10.346239703365574], y: 2.6, h: 9.4, r: 0.55, order: 'ionic' },
    { t: 'column', at: [-51.23781408113959,13.529568756778033], y: 2.6, h: 9.4, r: 0.55, order: 'ionic' },
    { t: 'column', at: [-50.061814081139595,16.763568756778035], y: 2.6, h: 9.4, r: 0.55, order: 'ionic' },
    { t: 'column', at: [-49.139652197776684,20.004769568285575], y: 2.6, h: 9.4, r: 0.55, order: 'ionic' },
    { t: 'column', at: [-48.69865219777668,23.434769568285574], y: 2.6, h: 9.4, r: 0.55, order: 'ionic' },
    { t: 'column', at: [-48.46657510300506,26.856376050534926], y: 2.6, h: 9.4, r: 0.55, order: 'ionic' },
    { t: 'column', at: [-48.66257510300506,30.335376050534926], y: 2.6, h: 9.4, r: 0.55, order: 'ionic' },
    { t: 'door', mass: 0, edge: 1, y: 2.6, w: 2.4, h: 4.6 },
    { t: 'steps', mass: 0, edge: 1, n: 10, w: 7, h: 2.6, out: 3.6 },
    {
      t: 'rods',
      color: 'e4eeea',
      lines: [
        [[-38,8,7.2],[-30,13.4,7.2],0.14],
        [[-30,13.4,7.2],[-30,8,7.2],0.14],
        [[-30,8,7.2],[-22,13.4,7.2],0.14],
        [[-22,13.4,7.2],[-22,8,7.2],0.14],
        [[-22,8,7.2],[-14,13.4,7.2],0.14],
        [[-14,13.4,7.2],[-14,8,7.2],0.14],
        [[-14,8,7.2],[-6,13.4,7.2],0.14],
        [[-6,13.4,7.2],[-6,8,7.2],0.14],
        [[-20,12.6,-8.8],[-11.3,17.8,-8.8],0.14],
        [[-11.3,17.8,-8.8],[-11.3,12.6,-8.8],0.14],
        [[-11.3,12.6,-8.8],[-2.6000000000000014,17.8,-8.8],0.14],
        [[-2.6000000000000014,17.8,-8.8],[-2.6000000000000014,12.6,-8.8],0.14],
        [[-2.7,12.6,-8.8],[5.999999999999999,17.8,-8.8],0.14],
        [[5.999999999999999,17.8,-8.8],[5.999999999999999,12.6,-8.8],0.14],
        [[-37.5,0,6],[-37.5,8,6],0.3],
        [[-26,0,6],[-26,8,6],0.3]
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

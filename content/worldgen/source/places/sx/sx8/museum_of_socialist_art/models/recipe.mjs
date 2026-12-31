// Museum of Socialist Art: A white flat-roofed modern block with long rows of windows and a terraced colonnade at the entrance, facing a sculpture park of bronze figures and busts on white pedestals, with the red glass star from the party headquarters.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_of_socialist_art',
  title: 'Museum of Socialist Art',
  anchor: [23.35800193,42.6658818],
  heading: 61.928,
  description: 'A white flat-roofed modern block with long rows of windows and a terraced colonnade at the entrance, facing a sculpture park of bronze figures and busts on white pedestals, with the red glass star from the party headquarters.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'e6e3da', trim: 'f0eee8', roof: '8a8a86', base: '8c8a84', glass: '34424e', door: '3a3e42' },
  mat: { wall: 'plaster_lime', roof: 'membrane' },
  masses: [
    {
      of: { rect: [-16.6,-8.5,30.2,19.4,0] },
      h: 14,
      floors: 4,
      face: { style: 'modern', bay: 2.7, w: 2, h: 0.52, sillAt: 0.3, frame: 'e8e8e4', glass: '34424e', lights: [2,1] },
      base: { h: 0.7, out: 0.08, color: '8c8a84' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-25.1,9,13,16,0] },
      h: 11,
      floors: 3,
      face: { style: 'modern', bay: 2.7, w: 2, h: 0.52, sillAt: 0.3, frame: 'e8e8e4', glass: '34424e', lights: [2,1] },
      base: { h: 0.7, out: 0.08, color: '8c8a84' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [15,-15.549999999999999,33.4,20.7,0] },
      h: 11.4,
      floors: 3,
      face: { style: 'modern', bay: 2.7, w: 2, h: 0.52, sillAt: 0.3, frame: 'e8e8e4', glass: '34424e', lights: [2,1] },
      base: { h: 0.7, out: 0.08, color: '8c8a84' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [2.95,17.25,23.299999999999997,17.700000000000003,0] },
      h: 10.6,
      floors: 3,
      face: { style: 'modern', bay: 2.7, w: 2, h: 0.52, sillAt: 0.3, frame: 'e8e8e4', glass: '34424e', lights: [2,1] },
      base: { h: 0.7, out: 0.08, color: '8c8a84' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 },
      faces: { "1": 'blank' }
    },
    {
      of: { rect: [-0.40000000000000036,1.5999999999999996,16.8,14,0] },
      h: 7.4,
      floors: 2,
      face: { style: 'modern', bay: 2.4, w: 1.9, h: 0.72, sillAt: 0.08, frame: 'e8e8e4', glass: '34424e', lights: [2,1] },
      base: { h: 0.7, out: 0.08, color: '8c8a84' },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    { t: 'box', at: [10.6,3.6,1.6], size: [5.2,0.35,13.3], color: 'f0eee8', deg: 0 },
    { t: 'box', at: [10.6,7.3,1.6], size: [5.2,0.35,13.3], color: 'f0eee8', deg: 0 },
    { t: 'box', at: [12.9,0,-4.4], size: [0.3,7.3,0.3], color: 'f0eee8', deg: 0 },
    { t: 'box', at: [12.9,0,-1.4000000000000004], size: [0.3,7.3,0.3], color: 'f0eee8', deg: 0 },
    { t: 'box', at: [12.9,0,1.5999999999999996], size: [0.3,7.3,0.3], color: 'f0eee8', deg: 0 },
    { t: 'box', at: [12.9,0,4.6], size: [0.3,7.3,0.3], color: 'f0eee8', deg: 0 },
    { t: 'box', at: [12.9,0,7.6], size: [0.3,7.3,0.3], color: 'f0eee8', deg: 0 },
    { t: 'box', at: [13.1,7.65,1.6], size: [0.12,0.9,13.3], color: 'd8d6ce', deg: 0 },
    { t: 'box', at: [13.1,3.95,1.6], size: [0.12,0.9,13.3], color: 'd8d6ce', deg: 0 },
    { t: 'door', mass: 4, edge: 1, w: 2.8, h: 3, color: '3a3e42' },
    { t: 'box', at: [14.75,6.4,17], size: [0.12,2.2,3.4], deg: 0, slot: 'glass' },
    { t: 'box', at: [14.83,7,17], size: [0.06,0.9,2.4], color: 'd8d6ce', deg: 0 },
    { t: 'box', at: [21,0,3], size: [0.4,2.6,0.4], color: 'd8d8d4', deg: 0 },
    {
      t: 'sheet',
      near: 1,
      color: '7e2430',
      faces: [
        [[21.35,4.6,3],[21,6.699999999999999,3],[21,5.287664445218705,2.500382535551398]],
        [[20.65,4.6,3],[21,5.287664445218705,2.500382535551398],[21,6.699999999999999,3]],
        [[21.35,4.6,3],[21,5.287664445218705,2.500382535551398],[21,5.248935688187389,1.0027813157801775]],
        [[20.65,4.6,3],[21,5.248935688187389,1.0027813157801775],[21,5.287664445218705,2.500382535551398]],
        [[21.35,4.6,3],[21,5.248935688187389,1.0027813157801775],[21,4.337335554781294,2.1916019611491193]],
        [[20.65,4.6,3],[21,4.337335554781294,2.1916019611491193],[21,5.248935688187389,1.0027813157801775]],
        [[21.35,4.6,3],[21,4.337335554781294,2.1916019611491193],[21,2.9010643118126103,1.765650970185806]],
        [[20.65,4.6,3],[21,2.9010643118126103,1.765650970185806],[21,4.337335554781294,2.1916019611491193]],
        [[21.35,4.6,3],[21,2.9010643118126103,1.765650970185806],[21,3.7499999999999996,3]],
        [[20.65,4.6,3],[21,3.7499999999999996,3],[21,2.9010643118126103,1.765650970185806]],
        [[21.35,4.6,3],[21,3.7499999999999996,3],[21,2.9010643118126094,4.234349029814194]],
        [[20.65,4.6,3],[21,2.9010643118126094,4.234349029814194],[21,3.7499999999999996,3]],
        [[21.35,4.6,3],[21,2.9010643118126094,4.234349029814194],[21,4.337335554781294,3.8083980388508802]],
        [[20.65,4.6,3],[21,4.337335554781294,3.8083980388508802],[21,2.9010643118126094,4.234349029814194]],
        [[21.35,4.6,3],[21,4.337335554781294,3.8083980388508802],[21,5.248935688187389,4.997218684219822]],
        [[20.65,4.6,3],[21,5.248935688187389,4.997218684219822],[21,4.337335554781294,3.8083980388508802]],
        [[21.35,4.6,3],[21,5.248935688187389,4.997218684219822],[21,5.287664445218705,3.4996174644486024]],
        [[20.65,4.6,3],[21,5.287664445218705,3.4996174644486024],[21,5.248935688187389,4.997218684219822]],
        [[21.35,4.6,3],[21,5.287664445218705,3.4996174644486024],[21,6.699999999999999,3.0000000000000004]],
        [[20.65,4.6,3],[21,6.699999999999999,3.0000000000000004],[21,5.287664445218705,3.4996174644486024]]
      ]
    },
    { t: 'statue', near: 1, at: [37.3,5.9], h: 3.6, pedestal: [0.9,1.3], color: '3a3c38' },
    { t: 'statue', near: 1, at: [28.4,29.6], h: 2.6, pedestal: [0.9,1.1], color: '3a3c38' },
    { t: 'statue', near: 1, at: [17.7,29.7], h: 2.6, pedestal: [0.9,1.1], color: '3a3c38' },
    { t: 'statue', near: 1, at: [34.4,35.6], h: 3, pedestal: [0.9,1.1], color: '3a3c38' },
    { t: 'statue', near: 1, at: [21.6,36], h: 2.6, pedestal: [0.9,1.1], color: '3a3c38' },
    { t: 'statue', near: 1, at: [42.3,29.6], h: 2.6, pedestal: [0.9,1.1], color: '3a3c38' },
    { t: 'statue', near: 1, at: [51.9,29.5], h: 2.6, pedestal: [0.9,1.1], color: '3a3c38' },
    { t: 'statue', near: 1, at: [45.9,-5.5], h: 2.6, pedestal: [0.9,1.1], color: '3a3c38' },
    { t: 'statue', near: 1, at: [43.5,17.3], h: 1.2, pedestal: [0.9,1.3], color: '3a3c38' },
    { t: 'statue', near: 1, at: [51.4,3.6], h: 2.6, pedestal: [0.9,1.1], color: '3a3c38' },
    { t: 'statue', near: 1, at: [58,-22.5], h: 3.2, pedestal: [0.9,1.1], color: '3a3c38' },
    { t: 'statue', near: 1, at: [58.8,8.6], h: 2.6, pedestal: [0.9,1.1], color: '3a3c38' },
    { t: 'statue', near: 1, at: [46.1,22.2], h: 1.2, pedestal: [0.9,1.3], color: '3a3c38' },
    { t: 'statue', near: 1, at: [32,7.6], h: 1.2, pedestal: [0.9,1.3], color: '3a3c38' },
    { t: 'statue', near: 1, at: [24.8,19.6], h: 2.6, pedestal: [0.9,1.1], color: '3a3c38' },
    { t: 'statue', near: 1, at: [38,23.3], h: 1.2, pedestal: [0.9,1.3], color: '3a3c38' },
    { t: 'statue', near: 1, at: [59.4,14.8], h: 2.6, pedestal: [0.9,1.1], color: '3a3c38' }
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

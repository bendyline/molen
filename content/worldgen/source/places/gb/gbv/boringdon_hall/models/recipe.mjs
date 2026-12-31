// Boringdon Hall: Boringdon Hall near Plympton: a long grey stone Tudor manor with battlemented parapets, tall mullioned great hall windows, a porch tower with an arched door and a flag.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'boringdon_hall',
  title: 'Boringdon Hall',
  anchor: [-4.05627432,50.40172936],
  heading: -26.565,
  description: 'Boringdon Hall near Plympton: a long grey stone Tudor manor with battlemented parapets, tall mullioned great hall windows, a porch tower with an arched door and a flag.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-58.38,-10.21],[-51.99,-12.33],[-48.84,-2.46],[-53.52,-1.19],[-51.3,4.6],[-48.67,4.01],[-47.22,9.2],[-38.54,6.74],[-40.07,2.98],[-33.6,1.53],[-35.14,-2.21],[-29.95,-4.08],[-28.58,-0.84],[-22.2,-2.97],[-23.81,-7.4],[-4.24,-12.93],[-0.84,-4],[-6.71,-2.03],[-1.6,12.86],[0.69,15.5],[20.01,18.98],[23.93,24.35],[25.38,28.69],[32.96,26.73],[31,20.43],[25.12,11.75],[5.54,8.35],[2.56,0.26],[4.87,-0.51],[3.42,-4.42],[4.27,-4.84],[2.66,-9.7],[1.54,-9.62],[0.18,-13.69],[29.89,-23.31],[43.84,22.82],[50.06,21.03],[52.19,26.99],[52.7,26.82],[54.65,32.26],[60.19,30.56],[54.23,13.54],[56.27,12.85],[53.88,6.14],[47.42,8],[35,-32.25],[-10.29,-17.44],[-11.05,-19.74],[-26.03,-14.89],[-30.8,-29.19],[-60.76,-18.64]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: '8f8a7e', trim: 'b9b3a4', roof: '55585c', base: '77726a', glass: '27303a', door: '4a362a' },
  mat: { wall: 'stone_drywall', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 6,
      floors: 2,
      face: { style: 'tudor', bay: 3.6, w: 1.8, h: 0.55, head: 'flat', lights: [4,2], frame: 'b9b3a4' },
      base: { h: 0.6, out: 0.1 },
      courses: true,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 38, verge: 'coped', over: 0.3 }
    },
    {
      of: { rect: [10.4,12.6,19.4,9.4,10] },
      y: 0.02,
      h: 10.6,
      floors: 2,
      face: { style: 'tudor', bay: 4.6, w: 3.4, h: 0.75, head: 'flat', lights: [6,4], frame: 'b9b3a4' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.9, gap: 0.7, h: 0.6 } }
    },
    {
      of: { rect: [19.2,18.3,5.4,5,10] },
      y: 0.03,
      h: 12.2,
      floors: 3,
      face: { style: 'tudor', bay: 4, w: 1.4, h: 0.5, head: 'flat', frame: 'b9b3a4', rows: { "0": 'blank' } },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.8, gap: 0.6, h: 0.6 } }
    },
    {
      of: { rect: [1,11.6,6.4,9.6,10] },
      y: 0.04,
      h: 12,
      floors: 3,
      face: { style: 'tudor', bay: 3.2, w: 1.5, h: 0.55, head: 'flat', frame: 'b9b3a4' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.9, gap: 0.7, h: 0.6 } }
    }
  ],
  parts: [
    { t: 'door', mass: 2, edge: 0, w: 1.9, h: 3, head: 'pointed', surround: 'arch' },
    {
      t: 'chimneys',
      at: [[-52,-15,13,1.6,0.9,-18],[-40,-20,12.5,1.6,0.9,-18],[-18,-16,13,1.6,0.9,-18],[8,-18,13,1.6,0.9,-18],[36,-18,13,0.9,1.6,-18],[46,12,13,0.9,1.6,-18],[5,6,14,1.6,0.9,10]]
    },
    { t: 'flag', at: [1,11], y: 12.5, h: 6, color: 'b8333a' }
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

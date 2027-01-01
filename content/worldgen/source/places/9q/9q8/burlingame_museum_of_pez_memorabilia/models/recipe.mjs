// Burlingame Museum of Pez Memorabilia: The Burlingame Museum of Pez Memorabilia, a narrow one-storey shopfront on California Drive: a tall bright blue sign board with the museum's name in white above dark display windows, a dark door at one side, a red brick base and cut-out Pez dispenser figures in the window.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'burlingame_museum_of_pez_memorabilia',
  title: 'Burlingame Museum of Pez Memorabilia',
  anchor: [-122.3441659,37.5792697],
  heading: 0.4886921905584123,
  description: 'The Burlingame Museum of Pez Memorabilia, a narrow one-storey shopfront on California Drive: a tall bright blue sign board with the museum\'s name in white above dark display windows, a dark door at one side, a red brick base and cut-out Pez dispenser figures in the window.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '9a8f86', trim: '4a302a', roof: '55585a', base: '7a4a40', glass: '2a3036', door: '2c2624' },
  mat: { wall: 'stucco', roof: 'membrane', base: 'brick' },
  masses: [
    {
      of: { rect: [0,0,8.6,12.5,56] },
      h: 5.2,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    { t: 'box', at: [-5.280969337175616,3.05,3.562058795108657], size: [8.6,2.95,0.24], deg: 56, color: '2478c8' },
    {
      t: 'sign',
      at: [-5.413615348784423,3.651529659663977],
      deg: 56,
      y: 5.3,
      h: 0.32,
      text: 'BURLINGAME',
      color: 'f4f4f4',
      w: 5
    },
    {
      t: 'sign',
      at: [-5.413615348784423,3.651529659663977],
      deg: 56,
      y: 4.82,
      h: 0.32,
      text: 'MUSEUM OF',
      color: 'f4f4f4',
      w: 5
    },
    {
      t: 'sign',
      at: [-5.413615348784423,3.651529659663977],
      deg: 56,
      y: 3.9,
      h: 0.82,
      text: 'PEZ',
      color: 'ffffff',
      w: 6
    },
    {
      t: 'sign',
      at: [-5.413615348784423,3.651529659663977],
      deg: 56,
      y: 3.4,
      h: 0.32,
      text: 'MEMORABILIA',
      color: 'f4f4f4',
      w: 5
    },
    { t: 'box', at: [-5.343065663516462,0,3.3626997063894035], size: [7.6,0.75,0.12], deg: 56, color: '7a4438' },
    { t: 'box', at: [-3.038995865563965,0,6.814389490562242], size: [0.65,3.05,0.16], deg: 56, color: 'd4d0c8' },
    { t: 'box', at: [-4.923670985913402,0.75,3.984477885805685], size: [0.3,2.3,0.12], deg: 56, color: '5a3028' },
    {
      t: 'door',
      at: [-6.824926857713941,1.165750139118543],
      deg: 56,
      w: 1.25,
      h: 2.55,
      color: '2c2624',
      surround: '4a302a',
      lights: [1,2]
    },
    {
      t: 'sign',
      at: [-6.940992117871647,1.2440371456044477],
      deg: 56,
      y: 2.68,
      h: 0.26,
      text: '214',
      color: 'e8e4da',
      w: 1.2
    },
    {
      t: 'box',
      at: [-5.706541050772448,0.85,2.8238252842286267],
      size: [2.3,2,0.06],
      deg: 56,
      color: '2a3036',
      slot: 'glass',
      bars: false
    },
    {
      t: 'box',
      at: [-4.00100269518667,0.85,5.352389880521504],
      size: [2.6,2,0.06],
      deg: 56,
      color: '2a3036',
      slot: 'glass',
      bars: false
    },
    { t: 'box', at: [-6.40764551984266,0.75,1.909575579033281], size: [0.09,2.2,0.06], deg: 56, color: '4a302a' },
    { t: 'box', at: [-5.121501841859942,0.75,3.816361995909877], size: [0.09,2.2,0.06], deg: 56, color: '4a302a' },
    { t: 'box', at: [-4.785986099777494,0.75,4.313784539442902], size: [0.09,2.2,0.06], deg: 56, color: '4a302a' },
    { t: 'box', at: [-3.332084550753552,0.75,6.46928222808601], size: [0.09,2.2,0.06], deg: 56, color: '4a302a' },
    { t: 'box', at: [-5.789444808027953,1.55,2.8797445745757018], size: [1.45,1.05,0.04], deg: 56, color: '2478c8' },
    {
      t: 'sign',
      at: [-5.822606310930154,2.9021122907145314],
      deg: 56,
      y: 1.75,
      h: 0.45,
      text: 'PEZ',
      color: 'ffffff',
      w: 1.3
    },
    {
      t: 'sign',
      at: [-5.822606310930154,2.9021122907145314],
      deg: 56,
      y: 2.32,
      h: 0.16,
      text: 'MUSEUM OF',
      color: 'ffffff',
      w: 1.3
    },
    { t: 'box', at: [-4.534349293215658,0.9,4.686851447092671], size: [0.28,0.95,0.06], deg: 56, color: 'c86a9a' },
    { t: 'box', at: [-4.5426396689412085,1.85,4.692443376127378], size: [0.52,0.48,0.07], deg: 56, color: 'e8c0a0' },
    { t: 'box', at: [-4.5426396689412085,2.32,4.692443376127378], size: [0.34,0.14,0.07], deg: 56, color: 'c86a9a' },
    { t: 'box', at: [-4.059035325265523,0.9,5.391533383764457], size: [0.28,0.95,0.06], deg: 56, color: '3a70c0' },
    { t: 'box', at: [-4.0673257009910735,1.85,5.397125312799163], size: [0.52,0.48,0.07], deg: 56, color: 'b88a50' },
    { t: 'box', at: [-4.0673257009910735,2.32,5.397125312799163], size: [0.34,0.14,0.07], deg: 56, color: '3a70c0' },
    { t: 'box', at: [-3.5837213573153885,0.9,6.096215320436242], size: [0.28,0.95,0.06], deg: 56, color: '40a890' },
    { t: 'box', at: [-3.5920117330409393,1.85,6.101807249470949], size: [0.52,0.48,0.07], deg: 56, color: 'e8e0d0' },
    { t: 'box', at: [-3.5920117330409393,2.32,6.101807249470949], size: [0.34,0.14,0.07], deg: 56, color: '40a890' }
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

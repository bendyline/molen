// Fort Nossa Senhora da Conceição: Ruined Portuguese fortress on the shore of Hormuz: thick dark red-brown walls with angled bastions round a court with broken vaulted ranges and a tall ruined tower block.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_nossa_senhora_da_conceicao',
  title: 'Fort Nossa Senhora da Conceição',
  anchor: [56.45201678,27.1007828],
  heading: 71.56505118,
  description: 'Ruined Portuguese fortress on the shore of Hormuz: thick dark red-brown walls with angled bastions round a court with broken vaulted ranges and a tall ruined tower block.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '8c5c48', roof: '8a6450', trim: '9d6e57', base: '6f4638', glass: '1e1612', door: '2a1c14' },
  mat: { wall: 'stone_drywall', roof: 'gravel', trim: 'stone_drywall' },
  ground: false,
  masses: [
    {
      of: { rect: [12.6,4.4,12,22,-12] },
      h: 9,
      floors: 2,
      face: { style: 'arched', bay: 5, w: 1.6, h: 0.5 },
      cornice: 'band',
      base: false,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [13,4,8,12,-12] },
      y: 9,
      h: 5,
      floors: 1,
      face: { style: 'slits', bay: 4 },
      base: false,
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    {
      t: 'prism',
      of: { ring: [[53,-82],[93,-85],[95,-79],[83,-43],[53,-46]] },
      h: 9,
      inset: 1.4,
      slot: 'wall',
      top: 'a9795c',
      color: '8c5c48'
    },
    {
      t: 'prism',
      of: { ring: [[-95,-87],[-67,-83],[-65,-69],[-85,-64],[-91,-61]] },
      h: 8,
      inset: 1.4,
      slot: 'wall',
      top: 'a9795c',
      color: '8c5c48'
    },
    {
      t: 'prism',
      of: { ring: [[52,52],[80,51],[85,52],[93,86],[83,88]] },
      h: 9,
      inset: 1.4,
      slot: 'wall',
      top: 'a9795c',
      color: '8c5c48'
    },
    {
      t: 'prism',
      of: { ring: [[5,46],[17,50],[21,33],[8,35]] },
      h: 8,
      inset: 1.4,
      slot: 'wall',
      top: 'a9795c',
      color: '8c5c48'
    },
    { t: 'wall', path: [[23,46],[55,68],[83,88]], thick: 3, h: 8, ragged: 0.28, step: 4.5, color: '8c5c48' },
    { t: 'wall', path: [[76,63],[72,30],[69,-10],[66,-55]], thick: 3, h: 7.5, ragged: 0.28, step: 4.5, color: '8c5c48' },
    {
      t: 'wall',
      path: [[53,-62],[34,-60],[-20,-67],[-67,-74]],
      thick: 3,
      h: 7,
      ragged: 0.28,
      step: 4.5,
      color: '8c5c48'
    },
    {
      t: 'wall',
      path: [[-66,-62],[-61,-57],[-44,-55],[-20,-58],[13,-53]],
      thick: 3,
      h: 6,
      ragged: 0.28,
      step: 4.5,
      color: '8c5c48'
    },
    {
      t: 'wall',
      path: [[13,-53],[12,-46],[28,-44],[29,-27],[36,-22],[41,11],[34,23],[21,33]],
      thick: 3,
      h: 9,
      ragged: 0.28,
      step: 4.5,
      color: '8c5c48',
      holes: [{"edge":5,"at":5,"n":4,"bay":7,"w":1.6,"h":2.2,"sill":2,"head":"round"}]
    },
    { t: 'wall', path: [[-2,-20],[-2,20],[24,24]], thick: 1.6, h: 5, ragged: 0.5, step: 4.5, color: '8c5c48' },
    {
      t: 'wall',
      path: [[-30,-36],[6,-34],[6,-22],[-30,-24]],
      thick: 1.4,
      h: 4.5,
      ragged: 0.55,
      step: 4.5,
      color: '8c5c48',
      closed: true
    },
    { t: 'wall', path: [[30,-6],[30,18],[20,26]], thick: 2.2, h: 12, ragged: 0.4, step: 4.5, color: '8c5c48' },
    { t: 'gate', at: [45,5], deg: 90, w: 9, h: 9.2, thick: 3, arches: [{"w":3.6,"h":5.4}], color: '8c5c48' }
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

// Patras Castle: Patras Castle: the long polygonal ring of rough pale masonry on the acropolis hill, with square and rounded towers along the curtain, a large round bastion at the west end and the higher inner keep in the north-east corner.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'patras_castle',
  title: 'Patras Castle',
  anchor: [21.74173137,38.24501347],
  heading: 0,
  description: 'Patras Castle: the long polygonal ring of rough pale masonry on the acropolis hill, with square and rounded towers along the curtain, a large round bastion at the west end and the higher inner keep in the north-east corner.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -146.4,
    z: -66.3,
    step: 13,
    nx: 24,
    h: [-29.5,-27.1,-25.1,-23,-21,-19,-17.1,-15.1,-13.5,-11.7,-10,-8.5,-6.8,-4.9,-3.2,-1.3,0.9,2.8,4.6,6.4,8.1,9.7,11,12,-27.3,-25.1,-22.9,-20.7,-18.5,-16.4,-14.4,-12.5,-10.9,-9.2,-7.7,-6.2,-4.5,-2.7,-0.9,1,2.8,4.6,6.3,7.9,9.2,10.3,11.3,12.1,-25.4,-23.2,-21,-18.5,-16,-13.9,-11.9,-10.1,-8.6,-7,-5.5,-4.1,-2.5,-0.7,1.1,2.9,4.5,6,7.6,8.9,10,10.8,11.5,12.1,-23.8,-21.5,-19.2,-16.5,-14,-11.9,-10,-8.2,-6.8,-5.3,-3.8,-2.3,-0.7,0.9,2.5,4.3,5.7,6.9,8.3,9.5,10.3,10.9,11.5,12,-22.5,-20,-17.6,-15,-12.6,-10.5,-8.5,-6.8,-5.5,-4.1,-2.6,-1.1,0.5,1.9,3.3,4.8,6.1,7.3,8.6,9.6,10.2,10.8,11.3,11.8,-21.5,-18.8,-16.4,-14,-11.7,-9.5,-7.6,-5.8,-4.6,-3.3,-1.9,-0.4,1.1,2.5,3.6,4.7,6,7.3,8.4,9.3,9.9,10.5,11,11.3,-20.6,-17.9,-15.5,-13.3,-11.1,-9,-7.1,-5.5,-4.2,-2.9,-1.6,-0.2,1.3,2.7,3.7,4.5,5.7,6.9,8.1,8.9,9.5,10,10.5,10.8,-19.6,-17.1,-14.9,-12.7,-10.6,-8.7,-7.1,-5.6,-4.3,-2.7,-1.5,-0.2,1.2,2.5,3.6,4.3,5.4,6.6,7.7,8.5,9.1,9.5,9.9,10,-19.1,-16.7,-14.6,-12.4,-10.5,-8.8,-7.4,-6,-4.7,-3,-1.6,-0.4,0.8,2.1,3.2,4.1,5,5.9,7,7.9,8.5,8.8,9,9.1,-18.8,-16.6,-14.6,-12.5,-10.7,-9.3,-7.9,-6.5,-5.2,-3.6,-2.3,-1.1,0,1.3,2.5,3.5,4.3,5.1,6,6.9,7.5,7.8,7.9,8,-18.8,-16.6,-14.7,-12.9,-11.3,-10,-8.6,-7,-5.7,-4.3,-3.1,-2,-0.8,0.4,1.6,2.6,3.4,4,4.7,5.5,6.1,6.4,6.5,6.6,-18.8,-16.8,-15,-13.4,-12.1,-10.9,-9.4,-7.7,-6.4,-5.2,-4,-2.9,-1.7,-0.4,0.6,1.5,2.2,2.8,3.4,4,4.5,4.7,4.9,4.9]
  }
};

const design = {
  tone: { wall: '97897a', trim: 'a5978a', base: '877a6b' },
  mat: { wall: 'stone_drywall', trim: 'stone_drywall', base: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-121,-16],[-118,-8],[-99,4],[-105,12],[-57,46],[-47,42],[-33,51]],
      h: [7,7.5,8,7,7.5,7,7],
      color: '97897a',
      thick: 2.6,
      ragged: 0.12,
      step: 3.4
    },
    {
      t: 'wall',
      path: [[-33,51],[22,53],[38,61],[44,53],[54,49],[86,62]],
      h: [7,8,8.5,7.5,8,8.5],
      color: '97897a',
      thick: 2.6,
      ragged: 0.12,
      step: 3.4
    },
    {
      t: 'wall',
      path: [[86,62],[94,55],[95,27],[103,26],[101,13],[105,2],[121,-11]],
      h: [9,9,9.5,9,9,10,11],
      color: '97897a',
      thick: 2.6,
      ragged: 0.12,
      step: 3.4
    },
    {
      t: 'wall',
      path: [[121,-11],[134,-38],[137,-51],[127,-52],[119,-58],[95,-60],[81,-61]],
      h: [13,14,15,13,13,12,10],
      color: '97897a',
      thick: 2.6,
      ragged: 0.12,
      step: 3.4
    },
    {
      t: 'wall',
      path: [[81,-61],[18,-58],[-29,-54]],
      h: [8,8.5,8],
      color: '97897a',
      thick: 2.6,
      ragged: 0.12,
      step: 3.4
    },
    {
      t: 'wall',
      path: [[-29,-54],[-38,-52],[-75,-40],[-115,-28],[-121,-24]],
      h: [8,7.5,8,7,7.5],
      color: '97897a',
      thick: 2.6,
      ragged: 0.12,
      step: 3.4
    },
    {
      t: 'wall',
      path: [[93,-33],[112,-19],[125,-30],[121,-34],[124,-39],[113,-46],[101,-54],[93,-33]],
      h: [13,14.5,13,12,13.5,14,13,13],
      color: 'a5978a',
      thick: 2.2,
      ragged: 0.14,
      step: 3.4
    },
    {
      t: 'wall',
      path: [[91,-23],[80,-29],[82,-42],[94,-53]],
      h: [8,7,8,9],
      color: '877a6b',
      thick: 1.6,
      ragged: 0.3,
      step: 3.4
    },
    { t: 'prism', of: { rect: [93,-33,9,9,36] }, y: 0, h: 17, inset: 0.3, slot: 'wall', color: 'a5978a' },
    { t: 'prism', of: { rect: [113,-20,8,8,36] }, y: 0, h: 16, inset: 0.3, slot: 'wall', color: 'a5978a' },
    { t: 'prism', of: { rect: [102,-55,9,8,0] }, y: 0, h: 15.5, inset: 0.3, slot: 'wall', color: 'a5978a' },
    { t: 'prism', of: { rect: [130,-43,9,8,20] }, y: 0, h: 17, inset: 0.3, slot: 'wall', color: 'a5978a' },
    { t: 'prism', of: { rect: [114,-55,6,7,0] }, y: 0, h: 14, inset: 0.3, slot: 'wall', color: 'a5978a' },
    { t: 'prism', of: { rect: [-55,47,7,6,-35] }, y: 0, h: 10, inset: 0.3, slot: 'wall', color: 'a5978a' },
    { t: 'prism', of: { rect: [36,60,8,7,0] }, y: 0, h: 11, inset: 0.3, slot: 'wall', color: 'a5978a' },
    { t: 'prism', of: { rect: [88,60,9,8,25] }, y: 0, h: 12, inset: 0.3, slot: 'wall', color: 'a5978a' },
    { t: 'prism', of: { rect: [100,27,7,7,0] }, y: 0, h: 12, inset: 0.3, slot: 'wall', color: 'a5978a' },
    { t: 'prism', of: { rect: [20,-59,7,6,0] }, y: 0, h: 10.5, inset: 0.3, slot: 'wall', color: 'a5978a' },
    { t: 'prism', of: { rect: [-33,-55,6,6,16] }, y: 0, h: 10.5, inset: 0.3, slot: 'wall', color: 'a5978a' },
    { t: 'prism', of: { rect: [-101,10,7,6,35] }, y: 0, h: 9, inset: 0.3, slot: 'wall', color: 'a5978a' },
    { t: 'turned', at: [-130,-13], slot: 'wall', color: '97897a', layers: [[-1,12.4],[2.625,11.6],[8.7,11.5]] },
    {
      t: 'wall',
      path: [[-119.5,-13],[-120.13,-9.41],[-121.96,-6.25],[-124.75,-3.91],[-128.18,-2.66],[-131.82,-2.66],[-135.25,-3.91],[-138.04,-6.25],[-139.87,-9.41],[-140.5,-13],[-139.87,-16.59],[-138.04,-19.75],[-135.25,-22.09],[-131.82,-23.34],[-128.18,-23.34],[-124.75,-22.09],[-121.96,-19.75],[-120.13,-16.59]],
      h: 10.14,
      color: '97897a',
      thick: 2,
      ragged: 0.06857142857142857,
      step: 1.2,
      closed: true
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

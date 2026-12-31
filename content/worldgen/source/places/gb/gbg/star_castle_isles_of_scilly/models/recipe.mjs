// Star Castle, Isles of Scilly: Elizabethan eight-pointed granite fort on the Garrison hill: a star-shaped outer wall with small pyramid-roofed boxes and a gate bellcote around the slate-roofed house.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'star_castle_isles_of_scilly',
  title: 'Star Castle, Isles of Scilly',
  anchor: [-6.32102529,49.91540473],
  heading: -80.53767779,
  description: 'Elizabethan eight-pointed granite fort on the Garrison hill: a star-shaped outer wall with small pyramid-roofed boxes and a gate bellcote around the slate-roofed house.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[0.37,-6.68],[-1.3,-8.54],[-2.82,-7.12],[-8.58,-7.73],[-8.95,-2.99],[-10.85,-1.5],[-9.36,0.39],[-9.9,5.36],[-4.56,5.84],[-3.04,7.92],[-0.99,6.22],[3.94,6.56],[3.91,6.37],[5.27,6.34],[5.23,7.32],[10.17,7.67],[10.62,2.13],[4.89,1.73],[6.59,0.27],[4.7,-1.75],[5.11,-6.31]]
    }
  ],
  parts: [],
  ground: {
    x: -28.7,
    z: -28.7,
    step: 6,
    nx: 11,
    h: [2.3,1.5,0.7,-0.1,-0.9,-1.8,-2.6,-3.4,-4.3,-5.1,-6,2.8,2,1.2,0.3,-0.5,-1.3,-2.2,-3,-3.8,-4.7,-5.6,3.2,2.4,1.6,0.8,0,-0.9,-1.7,-2.6,-3.5,-4.3,-5.3,3.5,2.7,1.9,1.1,0.3,-0.6,-1.5,-2.3,-3.2,-4,-5,3.8,3,2.2,1.4,0.6,-0.3,-1.2,-2.1,-2.9,-3.8,-4.8,4,3.2,2.4,1.6,0.7,-0.2,-1,-1.9,-2.8,-3.7,-4.6,4.2,3.4,2.5,1.7,0.9,0,-0.9,-1.8,-2.7,-3.6,-4.5,4.3,3.5,2.6,1.8,1,0.1,-0.8,-1.7,-2.6,-3.5,-4.4,4.3,3.5,2.7,1.9,1,0.1,-0.7,-1.6,-2.5,-3.4,-4.3,4.4,3.6,2.8,2,1.1,0.2,-0.7,-1.6,-2.5,-3.4,-4.2,4.4,3.6,2.8,2,1.2,0.3,-0.6,-1.5,-2.4,-3.3,-4.2]
  }
};

const design = {
  front: 0,
  tone: { wall: 'b0a48c', trim: 'c2b8a0', roof: '6a6e74', base: '968a74', glass: '2e363e', door: '4a3a2a' },
  mat: { wall: 'stone_granite', roof: 'slate', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 6.4,
      floors: 2,
      face: { style: 'cottage', bay: 3, w: 1, h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 36, over: 0.35 }
    }
  ],
  parts: [
    { t: 'chimneys', at: [[-6,-1,11.6,1.2,0.8],[3,-1,11.6,1.2,0.8]], color: 'b0a48c' },
    {
      t: 'wall',
      closed: true,
      path: [[24.719276948401056,3.7359533118399804],[14.557403684311101,8.77963541224837],[14.837450435244303,20.120886277241084],[4.08549912530004,16.501778597992782],[-3.735953311839977,24.71927694840106],[-8.779635412248368,14.557403684311103],[-20.12088627724108,14.837450435244307],[-16.501778597992782,4.085499125300041],[-24.71927694840106,-3.7359533118399755],[-14.557403684311103,-8.779635412248368],[-14.837450435244302,-20.120886277241087],[-4.085499125300042,-16.501778597992782],[3.7359533118399844,-24.719276948401056],[8.779635412248378,-14.557403684311094],[20.120886277241087,-14.837450435244302],[16.501778597992782,-4.085499125300043]],
      h: 4.6,
      thick: 1.4
    },
    {
      t: 'tower',
      at: [22.346226361354557,3.3773017939033427],
      w: 2.4,
      h: 5.6,
      deg: -8.594366926962348,
      stages: [1],
      belfry: false,
      top: 'pyramid',
      topH: 1.6,
      topColor: '6a6e74'
    },
    {
      t: 'tower',
      at: [-3.377301793903339,22.34622636135456],
      w: 2.4,
      h: 5.6,
      deg: -98.59436692696235,
      stages: [1],
      belfry: false,
      top: 'pyramid',
      topH: 1.6,
      topColor: '6a6e74'
    },
    {
      t: 'tower',
      at: [-22.34622636135456,-3.3773017939033383],
      w: 2.4,
      h: 5.6,
      deg: -188.59436692696235,
      stages: [1],
      belfry: false,
      top: 'pyramid',
      topH: 1.6,
      topColor: '6a6e74'
    },
    {
      t: 'tower',
      at: [3.3773017939033463,-22.346226361354557],
      w: 2.4,
      h: 5.6,
      deg: -278.5943669269624,
      stages: [1],
      belfry: false,
      top: 'pyramid',
      topH: 1.6,
      topColor: '6a6e74'
    },
    { t: 'gate', at: [19.4,0], deg: 90, w: 5, h: 6.4, thick: 3, arches: [{"w":2,"h":3.4}] },
    { t: 'boxes', slot: 'wall', at: [[19.4,6.4,0,1.6,2,1.6,0]] },
    { t: 'finial', at: [19.4,8.4,0], h: 1, kind: 'ball' },
    { t: 'flag', at: [-18,4.6,6], h: 8 }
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

// RAF Church Fenton: Aircraft hangar of the former RAF station: red brick side blocks with two rows of large windows, a taller span between them with low ridged roofs, and pale green sliding doors at both ends.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'raf_church_fenton',
  title: 'RAF Church Fenton',
  anchor: [-1.2023653,53.8348151],
  heading: 358,
  description: 'Aircraft hangar of the former RAF station: red brick side blocks with two rows of large windows, a taller span between them with low ridged roofs, and pale green sliding doors at both ends.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a0604a', wall2: '9fae92', trim: 'cfc6b0', roof: '6e7274', base: '6a5a50', glass: '3a444a', door: '6c8468' },
  mat: { wall: 'brick', wall2: 'metal_painted', roof: 'metal_standing_seam', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-0.2,0,70,37.6,0] },
      h: 11.4,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [-0.2,22.2,70,6.8,0] },
      h: 8.6,
      floors: 2,
      color: 'a0604a',
      face: { style: 'mill', bay: 4.4, w: 2.6, h: 0.55, sillAt: 0.25, frame: 'e8e4d8', trim: 'c9bda6', surround: 'lintel' },
      faces: { "1": 'blank', "3": 'blank' },
      base: { h: 0.5, out: 0.1 },
      courses: [1],
      cornice: 'band',
      corniceColor: 'c9bda6',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-0.2,-22.2,70,6.8,0] },
      h: 8.6,
      floors: 2,
      color: 'a0604a',
      face: { style: 'mill', bay: 4.4, w: 2.6, h: 0.55, sillAt: 0.25, frame: 'e8e4d8', trim: 'c9bda6', surround: 'lintel' },
      faces: { "1": 'blank', "3": 'blank' },
      base: { h: 0.5, out: 0.1 },
      courses: [1],
      cornice: 'band',
      corniceColor: 'c9bda6',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-25.9,0,17.1,37.4,0] },
      y: 11.4,
      h: 0.25,
      face: 'blank',
      slot: 'wall2',
      roof: { type: 'gable', rise: 2.3, dir: 90, over: 0, verge: 'none', gableColor: '9fae92' }
    },
    {
      of: { rect: [-8.75,0,17.1,37.4,0] },
      y: 11.4,
      h: 0.25,
      face: 'blank',
      slot: 'wall2',
      roof: { type: 'gable', rise: 2.3, dir: 90, over: 0, verge: 'none', gableColor: '9fae92' }
    },
    {
      of: { rect: [8.399999999999999,0,17.1,37.4,0] },
      y: 11.4,
      h: 0.25,
      face: 'blank',
      slot: 'wall2',
      roof: { type: 'gable', rise: 2.3, dir: 90, over: 0, verge: 'none', gableColor: '9fae92' }
    },
    {
      of: { rect: [25.549999999999997,0,17.1,37.4,0] },
      y: 11.4,
      h: 0.25,
      face: 'blank',
      slot: 'wall2',
      roof: { type: 'gable', rise: 2.3, dir: 90, over: 0, verge: 'none', gableColor: '9fae92' }
    }
  ],
  parts: [
    { t: 'box', at: [-35.25,0,-15.5], size: [0.16,8.6,6.1], color: '8fa488', deg: 0 },
    { t: 'box', at: [-35.36,0,-9.3], size: [0.16,8.6,6.1], color: '7f967a', deg: 0 },
    { t: 'box', at: [-35.25,0,-3.0999999999999996], size: [0.16,8.6,6.1], color: '8fa488', deg: 0 },
    { t: 'box', at: [-35.36,0,3.1000000000000014], size: [0.16,8.6,6.1], color: '7f967a', deg: 0 },
    { t: 'box', at: [-35.25,0,9.3], size: [0.16,8.6,6.1], color: '8fa488', deg: 0 },
    { t: 'box', at: [-35.36,0,15.5], size: [0.16,8.6,6.1], color: '7f967a', deg: 0 },
    { t: 'box', at: [34.849999999999994,0,-15.5], size: [0.16,8.6,6.1], color: '8fa488', deg: 0 },
    { t: 'box', at: [34.959999999999994,0,-9.3], size: [0.16,8.6,6.1], color: '7f967a', deg: 0 },
    { t: 'box', at: [34.849999999999994,0,-3.0999999999999996], size: [0.16,8.6,6.1], color: '8fa488', deg: 0 },
    { t: 'box', at: [34.959999999999994,0,3.1000000000000014], size: [0.16,8.6,6.1], color: '7f967a', deg: 0 },
    { t: 'box', at: [34.849999999999994,0,9.3], size: [0.16,8.6,6.1], color: '8fa488', deg: 0 },
    { t: 'box', at: [34.959999999999994,0,15.5], size: [0.16,8.6,6.1], color: '7f967a', deg: 0 },
    { t: 'box', at: [-35.25,8.6,0], size: [0.5,0.45,41], color: '4a5048', deg: 0 },
    { t: 'box', at: [34.849999999999994,8.6,0], size: [0.5,0.45,41], color: '4a5048', deg: 0 },
    { t: 'box', at: [-34,0,-17.5], size: [1.6,12.6,2.4], color: 'a0604a', deg: 0 },
    { t: 'box', at: [33.6,0,-17.5], size: [1.6,12.6,2.4], color: 'a0604a', deg: 0 },
    { t: 'box', at: [-34,0,17.5], size: [1.6,12.6,2.4], color: 'a0604a', deg: 0 },
    { t: 'box', at: [33.6,0,17.5], size: [1.6,12.6,2.4], color: 'a0604a', deg: 0 }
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

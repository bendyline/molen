// Art Museum of South Texas: The Art Museum of South Texas: Philip Johnson's angular white concrete building with its round stair tower, and Ricardo Legorreta's wing with a row of dark red pyramid roofs over white and magenta walls.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'art_museum_of_south_texas',
  title: 'Art Museum of South Texas',
  anchor: [-97.39312212,27.81043368],
  heading: 45,
  description: 'The Art Museum of South Texas: Philip Johnson\'s angular white concrete building with its round stair tower, and Ricardo Legorreta\'s wing with a row of dark red pyramid roofs over white and magenta walls.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e9e6de', trim: 'eeece4', roof: 'bdb9b0', base: 'c8c4ba', glass: '262c30', door: '2a2c2e' },
  mat: { wall: 'concrete_plain', roof: 'membrane', trim: 'concrete_plain' },
  masses: [
    {
      of: { ring: [[-24.9,30.9],[1.7,-6.4],[4.3,-13.5],[-13.1,-30.1],[-36.8,-21],[-35.3,-17.6],[-54.2,9.1]] },
      h: 8.4,
      floors: 2,
      face: 'blank',
      base: false,
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-23.5,-0.5,43,11,-54] },
      h: 12,
      floors: 3,
      y: 0.02,
      color: '6e3f3a',
      face: 'blank',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-33.3784,13.0912,8.2,9.5,-54] },
      y: 12,
      h: 0.4,
      floors: 1,
      face: 'blank',
      color: '6e3f3a',
      base: false,
      roof: { type: 'pyramid', rise: 6, color: '74433d' }
    },
    {
      of: { rect: [-28.4392,6.2956,8.2,9.5,-54] },
      y: 12,
      h: 0.4,
      floors: 1,
      face: 'blank',
      color: '6e3f3a',
      base: false,
      roof: { type: 'pyramid', rise: 6, color: '74433d' }
    },
    {
      of: { rect: [-23.5,-0.5,8.2,9.5,54] },
      y: 12,
      h: 0.4,
      floors: 1,
      face: 'blank',
      color: '6e3f3a',
      base: false,
      roof: { type: 'pyramid', rise: 6, color: '74433d' }
    },
    {
      of: { rect: [-18.5608,-7.2956,8.2,9.5,-54] },
      y: 12,
      h: 0.4,
      floors: 1,
      face: 'blank',
      color: '6e3f3a',
      base: false,
      roof: { type: 'pyramid', rise: 6, color: '74433d' }
    },
    {
      of: { rect: [-13.6216,-14.0912,8.2,9.5,-54] },
      y: 12,
      h: 0.4,
      floors: 1,
      face: 'blank',
      color: '6e3f3a',
      base: false,
      roof: { type: 'pyramid', rise: 6, color: '74433d' }
    },
    {
      of: {
        ring: [[1.7,-6.4],[17.7,5.1],[12.3,12.8],[16.2,19],[19.6,19.7],[27.1,21.9],[44.1,28.9],[51,19.7],[43.3,9.8],[54.7,3.3],[45.2,-3.6],[48,-7.2],[29.3,-20.6],[20.5,-8.5],[11.4,-15],[8,-10.5],[4.3,-13.5]]
      },
      y: 0.02,
      h: 8.6,
      floors: 2,
      face: 'blank',
      base: false,
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [28,2,24,16,36] },
      h: 13,
      floors: 1,
      y: 0.02,
      face: 'blank',
      base: false,
      roof: { type: 'shed', down: 0, pitch: 12 }
    },
    { of: { circle: [16,12,3.8,20,0] }, h: 15, floors: 1, y: 0.02, face: 'blank', base: false, roof: { type: 'flat' } }
  ],
  parts: [
    { t: 'relief', mass: 0, edge: 0, u: 0.5, w: 45, y: 0.05, h: 4.4, d: 0.08, color: 'c4467a' },
    { t: 'window', mass: 0, edge: 0, u: 0.38, y: 0, w: 8, h: 3.4, head: 'flat', lights: [6,1] },
    { t: 'wall', path: [[-6.2,9.4],[-1,13]], thick: 0.7, h: 5.6, color: 'c4467a' },
    { t: 'window', mass: 7, edge: 4, y: 0.05, w: 6.4, h: 3.8, head: 'flat', lights: [6,1] }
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

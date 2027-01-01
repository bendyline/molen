// The Higgins Art Gallery & Museum: The Higgins in Bedford: red brick ranges of the former brewery and Victorian gallery with cream stone bands, round-arched windows, slate gable roofs and tall chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'the_higgins_art_gallery_museum',
  title: 'The Higgins Art Gallery & Museum',
  anchor: [-0.46378069,52.13614536],
  heading: -18.435,
  description: 'The Higgins in Bedford: red brick ranges of the former brewery and Victorian gallery with cream stone bands, round-arched windows, slate gable roofs and tall chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 16,
  ground: false,
  tone: { wall: 'a45a45', trim: 'e0cfa8', roof: '69707a', base: '7a4a3a', glass: '2e3840', door: '3a2e28' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: {
        ring: [[-23.2,-14.5],[-38.1,-17.9],[-41.6,-3.2],[-36.1,-2],[-38.3,9.3],[-25.7,12.3],[-24.1,5.7],[-28.1,4.9],[-25.3,-5.2]]
      },
      h: 8,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 1.3, h: 0.66, sillAt: 0.2, surround: 'arch', trim: 'e0cfa8', frame: 'e8e2d4' },
      base: { h: 0.5 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 30, over: 0.3, verge: 'board' }
    },
    {
      of: {
        ring: [[-23.4,-13.8],[-25.3,-5.2],[-9.1,-2.25],[23.2,4.6],[23.7,-4.5],[2.8,-9.1],[3.1,-10.4],[-7.6,-12.6],[-8.3,-10.5]]
      },
      h: 9.4,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 1.3, h: 0.66, sillAt: 0.2, surround: 'arch', trim: 'e0cfa8', frame: 'e8e2d4' },
      base: { h: 0.5 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 32, over: 0.3, verge: 'board' }
    },
    {
      of: {
        ring: [[-9.1,-2.25],[-11.7,8.5],[-19.1,7],[-20.6,14.4],[-8.2,16.6],[-7.2,11.7],[-2.1,12.8],[-1.2,8.7],[-1.2,-0.7]]
      },
      h: 7.4,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 1.3, h: 0.66, sillAt: 0.2, surround: 'arch', trim: 'e0cfa8', frame: 'e8e2d4' },
      base: { h: 0.5 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 28, over: 0.3, verge: 'board' }
    },
    {
      of: { ring: [[-1.2,-0.7],[-1.2,8.7],[21.4,13.9],[23.2,4.6]] },
      h: 8.8,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 1.3, h: 0.66, sillAt: 0.2, surround: 'arch', trim: 'e0cfa8', frame: 'e8e2d4' },
      base: { h: 0.5 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 34, over: 0.3, verge: 'board' }
    },
    {
      of: {
        ring: [[23.7,-4.5],[23.2,4.6],[21.4,13.9],[21.2,15.2],[34.6,18.3],[35.2,16],[41,17.3],[42.2,11.8],[40.5,4.8],[38.8,-0.6],[30.7,-2.3]]
      },
      h: 10.4,
      floors: 3,
      face: { style: 'arched', bay: 3.4, w: 1.3, h: 0.66, sillAt: 0.2, surround: 'arch', trim: 'e0cfa8', frame: 'e8e2d4' },
      base: { h: 0.5 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: { ring: [[23.7,-4.5],[31.1,-5.7],[34.9,-10.4],[32.3,-16.3],[26.5,-17.4],[22.3,-12.4],[24.1,-6.8]] },
      h: 8.4,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 1.3, h: 0.66, sillAt: 0.2, surround: 'arch', trim: 'e0cfa8', frame: 'e8e2d4' },
      base: { h: 0.5 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 32, over: 0.3 }
    },
    {
      of: { rect: [14.6,-23.2,9,19,13] },
      h: 7.2,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 1.3, h: 0.66, sillAt: 0.2, surround: 'arch', trim: 'e0cfa8', frame: 'e8e2d4' },
      base: { h: 0.6 },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 38, over: 0.3, verge: 'board', dir: 103, gableColor: 'a45a45' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'chimneys', at: [[14.4,-18,13.8,1.1,0.8,13],[-16,-8,14,1,0.8],[10,4,13.6,1,0.8]], color: '9a5440' },
    { t: 'front', mass: 4, edge: 3, x: 6.5, w: 9, shape: 'raised', h: 3.4, thick: 0.6, out: 0.1 },
    { t: 'box', at: [26.9,10.9,17.4], size: [0.55,2.3,0.14], color: '4f9a4c', deg: -13, near: 1 },
    { t: 'box', at: [28.9,10.9,17.4], size: [0.55,2.3,0.14], color: '4f9a4c', deg: -13, near: 1 },
    { t: 'box', at: [27.9,11.8,17.4], size: [2,0.5,0.14], color: '4f9a4c', deg: -13, near: 1 }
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

// Fort Ramsay: A gun house of the Fort Peninsula battery on Gaspe Bay: a weathered concrete emplacement with a heavy overhanging roof, a low curved apron wall and a long black 4.7 inch gun on its pedestal.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_ramsay',
  title: 'Fort Ramsay',
  anchor: [-64.3966,48.853],
  heading: 6,
  description: 'A gun house of the Fort Peninsula battery on Gaspe Bay: a weathered concrete emplacement with a heavy overhanging roof, a low curved apron wall and a long black 4.7 inch gun on its pedestal.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'aaa598', base: '928d80' },
  mat: { wall: 'concrete_plain', base: 'concrete_plain' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    { t: 'box', at: [0,-0.4,-0.4], size: [8.6,0.5,7.2], color: '928d80', deg: 0 },
    { t: 'box', at: [0,0.05,-3.55], size: [8.6,3.5,0.7], color: 'aaa598', deg: 0 },
    { t: 'box', at: [0,0.08,-3.17], size: [7.4,1.5,0.08], color: '5a5750', deg: 0 },
    { t: 'box', at: [-3.95,0.06,-1.9], size: [0.7,3.46,2.7], color: 'aaa598', deg: 0 },
    { t: 'box', at: [3.95,0.06,-1.9], size: [0.7,3.46,2.7], color: 'aaa598', deg: 0 },
    { t: 'box', at: [2.6,0.1,-3.11], size: [0.9,2.1,0.06], color: '17150f', deg: 0 },
    { t: 'box', at: [0,3.5,-2.2], size: [9.6,0.95,3.8], color: 'aaa598', deg: 0 },
    { t: 'box', at: [0,3.62,0], size: [8.4,0.72,0.9], color: '928d80', deg: 0 },
    { t: 'box', at: [0,3.75,0.6], size: [6.4,0.5,0.5], color: 'aaa598', deg: 0 },
    {
      t: 'wall',
      path: [[-4.3,-0.6],[-3.8,1.8],[-1.8,3.1],[1.8,3.1],[3.8,1.8],[4.3,-0.6]],
      h: 0.95,
      thick: 0.55,
      color: 'aaa598'
    },
    { t: 'turned', at: [0,0.2], layers: [[0,0.95],[0.2,0.95],[0.21,0.55],[1,0.35],[1.5,0.36]], n: 14, color: '25282a' },
    { t: 'box', at: [0,1.4,0.2], size: [0.9,0.6,1.1], color: '2f3335', deg: 0 },
    {
      t: 'rods',
      color: '25282a',
      lines: [[[1.1,1.4,-1],[0,1.85,0.2],0.3],[[0,1.85,0.2],[-1.6,2.55,2],0.2],[[-1.6,2.55,2],[-3.6,3.35,4.2],0.13]]
    },
    { t: 'box', at: [1.7,0.1,-0.9], size: [0.3,0.9,0.5], color: '4a6b52', deg: 0 }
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

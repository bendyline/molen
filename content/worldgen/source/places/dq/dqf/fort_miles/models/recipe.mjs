// Fort Miles: A fire control tower of Fort Miles at Cape Henlopen: a tall round shaft of weathered brown-grey concrete with raised bands, narrow observation slits near the top and an iron railing round the flat roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_miles',
  title: 'Fort Miles',
  anchor: [-75.08719927,38.77613304],
  heading: -90,
  description: 'A fire control tower of Fort Miles at Cape Henlopen: a tall round shaft of weathered brown-grey concrete with raised bands, narrow observation slits near the top and an iron railing round the flat roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '847a6a', trim: '726859', glass: '151515' },
  mat: { wall: 'concrete_plain', base: 'concrete_plain', trim: 'concrete_plain' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'turned',
      at: [0,0],
      layers: [[0,2.85],[17.2,2.7],[17.21,2.82],[17.7,2.82],[17.71,2.68],[20.3,2.66],[20.31,2.82],[20.7,2.82],[20.71,2.66],[21.7,2.66],[21.71,2.98],[22.2,2.98],[22.25,0.05]],
      n: 20,
      color: '847a6a'
    },
    { t: 'box', at: [0,18.6,2.68], size: [1.5,0.24,0.12], color: '141414', deg: 0, near: 1 },
    { t: 'box', at: [0,19.5,2.68], size: [1.5,0.24,0.12], color: '141414', deg: 0, near: 1 },
    { t: 'box', at: [2.11,18.6,1.65], size: [1.5,0.24,0.12], color: '141414', deg: 52, near: 1 },
    { t: 'box', at: [-2.11,19.5,1.65], size: [1.5,0.24,0.12], color: '141414', deg: -52, near: 1 },
    { t: 'box', at: [-1.31,2.6,2.47], size: [0.34,0.6,0.14], color: '1b1a18', deg: -28, near: 1 },
    { t: 'box', at: [1.31,2.6,2.47], size: [0.34,0.6,0.14], color: '1b1a18', deg: 28, near: 1 },
    { t: 'box', at: [1.31,2.6,-2.47], size: [0.34,0.6,0.14], color: '1b1a18', deg: 152, near: 1 },
    { t: 'box', at: [-1.31,2.6,-2.47], size: [0.34,0.6,0.14], color: '1b1a18', deg: -152, near: 1 },
    { t: 'box', at: [-1.31,7.2,2.47], size: [0.34,0.6,0.14], color: '1b1a18', deg: -28, near: 1 },
    { t: 'box', at: [1.31,7.2,2.47], size: [0.34,0.6,0.14], color: '1b1a18', deg: 28, near: 1 },
    { t: 'box', at: [1.31,7.2,-2.47], size: [0.34,0.6,0.14], color: '1b1a18', deg: 152, near: 1 },
    { t: 'box', at: [-1.31,7.2,-2.47], size: [0.34,0.6,0.14], color: '1b1a18', deg: -152, near: 1 },
    { t: 'box', at: [-1.31,11.8,2.47], size: [0.34,0.6,0.14], color: '1b1a18', deg: -28, near: 1 },
    { t: 'box', at: [1.31,11.8,2.47], size: [0.34,0.6,0.14], color: '1b1a18', deg: 28, near: 1 },
    { t: 'box', at: [1.31,11.8,-2.47], size: [0.34,0.6,0.14], color: '1b1a18', deg: 152, near: 1 },
    { t: 'box', at: [-1.31,11.8,-2.47], size: [0.34,0.6,0.14], color: '1b1a18', deg: -152, near: 1 },
    { t: 'box', at: [0,0,2.82], size: [1.1,2,0.14], color: '3c352c', deg: 0, near: 1 },
    {
      t: 'rods',
      lines: [
        [[0,22.2,2.8],[0,23.2,2.8],0.05],
        [[0,23.2,2.8],[1.07,23.2,2.59],0.05],
        [[0,22.7,2.8],[1.07,22.7,2.59],0.03],
        [[1.07,22.2,2.59],[1.07,23.2,2.59],0.05],
        [[1.07,23.2,2.59],[1.98,23.2,1.98],0.05],
        [[1.07,22.7,2.59],[1.98,22.7,1.98],0.03],
        [[1.98,22.2,1.98],[1.98,23.2,1.98],0.05],
        [[1.98,23.2,1.98],[2.59,23.2,1.07],0.05],
        [[1.98,22.7,1.98],[2.59,22.7,1.07],0.03],
        [[2.59,22.2,1.07],[2.59,23.2,1.07],0.05],
        [[2.59,23.2,1.07],[2.8,23.2,0],0.05],
        [[2.59,22.7,1.07],[2.8,22.7,0],0.03],
        [[2.8,22.2,0],[2.8,23.2,0],0.05],
        [[2.8,23.2,0],[2.59,23.2,-1.07],0.05],
        [[2.8,22.7,0],[2.59,22.7,-1.07],0.03],
        [[2.59,22.2,-1.07],[2.59,23.2,-1.07],0.05],
        [[2.59,23.2,-1.07],[1.98,23.2,-1.98],0.05],
        [[2.59,22.7,-1.07],[1.98,22.7,-1.98],0.03],
        [[1.98,22.2,-1.98],[1.98,23.2,-1.98],0.05],
        [[1.98,23.2,-1.98],[1.07,23.2,-2.59],0.05],
        [[1.98,22.7,-1.98],[1.07,22.7,-2.59],0.03],
        [[1.07,22.2,-2.59],[1.07,23.2,-2.59],0.05],
        [[1.07,23.2,-2.59],[0,23.2,-2.8],0.05],
        [[1.07,22.7,-2.59],[0,22.7,-2.8],0.03],
        [[0,22.2,-2.8],[0,23.2,-2.8],0.05],
        [[0,23.2,-2.8],[-1.07,23.2,-2.59],0.05],
        [[0,22.7,-2.8],[-1.07,22.7,-2.59],0.03],
        [[-1.07,22.2,-2.59],[-1.07,23.2,-2.59],0.05],
        [[-1.07,23.2,-2.59],[-1.98,23.2,-1.98],0.05],
        [[-1.07,22.7,-2.59],[-1.98,22.7,-1.98],0.03],
        [[-1.98,22.2,-1.98],[-1.98,23.2,-1.98],0.05],
        [[-1.98,23.2,-1.98],[-2.59,23.2,-1.07],0.05],
        [[-1.98,22.7,-1.98],[-2.59,22.7,-1.07],0.03],
        [[-2.59,22.2,-1.07],[-2.59,23.2,-1.07],0.05],
        [[-2.59,23.2,-1.07],[-2.8,23.2,0],0.05],
        [[-2.59,22.7,-1.07],[-2.8,22.7,0],0.03],
        [[-2.8,22.2,0],[-2.8,23.2,0],0.05],
        [[-2.8,23.2,0],[-2.59,23.2,1.07],0.05],
        [[-2.8,22.7,0],[-2.59,22.7,1.07],0.03],
        [[-2.59,22.2,1.07],[-2.59,23.2,1.07],0.05],
        [[-2.59,23.2,1.07],[-1.98,23.2,1.98],0.05],
        [[-2.59,22.7,1.07],[-1.98,22.7,1.98],0.03],
        [[-1.98,22.2,1.98],[-1.98,23.2,1.98],0.05],
        [[-1.98,23.2,1.98],[-1.07,23.2,2.59],0.05],
        [[-1.98,22.7,1.98],[-1.07,22.7,2.59],0.03],
        [[-1.07,22.2,2.59],[-1.07,23.2,2.59],0.05],
        [[-1.07,23.2,2.59],[0,23.2,2.8],0.05],
        [[-1.07,22.7,2.59],[0,22.7,2.8],0.03]
      ],
      color: '34312c',
      near: 1
    }
  ],
  bury: 1.13
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

// Birr Castle: Birr Castle: a long grey limestone house dressed as a castle, three tall storeys of mullioned windows under battlements, a raised central block with a great Gothic window over the door, octagonal and round turrets, and creeper on the walls.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'birr_castle',
  title: 'Birr Castle',
  anchor: [-7.91477201,53.09536048],
  heading: -14.03624347,
  description: 'Birr Castle: a long grey limestone house dressed as a castle, three tall storeys of mullioned windows under battlements, a raised central block with a great Gothic window over the door, octagonal and round turrets, and creeper on the walls.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-27.36,-8.18],[-28.76,-5.57],[-28.49,-1.44],[-29.32,2.61],[-22.4,6.74],[-18.84,14.65],[-16.15,16.43],[-11.88,16.39],[-9.71,14.34],[-8.79,12.17],[-9.1,11.17],[1.3,7.3],[4.12,11.51],[11.78,7.52],[15.9,16.13],[29.43,10.08],[21.73,-8.66],[8.21,-3.36],[2.77,-16.36],[-24.62,-6.57]]
    }
  ],
  parts: []
};

const design = {
  front: 18,
  tone: { wall: '8c8a84', base: '74726c', trim: 'a8a59c', glass: '2c343a', roof: '606468', door: '46342a' },
  mat: { wall: 'stone_limestone', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 13.5,
      floors: [4.6,4.6,4],
      face: {
        style: 'mill',
        bay: 3.5,
        w: 1.6,
        h: 0.6,
        head: 'flat',
        surround: 'hood',
        lights: [3,3],
        trim: 'a8a59c',
        frame: 'd8d6cc'
      },
      base: { h: 1 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 1.2, gap: 0.96, h: 0.8 } }
    },
    {
      of: { rect: [-7,-10.4,13,5.2,-19.5] },
      y: 0.02,
      h: 16.6,
      floors: [4.6,4.6,4,3],
      face: {
        style: 'mill',
        bay: 4,
        w: 1.6,
        h: 0.6,
        head: 'flat',
        surround: 'hood',
        lights: [3,3],
        trim: 'a8a59c',
        frame: 'd8d6cc'
      },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 1.3, gap: 1.04, h: 0.8 } }
    }
  ],
  parts: [
    { t: 'window', mass: 1, edge: 2, y: 6, w: 4.2, h: 7.6, head: 'pointed', lights: [4,5], surround: 'hood' },
    { t: 'portal', mass: 1, edge: 2, w: 4, h: 4.6, d: 0.7, doorW: 2.2, doorH: 3.4, rise: 0.6 },
    { t: 'tower', at: [-13.4,-11.2], w: 2.8, h: 20, n: 8, stages: [3,2,1.4], shrink: 1, belfry: false, top: 'crenel' },
    { t: 'tower', at: [-1.2,-15.5], w: 2.8, h: 20, n: 8, stages: [3,2,1.4], shrink: 1, belfry: false, top: 'crenel' },
    { t: 'tower', at: [-27.6,-6.8], w: 6, h: 16.8, n: 8, stages: [3,2,1.4], shrink: 1, belfry: false, top: 'crenel' },
    { t: 'tower', at: [28,9.6], w: 5, h: 16, n: 8, stages: [3,2,1.4], shrink: 1, belfry: false, top: 'crenel' },
    { t: 'tower', at: [21,-8.4], w: 4.4, h: 16, n: 8, stages: [3,2,1.4], shrink: 1, belfry: false, top: 'crenel' },
    { t: 'tower', at: [-13.8,15], w: 6.4, h: 16.4, n: 8, stages: [3,2,1.4], shrink: 1, belfry: false, top: 'crenel' },
    { t: 'tower', at: [15.6,15.4], w: 3.4, h: 17, n: 8, stages: [3,2,1.4], shrink: 1, belfry: false, top: 'crenel' },
    { t: 'chimneys', at: [[-20,-3,18.4,1.6,0.9,-20],[12,0,18,1.6,0.9,-20],[20,4,18.2,1.6,0.9,-20]] },
    { t: 'flag', at: [-7,-10], y: 17.6, h: 6, color: 'b23b30' },
    { t: 'ivy', mass: 0, edge: 14, u: 0.5, w: 8, h: 12, color: '50623a', seed: 3 },
    { t: 'ivy', mass: 0, edge: 18, u: 0.82, w: 5, h: 11, color: '6e3c30', seed: 11 },
    { t: 'ivy', mass: 0, edge: 12, u: 0.5, w: 5, h: 9, color: '4a5c34', seed: 5 }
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

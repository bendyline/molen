// University of Kansas Natural History Museum: Dyche Hall, the natural history museum of the University of Kansas: rough tan limestone in Romanesque style with a tall square tower under a red pyramidal cap, a great arched portal, an arcaded top floor, rounded bays and red tile roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'university_of_kansas_natural_history_museum',
  title: 'University of Kansas Natural History Museum',
  anchor: [-95.24377348,38.95857507],
  heading: -90,
  description: 'Dyche Hall, the natural history museum of the University of Kansas: rough tan limestone in Romanesque style with a tall square tower under a red pyramidal cap, a great arched portal, an arcaded top floor, rounded bays and red tile roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[13.87,-22.18],[12.01,-20.33],[12.01,-11.74],[5.51,-11.74],[5.51,-5.24],[0.4,-5.24],[0.4,-16.15],[-5.87,-22.42],[-17.47,-22.42],[-23.74,-15.92],[-23.74,-5.24],[-32.33,-5.24],[-32.33,18.21],[-20.72,18.21],[-20.72,20.07],[-19.1,21.7],[-15.85,21.7],[-14.46,20.07],[-14.46,19.38],[-8.42,19.38],[-8.42,20.54],[-1.45,20.54],[-1.45,18.45],[9.23,18.45],[9.23,15.43],[31.52,15.43],[31.52,-10.11],[29.43,-10.11],[29.43,-12.43],[30.35,-12.43],[30.35,-18.7],[29.19,-18.7],[29.19,-20.56],[27.34,-22.42]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'a88e68', trim: 'd0bf9a', roof: '8e4434', base: '8f7a5c', glass: '333a40', door: '4a3222' },
  mat: { wall: 'stone_sandstone', roof: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 15,
      floors: [4.6,4.4,3],
      face: {
        style: 'arched',
        bay: 3.6,
        w: 1.5,
        h: 0.62,
        sillAt: 0.2,
        surround: 'arch',
        rows: { "2": { style: 'arched', bay: 2, w: 1.2, h: 0.72, sillAt: 0.16, surround: 'arch' } }
      },
      base: { h: 2, out: 0.2 },
      courses: [1,2],
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 28, over: 0.6, top: 19 }
    },
    {
      of: { circle: [-12,19.2,3.6,10,0] },
      h: 13.6,
      floors: [4.6,4.4,3],
      face: { style: 'arched', bay: 2.2, w: 1, h: 0.62, sillAt: 0.2, surround: 'arch' },
      base: { h: 2 },
      courses: [1,2],
      cornice: 'corbel',
      roof: { type: 'cone', rise: 3, over: 0.4 },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'portal',
      mass: 0,
      edge: 22,
      u: 0.38,
      w: 8,
      h: 8.4,
      d: 1.6,
      rise: 2.4,
      doorW: 4.4,
      doorH: 5.6,
      roofColor: '8e4434'
    },
    { t: 'steps', mass: 0, edge: 22, u: 0.38, n: 9, w: 8, h: 1.8, out: 3.6 },
    {
      t: 'tower',
      at: [9.8,16],
      w: 6.4,
      h: 28,
      stages: [2.6,1.2,1],
      shrink: 0.97,
      belfry: { n: 2, w: 1.3, h: 0.65, head: 'round' },
      cornice: 'corbel',
      top: 'pyramid',
      topH: 6.6,
      topColor: '8e4434',
      finial: 'spire',
      pinnacles: 2.2,
      quoins: 'd0bf9a',
      deg: 0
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

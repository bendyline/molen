// Market Hall Museum, Warwick: The Market Hall in Warwick, built in 1670 and now a museum: a square-cut two-storey block of weathered sandstone with big round-arched ground-floor windows, sash windows above, a hipped roof with dormers, a balustraded platform and an octagonal cupola.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'market_hall_museum_warwick',
  title: 'Market Hall Museum, Warwick',
  anchor: [-1.59066848,52.28176624],
  heading: 23.199,
  description: 'The Market Hall in Warwick, built in 1670 and now a museum: a square-cut two-storey block of weathered sandstone with big round-arched ground-floor windows, sash windows above, a hipped roof with dormers, a balustraded platform and an octagonal cupola.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[11.2,7.95],[11.85,-7.23],[-11.85,-7.8],[-11.75,7.26]]}], parts: [] };

const design = {
  ground: false,
  front: 3,
  tone: { wall: '97805f', trim: 'd2cab6', roof: '4e4a46', base: '7c6c54', glass: '303c44', door: '2a2826' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 8.8,
      floors: [4.9,3.9],
      face: {
        bay: 4.4,
        w: 1.3,
        h: 0.55,
        lights: [3,4],
        surround: 'flat',
        frame: 'e6e2d6',
        rows: {
          "0": {
            style: 'arched',
            head: 'round',
            surround: 'arch',
            bay: 4.4,
            w: 2.9,
            h: 0.8,
            sillAt: 0.12,
            lights: [4,4],
            frame: '3c4040'
          }
        }
      },
      base: { h: 0.6, out: 0.14 },
      courses: [1],
      quoins: 'a89070',
      cornice: 'classical',
      roof: { type: 'hip', pitch: 36, over: 0.5, top: 11.9 }
    },
    {
      of: { rect: [0,0.1,13,5.6,1.2] },
      y: 11.7,
      h: 0.5,
      face: 'blank',
      base: false,
      cornice: 'simple',
      corniceColor: 'd2cab6',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 1, edges: 'all', kind: 'stone', y: 0.5 },
    { t: 'dormers', mass: 0, edges: [3,1], n: 3, w: 1.3, h: 1.3, in: 0.4, roof: 'gable' },
    {
      t: 'dome',
      at: [0,0.1],
      y: 12.2,
      r: 1.4,
      n: 8,
      columns: 0,
      drum: 2.6,
      wins: 8,
      rise: 1.3,
      finial: 'spire',
      finialH: 1.6,
      dome: '7a7460'
    },
    { t: 'door', mass: 0, edge: 3, x: 6.9, w: 1.3, h: 2.5, head: 'round' },
    { t: 'sign', mass: 0, edge: 3, text: 'M  U  S  E  U  M', h: 0.65, y: 4.55, w: 14, color: '5a4634' }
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

// Coalhouse Fort: Coalhouse Fort on the Thames: a Victorian horseshoe of granite-faced gun casemates with big ports toward the river, closed across the back by yellow-brown brick barracks, with turf-covered roofs round a parade ground.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'coalhouse_fort',
  title: 'Coalhouse Fort',
  anchor: [0.43250068,51.4652134],
  heading: 60.9453959,
  description: 'Coalhouse Fort on the Thames: a Victorian horseshoe of granite-faced gun casemates with big ports toward the river, closed across the back by yellow-brown brick barracks, with turf-covered roofs round a parade ground.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: '98928a', wall2: 'a08562', trim: 'b4ae9e', base: '7e786e', roof: '79784e', glass: '20231f' },
  mat: { wall: 'stone_granite', wall2: 'brick', roof: 'gravel' },
  masses: [
    {
      of: {
        ring: [[36.5,41.4],[48.2,41],[54.3,39.3],[61.5,35.2],[69.6,28.2],[78,15.8],[81,4.2],[81,-6.9],[78.1,-16.6],[72.7,-25.6],[64.5,-34],[56.1,-39.1],[46.5,-42.5],[32.6,-43.8],[1,-44.4],[0,-30.7],[22.9,-31.4],[46.6,-29.2],[56.1,-24.1],[62.9,-13.4],[65.9,-3],[63.9,8.9],[58,17.3],[49.9,23.4],[39.3,26.5],[35.6,24.3],[34.6,30.7]]
      },
      h: 8,
      floors: 2,
      face: {
        style: 'mill',
        bay: 7.6,
        w: 2.3,
        h: 0.24,
        sillAt: 0.3,
        head: 'segment',
        surround: 'flat',
        lights: [1,1],
        trim: 'b4ae9e',
        frame: '33302c',
        glass: '14120f',
        rows: { "0": { w: 0.8, h: 0.2 } }
      },
      faces: {
        "15": { style: 'arched', bay: 6.4, w: 3.4, h: 0.62, glass: '1a1714', frame: '6a6258' },
        "16": { style: 'arched', bay: 6.4, w: 3.4, h: 0.62, glass: '1a1714', frame: '6a6258' },
        "17": { style: 'arched', bay: 6.4, w: 3.4, h: 0.62, glass: '1a1714', frame: '6a6258' },
        "18": { style: 'arched', bay: 6.4, w: 3.4, h: 0.62, glass: '1a1714', frame: '6a6258' },
        "19": { style: 'arched', bay: 6.4, w: 3.4, h: 0.62, glass: '1a1714', frame: '6a6258' },
        "20": { style: 'arched', bay: 6.4, w: 3.4, h: 0.62, glass: '1a1714', frame: '6a6258' },
        "21": { style: 'arched', bay: 6.4, w: 3.4, h: 0.62, glass: '1a1714', frame: '6a6258' },
        "22": { style: 'arched', bay: 6.4, w: 3.4, h: 0.62, glass: '1a1714', frame: '6a6258' },
        "23": { style: 'arched', bay: 6.4, w: 3.4, h: 0.62, glass: '1a1714', frame: '6a6258' },
        "24": { style: 'arched', bay: 6.4, w: 3.4, h: 0.62, glass: '1a1714', frame: '6a6258' },
        "25": { style: 'arched', bay: 6.4, w: 3.4, h: 0.62, glass: '1a1714', frame: '6a6258' }
      },
      base: { h: 1.1, out: 0.35 },
      courses: [1],
      cornice: 'band',
      corniceColor: 'b4ae9e',
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: {
        ring: [[1,-44.4],[-76.3,-17.9],[-81.5,-12.7],[-79.8,-8.6],[-63.4,-14.4],[-62.6,-11.8],[-54.1,-13.5],[-45.1,-11.2],[-38.4,15.4],[-50.3,18.4],[-44,44.5],[-16.6,37.8],[-19.8,24.8],[7.3,18.1],[11.2,33],[34.6,30.7],[35.6,24.3],[15.1,24.8],[12.1,11],[-28.6,19.2],[-26.1,32.7],[-38.1,34.8],[-41.9,20.5],[-31.6,17.7],[-41.1,-17.3],[0,-30.7]]
      },
      h: 7.6,
      floors: 2,
      slot: 'wall2',
      face: { style: 'mill', bay: 4.2, w: 1.1, h: 0.5, head: 'segment', surround: 'lintel', trim: 'c2b8a4', frame: 'd8d4c8' },
      base: { h: 0.5 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    {
      t: 'chimneys',
      at: [[-20,-26,10.6,1.4,0.8,0],[-40,25,10.6,1.4,0.8,0],[-33,1,10.6,0.8,1.4,0],[20,29,10.6,1.4,0.8,0]]
    },
    { t: 'door', mass: 1, edge: 8, w: 2.6, h: 3.6, head: 'round', surround: true }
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

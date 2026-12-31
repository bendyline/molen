// Five Civilized Tribes Museum: The old Union Indian Agency in Muskogee: a two-storey house of brown sandstone with arched upper windows, a bracketed white cornice, a low hipped roof and white columned porches with balustraded decks at both ends.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'five_civilized_tribes_museum',
  title: 'Five Civilized Tribes Museum',
  anchor: [-95.41441934,35.76642831],
  heading: 10.784,
  description: 'The old Union Indian Agency in Muskogee: a two-storey house of brown sandstone with arched upper windows, a bracketed white cornice, a low hipped roof and white columned porches with balustraded decks at both ends.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: '8c6a4c', trim: 'e8e4d8', roof: '645a58', base: '746050', glass: '30363a', door: '4e3426' },
  mat: { wall: 'stone_sandstone', roof: 'shingle_asphalt', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { ring: [[-10.6,5.3],[10.5,5.3],[10.5,-6.6],[-10.6,-6.6]] },
      h: 8.4,
      floors: [4.2,4.2],
      face: { bay: 3.4, w: 1.15, h: 0.6, head: 'segment', surround: 'hood', trim: 'cdbd9c' },
      base: { h: 0.7 },
      cornice: 'classical',
      corniceScale: 1.5,
      roof: { type: 'hip', pitch: 22, over: 0.7, top: 10.2 }
    }
  ],
  parts: [
    { t: 'portico', mass: 0, edge: 1, w: 8.4, depth: 2.6, y: 0.7, h: 3.4, n: 4, r: 0.17, order: 'doric', ped: 0 },
    { t: 'door', mass: 0, edge: 1, w: 1.4, h: 2.9, y: 0.7, head: 'round' },
    { t: 'steps', mass: 0, edge: 1, n: 3, w: 4, h: 0.7, out: 3.6 },
    { t: 'portico', mass: 0, edge: 3, w: 8.4, depth: 2.6, y: 0.7, h: 3.4, n: 4, r: 0.17, order: 'doric', ped: 0 },
    { t: 'door', mass: 0, edge: 3, w: 1.4, h: 2.9, y: 0.7, head: 'round' },
    { t: 'steps', mass: 0, edge: 3, n: 3, w: 4, h: 0.7, out: 3.6 },
    {
      t: 'rods',
      color: 'e8e4d8',
      lines: [
        [[13.2,5.55,-4.8],[13.2,5.55,3.5],0.09],
        [[13.2,4.6,-4.8],[13.2,5.55,-4.8],0.05],
        [[13.2,4.6,-4.279999999999999],[13.2,5.55,-4.279999999999999],0.05],
        [[13.2,4.6,-3.76],[13.2,5.55,-3.76],0.05],
        [[13.2,4.6,-3.2399999999999998],[13.2,5.55,-3.2399999999999998],0.05],
        [[13.2,4.6,-2.7199999999999998],[13.2,5.55,-2.7199999999999998],0.05],
        [[13.2,4.6,-2.1999999999999997],[13.2,5.55,-2.1999999999999997],0.05],
        [[13.2,4.6,-1.6799999999999997],[13.2,5.55,-1.6799999999999997],0.05],
        [[13.2,4.6,-1.1599999999999997],[13.2,5.55,-1.1599999999999997],0.05],
        [[13.2,4.6,-0.6399999999999997],[13.2,5.55,-0.6399999999999997],0.05],
        [[13.2,4.6,-0.1200000000000001],[13.2,5.55,-0.1200000000000001],0.05],
        [[13.2,4.6,0.40000000000000036],[13.2,5.55,0.40000000000000036],0.05],
        [[13.2,4.6,0.9200000000000008],[13.2,5.55,0.9200000000000008],0.05],
        [[13.2,4.6,1.4400000000000004],[13.2,5.55,1.4400000000000004],0.05],
        [[13.2,4.6,1.96],[13.2,5.55,1.96],0.05],
        [[13.2,4.6,2.4800000000000004],[13.2,5.55,2.4800000000000004],0.05],
        [[13.2,4.6,3.000000000000001],[13.2,5.55,3.000000000000001],0.05],
        [[13.2,4.6,3.5200000000000005],[13.2,5.55,3.5200000000000005],0.05]
      ]
    },
    {
      t: 'rods',
      color: 'e8e4d8',
      lines: [
        [[-13.2,5.55,-4.8],[-13.2,5.55,3.5],0.09],
        [[-13.2,4.6,-4.8],[-13.2,5.55,-4.8],0.05],
        [[-13.2,4.6,-4.279999999999999],[-13.2,5.55,-4.279999999999999],0.05],
        [[-13.2,4.6,-3.76],[-13.2,5.55,-3.76],0.05],
        [[-13.2,4.6,-3.2399999999999998],[-13.2,5.55,-3.2399999999999998],0.05],
        [[-13.2,4.6,-2.7199999999999998],[-13.2,5.55,-2.7199999999999998],0.05],
        [[-13.2,4.6,-2.1999999999999997],[-13.2,5.55,-2.1999999999999997],0.05],
        [[-13.2,4.6,-1.6799999999999997],[-13.2,5.55,-1.6799999999999997],0.05],
        [[-13.2,4.6,-1.1599999999999997],[-13.2,5.55,-1.1599999999999997],0.05],
        [[-13.2,4.6,-0.6399999999999997],[-13.2,5.55,-0.6399999999999997],0.05],
        [[-13.2,4.6,-0.1200000000000001],[-13.2,5.55,-0.1200000000000001],0.05],
        [[-13.2,4.6,0.40000000000000036],[-13.2,5.55,0.40000000000000036],0.05],
        [[-13.2,4.6,0.9200000000000008],[-13.2,5.55,0.9200000000000008],0.05],
        [[-13.2,4.6,1.4400000000000004],[-13.2,5.55,1.4400000000000004],0.05],
        [[-13.2,4.6,1.96],[-13.2,5.55,1.96],0.05],
        [[-13.2,4.6,2.4800000000000004],[-13.2,5.55,2.4800000000000004],0.05],
        [[-13.2,4.6,3.000000000000001],[-13.2,5.55,3.000000000000001],0.05],
        [[-13.2,4.6,3.5200000000000005],[-13.2,5.55,3.5200000000000005],0.05]
      ]
    },
    {
      t: 'bay',
      mass: 0,
      edge: 0,
      u: 0.45,
      w: 4,
      depth: 1.1,
      y: 0.7,
      h: 3.5,
      shape: 'cant',
      roof: 'flat',
      color: 'e8e4d8'
    },
    { t: 'wall', path: [[-4,-3],[4,-3],[4,2],[-4,2]], closed: true, thick: 0.12, h: 11.1, color: 'e8e4d8' },
    { t: 'chimneys', at: [[-7,-0.6,11.8,0.7,0.7],[7,-0.6,11.8,0.7,0.7]], color: '8a5a48' }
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

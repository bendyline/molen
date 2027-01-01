// Leeds Industrial Museum at Armley Mills: Armley Mills, the Leeds Industrial Museum, on an island in the River Aire: a long four-storey stone mill with many small-paned windows, lower stone ranges under grey slate round the yard and a tall stone chimney.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'leeds_industrial_museum_at_armley_mills',
  title: 'Leeds Industrial Museum at Armley Mills',
  anchor: [-1.5825807,53.80293036],
  heading: -73.887,
  description: 'Armley Mills, the Leeds Industrial Museum, on an island in the River Aire: a long four-storey stone mill with many small-paned windows, lower stone ranges under grey slate round the yard and a tall stone chimney.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[14.15,14.06],[12.25,19.56],[14.55,19.26],[13.45,25.63],[17.1,26.79],[18.58,20.49],[19.4,20.8],[20.93,14.67],[20.05,-3.62],[11.87,-2.72]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  bury: 3,
  ground: false,
  tone: { wall: '8c7a60', trim: 'b9aa8a', roof: '5a5d61', base: '6f614c', glass: '303c44', door: '7a3a34' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: {
        ring: [[-20.83,-2.82],[5.73,-6.82],[24.74,-9.01],[33.27,-6.15],[32.68,-17.73],[30.19,-39.03],[4.34,-35.79],[-23.4,-31.7],[-23.45,-20.79]]
      },
      h: 14,
      floors: 4,
      face: { style: 'mill', bay: 3.1, w: 1.4, h: 0.56, lights: [3,4], head: 'flat', surround: 'lintel', frame: 'e2ddd0' },
      base: { h: 0.6, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 24, over: 0.3 }
    },
    {
      of: {
        ring: [[-37.58,-1.1],[-28.7,-2.75],[-31.36,-19.6],[-23.45,-20.79],[-23.4,-31.7],[-33.29,-30.05],[-33.39,-39.94],[-38.76,-36.92],[-42.07,-28.07],[-40.37,-19.01]]
      },
      y: 0.02,
      h: 7.4,
      floors: 2,
      face: { style: 'mill', bay: 3, w: 1.3, h: 0.52, lights: [2,3], head: 'flat', surround: 'lintel', frame: 'e2ddd0' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 27, over: 0.3 }
    },
    {
      of: {
        ring: [[25.26,37.27],[32.02,37.16],[32.34,38.9],[41.25,39.26],[41.95,13.74],[40.37,-6.36],[33.27,-6.15],[24.74,-9.01]]
      },
      y: 0.02,
      h: 7.6,
      floors: 2,
      face: { style: 'mill', bay: 3.4, w: 1.4, h: 0.55, lights: [3,3], head: 'flat', surround: 'lintel', frame: 'e2ddd0' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 30, over: 0.3 }
    },
    { of: 'plan', y: 0.02, h: 4, floors: 1, face: 'blank', cornice: 'eaves', roof: { type: 'gable', pitch: 28 } }
  ],
  parts: [
    { t: 'box', at: [16,0,12], size: [4.6,8,4.6], color: '8c7a60' },
    { t: 'box', at: [16,8,12], size: [5.2,0.6,5.2], color: 'a8997c' },
    { t: 'turned', at: [16,12], color: '93806a', layers: [[8.6,1.9],[34,1.25],[34.5,1.65],[35.4,1.65],[35.5,1.1]] },
    { t: 'door', mass: 0, edge: 0, u: 0.4, w: 2.2, h: 3, head: 'segment' },
    { t: 'veranda', mass: 2, edge: 7, depth: 2.2, h: 3, bay: 3, r: 0.09, color: '7a3a34', roof: 0.5 },
    { t: 'chimneys', near: 1, at: [[-20,-26,18.5,1.6,0.9],[28,-28,18.5,1.6,0.9],[33,30,12.5,0.9,1.4]], color: '7d6c54' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

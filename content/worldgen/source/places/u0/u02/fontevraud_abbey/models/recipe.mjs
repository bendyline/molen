// Fontevraud Abbey: Fontevraud Abbey: the pale Romanesque church with its long nave, transept, choir with chapels, square crossing tower with a dark slate louver stage and pyramid, and slim west turrets with slate cones; the large cloister with round arches, the refectory with its buttresses, the famous Romanesque kitchen with stone-scaled cones, and the wings of the Saint Benoît court. Separate outer buildings are left out. The kitchen and all heights except the tower are estimates from photographs and general knowledge of the place.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fontevraud_abbey',
  title: 'Fontevraud Abbey',
  anchor: [0.0521296,47.1814788],
  heading: 109,
  description: 'Fontevraud Abbey: the pale Romanesque church with its long nave, transept, choir with chapels, square crossing tower with a dark slate louver stage and pyramid, and slim west turrets with slate cones; the large cloister with round arches, the refectory with its buttresses, the famous Romanesque kitchen with stone-scaled cones, and the wings of the Saint Benoît court. Separate outer buildings are left out. The kitchen and all heights except the tower are estimates from photographs and general knowledge of the place.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-23.44,-26.42],[-22.86,-13.52],[-23.81,-13.2],[-23.93,-11.01],[-21.03,-10.72],[-20.95,-8.6],[-22.04,-8.66],[-21.77,-7.25],[-20.68,-7.19],[-20.42,-7.71],[-17.86,-7.74],[-17.92,-7.28],[-5.33,-6.89],[-5.33,-5.61],[-6.41,-5.66],[-6.47,-4.57],[-5.37,-4.52],[-5.39,-0.22],[-6.43,-0.08],[-6.45,3.57],[-5.36,3.63],[-5.45,7.1],[-6.54,7.04],[-6.66,8.59],[-5.57,8.64],[-5.59,12.3],[-6.62,12.43],[-6.65,15.45],[-5.63,15.32],[-5.65,19.62],[-6.67,19.75],[-6.66,21.04],[-5.83,20.96],[-5.72,25.65],[-6.74,25.79],[-6.91,28.42],[-5.82,28.47],[-5.91,32.58],[-6.87,32.91],[-6.92,34],[-6.02,34.12],[-6.11,38.88],[-6.87,39.14],[-6.97,41.96],[-6.14,41.89],[-6.06,42.72],[-4.14,42.71],[-4.14,42.06],[-2.67,41.99],[-2.79,42.88],[-0.67,42.8],[-0.68,42.16],[5.8,42.28],[5.88,43.12],[7.16,43.11],[7.28,42.21],[8.63,42.39],[8.61,52.91],[21.37,53.23],[21.47,42.9],[57.74,43.5],[57.58,53.65],[69.97,54.11],[70.03,53.65],[72.41,53.69],[71.91,56.01],[71.99,56.84],[73.93,58.11],[72.53,60.3],[72.88,61.91],[73.9,62.41],[75.45,62.52],[75.26,63.87],[75.53,64.64],[77.2,65.13],[79.7,64.27],[81.12,65.29],[82.09,65.6],[83.5,65.33],[84.2,64.87],[84.51,63.91],[84.49,62.62],[86.36,62.42],[87.63,61.76],[88.13,60.73],[87.86,59.32],[86.96,58.56],[86.42,55.74],[85.23,52.92],[86.19,52.6],[86.11,51.12],[84.89,50.69],[84.94,48.95],[83.97,48.64],[84.21,46.19],[86.32,46.11],[86.24,44.63],[84.12,44.72],[84.13,38.5],[86.43,38.35],[86.42,37.06],[84.18,36.77],[84.12,31.63],[86.81,31.34],[86.93,29.8],[84.37,29.83],[84.32,25.98],[87.08,25.89],[87.25,22.62],[84.48,22.7],[84.62,16.86],[86.93,16.71],[87.16,14.91],[84.35,14.82],[84.43,10.7],[85.08,10.69],[85.13,9.61],[87.24,9.52],[87.17,8.05],[85.49,8.19],[85.57,2.16],[87.04,2.08],[86.96,0.6],[84.33,0.44],[84.15,-5.08],[86.91,-5.18],[86.76,-6.84],[84.2,-6.81],[84.27,-12.21],[84.91,-12.21],[84.9,-12.85],[86.83,-12.87],[87.09,-12.1],[88.19,-12.05],[88.3,-12.95],[112.44,-12.68],[112.34,-3.63],[122.54,-3.92],[122.53,-31.39],[116.11,-31.33],[115.96,-27.4],[91.95,-27.3],[91.82,-27.68],[81.29,-27.7],[81.14,-30.01],[87.49,-30.27],[87.76,-74.36],[90.97,-74.4],[90.98,-86.85],[78.46,-87.05],[78.37,-83.58],[47.36,-83.85],[47.34,-85.78],[45.23,-85.69],[45.27,-87.42],[33.52,-87.88],[33.73,-74.86],[36.93,-74.89],[37.22,-51.6],[36.13,-51.65],[34.25,-47.14],[34.14,-38.73],[35.68,-38.62],[35.53,-27.84],[25.39,-27.99],[25.06,-28.95],[21.4,-28.98],[21.29,-27.44],[19.61,-27.94],[16.61,-27.33],[15.79,-25.33],[14.76,-25.19],[14.91,-23.53],[12.53,-23.56],[12.2,-25.16],[13.16,-25.49],[13.28,-26.39],[12.37,-26.51],[12.36,-27.8],[13.4,-27.93],[13.25,-28.96],[12.42,-28.89],[12.16,-29.65],[12.54,-30.43],[14.7,-31.61],[14.95,-32.76],[15.91,-32.45],[16.03,-33.36],[15,-33.86],[14.85,-35.52],[13.82,-36.67],[14.45,-37.96],[12.26,-38.07],[12.15,-36.53],[11.32,-36.45],[11.12,-37.03],[10.02,-37.08],[9.58,-36.5],[7.58,-38.6],[7.81,-39.75],[7.17,-40.39],[8.13,-41.36],[6.76,-42.82],[5.75,-42.04],[5.16,-42.48],[3.49,-42.34],[2.52,-43.3],[0.99,-42.13],[1.71,-41.3],[0.83,-39.49],[-0.27,-39.55],[-0.69,-37.68],[-4.1,-37.58],[-4.36,-38.35],[-6.34,-37.24],[-7.86,-35.43],[-8.18,-34.47],[-7.78,-33.31],[-5.78,-31.86],[-5.72,-26.08],[-8.03,-25.93],[-8.16,-26.95],[-8.88,-27.78],[-11.14,-28.72],[-13.25,-27.99],[-13.99,-25.17],[-25.31,-27.49],[-25.42,-26.59]],
      holes: [
        [[62.71,-5],[62.74,-8.66],[61.91,-8.58],[61.85,-7.49],[60.95,-7.61],[61.01,-8.71],[58,-8.74],[57.94,-7.65],[56.92,-7.51],[56.9,-8.79],[54.14,-8.7],[54.09,-7.6],[52.8,-7.6],[52.86,-8.68],[49.84,-8.72],[49.79,-7.63],[48.44,-7.81],[48.49,-8.9],[45.73,-8.81],[45.67,-7.72],[44.39,-7.7],[44.45,-8.8],[41.82,-8.96],[41.83,-7.68],[40.93,-7.8],[40.93,-7.16],[39.65,-7.15],[39.7,-8.88],[35.59,-8.97],[35.48,-7.42],[34.19,-7.41],[34.26,-7.86],[33.62,-7.85],[33.6,-9.14],[30.85,-9.05],[30.98,-8.02],[29.5,-7.94],[29.56,-9.04],[26.73,-9.13],[26.67,-8.04],[25.4,-8.04],[25.45,-9.12],[23.07,-9.16],[23.02,-8.07],[21.74,-8.06],[21.79,-9.15],[19.23,-9.13],[19.36,-8.09],[18.27,-8.15],[18.32,-9.25],[16.78,-9.35],[16.8,-8.08],[15.9,-8.19],[15.91,-6.91],[16.8,-6.79],[16.76,-5.7],[15.85,-5.82],[15.75,-2.99],[16.65,-2.88],[16.67,-1.59],[15.83,-1.52],[15.79,0.86],[16.62,0.78],[16.7,2.25],[15.81,2.14],[15.77,5.16],[16.6,5.08],[16.62,6.37],[15.79,6.44],[15.75,9.46],[16.39,9.45],[16.6,10.67],[15.7,10.54],[15.65,12.93],[16.56,13.04],[16.44,14.58],[15.6,14.66],[15.51,17.48],[16.34,17.41],[16.42,18.88],[15.58,18.96],[15.49,21.79],[16.32,21.71],[16.2,23.25],[15.56,23.26],[15.53,26.28],[16.17,26.27],[16.25,27.74],[15.35,27.63],[15.32,30.64],[16.22,30.76],[16.23,32.04],[15.33,31.92],[15.3,35.58],[16.13,35.51],[16.15,36.79],[17.88,36.84],[17.87,35.56],[18.77,35.67],[18.71,36.77],[21.92,36.73],[21.97,35.65],[23.45,35.56],[23.46,36.85],[26.03,36.82],[26.09,35.73],[27.17,35.78],[27.12,36.88],[30.33,36.84],[30.39,35.76],[31.47,35.8],[31.61,36.83],[34.44,36.93],[34.49,35.84],[36.03,35.96],[35.98,37.04],[39,37.08],[38.99,35.8],[40.14,36.04],[40.08,37.13],[43.3,37.1],[43.35,36.01],[44.63,36],[44.58,37.09],[47.6,37.13],[47.65,36.03],[48.74,36.09],[48.69,37.17],[51.51,37.28],[51.5,35.99],[52.78,35.99],[52.8,37.26],[55.81,37.3],[55.8,36.02],[56.89,36.07],[56.9,37.35],[59.92,37.39],[59.91,36.1],[60.81,36.23],[60.76,37.31],[62.04,37.31],[62.09,36.21],[64.02,36.19],[64.16,30.99],[62.24,31.01],[62.22,29.09],[64.2,29.26],[64.28,23.86],[62.36,23.89],[62.34,21.96],[64.33,22.13],[64.28,17],[62.28,16.83],[62.46,14.83],[64.38,14.82],[64.53,9.62],[62.34,9.51],[62.58,7.72],[64.51,7.69],[64.51,2.11],[62.53,1.94],[62.7,-0.06],[64.63,-0.07],[64.64,-5.02]],
        [[75.97,-72.45],[48.7,-72.5],[48.6,-57.23],[44.55,-57.13],[44.45,-48.07],[46.37,-48.1],[46.39,-46.17],[45.3,-46.22],[45.22,-40.83],[46.32,-40.78],[46.27,-39.04],[44.98,-39.03],[44.97,-34.09],[46.06,-34.03],[46.08,-32.76],[44.98,-32.8],[44.95,-29.14],[46.05,-29.1],[45.99,-28],[75.9,-27.78]]
      ]
    }
  ],
  parts: [],
  ground: {
    x: -24.9,
    z: -92.7,
    step: 7,
    nx: 23,
    h: [-5.7,-5.4,-5.2,-5,-4.7,-4.5,-4.2,-3.8,-3.4,-3,-2.5,-2.1,-1.6,-1.2,-0.9,-0.6,-0.4,-0.3,-0.2,-0.2,-0.3,-0.4,-0.5,-5.5,-5.2,-5.1,-4.9,-4.6,-4.2,-3.8,-3.4,-3,-2.6,-2.2,-1.8,-1.3,-1,-0.7,-0.5,-0.3,-0.3,-0.3,-0.3,-0.4,-0.5,-0.6,-5.2,-5,-4.7,-4.5,-4.2,-3.9,-3.5,-3.1,-2.7,-2.3,-1.9,-1.5,-1,-0.7,-0.5,-0.3,-0.2,-0.2,-0.2,-0.3,-0.4,-0.5,-0.7,-4.7,-4.5,-4.3,-4.1,-3.8,-3.5,-3.2,-2.8,-2.4,-2,-1.6,-1.2,-0.7,-0.4,-0.2,-0.1,0,0,-0.1,-0.2,-0.3,-0.5,-0.6,-4.2,-4.1,-3.9,-3.7,-3.4,-3.1,-2.8,-2.5,-2.1,-1.7,-1.2,-0.8,-0.4,-0.1,0.1,0.2,0.2,0.2,0.1,-0.1,-0.2,-0.3,-0.5,-3.9,-3.7,-3.5,-3.3,-3.1,-2.8,-2.5,-2.1,-1.7,-1.3,-0.9,-0.5,-0.1,0.2,0.3,0.4,0.4,0.4,0.2,0.1,-0.1,-0.2,-0.4,-3.6,-3.4,-3.2,-3,-2.7,-2.5,-2.1,-1.7,-1.4,-1,-0.6,-0.2,0.2,0.4,0.6,0.6,0.6,0.6,0.4,0.2,0.1,-0.1,-0.2,-3.3,-3.1,-2.9,-2.7,-2.4,-2.1,-1.7,-1.4,-1,-0.6,-0.2,0.2,0.5,0.7,0.8,0.8,0.7,0.6,0.5,0.3,0.2,0,-0.1,-3.1,-2.8,-2.6,-2.4,-2.1,-1.8,-1.4,-1,-0.6,-0.2,0.2,0.6,0.8,0.9,1,0.9,0.8,0.7,0.6,0.5,0.3,0.2,-0.1,-2.7,-2.5,-2.2,-2,-1.7,-1.3,-0.9,-0.6,-0.2,0.2,0.5,0.7,0.9,1.1,1.1,1.1,1,0.9,0.7,0.6,0.5,0.3,0,-2.4,-2.1,-1.8,-1.5,-1.2,-0.8,-0.5,-0.2,0.2,0.5,0.8,0.9,1.1,1.2,1.2,1.2,1.2,1.1,0.9,0.7,0.6,0.4,0.2,-2,-1.7,-1.4,-1,-0.7,-0.4,-0.1,0.2,0.5,0.8,1,1.2,1.3,1.4,1.4,1.4,1.3,1.2,1.1,0.9,0.7,0.6,0.3,-1.6,-1.3,-1,-0.7,-0.3,0,0.3,0.6,0.9,1.2,1.3,1.4,1.5,1.6,1.6,1.6,1.5,1.4,1.3,1.1,0.9,0.7,0.4,-1.3,-1,-0.7,-0.3,0.1,0.4,0.7,1.1,1.4,1.5,1.6,1.7,1.8,1.9,1.9,1.8,1.8,1.6,1.5,1.3,1.1,0.9,0.6,-0.9,-0.6,-0.2,0.1,0.5,0.8,1.1,1.5,1.7,1.9,2,2,2.1,2.2,2.2,2.1,2,1.9,1.8,1.6,1.3,1.1,0.9,-0.5,-0.1,0.2,0.5,0.9,1.2,1.6,1.9,2.1,2.3,2.3,2.4,2.5,2.5,2.5,2.4,2.4,2.2,2.1,1.9,1.6,1.3,1.1,0,0.4,0.7,1,1.3,1.7,2,2.3,2.5,2.6,2.7,2.7,2.8,2.9,2.9,2.8,2.7,2.6,2.4,2.2,1.9,1.6,1.4,0.4,0.8,1.1,1.5,1.8,2.2,2.5,2.7,2.9,3,3.1,3.1,3.2,3.2,3.2,3.1,3,2.9,2.7,2.5,2.2,1.9,1.7,0.9,1.3,1.7,2.1,2.4,2.7,3,3.2,3.4,3.5,3.6,3.6,3.6,3.6,3.6,3.5,3.3,3.2,3,2.7,2.5,2.2,1.9,1.4,1.9,2.2,2.7,3,3.4,3.6,3.8,3.9,4,4,4,4,4,4,3.8,3.6,3.4,3.2,3,2.7,2.4,2.1,1.9,2.5,2.9,3.4,3.7,4,4.2,4.3,4.4,4.4,4.4,4.3,4.4,4.4,4.3,4.2,3.9,3.6,3.4,3.2,2.9,2.6,2.3,2.4,3,3.5,4,4.3,4.6,4.7,4.8,4.8,4.8,4.8,4.8,4.8,4.7,4.7,4.6,4.3,4,3.7,3.4,3.1,2.8,2.5,2.8,3.4,4,4.5,4.8,5.1,5.2,5.3,5.3,5.2,5.2,5.2,5.2,5.2,5.1,4.9,4.6,4.3,4,3.6,3.3,3,2.7,3.2,3.8,4.4,4.9,5.3,5.5,5.7,5.7,5.7,5.7,5.6,5.6,5.6,5.6,5.5,5.3,5.1,4.7,4.3,4,3.6,3.3,2.9,3.5,4.1,4.7,5.2,5.7,6,6.1,6.1,6.1,6,6,6,6,6,5.9,5.7,5.5,5.1,4.8,4.4,4,3.6,3.2]
  }
};

const design = {
  front: 0,
  tone: {
    wall: 'dccfae',
    wall2: 'c6b893',
    trim: 'e6dcc0',
    roof: '595d63',
    roof2: 'b7ab8a',
    base: 'c6b893',
    glass: '4a4d50',
    door: '6a3a30'
  },
  mat: {
    wall: 'stone_limestone',
    wall2: 'stone_limestone',
    trim: 'stone_limestone',
    roof: 'slate',
    roof2: 'stone_limestone',
    base: 'stone_limestone'
  },
  masses: [
    {
      of: { ring: [[-5.6,42.4],[9.8,42.4],[9.8,-13],[-5.6,-13]] },
      h: 16.4,
      floors: 1,
      face: {
        style: 'romanesque',
        bay: 9,
        w: 2.2,
        h: 0.3,
        sillAt: 0.5,
        head: 'round',
        lights: [2,3],
        surround: 'arch',
        trim: 'e6dcc0',
        glass: '4a4d50'
      },
      faces: { "0": 'blank', "2": 'blank' },
      base: { h: 1, out: 0.3 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 44, over: 0.35, color: '595d63', maxGable: 24, dir: 90 }
    },
    {
      of: { ring: [[-20.6,-12.6],[20.9,-12.6],[20.9,-26],[-20.6,-26]] },
      h: 16.4,
      floors: 2,
      face: {
        style: 'romanesque',
        bay: 5.4,
        w: 1.5,
        h: 0.4,
        sillAt: 0.42,
        head: 'round',
        lights: [2,3],
        surround: 'arch',
        trim: 'e6dcc0',
        glass: '4a4d50'
      },
      base: { h: 1, out: 0.3 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 46, over: 0.35, color: '595d63', maxGable: 24, dir: 0 }
    },
    {
      of: { apse: [3.3,-30,6.2,180,12,6] },
      h: 17.4,
      floors: [11,6],
      face: {
        style: 'romanesque',
        bay: 3.2,
        w: 1.2,
        h: 0.6,
        sillAt: 0.2,
        head: 'round',
        lights: [2,3],
        surround: 'arch',
        trim: 'e6dcc0',
        glass: '4a4d50',
        rows: { "0": { n: 0 } }
      },
      base: false,
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 48, over: 0.35, color: '595d63' }
    },
    {
      of: { apse: [3.3,-29,10.9,180,14,3] },
      h: 9.4,
      floors: 1,
      face: {
        style: 'romanesque',
        bay: 3.4,
        w: 1.2,
        h: 0.5,
        sillAt: 0.24,
        head: 'round',
        lights: [2,3],
        surround: 'arch',
        trim: 'e6dcc0',
        glass: '4a4d50'
      },
      base: { h: 0.8, out: 0.3 },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 24, over: 0.2, color: '595d63' }
    },
    {
      of: { apse: [3.4,-39.6,2.9,180,8,2] },
      h: 8.6,
      floors: 1,
      face: {
        style: 'romanesque',
        bay: 3,
        w: 1,
        h: 0.4,
        sillAt: 0.3,
        head: 'round',
        lights: [2,3],
        surround: 'arch',
        trim: 'e6dcc0',
        glass: '4a4d50',
        n: 1
      },
      base: false,
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 34, over: 0.2, color: '595d63' }
    },
    {
      of: { apse: [-6.4,-34.6,2.9,232,8,2] },
      h: 8.6,
      floors: 1,
      face: {
        style: 'romanesque',
        bay: 3,
        w: 1,
        h: 0.4,
        sillAt: 0.3,
        head: 'round',
        lights: [2,3],
        surround: 'arch',
        trim: 'e6dcc0',
        glass: '4a4d50'
      },
      base: false,
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 34, over: 0.2, color: '595d63' }
    },
    {
      of: { apse: [13,-34.6,2.9,128,8,2] },
      h: 8.6,
      floors: 1,
      face: {
        style: 'romanesque',
        bay: 3,
        w: 1,
        h: 0.4,
        sillAt: 0.3,
        head: 'round',
        lights: [2,3],
        surround: 'arch',
        trim: 'e6dcc0',
        glass: '4a4d50'
      },
      base: false,
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 34, over: 0.2, color: '595d63' }
    },
    {
      of: { apse: [-10.8,-26.2,2.7,180,8,2] },
      h: 8,
      floors: 1,
      face: {
        style: 'romanesque',
        bay: 3,
        w: 1,
        h: 0.4,
        sillAt: 0.3,
        head: 'round',
        lights: [2,3],
        surround: 'arch',
        trim: 'e6dcc0',
        glass: '4a4d50'
      },
      base: false,
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 34, over: 0.2, color: '595d63' },
      near: 1
    },
    {
      of: { apse: [17.6,-26.2,2.7,180,8,2] },
      h: 8,
      floors: 1,
      face: {
        style: 'romanesque',
        bay: 3,
        w: 1,
        h: 0.4,
        sillAt: 0.3,
        head: 'round',
        lights: [2,3],
        surround: 'arch',
        trim: 'e6dcc0',
        glass: '4a4d50'
      },
      base: false,
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 34, over: 0.2, color: '595d63' },
      near: 1
    },
    {
      of: { rect: [3.3,-19.3,9.6,9.6,0] },
      y: 14,
      h: 13.4,
      floors: [8,5.4],
      face: {
        style: 'romanesque',
        bay: 2.9,
        w: 1.4,
        h: 0.66,
        sillAt: 0.14,
        head: 'round',
        lights: [1,1],
        surround: 'arch',
        trim: 'e6dcc0',
        glass: '3e3c38',
        rows: { "0": { n: 0 } }
      },
      base: false,
      courses: true,
      cornice: 'corbel',
      roof: { type: 'flat', color: '595d63' }
    },
    {
      of: { rect: [3.3,-19.3,8.8,8.8,0] },
      y: 27.4,
      h: 5.2,
      slot: 'roof',
      color: '4c5057',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'pyramid', rise: 7.4, over: 0.8, color: '595d63' }
    },
    {
      of: { ring: [[9.8,37],[16.2,37],[16.2,-9.3],[9.8,-9.3]] },
      h: 5.6,
      floors: 1,
      face: {
        style: 'romanesque',
        bay: 4.3,
        w: 2.9,
        h: 0.74,
        sillAt: 0,
        head: 'round',
        lights: [1,1],
        surround: 'arch',
        trim: 'e6dcc0',
        glass: '4b463c'
      },
      base: false,
      cornice: 'simple',
      roof: { type: 'shed', down: 90, rise: 1.6, color: '595d63', over: 0.3 }
    },
    {
      of: { ring: [[9.6,43.2],[64.4,43.2],[64.4,36.4],[9.6,36.4]] },
      h: 8.8,
      floors: [5.4,3.4],
      face: {
        style: 'romanesque',
        bay: 4.3,
        w: 2.9,
        h: 0.74,
        sillAt: 0,
        head: 'round',
        lights: [1,1],
        surround: 'arch',
        trim: 'e6dcc0',
        glass: '4b463c',
        rows: {
          "1": { style: 'classical', bay: 4.3, w: 0.8, h: 0.3, lights: [2,3], surround: 'flat', trim: 'e6dcc0', glass: '4a4d50' }
        }
      },
      faces: {
        "0": { style: 'classical', bay: 4.4, w: 1.1, h: 0.5, lights: [2,3], surround: 'flat', trim: 'e6dcc0', glass: '4a4d50' }
      },
      base: false,
      courses: true,
      cornice: 'simple',
      roof: { type: 'gable', pitch: 36, over: 0.35, color: '595d63', maxGable: 24, dir: 0 }
    },
    {
      of: { ring: [[8.8,53],[21.4,53],[21.4,37],[8.8,37]] },
      h: 9.6,
      floors: [5,4.6],
      face: { style: 'classical', bay: 4.4, w: 1.1, h: 0.5, lights: [2,3], surround: 'flat', trim: 'e6dcc0', glass: '4a4d50' },
      base: { h: 0.7 },
      courses: true,
      cornice: 'simple',
      roof: { type: 'hip', pitch: 44, over: 0.35, color: '595d63' }
    },
    {
      of: { ring: [[15.6,-8.6],[82,-8.6],[82,-27.6],[15.6,-27.6]] },
      h: 11.2,
      floors: [5.4,3,2.8],
      face: {
        style: 'classical',
        bay: 4.4,
        w: 1.1,
        h: 0.5,
        lights: [2,3],
        surround: 'flat',
        trim: 'e6dcc0',
        glass: '4a4d50',
        rows: {
          "0": {
            style: 'romanesque',
            bay: 4.3,
            w: 2.9,
            h: 0.74,
            sillAt: 0,
            head: 'round',
            lights: [1,1],
            surround: 'arch',
            trim: 'e6dcc0',
            glass: '4b463c'
          }
        }
      },
      faces: {
        "2": { style: 'classical', bay: 4.4, w: 1.1, h: 0.5, lights: [2,3], surround: 'flat', trim: 'e6dcc0', glass: '4a4d50' }
      },
      base: false,
      courses: [1],
      cornice: 'simple',
      roof: { type: 'gable', pitch: 42, over: 0.35, color: '595d63', maxGable: 24, dir: 0 }
    },
    {
      of: { ring: [[64.2,50.4],[84.4,50.4],[84.4,-8.6],[64.2,-8.6]] },
      h: 9.4,
      floors: 1,
      face: {
        style: 'romanesque',
        bay: 6.2,
        w: 2.4,
        h: 0.22,
        sillAt: 0.62,
        head: 'round',
        lights: [2,3],
        surround: 'arch',
        trim: 'e6dcc0',
        glass: '4a4d50'
      },
      base: false,
      cornice: 'simple',
      roof: { type: 'gable', pitch: 43, over: 0.35, color: '595d63', maxGable: 24, dir: 90 }
    },
    {
      of: { ring: [[57.6,53.6],[72,53.6],[72,43],[57.6,43]] },
      h: 7.4,
      floors: 2,
      face: { style: 'classical', bay: 4.4, w: 1.1, h: 0.5, lights: [2,3], surround: 'flat', trim: 'e6dcc0', glass: '4a4d50' },
      base: { h: 0.7 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 42, over: 0.35, color: '595d63' }
    },
    {
      of: { ring: [[82,-12.8],[114,-12.8],[114,-27.4],[82,-27.4]] },
      h: 9.6,
      floors: 3,
      face: { style: 'classical', bay: 4.4, w: 1.1, h: 0.5, lights: [2,3], surround: 'flat', trim: 'e6dcc0', glass: '4a4d50' },
      base: { h: 0.7 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 42, over: 0.35, color: '595d63', maxGable: 24, dir: 0 }
    },
    {
      of: { ring: [[112.4,-3.8],[122.5,-3.8],[122.5,-31.4],[112.4,-31.4]] },
      h: 11,
      floors: 3,
      face: { style: 'classical', bay: 4.4, w: 1.1, h: 0.5, lights: [2,3], surround: 'flat', trim: 'e6dcc0', glass: '4a4d50' },
      base: { h: 0.7 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 46, over: 0.35, color: '595d63' }
    },
    {
      of: { ring: [[35.6,-27],[45.4,-27],[45.4,-75],[35.6,-75]] },
      h: 7.4,
      floors: 2,
      face: { style: 'classical', bay: 4.4, w: 1.1, h: 0.5, lights: [2,3], surround: 'flat', trim: 'e6dcc0', glass: '4a4d50' },
      base: { h: 0.7 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 48, over: 0.35, color: '595d63', maxGable: 24, dir: 90 }
    },
    {
      of: { ring: [[76,-27.6],[87.6,-27.6],[87.6,-75],[76,-75]] },
      h: 8,
      floors: 2,
      face: { style: 'classical', bay: 4.4, w: 1.1, h: 0.5, lights: [2,3], surround: 'flat', trim: 'e6dcc0', glass: '4a4d50' },
      base: { h: 0.7 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 46, over: 0.35, color: '595d63', maxGable: 24, dir: 90 }
    },
    {
      of: { ring: [[44,-72.5],[80,-72.5],[80,-83.7],[44,-83.7]] },
      h: 7.4,
      floors: 2,
      face: { style: 'classical', bay: 4.4, w: 1.1, h: 0.5, lights: [2,3], surround: 'flat', trim: 'e6dcc0', glass: '4a4d50' },
      base: { h: 0.7 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 48, over: 0.35, color: '595d63', maxGable: 24, dir: 0 }
    },
    {
      of: { ring: [[33.7,-75],[45.3,-75],[45.3,-87.4],[33.7,-87.4]] },
      h: 11.8,
      floors: 3,
      face: { style: 'classical', bay: 3.6, w: 1.3, h: 0.5, lights: [2,3], surround: 'flat', trim: 'e6dcc0', glass: '4a4d50' },
      base: { h: 0.8 },
      courses: true,
      cornice: 'simple',
      roof: { type: 'hip', pitch: 58, over: 0.35, color: '595d63' }
    },
    {
      of: { ring: [[78.5,-74.4],[91,-74.4],[91,-86.9],[78.5,-86.9]] },
      h: 11.8,
      floors: 3,
      face: { style: 'classical', bay: 3.6, w: 1.3, h: 0.5, lights: [2,3], surround: 'flat', trim: 'e6dcc0', glass: '4a4d50' },
      base: { h: 0.8 },
      courses: true,
      cornice: 'simple',
      roof: { type: 'hip', pitch: 58, over: 0.35, color: '595d63' }
    },
    {
      of: { ring: [[34.4,-38.8],[42,-38.8],[42,-51.4],[36.2,-51.4],[34.4,-47]] },
      h: 9,
      floors: 1,
      face: {
        style: 'romanesque',
        bay: 4,
        w: 1.5,
        h: 0.5,
        sillAt: 0.24,
        head: 'round',
        lights: [2,3],
        surround: 'arch',
        trim: 'e6dcc0',
        glass: '4a4d50'
      },
      base: { h: 0.7 },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 50, over: 0.35, color: '595d63' }
    },
    {
      of: { circle: [79.4,56.6,6.5,8,22.5] },
      h: 9.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'corbel',
      roof: { type: 'cone', rise: 4, color: 'c6b893', slot: 'roof2' }
    },
    { of: 'plan', grow: 3, hidden: true, h: 0.5, y: 0.02 }
  ],
  parts: [
    {
      t: 'turned',
      at: [-5.6,41.6],
      slot: 'wall',
      color: 'dccfae',
      n: 6,
      deg: 22.5,
      capBottom: false,
      layers: [[-1,1.5],[23.4,1.5]]
    },
    {
      t: 'turned',
      at: [-5.6,41.6],
      slot: 'wall',
      color: 'dccfae',
      n: 8,
      deg: 22.5,
      layers: [[-1,1.75],[16,1.75],[16.3,1.5],[23,1.5],[23.2,1.75],[23.5,1.75]],
      near: 1
    },
    { t: 'turned', at: [-5.6,41.6], slot: 'roof', color: '595d63', n: 8, deg: 22.5, layers: [[23.5,1.8],[33,0.05]] },
    {
      t: 'turned',
      at: [9.8,41.6],
      slot: 'wall',
      color: 'dccfae',
      n: 6,
      deg: 22.5,
      capBottom: false,
      layers: [[-1,1.5],[23.4,1.5]]
    },
    {
      t: 'turned',
      at: [9.8,41.6],
      slot: 'wall',
      color: 'dccfae',
      n: 8,
      deg: 22.5,
      layers: [[-1,1.75],[16,1.75],[16.3,1.5],[23,1.5],[23.2,1.75],[23.5,1.75]],
      near: 1
    },
    { t: 'turned', at: [9.8,41.6], slot: 'roof', color: '595d63', n: 8, deg: 22.5, layers: [[23.5,1.8],[33,0.05]] },
    {
      t: 'turned',
      at: [10.6,-11.6],
      slot: 'wall',
      color: 'dccfae',
      n: 6,
      deg: 0,
      capBottom: false,
      layers: [[14,1.1],[24,1.1]]
    },
    {
      t: 'turned',
      at: [10.6,-11.6],
      slot: 'wall',
      color: 'dccfae',
      n: 8,
      deg: 0,
      layers: [[14,1.2],[23.8,1.2],[24,1.4]],
      near: 1
    },
    { near: 1, t: 'turned', at: [10.6,-11.6], slot: 'roof', color: '595d63', n: 8, layers: [[24,1.5],[30,0.05]] },
    { near: 1, t: 'door', mass: 0, edge: 0, w: 2.8, h: 5, head: 'round', color: '6a3a30' },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 0,
      x: 3,
      y: 0,
      w: 2.4,
      h: 5.6,
      head: 'round',
      lights: [1,1],
      glass: 'c6b893',
      trim: 'e6dcc0'
    },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 0,
      x: 12.4,
      y: 0,
      w: 2.4,
      h: 5.6,
      head: 'round',
      lights: [1,1],
      glass: 'c6b893',
      trim: 'e6dcc0'
    },
    { near: 1, t: 'window', mass: 0, edge: 0, y: 8, w: 2.8, h: 5.4, head: 'round', lights: [2,4], trim: 'e6dcc0' },
    { near: 2, t: 'bands', mass: 0, ys: [7.2], h: 0.4, out: 0.1, color: 'e6dcc0' },
    { near: 1, t: 'buttresses', mass: 0, edges: [1,3], bay: 9.1, w: 1.5, d: 1, h: 14.6 },
    { near: 1, t: 'buttresses', mass: 1, edges: [0,2], bay: 6, w: 1.2, d: 0.8, h: 13.6 },
    { near: 1, t: 'buttresses', mass: 14, edges: [1,3], bay: 6.2, w: 1.5, d: 2.2, h: 7.2 },
    { near: 2, t: 'bands', mass: 10, ys: [0.7,1.6,2.5,3.4,4.3], h: 0.22, out: 0.18, color: '3d4046' },
    { t: 'finial', at: [3.3,39.8,-19.3], h: 2.4, kind: 'spire', color: '4c5057', near: 1 },
    { near: 1, t: 'turned', at: [38,-45], slot: 'wall', color: 'dccfae', n: 6, layers: [[9,1],[15,1],[15.02,1.25]] },
    { near: 1, t: 'turned', at: [38,-45], slot: 'roof', color: '595d63', n: 6, layers: [[15,1.35],[20,0.04]] },
    {
      near: 1,
      t: 'turned',
      at: [46.4,-76],
      slot: 'wall',
      color: 'dccfae',
      n: 6,
      deg: 0,
      capBottom: false,
      layers: [[-1,1.7],[12,1.7]]
    },
    {
      near: 2,
      t: 'turned',
      at: [46.4,-76],
      slot: 'wall',
      color: 'dccfae',
      n: 10,
      deg: 0,
      layers: [[-1,1.8],[12,1.8],[12.1,2]]
    },
    { near: 1, t: 'turned', at: [46.4,-76], slot: 'roof', color: '595d63', n: 10, layers: [[12.1,2.1],[17.4,0.05]] },
    { near: 1, t: 'dormers', mass: 17, edge: 3, bay: 9, w: 1.6, h: 1.8, roof: 'hip' },
    { near: 1, t: 'dormers', mass: 19, edge: 2, bay: 9, w: 1.6, h: 1.8, roof: 'hip' },
    { near: 1, t: 'dormers', mass: 19, edge: 0, bay: 9, w: 1.6, h: 1.8, roof: 'hip' },
    {
      near: 1,
      t: 'chimneys',
      at: [[60,-18,21.4,1.8,1],[34,-18,21.4,1.8,1],[98,-20,18.4,1.8,1],[46,39.8,13.4,1.6,1],[62,-78,15.8,1.8,1],[82,-56,15.8,1,1.8]],
      color: 'dccfae',
      pots: 0
    },
    {
      t: 'turned',
      at: [79.4,56.6],
      slot: 'wall',
      color: 'c6b893',
      n: 8,
      deg: 22.5,
      layers: [[9,4.4],[13.4,4.2],[24.4,0.5]]
    },
    {
      near: 1,
      t: 'turned',
      at: [79.4,56.6],
      slot: 'wall',
      color: 'dccfae',
      n: 8,
      deg: 22.5,
      layers: [[24,0.9],[24.4,0.95],[26.4,0.9],[26.45,1.2],[28.6,0.05]]
    },
    {
      t: 'turned',
      at: [84.42,51.58],
      slot: 'wall',
      color: 'dccfae',
      n: 6,
      deg: 0,
      capBottom: false,
      layers: [[-1,2.5],[6,2.5]]
    },
    {
      t: 'turned',
      at: [84.42,51.58],
      slot: 'wall',
      color: 'dccfae',
      n: 12,
      deg: 0,
      layers: [[-1,2.6],[5.8,2.6],[6,2.8]],
      near: 1
    },
    { near: 1, t: 'turned', at: [84.42,51.58], slot: 'wall', color: 'c6b893', n: 12, layers: [[6,2.85],[10.4,0.06]] },
    {
      near: 2,
      t: 'turned',
      at: [84.42,51.58],
      slot: 'wall',
      color: 'dccfae',
      n: 8,
      layers: [[7,0.62],[11,0.62],[11.02,0.7564],[13.4,0.1488],[13.42,0.31],[13.9,0.31],[14.700000000000001,0.04]]
    },
    {
      t: 'turned',
      at: [86.5,56.6],
      slot: 'wall',
      color: 'dccfae',
      n: 6,
      deg: 0,
      capBottom: false,
      layers: [[-1,2.5],[6,2.5]]
    },
    {
      t: 'turned',
      at: [86.5,56.6],
      slot: 'wall',
      color: 'dccfae',
      n: 12,
      deg: 0,
      layers: [[-1,2.6],[5.8,2.6],[6,2.8]],
      near: 1
    },
    { near: 1, t: 'turned', at: [86.5,56.6], slot: 'wall', color: 'c6b893', n: 12, layers: [[6,2.85],[10.4,0.06]] },
    {
      near: 2,
      t: 'turned',
      at: [86.5,56.6],
      slot: 'wall',
      color: 'dccfae',
      n: 8,
      layers: [[7,0.62],[11,0.62],[11.02,0.7564],[13.4,0.1488],[13.42,0.31],[13.9,0.31],[14.700000000000001,0.04]]
    },
    {
      t: 'turned',
      at: [84.42,61.62],
      slot: 'wall',
      color: 'dccfae',
      n: 6,
      deg: 0,
      capBottom: false,
      layers: [[-1,2.5],[6,2.5]]
    },
    {
      t: 'turned',
      at: [84.42,61.62],
      slot: 'wall',
      color: 'dccfae',
      n: 12,
      deg: 0,
      layers: [[-1,2.6],[5.8,2.6],[6,2.8]],
      near: 1
    },
    { near: 1, t: 'turned', at: [84.42,61.62], slot: 'wall', color: 'c6b893', n: 12, layers: [[6,2.85],[10.4,0.06]] },
    {
      near: 2,
      t: 'turned',
      at: [84.42,61.62],
      slot: 'wall',
      color: 'dccfae',
      n: 8,
      layers: [[7,0.62],[11,0.62],[11.02,0.7564],[13.4,0.1488],[13.42,0.31],[13.9,0.31],[14.700000000000001,0.04]]
    },
    {
      t: 'turned',
      at: [79.4,63.7],
      slot: 'wall',
      color: 'dccfae',
      n: 6,
      deg: 0,
      capBottom: false,
      layers: [[-1,2.5],[6,2.5]]
    },
    {
      t: 'turned',
      at: [79.4,63.7],
      slot: 'wall',
      color: 'dccfae',
      n: 12,
      deg: 0,
      layers: [[-1,2.6],[5.8,2.6],[6,2.8]],
      near: 1
    },
    { near: 1, t: 'turned', at: [79.4,63.7], slot: 'wall', color: 'c6b893', n: 12, layers: [[6,2.85],[10.4,0.06]] },
    {
      near: 2,
      t: 'turned',
      at: [79.4,63.7],
      slot: 'wall',
      color: 'dccfae',
      n: 8,
      layers: [[7,0.62],[11,0.62],[11.02,0.7564],[13.4,0.1488],[13.42,0.31],[13.9,0.31],[14.700000000000001,0.04]]
    },
    {
      t: 'turned',
      at: [74.38,61.62],
      slot: 'wall',
      color: 'dccfae',
      n: 6,
      deg: 0,
      capBottom: false,
      layers: [[-1,2.5],[6,2.5]]
    },
    {
      t: 'turned',
      at: [74.38,61.62],
      slot: 'wall',
      color: 'dccfae',
      n: 12,
      deg: 0,
      layers: [[-1,2.6],[5.8,2.6],[6,2.8]],
      near: 1
    },
    { near: 1, t: 'turned', at: [74.38,61.62], slot: 'wall', color: 'c6b893', n: 12, layers: [[6,2.85],[10.4,0.06]] },
    {
      near: 2,
      t: 'turned',
      at: [74.38,61.62],
      slot: 'wall',
      color: 'dccfae',
      n: 8,
      layers: [[7,0.62],[11,0.62],[11.02,0.7564],[13.4,0.1488],[13.42,0.31],[13.9,0.31],[14.700000000000001,0.04]]
    },
    {
      t: 'turned',
      at: [72.3,56.6],
      slot: 'wall',
      color: 'dccfae',
      n: 6,
      deg: 0,
      capBottom: false,
      layers: [[-1,2.5],[6,2.5]]
    },
    {
      t: 'turned',
      at: [72.3,56.6],
      slot: 'wall',
      color: 'dccfae',
      n: 12,
      deg: 0,
      layers: [[-1,2.6],[5.8,2.6],[6,2.8]],
      near: 1
    },
    { near: 1, t: 'turned', at: [72.3,56.6], slot: 'wall', color: 'c6b893', n: 12, layers: [[6,2.85],[10.4,0.06]] },
    {
      near: 2,
      t: 'turned',
      at: [72.3,56.6],
      slot: 'wall',
      color: 'dccfae',
      n: 8,
      layers: [[7,0.62],[11,0.62],[11.02,0.7564],[13.4,0.1488],[13.42,0.31],[13.9,0.31],[14.700000000000001,0.04]]
    },
    {
      t: 'turned',
      at: [74.38,51.58],
      slot: 'wall',
      color: 'dccfae',
      n: 6,
      deg: 0,
      capBottom: false,
      layers: [[-1,2.5],[6,2.5]]
    },
    {
      t: 'turned',
      at: [74.38,51.58],
      slot: 'wall',
      color: 'dccfae',
      n: 12,
      deg: 0,
      layers: [[-1,2.6],[5.8,2.6],[6,2.8]],
      near: 1
    },
    { near: 1, t: 'turned', at: [74.38,51.58], slot: 'wall', color: 'c6b893', n: 12, layers: [[6,2.85],[10.4,0.06]] },
    {
      near: 2,
      t: 'turned',
      at: [74.38,51.58],
      slot: 'wall',
      color: 'dccfae',
      n: 8,
      layers: [[7,0.62],[11,0.62],[11.02,0.7564],[13.4,0.1488],[13.42,0.31],[13.9,0.31],[14.700000000000001,0.04]]
    },
    {
      near: 2,
      t: 'turned',
      at: [83.74,58.4],
      slot: 'wall',
      color: 'dccfae',
      n: 8,
      layers: [[9,0.85],[14.6,0.85],[14.62,1.037],[17.6,0.204],[17.62,0.425],[18.1,0.425],[18.900000000000002,0.04]]
    },
    {
      near: 2,
      t: 'turned',
      at: [81.2,60.94],
      slot: 'wall',
      color: 'dccfae',
      n: 8,
      layers: [[9,0.85],[14.6,0.85],[14.62,1.037],[17.6,0.204],[17.62,0.425],[18.1,0.425],[18.900000000000002,0.04]]
    },
    {
      near: 2,
      t: 'turned',
      at: [77.6,60.94],
      slot: 'wall',
      color: 'dccfae',
      n: 8,
      layers: [[9,0.85],[14.6,0.85],[14.62,1.037],[17.6,0.204],[17.62,0.425],[18.1,0.425],[18.900000000000002,0.04]]
    },
    {
      near: 2,
      t: 'turned',
      at: [75.06,58.4],
      slot: 'wall',
      color: 'dccfae',
      n: 8,
      layers: [[9,0.85],[14.6,0.85],[14.62,1.037],[17.6,0.204],[17.62,0.425],[18.1,0.425],[18.900000000000002,0.04]]
    },
    {
      near: 2,
      t: 'turned',
      at: [75.06,54.8],
      slot: 'wall',
      color: 'dccfae',
      n: 8,
      layers: [[9,0.85],[14.6,0.85],[14.62,1.037],[17.6,0.204],[17.62,0.425],[18.1,0.425],[18.900000000000002,0.04]]
    },
    {
      near: 2,
      t: 'turned',
      at: [77.6,52.26],
      slot: 'wall',
      color: 'dccfae',
      n: 8,
      layers: [[9,0.85],[14.6,0.85],[14.62,1.037],[17.6,0.204],[17.62,0.425],[18.1,0.425],[18.900000000000002,0.04]]
    },
    {
      near: 2,
      t: 'turned',
      at: [81.2,52.26],
      slot: 'wall',
      color: 'dccfae',
      n: 8,
      layers: [[9,0.85],[14.6,0.85],[14.62,1.037],[17.6,0.204],[17.62,0.425],[18.1,0.425],[18.900000000000002,0.04]]
    },
    {
      near: 2,
      t: 'turned',
      at: [83.74,54.8],
      slot: 'wall',
      color: 'dccfae',
      n: 8,
      layers: [[9,0.85],[14.6,0.85],[14.62,1.037],[17.6,0.204],[17.62,0.425],[18.1,0.425],[18.900000000000002,0.04]]
    },
    {
      near: 3,
      t: 'turned',
      at: [79.4,56.6],
      slot: 'wall',
      color: 'b7a986',
      n: 8,
      deg: 22.5,
      layers: [[14.6,3.896363636363637],[14.9,3.715454545454546]]
    },
    {
      near: 3,
      t: 'turned',
      at: [79.4,56.6],
      slot: 'wall',
      color: 'b7a986',
      n: 8,
      deg: 22.5,
      layers: [[16,3.4254545454545458],[16.3,3.2445454545454546]]
    },
    {
      near: 3,
      t: 'turned',
      at: [79.4,56.6],
      slot: 'wall',
      color: 'b7a986',
      n: 8,
      deg: 22.5,
      layers: [[17.4,2.9545454545454555],[17.7,2.773636363636364]]
    },
    {
      near: 3,
      t: 'turned',
      at: [79.4,56.6],
      slot: 'wall',
      color: 'b7a986',
      n: 8,
      deg: 22.5,
      layers: [[18.8,2.483636363636364],[19.1,2.3027272727272723]]
    },
    {
      near: 3,
      t: 'turned',
      at: [79.4,56.6],
      slot: 'wall',
      color: 'b7a986',
      n: 8,
      deg: 22.5,
      layers: [[20.2,2.012727272727273],[20.5,1.831818181818182]]
    },
    {
      near: 3,
      t: 'turned',
      at: [79.4,56.6],
      slot: 'wall',
      color: 'b7a986',
      n: 8,
      deg: 22.5,
      layers: [[21.6,1.5418181818181815],[21.900000000000002,1.3609090909090904]]
    },
    {
      near: 3,
      t: 'turned',
      at: [79.4,56.6],
      slot: 'wall',
      color: 'b7a986',
      n: 8,
      deg: 22.5,
      layers: [[23,1.0709090909090913],[23.3,0.8900000000000001]]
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

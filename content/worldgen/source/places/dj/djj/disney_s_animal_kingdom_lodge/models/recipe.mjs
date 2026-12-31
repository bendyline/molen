// Disney's Animal Kingdom Lodge: Disney's Animal Kingdom Lodge: a horseshoe of ochre wings with timber balconies and thatch-brown roofs around a tall gabled lodge.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'disney_s_animal_kingdom_lodge',
  title: 'Disney\'s Animal Kingdom Lodge',
  anchor: [-81.60311215,28.35305792],
  heading: 29.055,
  description: 'Disney\'s Animal Kingdom Lodge: a horseshoe of ochre wings with timber balconies and thatch-brown roofs around a tall gabled lodge.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-101.31,142.65],[-93.02,133.24],[-91.05,135.15],[-85.46,128.44],[-87.78,126.42],[-85.69,123.16],[-82.74,126.32],[-56.83,110.72],[-58.28,107.02],[-55.17,105.59],[-53.82,109.66],[-26.1,103.27],[-12.42,106.79],[-12.29,104.32],[8.18,104.37],[8.51,106.59],[18.85,106.26],[30,111.18],[44.8,113.48],[76.04,131.29],[82.26,125.73],[84.54,129.28],[81.12,131.78],[86.81,138.24],[103.51,124.45],[97.84,118.59],[91.23,123.46],[85.97,118.87],[91.43,111.92],[65.22,93.42],[60.5,101.15],[55.11,99.04],[59.14,86.28],[34.67,77.93],[52.46,67.75],[58.68,48.65],[51.61,32.14],[61.44,28.19],[84,6.03],[121.37,32.17],[120.4,34.21],[128.08,40.46],[132.45,40.75],[134.97,33.93],[142.22,27.49],[143.57,20.74],[94.64,-14.3],[108.65,-38.32],[99.44,-44.63],[100.05,-49.48],[112.54,-49.2],[113.91,-77.01],[155.59,-81.53],[159.04,-86.15],[154.21,-88.88],[158.62,-92.84],[149.9,-104.22],[149.24,-108.66],[141.65,-107.16],[141.2,-104.19],[111.9,-101.75],[104.26,-125.76],[106.48,-126.09],[103.32,-133.95],[101.1,-133.62],[100.1,-137.58],[95.18,-139.95],[92.4,-136.31],[87.42,-137.14],[84.64,-133.5],[77.96,-133.09],[89.65,-88.78],[95.44,-90.79],[96.35,-83.19],[89.85,-84.09],[87.38,-51.75],[98.58,-51.06],[96.74,-44.63],[87.01,-49.14],[74.25,-20.72],[77.75,-18.75],[73.38,-13.61],[71.06,-15.64],[47.68,6.67],[55.06,14],[50.26,17.26],[45.54,6.05],[15.89,19.22],[18.06,23.13],[10.65,23.33],[9.78,30.44],[6.44,31.99],[-11.75,30.07],[-11.73,22.54],[-18.55,22.73],[-17.12,17.72],[-45.93,4.27],[-47.82,6.82],[-51.13,6.26],[-48.99,4.17],[-71.15,-18.39],[-73.29,-16.3],[-77.42,-22.11],[-74.64,-23.06],[-89.72,-53.45],[-91.54,-89.73],[-77.37,-137.27],[-100.65,-142.38],[-109.25,-104.83],[-154.47,-111.57],[-159.17,-87.02],[-112.56,-81.04],[-112.08,-53.66],[-98.89,-18],[-146.07,13.92],[-147.78,17.88],[-142.81,21.42],[-142.22,26.81],[-137.37,27.42],[-137.22,33.64],[-129.87,32.27],[-128.34,35.03],[-121.73,30.15],[-122.55,27.6],[-84.69,2.67],[-61.29,26.94],[-27.81,42.3],[-29.24,47.3],[-26.78,52.25],[-29.82,74.38],[-33.66,75.61],[-35.43,69.69],[-50.19,73.97],[-49.25,79.46],[-62.59,83.57],[-100.67,108.63],[-109.35,117.37],[-120.96,107.28],[-129.56,117.77]],
      holes: [[[-23.98,49.19],[-25.26,44.19],[-27.5,46.64]],[[44.63,68.79],[50.93,62.29],[51.92,55.42],[38.84,70.81]]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'b4774a', wall2: 'c99a62', trim: '5a3b26', roof: '80683f', base: '6e4c34', glass: '2c343a', door: '3a2a1e' },
  mat: { wall: 'stucco', roof: 'thatch' },
  masses: [
    {
      of: 'plan',
      h: 15,
      floors: 5,
      face: { style: 'modern', bay: 4, w: 2, h: 0.6, frame: '5a3b26' },
      courtFace: { style: 'modern', bay: 4, w: 2, h: 0.6, frame: '5a3b26' },
      base: { h: 1, out: 0.15 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 30, over: 1.2, top: 19.5 }
    },
    {
      of: { rect: [1,68,44,62,0] },
      y: 0.02,
      h: 19,
      floors: 6,
      face: { style: 'modern', bay: 4, w: 2, h: 0.6, frame: '5a3b26' },
      cornice: 'eaves',
      color: 'c99a62',
      roof: { type: 'gable', pitch: 35, dir: 90, over: 3, maxGable: 48, gableColor: '6b472c' }
    },
    {
      of: { rect: [1,101,20,16,0] },
      y: 0.03,
      h: 8,
      face: 'blank',
      color: 'c99a62',
      roof: { type: 'gable', pitch: 38, dir: 90, over: 2.5, maxGable: 24, gableColor: '6b472c' }
    }
  ],
  parts: [
    { t: 'bands', ys: [3,6,9,12], d: 1.1, h: 0.3 },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      y: 20,
      w: 14,
      h: 8,
      head: 'pointed',
      lights: [7,4],
      surround: 'none',
      glass: '39464c'
    },
    { t: 'colonnade', mass: 2, edges: [0], depth: 4, h: 6.5, bay: 5, r: 0.45, roof: 0, color: '5a3b26' }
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

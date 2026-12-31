// Battery Chamberlin: Battery Chamberlin above Baker Beach in the Presidio: a low concrete coast battery with four round gun platforms facing the sea, curved parapets and one six-inch gun in the western position.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'battery_chamberlin',
  title: 'Battery Chamberlin',
  anchor: [-122.4826238,37.79401979],
  heading: -67.166,
  description: 'Battery Chamberlin above Baker Beach in the Presidio: a low concrete coast battery with four round gun platforms facing the sea, curved parapets and one six-inch gun in the western position.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-55.38,-10.75],[-57.31,-8.66],[-58.76,-6.01],[-58.99,-4.11],[-56.22,-1.19],[-59.49,1.98],[-57.61,4.01],[-57.56,9.62],[-57.04,9.65],[-57.03,4.79],[-55.45,4.89],[-52.58,6.24],[-49.54,6.75],[-46.66,6.31],[-43.93,4.9],[-41.77,2.71],[-40.33,0.06],[-40.5,12.42],[-20.73,12.55],[-20.57,0.19],[-19.16,2.92],[-16.97,5.07],[-14.41,6.29],[-11.38,6.82],[-8.5,6.37],[-5.76,4.96],[-3.52,2.99],[-3.6,12.5],[3.89,12.67],[3.89,2.94],[6.08,5.1],[8.73,6.54],[11.77,7.06],[14.86,6.51],[17.6,5.11],[19.75,2.92],[21.19,0.27],[21.03,12.63],[40.79,12.75],[40.87,0.17],[42.28,2.91],[44.25,5.15],[47.12,6.51],[50.15,7.02],[53.04,6.57],[55.77,5.16],[57.35,5.27],[57.48,9.83],[58,9.85],[57.95,4.24],[59.97,2.37],[56.58,-0.81],[59.64,-3.89],[59.34,-5.81],[58.02,-8.33],[55.84,-10.48],[53.18,-11.92],[50.15,-12.44],[47.05,-11.9],[44.31,-10.49],[42.16,-8.3],[41.57,-7.28],[39.28,-7.86],[39.37,-2.77],[22.45,-2.82],[22.58,-8],[20.23,-7.52],[19.77,-8.61],[17.58,-10.76],[14.8,-11.88],[11.77,-12.4],[8.89,-11.96],[6.06,-10.76],[3.91,-8.58],[3.4,-7.34],[-3.05,-7.44],[-3.5,-8.53],[-5.68,-10.69],[-8.34,-12.13],[-11.38,-12.65],[-14.26,-12.19],[-17,-10.79],[-19.15,-8.6],[-19.74,-7.58],[-21.94,-7.94],[-22.06,-2.77],[-38.98,-2.82],[-38.85,-7.99],[-41.21,-7.51],[-41.67,-8.59],[-43.86,-10.74],[-46.51,-12.18],[-49.54,-12.7],[-52.65,-12.16]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'b4b0a4', trim: 'c2beb2', roof: '8f8b80', base: '8f8b80', glass: '222426', door: '3b4038' },
  mat: { wall: 'concrete_plain', roof: 'concrete_plain' },
  masses: [
    {
      of: 'plan',
      h: 1.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      corniceColor: 'c2beb2',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-29.6,8.6,17.5,6.6,0] },
      y: 1.4,
      h: 1.7,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [31,8.6,17.5,6.6,0] },
      y: 1.4,
      h: 1.7,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[-55.58,-4.06],[-54.94,-5.6],[-53.93,-6.93],[-52.6,-7.94],[-51.06,-8.58],[-49.4,-8.8],[-47.74,-8.58],[-46.2,-7.94],[-44.87,-6.93],[-43.86,-5.6],[-43.22,-4.06]],
      h: 2.9,
      thick: 0.9,
      color: 'b4b0a4'
    },
    {
      t: 'wall',
      path: [[-17.08,-4.06],[-16.44,-5.6],[-15.43,-6.93],[-14.1,-7.94],[-12.56,-8.58],[-10.9,-8.8],[-9.24,-8.58],[-7.7,-7.94],[-6.37,-6.93],[-5.36,-5.6],[-4.72,-4.06]],
      h: 2.9,
      thick: 0.9,
      color: 'b4b0a4'
    },
    {
      t: 'wall',
      path: [[5.12,-4.06],[5.76,-5.6],[6.77,-6.93],[8.1,-7.94],[9.64,-8.58],[11.3,-8.8],[12.96,-8.58],[14.5,-7.94],[15.83,-6.93],[16.84,-5.6],[17.48,-4.06]],
      h: 2.9,
      thick: 0.9,
      color: 'b4b0a4'
    },
    {
      t: 'wall',
      path: [[43.52,-3.86],[44.16,-5.4],[45.17,-6.73],[46.5,-7.74],[48.04,-8.38],[49.7,-8.6],[51.36,-8.38],[52.9,-7.74],[54.23,-6.73],[55.24,-5.4],[55.88,-3.86]],
      h: 2.9,
      thick: 0.9,
      color: 'b4b0a4'
    },
    { t: 'turned', at: [-49.4,-2.4], layers: [[1.4,3.1],[1.65,3.1],[1.66,0.7],[2.1,0.7]], color: '6e6c64' },
    { t: 'turned', at: [-10.9,-2.4], layers: [[1.4,3.1],[1.65,3.1],[1.66,0.7],[2.1,0.7]], color: '6e6c64' },
    { t: 'turned', at: [11.3,-2.4], layers: [[1.4,3.1],[1.65,3.1],[1.66,0.7],[2.1,0.7]], color: '6e6c64' },
    { t: 'turned', at: [49.7,-2.2], layers: [[1.4,3.1],[1.65,3.1],[1.66,0.7],[2.1,0.7]], color: '6e6c64' },
    { t: 'turned', at: [-49.4,-2.4], layers: [[2.1,1.3],[2.9,1.1],[3,0.5],[3.5,0.5]], color: '4a5048' },
    { t: 'box', at: [-49.4,3.2,-2.1999999999999997], size: [2.6,1.7,0.25], color: '4a5048' },
    {
      t: 'rods',
      color: '3c423c',
      lines: [[[-49.4,3.7,-0.7999999999999998],[-49.4,3.9,-3.8],0.4],[[-49.4,3.9,-3.8],[-49.4,4.3,-8.4],0.2]]
    },
    { t: 'door', at: [-29.6,11.95], w: 1.5, h: 2.2 },
    { t: 'door', at: [31,11.95], w: 1.5, h: 2.2 }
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

// Los Pingüinos Natural Monument: The lighthouse of Magdalena Island in the Strait of Magellan, built in 1902: a round white tower with a red band and lantern that rises from the old keepers house, now the visitor center above the penguin colony.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'los_pinguinos_natural_monument',
  title: 'Los Pingüinos Natural Monument',
  anchor: [-70.5756448,-52.9190238],
  heading: 0.62494,
  description: 'The lighthouse of Magdalena Island in the Strait of Magellan, built in 1902: a round white tower with a red band and lantern that rises from the old keepers house, now the visitor center above the penguin colony.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[7.27,3.92],[7.31,-3.83],[-7.38,-3.77],[-7.31,3.83]]}], parts: [] };

const design = {
  front: 3,
  bury: 2.5,
  tone: { wall: 'eeece4', trim: 'f0eee8', roof: 'a5382c', base: 'bdb7aa', glass: '3d474e', door: 'a5382c', metal: 'b03a2e' },
  mat: { wall: 'stucco', trim: 'plaster_lime', roof: 'metal_corrugated', base: 'concrete_plain' },
  masses: [
    {
      of: 'plan',
      h: 3.4,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 1.1, h: 0.46, lights: [2,2], surround: 'flat' },
      base: { h: 0.4, out: 0.06 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 27, over: 0.4 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 3, w: 1.1, h: 2.2, steps: 2 },
    { t: 'turned', at: [3.4,-0.2], slot: 'wall', color: 'eeece4', layers: [[0,2.15],[6.2,1.85]] },
    { t: 'turned', at: [3.4,-0.2], slot: 'trim', color: 'b03a2e', layers: [[6.2,1.87],[8.2,1.77]] },
    {
      t: 'turned',
      at: [3.4,-0.2],
      slot: 'wall',
      color: 'eeece4',
      layers: [[8.2,1.75],[9.7,1.68],[10,2.05],[10.2,2.35],[10.4,2.35]]
    },
    { t: 'turned', at: [3.4,-0.2], n: 10, slot: 'trim', color: 'b03a2e', layers: [[10.4,1.2],[11,1.2],[11,1.12]] },
    { t: 'turned', at: [3.4,-0.2], n: 10, slot: 'glass', color: '55646c', layers: [[11,1.08],[12.2,1.08]] },
    {
      t: 'turned',
      at: [3.4,-0.2],
      n: 10,
      slot: 'trim',
      color: 'b03a2e',
      layers: [[12.2,1.34],[12.35,1.34],[13,0.5],[13.1,0.24],[13.35,0.26],[13.6,0.05]]
    },
    {
      t: 'rods',
      color: 'b03a2e',
      lines: [
        [[5.65,10.4,-0.2],[5.65,11.4,-0.2],0.03],
        [[5.65,11.4,-0.2],[5.22,11.4,1.12],0.035],
        [[5.65,10.9,-0.2],[5.22,10.9,1.12],0.022],
        [[4.52,10.9,-0.2],[4.52,12.3,-0.2],0.045],
        [[5.22,10.4,1.12],[5.22,11.4,1.12],0.03],
        [[5.22,11.4,1.12],[4.1,11.4,1.94],0.035],
        [[5.22,10.9,1.12],[4.1,10.9,1.94],0.022],
        [[4.31,10.9,0.46],[4.31,12.3,0.46],0.045],
        [[4.1,10.4,1.94],[4.1,11.4,1.94],0.03],
        [[4.1,11.4,1.94],[2.7,11.4,1.94],0.035],
        [[4.1,10.9,1.94],[2.7,10.9,1.94],0.022],
        [[3.75,10.9,0.87],[3.75,12.3,0.87],0.045],
        [[2.7,10.4,1.94],[2.7,11.4,1.94],0.03],
        [[2.7,11.4,1.94],[1.58,11.4,1.12],0.035],
        [[2.7,10.9,1.94],[1.58,10.9,1.12],0.022],
        [[3.05,10.9,0.87],[3.05,12.3,0.87],0.045],
        [[1.58,10.4,1.12],[1.58,11.4,1.12],0.03],
        [[1.58,11.4,1.12],[1.15,11.4,-0.2],0.035],
        [[1.58,10.9,1.12],[1.15,10.9,-0.2],0.022],
        [[2.49,10.9,0.46],[2.49,12.3,0.46],0.045],
        [[1.15,10.4,-0.2],[1.15,11.4,-0.2],0.03],
        [[1.15,11.4,-0.2],[1.58,11.4,-1.52],0.035],
        [[1.15,10.9,-0.2],[1.58,10.9,-1.52],0.022],
        [[2.28,10.9,-0.2],[2.28,12.3,-0.2],0.045],
        [[1.58,10.4,-1.52],[1.58,11.4,-1.52],0.03],
        [[1.58,11.4,-1.52],[2.7,11.4,-2.34],0.035],
        [[1.58,10.9,-1.52],[2.7,10.9,-2.34],0.022],
        [[2.49,10.9,-0.86],[2.49,12.3,-0.86],0.045],
        [[2.7,10.4,-2.34],[2.7,11.4,-2.34],0.03],
        [[2.7,11.4,-2.34],[4.1,11.4,-2.34],0.035],
        [[2.7,10.9,-2.34],[4.1,10.9,-2.34],0.022],
        [[3.05,10.9,-1.27],[3.05,12.3,-1.27],0.045],
        [[4.1,10.4,-2.34],[4.1,11.4,-2.34],0.03],
        [[4.1,11.4,-2.34],[5.22,11.4,-1.52],0.035],
        [[4.1,10.9,-2.34],[5.22,10.9,-1.52],0.022],
        [[3.75,10.9,-1.27],[3.75,12.3,-1.27],0.045],
        [[5.22,10.4,-1.52],[5.22,11.4,-1.52],0.03],
        [[5.22,11.4,-1.52],[5.65,11.4,-0.2],0.035],
        [[5.22,10.9,-1.52],[5.65,10.9,-0.2],0.022],
        [[4.31,10.9,-0.86],[4.31,12.3,-0.86],0.045]
      ]
    },
    { t: 'chimneys', at: [[-3.6,0,6.6,0.7,0.6]], color: 'd8d3c8' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

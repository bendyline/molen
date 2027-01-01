// Kirillo-Belozersky Monastery: Fortress monastery on a lake: whitewashed curtain walls with heavy many-sided corner towers under low wooden cones surround the old monastery, where the Dormition Cathedral stands in a cluster with the belfry and smaller churches, among two-storey cell ranges and gate churches.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kirillo_belozersky_monastery',
  title: 'Kirillo-Belozersky Monastery',
  anchor: [38.366842,59.85726346],
  heading: 117.89727103,
  description: 'Fortress monastery on a lake: whitewashed curtain walls with heavy many-sided corner towers under low wooden cones surround the old monastery, where the Dormition Cathedral stands in a cluster with the belfry and smaller churches, among two-storey cell ranges and gate churches.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -282.6,
    z: -329.2,
    step: 22,
    nx: 21,
    h: [-8,-7.4,-7,-8,-8,-8.9,-8,-6.8,-5.6,-4.9,-6.9,-9.9,-11.1,-12,-13.1,-13,-12.5,-12.9,-13.3,-13.7,-14,-8,-7,-6.9,-7,-8,-8.9,-8.2,-6.3,-4.3,-4.1,-5.9,-8.8,-9.9,-11,-11.9,-12,-12.6,-13.1,-13.6,-13.9,-14,-8.1,-6.5,-6,-6.6,-8,-8.9,-8.2,-6.3,-4.6,-4.6,-6.4,-7.8,-8.2,-9,-10,-10,-8.9,-13.2,-13.7,-14,-14.1,-8,-6.6,-6,-6,-7.5,-8,-8,-7,-6,-6.6,-7,-6.3,-5.3,-5.9,-7.8,-8.8,-8,-12.7,-13.7,-14,-14.1,-8.6,-7.6,-6.1,-6.2,-7,-7.3,-7,-7,-7,-7.2,-6.4,-5.1,-4.1,-4.7,-6.7,-8,-8.1,-9,-13.5,-13.8,-14,-9.7,-8.7,-7.7,-7,-7,-7,-7,-7.5,-8,-7.7,-6.2,-4.6,-3,-4,-6,-7.7,-9,-12.9,-13.3,-13.6,-13.8,-10,-9.8,-8.7,-7.7,-7,-7,-7.6,-8,-8.3,-7.7,-6.5,-4.9,-4.4,-4.9,-5.6,-7.6,-9.7,-12.2,-13,-13.4,-13.6,-10,-10,-8.9,-7.6,-6.7,-7,-7.6,-8.7,-8.9,-8.6,-7.5,-6,-5.9,-6,-6.1,-7.6,-10.6,-12.2,-12.8,-13.2,-13.5,-10,-9,-8,-7,-6,-6.2,-7.2,-8.6,-9.4,-8.9,-8.5,-8,-8,-7.6,-7.6,-8.6,-10.6,-12.1,-12.5,-13,-13.3,-7.9,-6.8,-6.8,-6.7,-6.9,-7,-7.6,-8.9,-9.2,-10,-9.6,-8.9,-8.9,-8.9,-9.1,-10.2,-11.3,-12.3,-12.5,-12.8,-13.1,-4.9,-3.6,-3.8,-6,-7,-8,-8,-8.1,-9.1,-10,-10,-9.7,-8.9,-9.3,-10.1,-11.1,-12,-13.1,-12.6,-12.8,-13.1,-2,1.1,-0.5,-3.9,-6.9,-8,-8,-8.6,-8.9,-10,-9.1,-8.9,-8.9,-8.9,-10,-11.1,-11.8,-12.3,-12.9,-12.9,-13.2,-0.3,2.8,1.9,-3.1,-6.8,-8.5,-8.9,-8.9,-8.9,-8.2,-8.1,-8.1,-7,-7.1,-8.2,-9.8,-11.1,-12,-13.1,-13.1,-13.5,-2.1,1.5,0.7,-3.1,-7.3,-9.4,-9.3,-8.9,-8,-7.1,-6.1,-5,-4.9,-4.9,-5.9,-8.1,-10.1,-11.2,-12.2,-13.3,-13.7,-5.7,-2.3,-2.9,-5.6,-8.5,-9.3,-8.9,-8.9,-8,-6.3,-5,-4.1,-2.9,-1.9,-2.8,-5.7,-8.7,-10.1,-12.9,-13.4,-13.9,-8.7,-8,-8.1,-8.6,-9.1,-8.9,-8.3,-8,-7.2,-6.1,-4.1,-2.2,-1.1,0.2,0.1,-2.9,-6.9,-8.9,-11.6,-13.4,-14,-11.3,-11.7,-11.5,-11.3,-10.5,-8.9,-8,-7.3,-7,-6,-4.3,-3,-1.2,0,0.1,-2.3,-5.3,-8,-12.7,-13.4,-14.1,-12.1,-13.1,-13.3,-12.5,-11.5,-10.3,-8.8,-8,-7.3,-6.9,-5.3,-4.3,-3.3,-1.5,-1.3,-3.3,-6.4,-9.4,-12.6,-13.4,-14.1,-12.6,-13.6,-14,-13.1,-12.6,-11.6,-10.4,-9.4,-8.4,-8,-7.4,-6.4,-4.6,-3.6,-3.9,-5.7,-8.7,-11.4,-12.8,-13.7,-14.3,-13.4,-14,-14,-13.7,-13.1,-12,-11.1,-10,-8.9,-8.9,-8.5,-8,-7.1,-6.3,-6.8,-8.7,-11.6,-13.2,-13.7,-14.2,-14.9,-14,-15,-14,-14,-13.1,-13,-12,-11.1,-9.6,-8.9,-8.4,-8.9,-8.6,-8.3,-8.9,-10.7,-12.6,-14,-14.8,-15.3,-15.6,-14,-14,-14,-14,-13.1,-13.1,-13.1,-11.7,-9.7,-8.6,-8,-8.4,-9.2,-10.4,-11.5,-12.5,-14.1,-15,-15.6,-15.9,-16.2,-14,-14.5,-14,-13.9,-13.1,-13.1,-13.1,-12.8,-10.8,-8.7,-8,-8.3,-10.1,-11.8,-13.3,-14.4,-15,-15.5,-16.1,-16.4,-16.6,-13.6,-14,-14,-14,-13.1,-13.1,-13.8,-13.1,-11.8,-9.8,-8,-8.5,-11.6,-14.4,-15.5,-14.9,-15.3,-15.9,-16.4,-16.7,-16.9,-13,-13.1,-13.1,-13.3,-13.1,-14,-14,-14.9,-13.9,-11.1,-10.1,-11.3,-13.6,-15.2,-15,-15.4,-15.9,-16.3,-16.7,-16.9,-17]
  }
};

const design = {
  bury: 2.4,
  tone: {
    wall: 'e2ded3',
    wall2: 'c9a58a',
    trim: 'e6e2d8',
    roof: '7f8a86',
    base: 'b9b4a8',
    glass: '3b434a',
    door: '4a382b',
    gold: 'c9a045'
  },
  mat: { wall: 'plaster_lime', roof: 'metal_painted', trim: 'plaster_lime', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0.2,-5.7,18.8,18.2,0] },
      h: 13.4,
      floors: [6.2,7.2],
      face: { style: 'romanesque', bay: 5.4, w: 1.1, h: 0.46, surround: 'flat' },
      pilasters: { bay: 5.9, w: 0.9, d: 0.25, caps: false, color: 'e2ded3' },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 20, over: 0.5 }
    },
    {
      of: { rect: [0.1,9.2,9.8,11.4,0] },
      near: 1,
      h: 8.4,
      floors: 2,
      face: { style: 'romanesque', bay: 4, w: 1, h: 0.46 },
      cornice: 'simple',
      roof: { type: 'gable', dir: 90, pitch: 30, over: 0.4 }
    },
    {
      of: { rect: [15.4,-14.6,11.6,19.2,0] },
      h: 9.6,
      floors: 2,
      face: { style: 'arched', bay: 3.8, w: 1.2, h: 0.5 },
      pilasters: { bay: 3.8, w: 0.5, d: 0.16 },
      cornice: 'classical',
      corniceScale: 0.6,
      roof: { type: 'hip', pitch: 24, over: 0.4 }
    },
    {
      of: { rect: [21.9,14.1,16.2,17.8,24.5] },
      h: 14.6,
      floors: [7,7.6],
      face: { style: 'romanesque', bay: 5, w: 1, h: 0.44 },
      pilasters: { bay: 5, w: 0.7, d: 0.2, caps: false },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 22, over: 0.4 }
    },
    {
      of: { rect: [16,27.4,15.8,11.2,24.5] },
      h: 19.6,
      floors: [7,6,6.6],
      face: { style: 'arched', bay: 4.2, w: 1.2, h: 0.36 },
      faces: {  },
      pilasters: { bay: 4.4, w: 0.8, d: 0.2, caps: false },
      courses: true,
      cornice: 'classical',
      corniceScale: 0.6,
      roof: { type: 'hip', pitch: 18, over: 0.3 }
    },
    {
      of: { ring: [[-16.4,61.4],[6.3,29.3],[23.4,52],[8.3,78.5]] },
      h: 10.4,
      floors: 2,
      face: { style: 'arched', bay: 4.6, w: 1.3, h: 0.46 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 26, over: 0.4 }
    },
    {
      of: { circle: [20,47.6,6.9,8,12] },
      h: 14.4,
      floors: 2,
      face: { style: 'arched', bay: 4, w: 1.1, h: 0.42 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.3 }
    },
    {
      of: { rect: [-66.6,0.4,10,14.2,15] },
      h: 11.6,
      floors: 2,
      face: { style: 'cottage', bay: 3.7, w: 1, h: 0.46, surround: 'flat' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, over: 0.45, color: '7f8a86' },
      faces: { "1": 'arched', "3": 'arched' }
    },
    {
      of: { ring: [[39.9,59.4],[41.2,57.7],[43.6,59],[56.5,38],[73.1,47.2],[58.6,70.7]] },
      h: 10.6,
      floors: 2,
      face: { style: 'arched', bay: 4.6, w: 1.3, h: 0.46 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 26, over: 0.4 }
    },
    {
      of: { ring: [[-78.1,-12],[-62.7,-74.8],[-40.5,-69.1],[-56.6,-6.6]] },
      h: 8.6,
      floors: 2,
      face: { style: 'cottage', bay: 3.7, w: 1, h: 0.46, surround: 'flat' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, over: 0.45, color: '7f8a86' }
    },
    {
      of: { ring: [[-16.9,56.7],[-29,72.5],[-64.9,44.8],[-52.7,29]] },
      h: 9,
      floors: 2,
      face: { style: 'cottage', bay: 3.7, w: 1, h: 0.46, surround: 'flat' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, over: 0.45, color: '7f8a86' }
    },
    {
      of: { ring: [[-34.6,114.6],[-3.1,72.6],[7.4,80.8],[-22.9,124.2]] },
      h: 8,
      floors: 2,
      face: { style: 'cottage', bay: 3.7, w: 1, h: 0.46, surround: 'flat' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, over: 0.45, color: '7f8a86' }
    },
    {
      of: { ring: [[71.2,-70.5],[104.6,-52.9],[93,-30.9],[59.5,-48.4]] },
      h: 8.4,
      floors: 2,
      face: { style: 'cottage', bay: 3.7, w: 1, h: 0.46, surround: 'flat' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, over: 0.45, color: '7f8a86' }
    },
    {
      of: { ring: [[-1.2,-73.1],[5.2,-100.7],[26.3,-95.8],[19.9,-68.1]] },
      h: 7.6,
      floors: 2,
      near: 1,
      face: { style: 'cottage', bay: 3.7, w: 1, h: 0.46, surround: 'flat' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, over: 0.45, color: '7f8a86' }
    },
    {
      of: { ring: [[0,-67.1],[-44.9,-77.4],[-42.1,-89.4],[0.2,-79.6]] },
      h: 7.4,
      floors: 2,
      near: 1,
      face: { style: 'cottage', bay: 3.7, w: 1, h: 0.46, surround: 'flat' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, over: 0.45, color: '7f8a86' }
    },
    {
      of: { ring: [[-75.5,54.1],[-88,50.9],[-76.2,5.5],[-66.3,8.1],[-67.8,13.9],[-65.3,14.6]] },
      h: 8,
      floors: 2,
      near: 1,
      face: { style: 'cottage', bay: 3.7, w: 1, h: 0.46, surround: 'flat' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, over: 0.45, color: '7f8a86' }
    },
    {
      of: { ring: [[78.8,2.8],[65.1,-5.9],[81.7,-32.3],[95.4,-23.5]] },
      h: 7.4,
      floors: 2,
      near: 1,
      face: { style: 'cottage', bay: 3.7, w: 1, h: 0.46, surround: 'flat' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, over: 0.45, color: '7f8a86' }
    },
    {
      of: { ring: [[74.2,-40.8],[66.9,-26.5],[55.6,-32.4],[59.6,-39.9],[66.2,-36.5],[69.6,-43.2]] },
      h: 6.6,
      floors: 2,
      near: 1,
      face: { style: 'cottage', bay: 3.7, w: 1, h: 0.46, surround: 'flat' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, over: 0.45, color: '7f8a86' }
    },
    {
      of: { rect: [-10.8,-205,14.8,12.2,-1] },
      h: 10,
      floors: 2,
      face: { style: 'romanesque', bay: 5, w: 1, h: 0.44 },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 24, over: 0.4 }
    },
    {
      of: { rect: [15.1,-199,14.5,28,23.6] },
      near: 1,
      h: 8,
      floors: 2,
      face: { style: 'romanesque', bay: 5, w: 1, h: 0.44 },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 24, over: 0.4 }
    },
    {
      of: { rect: [24,-236.9,25,13.8,25] },
      h: 6.4,
      floors: 1,
      near: 1,
      face: { style: 'cottage', bay: 3.7, w: 1, h: 0.46, surround: 'flat' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, over: 0.45, color: '7f8a86' }
    },
    {
      of: { rect: [-68.4,-185.4,15.8,15.8,16] },
      h: 6.4,
      floors: 1,
      near: 1,
      face: { style: 'cottage', bay: 3.7, w: 1, h: 0.46, surround: 'flat' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 42, over: 0.45, color: '6f655a' },
      slot: 'wall2',
      color: '8a7560'
    },
    {
      of: { rect: [-109.5,-120.6,16,16,-33] },
      h: 8,
      floors: 2,
      near: 1,
      face: { style: 'cottage', bay: 3.7, w: 1, h: 0.46, surround: 'flat' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, over: 0.45, color: '7f8a86' }
    },
    {
      of: { rect: [-11.8,-9.3,5.2,11.2,0] },
      near: 1,
      h: 8,
      floors: 1,
      face: { style: 'romanesque', bay: 4, w: 0.8, h: 0.3 },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 24 }
    },
    {
      of: { rect: [-18,-13.8,6.8,13,0] },
      near: 1,
      h: 6.6,
      floors: 1,
      face: { style: 'romanesque', bay: 4, w: 0.8, h: 0.3 },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 28 }
    },
    {
      of: { rect: [-125.5,-257.5,91.27,7,122.47] },
      h: 10.6,
      floors: 3,
      face: { style: 'slits', bay: 7, w: 0.55, h: 0.2, sillAt: 0.42 },
      faces: {
        "1": 'blank',
        "2": {
          style: 'arched',
          bay: 6.6,
          w: 3.6,
          h: 0.6,
          sillAt: 0.08,
          lights: [1,1],
          surround: 'none',
          sill: false,
          glass: '55504a'
        },
        "3": 'blank'
      },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'gable', pitch: 26, over: 0.5, dir: 122.47, color: '7a7268', caps: false }
    },
    {
      of: { rect: [-173.5,-182,87.66,7,122.42] },
      h: 10.6,
      floors: 3,
      face: { style: 'slits', bay: 7, w: 0.55, h: 0.2, sillAt: 0.42 },
      faces: {
        "1": 'blank',
        "2": {
          style: 'arched',
          bay: 6.6,
          w: 3.6,
          h: 0.6,
          sillAt: 0.08,
          lights: [1,1],
          surround: 'none',
          sill: false,
          glass: '55504a'
        },
        "3": 'blank'
      },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'gable', pitch: 26, over: 0.5, dir: 122.42, color: '7a7268', caps: false }
    },
    {
      of: { rect: [-234.25,-94,81.7,7,127.29] },
      h: 10.6,
      floors: 3,
      face: { style: 'slits', bay: 7, w: 0.55, h: 0.2, sillAt: 0.42 },
      faces: {
        "1": 'blank',
        "2": {
          style: 'arched',
          bay: 6.6,
          w: 3.6,
          h: 0.6,
          sillAt: 0.08,
          lights: [1,1],
          surround: 'none',
          sill: false,
          glass: '55504a'
        },
        "3": 'blank'
      },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'gable', pitch: 26, over: 0.5, dir: 127.29, color: '7a7268', caps: false }
    },
    {
      of: { rect: [-228.5,-33.5,75.8,7,36.42] },
      h: 10.6,
      floors: 3,
      face: { style: 'slits', bay: 7, w: 0.55, h: 0.2, sillAt: 0.42 },
      faces: {
        "1": 'blank',
        "2": {
          style: 'arched',
          bay: 6.6,
          w: 3.6,
          h: 0.6,
          sillAt: 0.08,
          lights: [1,1],
          surround: 'none',
          sill: false,
          glass: '55504a'
        },
        "3": 'blank'
      },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'gable', pitch: 26, over: 0.5, dir: 36.42, color: '7a7268', caps: false }
    },
    {
      of: { rect: [-171.5,8.75,66.1,7,36.7] },
      h: 10.6,
      floors: 3,
      face: { style: 'slits', bay: 7, w: 0.55, h: 0.2, sillAt: 0.42 },
      faces: {
        "1": 'blank',
        "2": {
          style: 'arched',
          bay: 6.6,
          w: 3.6,
          h: 0.6,
          sillAt: 0.08,
          lights: [1,1],
          surround: 'none',
          sill: false,
          glass: '55504a'
        },
        "3": 'blank'
      },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'gable', pitch: 26, over: 0.5, dir: 36.7, color: '7a7268', caps: false }
    },
    {
      of: { rect: [-118,67.5,25.08,7,66.5] },
      h: 10.6,
      floors: 3,
      face: { style: 'slits', bay: 7, w: 0.55, h: 0.2, sillAt: 0.42 },
      faces: {
        "1": 'blank',
        "2": {
          style: 'arched',
          bay: 6.6,
          w: 3.6,
          h: 0.6,
          sillAt: 0.08,
          lights: [1,1],
          surround: 'none',
          sill: false,
          glass: '55504a'
        },
        "3": 'blank'
      },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'gable', pitch: 26, over: 0.5, dir: 66.5, color: '7a7268', caps: false }
    },
    {
      of: { rect: [-95,119,92.2,7,65.66] },
      h: 10.6,
      floors: 3,
      face: { style: 'slits', bay: 7, w: 0.55, h: 0.2, sillAt: 0.42 },
      faces: {
        "1": 'blank',
        "2": {
          style: 'arched',
          bay: 6.6,
          w: 3.6,
          h: 0.6,
          sillAt: 0.08,
          lights: [1,1],
          surround: 'none',
          sill: false,
          glass: '55504a'
        },
        "3": 'blank'
      },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'gable', pitch: 26, over: 0.5, dir: 65.66, color: '7a7268', caps: false }
    },
    {
      of: { rect: [-54.5,-288.5,83.01,6.8,21.93] },
      h: 9.6,
      floors: 3,
      face: { style: 'slits', bay: 7, w: 0.55, h: 0.2, sillAt: 0.42 },
      faces: {
        "0": {
          style: 'arched',
          bay: 6.6,
          w: 3.6,
          h: 0.6,
          sillAt: 0.08,
          lights: [1,1],
          surround: 'none',
          sill: false,
          glass: '55504a'
        },
        "1": 'blank',
        "3": 'blank'
      },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'gable', pitch: 26, over: 0.5, dir: 21.93, color: '7a7268', caps: false }
    },
    {
      of: { rect: [23,-256.5,84.69,6.8,22.93] },
      h: 9.6,
      floors: 3,
      face: { style: 'slits', bay: 7, w: 0.55, h: 0.2, sillAt: 0.42 },
      faces: {
        "0": {
          style: 'arched',
          bay: 6.6,
          w: 3.6,
          h: 0.6,
          sillAt: 0.08,
          lights: [1,1],
          surround: 'none',
          sill: false,
          glass: '55504a'
        },
        "1": 'blank',
        "3": 'blank'
      },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'gable', pitch: 26, over: 0.5, dir: 22.93, color: '7a7268', caps: false }
    },
    {
      of: { rect: [97.25,-3.5,110.78,4,-61.12] },
      h: 6.8,
      floors: 2,
      face: { style: 'slits', bay: 7, w: 0.55, h: 0.2, sillAt: 0.42 },
      faces: {
        "1": 'blank',
        "2": {
          style: 'arched',
          bay: 6.6,
          w: 3.6,
          h: 0.6,
          sillAt: 0.08,
          lights: [1,1],
          surround: 'none',
          sill: false,
          glass: '55504a'
        },
        "3": 'blank'
      },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'gable', pitch: 26, over: 0, dir: -61.12, color: '7a7268', caps: false }
    },
    {
      of: { rect: [85,-80.25,80.82,3.4,-156.29] },
      h: 6.4,
      floors: 2,
      face: { style: 'slits', bay: 7, w: 0.55, h: 0.2, sillAt: 0.42 },
      faces: {
        "1": 'blank',
        "2": {
          style: 'arched',
          bay: 6.6,
          w: 3.6,
          h: 0.6,
          sillAt: 0.08,
          lights: [1,1],
          surround: 'none',
          sill: false,
          glass: '55504a'
        },
        "3": 'blank'
      },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'gable', pitch: 26, over: 0, dir: -156.29, color: '7a7268', caps: false }
    },
    {
      of: { rect: [38.75,93.5,60.3,3.6,127.25] },
      h: 6.6,
      floors: 2,
      face: { style: 'slits', bay: 7, w: 0.55, h: 0.2, sillAt: 0.42 },
      faces: {
        "0": {
          style: 'arched',
          bay: 6.6,
          w: 3.6,
          h: 0.6,
          sillAt: 0.08,
          lights: [1,1],
          surround: 'none',
          sill: false,
          glass: '55504a'
        },
        "1": 'blank',
        "3": 'blank'
      },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'gable', pitch: 26, over: 0, dir: 127.25, color: '7a7268', caps: false }
    },
    {
      of: { rect: [-7.25,132.5,63.09,3.6,151.61] },
      h: 6.4,
      floors: 2,
      face: { style: 'slits', bay: 7, w: 0.55, h: 0.2, sillAt: 0.42 },
      faces: {
        "0": {
          style: 'arched',
          bay: 6.6,
          w: 3.6,
          h: 0.6,
          sillAt: 0.08,
          lights: [1,1],
          surround: 'none',
          sill: false,
          glass: '55504a'
        },
        "1": 'blank',
        "3": 'blank'
      },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'gable', pitch: 26, over: 0, dir: 151.61, color: '7a7268', caps: false }
    },
    {
      of: { rect: [46.8,-135,58.17,3.6,-94.34] },
      h: 6.2,
      floors: 2,
      near: 1,
      face: { style: 'slits', bay: 7, w: 0.55, h: 0.2, sillAt: 0.42 },
      faces: {
        "1": 'blank',
        "2": {
          style: 'arched',
          bay: 6.6,
          w: 3.6,
          h: 0.6,
          sillAt: 0.08,
          lights: [1,1],
          surround: 'none',
          sill: false,
          glass: '55504a'
        },
        "3": 'blank'
      },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'gable', pitch: 26, over: 0, dir: -94.34, color: '7a7268', caps: false }
    },
    {
      of: { rect: [48.25,-102,10.11,3.6,-81.47] },
      h: 6.2,
      floors: 2,
      near: 2,
      face: { style: 'slits', bay: 7, w: 0.55, h: 0.2, sillAt: 0.42 },
      faces: {
        "1": 'blank',
        "2": {
          style: 'arched',
          bay: 6.6,
          w: 3.6,
          h: 0.6,
          sillAt: 0.08,
          lights: [1,1],
          surround: 'none',
          sill: false,
          glass: '55504a'
        },
        "3": 'blank'
      },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'gable', pitch: 26, over: 0, dir: -81.47, color: '7a7268', caps: false }
    },
    {
      of: { rect: [-54.5,158.25,21.24,4,153.43] },
      h: 6.6,
      floors: 2,
      near: 2,
      face: { style: 'slits', bay: 7, w: 0.55, h: 0.2, sillAt: 0.42 },
      faces: {
        "0": {
          style: 'arched',
          bay: 6.6,
          w: 3.6,
          h: 0.6,
          sillAt: 0.08,
          lights: [1,1],
          surround: 'none',
          sill: false,
          glass: '55504a'
        },
        "1": 'blank',
        "3": 'blank'
      },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'gable', pitch: 26, over: 0, dir: 153.43, color: '7a7268', caps: false }
    },
    {
      of: { rect: [57.25,-209.5,47.95,3.8,-78.57] },
      h: 6.4,
      floors: 2,
      near: 2,
      face: { style: 'slits', bay: 7, w: 0.55, h: 0.2, sillAt: 0.42 },
      faces: {
        "1": 'blank',
        "2": {
          style: 'arched',
          bay: 6.6,
          w: 3.6,
          h: 0.6,
          sillAt: 0.08,
          lights: [1,1],
          surround: 'none',
          sill: false,
          glass: '55504a'
        },
        "3": 'blank'
      },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'gable', pitch: 26, over: 0, dir: -78.57, color: '7a7268', caps: false }
    },
    {
      of: { circle: [-103.2,-313,10.49920434283622,8,22.5] },
      h: 17.6,
      floors: 4,
      face: { bay: 4.6, w: 0.7, h: 0.3, surround: 'flat', lights: [1,1] },
      courses: true,
      cornice: 'corbel',
      base: { h: 1.6, out: 0.3 },
      roof: { type: 'pyramid', rise: 7.372, over: 0.7, color: '7a7268', finial: false }
    },
    {
      of: { circle: [-266.7,-57.5,10.066247462719264,8,22.5] },
      h: 21,
      floors: 4,
      face: { bay: 4.6, w: 0.7, h: 0.3, surround: 'flat', lights: [1,1] },
      courses: true,
      cornice: 'corbel',
      base: { h: 1.6, out: 0.3 },
      roof: { type: 'pyramid', rise: 7.0680000000000005, over: 0.7, color: '7a7268', finial: false }
    },
    {
      of: { circle: [69.7,-240.5,10.607443562865463,8,22.5] },
      h: 19.5,
      floors: 4,
      face: { bay: 4.6, w: 0.7, h: 0.3, surround: 'flat', lights: [1,1] },
      courses: true,
      cornice: 'corbel',
      base: { h: 1.6, out: 0.3 },
      roof: { type: 'pyramid', rise: 7.448, over: 0.7, color: '7a7268', finial: false }
    },
    {
      of: { circle: [-73.6,174,9.849769022660785,8,22.5] },
      h: 19.6,
      floors: 4,
      face: { bay: 4.6, w: 0.7, h: 0.3, surround: 'flat', lights: [1,1] },
      courses: true,
      cornice: 'corbel',
      base: { h: 1.6, out: 0.3 },
      roof: { type: 'pyramid', rise: 6.9159999999999995, over: 0.7, color: '7a7268', finial: false }
    },
    {
      of: { rect: [-205.1,-136.9,15.2,15.2,35.7] },
      h: 21.4,
      floors: 4,
      face: { bay: 4.6, w: 0.7, h: 0.3, surround: 'flat', lights: [1,1] },
      courses: true,
      cornice: 'corbel',
      base: { h: 1.6, out: 0.3 },
      roof: { type: 'pyramid', rise: 5.2, over: 0.7, color: '7a7268', finial: false }
    },
    {
      of: { rect: [-136.6,43.5,19.4,19.4,-32.3] },
      h: 15.4,
      floors: 4,
      face: { bay: 4.6, w: 0.7, h: 0.3, surround: 'flat', lights: [1,1] },
      courses: true,
      cornice: 'corbel',
      base: { h: 1.6, out: 0.3 },
      roof: { type: 'pyramid', rise: 5.4, over: 0.7, color: '7a7268', finial: false }
    },
    {
      of: { rect: [127,-61.2,9.4,9.4,28] },
      h: 12.6,
      floors: 4,
      face: { bay: 4.6, w: 0.7, h: 0.3, surround: 'flat', lights: [1,1] },
      courses: true,
      cornice: 'corbel',
      base: { h: 1.6, out: 0.3 },
      roof: { type: 'pyramid', rise: 4.4, over: 0.7, color: '7a7268', finial: false }
    },
    {
      of: { rect: [43.4,-170.8,12,12,26] },
      h: 12.8,
      floors: 4,
      face: { bay: 4.6, w: 0.7, h: 0.3, surround: 'flat', lights: [1,1] },
      courses: true,
      cornice: 'corbel',
      base: { h: 1.6, out: 0.3 },
      roof: { type: 'pyramid', rise: 4.6, over: 0.7, color: '7a7268', finial: false }
    },
    {
      of: { rect: [-40.7,147.8,10.8,10.8,-26] },
      h: 10.2,
      floors: 4,
      near: 1,
      face: { bay: 4.6, w: 0.7, h: 0.3, surround: 'flat', lights: [1,1] },
      courses: true,
      cornice: 'corbel',
      base: { h: 1.6, out: 0.3 },
      roof: { type: 'pyramid', rise: 4, over: 0.7, color: '7a7268', finial: false }
    },
    {
      of: { rect: [47.2,90.8,6.4,6.4,-50] },
      h: 8.4,
      floors: 2,
      near: 1,
      face: { bay: 4.6, w: 0.7, h: 0.3, surround: 'flat', lights: [1,1] },
      courses: true,
      cornice: 'corbel',
      base: { h: 1.6, out: 0.3 },
      roof: { type: 'pyramid', rise: 3, over: 0.7, color: '7a7268', finial: false }
    },
    {
      of: { rect: [9.5,130,7,7,-30] },
      h: 8.6,
      floors: 2,
      near: 1,
      face: { bay: 4.6, w: 0.7, h: 0.3, surround: 'flat', lights: [1,1] },
      courses: true,
      cornice: 'corbel',
      base: { h: 1.6, out: 0.3 },
      roof: { type: 'pyramid', rise: 3, over: 0.7, color: '7a7268', finial: false }
    }
  ],
  parts: [
    {
      t: 'dome',
      at: [0.2,-6],
      y: 16.2,
      r: 3.9,
      n: 'round',
      drum: 5.6,
      wins: 8,
      rise: 4.2,
      shape: 'onion',
      dome: '98a3a8',
      swell: 1.05,
      finial: 'cross',
      finialH: 2.145,
      color: 'e6e3da'
    },
    {
      t: 'dome',
      at: [0.1,9.1],
      y: 11.4,
      r: 1.7,
      n: 8,
      drum: 2.4,
      wins: 8,
      rise: 1.9549999999999998,
      shape: 'onion',
      dome: '98a3a8',
      swell: 1.05,
      finial: 'cross',
      finialH: 0.935,
      near: 1,
      color: 'e6e3da'
    },
    {
      t: 'dome',
      at: [16.5,-18.7],
      y: 11.2,
      r: 4.2,
      n: 'round',
      drum: 5,
      wins: 8,
      rise: 4,
      shape: 'dome',
      dome: '98a3a8',
      swell: 1.05,
      finial: 'cross',
      finialH: 2.3100000000000005,
      color: 'e6e3da'
    },
    {
      t: 'dome',
      at: [22,14.1],
      y: 17,
      r: 4,
      n: 'round',
      drum: 4,
      wins: 8,
      rise: 3.4,
      shape: 'onion',
      dome: '98a3a8',
      swell: 1.05,
      finial: 'cross',
      finialH: 2.2,
      color: 'e6e3da'
    },
    {
      t: 'dome',
      at: [16.5,27.6],
      y: 21.2,
      r: 4.6,
      n: 'round',
      drum: 3.8,
      wins: 8,
      rise: 4.4,
      shape: 'dome',
      dome: '98a3a8',
      swell: 1.05,
      finial: 'cross',
      finialH: 2.53,
      color: 'e6e3da'
    },
    {
      t: 'dome',
      at: [20.6,47.4],
      y: 16.6,
      r: 3.4,
      n: 'round',
      drum: 3.8,
      wins: 8,
      rise: 3.9099999999999997,
      shape: 'onion',
      dome: '98a3a8',
      swell: 1.05,
      finial: 'cross',
      finialH: 1.87,
      color: 'e6e3da'
    },
    {
      t: 'dome',
      at: [-66.6,-1.8],
      y: 13.4,
      r: 2,
      n: 'round',
      drum: 3,
      wins: 8,
      rise: 2.3,
      shape: 'onion',
      dome: '98a3a8',
      swell: 1.05,
      finial: 'cross',
      finialH: 1.1,
      near: 1,
      color: 'e6e3da'
    },
    {
      t: 'dome',
      at: [-66,4.4],
      y: 13.2,
      r: 1.5,
      n: 'round',
      drum: 2.25,
      wins: 8,
      rise: 1.7249999999999999,
      shape: 'onion',
      dome: '98a3a8',
      swell: 1.05,
      finial: 'cross',
      finialH: 0.8250000000000001,
      near: 2,
      color: 'e6e3da'
    },
    {
      t: 'dome',
      at: [57.5,54],
      y: 14,
      r: 2.4,
      n: 'round',
      drum: 3.5999999999999996,
      wins: 8,
      rise: 2.76,
      shape: 'onion',
      dome: '98a3a8',
      swell: 1.05,
      finial: 'cross',
      finialH: 1.32,
      near: 1,
      color: 'e6e3da'
    },
    {
      t: 'dome',
      at: [-10.8,-205],
      y: 12,
      r: 2.6,
      n: 'round',
      drum: 3.9000000000000004,
      wins: 8,
      rise: 2.9899999999999998,
      shape: 'onion',
      dome: '98a3a8',
      swell: 1.05,
      finial: 'cross',
      finialH: 1.4300000000000002,
      near: 1,
      color: 'e6e3da'
    },
    {
      t: 'dome',
      at: [19,-207.6],
      y: 10.6,
      r: 2.4,
      n: 'round',
      drum: 3.5999999999999996,
      wins: 8,
      rise: 2.76,
      shape: 'onion',
      dome: '98a3a8',
      swell: 1.05,
      finial: 'cross',
      finialH: 1.32,
      near: 1,
      color: 'e6e3da'
    },
    {
      t: 'dome',
      at: [-11.8,-9.4],
      y: 8.8,
      r: 1.3,
      n: 'round',
      drum: 1.9500000000000002,
      wins: 4,
      rise: 1.4949999999999999,
      shape: 'onion',
      dome: '98a3a8',
      swell: 1.05,
      finial: 'cross',
      finialH: 0.7150000000000001,
      near: 2,
      color: 'e6e3da'
    },
    {
      t: 'dome',
      at: [-18,-13.8],
      y: 7.6,
      r: 1.5,
      n: 'round',
      drum: 2.25,
      wins: 4,
      rise: 1.7249999999999999,
      shape: 'onion',
      dome: '98a3a8',
      swell: 1.05,
      finial: 'cross',
      finialH: 0.8250000000000001,
      near: 2,
      color: 'e6e3da'
    },
    {
      t: 'tower',
      at: [60.9,-34.5],
      w: 6.6,
      n: 8,
      h: 8.6,
      stages: 1,
      near: 1,
      belfry: false,
      top: 'cone',
      topH: 8,
      topColor: '7f8a86',
      finial: 'cross'
    },
    { t: 'turned', at: [-68.4,-185.4], near: 1, slot: 'roof', color: '6f655a', layers: [[8,2.4],[15,0.1]], n: 8 },
    {
      t: 'cupola',
      at: [-103.2,-313],
      near: 1,
      y: 22.90784,
      r: 1.649,
      n: 8,
      drum: 3.88,
      wins: 4,
      rise: 3.88,
      shape: 'cone',
      color: 'd9d5ca',
      dome: '7a7268',
      finial: 'vane',
      finialH: 2.2
    },
    {
      t: 'cupola',
      at: [-266.7,-57.5],
      near: 1,
      y: 26.08896,
      r: 1.5810000000000002,
      n: 8,
      drum: 3.7200000000000006,
      wins: 4,
      rise: 3.7200000000000006,
      shape: 'cone',
      color: 'd9d5ca',
      dome: '7a7268',
      finial: 'vane',
      finialH: 2.2
    },
    {
      t: 'cupola',
      at: [69.7,-240.5],
      near: 1,
      y: 24.862560000000002,
      r: 1.6660000000000001,
      n: 8,
      drum: 3.9200000000000004,
      wins: 4,
      rise: 3.9200000000000004,
      shape: 'cone',
      color: 'd9d5ca',
      dome: '7a7268',
      finial: 'vane',
      finialH: 2.2
    },
    {
      t: 'cupola',
      at: [-73.6,174],
      near: 1,
      y: 24.579520000000002,
      r: 1.5470000000000002,
      n: 8,
      drum: 3.64,
      wins: 4,
      rise: 3.64,
      shape: 'cone',
      color: 'd9d5ca',
      dome: '7a7268',
      finial: 'vane',
      finialH: 2.2
    },
    {
      t: 'cupola',
      at: [-205.1,-136.9],
      near: 1,
      y: 25.144,
      r: 1.292,
      n: 8,
      drum: 3.04,
      wins: 4,
      rise: 3.04,
      shape: 'cone',
      color: 'd9d5ca',
      dome: '7a7268',
      finial: 'vane',
      finialH: 2.2
    },
    {
      t: 'cupola',
      at: [-136.6,43.5],
      near: 1,
      y: 19.288,
      r: 1.649,
      n: 8,
      drum: 3.88,
      wins: 4,
      rise: 3.88,
      shape: 'cone',
      color: 'd9d5ca',
      dome: '7a7268',
      finial: 'vane',
      finialH: 2.2
    },
    {
      t: 'cupola',
      at: [127,-61.2],
      near: 1,
      y: 15.768,
      r: 0.799,
      n: 8,
      drum: 1.8800000000000001,
      wins: 4,
      rise: 1.8800000000000001,
      shape: 'cone',
      color: 'd9d5ca',
      dome: '7a7268',
      finial: 'vane',
      finialH: 2.2
    },
    {
      t: 'cupola',
      at: [43.4,-170.8],
      near: 1,
      y: 16.112000000000002,
      r: 1.02,
      n: 8,
      drum: 2.4000000000000004,
      wins: 4,
      rise: 2.4000000000000004,
      shape: 'cone',
      color: 'd9d5ca',
      dome: '7a7268',
      finial: 'vane',
      finialH: 2.2
    },
    {
      t: 'dome',
      at: [0.2,-6],
      near: 2,
      y: 25.65,
      r: 1.1,
      n: 8,
      drum: 1.87,
      wins: 8,
      rise: 1.7,
      shape: 'onion',
      dome: '98a3a8',
      color: 'e6e3da',
      finial: 'cross',
      finialH: 1.6
    },
    {
      t: 'dome',
      at: [16.5,-18.7],
      near: 2,
      y: 19.849999999999998,
      r: 1.3,
      n: 8,
      drum: 2.4200000000000004,
      wins: 8,
      rise: 2.2,
      shape: 'onion',
      dome: '98a3a8',
      color: 'e6e3da',
      finial: 'cross',
      finialH: 1.6
    },
    {
      t: 'dome',
      at: [22,14.1],
      near: 2,
      y: 24.25,
      r: 1,
      n: 8,
      drum: 1.6500000000000001,
      wins: 8,
      rise: 1.5,
      shape: 'onion',
      dome: '98a3a8',
      color: 'e6e3da',
      finial: 'cross',
      finialH: 1.6
    },
    {
      t: 'dome',
      at: [16.5,27.6],
      near: 2,
      y: 29.049999999999997,
      r: 1.4,
      n: 8,
      drum: 2.53,
      wins: 8,
      rise: 2.3,
      shape: 'onion',
      dome: '98a3a8',
      color: 'e6e3da',
      finial: 'cross',
      finialH: 1.6
    },
    {
      t: 'dome',
      at: [20.6,47.4],
      near: 2,
      y: 23.95,
      r: 0.9,
      n: 8,
      drum: 1.54,
      wins: 8,
      rise: 1.4,
      shape: 'onion',
      dome: '98a3a8',
      color: 'e6e3da',
      finial: 'cross',
      finialH: 1.6
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

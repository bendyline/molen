// Our Lady of Tinos: Church of Our Lady of Tinos, Panagia Evangelistria: a tall cream and white church front with two open arcades one above the other, twin flights of stairs up to the upper gallery, a row of round-headed windows and a scalloped parapet with a clock gable and cross, a slim marble bell tower behind its right side, and low white wings on all sides of the court with a domed gate toward the town.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'our_lady_of_tinos',
  title: 'Our Lady of Tinos',
  anchor: [25.16271699,37.54239788],
  heading: 0,
  description: 'Church of Our Lady of Tinos, Panagia Evangelistria: a tall cream and white church front with two open arcades one above the other, twin flights of stairs up to the upper gallery, a row of round-headed windows and a scalloped parapet with a clock gable and cross, a slim marble bell tower behind its right side, and low white wings on all sides of the court with a domed gate toward the town.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: 'f0dfb9',
    wall2: 'f4f0e6',
    trim: 'f4f0e6',
    base: 'ddd6c6',
    roof: 'd9d3c4',
    glass: '5a5a58',
    door: '6b4a36',
    gold: 'd8d2c4'
  },
  mat: { wall: 'stucco', wall2: 'plaster_lime', trim: 'stone_marble', base: 'stone_marble', roof: 'membrane' },
  masses: [
    {
      of: {
        ring: [[-15.28,-7.89],[6.62,-7.2],[7.1,-22.2],[6.6,-28.9],[-0.4,-28.6],[-1.9,-30.7],[-5.4,-30.5],[-6.4,-28.6],[-14.2,-28.8]]
      },
      h: 14.2,
      floors: [4.7,4.9,4.6],
      face: {
        style: 'cottage',
        bay: 3.4,
        w: 1.1,
        h: 0.5,
        head: 'round',
        sillAt: 0.3,
        lights: [2,2],
        surround: 'arch',
        sill: false
      },
      faces: {
        "0": {
          style: 'cottage',
          bay: 4.9,
          w: 1.9,
          h: 0.66,
          head: 'round',
          sillAt: 0.02,
          lights: [2,3],
          surround: 'arch',
          sill: false,
          glass: '5e4636'
        }
      },
      base: false,
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 0.6,
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { ring: [[-15.6,-4.2],[6.7,-3.5],[6.83,-7.7],[-15.47,-8.4]] },
      y: 9.55,
      h: 4.65,
      floors: 1,
      face: { bay: 2.45, n: 9, w: 1.05, h: 0.5, sillAt: 0.24, head: 'round', lights: [2,3], surround: 'arch', frame: 'f4f0e6' },
      faces: { "1": 'blank', "2": 'blank', "3": 'blank' },
      base: false,
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'flat', parapet: 1 }
    },
    { of: { ring: [[-11.9,-4.23],[3.01,-3.77],[3.03,-4.62],[-11.87,-5.08]] }, y: 4.75, h: 4, hidden: true },
    { of: { ring: [[-15.6,-4.08],[6.7,-3.38],[6.73,-4.5],[-15.57,-5.2]] }, y: 9.55, h: 4.65, hidden: true },
    {
      of: { ring: [[-44.3,30.6],[-42.6,35.6],[-42.3,43.1],[-39.7,45.3],[18.2,35.35],[15.9,21.6],[-32.7,31.2]] },
      y: -7.5,
      h: 10.3,
      floors: [6.200000000000001,4.1],
      slot: 'wall2',
      face: {
        style: 'cottage',
        bay: 5.2,
        w: 1.1,
        h: 0.42,
        head: 'round',
        sillAt: 0.42,
        lights: [2,2],
        surround: 'none',
        sill: false
      },
      faces: {
        "5": {
          style: 'cottage',
          bay: 3.3,
          w: 2.3,
          h: 0.72,
          head: 'round',
          sillAt: 0.02,
          lights: [1,1],
          surround: 'none',
          sill: false,
          glass: '6a655c',
          rows: {
            "1": {
              style: 'cottage',
              bay: 3.3,
              w: 1,
              h: 0.42,
              head: 'round',
              sillAt: 0.42,
              lights: [2,2],
              surround: 'none',
              sill: false
            }
          }
        }
      },
      base: false,
      cornice: 'simple',
      corniceScale: 0.5,
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: { ring: [[43.9,31],[41.5,18.6],[29.2,17.8],[29.2,20.2],[16.6,23.7],[18.6,34.9]] },
      y: -8,
      h: 12.2,
      floors: [8.1,4.1],
      slot: 'wall2',
      face: {
        style: 'cottage',
        bay: 5.2,
        w: 1.1,
        h: 0.42,
        head: 'round',
        sillAt: 0.42,
        lights: [2,2],
        surround: 'none',
        sill: false
      },
      faces: {
        "3": {
          style: 'cottage',
          bay: 3.3,
          w: 2.3,
          h: 0.72,
          head: 'round',
          sillAt: 0.02,
          lights: [1,1],
          surround: 'none',
          sill: false,
          glass: '6a655c',
          rows: {
            "1": {
              style: 'cottage',
              bay: 3.3,
              w: 1,
              h: 0.42,
              head: 'round',
              sillAt: 0.42,
              lights: [2,2],
              surround: 'none',
              sill: false
            }
          }
        }
      },
      base: false,
      cornice: 'simple',
      corniceScale: 0.5,
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: { ring: [[-32.9,8],[-44.1,8],[-44.4,30.2],[-32.9,30.8]] },
      y: -7,
      h: 11.4,
      floors: [7.300000000000001,4.1],
      slot: 'wall2',
      face: {
        style: 'cottage',
        bay: 5.2,
        w: 1.1,
        h: 0.42,
        head: 'round',
        sillAt: 0.42,
        lights: [2,2],
        surround: 'none',
        sill: false
      },
      faces: {
        "3": {
          style: 'cottage',
          bay: 3.3,
          w: 2.3,
          h: 0.72,
          head: 'round',
          sillAt: 0.02,
          lights: [1,1],
          surround: 'none',
          sill: false,
          glass: '6a655c',
          rows: {
            "1": {
              style: 'cottage',
              bay: 3.3,
              w: 1,
              h: 0.42,
              head: 'round',
              sillAt: 0.42,
              lights: [2,2],
              surround: 'none',
              sill: false
            }
          }
        }
      },
      base: false,
      cornice: 'simple',
      corniceScale: 0.5,
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: { ring: [[-32.9,-18],[-43.7,-18],[-44.1,7.7],[-32.9,7.7]] },
      y: -4,
      h: 11,
      floors: [6.9,4.1],
      slot: 'wall2',
      face: {
        style: 'cottage',
        bay: 5.2,
        w: 1.1,
        h: 0.42,
        head: 'round',
        sillAt: 0.42,
        lights: [2,2],
        surround: 'none',
        sill: false
      },
      faces: {
        "3": {
          style: 'cottage',
          bay: 3.3,
          w: 2.3,
          h: 0.72,
          head: 'round',
          sillAt: 0.02,
          lights: [1,1],
          surround: 'none',
          sill: false,
          glass: '6a655c',
          rows: {
            "1": {
              style: 'cottage',
              bay: 3.3,
              w: 1,
              h: 0.42,
              head: 'round',
              sillAt: 0.42,
              lights: [2,2],
              surround: 'none',
              sill: false
            }
          }
        }
      },
      base: false,
      cornice: 'simple',
      corniceScale: 0.5,
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: { ring: [[-31.7,-45.2],[-43.5,-44.9],[-43.7,-18.3],[-32.9,-18.3]] },
      y: -1,
      h: 11.2,
      floors: [7.1,4.1],
      slot: 'wall2',
      face: {
        style: 'cottage',
        bay: 5.2,
        w: 1.1,
        h: 0.42,
        head: 'round',
        sillAt: 0.42,
        lights: [2,2],
        surround: 'none',
        sill: false
      },
      faces: {
        "3": {
          style: 'cottage',
          bay: 3.3,
          w: 2.3,
          h: 0.72,
          head: 'round',
          sillAt: 0.02,
          lights: [1,1],
          surround: 'none',
          sill: false,
          glass: '6a655c',
          rows: {
            "1": {
              style: 'cottage',
              bay: 3.3,
              w: 1,
              h: 0.42,
              head: 'round',
              sillAt: 0.42,
              lights: [2,2],
              surround: 'none',
              sill: false
            }
          }
        }
      },
      base: false,
      cornice: 'simple',
      corniceScale: 0.5,
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: { ring: [[43,-6.4],[29.4,-7.1],[28.2,7.4],[30.1,7.4],[29.2,17.4],[41.7,18.2]] },
      y: -6,
      h: 10.6,
      floors: [6.5,4.1],
      slot: 'wall2',
      face: {
        style: 'cottage',
        bay: 5.2,
        w: 1.1,
        h: 0.42,
        head: 'round',
        sillAt: 0.42,
        lights: [2,2],
        surround: 'none',
        sill: false
      },
      faces: {
        "1": {
          style: 'cottage',
          bay: 3.3,
          w: 2.3,
          h: 0.72,
          head: 'round',
          sillAt: 0.02,
          lights: [1,1],
          surround: 'none',
          sill: false,
          glass: '6a655c',
          rows: {
            "1": {
              style: 'cottage',
              bay: 3.3,
              w: 1,
              h: 0.42,
              head: 'round',
              sillAt: 0.42,
              lights: [2,2],
              surround: 'none',
              sill: false
            }
          }
        }
      },
      base: false,
      cornice: 'simple',
      corniceScale: 0.5,
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: { ring: [[43,-7],[44.1,-30.5],[31.3,-31],[30.1,-19.1],[32,-18.7],[31.3,-7.5]] },
      y: -3,
      h: 10.4,
      floors: [6.300000000000001,4.1],
      slot: 'wall2',
      face: {
        style: 'cottage',
        bay: 5.2,
        w: 1.1,
        h: 0.42,
        head: 'round',
        sillAt: 0.42,
        lights: [2,2],
        surround: 'none',
        sill: false
      },
      faces: {
        "2": {
          style: 'cottage',
          bay: 3.3,
          w: 2.3,
          h: 0.72,
          head: 'round',
          sillAt: 0.02,
          lights: [1,1],
          surround: 'none',
          sill: false,
          glass: '6a655c',
          rows: {
            "1": {
              style: 'cottage',
              bay: 3.3,
              w: 1,
              h: 0.42,
              head: 'round',
              sillAt: 0.42,
              lights: [2,2],
              surround: 'none',
              sill: false
            }
          }
        }
      },
      base: false,
      cornice: 'simple',
      corniceScale: 0.5,
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: { ring: [[21.6,-31.4],[15.7,-32.1],[9.7,-35.5],[7.2,-29.1],[7.6,-22.2],[30.1,-21.3],[31,-31]] },
      y: -0.5,
      h: 9.3,
      floors: [5.200000000000001,4.1],
      slot: 'wall2',
      face: {
        style: 'cottage',
        bay: 5.2,
        w: 1.1,
        h: 0.42,
        head: 'round',
        sillAt: 0.42,
        lights: [2,2],
        surround: 'none',
        sill: false
      },
      faces: {
        "4": {
          style: 'cottage',
          bay: 3.3,
          w: 2.3,
          h: 0.72,
          head: 'round',
          sillAt: 0.02,
          lights: [1,1],
          surround: 'none',
          sill: false,
          glass: '6a655c',
          rows: {
            "1": {
              style: 'cottage',
              bay: 3.3,
              w: 1,
              h: 0.42,
              head: 'round',
              sillAt: 0.42,
              lights: [2,2],
              surround: 'none',
              sill: false
            }
          }
        }
      },
      base: false,
      cornice: 'simple',
      corniceScale: 0.5,
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: {
        ring: [[-32.4,-25.5],[-16.8,-25.5],[-16.5,-32.1],[-0.9,-32.9],[6.6,-29.6],[9.4,-35.4],[6.4,-36.9],[6.4,-44.9],[-20.6,-45.2],[-21.3,-38.1],[-31.4,-38.5]]
      },
      y: 1,
      h: 9.6,
      floors: [5.5,4.1],
      slot: 'wall2',
      face: {
        style: 'cottage',
        bay: 5.2,
        w: 1.1,
        h: 0.42,
        head: 'round',
        sillAt: 0.42,
        lights: [2,2],
        surround: 'none',
        sill: false
      },
      faces: {
        "2": {
          style: 'cottage',
          bay: 3.3,
          w: 2.3,
          h: 0.72,
          head: 'round',
          sillAt: 0.02,
          lights: [1,1],
          surround: 'none',
          sill: false,
          glass: '6a655c',
          rows: {
            "1": {
              style: 'cottage',
              bay: 3.3,
              w: 1,
              h: 0.42,
              head: 'round',
              sillAt: 0.42,
              lights: [2,2],
              surround: 'none',
              sill: false
            }
          }
        }
      },
      base: false,
      cornice: 'simple',
      corniceScale: 0.5,
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: { rect: [12.4,36.4,7.4,2.6,-9.75] },
      y: -7.5,
      h: 10.6,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'simple',
      corniceScale: 0.7,
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 0,
      edge: 0,
      depth: 3.7,
      y: 0,
      h: 4.62,
      n: 9,
      w: 1.95,
      open: 3.75,
      thick: 0.45,
      slot: 'wall2',
      roof: 0
    },
    {
      t: 'arcade',
      mass: 0,
      edge: 0,
      depth: 3.7,
      y: 4.85,
      h: 4.7,
      n: 9,
      w: 1.95,
      open: 3.7,
      thick: 0.45,
      slot: 'wall2',
      roof: 0
    },
    { t: 'boxes', slot: 'trim', at: [[-4.39,4.6,-5.7,22.610983842045158,0.26,4.1,1.8]] },
    { t: 'boxes', slot: 'wall', at: [[-15.39,-0.8,-6.09,0.4,10.4,3.5,1.8],[6.61,-0.8,-5.4,0.4,10.4,3.5,1.8]] },
    {
      near: 1,
      t: 'boxes',
      slot: 'wall',
      color: '9c4a44',
      at: [[-4.45,4.02,-3.82,21.510983842045157,0.34,0.14,1.8],[-4.45,8.78,-3.82,21.510983842045157,0.34,0.14,1.8]]
    },
    { near: 1, t: 'balustrade', mass: 2, edge: 0, y: 0.1, h: 0.95 },
    {
      t: 'sheet',
      slot: 'wall2',
      color: 'f4f0e6',
      faces: [
        [[-15.25,4.75,-4.14],[-12.05,4.75,-4.04],[-12.41,-1.6,7.31],[-15.61,-1.6,7.21]],
        [[-15.25,4.75,-4.14],[-15.61,-1.6,7.21],[-15.25,-2.2,-4.14]],
        [[-12.05,4.75,-4.04],[-12.41,-1.6,7.31],[-12.05,-2.2,-4.04]],
        [[-15.25,5.75,-4.14],[-15.61,-0.6000000000000001,7.21],[-15.61,-2.2,7.21],[-15.25,4.15,-4.14]],
        [[-12.05,5.75,-4.04],[-12.41,-0.6000000000000001,7.31],[-12.41,-2.2,7.31],[-12.05,4.15,-4.04]]
      ]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: 'e4ded2',
      at: [[-13.66,4.273611111111111,-3.82,3,0.42,0.6333333333333333,1.8],[-13.68,3.9208333333333334,-3.19,3,0.42,0.6333333333333333,1.8],[-13.7,3.5680555555555555,-2.56,3,0.42,0.6333333333333333,1.8],[-13.72,3.2152777777777777,-1.92,3,0.42,0.6333333333333333,1.8],[-13.74,2.8625000000000003,-1.29,3,0.42,0.6333333333333333,1.8],[-13.76,2.5097222222222224,-0.66,3,0.42,0.6333333333333333,1.8],[-13.78,2.156944444444445,-0.02,3,0.42,0.6333333333333333,1.8],[-13.8,1.8041666666666665,0.61,3,0.42,0.6333333333333333,1.8],[-13.82,1.451388888888889,1.24,3,0.42,0.6333333333333333,1.8],[-13.84,1.0986111111111112,1.87,3,0.42,0.6333333333333333,1.8],[-13.86,0.7458333333333333,2.51,3,0.42,0.6333333333333333,1.8],[-13.88,0.39305555555555644,3.14,3,0.42,0.6333333333333333,1.8],[-13.9,0.04027777777777858,3.77,3,0.42,0.6333333333333333,1.8],[-13.92,-0.3124999999999993,4.41,3,0.42,0.6333333333333333,1.8],[-13.94,-0.6652777777777781,5.04,3,0.42,0.6333333333333333,1.8],[-13.96,-1.018055555555556,5.67,3,0.42,0.6333333333333333,1.8],[-13.98,-1.370833333333333,6.31,3,0.42,0.6333333333333333,1.8],[-14,-1.7236111111111108,6.94,3,0.42,0.6333333333333333,1.8]]
    },
    {
      t: 'sheet',
      near: 1,
      slot: 'trim',
      color: '8c2f33',
      faces: [[[-14.3,4.99,-4.06],[-13,4.99,-4.02],[-13.36,-1.36,7.28],[-14.66,-1.36,7.24]]]
    },
    {
      t: 'sheet',
      slot: 'wall2',
      color: 'f4f0e6',
      faces: [
        [[3.15,4.75,-3.56],[6.35,4.75,-3.46],[5.99,-1.6,7.88],[2.79,-1.6,7.78]],
        [[3.15,4.75,-3.56],[2.79,-1.6,7.78],[3.15,-2.2,-3.56]],
        [[6.35,4.75,-3.46],[5.99,-1.6,7.88],[6.35,-2.2,-3.46]],
        [[3.15,5.75,-3.56],[2.79,-0.6000000000000001,7.78],[2.79,-2.2,7.78],[3.15,4.15,-3.56]],
        [[6.35,5.75,-3.46],[5.99,-0.6000000000000001,7.88],[5.99,-2.2,7.88],[6.35,4.15,-3.46]]
      ]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: 'e4ded2',
      at: [[4.74,4.273611111111111,-3.24,3,0.42,0.6333333333333333,1.8],[4.72,3.9208333333333334,-2.61,3,0.42,0.6333333333333333,1.8],[4.7,3.5680555555555555,-1.98,3,0.42,0.6333333333333333,1.8],[4.68,3.2152777777777777,-1.35,3,0.42,0.6333333333333333,1.8],[4.66,2.8625000000000003,-0.71,3,0.42,0.6333333333333333,1.8],[4.64,2.5097222222222224,-0.08,3,0.42,0.6333333333333333,1.8],[4.62,2.156944444444445,0.55,3,0.42,0.6333333333333333,1.8],[4.6,1.8041666666666665,1.19,3,0.42,0.6333333333333333,1.8],[4.58,1.451388888888889,1.82,3,0.42,0.6333333333333333,1.8],[4.56,1.0986111111111112,2.45,3,0.42,0.6333333333333333,1.8],[4.54,0.7458333333333333,3.09,3,0.42,0.6333333333333333,1.8],[4.52,0.39305555555555644,3.72,3,0.42,0.6333333333333333,1.8],[4.5,0.04027777777777858,4.35,3,0.42,0.6333333333333333,1.8],[4.48,-0.3124999999999993,4.98,3,0.42,0.6333333333333333,1.8],[4.46,-0.6652777777777781,5.62,3,0.42,0.6333333333333333,1.8],[4.44,-1.018055555555556,6.25,3,0.42,0.6333333333333333,1.8],[4.42,-1.370833333333333,6.88,3,0.42,0.6333333333333333,1.8],[4.4,-1.7236111111111108,7.52,3,0.42,0.6333333333333333,1.8]]
    },
    {
      t: 'sheet',
      near: 1,
      slot: 'trim',
      color: '8c2f33',
      faces: [[[4.1,4.99,-3.48],[5.4,4.99,-3.44],[5.04,-1.36,7.85],[3.74,-1.36,7.81]]]
    },
    {
      t: 'front',
      mass: 1,
      edge: 0,
      y: 5.5,
      w: 8.6,
      h: 3.7,
      out: 0.1,
      thick: 0.6,
      shape: [[0,1],[0.2,0.96],[0.38,0.84],[0.5,0.64],[0.54,0.42],[0.62,0.36],[0.62,0.22],[1,0.22],[1,0]],
      finial: 'cross',
      finialH: 1.7,
      trim: 'f4f0e6',
      color: 'f1e6c8'
    },
    { t: 'clock', near: 1, mass: 3, edge: 0, y: 6.6, r: 0.8 },
    {
      near: 1,
      t: 'front',
      mass: 1,
      edge: 0,
      x: 1.55,
      y: 5.55,
      w: 1.75,
      h: 0.75,
      shape: 'arch',
      out: 0.04,
      thick: 0.4,
      trim: 'f4f0e6',
      color: 'f1e6c8'
    },
    {
      near: 1,
      t: 'front',
      mass: 1,
      edge: 0,
      x: 20.76,
      y: 5.55,
      w: 1.75,
      h: 0.75,
      shape: 'arch',
      out: 0.04,
      thick: 0.4,
      trim: 'f4f0e6',
      color: 'f1e6c8'
    },
    {
      near: 1,
      t: 'front',
      mass: 1,
      edge: 0,
      x: 3.5,
      y: 5.55,
      w: 1.75,
      h: 0.75,
      shape: 'arch',
      out: 0.04,
      thick: 0.4,
      trim: 'f4f0e6',
      color: 'f1e6c8'
    },
    {
      near: 1,
      t: 'front',
      mass: 1,
      edge: 0,
      x: 18.81,
      y: 5.55,
      w: 1.75,
      h: 0.75,
      shape: 'arch',
      out: 0.04,
      thick: 0.4,
      trim: 'f4f0e6',
      color: 'f1e6c8'
    },
    {
      near: 1,
      t: 'front',
      mass: 1,
      edge: 0,
      x: 5.45,
      y: 5.55,
      w: 1.75,
      h: 0.75,
      shape: 'arch',
      out: 0.04,
      thick: 0.4,
      trim: 'f4f0e6',
      color: 'f1e6c8'
    },
    {
      near: 1,
      t: 'front',
      mass: 1,
      edge: 0,
      x: 16.86,
      y: 5.55,
      w: 1.75,
      h: 0.75,
      shape: 'arch',
      out: 0.04,
      thick: 0.4,
      trim: 'f4f0e6',
      color: 'f1e6c8'
    },
    {
      near: 2,
      t: 'turned',
      at: [-15.19,-4.39],
      slot: 'trim',
      n: 6,
      layers: [[15.1,0.16],[15.8,0.1],[15.9,0.26],[16.2,0.28],[16.45,0.03]]
    },
    {
      near: 2,
      t: 'turned',
      at: [-13.24,-4.33],
      slot: 'trim',
      n: 6,
      layers: [[15.1,0.16],[15.8,0.1],[15.9,0.26],[16.2,0.28],[16.45,0.03]]
    },
    {
      near: 2,
      t: 'turned',
      at: [-11.28,-4.26],
      slot: 'trim',
      n: 6,
      layers: [[15.1,0.16],[15.8,0.1],[15.9,0.26],[16.2,0.28],[16.45,0.03]]
    },
    {
      near: 2,
      t: 'turned',
      at: [-9.33,-4.2],
      slot: 'trim',
      n: 6,
      layers: [[15.1,0.16],[15.8,0.1],[15.9,0.26],[16.2,0.28],[16.45,0.03]]
    },
    {
      near: 2,
      t: 'turned',
      at: [0.44,-3.9],
      slot: 'trim',
      n: 6,
      layers: [[15.1,0.16],[15.8,0.1],[15.9,0.26],[16.2,0.28],[16.45,0.03]]
    },
    {
      near: 2,
      t: 'turned',
      at: [2.4,-3.84],
      slot: 'trim',
      n: 6,
      layers: [[15.1,0.16],[15.8,0.1],[15.9,0.26],[16.2,0.28],[16.45,0.03]]
    },
    {
      near: 2,
      t: 'turned',
      at: [4.35,-3.77],
      slot: 'trim',
      n: 6,
      layers: [[15.1,0.16],[15.8,0.1],[15.9,0.26],[16.2,0.28],[16.45,0.03]]
    },
    {
      near: 2,
      t: 'turned',
      at: [6.31,-3.71],
      slot: 'trim',
      n: 6,
      layers: [[15.1,0.16],[15.8,0.1],[15.9,0.26],[16.2,0.28],[16.45,0.03]]
    },
    {
      t: 'tower',
      at: [9.6,-25.6],
      y: 1,
      w: 4.4,
      d: 4.4,
      h: 14.6,
      stages: 2,
      shrink: 1,
      belfry: false,
      face: { bay: 99, w: 0.8, h: 0.4, head: 'round', surround: 'arch', lights: [1,1] },
      color: 'e9dfcd',
      slot: 'wall2',
      cornice: 'classical',
      top: 'flat',
      parapet: 0.3
    },
    {
      t: 'tower',
      at: [9.6,-25.6],
      y: 15.7,
      w: 3.7,
      d: 3.7,
      h: 4.6,
      stages: 1,
      belfry: { n: 2, w: 0.95, h: 0.74, sillAt: 0.12, lights: [1,1] },
      color: 'e9dfcd',
      slot: 'wall2',
      cornice: 'classical',
      top: 'flat',
      parapet: 0.2
    },
    {
      t: 'tower',
      at: [9.6,-25.6],
      y: 20.4,
      w: 2.7,
      d: 2.7,
      h: 3.6,
      stages: 1,
      belfry: { n: 1, w: 1.1, h: 0.74, sillAt: 0.12, lights: [1,1] },
      color: 'e9dfcd',
      slot: 'wall2',
      cornice: 'classical',
      top: 'dome',
      topH: 1.7,
      topColor: 'e9dfcd',
      topSlot: 'wall2',
      finial: 'cross',
      finialH: 1.8
    },
    {
      t: 'door',
      mass: 13,
      edge: 0,
      y: 1.9,
      w: 3.6,
      h: 5.2,
      head: 'round',
      surround: 'arch',
      lights: false,
      color: '4a4038'
    },
    {
      t: 'dome',
      at: [12.42,36.5],
      y: 3.2,
      r: 1.8,
      drum: 0.5,
      rise: 2.4,
      wins: 0,
      shape: 'dome',
      dome: 'f4f0e6',
      roofSlot: 'wall2',
      slot: 'wall2'
    },
    { t: 'finial', at: [12.42,5.9,36.5], h: 2, kind: 'cross', color: '3a3a3c' },
    { t: 'door', mass: 4, edge: 3, x: 39.4, y: 2, w: 2.2, h: 3.6, hood: 'pediment', color: '6b4a36' }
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

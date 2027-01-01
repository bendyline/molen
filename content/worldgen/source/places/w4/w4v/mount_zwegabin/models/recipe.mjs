// Mount Zwegabin: The summit pagoda of Mount Zwegabin above Hpa-An: a gilded stupa from its eight-sided foot to the spire, with a niche on each side and a ring of small dark red shrines around it, and an open prayer hall, at the end of the pilgrims’ stair.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mount_zwegabin',
  title: 'Mount Zwegabin',
  anchor: [97.6687572,16.8240462],
  heading: 0,
  description: 'The summit pagoda of Mount Zwegabin above Hpa-An: a gilded stupa from its eight-sided foot to the spire, with a niche on each side and a ring of small dark red shrines around it, and an open prayer hall, at the end of the pilgrims’ stair.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -12.9,
    z: -22.5,
    step: 6,
    nx: 6,
    h: [-6.5,-5.7,-4.8,-3.9,-3.1,-2.2,-3.3,-3.1,-2.9,-2.7,-2.3,-2,-0.1,-0.6,-1,-1.4,-1.6,-1.8,2.4,1.5,0.5,-0.4,-1.1,-1.7,1.5,0.7,0,-0.7,-1.3,-1.8,0.5,0,-0.5,-1,-1.5,-1.9,-1.2,-1.3,-1.4,-1.5,-1.8,-2]
  }
};

const design = {
  front: 0,
  bury: 3,
  tone: {
    wall: 'efeae0',
    wall2: 'a8382c',
    trim: 'e3c77c',
    roof: 'a5442f',
    roof2: 'd1a03a',
    base: 'dcd6c8',
    glass: '5a4a3a',
    gold: 'dba93c',
    door: '9a3a2a'
  },
  mat: {
    wall: 'plaster_lime',
    wall2: 'wood_painted_lap',
    trim: 'plaster_lime',
    roof: 'metal_corrugated',
    roof2: 'metal_painted',
    base: 'plaster_lime'
  },
  masses: [
    {
      of: { circle: [0,0,9.4,8,22.5] },
      h: 0.6,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: 'd9d2c3' }
    },
    {
      of: { circle: [0,0,6.3,8,22.5] },
      y: 0.6,
      h: 3,
      floors: 1,
      slot: 'roof2',
      color: 'd1a03a',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [-1,-14.2,11,6.4,0] },
      h: 3.4,
      floors: 1,
      skip: [0],
      face: { style: 'cottage', bay: 3.4 },
      cornice: 'none',
      roof: { type: 'flared', rise: 1.5, top: 1.1, over: 1, lift: 0.4 }
    },
    {
      of: { rect: [-1,-14.2,6.6,3.6,0] },
      y: 4.5,
      h: 1,
      near: 1,
      floors: 1,
      face: 'blank',
      roof: { type: 'irimoya', rise: 1.9, over: 0.9, lift: 0.5, gableColor: 'd9a93c' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [0,0],
      n: 8,
      deg: 22.5,
      slot: 'roof2',
      color: 'd1a03a',
      layers: [[0.5,7.2],[0.95,7.2],[1,6.75],[1.4,6.7]]
    },
    {
      t: 'turned',
      at: [0,0],
      n: 8,
      deg: 22.5,
      slot: 'roof2',
      color: 'd1a03a',
      layers: [[3.3,6.55],[3.65,6.6],[3.7,5.9],[4.3,5.8],[4.35,5.3],[4.9,5.2]]
    },
    {
      t: 'turned',
      at: [0,0],
      slot: 'roof2',
      color: 'd1a03a',
      layers: [[4.85,4.95],[5.15,5],[5.2,4.6],[5.9,4.25],[6,4.4],[6.2,4.35],[6.3,4],[7.4,3.25],[7.5,3.38],[7.7,3.3],[7.8,3],[9.2,2.2],[9.3,2.32],[9.5,2.2],[10.6,1.62],[10.7,1.72],[11.5,1.25],[11.6,1.34],[12.2,1.1],[12.3,1.25],[13.2,1.38],[14.4,0.95],[14.8,0.7],[15,0.95],[16,0.55],[17,0.2]]
    },
    { t: 'finial', at: [0,16.9,0], h: 1.8, kind: 'spire' },
    {
      t: 'prism',
      near: 1,
      of: { rect: [0,6.170441054821106,2,0.9,0] },
      y: 0.6,
      h: 2.35,
      inset: 0.12,
      slot: 'roof2',
      color: 'b98a2c'
    },
    {
      t: 'window',
      at: [0,6.640441054821107],
      deg: 0,
      y: 0.75,
      w: 1,
      h: 1.7,
      head: 'round',
      lights: [1,1],
      surround: 'arch',
      trim: 'd1a03a',
      frame: 'b98a2c',
      glass: '3a2a1c'
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [4.363160712775877,4.363160712775878,2,0.9,-45] },
      y: 0.6,
      h: 2.35,
      inset: 0.12,
      slot: 'roof2',
      color: 'b98a2c'
    },
    {
      t: 'window',
      at: [4.695500899933554,4.695500899933555],
      deg: -45,
      y: 0.75,
      w: 1,
      h: 1.7,
      head: 'round',
      lights: [1,1],
      surround: 'arch',
      trim: 'd1a03a',
      frame: 'b98a2c',
      glass: '3a2a1c'
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [6.170441054821106,3.778305443557043e-16,2,0.9,-90] },
      y: 0.6,
      h: 2.35,
      inset: 0.12,
      slot: 'roof2',
      color: 'b98a2c'
    },
    {
      t: 'window',
      at: [6.640441054821107,4.066097441356671e-16],
      deg: -90,
      y: 0.75,
      w: 1,
      h: 1.7,
      head: 'round',
      lights: [1,1],
      surround: 'arch',
      trim: 'd1a03a',
      frame: 'b98a2c',
      glass: '3a2a1c'
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [4.363160712775878,-4.363160712775877,2,0.9,-135] },
      y: 0.6,
      h: 2.35,
      inset: 0.12,
      slot: 'roof2',
      color: 'b98a2c'
    },
    {
      t: 'window',
      at: [4.695500899933555,-4.695500899933554],
      deg: -135,
      y: 0.75,
      w: 1,
      h: 1.7,
      head: 'round',
      lights: [1,1],
      surround: 'arch',
      trim: 'd1a03a',
      frame: 'b98a2c',
      glass: '3a2a1c'
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [7.556610887114086e-16,-6.170441054821106,2,0.9,-180] },
      y: 0.6,
      h: 2.35,
      inset: 0.12,
      slot: 'roof2',
      color: 'b98a2c'
    },
    {
      t: 'window',
      at: [8.132194882713342e-16,-6.640441054821107],
      deg: -180,
      y: 0.75,
      w: 1,
      h: 1.7,
      head: 'round',
      lights: [1,1],
      surround: 'arch',
      trim: 'd1a03a',
      frame: 'b98a2c',
      glass: '3a2a1c'
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [-4.363160712775877,-4.363160712775878,2,0.9,-225] },
      y: 0.6,
      h: 2.35,
      inset: 0.12,
      slot: 'roof2',
      color: 'b98a2c'
    },
    {
      t: 'window',
      at: [-4.695500899933554,-4.695500899933556],
      deg: -225,
      y: 0.75,
      w: 1,
      h: 1.7,
      head: 'round',
      lights: [1,1],
      surround: 'arch',
      trim: 'd1a03a',
      frame: 'b98a2c',
      glass: '3a2a1c'
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [-6.170441054821106,-1.1334916330671128e-15,2,0.9,-270] },
      y: 0.6,
      h: 2.35,
      inset: 0.12,
      slot: 'roof2',
      color: 'b98a2c'
    },
    {
      t: 'window',
      at: [-6.640441054821107,-1.2198292324070013e-15],
      deg: -270,
      y: 0.75,
      w: 1,
      h: 1.7,
      head: 'round',
      lights: [1,1],
      surround: 'arch',
      trim: 'd1a03a',
      frame: 'b98a2c',
      glass: '3a2a1c'
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [-4.363160712775878,4.363160712775876,2,0.9,-315] },
      y: 0.6,
      h: 2.35,
      inset: 0.12,
      slot: 'roof2',
      color: 'b98a2c'
    },
    {
      t: 'window',
      at: [-4.695500899933556,4.695500899933554],
      deg: -315,
      y: 0.75,
      w: 1,
      h: 1.7,
      head: 'round',
      lights: [1,1],
      surround: 'arch',
      trim: 'd1a03a',
      frame: 'b98a2c',
      glass: '3a2a1c'
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [0,8.55,1.05,0.7,0] },
      y: 0.55,
      h: 1,
      inset: 0.06,
      slot: 'wall2',
      color: '6d2628'
    },
    { t: 'boxes', near: 2, slot: 'paint', color: '1c1212', at: [[0,0.62,8.92,0.62,0.68,0.06,0]] },
    {
      t: 'prism',
      near: 1,
      of: { rect: [1.4846919190522545,8.42010628825438,1.05,0.7,-10] },
      y: 0.55,
      h: 1,
      inset: 0.06,
      slot: 'wall2',
      color: '6d2628'
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'paint',
      color: '1c1212',
      at: [[1.5489417447890186,0.62,8.784485156868895,0.62,0.68,0.06,-10]]
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [2.9242722254344677,8.034371907719517,1.05,0.7,-20] },
      y: 0.55,
      h: 1,
      inset: 0.06,
      slot: 'wall2',
      color: '6d2628'
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'paint',
      color: '1c1212',
      at: [[3.050819678464965,0.62,8.382058177410302,0.62,0.68,0.06,-20]]
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [4.2749999999999995,7.404517202356952,1.05,0.7,-30] },
      y: 0.55,
      h: 1,
      inset: 0.06,
      slot: 'wall2',
      color: '6d2628'
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'paint',
      color: '1c1212',
      at: [[4.459999999999999,0.62,7.7249466017571935,0.62,0.68,0.06,-30]]
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [5.495834062819911,6.549679988667263,1.05,0.7,-40] },
      y: 0.55,
      h: 1,
      inset: 0.06,
      slot: 'wall2',
      color: '6d2628'
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'paint',
      color: '1c1212',
      at: [[5.73366547840393,0.62,6.833116432621284,0.62,0.68,0.06,-40]]
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [6.549679988667263,5.495834062819912,1.05,0.7,-50] },
      y: 0.55,
      h: 1,
      inset: 0.06,
      slot: 'wall2',
      color: '6d2628'
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'paint',
      color: '1c1212',
      at: [[6.833116432621284,0.62,5.733665478403931,0.62,0.68,0.06,-50]]
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [7.404517202356951,4.275000000000001,1.05,0.7,-60] },
      y: 0.55,
      h: 1,
      inset: 0.06,
      slot: 'wall2',
      color: '6d2628'
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'paint',
      color: '1c1212',
      at: [[7.724946601757193,0.62,4.460000000000001,0.62,0.68,0.06,-60]]
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [8.034371907719517,2.9242722254344686,1.05,0.7,-70] },
      y: 0.55,
      h: 1,
      inset: 0.06,
      slot: 'wall2',
      color: '6d2628'
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'paint',
      color: '1c1212',
      at: [[8.382058177410302,0.62,3.0508196784649657,0.62,0.68,0.06,-70]]
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [8.42010628825438,1.4846919190522552,1.05,0.7,-80] },
      y: 0.55,
      h: 1,
      inset: 0.06,
      slot: 'wall2',
      color: '6d2628'
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'paint',
      color: '1c1212',
      at: [[8.784485156868895,0.62,1.5489417447890192,0.62,0.68,0.06,-80]]
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [8.55,5.235365066354935e-16,1.05,0.7,-90] },
      y: 0.55,
      h: 1,
      inset: 0.06,
      slot: 'wall2',
      color: '6d2628'
    },
    { t: 'boxes', near: 2, slot: 'paint', color: '1c1212', at: [[8.92,0.62,5.461924724197196e-16,0.62,0.68,0.06,-90]] },
    {
      t: 'prism',
      near: 1,
      of: { rect: [8.42010628825438,-1.4846919190522543,1.05,0.7,-100] },
      y: 0.55,
      h: 1,
      inset: 0.06,
      slot: 'wall2',
      color: '6d2628'
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'paint',
      color: '1c1212',
      at: [[8.784485156868895,0.62,-1.5489417447890184,0.62,0.68,0.06,-100]]
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [8.034371907719517,-2.9242722254344677,1.05,0.7,-110] },
      y: 0.55,
      h: 1,
      inset: 0.06,
      slot: 'wall2',
      color: '6d2628'
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'paint',
      color: '1c1212',
      at: [[8.382058177410302,0.62,-3.050819678464965,0.62,0.68,0.06,-110]]
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [7.404517202356952,-4.274999999999999,1.05,0.7,-120] },
      y: 0.55,
      h: 1,
      inset: 0.06,
      slot: 'wall2',
      color: '6d2628'
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'paint',
      color: '1c1212',
      at: [[7.7249466017571935,0.62,-4.459999999999998,0.62,0.68,0.06,-120]]
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [6.549679988667263,-5.495834062819912,1.05,0.7,-130] },
      y: 0.55,
      h: 1,
      inset: 0.06,
      slot: 'wall2',
      color: '6d2628'
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'paint',
      color: '1c1212',
      at: [[6.833116432621284,0.62,-5.733665478403931,0.62,0.68,0.06,-130]]
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [5.495834062819913,-6.549679988667261,1.05,0.7,-140] },
      y: 0.55,
      h: 1,
      inset: 0.06,
      slot: 'wall2',
      color: '6d2628'
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'paint',
      color: '1c1212',
      at: [[5.733665478403932,0.62,-6.833116432621283,0.62,0.68,0.06,-140]]
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [4.2749999999999995,-7.404517202356952,1.05,0.7,-150] },
      y: 0.55,
      h: 1,
      inset: 0.06,
      slot: 'wall2',
      color: '6d2628'
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'paint',
      color: '1c1212',
      at: [[4.459999999999999,0.62,-7.7249466017571935,0.62,0.68,0.06,-150]]
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [2.924272225434469,-8.034371907719517,1.05,0.7,-160] },
      y: 0.55,
      h: 1,
      inset: 0.06,
      slot: 'wall2',
      color: '6d2628'
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'paint',
      color: '1c1212',
      at: [[3.0508196784649666,0.62,-8.382058177410302,0.62,0.68,0.06,-160]]
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [1.484691919052254,-8.42010628825438,1.05,0.7,-170] },
      y: 0.55,
      h: 1,
      inset: 0.06,
      slot: 'wall2',
      color: '6d2628'
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'paint',
      color: '1c1212',
      at: [[1.5489417447890181,0.62,-8.784485156868895,0.62,0.68,0.06,-170]]
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [1.047073013270987e-15,-8.55,1.05,0.7,-180] },
      y: 0.55,
      h: 1,
      inset: 0.06,
      slot: 'wall2',
      color: '6d2628'
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'paint',
      color: '1c1212',
      at: [[1.0923849448394391e-15,0.62,-8.92,0.62,0.68,0.06,-180]]
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [-1.4846919190522556,-8.42010628825438,1.05,0.7,-190] },
      y: 0.55,
      h: 1,
      inset: 0.06,
      slot: 'wall2',
      color: '6d2628'
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'paint',
      color: '1c1212',
      at: [[-1.5489417447890197,0.62,-8.784485156868895,0.62,0.68,0.06,-190]]
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [-2.9242722254344673,-8.034371907719517,1.05,0.7,-200] },
      y: 0.55,
      h: 1,
      inset: 0.06,
      slot: 'wall2',
      color: '6d2628'
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'paint',
      color: '1c1212',
      at: [[-3.0508196784649644,0.62,-8.382058177410302,0.62,0.68,0.06,-200]]
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [-4.275000000000001,-7.404517202356951,1.05,0.7,-210] },
      y: 0.55,
      h: 1,
      inset: 0.06,
      slot: 'wall2',
      color: '6d2628'
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'paint',
      color: '1c1212',
      at: [[-4.460000000000001,0.62,-7.724946601757193,0.62,0.68,0.06,-210]]
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [-5.495834062819911,-6.549679988667264,1.05,0.7,-220] },
      y: 0.55,
      h: 1,
      inset: 0.06,
      slot: 'wall2',
      color: '6d2628'
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'paint',
      color: '1c1212',
      at: [[-5.73366547840393,0.62,-6.833116432621285,0.62,0.68,0.06,-220]]
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [-6.549679988667261,-5.495834062819913,1.05,0.7,-230] },
      y: 0.55,
      h: 1,
      inset: 0.06,
      slot: 'wall2',
      color: '6d2628'
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'paint',
      color: '1c1212',
      at: [[-6.833116432621283,0.62,-5.733665478403932,0.62,0.68,0.06,-230]]
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [-7.40451720235695,-4.275000000000004,1.05,0.7,-240] },
      y: 0.55,
      h: 1,
      inset: 0.06,
      slot: 'wall2',
      color: '6d2628'
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'paint',
      color: '1c1212',
      at: [[-7.724946601757191,0.62,-4.4600000000000035,0.62,0.68,0.06,-240]]
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [-8.034371907719516,-2.9242722254344735,1.05,0.7,-250] },
      y: 0.55,
      h: 1,
      inset: 0.06,
      slot: 'wall2',
      color: '6d2628'
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'paint',
      color: '1c1212',
      at: [[-8.3820581774103,0.62,-3.050819678464971,0.62,0.68,0.06,-250]]
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [-8.42010628825438,-1.4846919190522545,1.05,0.7,-260] },
      y: 0.55,
      h: 1,
      inset: 0.06,
      slot: 'wall2',
      color: '6d2628'
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'paint',
      color: '1c1212',
      at: [[-8.784485156868895,0.62,-1.5489417447890186,0.62,0.68,0.06,-260]]
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [-8.55,-1.5706095199064805e-15,1.05,0.7,-270] },
      y: 0.55,
      h: 1,
      inset: 0.06,
      slot: 'wall2',
      color: '6d2628'
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'paint',
      color: '1c1212',
      at: [[-8.92,0.62,-1.6385774172591586e-15,0.62,0.68,0.06,-270]]
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [-8.420106288254381,1.4846919190522514,1.05,0.7,-280] },
      y: 0.55,
      h: 1,
      inset: 0.06,
      slot: 'wall2',
      color: '6d2628'
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'paint',
      color: '1c1212',
      at: [[-8.784485156868897,0.62,1.5489417447890153,0.62,0.68,0.06,-280]]
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [-8.03437190771952,2.924272225434463,1.05,0.7,-290] },
      y: 0.55,
      h: 1,
      inset: 0.06,
      slot: 'wall2',
      color: '6d2628'
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'paint',
      color: '1c1212',
      at: [[-8.382058177410304,0.62,3.05081967846496,0.62,0.68,0.06,-290]]
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [-7.404517202356951,4.275000000000001,1.05,0.7,-300] },
      y: 0.55,
      h: 1,
      inset: 0.06,
      slot: 'wall2',
      color: '6d2628'
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'paint',
      color: '1c1212',
      at: [[-7.724946601757193,0.62,4.460000000000001,0.62,0.68,0.06,-300]]
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [-6.549679988667264,5.495834062819911,1.05,0.7,-310] },
      y: 0.55,
      h: 1,
      inset: 0.06,
      slot: 'wall2',
      color: '6d2628'
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'paint',
      color: '1c1212',
      at: [[-6.833116432621285,0.62,5.73366547840393,0.62,0.68,0.06,-310]]
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [-5.495834062819914,6.54967998866726,1.05,0.7,-320] },
      y: 0.55,
      h: 1,
      inset: 0.06,
      slot: 'wall2',
      color: '6d2628'
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'paint',
      color: '1c1212',
      at: [[-5.733665478403933,0.62,6.833116432621281,0.62,0.68,0.06,-320]]
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [-4.275000000000004,7.404517202356948,1.05,0.7,-330] },
      y: 0.55,
      h: 1,
      inset: 0.06,
      slot: 'wall2',
      color: '6d2628'
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'paint',
      color: '1c1212',
      at: [[-4.4600000000000035,0.62,7.72494660175719,0.62,0.68,0.06,-330]]
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [-2.924272225434467,8.034371907719517,1.05,0.7,-340] },
      y: 0.55,
      h: 1,
      inset: 0.06,
      slot: 'wall2',
      color: '6d2628'
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'paint',
      color: '1c1212',
      at: [[-3.050819678464964,0.62,8.382058177410302,0.62,0.68,0.06,-340]]
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [-1.4846919190522625,8.42010628825438,1.05,0.7,-350] },
      y: 0.55,
      h: 1,
      inset: 0.06,
      slot: 'wall2',
      color: '6d2628'
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'paint',
      color: '1c1212',
      at: [[-1.548941744789027,0.62,8.784485156868895,0.62,0.68,0.06,-350]]
    },
    { t: 'steps', mass: 0, edge: 0, n: 7, w: 3, h: 1.5, out: 2.4, color: 'dcd6c8' },
    { t: 'column', mass: 2, at: [-6,-11.1], y: 0, h: 3.4, r: 0.16, order: 'square', slot: 'wall2', color: 'a8382c' },
    { t: 'column', mass: 2, at: [-2.65,-11.1], y: 0, h: 3.4, r: 0.16, order: 'square', slot: 'wall2', color: 'a8382c' },
    {
      t: 'column',
      mass: 2,
      at: [0.7000000000000002,-11.1],
      y: 0,
      h: 3.4,
      r: 0.16,
      order: 'square',
      slot: 'wall2',
      color: 'a8382c'
    },
    {
      t: 'column',
      mass: 2,
      at: [4.050000000000001,-11.1],
      y: 0,
      h: 3.4,
      r: 0.16,
      order: 'square',
      slot: 'wall2',
      color: 'a8382c'
    },
    { t: 'statue', at: [-1,-15.6], h: 1.9, pedestal: [1.6,0.9], stone: 'f1ece2', base: 'dcd6c8', color: 'e2b33f' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

// St Mary-le-Bow: St Mary-le-Bow on Cheapside: Wren's red brick church with stone quoins and round-headed and circular windows under a west pediment, beside a tall Portland stone tower whose spire rises through a ring of columns and curved bows to a golden dragon vane.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_mary_le_bow',
  title: 'St Mary-le-Bow',
  anchor: [-0.0935294,51.5137458],
  heading: 14,
  description: 'St Mary-le-Bow on Cheapside: Wren\'s red brick church with stone quoins and round-headed and circular windows under a west pediment, beside a tall Portland stone tower whose spire rises through a ring of columns and curved bows to a golden dragon vane.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8c5848', trim: 'd6d1c2', roof: '5c6068', base: 'aaa394', glass: '343c46', door: '4a3022' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0.2,5.2,24.4,28.4,0] },
      h: 13.6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 6.4,
        w: 2.6,
        h: 0.56,
        sillAt: 0.24,
        surround: 'arch',
        trim: 'd6d1c2',
        frame: '7a8088',
        lights: [3,5]
      },
      faces: { "0": 'blank', "2": 'blank' },
      quoins: 'd6d1c2',
      base: { h: 1.2, out: 0.25, color: 'aaa394' },
      courses: false,
      cornice: 'classical',
      corniceColor: 'd6d1c2',
      roof: { type: 'flat', parapet: 0.9, color: '5c6068' }
    },
    {
      of: { rect: [0.2,5.2,23.4,12.6,0] },
      y: 13.6,
      h: 0.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 20, dir: 0, over: 0.3, gableColor: '8c5848' }
    },
    {
      of: { rect: [-6.6,-14.8,10.2,10.2,0] },
      y: 0.02,
      h: 34,
      floors: [10,8,6,10],
      slot: 'wall',
      color: 'cbc5b5',
      face: 'blank',
      quoins: 'd6d1c2',
      courses: true,
      cornice: 'classical',
      corniceColor: 'd6d1c2',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 3,
      y: 4.4,
      w: 3.6,
      h: 7.6,
      head: 'round',
      lights: [4,6],
      surround: 'arch',
      trim: 'd6d1c2'
    },
    { t: 'window', mass: 0, edge: 3, x: 6.6, y: 4.4, w: 2.4, h: 5.2, head: 'round', surround: 'arch', trim: 'd6d1c2' },
    { t: 'rose', mass: 0, edge: 3, x: 6.6, y: 11.4, r: 1.05, petals: 6 },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 21.799999999999997,
      y: 4.4,
      w: 2.4,
      h: 5.2,
      head: 'round',
      surround: 'arch',
      trim: 'd6d1c2'
    },
    { t: 'rose', mass: 0, edge: 3, x: 21.799999999999997, y: 11.4, r: 1.05, petals: 6 },
    { t: 'door', mass: 0, edge: 3, w: 2, h: 3.6, head: 'round', surround: 'pediment', trim: 'd6d1c2' },
    { t: 'front', mass: 0, edge: 3, shape: 'triangle', w: 17, h: 4, thick: 0.6, color: '8c5848' },
    { t: 'window', mass: 2, edge: 2, y: 22.6, w: 3.2, h: 8, head: 'round', surround: 'arch', trim: 'd6d1c2' },
    { t: 'rose', mass: 2, edge: 2, y: 19, r: 0.9, petals: 6 },
    { t: 'door', mass: 2, edge: 2, w: 2.8, h: 5, head: 'round', surround: 'pediment', trim: 'd6d1c2' },
    { t: 'window', mass: 2, edge: 3, y: 22.6, w: 3.2, h: 8, head: 'round', surround: 'arch', trim: 'd6d1c2' },
    { t: 'rose', mass: 2, edge: 3, y: 19, r: 0.9, petals: 6 },
    { t: 'door', mass: 2, edge: 3, w: 2.8, h: 5, head: 'round', surround: 'pediment', trim: 'd6d1c2' },
    { t: 'turned', at: [-11.1,-19.3], layers: [[34,0.75],[37,0.7],[37.4,0.9],[40,0.08]], color: 'd6d1c2', n: 4, near: 1 },
    { t: 'turned', at: [-11.1,-10.3], layers: [[34,0.75],[37,0.7],[37.4,0.9],[40,0.08]], color: 'd6d1c2', n: 4, near: 1 },
    {
      t: 'turned',
      at: [-2.0999999999999996,-19.3],
      layers: [[34,0.75],[37,0.7],[37.4,0.9],[40,0.08]],
      color: 'd6d1c2',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-2.0999999999999996,-10.3],
      layers: [[34,0.75],[37,0.7],[37.4,0.9],[40,0.08]],
      color: 'd6d1c2',
      n: 4,
      near: 1
    },
    { t: 'balustrade', mass: 2, edges: 'all', y: 34.2, h: 1.1, kind: 'stone' },
    { t: 'turned', at: [-6.6,-14.8], layers: [[34,2.4],[42,2.4]], color: 'cbc5b5', n: 12 },
    {
      t: 'turned',
      at: [-3.2192596079882607,-13.894133342141178],
      layers: [[34,0.34],[41,0.3]],
      color: 'd6d1c2',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-4.125126265847083,-12.325126265847086],
      layers: [[34,0.34],[41,0.3]],
      color: 'd6d1c2',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.694133342141177,-11.419259607988263],
      layers: [[34,0.34],[41,0.3]],
      color: 'd6d1c2',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-7.505866657858822,-11.419259607988263],
      layers: [[34,0.34],[41,0.3]],
      color: 'd6d1c2',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-9.074873734152916,-12.325126265847084],
      layers: [[34,0.34],[41,0.3]],
      color: 'd6d1c2',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-9.98074039201174,-13.89413334214118],
      layers: [[34,0.34],[41,0.3]],
      color: 'd6d1c2',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-9.98074039201174,-15.705866657858824],
      layers: [[34,0.34],[41,0.3]],
      color: 'd6d1c2',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-9.074873734152916,-17.27487373415292],
      layers: [[34,0.34],[41,0.3]],
      color: 'd6d1c2',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-7.5058666578588245,-18.18074039201174],
      layers: [[34,0.34],[41,0.3]],
      color: 'd6d1c2',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.694133342141178,-18.18074039201174],
      layers: [[34,0.34],[41,0.3]],
      color: 'd6d1c2',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-4.125126265847084,-17.27487373415292],
      layers: [[34,0.34],[41,0.3]],
      color: 'd6d1c2',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-3.219259607988261,-15.705866657858826],
      layers: [[34,0.34],[41,0.3]],
      color: 'd6d1c2',
      n: 4,
      near: 1
    },
    { t: 'turned', at: [-6.6,-14.8], layers: [[41,4],[42.2,4.1],[42.5,3.2]], color: 'd6d1c2', n: 12 },
    { t: 'turned', at: [-6.6,-14.8], layers: [[42.4,1.5],[48,1.4]], color: 'cbc5b5', n: 8 },
    {
      t: 'rods',
      lines: [
        [[-3.643585495963882,42.4,-13.575413016431714],[-4.013137308968397,45.4,-13.72848638937775],0.22],
        [[-4.013137308968397,45.4,-13.72848638937775],[-5.491344560986455,48,-14.340779881161893],0.22]
      ],
      color: 'd6d1c2',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[-5.375413016431712,42.4,-11.843585495963882],[-5.528486389377749,45.4,-12.213137308968399],0.22],
        [[-5.528486389377749,45.4,-12.213137308968399],[-6.140779881161892,48,-13.691344560986456],0.22]
      ],
      color: 'd6d1c2',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[-7.824586983568286,42.4,-11.843585495963882],[-7.671513610622251,45.4,-12.213137308968399],0.22],
        [[-7.671513610622251,45.4,-12.213137308968399],[-7.059220118838107,48,-13.691344560986456],0.22]
      ],
      color: 'd6d1c2',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[-9.556414504036118,42.4,-13.575413016431714],[-9.186862691031603,45.4,-13.72848638937775],0.22],
        [[-9.186862691031603,45.4,-13.72848638937775],[-7.708655439013544,48,-14.340779881161893],0.22]
      ],
      color: 'd6d1c2',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[-9.556414504036118,42.4,-16.024586983568287],[-9.186862691031603,45.4,-15.871513610622252],0.22],
        [[-9.186862691031603,45.4,-15.871513610622252],[-7.708655439013544,48,-15.259220118838108],0.22]
      ],
      color: 'd6d1c2',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[-7.824586983568289,42.4,-17.75641450403612],[-7.671513610622252,45.4,-17.386862691031602],0.22],
        [[-7.671513610622252,45.4,-17.386862691031602],[-7.059220118838108,48,-15.908655439013545],0.22]
      ],
      color: 'd6d1c2',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[-5.375413016431711,42.4,-17.75641450403612],[-5.528486389377748,45.4,-17.386862691031602],0.22],
        [[-5.528486389377748,45.4,-17.386862691031602],[-6.140779881161892,48,-15.908655439013545],0.22]
      ],
      color: 'd6d1c2',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[-3.6435854959638827,42.4,-16.02458698356829],[-4.013137308968398,45.4,-15.871513610622253],0.22],
        [[-4.013137308968398,45.4,-15.871513610622253],[-5.491344560986456,48,-15.259220118838108],0.22]
      ],
      color: 'd6d1c2',
      near: 1
    },
    { t: 'turned', at: [-6.6,-14.8], layers: [[47.8,2.3],[48.8,2.4],[49,1.8]], color: 'd6d1c2', n: 8 },
    {
      t: 'turned',
      at: [-5.1217927479819405,-14.187706508215857],
      layers: [[49,0.22],[53,0.2]],
      color: 'd6d1c2',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.987706508215856,-13.321792747981942],
      layers: [[49,0.22],[53,0.2]],
      color: 'd6d1c2',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-7.212293491784143,-13.321792747981942],
      layers: [[49,0.22],[53,0.2]],
      color: 'd6d1c2',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-8.078207252018059,-14.187706508215857],
      layers: [[49,0.22],[53,0.2]],
      color: 'd6d1c2',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-8.078207252018059,-15.412293491784144],
      layers: [[49,0.22],[53,0.2]],
      color: 'd6d1c2',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-7.212293491784144,-16.27820725201806],
      layers: [[49,0.22],[53,0.2]],
      color: 'd6d1c2',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.987706508215855,-16.27820725201806],
      layers: [[49,0.22],[53,0.2]],
      color: 'd6d1c2',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.121792747981941,-15.412293491784146],
      layers: [[49,0.22],[53,0.2]],
      color: 'd6d1c2',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-6.6,-14.8],
      layers: [[49,0.9],[53.2,0.9],[53.4,2],[54.2,1.9],[54.4,1.2],[56.4,1],[56.8,1.4],[57.4,0.9],[66,0.18]],
      color: 'cbc5b5',
      n: 8
    },
    { t: 'turned', at: [-6.6,-14.8], layers: [[66,0.1],[66.6,0.4],[67.1,0.1]], color: 'b59a4a', n: 8 },
    { t: 'box', at: [-6.6,67.2,-14.8], size: [2.6,0.5,0.15], color: 'b59a4a' }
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

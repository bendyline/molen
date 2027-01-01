// Lohagad: The way up to the hill fort of Lohagad above Lonavala: a great round bastion of black basalt at the turn of the path, behind it a gate between round towers, two more gates higher up, and battlemented walls that climb the cliff to a bastion on the crest.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lohagad',
  title: 'Lohagad',
  anchor: [73.4761617,18.7081813],
  heading: -0.6283185307179586,
  description: 'The way up to the hill fort of Lohagad above Lonavala: a great round bastion of black basalt at the turn of the path, behind it a gate between round towers, two more gates higher up, and battlemented walls that climb the cliff to a bastion on the crest.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '625d55', wall2: '6f695f', roof: '625d55', trim: '777167', base: '5a554d', glass: '1e1c1a', door: '2a2420' },
  mat: {
    wall: 'stone_basalt_raw',
    wall2: 'stone_basalt',
    roof: 'stone_basalt_raw',
    trim: 'stone_basalt',
    base: 'stone_basalt_raw'
  },
  masses: [
    {
      of: { rect: [-8.6,-0.4,8.4,5,27] },
      y: -4.8,
      h: 15.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      corniceScale: 0.6,
      roof: { type: 'flat', parapet: 0.5, slot: 'base', crenel: { w: 0.95, gap: 0.5, h: 1.1, t: 0.7, style: 'pointed' } }
    },
    {
      of: { rect: [-1.6,-19,7.4,4.6,38] },
      y: 2.5999999999999996,
      h: 14,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      corniceScale: 0.6,
      roof: { type: 'flat', parapet: 0.5, slot: 'base', crenel: { w: 0.95, gap: 0.5, h: 1.1, t: 0.7, style: 'pointed' } }
    },
    {
      of: { rect: [7.4,-39.4,7,4.6,-30] },
      y: 7.6,
      h: 14,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      corniceScale: 0.6,
      roof: { type: 'flat', parapet: 0.5, slot: 'base', crenel: { w: 0.95, gap: 0.5, h: 1.1, t: 0.7, style: 'pointed' } }
    },
    {
      of: { ring: [[45,-44.2],[54.3,-46.7],[58.5,-44.2],[59.7,-38.8],[58,-34.4],[47.4,-31.6],[43.3,-34.9],[42.1,-40.4]] },
      y: 22,
      h: 12.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      corniceScale: 0.6,
      roof: { type: 'flat', parapet: 0.5, slot: 'base', crenel: { w: 0.95, gap: 0.5, h: 1.1, t: 0.7, style: 'pointed' } }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [4.4,13.4],
      slot: 'wall',
      color: '625d55',
      layers: [[-42,10.2],[-12.6,8.9],[-12.4,9.1],[-9.2,9.05],[-9.18,7.6],[-10.6,7.55],[-10.55,0.1]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'glass',
      color: '1e1c1a',
      at: [[13.320706118692307,-14.8,15.296154620257965,0.36,1.3,0.3,-78],[12.698846790394073,-17,17.1820023730249,0.36,1.3,0.3,-65.5],[11.683555851631311,-14.8,18.88855301114668,0.36,1.3,0.3,-53],[10.322966200771276,-17,20.33490240627228,0.36,1.3,0.3,-40.5],[8.681580652607325,-14.8,21.452482046873413,0.36,1.3,0.3,-28],[6.837213989833703,-17,22.188309733262642,0.36,1.3,0.3,-15.5],[4.877303920935649,-14.8,22.50750135696171,0.36,1.3,0.3,-3],[2.8947658345506198,-17,22.39492468601955,0.36,1.3,0.3,9.5],[0.9835878680468824,-14.8,21.8559167536491,0.36,1.3,0.3,22],[-0.7656248807544728,-17,20.916030840232786,0.36,1.3,0.3,34.499999999999986],[-2.2699457587668332,-14.8,19.619825043769985,0.36,1.3,0.3,47],[-3.4580579432267147,-17,18.028749870201622,0.36,1.3,0.3,59.5],[-4.273635428611799,-14.8,16.21823498869952,0.36,1.3,0.3,72]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'glass',
      color: '1e1c1a',
      at: [[2.828483992114281,-13.4,22.312510164760482,1.5,2.1,0.5,10]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'wall2',
      color: '8a8174',
      at: [[12.655559993230968,-34,17.789559112048078,0.9,15,0.25,-62],[9.354745120580466,-34,21.329249699062583,0.9,16.6,0.25,-31.999999999999993],[4.726310294168385,-34,22.744304232628544,0.9,18.2,0.25,-2],[0.010440887951920885,-34,21.655559993230966,0.9,15,0.25,28.000000000000014],[-3.529249699062582,-34,18.354745120580468,0.9,16.6,0.25,58]]
    },
    {
      t: 'turned',
      at: [-13.6,-2.8],
      near: 0,
      slot: 'wall',
      layers: [[-7.8,2.8000000000000003],[11,2.5],[11.1,2.6500000000000004],[13.2,2.6],[13.219999999999999,1.875],[12.399999999999999,1.75],[12.42,0.1]]
    },
    {
      t: 'turned',
      at: [-3.6,2.8],
      near: 0,
      slot: 'wall',
      layers: [[-10,2.576],[7.3999999999999995,2.3],[7.5,2.4379999999999997],[9.6,2.392],[9.62,1.7249999999999999],[8.799999999999999,1.6099999999999999],[8.82,0.1]]
    },
    {
      t: 'turned',
      at: [-5,-22.6],
      near: 1,
      slot: 'wall',
      layers: [[-0.1999999999999993,2.4640000000000004],[16.2,2.2],[16.299999999999997,2.3320000000000003],[18.4,2.2880000000000003],[18.419999999999998,1.6500000000000001],[17.599999999999998,1.54],[17.619999999999997,0.1]]
    },
    {
      t: 'turned',
      at: [1.8,-16.2],
      near: 1,
      slot: 'wall',
      layers: [[0.40000000000000036,2.4640000000000004],[16.8,2.2],[16.9,2.3320000000000003],[19,2.2880000000000003],[19.02,1.6500000000000001],[18.2,1.54],[18.22,0.1]]
    },
    {
      t: 'turned',
      at: [4.4,-37.4],
      near: 1,
      slot: 'wall',
      layers: [[4.199999999999999,2.4640000000000004],[20.400000000000002,2.2],[20.5,2.3320000000000003],[22.6,2.2880000000000003],[22.62,1.6500000000000001],[21.8,1.54],[21.82,0.1]]
    },
    {
      t: 'turned',
      at: [29.6,-27.4],
      slot: 'wall',
      near: 0,
      layers: [[8.5,5.6000000000000005],[26.299999999999997,5],[26.4,5.25],[27.9,5.2],[27.919999999999998,4.1],[26.799999999999997,4],[26.82,0.1]]
    },
    {
      t: 'turned',
      at: [63.6,-11.6],
      slot: 'wall',
      near: 0,
      layers: [[12.8,5.152],[29.799999999999997,4.6],[29.9,4.83],[31.4,4.784],[31.419999999999998,3.7719999999999994],[30.299999999999997,3.6799999999999997],[30.32,0.1]]
    },
    {
      t: 'turned',
      at: [31.5,17.6],
      slot: 'wall',
      near: 0,
      layers: [[-35.5,5.824000000000001],[-8.5,5.2],[-8.4,5.460000000000001],[-6.9,5.408],[-6.880000000000001,4.264],[-8,4.16],[-7.98,0.1]]
    },
    {
      t: 'turned',
      at: [56.4,27.4],
      slot: 'wall',
      near: 1,
      layers: [[-31,4.48],[-15.6,4],[-15.5,4.2],[-14,4.16],[-13.98,3.28],[-15.1,3.2],[-15.08,0.1]]
    },
    {
      t: 'turned',
      at: [-36.6,-19.6],
      slot: 'wall',
      near: 1,
      layers: [[-3.5999999999999996,4.48],[13.6,4],[13.7,4.2],[15.2,4.16],[15.219999999999999,3.28],[14.1,3.2],[14.12,0.1]]
    },
    { t: 'wall', path: [[11,-41],[20,-35.4]], y: 11.600000000000001, h: 11.799999999999999, thick: 1.3, color: '625d55' },
    {
      t: 'wall',
      path: [[11,-41],[20,-35.4]],
      near: 2,
      y: 23.099999999999998,
      h: 0.35,
      thick: 1.16,
      color: '625d55',
      crenel: { w: 0.75, gap: 0.35, h: 0.95, t: 0.4, style: 'pointed' }
    },
    { t: 'wall', path: [[20,-35.4],[28,-29.4]], y: 14, h: 11.5, thick: 1.3, color: '625d55' },
    {
      t: 'wall',
      path: [[20,-35.4],[28,-29.4]],
      near: 2,
      y: 25.2,
      h: 0.35,
      thick: 1.16,
      color: '625d55',
      crenel: { w: 0.75, gap: 0.35, h: 0.95, t: 0.4, style: 'pointed' }
    },
    { t: 'wall', path: [[33.6,-25.4],[46,-19]], y: 16.4, h: 12.65, thick: 1.3, color: '625d55' },
    {
      t: 'wall',
      path: [[33.6,-25.4],[46,-19]],
      near: 2,
      y: 28.749999999999996,
      h: 0.35,
      thick: 1.16,
      color: '625d55',
      crenel: { w: 0.75, gap: 0.35, h: 0.95, t: 0.4, style: 'pointed' }
    },
    { t: 'wall', path: [[46,-19],[60,-13]], y: 19.4, h: 11.600000000000001, thick: 1.3, color: '625d55' },
    {
      t: 'wall',
      path: [[46,-19],[60,-13]],
      near: 2,
      y: 30.7,
      h: 0.35,
      thick: 1.16,
      color: '625d55',
      crenel: { w: 0.75, gap: 0.35, h: 0.95, t: 0.4, style: 'pointed' }
    },
    { t: 'wall', path: [[67,-13],[74,-24]], y: 20.4, h: 10.05, thick: 1.3, color: '625d55', near: 1 },
    {
      t: 'wall',
      path: [[67,-13],[74,-24]],
      near: 2,
      y: 30.15,
      h: 0.35,
      thick: 1.16,
      color: '625d55',
      crenel: { w: 0.75, gap: 0.35, h: 0.95, t: 0.4, style: 'pointed' }
    },
    { t: 'wall', path: [[74,-24],[72,-40]], y: 21, h: 9.6, thick: 1.3, color: '625d55', near: 1 },
    {
      t: 'wall',
      path: [[74,-24],[72,-40]],
      near: 2,
      y: 30.3,
      h: 0.35,
      thick: 1.16,
      color: '625d55',
      crenel: { w: 0.75, gap: 0.35, h: 0.95, t: 0.4, style: 'pointed' }
    },
    { t: 'wall', path: [[-2,3],[12,3.2]], y: -8.2, h: 12.950000000000001, thick: 1.3, color: '625d55' },
    {
      t: 'wall',
      path: [[-2,3],[12,3.2]],
      near: 2,
      y: 4.450000000000002,
      h: 0.35,
      thick: 1.16,
      color: '625d55',
      crenel: { w: 0.75, gap: 0.35, h: 0.95, t: 0.4, style: 'pointed' }
    },
    { t: 'wall', path: [[12,3.2],[26,5]], y: -4, h: 12.350000000000001, thick: 1.3, color: '625d55' },
    {
      t: 'wall',
      path: [[12,3.2],[26,5]],
      near: 2,
      y: 8.05,
      h: 0.35,
      thick: 1.16,
      color: '625d55',
      crenel: { w: 0.75, gap: 0.35, h: 0.95, t: 0.4, style: 'pointed' }
    },
    { t: 'wall', path: [[26,5],[42,8.4]], y: -0.5999999999999996, h: 13.25, thick: 1.3, color: '625d55' },
    {
      t: 'wall',
      path: [[26,5],[42,8.4]],
      near: 2,
      y: 12.35,
      h: 0.35,
      thick: 1.16,
      color: '625d55',
      crenel: { w: 0.75, gap: 0.35, h: 0.95, t: 0.4, style: 'pointed' }
    },
    { t: 'wall', path: [[42,8.4],[58,12]], y: 4, h: 12.350000000000001, thick: 1.3, color: '625d55' },
    {
      t: 'wall',
      path: [[42,8.4],[58,12]],
      near: 2,
      y: 16.05,
      h: 0.35,
      thick: 1.16,
      color: '625d55',
      crenel: { w: 0.75, gap: 0.35, h: 0.95, t: 0.4, style: 'pointed' }
    },
    { t: 'wall', path: [[12.6,17],[20,20.6]], y: -26, h: 9.35, thick: 1.3, color: '6a645b' },
    {
      t: 'wall',
      path: [[12.6,17],[20,20.6]],
      near: 2,
      y: -16.95,
      h: 0.35,
      thick: 1.16,
      color: '6a645b',
      crenel: { w: 0.75, gap: 0.35, h: 0.95, t: 0.4, style: 'pointed' }
    },
    { t: 'wall', path: [[20,20.6],[27,22]], y: -26, h: 10.1, thick: 1.3, color: '6a645b' },
    {
      t: 'wall',
      path: [[20,20.6],[27,22]],
      near: 2,
      y: -16.2,
      h: 0.35,
      thick: 1.16,
      color: '6a645b',
      crenel: { w: 0.75, gap: 0.35, h: 0.95, t: 0.4, style: 'pointed' }
    },
    { t: 'wall', path: [[36,20.4],[46,25]], y: -24.6, h: 10.9, thick: 1.3, color: '6a645b' },
    {
      t: 'wall',
      path: [[36,20.4],[46,25]],
      near: 2,
      y: -14.000000000000002,
      h: 0.35,
      thick: 1.16,
      color: '6a645b',
      crenel: { w: 0.75, gap: 0.35, h: 0.95, t: 0.4, style: 'pointed' }
    },
    { t: 'wall', path: [[46,25],[53,28]], y: -25.6, h: 8.95, thick: 1.3, color: '6a645b' },
    {
      t: 'wall',
      path: [[46,25],[53,28]],
      near: 2,
      y: -16.950000000000003,
      h: 0.35,
      thick: 1.16,
      color: '6a645b',
      crenel: { w: 0.75, gap: 0.35, h: 0.95, t: 0.4, style: 'pointed' }
    },
    { t: 'wall', path: [[-15.6,-4],[-24,-9.6]], y: -2.4, h: 13.3, thick: 1.3, color: '625d55' },
    {
      t: 'wall',
      path: [[-15.6,-4],[-24,-9.6]],
      near: 2,
      y: 10.6,
      h: 0.35,
      thick: 1.16,
      color: '625d55',
      crenel: { w: 0.75, gap: 0.35, h: 0.95, t: 0.4, style: 'pointed' }
    },
    { t: 'wall', path: [[-24,-9.6],[-33,-17]], y: 2, h: 11.5, thick: 1.3, color: '625d55' },
    {
      t: 'wall',
      path: [[-24,-9.6],[-33,-17]],
      near: 2,
      y: 13.2,
      h: 0.35,
      thick: 1.16,
      color: '625d55',
      crenel: { w: 0.75, gap: 0.35, h: 0.95, t: 0.4, style: 'pointed' }
    },
    { t: 'wall', path: [[-40.4,-22],[-47,-33]], y: 2.5999999999999996, h: 12.15, thick: 1.3, color: '625d55', near: 1 },
    {
      t: 'wall',
      path: [[-40.4,-22],[-47,-33]],
      near: 2,
      y: 14.45,
      h: 0.35,
      thick: 1.16,
      color: '625d55',
      crenel: { w: 0.75, gap: 0.35, h: 0.95, t: 0.4, style: 'pointed' }
    },
    { t: 'wall', path: [[-47,-33],[-56,-41]], y: 6, h: 13.649999999999999, thick: 1.3, color: '625d55', near: 1 },
    {
      t: 'wall',
      path: [[-47,-33],[-56,-41]],
      near: 2,
      y: 19.349999999999998,
      h: 0.35,
      thick: 1.16,
      color: '625d55',
      crenel: { w: 0.75, gap: 0.35, h: 0.95, t: 0.4, style: 'pointed' }
    },
    { t: 'wall', path: [[-3.6,-1.4],[-1,-10]], y: -3.6, h: 12.45, thick: 1.3, color: '6a645b', near: 1 },
    {
      t: 'wall',
      path: [[-3.6,-1.4],[-1,-10]],
      near: 2,
      y: 8.549999999999999,
      h: 0.35,
      thick: 1.16,
      color: '6a645b',
      crenel: { w: 0.75, gap: 0.35, h: 0.95, t: 0.4, style: 'pointed' }
    },
    { t: 'wall', path: [[-1,-10],[2.6,-14.8]], y: 1, h: 10.649999999999999, thick: 1.3, color: '6a645b', near: 1 },
    {
      t: 'wall',
      path: [[-1,-10],[2.6,-14.8]],
      near: 2,
      y: 11.349999999999998,
      h: 0.35,
      thick: 1.16,
      color: '6a645b',
      crenel: { w: 0.75, gap: 0.35, h: 0.95, t: 0.4, style: 'pointed' }
    },
    { t: 'wall', path: [[-6.6,-24],[-4,-32]], y: 4.4, h: 11.7, thick: 1.3, color: '6a645b', near: 1 },
    {
      t: 'wall',
      path: [[-6.6,-24],[-4,-32]],
      near: 2,
      y: 15.8,
      h: 0.35,
      thick: 1.16,
      color: '6a645b',
      crenel: { w: 0.75, gap: 0.35, h: 0.95, t: 0.4, style: 'pointed' }
    },
    { t: 'wall', path: [[-4,-32],[2.4,-38]], y: 8, h: 9.45, thick: 1.3, color: '6a645b', near: 1 },
    {
      t: 'wall',
      path: [[-4,-32],[2.4,-38]],
      near: 2,
      y: 17.15,
      h: 0.35,
      thick: 1.16,
      color: '6a645b',
      crenel: { w: 0.75, gap: 0.35, h: 0.95, t: 0.4, style: 'pointed' }
    },
    {
      t: 'door',
      mass: 0,
      edge: 0,
      y: 6.2,
      w: 2.7,
      h: 4.8,
      steps: 0,
      head: 'pointed',
      hood: false,
      surround: 'arch',
      color: '1e1a17',
      lights: [1,1]
    },
    {
      t: 'door',
      mass: 0,
      edge: 2,
      y: 6.6,
      w: 2.7,
      h: 4.4,
      steps: 0,
      head: 'pointed',
      hood: false,
      color: '1e1a17',
      lights: [1,1],
      near: 1
    },
    {
      t: 'door',
      mass: 1,
      edge: 0,
      y: 6.1,
      w: 2.4,
      h: 4.2,
      steps: 0,
      head: 'pointed',
      hood: false,
      surround: 'arch',
      color: '1e1a17',
      lights: [1,1],
      near: 1
    },
    {
      t: 'door',
      mass: 1,
      edge: 2,
      y: 6.2,
      w: 2.4,
      h: 4.2,
      steps: 0,
      head: 'pointed',
      hood: false,
      color: '1e1a17',
      lights: [1,1],
      near: 1
    },
    {
      t: 'door',
      mass: 2,
      edge: 0,
      y: 6.1,
      w: 2.4,
      h: 4.2,
      steps: 0,
      head: 'pointed',
      hood: false,
      surround: 'arch',
      color: '1e1a17',
      lights: [1,1],
      near: 1
    },
    {
      t: 'door',
      mass: 2,
      edge: 2,
      y: 6.4,
      w: 2.4,
      h: 4.2,
      steps: 0,
      head: 'pointed',
      hood: false,
      color: '1e1a17',
      lights: [1,1],
      near: 1
    },
    { t: 'rods', near: 2, color: '8a8580', lines: [[[52,34.6,-39],[52,43,-39],0.07]] },
    { t: 'sheet', near: 2, slot: 'trim', color: 'd9822b', faces: [[[52,43,-39],[52,41.4,-39],[54.6,42.2,-39.4]]] }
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

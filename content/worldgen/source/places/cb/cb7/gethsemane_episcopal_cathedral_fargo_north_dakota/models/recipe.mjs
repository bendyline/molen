// Gethsemane Episcopal Cathedral (Fargo, North Dakota): Gethsemane Episcopal Cathedral in Fargo: a white board-sided church with grey shingle roofs, a tall central tower ending in open stepped gables, a gabled porch with red doors, sloping louvred buttresses and a wide gable wing with a large window.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gethsemane_episcopal_cathedral_fargo_north_dakota',
  title: 'Gethsemane Episcopal Cathedral (Fargo, North Dakota)',
  anchor: [-96.8187442,46.8261943],
  heading: 147,
  description: 'Gethsemane Episcopal Cathedral in Fargo: a white board-sided church with grey shingle roofs, a tall central tower ending in open stepped gables, a gabled porch with red doors, sloping louvred buttresses and a wide gable wing with a large window.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'e9e9e5', trim: 'f4f4f0', roof: '6c6d70', base: 'b0aca4', glass: '2c3036', door: '8c2a28', roof2: 'b8bcc0' },
  mat: { wall: 'wood_vertical', roof: 'shingle_asphalt', trim: 'wood_painted_lap', roof2: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [14.20502720234926,11.234642948510539,30,22,212] },
      h: 5.4,
      floors: 1,
      face: { style: 'slits', bay: 4.2, w: 1.1, h: 0.45, surround: 'flat', frame: 'f4f4f0' },
      base: { h: 0.3 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 36, dir: 212, over: 0.4, gableColor: 'e9e9e5' },
      y: 0.02
    },
    {
      of: { rect: [-10.599271651580588,7.526980832711088,26,30,212] },
      h: 8,
      floors: 1,
      face: { style: 'slits', bay: 4.2, w: 1.1, h: 0.45, surround: 'flat', frame: 'f4f4f0' },
      base: { h: 0.3 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 34, over: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [2.225129089629565,-9.222190658107449,30,14,212] },
      h: 5.4,
      floors: 1,
      face: { style: 'slits', bay: 4.2, w: 1.1, h: 0.45, surround: 'flat', frame: 'f4f4f0' },
      base: { h: 0.3 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 36, dir: 212, over: 0.4, gableColor: 'e9e9e5' },
      y: 0.02
    },
    {
      of: { rect: [-15.477542530042143,-16.74651239006906,11,27,212] },
      h: 7,
      floors: 1,
      face: { style: 'slits', bay: 3.4, w: 1.1, h: 0.45, surround: 'flat', frame: 'f4f4f0' },
      base: { h: 0.3 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 46, dir: 302, over: 0.4, gableColor: 'e9e9e5' },
      y: 0.02
    },
    {
      of: { rect: [1.694323458479868,-17.808123652368455,8.4,8,212] },
      h: 15.5,
      floors: [5,5,5],
      face: { style: 'slits', bay: 6, w: 0.9, h: 0.5 },
      faces: { "0": 'blank' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 38, over: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [4.661871338185815,-22.55719299084444,6.6,4,212] },
      h: 4.8,
      floors: 1,
      face: 'blank',
      base: { h: 0.3 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, dir: 302, over: 0.4, gableColor: 'e9e9e5' },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'box',
      at: [1.694323458479868,15,-17.808123652368455],
      size: [6,6.4,5.4],
      color: 'e9e9e5',
      slot: 'wall',
      deg: 212
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'e9e9e5',
      faces: [
        [[5.669249760378799,21.4,-18.50809571929119],[0.5809611834402428,21.4,-21.68761130469042],[3.125105471909521,24.7,-20.097853511990806]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'e9e9e5',
      faces: [
        [[-2.2806028434190626,21.4,-17.108151585445718],[2.8076857335194934,21.4,-13.928636000046492],[0.2635414450502154,24.7,-15.518393792746107]]
      ]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '6c6d70',
      faces: [
        [[5.669249760378799,21.4,-18.50809571929119],[3.125105471909521,24.7,-20.097853511990806],[0.2635414450502154,24.7,-15.518393792746107],[2.8076857335194934,21.4,-13.928636000046492]]
      ]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '6c6d70',
      faces: [
        [[3.125105471909521,24.7,-20.097853511990806],[0.5809611834402428,21.4,-21.68761130469042],[-2.2806028434190626,21.4,-17.108151585445718],[0.2635414450502154,24.7,-15.518393792746107]]
      ]
    },
    {
      t: 'box',
      at: [1.694323458479868,21.4,-17.808123652368455],
      size: [3.8,3.6,3.4],
      color: 'e9e9e5',
      slot: 'wall',
      deg: 212
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'e9e9e5',
      faces: [
        [[4.206477590373525,25,-18.24295881379129],[0.9838948249791049,25,-20.25665201787747],[2.5951862076763152,27.09,-19.24980541583438]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'e9e9e5',
      faces: [
        [[-0.8178306734137903,25,-17.37328849094562],[2.4047520919806296,25,-15.359595286859442],[0.79346070928342,27.09,-16.366441888902532]]
      ]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '6c6d70',
      faces: [
        [[4.206477590373525,25,-18.24295881379129],[2.5951862076763152,27.09,-19.24980541583438],[0.79346070928342,27.09,-16.366441888902532],[2.4047520919806296,25,-15.359595286859442]]
      ]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '6c6d70',
      faces: [
        [[2.5951862076763152,27.09,-19.24980541583438],[0.9838948249791049,25,-20.25665201787747],[-0.8178306734137903,25,-17.37328849094562],[0.79346070928342,27.09,-16.366441888902532]]
      ]
    },
    {
      t: 'box',
      at: [4.428972771998153,16.4,-19.353857501410385],
      size: [0.9,4.6,0.08],
      color: '262a30',
      slot: 'glass',
      deg: 212
    },
    {
      t: 'box',
      at: [3.1569006277635143,16.4,-20.148736397760192],
      size: [0.9,4.6,0.08],
      color: '262a30',
      slot: 'glass',
      deg: 212
    },
    {
      t: 'box',
      at: [1.8848284835288744,16.4,-20.94361529411],
      size: [0.9,4.6,0.08],
      color: '262a30',
      slot: 'glass',
      deg: 212
    },
    {
      t: 'box',
      at: [3.30541984045545,22.2,-18.8767528902172],
      size: [0.8,2.6,0.08],
      color: '262a30',
      slot: 'glass',
      deg: 212
    },
    {
      t: 'box',
      at: [1.9485428866051677,22.2,-19.72462371299033],
      size: [0.8,2.6,0.08],
      color: '262a30',
      slot: 'glass',
      deg: 212
    },
    {
      t: 'box',
      at: [4.2893506327185325,16.4,-16.186570703814848],
      size: [0.08,4.6,2.4],
      color: '262a30',
      slot: 'glass',
      deg: 212
    },
    {
      t: 'box',
      at: [-0.9007037157587963,16.4,-19.42967660092206],
      size: [0.08,4.6,2.4],
      color: '262a30',
      slot: 'glass',
      deg: 212
    },
    {
      t: 'box',
      at: [5.732308251936889,0,-24.27025014508042],
      size: [3.4,3.2,0.1],
      color: '3a3c40',
      slot: 'glass',
      deg: 212
    },
    {
      t: 'box',
      at: [5.774701793075545,0,-24.338093992772933],
      size: [2,2.6,0.1],
      color: '8c2a28',
      slot: 'door',
      deg: 212
    },
    {
      t: 'sheet',
      slot: 'glass',
      color: '262a30',
      faces: [
        [[7.788820453281639,4.85,-23.03236583476699],[3.718189591730793,4.85,-25.575978303086373],[5.753505022506216,6.6,-24.30417206892668]]
      ]
    },
    {
      t: 'box',
      at: [8.583805713661425,0,-23.172360248151534],
      size: [0.4,4.6,0.4],
      color: 'f4f4f0',
      slot: 'trim',
      deg: 212
    },
    {
      t: 'box',
      at: [3.495517136722869,0,-26.351875833550764],
      size: [0.4,4.6,0.4],
      color: 'f4f4f0',
      slot: 'trim',
      deg: 212
    },
    {
      t: 'sheet',
      slot: 'roof2',
      color: 'b8bcc0',
      faces: [
        [[6.66599434261046,5.2,-14.819396729431512],[4.969898150297608,5.2,-15.879235257897921],[6.718631722267183,1.4,-18.677793975214126],[8.414727914580036,1.4,-17.617955446747715]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'e9e9e5',
      faces: [
        [[8.414727914580036,0,-17.617955446747715],[8.414727914580036,1.4,-17.617955446747715],[6.66599434261046,5.2,-14.819396729431512],[6.66599434261046,0,-14.819396729431512]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'e9e9e5',
      faces: [
        [[4.969898150297608,0,-15.879235257897921],[4.969898150297608,5.2,-15.879235257897921],[6.718631722267183,1.4,-18.677793975214126],[6.718631722267183,0,-18.677793975214126]]
      ]
    },
    { t: 'box', at: [7.54018385521195,0,-18.1054723061731], size: [2,1.4,0.1], color: 'e9e9e5', slot: 'wall', deg: 212 },
    {
      t: 'sheet',
      slot: 'roof2',
      color: 'b8bcc0',
      faces: [
        [[-1.9840962381850868,5.2,-20.2245732246102],[-3.6801924304979377,5.2,-21.28441175307661],[-1.9314588585283623,1.4,-24.082970470392816],[-0.2353626662155115,1.4,-23.023131941926405]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'e9e9e5',
      faces: [
        [[-0.2353626662155115,0,-23.023131941926405],[-0.2353626662155115,1.4,-23.023131941926405],[-1.9840962381850868,5.2,-20.2245732246102],[-1.9840962381850868,0,-20.2245732246102]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'e9e9e5',
      faces: [
        [[-3.6801924304979377,0,-21.28441175307661],[-3.6801924304979377,5.2,-21.28441175307661],[-1.9314588585283623,1.4,-24.082970470392816],[-1.9314588585283623,0,-24.082970470392816]]
      ]
    },
    {
      t: 'box',
      at: [-1.1099067255835955,0,-23.510648801351792],
      size: [2,1.4,0.1],
      color: 'e9e9e5',
      slot: 'wall',
      deg: 212
    },
    {
      t: 'sheet',
      slot: 'roof2',
      color: 'b8bcc0',
      faces: [
        [[13.619988731093153,5.2,-10.474058762719231],[11.9238925387803,5.2,-11.533897291185642],[13.672626110749878,1.4,-14.332456008501847],[15.368722303062729,1.4,-13.272617480035436]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'e9e9e5',
      faces: [
        [[15.368722303062729,0,-13.272617480035436],[15.368722303062729,1.4,-13.272617480035436],[13.619988731093153,5.2,-10.474058762719231],[13.619988731093153,0,-10.474058762719231]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'e9e9e5',
      faces: [
        [[11.9238925387803,0,-11.533897291185642],[11.9238925387803,5.2,-11.533897291185642],[13.672626110749878,1.4,-14.332456008501847],[13.672626110749878,0,-14.332456008501847]]
      ]
    },
    {
      t: 'box',
      at: [14.494178243694645,0,-13.760134339460821],
      size: [2,1.4,0.1],
      color: 'e9e9e5',
      slot: 'wall',
      deg: 212
    },
    {
      t: 'sheet',
      slot: 'roof2',
      color: 'b8bcc0',
      faces: [
        [[22.100469692657413,5.2,-5.174866120387184],[20.404373500344562,5.2,-6.234704648853594],[22.153107072314135,1.4,-9.033263366169798],[23.84920326462699,1.4,-7.973424837703389]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'e9e9e5',
      faces: [
        [[23.84920326462699,0,-7.973424837703389],[23.84920326462699,1.4,-7.973424837703389],[22.100469692657413,5.2,-5.174866120387184],[22.100469692657413,0,-5.174866120387184]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'e9e9e5',
      faces: [
        [[20.404373500344562,0,-6.234704648853594],[20.404373500344562,5.2,-6.234704648853594],[22.153107072314135,1.4,-9.033263366169798],[22.153107072314135,0,-9.033263366169798]]
      ]
    },
    {
      t: 'box',
      at: [22.974659205258906,0,-8.460941697128774],
      size: [2,1.4,0.1],
      color: 'e9e9e5',
      slot: 'wall',
      deg: 212
    },
    {
      t: 'sheet',
      slot: 'glass',
      color: '262a30',
      faces: [
        [[-6.595741114727037,3,-27.186206045483786],[-9.987933499352739,3,-29.305883102416608],[-9.987933499352739,8,-29.305883102416608],[-8.291837307039888,10,-28.246044573950197],[-6.595741114727037,8,-27.186206045483786]]
      ]
    },
    {
      t: 'box',
      at: [-7.411994055029469,3,-27.76700819548638],
      size: [0.14,5.6,0.08],
      color: 'f4f4f0',
      slot: 'trim',
      deg: 212
    },
    {
      t: 'box',
      at: [-8.260042151185894,3,-28.296927459719583],
      size: [0.14,5.6,0.08],
      color: 'f4f4f0',
      slot: 'trim',
      deg: 212
    },
    {
      t: 'box',
      at: [-9.10809024734232,3,-28.82684672395279],
      size: [0.14,5.6,0.08],
      color: 'f4f4f0',
      slot: 'trim',
      deg: 212
    },
    {
      t: 'box',
      at: [-8.260042151185894,7.8,-28.296927459719583],
      size: [4,0.16,0.08],
      color: 'f4f4f0',
      slot: 'trim',
      deg: 212
    },
    { t: 'chimneys', at: [[24.381604356226372,17.593674119308996,12.5,1.4,1.4,212]] }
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

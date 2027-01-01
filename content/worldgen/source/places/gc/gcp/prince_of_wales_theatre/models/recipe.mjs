// Prince of Wales Theatre: The Prince of Wales Theatre off Piccadilly Circus: a cream 1930s theatre whose corner is a tall round tower with slit windows, a drum of glazing and a ringed lantern at the top, above a curved canopy with the name.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'prince_of_wales_theatre',
  title: 'Prince of Wales Theatre',
  anchor: [-0.1317583,51.5101303],
  heading: 147.995,
  description: 'The Prince of Wales Theatre off Piccadilly Circus: a cream 1930s theatre whose corner is a tall round tower with slit windows, a drum of glazing and a ringed lantern at the top, above a curved canopy with the name.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[17.02,20.43],[17.12,-23.57],[9.8,-23.76],[9.74,-22.26],[8.93,-21.67],[-11.48,-21.28],[-11.36,-20.77],[-15.13,-20.7],[-15.24,-21.22],[-16.16,-21.14],[-16.21,-20.73],[-16.97,-20.55],[-17.49,-16.92],[-9.13,-16.96],[-10.97,-2.11],[-10.12,-1.36],[-10.33,0.04],[-8.31,0.65],[-6.23,6.1],[7.86,10.54],[7.91,15.38],[10.25,16.19],[10.11,18.51],[9.13,20.09],[9.1,21.17],[10.41,23.3],[13.62,23.77],[15.15,23.42],[16.42,22.45]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'd5cfc0', trim: 'e4dfd2', roof: '6e6a64', base: '54504a', glass: '2b343c', door: '3a2a24' },
  mat: { wall: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 16.5,
      floors: [4.6,4,4,3.9],
      face: { style: 'modern', bay: 3.8, w: 1.2, h: 0.66, rows: { "0": { style: 'shop', bay: 4.4, w: 3 } } },
      courses: [1],
      cornice: 'band',
      roof: { type: 'flat', parapet: 1 }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [13.1,19.95],
      color: 'd5cfc0',
      layers: [[0,4.35],[23.4,4.35],[23.4,4.7],[24.1,4.7],[24.1,3.4],[29,3.4],[29,3.8],[29.4,3.8]]
    },
    { t: 'box', at: [12.34810339070219,6.2,24.21421757054286], size: [1.5,9,0.16], slot: 'glass', deg: 10 },
    { t: 'box', at: [14.580947220600144,6.2,24.018869048002983], size: [1.5,9,0.16], slot: 'glass', deg: -20 },
    { t: 'box', at: [16.416972438705173,6.2,22.733270349942714], size: [1.5,9,0.16], slot: 'glass', deg: -50 },
    { t: 'box', at: [17.36421757054286,6.2,20.70189660929781], size: [1.5,9,0.16], slot: 'glass', deg: -80 },
    { t: 'box', at: [17.168869048002982,6.2,18.469052779399853], size: [1.5,9,0.16], slot: 'glass', deg: -110 },
    { t: 'turned', at: [13.1,19.95], color: 'efece4', layers: [[15.9,4.62],[21.6,4.62]] },
    {
      t: 'sign',
      near: 2,
      at: [13.018981013787382,24.669304601726093],
      deg: 0.9835326175732604,
      y: 19.4,
      h: 0.95,
      text: 'T',
      color: '8c2a2a'
    },
    {
      t: 'sign',
      near: 2,
      at: [13.855710485767812,24.60910953527609],
      deg: -9.213173905941396,
      y: 19.4,
      h: 0.95,
      text: 'H',
      color: '8c2a2a'
    },
    {
      t: 'sign',
      near: 2,
      at: [14.668568250769058,24.401740518345527],
      deg: -19.409880429456045,
      y: 19.4,
      h: 0.95,
      text: 'E',
      color: '8c2a2a'
    },
    {
      t: 'sign',
      near: 2,
      at: [16.121526223483166,23.57612455395613],
      deg: -39.80329347648535,
      y: 19.4,
      h: 0.95,
      text: 'B',
      color: '8c2a2a'
    },
    {
      t: 'sign',
      near: 2,
      at: [16.715729771521577,22.983957517720466],
      deg: -50,
      y: 19.4,
      h: 0.95,
      text: 'O',
      color: '8c2a2a'
    },
    {
      t: 'sign',
      near: 2,
      at: [17.195718096604626,22.295952530028128],
      deg: -60.19670652351465,
      y: 19.4,
      h: 0.95,
      text: 'O',
      color: '8c2a2a'
    },
    {
      t: 'sign',
      near: 2,
      at: [17.546329121633217,21.533842587543468],
      deg: -70.3934130470293,
      y: 19.4,
      h: 0.95,
      text: 'K',
      color: '8c2a2a'
    },
    {
      t: 'sign',
      near: 2,
      at: [17.81955494117037,19.88518366506545],
      deg: -90.7868260940586,
      y: 19.4,
      h: 0.95,
      text: 'O',
      color: '8c2a2a'
    },
    {
      t: 'sign',
      near: 2,
      at: [17.733538961293803,19.05071323029173],
      deg: -100.98353261757326,
      y: 19.4,
      h: 0.95,
      text: 'F',
      color: '8c2a2a'
    },
    {
      t: 'sign',
      near: 2,
      at: [13.914873802008612,24.599126873596806],
      deg: -9.941510086192437,
      y: 17.2,
      h: 1.5,
      text: 'M',
      color: '2a2a2a'
    },
    {
      t: 'sign',
      near: 2,
      at: [15.166512990314104,24.193574443893148],
      deg: -25.964906051715467,
      y: 17.2,
      h: 1.5,
      text: 'O',
      color: '2a2a2a'
    },
    {
      t: 'sign',
      near: 2,
      at: [16.257580246513776,23.458288327208297],
      deg: -41.98830201723849,
      y: 17.2,
      h: 1.5,
      text: 'R',
      color: '2a2a2a'
    },
    {
      t: 'sign',
      near: 2,
      at: [17.103297600081177,22.45040163277508],
      deg: -58.01169798276151,
      y: 17.2,
      h: 1.5,
      text: 'M',
      color: '2a2a2a'
    },
    {
      t: 'sign',
      near: 2,
      at: [17.637951227723526,21.24822904558577],
      deg: -74.03509394828453,
      y: 17.2,
      h: 1.5,
      text: 'O',
      color: '2a2a2a'
    },
    {
      t: 'sign',
      near: 2,
      at: [17.819997540602863,19.945181628602178],
      deg: -90.05848991380756,
      y: 17.2,
      h: 1.5,
      text: 'N',
      color: '2a2a2a'
    },
    { t: 'box', at: [13.1,24.7,23.349999999999998], size: [1,3.8,0.14], slot: 'glass', deg: 0, bars: false },
    {
      t: 'box',
      at: [14.799999999999999,24.7,22.894486372867092],
      size: [1,3.8,0.14],
      slot: 'glass',
      deg: -30,
      bars: false
    },
    { t: 'box', at: [16.04448637286709,24.7,21.65], size: [1,3.8,0.14], slot: 'glass', deg: -60, bars: false },
    { t: 'box', at: [16.5,24.7,19.95], size: [1,3.8,0.14], slot: 'glass', deg: -90, bars: false },
    { t: 'box', at: [16.04448637286709,24.7,18.25], size: [1,3.8,0.14], slot: 'glass', deg: -120, bars: false },
    {
      t: 'box',
      at: [14.799999999999999,24.7,17.005513627132906],
      size: [1,3.8,0.14],
      slot: 'glass',
      deg: -150,
      bars: false
    },
    { t: 'box', at: [13.1,24.7,16.55], size: [1,3.8,0.14], slot: 'glass', deg: -180, bars: false },
    {
      t: 'box',
      at: [11.399999999999999,24.7,17.005513627132906],
      size: [1,3.8,0.14],
      slot: 'glass',
      deg: -210,
      bars: false
    },
    {
      t: 'box',
      at: [10.155513627132908,24.7,18.249999999999996],
      size: [1,3.8,0.14],
      slot: 'glass',
      deg: -240,
      bars: false
    },
    { t: 'box', at: [9.7,24.7,19.95], size: [1,3.8,0.14], slot: 'glass', deg: -270, bars: false },
    { t: 'box', at: [10.155513627132908,24.7,21.65], size: [1,3.8,0.14], slot: 'glass', deg: -300, bars: false },
    {
      t: 'box',
      at: [11.399999999999999,24.7,22.89448637286709],
      size: [1,3.8,0.14],
      slot: 'glass',
      deg: -330,
      bars: false
    },
    {
      t: 'turned',
      at: [13.1,19.95],
      color: '3c3e46',
      layers: [[29.4,3.7],[31.9,3.7],[31.9,4],[32.2,4],[32.8,1.4],[33.2,0.1]]
    },
    {
      t: 'sign',
      near: 2,
      at: [11.173637362079543,23.202311022522927],
      deg: 30.638504499893656,
      y: 30.2,
      h: 0.85,
      text: 'P',
      color: 'e8e2cc'
    },
    {
      t: 'sign',
      near: 2,
      at: [11.861949490118304,23.52150261584416],
      deg: 19.118718142765985,
      y: 30.2,
      h: 0.85,
      text: 'R',
      color: 'e8e2cc'
    },
    {
      t: 'sign',
      near: 2,
      at: [12.600140699623068,23.696804062107688],
      deg: 7.598931785638321,
      y: 30.2,
      h: 0.85,
      text: 'I',
      color: 'e8e2cc'
    },
    {
      t: 'sign',
      near: 2,
      at: [13.358470443513982,23.72115274549171],
      deg: -3.9208545714893432,
      y: 30.2,
      h: 0.85,
      text: 'N',
      color: 'e8e2cc'
    },
    {
      t: 'sign',
      near: 2,
      at: [14.10638682526362,23.59356769635694],
      deg: -15.440640928617007,
      y: 30.2,
      h: 0.85,
      text: 'C',
      color: 'e8e2cc'
    },
    {
      t: 'sign',
      near: 2,
      at: [14.813757486105285,23.319189112949594],
      deg: -26.96042728574467,
      y: 30.2,
      h: 0.85,
      text: 'E',
      color: 'e8e2cc'
    },
    {
      t: 'sign',
      near: 2,
      at: [15.995647994989737,22.37973716461512],
      deg: -50,
      y: 30.2,
      h: 0.85,
      text: 'O',
      color: 'e8e2cc'
    },
    {
      t: 'sign',
      near: 2,
      at: [16.422551358482004,21.752512821105412],
      deg: -61.519786357127664,
      y: 30.2,
      h: 0.85,
      text: 'F',
      color: 'e8e2cc'
    },
    {
      t: 'sign',
      near: 2,
      at: [16.86297095423218,20.30839865737048],
      deg: -84.559359071383,
      y: 30.2,
      h: 0.85,
      text: 'W',
      color: 'e8e2cc'
    },
    {
      t: 'sign',
      near: 2,
      at: [16.85874338305048,19.549689894738798],
      deg: -96.07914542851066,
      y: 30.2,
      h: 0.85,
      text: 'A',
      color: 'e8e2cc'
    },
    {
      t: 'sign',
      near: 2,
      at: [16.703082032780966,18.807108988113487],
      deg: -107.59893178563831,
      y: 30.2,
      h: 0.85,
      text: 'L',
      color: 'e8e2cc'
    },
    {
      t: 'sign',
      near: 2,
      at: [16.40225825108614,18.110573338473774],
      deg: -119.11871814276599,
      y: 30.2,
      h: 0.85,
      text: 'E',
      color: 'e8e2cc'
    },
    {
      t: 'sign',
      near: 2,
      at: [15.968391748587093,17.488145256795708],
      deg: -130.63850449989366,
      y: 30.2,
      h: 0.85,
      text: 'S',
      color: 'e8e2cc'
    },
    { t: 'turned', at: [13.1,19.95], color: '2c2a30', layers: [[3.7,5.9],[5,5.9]] },
    {
      t: 'sign',
      near: 2,
      at: [11.758203198649138,25.77751931304261],
      deg: 12.966465895342488,
      y: 4.05,
      h: 0.6,
      text: 'P',
      color: 'f6e6b0'
    },
    {
      t: 'sign',
      near: 2,
      at: [12.29909491339421,25.87612445382722],
      deg: 7.696787177584071,
      y: 4.05,
      h: 0.6,
      text: 'R',
      color: 'f6e6b0'
    },
    {
      t: 'sign',
      near: 2,
      at: [12.84675677199807,25.92463537527364],
      deg: 2.427108459825668,
      y: 4.05,
      h: 0.6,
      text: 'I',
      color: 'f6e6b0'
    },
    {
      t: 'sign',
      near: 2,
      at: [13.396559325065619,25.922642008920057],
      deg: -2.842570257932742,
      y: 4.05,
      h: 0.6,
      text: 'N',
      color: 'f6e6b0'
    },
    {
      t: 'sign',
      near: 2,
      at: [13.943855027662448,25.870161204924138],
      deg: -8.112248975691145,
      y: 4.05,
      h: 0.6,
      text: 'C',
      color: 'f6e6b0'
    },
    {
      t: 'sign',
      near: 2,
      at: [14.484017525552774,25.767636589626647],
      deg: -13.381927693449555,
      y: 4.05,
      h: 0.6,
      text: 'E',
      color: 'f6e6b0'
    },
    {
      t: 'sign',
      near: 2,
      at: [15.524777576722503,25.416338235365952],
      deg: -23.92128512896637,
      y: 4.05,
      h: 0.6,
      text: 'O',
      color: 'f6e6b0'
    },
    {
      t: 'sign',
      near: 2,
      at: [16.016577464227595,25.170534062254525],
      deg: -29.190963846724777,
      y: 4.05,
      h: 0.6,
      text: 'F',
      color: 'f6e6b0'
    },
    {
      t: 'sign',
      near: 2,
      at: [16.922265896447986,24.5489872164261],
      deg: -39.73032128224159,
      y: 4.05,
      h: 0.6,
      text: 'W',
      color: 'f6e6b0'
    },
    {
      t: 'sign',
      near: 2,
      at: [17.328498551495553,24.178498551495554],
      deg: -45,
      y: 4.05,
      h: 0.6,
      text: 'A',
      color: 'f6e6b0'
    },
    {
      t: 'sign',
      near: 2,
      at: [17.698987216426097,23.772265896447983],
      deg: -50.26967871775841,
      y: 4.05,
      h: 0.6,
      text: 'L',
      color: 'f6e6b0'
    },
    {
      t: 'sign',
      near: 2,
      at: [18.03060010745952,23.33372318316971],
      deg: -55.53935743551681,
      y: 4.05,
      h: 0.6,
      text: 'E',
      color: 'f6e6b0'
    },
    {
      t: 'sign',
      near: 2,
      at: [18.320534062254524,22.866577464227596],
      deg: -60.80903615327522,
      y: 4.05,
      h: 0.6,
      text: 'S',
      color: 'f6e6b0'
    },
    {
      t: 'sign',
      near: 2,
      at: [18.765934815526418,21.86248076230994],
      deg: -71.34839358879204,
      y: 4.05,
      h: 0.6,
      text: 'T',
      color: 'f6e6b0'
    },
    {
      t: 'sign',
      near: 2,
      at: [18.917636589626646,21.334017525552774],
      deg: -76.61807230655045,
      y: 4.05,
      h: 0.6,
      text: 'H',
      color: 'f6e6b0'
    },
    {
      t: 'sign',
      near: 2,
      at: [19.020161204924136,20.793855027662445],
      deg: -81.88775102430886,
      y: 4.05,
      h: 0.6,
      text: 'E',
      color: 'f6e6b0'
    },
    {
      t: 'sign',
      near: 2,
      at: [19.072642008920056,20.246559325065622],
      deg: -87.15742974206725,
      y: 4.05,
      h: 0.6,
      text: 'A',
      color: 'f6e6b0'
    },
    {
      t: 'sign',
      near: 2,
      at: [19.074635375273637,19.696756771998068],
      deg: -92.42710845982566,
      y: 4.05,
      h: 0.6,
      text: 'T',
      color: 'f6e6b0'
    },
    {
      t: 'sign',
      near: 2,
      at: [19.026124453827222,19.149094913394208],
      deg: -97.69678717758407,
      y: 4.05,
      h: 0.6,
      text: 'R',
      color: 'f6e6b0'
    },
    {
      t: 'sign',
      near: 2,
      at: [18.92751931304261,18.60820319864914],
      deg: -102.96646589534248,
      y: 4.05,
      h: 0.6,
      text: 'E',
      color: 'f6e6b0'
    },
    { t: 'canopy', mass: 0, edge: 0, x: 19, w: 30, depth: 1.5, y: 3.8, thick: 0.9, color: '2c2a30' },
    { t: 'sign', at: [18.7,2], deg: -90, y: 4, h: 0.55, text: 'PRINCE OF WALES THEATRE', color: 'f6e6b0' },
    { t: 'sign', at: [17.9,7.17], deg: 0, y: 6.2, h: 0.9, text: 'P\nR\nI\nN\nC\nE', color: 'f4f0e2' },
    { t: 'sign', at: [17.9,6.83], deg: 180, y: 6.2, h: 0.9, text: 'P\nR\nI\nN\nC\nE', color: 'f4f0e2' },
    { t: 'box', at: [17.9,5.8,7], size: [1.3,8.2,0.3], color: '30405c' },
    { t: 'door', mass: 0, edge: 0, x: 39, w: 4, h: 3.4, lights: [4,1] }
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

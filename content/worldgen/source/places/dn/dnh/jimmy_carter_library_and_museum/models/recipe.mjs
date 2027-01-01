// Jimmy Carter Library and Museum: The Carter Presidential Library in Atlanta: a chain of round pale concrete pavilions with window bays under low gray-green metal roofs, curving round the ponds, entered through a columned porch with covered walks either side of a long pool.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'jimmy_carter_library_and_museum',
  title: 'Jimmy Carter Library and Museum',
  anchor: [-84.35684398,33.7669795],
  heading: 26.565,
  description: 'The Carter Presidential Library in Atlanta: a chain of round pale concrete pavilions with window bays under low gray-green metal roofs, curving round the ponds, entered through a columned porch with covered walks either side of a long pool.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-98.53,59.4],[-90.64,65.18],[-91.09,68.72],[-87.75,72.61],[-80.66,72.94],[-71.77,70.72],[-69.22,66.95],[-70,63.17],[-65.22,59.4],[-63,54.41],[-61.68,49.3],[-61.45,41.41],[-63.89,35.42],[-67.55,30.32],[-71.77,27.43],[-75.77,25.54],[-75.88,23.1],[-72.44,21.1],[-69,18],[-66.22,13.55],[-64.78,8.68],[-64.56,3.57],[-65.34,-0.76],[-67.56,-5.21],[-70.88,-10.2],[-70.11,-11.97],[-64.67,-11.09],[-57.9,-11.97],[-52.45,-14.41],[-47.57,-18.52],[-44.35,-23.74],[-43.13,-30.18],[-43.69,-37.4],[-41.92,-38.29],[-38.14,-35.18],[-31.48,-32.4],[-23.93,-31.74],[-16.61,-34.28],[-12.16,-37.07],[-8.27,-41.5],[17.58,-31.4],[20.69,-36.84],[34.57,-29.07],[45.22,-19.41],[51.44,-11.42],[58.1,0.79],[62.54,16.88],[57.21,20.11],[50.11,26.99],[45.56,35.65],[44.12,44.97],[44.78,51.86],[48.12,59.07],[53.44,65.84],[59.66,70.5],[67.54,73.5],[76.64,73.94],[84.52,72.49],[91.52,68.17],[97.51,62.4],[101.84,55.52],[103.95,47.52],[103.83,38.42],[101.39,31.32],[97.73,25.1],[91.74,19.21],[85.3,15.78],[79.97,14.55],[74.3,14.33],[71.42,2.46],[67.76,-6.53],[61.87,-17.2],[55.55,-25.41],[48.45,-32.96],[53.33,-41.5],[43.67,-47.49],[47.23,-53.71],[40.12,-57.38],[36.9,-51.6],[26.35,-57.71],[15.03,-39.28],[-6.27,-46.94],[-5.17,-53.6],[-7.39,-60.82],[-10.28,-66.04],[-14.27,-70.14],[-20.16,-73.03],[-25.93,-74.03],[-30.81,-73.8],[-35.92,-72.35],[-40.25,-69.36],[-44.02,-64.7],[-46.79,-59.71],[-47.91,-54.71],[-50.35,-54.05],[-53.46,-52.49],[-55.01,-50.6],[-63.34,-53.94],[-68.33,-53.38],[-73.77,-50.94],[-78.43,-47.5],[-82.31,-43.05],[-83.87,-39.5],[-85.21,-34.95],[-85.43,-29.29],[-83.2,-23.19],[-84.32,-17.63],[-92.42,-14.42],[-100.63,-5.87],[-102.08,5.68],[-99.53,14.11],[-94.97,23.21],[-95.42,28.43],[-99.52,32.43],[-101.97,36.98],[-103.63,41.98],[-103.85,47.63],[-102.52,54.18]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'c4beb0', trim: 'd8d3c6', roof: '7f9488', base: '98928a', glass: '2e3e46', door: '2c3436' },
  mat: { wall: 'concrete_panel', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      h: 6.4,
      floors: 1,
      face: { style: 'modern', bay: 4.2, w: 2.4, h: 0.66 },
      base: { h: 0.8, out: 0.14 },
      cornice: 'band',
      corniceScale: 2,
      corniceColor: 'd8d3c6',
      roof: { type: 'hip', pitch: 17, over: 0.9, top: 10 }
    },
    {
      of: { circle: [-27,-52,12,12,0] },
      y: 6.4,
      h: 4.6,
      floors: 1,
      face: { style: 'ribbon', h: 0.4 },
      base: false,
      cornice: 'band',
      roof: { type: 'hip', pitch: 20, over: 1.2 }
    },
    {
      of: { circle: [75,48,15,12,0] },
      y: 6.4,
      h: 4.8,
      floors: 1,
      face: { style: 'ribbon', h: 0.4 },
      base: false,
      cornice: 'band',
      roof: { type: 'hip', pitch: 20, over: 1.2 }
    },
    {
      of: { rect: [45.5,-57.5,18,9,201] },
      y: 4.3,
      h: 0.9,
      floors: 1,
      face: 'blank',
      color: 'd8d3c6',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 20, over: 0.7 }
    }
  ],
  parts: [
    { t: 'box', at: [54.215399124859374,0,-58.43905169953546], size: [0.7,4.35,0.7], color: 'd8d3c6', deg: 201 },
    { t: 'box', at: [49.92092916297225,0,-60.087544267443846], size: [0.7,4.35,0.7], color: 'd8d3c6', deg: 201 },
    { t: 'box', at: [43.946014433390154,0,-62.38109914453376], size: [0.7,4.35,0.7], color: 'd8d3c6', deg: 201 },
    { t: 'box', at: [39.65154447150303,0,-64.02959171244215], size: [0.7,4.35,0.7], color: 'd8d3c6', deg: 201 },
    { t: 'box', at: [57.81117012503772,0,-60.272199515254755], size: [0.7,4.35,0.7], color: 'd8d3c6', deg: 201 },
    { t: 'box', at: [59.603009872764225,0,-64.94010164774076], size: [0.7,4.35,0.7], color: 'd8d3c6', deg: 201 },
    { t: 'box', at: [61.394849620490724,0,-69.60800378022678], size: [0.7,4.35,0.7], color: 'd8d3c6', deg: 201 },
    { t: 'box', at: [63.18668936821723,0,-74.27590591271279], size: [0.7,4.35,0.7], color: 'd8d3c6', deg: 201 },
    { t: 'box', at: [38.20598116859648,0,-67.79792645570606], size: [0.7,4.35,0.7], color: 'd8d3c6', deg: 201 },
    { t: 'box', at: [39.997820916322986,0,-72.46582858819207], size: [0.7,4.35,0.7], color: 'd8d3c6', deg: 201 },
    { t: 'box', at: [41.789660664049485,0,-77.13373072067809], size: [0.7,4.35,0.7], color: 'd8d3c6', deg: 201 },
    { t: 'box', at: [43.58150041177599,0,-81.8016328531641], size: [0.7,4.35,0.7], color: 'd8d3c6', deg: 201 },
    { t: 'box', at: [60.319745771854826,4.3,-66.80726250073516], size: [3.4,0.45,20], color: 'd8d3c6', deg: 201 },
    { t: 'box', at: [40.71455681541359,4.3,-74.33298944118647], size: [3.4,0.45,20], color: 'd8d3c6', deg: 201 },
    { t: 'box', at: [60.319745771854826,4.75,-66.80726250073516], size: [2.6,0.25,20.4], color: '7f9488', deg: 201 },
    { t: 'box', at: [40.71455681541359,4.75,-74.33298944118647], size: [2.6,0.25,20.4], color: '7f9488', deg: 201 },
    { t: 'box', at: [51.592255142270105,0,-73.37086725045243], size: [6,0.2,22], color: 'b8b2a4', deg: 201 },
    { t: 'box', at: [51.592255142270105,0.21,-73.37086725045243], size: [4.6,0.06,20.6], color: '46788a', deg: 201 },
    {
      t: 'sign',
      text: 'CARTER PRESIDENTIAL CENTER',
      at: [47.38143173511283,-62.401297239110306],
      deg: 201,
      y: 4.4,
      h: 0.6,
      w: 17,
      color: '45443e'
    },
    {
      t: 'box',
      at: [45.57167358990906,0,-57.68671608529944],
      size: [7,3.4,0.25],
      color: '2e3e46',
      deg: 201,
      slot: 'glass'
    }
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

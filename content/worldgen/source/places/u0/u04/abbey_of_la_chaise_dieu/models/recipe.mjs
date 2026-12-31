// Abbey of La Chaise-Dieu: Fortified abbey church in granite: one long tall hall with deep buttresses and a polygonal apse, two square west towers with paired round-arched openings and low tiled caps, the battlemented Clementine tower beside the choir and a cloister walk with traceried arches.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'abbey_of_la_chaise_dieu',
  title: 'Abbey of La Chaise-Dieu',
  anchor: [3.6961639,45.3211324],
  heading: 79,
  description: 'Fortified abbey church in granite: one long tall hall with deep buttresses and a polygonal apse, two square west towers with paired round-arched openings and low tiled caps, the battlemented Clementine tower beside the choir and a cloister walk with traceried arches.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  deg: 16,
  tone: {
    wall: 'a79880',
    wall2: 'b6a78c',
    trim: 'bcae93',
    roof: '94604a',
    base: '82776a',
    glass: '34383c',
    door: '54402e',
    gold: '8a7a50'
  },
  mat: { wall: 'stone_granite', wall2: 'stone_ashlar', trim: 'stone_ashlar', roof: 'tile_flat', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-2.83,2.88,29,66,16] },
      h: 19.5,
      floors: 1,
      face: { style: 'gothic', bay: 7, w: 2.2, h: 0.66, sillAt: 0.2, lights: [2,1] },
      cornice: 'corbel',
      roof: {
        type: 'gable',
        dir: 106,
        pitch: 30,
        over: 0.4,
        color: '94604a',
        maxGable: 32,
        gableColor: 'a79880',
        verge: 'coped'
      }
    },
    {
      of: { apse: [6.27,-28.84,14.5,-74,7,1] },
      h: 19.5,
      floors: 1,
      face: { style: 'gothic', bay: 5.4, w: 2.2, h: 0.66, sillAt: 0.2, lights: [2,1] },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 30, color: '94604a' }
    },
    {
      of: { rect: [-12.36,36.14,10,5.6,16] },
      h: 23,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'gable', dir: 106, pitch: 46, color: '94604a', gableColor: 'a79880', verge: 'coped' }
    },
    {
      of: { rect: [-20.93,31.19,9,9,16] },
      y: 0.02,
      h: 36,
      floors: [20,6,10],
      face: 'blank',
      faces: {
        "0": {
          style: 'romanesque',
          bay: 3.4,
          w: 1.6,
          h: 0.64,
          sillAt: 0.14,
          glass: '1d1c1a',
          rows: { "0": 'blank', "1": { bay: 99, n: 1, w: 1, h: 0.4 } }
        },
        "1": {
          style: 'romanesque',
          bay: 3.4,
          w: 1.6,
          h: 0.64,
          sillAt: 0.14,
          glass: '1d1c1a',
          rows: { "0": 'blank', "1": { bay: 99, n: 1, w: 1, h: 0.4 } }
        },
        "2": {
          style: 'romanesque',
          bay: 3.4,
          w: 1.6,
          h: 0.64,
          sillAt: 0.14,
          glass: '1d1c1a',
          rows: { "0": 'blank', "1": { bay: 99, n: 1, w: 1, h: 0.4 } }
        },
        "3": {
          style: 'romanesque',
          bay: 3.4,
          w: 1.6,
          h: 0.64,
          sillAt: 0.14,
          glass: '1d1c1a',
          rows: { "0": 'blank', "1": { bay: 99, n: 1, w: 1, h: 0.4 } }
        }
      },
      courses: [1,2],
      cornice: 'corbel',
      base: false,
      roof: { type: 'pyramid', rise: 4.4, over: 0.45, color: '86685a' }
    },
    {
      of: { rect: [-2.47,36.48,9,9,16] },
      y: 0.02,
      h: 34,
      floors: [20,4,10],
      face: 'blank',
      faces: {
        "0": {
          style: 'romanesque',
          bay: 3.4,
          w: 1.6,
          h: 0.64,
          sillAt: 0.14,
          glass: '1d1c1a',
          rows: { "0": 'blank', "1": { bay: 99, n: 1, w: 1, h: 0.4 } }
        },
        "1": {
          style: 'romanesque',
          bay: 3.4,
          w: 1.6,
          h: 0.64,
          sillAt: 0.14,
          glass: '1d1c1a',
          rows: { "0": 'blank', "1": { bay: 99, n: 1, w: 1, h: 0.4 } }
        },
        "2": {
          style: 'romanesque',
          bay: 3.4,
          w: 1.6,
          h: 0.64,
          sillAt: 0.14,
          glass: '1d1c1a',
          rows: { "0": 'blank', "1": { bay: 99, n: 1, w: 1, h: 0.4 } }
        },
        "3": {
          style: 'romanesque',
          bay: 3.4,
          w: 1.6,
          h: 0.64,
          sillAt: 0.14,
          glass: '1d1c1a',
          rows: { "0": 'blank', "1": { bay: 99, n: 1, w: 1, h: 0.4 } }
        }
      },
      courses: [1,2],
      cornice: 'corbel',
      base: false,
      roof: { type: 'pyramid', rise: 4.4, over: 0.45, color: '86685a' }
    },
    {
      of: { rect: [24.5,-31,10,10,16] },
      h: 31.5,
      floors: 4,
      face: { style: 'slits', bay: 5 },
      courses: [2],
      cornice: 'corbel',
      corniceScale: 1.6,
      color: '9c8e76',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [17.7,-30,4,5,16] },
      h: 17,
      floors: 3,
      face: { style: 'slits', bay: 3 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30 }
    },
    {
      of: { rect: [21.5,-13.03,8,16,16] },
      h: 9,
      floors: 2,
      face: { style: 'gothic', bay: 4, w: 1.2, h: 0.5 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30 }
    },
    {
      of: { rect: [14.41,18.23,5.6,39,16] },
      h: 8.6,
      floors: [5.4,3.2],
      face: {
        style: 'gothic',
        bay: 4.6,
        w: 3.3,
        h: 0.78,
        sillAt: 0.1,
        lights: [4,1],
        rows: { "1": { head: 'flat', w: 1.1, h: 0.45, lights: [2,1] } }
      },
      cornice: 'simple',
      roof: { type: 'shed', down: 16, pitch: 18, color: 'a4644a' }
    },
    {
      of: { rect: [18.09,36.97,12,5.6,16] },
      h: 8.6,
      floors: [5.4,3.2],
      face: {
        style: 'gothic',
        bay: 4.6,
        w: 3.3,
        h: 0.78,
        sillAt: 0.1,
        lights: [4,1],
        rows: { "1": { head: 'flat', w: 1.1, h: 0.45, lights: [2,1] } }
      },
      cornice: 'simple',
      roof: { type: 'shed', down: 106, pitch: 18, color: 'a4644a' }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'wall', color: 'a79880', at: [[-9.28,0,-31.22,2.6,17,1.7,16]] },
    { t: 'boxes', slot: 'trim', color: 'bcae93', near: 1, at: [[-8.89,17,-31.11,1.7,2.2,1.5,16]] },
    { t: 'boxes', slot: 'wall', color: 'a79880', at: [[20.71,0,-22.62,2.6,17,1.7,16]] },
    { t: 'boxes', slot: 'trim', color: 'bcae93', near: 1, at: [[20.33,17,-22.73,1.7,2.2,1.5,16]] },
    { t: 'boxes', slot: 'wall', color: 'a79880', at: [[-11.21,0,-24.49,2.6,17,1.7,16]] },
    { t: 'boxes', slot: 'trim', color: 'bcae93', near: 1, at: [[-10.82,17,-24.38,1.7,2.2,1.5,16]] },
    { t: 'boxes', slot: 'wall', color: 'a79880', at: [[18.78,0,-15.89,2.6,17,1.7,16]] },
    { t: 'boxes', slot: 'trim', color: 'bcae93', near: 1, at: [[18.4,17,-16,1.7,2.2,1.5,16]] },
    { t: 'boxes', slot: 'wall', color: 'a79880', at: [[-13.14,0,-17.76,2.6,17,1.7,16]] },
    { t: 'boxes', slot: 'trim', color: 'bcae93', near: 1, at: [[-12.75,17,-17.65,1.7,2.2,1.5,16]] },
    { t: 'boxes', slot: 'wall', color: 'a79880', at: [[16.85,0,-9.16,2.6,17,1.7,16]] },
    { t: 'boxes', slot: 'trim', color: 'bcae93', near: 1, at: [[16.47,17,-9.27,1.7,2.2,1.5,16]] },
    { t: 'boxes', slot: 'wall', color: 'a79880', at: [[-15.07,0,-11.03,2.6,17,1.7,16]] },
    { t: 'boxes', slot: 'trim', color: 'bcae93', near: 1, at: [[-14.68,17,-10.92,1.7,2.2,1.5,16]] },
    { t: 'boxes', slot: 'wall', color: 'a79880', at: [[14.93,0,-2.43,2.6,17,1.7,16]] },
    { t: 'boxes', slot: 'trim', color: 'bcae93', near: 1, at: [[14.54,17,-2.54,1.7,2.2,1.5,16]] },
    { t: 'boxes', slot: 'wall', color: 'a79880', at: [[-17,0,-4.3,2.6,17,1.7,16]] },
    { t: 'boxes', slot: 'trim', color: 'bcae93', near: 1, at: [[-16.61,17,-4.19,1.7,2.2,1.5,16]] },
    { t: 'boxes', slot: 'wall', color: 'a79880', at: [[13,0,4.3,2.6,17,1.7,16]] },
    { t: 'boxes', slot: 'trim', color: 'bcae93', near: 1, at: [[12.61,17,4.19,1.7,2.2,1.5,16]] },
    { t: 'boxes', slot: 'wall', color: 'a79880', at: [[-18.93,0,2.43,2.6,17,1.7,16]] },
    { t: 'boxes', slot: 'trim', color: 'bcae93', near: 1, at: [[-18.54,17,2.54,1.7,2.2,1.5,16]] },
    { t: 'boxes', slot: 'wall', color: 'a79880', at: [[11.07,0,11.03,2.6,17,1.7,16]] },
    { t: 'boxes', slot: 'trim', color: 'bcae93', near: 1, at: [[10.68,17,10.92,1.7,2.2,1.5,16]] },
    { t: 'boxes', slot: 'wall', color: 'a79880', at: [[-20.85,0,9.16,2.6,17,1.7,16]] },
    { t: 'boxes', slot: 'trim', color: 'bcae93', near: 1, at: [[-20.47,17,9.27,1.7,2.2,1.5,16]] },
    { t: 'boxes', slot: 'wall', color: 'a79880', at: [[9.14,0,17.76,2.6,17,1.7,16]] },
    { t: 'boxes', slot: 'trim', color: 'bcae93', near: 1, at: [[8.75,17,17.65,1.7,2.2,1.5,16]] },
    { t: 'boxes', slot: 'wall', color: 'a79880', at: [[-22.78,0,15.89,2.6,17,1.7,16]] },
    { t: 'boxes', slot: 'trim', color: 'bcae93', near: 1, at: [[-22.4,17,16,1.7,2.2,1.5,16]] },
    { t: 'boxes', slot: 'wall', color: 'a79880', at: [[7.21,0,24.49,2.6,17,1.7,16]] },
    { t: 'boxes', slot: 'trim', color: 'bcae93', near: 1, at: [[6.82,17,24.38,1.7,2.2,1.5,16]] },
    { t: 'boxes', slot: 'wall', color: 'a79880', at: [[-24.71,0,22.62,2.6,17,1.7,16]] },
    { t: 'boxes', slot: 'trim', color: 'bcae93', near: 1, at: [[-24.33,17,22.73,1.7,2.2,1.5,16]] },
    { t: 'boxes', slot: 'wall', color: 'a79880', at: [[5.28,0,31.22,2.6,17,1.7,16]] },
    { t: 'boxes', slot: 'trim', color: 'bcae93', near: 1, at: [[4.89,17,31.11,1.7,2.2,1.5,16]] },
    { t: 'boxes', slot: 'wall', color: 'a79880', at: [[-8.341177778262447,0,-33.02968780841839,2.6,18,1.7,-164]] },
    { t: 'boxes', slot: 'wall', color: 'a79880', at: [[-3.0880544249500055,0,-40.81776345482217,2.6,18,1.7,-128]] },
    { t: 'boxes', slot: 'wall', color: 'a79880', at: [[5.739527650121985,0,-44.030740570690256,2.6,18,1.7,-92]] },
    { t: 'boxes', slot: 'wall', color: 'a79880', at: [[14.769732132755351,0,-41.441371102836634,2.6,18,1.7,-56]] },
    { t: 'boxes', slot: 'wall', color: 'a79880', at: [[20.553327835945808,0,-34.038706178550164,2.6,18,1.7,-20]] },
    { t: 'boxes', slot: 'wall', color: 'a79880', at: [[20.881177778262447,0,-24.650312191581612,2.6,18,1.7,16]] },
    { t: 'window', at: [-13.19,39.03], deg: 16, y: 10.5, w: 7, h: 11, head: 'pointed', lights: [5,2], trim: 'bcae93' },
    {
      t: 'door',
      at: [-13.22,39.12],
      deg: 16,
      y: 1.8,
      w: 3.4,
      h: 5.4,
      head: 'pointed',
      surround: 'arch',
      color: '54402e'
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'bcae93',
      near: 1,
      faces: [
        [[-16.733325274738366,6,38.68558467862508],[-13.36890933895425,10,39.65031542398458],[-13.36890933895425,9.3,39.65031542398458],[-16.195018725012908,6,38.8399415978826]],
        [[-16.595506596829868,6,38.204953830655924],[-13.231090661045751,10,39.16968457601541],[-13.36890933895425,10,39.65031542398458],[-16.733325274738366,6,38.68558467862508]],
        [[-10.004493403170134,6,40.61504616934407],[-13.36890933895425,10,39.65031542398458],[-13.36890933895425,9.3,39.65031542398458],[-10.542799952895592,6,40.46068925008656]],
        [[-9.866674725261635,6,40.13441532137492],[-13.231090661045751,10,39.16968457601541],[-13.36890933895425,10,39.65031542398458],[-10.004493403170134,6,40.61504616934407]]
      ]
    },
    {
      t: 'turned',
      at: [-13.3,39.41],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[9.7,0.28],[10.203999999999999,0.28],[10.264,0.37800000000000006],[10.335999999999999,0.23800000000000002],[10.899999999999999,0.05]],
      color: 'bcae93'
    },
    { t: 'steps', at: [-13.19,39.03], deg: 16, w: 9, n: 7, h: 1.8, out: 1.5 },
    { t: 'boxes', slot: 'wall', color: 'a79880', at: [[-17.82,0,38.12,1.7,20,2,16]] },
    { t: 'boxes', slot: 'wall', color: 'a79880', at: [[-8.78,0,40.71,1.7,20,2,16]] },
    { t: 'finial', at: [-13.08,38.64], y: 28.6, kind: 'cross', h: 1.6 },
    { t: 'boxes', slot: 'wall', color: 'bcae93', at: [[-23.95,0,25.75,1.3,32,1.3,16]] },
    { t: 'boxes', slot: 'wall', color: 'bcae93', at: [[-15.49,0,28.17,1.3,32,1.3,16]] },
    { t: 'boxes', slot: 'wall', color: 'bcae93', at: [[-26.37,0,34.21,1.3,32,1.3,16]] },
    { t: 'boxes', slot: 'wall', color: 'bcae93', at: [[-17.91,0,36.63,1.3,32,1.3,16]] },
    { t: 'boxes', slot: 'wall', color: 'bcae93', at: [[-5.49,0,31.04,1.3,32,1.3,16]] },
    { t: 'boxes', slot: 'wall', color: 'bcae93', at: [[2.97,0,33.47,1.3,32,1.3,16]] },
    { t: 'boxes', slot: 'wall', color: 'bcae93', at: [[-7.92,0,39.5,1.3,32,1.3,16]] },
    { t: 'boxes', slot: 'wall', color: 'bcae93', at: [[0.54,0,41.92,1.3,32,1.3,16]] },
    { t: 'boxes', near: 1, slot: 'wall', color: '8f826c', at: [[30.531853998250888,31.5,-32.80741178036019,1,2.2,1,16]] },
    {
      t: 'boxes',
      near: 1,
      slot: 'wall',
      color: '8f826c',
      at: [[29.911669947662638,31.5,-30.644572964498973,1,2.2,1,16]]
    },
    { t: 'boxes', near: 1, slot: 'wall', color: '8f826c', at: [[29.27770402928354,31.5,-28.433671063840837,1,2.2,1,16]] },
    { t: 'boxes', near: 1, slot: 'wall', color: '8f826c', at: [[28.65751997869529,31.5,-26.27083224797962,1,2.2,1,16]] },
    {
      t: 'boxes',
      near: 1,
      slot: 'wall',
      color: '8f826c',
      at: [[26.30741178036019,31.5,-24.968146001749115,1,2.2,1,106]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'wall',
      color: '8f826c',
      at: [[24.144572964498973,31.5,-25.588330052337362,1,2.2,1,106]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'wall',
      color: '8f826c',
      at: [[21.933671063840837,31.5,-26.22229597071646,1,2.2,1,106]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'wall',
      color: '8f826c',
      at: [[19.77083224797962,31.5,-26.842480021304706,1,2.2,1,106]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'wall',
      color: '8f826c',
      at: [[18.468146001749115,31.5,-29.19258821963981,1,2.2,1,196]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'wall',
      color: '8f826c',
      at: [[19.088330052337362,31.5,-31.355427035501027,1,2.2,1,196]]
    },
    { t: 'boxes', near: 1, slot: 'wall', color: '8f826c', at: [[19.72229597071646,31.5,-33.56632893615916,1,2.2,1,196]] },
    {
      t: 'boxes',
      near: 1,
      slot: 'wall',
      color: '8f826c',
      at: [[20.342480021304706,31.5,-35.72916775202038,1,2.2,1,196]]
    },
    { t: 'boxes', near: 1, slot: 'wall', color: '8f826c', at: [[22.69258821963981,31.5,-37.03185399825088,1,2.2,1,286]] },
    {
      t: 'boxes',
      near: 1,
      slot: 'wall',
      color: '8f826c',
      at: [[24.855427035501027,31.5,-36.41166994766264,1,2.2,1,286]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'wall',
      color: '8f826c',
      at: [[27.066328936159163,31.5,-35.777704029283534,1,2.2,1,286]]
    },
    { t: 'boxes', near: 1, slot: 'wall', color: '8f826c', at: [[29.22916775202038,31.5,-35.15751997869529,1,2.2,1,286]] },
    { t: 'boxes', slot: 'wall', color: 'a79880', near: 1, at: [[22.46,0,2.85,1.3,5.2,0.8,16]] },
    {
      t: 'turned',
      at: [22.46,2.85],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[5.2,0.45],[6.208,0.45],[6.328,0.6075],[6.472,0.3825],[7.6,0.05]],
      color: 'bcae93'
    },
    { t: 'boxes', slot: 'wall', color: 'a79880', near: 1, at: [[21.19,0,7.27,1.3,5.2,0.8,16]] },
    {
      t: 'turned',
      at: [21.19,7.27],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[5.2,0.45],[6.208,0.45],[6.328,0.6075],[6.472,0.3825],[7.6,0.05]],
      color: 'bcae93'
    },
    { t: 'boxes', slot: 'wall', color: 'a79880', near: 1, at: [[19.93,0,11.7,1.3,5.2,0.8,16]] },
    {
      t: 'turned',
      at: [19.93,11.7],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[5.2,0.45],[6.208,0.45],[6.328,0.6075],[6.472,0.3825],[7.6,0.05]],
      color: 'bcae93'
    },
    { t: 'boxes', slot: 'wall', color: 'a79880', near: 1, at: [[18.66,0,16.12,1.3,5.2,0.8,16]] },
    {
      t: 'turned',
      at: [18.66,16.12],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[5.2,0.45],[6.208,0.45],[6.328,0.6075],[6.472,0.3825],[7.6,0.05]],
      color: 'bcae93'
    },
    { t: 'boxes', slot: 'wall', color: 'a79880', near: 1, at: [[17.39,0,20.54,1.3,5.2,0.8,16]] },
    {
      t: 'turned',
      at: [17.39,20.54],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[5.2,0.45],[6.208,0.45],[6.328,0.6075],[6.472,0.3825],[7.6,0.05]],
      color: 'bcae93'
    },
    { t: 'boxes', slot: 'wall', color: 'a79880', near: 1, at: [[16.12,0,24.96,1.3,5.2,0.8,16]] },
    {
      t: 'turned',
      at: [16.12,24.96],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[5.2,0.45],[6.208,0.45],[6.328,0.6075],[6.472,0.3825],[7.6,0.05]],
      color: 'bcae93'
    },
    { t: 'boxes', slot: 'wall', color: 'a79880', near: 1, at: [[14.85,0,29.38,1.3,5.2,0.8,16]] },
    {
      t: 'turned',
      at: [14.85,29.38],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[5.2,0.45],[6.208,0.45],[6.328,0.6075],[6.472,0.3825],[7.6,0.05]],
      color: 'bcae93'
    },
    { t: 'boxes', slot: 'wall', color: 'a79880', near: 1, at: [[13.59,0,33.81,1.3,5.2,0.8,16]] },
    {
      t: 'turned',
      at: [13.59,33.81],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[5.2,0.45],[6.208,0.45],[6.328,0.6075],[6.472,0.3825],[7.6,0.05]],
      color: 'bcae93'
    },
    { t: 'boxes', slot: 'wall', color: 'a79880', near: 1, at: [[12.32,0,38.23,1.3,5.2,0.8,16]] },
    {
      t: 'turned',
      at: [12.32,38.23],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[5.2,0.45],[6.208,0.45],[6.328,0.6075],[6.472,0.3825],[7.6,0.05]],
      color: 'bcae93'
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

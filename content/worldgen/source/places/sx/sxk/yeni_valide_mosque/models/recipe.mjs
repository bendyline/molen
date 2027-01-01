// Yeni Valide Mosque: The Yeni Valide Mosque in Uskudar: a pale stone prayer hall with a lead central dome ringed by semi-domes and small turrets, two minarets with two balconies each, and an arcaded domed courtyard with an eight-sided ablution fountain.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'yeni_valide_mosque',
  title: 'Yeni Valide Mosque',
  anchor: [29.0151427,41.0247062],
  heading: 135,
  description: 'The Yeni Valide Mosque in Uskudar: a pale stone prayer hall with a lead central dome ringed by semi-domes and small turrets, two minarets with two balconies each, and an arcaded domed courtyard with an eight-sided ablution fountain.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'c9c3b4', trim: 'aea797', roof: '858f97', base: 'a29b8c', glass: '303a42', door: '4a3424' },
  mat: { wall: 'stone_limestone', roof: 'metal_standing_seam', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0.4,-1.2,29.8,29.8,0] },
      h: 11.6,
      floors: 2,
      face: { style: 'arched', bay: 3.3, w: 1.3, h: 0.62, trim: 'aea797', frame: 'dcd8cc', surround: 'arch' },
      courses: true,
      cornice: 'classical',
      roof: { type: 'flat', color: '858f97' }
    },
    {
      of: { rect: [0.4,-1.2,20,20,0] },
      y: 11.6,
      h: 4.6,
      floors: 1,
      face: { style: 'arched', bay: 2.8, w: 1.2, h: 0.66, trim: 'aea797', frame: 'dcd8cc', surround: 'arch', sillAt: 0.14 },
      base: false,
      cornice: 'classical',
      roof: { type: 'flat', color: '858f97' }
    },
    {
      of: { circle: [0.4,7.3999999999999995,4.8,8,22.5] },
      y: 16.2,
      h: 0.7,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'dome', rise: 3.5, over: 0.15 }
    },
    {
      of: { circle: [0.4,-9.799999999999999,4.8,8,22.5] },
      y: 16.22,
      h: 0.7,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'dome', rise: 3.5, over: 0.15 }
    },
    {
      of: { circle: [9,-1.2,4.8,8,22.5] },
      y: 16.24,
      h: 0.7,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'dome', rise: 3.5, over: 0.15 }
    },
    {
      of: { circle: [-8.2,-1.2,4.8,8,22.5] },
      y: 16.259999999999998,
      h: 0.7,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'dome', rise: 3.5, over: 0.15 }
    },
    {
      of: { circle: [0.4,-1.2,8.2,12,15] },
      y: 16.2,
      h: 4.8,
      floors: 1,
      face: {
        style: 'arched',
        bay: 1.9,
        w: 0.95,
        h: 0.66,
        trim: 'aea797',
        frame: 'dcd8cc',
        surround: 'arch',
        edge: 0.15,
        sillAt: 0.14
      },
      base: false,
      cornice: 'classical',
      roof: { type: 'dome', rise: 6.6, over: 0.25 }
    },
    {
      near: 1,
      of: { circle: [-11.2,-12.799999999999999,3,8,22.5] },
      y: 11.6,
      h: 0.7,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'dome', rise: 2.4, over: 0.15 }
    },
    {
      near: 1,
      of: { circle: [-11.2,10.4,3,8,22.5] },
      y: 11.62,
      h: 0.7,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'dome', rise: 2.4, over: 0.15 }
    },
    {
      near: 1,
      of: { circle: [12,-12.799999999999999,3,8,22.5] },
      y: 11.639999999999999,
      h: 0.7,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'dome', rise: 2.4, over: 0.15 }
    },
    {
      near: 1,
      of: { circle: [12,10.4,3,8,22.5] },
      y: 11.66,
      h: 0.7,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'dome', rise: 2.4, over: 0.15 }
    },
    {
      of: { rect: [-14,27.1,1.8,26.6,0] },
      y: 0.06,
      h: 7.2,
      floors: 1,
      face: { style: 'arched', bay: 4.2, w: 1.2, h: 0.4, trim: 'aea797', frame: 'dcd8cc', surround: 'arch', sillAt: 0.14 },
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [14.3,27.1,1.8,26.6,0] },
      y: 0.08,
      h: 7.2,
      floors: 1,
      face: { style: 'arched', bay: 4.2, w: 1.2, h: 0.4, trim: 'aea797', frame: 'dcd8cc', surround: 'arch', sillAt: 0.14 },
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0.1,39.4,29.9,1.8,0] },
      y: 0.1,
      h: 7.2,
      floors: 1,
      face: { style: 'arched', bay: 4.2, w: 1.2, h: 0.4, trim: 'aea797', frame: 'dcd8cc', surround: 'arch', sillAt: 0.14 },
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0.1,39.6,9,3,0] },
      y: 0.14,
      h: 10.6,
      floors: [6,4.6],
      face: { style: 'classical', bay: 1.9, w: 0.8, h: 0.55, trim: 'dcd8cc', surround: 'flat', rows: { "0": 'blank' } },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 14 }
    }
  ],
  parts: [
    {
      near: 1,
      t: 'turned',
      at: [8.992079652354967,2.358955920995335],
      layers: [[16.2,1.1],[19.4,1.05],[19.6,1.3]],
      color: 'c9c3b4',
      n: 8
    },
    {
      near: 1,
      t: 'turned',
      at: [8.992079652354967,2.358955920995335],
      layers: [[19.6,1.2],[20.6,0.95],[21.2,0.2],[22.2,0.03]],
      color: '858f97',
      n: 8
    },
    {
      near: 1,
      t: 'turned',
      at: [3.9589559209953356,7.392079652354966],
      layers: [[16.2,1.1],[19.4,1.05],[19.6,1.3]],
      color: 'c9c3b4',
      n: 8
    },
    {
      near: 1,
      t: 'turned',
      at: [3.9589559209953356,7.392079652354966],
      layers: [[19.6,1.2],[20.6,0.95],[21.2,0.2],[22.2,0.03]],
      color: '858f97',
      n: 8
    },
    {
      near: 1,
      t: 'turned',
      at: [-3.158955920995335,7.392079652354966],
      layers: [[16.2,1.1],[19.4,1.05],[19.6,1.3]],
      color: 'c9c3b4',
      n: 8
    },
    {
      near: 1,
      t: 'turned',
      at: [-3.158955920995335,7.392079652354966],
      layers: [[19.6,1.2],[20.6,0.95],[21.2,0.2],[22.2,0.03]],
      color: '858f97',
      n: 8
    },
    {
      near: 1,
      t: 'turned',
      at: [-8.192079652354966,2.358955920995336],
      layers: [[16.2,1.1],[19.4,1.05],[19.6,1.3]],
      color: 'c9c3b4',
      n: 8
    },
    {
      near: 1,
      t: 'turned',
      at: [-8.192079652354966,2.358955920995336],
      layers: [[19.6,1.2],[20.6,0.95],[21.2,0.2],[22.2,0.03]],
      color: '858f97',
      n: 8
    },
    {
      near: 1,
      t: 'turned',
      at: [-8.192079652354968,-4.7589559209953345],
      layers: [[16.2,1.1],[19.4,1.05],[19.6,1.3]],
      color: 'c9c3b4',
      n: 8
    },
    {
      near: 1,
      t: 'turned',
      at: [-8.192079652354968,-4.7589559209953345],
      layers: [[19.6,1.2],[20.6,0.95],[21.2,0.2],[22.2,0.03]],
      color: '858f97',
      n: 8
    },
    {
      near: 1,
      t: 'turned',
      at: [-3.1589559209953406,-9.792079652354964],
      layers: [[16.2,1.1],[19.4,1.05],[19.6,1.3]],
      color: 'c9c3b4',
      n: 8
    },
    {
      near: 1,
      t: 'turned',
      at: [-3.1589559209953406,-9.792079652354964],
      layers: [[19.6,1.2],[20.6,0.95],[21.2,0.2],[22.2,0.03]],
      color: '858f97',
      n: 8
    },
    {
      near: 1,
      t: 'turned',
      at: [3.9589559209953373,-9.792079652354966],
      layers: [[16.2,1.1],[19.4,1.05],[19.6,1.3]],
      color: 'c9c3b4',
      n: 8
    },
    {
      near: 1,
      t: 'turned',
      at: [3.9589559209953373,-9.792079652354966],
      layers: [[19.6,1.2],[20.6,0.95],[21.2,0.2],[22.2,0.03]],
      color: '858f97',
      n: 8
    },
    {
      near: 1,
      t: 'turned',
      at: [8.992079652354965,-4.758955920995341],
      layers: [[16.2,1.1],[19.4,1.05],[19.6,1.3]],
      color: 'c9c3b4',
      n: 8
    },
    {
      near: 1,
      t: 'turned',
      at: [8.992079652354965,-4.758955920995341],
      layers: [[19.6,1.2],[20.6,0.95],[21.2,0.2],[22.2,0.03]],
      color: '858f97',
      n: 8
    },
    { t: 'finial', near: 1, at: [0.4,-1.2], y: 27.5, kind: 'crescent' },
    { t: 'turned', at: [0.4,-1.2], layers: [[27,0.8],[27.6,0.3]], color: '858f97', n: 8, near: 1 },
    { t: 'box', at: [-16.2,0,12], size: [2.6,13,2.6], color: 'c9c3b4', near: 1 },
    { t: 'turned', at: [-16.2,12], layers: [[0,1.3],[24,1.05]], color: 'c9c3b4', n: 8 },
    { t: 'turned', at: [-16.2,12], layers: [[23,1.05],[24.6,1.95],[25,0.95]], color: 'aea797', n: 8 },
    { t: 'turned', at: [-16.2,12], layers: [[25,1.9],[26,1.9]], color: 'dcd8cc', n: 12, near: 1 },
    { t: 'turned', at: [-16.2,12], layers: [[24.6,0.95],[33,0.88]], color: 'c9c3b4', n: 8 },
    { t: 'turned', at: [-16.2,12], layers: [[32,0.9],[33.6,1.75],[34,0.82]], color: 'aea797', n: 8 },
    { t: 'turned', at: [-16.2,12], layers: [[34,1.7],[35,1.7]], color: 'dcd8cc', n: 12, near: 1 },
    { t: 'turned', at: [-16.2,12], layers: [[33.6,0.82],[40.6,0.76],[41,0.98]], color: 'c9c3b4', n: 8 },
    { t: 'turned', at: [-16.2,12], layers: [[41,0.98],[47.5,0.06]], color: '727c84', n: 8 },
    { t: 'finial', at: [-16.2,12], y: 47.3, kind: 'crescent', near: 1 },
    { t: 'box', at: [17,0,12], size: [2.6,13,2.6], color: 'c9c3b4', near: 1 },
    { t: 'turned', at: [17,12], layers: [[0,1.3],[24,1.05]], color: 'c9c3b4', n: 8 },
    { t: 'turned', at: [17,12], layers: [[23,1.05],[24.6,1.95],[25,0.95]], color: 'aea797', n: 8 },
    { t: 'turned', at: [17,12], layers: [[25,1.9],[26,1.9]], color: 'dcd8cc', n: 12, near: 1 },
    { t: 'turned', at: [17,12], layers: [[24.6,0.95],[33,0.88]], color: 'c9c3b4', n: 8 },
    { t: 'turned', at: [17,12], layers: [[32,0.9],[33.6,1.75],[34,0.82]], color: 'aea797', n: 8 },
    { t: 'turned', at: [17,12], layers: [[34,1.7],[35,1.7]], color: 'dcd8cc', n: 12, near: 1 },
    { t: 'turned', at: [17,12], layers: [[33.6,0.82],[40.6,0.76],[41,0.98]], color: 'c9c3b4', n: 8 },
    { t: 'turned', at: [17,12], layers: [[41,0.98],[47.5,0.06]], color: '727c84', n: 8 },
    { t: 'finial', at: [17,12], y: 47.3, kind: 'crescent', near: 1 },
    {
      near: 2,
      t: 'turned',
      at: [-10,13.9],
      layers: [[0,0.36],[0.4,0.23],[3.8,0.2],[4.3,0.4],[4.6,0.4]],
      color: 'dcd8cc',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [-5.95,13.9],
      layers: [[0,0.36],[0.4,0.23],[3.8,0.2],[4.3,0.4],[4.6,0.4]],
      color: 'dcd8cc',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [-1.9,13.9],
      layers: [[0,0.36],[0.4,0.23],[3.8,0.2],[4.3,0.4],[4.6,0.4]],
      color: 'dcd8cc',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [2.15,13.9],
      layers: [[0,0.36],[0.4,0.23],[3.8,0.2],[4.3,0.4],[4.6,0.4]],
      color: 'dcd8cc',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [6.2,13.9],
      layers: [[0,0.36],[0.4,0.23],[3.8,0.2],[4.3,0.4],[4.6,0.4]],
      color: 'dcd8cc',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [10.4,13.9],
      layers: [[0,0.36],[0.4,0.23],[3.8,0.2],[4.3,0.4],[4.6,0.4]],
      color: 'dcd8cc',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [-10,35],
      layers: [[0,0.36],[0.4,0.23],[3.8,0.2],[4.3,0.4],[4.6,0.4]],
      color: 'dcd8cc',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [-5.95,35],
      layers: [[0,0.36],[0.4,0.23],[3.8,0.2],[4.3,0.4],[4.6,0.4]],
      color: 'dcd8cc',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [-1.9,35],
      layers: [[0,0.36],[0.4,0.23],[3.8,0.2],[4.3,0.4],[4.6,0.4]],
      color: 'dcd8cc',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [2.15,35],
      layers: [[0,0.36],[0.4,0.23],[3.8,0.2],[4.3,0.4],[4.6,0.4]],
      color: 'dcd8cc',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [6.2,35],
      layers: [[0,0.36],[0.4,0.23],[3.8,0.2],[4.3,0.4],[4.6,0.4]],
      color: 'dcd8cc',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [10.4,35],
      layers: [[0,0.36],[0.4,0.23],[3.8,0.2],[4.3,0.4],[4.6,0.4]],
      color: 'dcd8cc',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [-9.6,18.1],
      layers: [[0,0.36],[0.4,0.23],[3.8,0.2],[4.3,0.4],[4.6,0.4]],
      color: 'dcd8cc',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [10.1,18.1],
      layers: [[0,0.36],[0.4,0.23],[3.8,0.2],[4.3,0.4],[4.6,0.4]],
      color: 'dcd8cc',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [-9.6,22.3],
      layers: [[0,0.36],[0.4,0.23],[3.8,0.2],[4.3,0.4],[4.6,0.4]],
      color: 'dcd8cc',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [10.1,22.3],
      layers: [[0,0.36],[0.4,0.23],[3.8,0.2],[4.3,0.4],[4.6,0.4]],
      color: 'dcd8cc',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [-9.6,26.5],
      layers: [[0,0.36],[0.4,0.23],[3.8,0.2],[4.3,0.4],[4.6,0.4]],
      color: 'dcd8cc',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [10.1,26.5],
      layers: [[0,0.36],[0.4,0.23],[3.8,0.2],[4.3,0.4],[4.6,0.4]],
      color: 'dcd8cc',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [-9.6,30.7],
      layers: [[0,0.36],[0.4,0.23],[3.8,0.2],[4.3,0.4],[4.6,0.4]],
      color: 'dcd8cc',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [10.1,30.7],
      layers: [[0,0.36],[0.4,0.23],[3.8,0.2],[4.3,0.4],[4.6,0.4]],
      color: 'dcd8cc',
      n: 6
    },
    { near: 1, t: 'box', at: [-10,0,13.9], size: [0.45,4.6,0.45], color: 'dcd8cc' },
    { near: 1, t: 'box', at: [-1.9,0,13.9], size: [0.45,4.6,0.45], color: 'dcd8cc' },
    { near: 1, t: 'box', at: [6.2,0,13.9], size: [0.45,4.6,0.45], color: 'dcd8cc' },
    { near: 1, t: 'box', at: [-10,0,35], size: [0.45,4.6,0.45], color: 'dcd8cc' },
    { near: 1, t: 'box', at: [-1.9,0,35], size: [0.45,4.6,0.45], color: 'dcd8cc' },
    { near: 1, t: 'box', at: [6.2,0,35], size: [0.45,4.6,0.45], color: 'dcd8cc' },
    { near: 1, t: 'box', at: [-9.6,0,18.1], size: [0.45,4.6,0.45], color: 'dcd8cc' },
    { near: 1, t: 'box', at: [-9.6,0,22.3], size: [0.45,4.6,0.45], color: 'dcd8cc' },
    { near: 1, t: 'box', at: [-9.6,0,26.5], size: [0.45,4.6,0.45], color: 'dcd8cc' },
    { near: 1, t: 'box', at: [-9.6,0,30.7], size: [0.45,4.6,0.45], color: 'dcd8cc' },
    { near: 1, t: 'box', at: [0.2,4.6,13.9], size: [21.2,2.2,0.6], color: 'c9c3b4' },
    { near: 1, t: 'box', at: [0.2,4.6,35], size: [21.2,2.2,0.6], color: 'c9c3b4' },
    { near: 1, t: 'box', at: [-9.6,4.6,24.45], size: [0.6,2.2,20.5], color: 'c9c3b4' },
    { near: 1, t: 'box', at: [10.1,4.6,24.45], size: [0.6,2.2,20.5], color: 'c9c3b4' },
    { near: 1, t: 'box', at: [-11.5,6.4,24.6], size: [3.4,0.45,22], color: '858f97' },
    { near: 1, t: 'box', at: [12,6.4,24.6], size: [3.4,0.45,22], color: '858f97' },
    { near: 1, t: 'box', at: [0.2,6.4,37], size: [26.6,0.45,3.6], color: '858f97' },
    { near: 1, t: 'box', at: [0.2,7.4,15.8], size: [26.6,0.5,4.6], color: '858f97' },
    { near: 1, t: 'turned', at: [-9.2,37.8], layers: [[6.8,1.75],[8,1.25],[8.5,0.05]], color: '858f97', n: 6 },
    { near: 1, t: 'turned', at: [-4.6,37.8], layers: [[6.8,1.75],[8,1.25],[8.5,0.05]], color: '858f97', n: 6 },
    { near: 1, t: 'turned', at: [0.2,37.8], layers: [[6.8,1.75],[8,1.25],[8.5,0.05]], color: '858f97', n: 6 },
    { near: 1, t: 'turned', at: [5,37.8], layers: [[6.8,1.75],[8,1.25],[8.5,0.05]], color: '858f97', n: 6 },
    { near: 1, t: 'turned', at: [9.8,37.8], layers: [[6.8,1.75],[8,1.25],[8.5,0.05]], color: '858f97', n: 6 },
    { near: 1, t: 'turned', at: [-12.1,16.2], layers: [[6.8,1.75],[8,1.25],[8.5,0.05]], color: '858f97', n: 6 },
    { near: 1, t: 'turned', at: [12.4,16.2], layers: [[6.8,1.75],[8,1.25],[8.5,0.05]], color: '858f97', n: 6 },
    { near: 1, t: 'turned', at: [-12.1,20.6], layers: [[6.8,1.75],[8,1.25],[8.5,0.05]], color: '858f97', n: 6 },
    { near: 1, t: 'turned', at: [12.4,20.6], layers: [[6.8,1.75],[8,1.25],[8.5,0.05]], color: '858f97', n: 6 },
    { near: 1, t: 'turned', at: [-12.1,25], layers: [[6.8,1.75],[8,1.25],[8.5,0.05]], color: '858f97', n: 6 },
    { near: 1, t: 'turned', at: [12.4,25], layers: [[6.8,1.75],[8,1.25],[8.5,0.05]], color: '858f97', n: 6 },
    { near: 1, t: 'turned', at: [-12.1,29.4], layers: [[6.8,1.75],[8,1.25],[8.5,0.05]], color: '858f97', n: 6 },
    { near: 1, t: 'turned', at: [12.4,29.4], layers: [[6.8,1.75],[8,1.25],[8.5,0.05]], color: '858f97', n: 6 },
    { near: 1, t: 'turned', at: [-12.1,33.4], layers: [[6.8,1.75],[8,1.25],[8.5,0.05]], color: '858f97', n: 6 },
    { near: 1, t: 'turned', at: [12.4,33.4], layers: [[6.8,1.75],[8,1.25],[8.5,0.05]], color: '858f97', n: 6 },
    { near: 1, t: 'turned', at: [-9,15.8], layers: [[7.8,2.1],[9.2,1.5],[9.9,0.05]], color: '858f97', n: 6 },
    { near: 1, t: 'turned', at: [-4.4,15.8], layers: [[7.8,2.1],[9.2,1.5],[9.9,0.05]], color: '858f97', n: 6 },
    { near: 1, t: 'turned', at: [0.4,15.8], layers: [[7.8,2.1],[9.2,1.5],[9.9,0.05]], color: '858f97', n: 6 },
    { near: 1, t: 'turned', at: [5.2,15.8], layers: [[7.8,2.1],[9.2,1.5],[9.9,0.05]], color: '858f97', n: 6 },
    { near: 1, t: 'turned', at: [9.8,15.8], layers: [[7.8,2.1],[9.2,1.5],[9.9,0.05]], color: '858f97', n: 6 },
    { near: 1, t: 'turned', at: [0.3,24.5], layers: [[0,3],[0.5,2.9],[0.55,2.35],[3.6,2.3]], color: 'dcd8cc', n: 8 },
    {
      near: 1,
      t: 'turned',
      at: [0.3,24.5],
      layers: [[3.6,3.1],[4,3.1],[4.4,2.3],[5.3,1.7],[5.9,0.7],[6.1,0.05]],
      color: '858f97',
      n: 8
    },
    {
      near: 2,
      t: 'box',
      at: [2.277102199574154,1.3,25.318942545261294],
      size: [0.12,1.8,1.1],
      color: '4a4a44',
      deg: 22.5
    },
    {
      near: 2,
      t: 'box',
      at: [1.1189425452612922,1.3,26.477102199574155],
      size: [0.12,1.8,1.1],
      color: '4a4a44',
      deg: 67.5
    },
    {
      near: 2,
      t: 'box',
      at: [-0.5189425452612921,1.3,26.477102199574155],
      size: [0.12,1.8,1.1],
      color: '4a4a44',
      deg: 112.5
    },
    {
      near: 2,
      t: 'box',
      at: [-1.6771021995741537,1.3,25.318942545261294],
      size: [0.12,1.8,1.1],
      color: '4a4a44',
      deg: 157.5
    },
    {
      near: 2,
      t: 'box',
      at: [-1.677102199574154,1.3,23.681057454738706],
      size: [0.12,1.8,1.1],
      color: '4a4a44',
      deg: 202.49999999999997
    },
    {
      near: 2,
      t: 'box',
      at: [-0.5189425452612935,1.3,22.522897800425845],
      size: [0.12,1.8,1.1],
      color: '4a4a44',
      deg: 247.49999999999997
    },
    {
      near: 2,
      t: 'box',
      at: [1.1189425452612927,1.3,22.522897800425845],
      size: [0.12,1.8,1.1],
      color: '4a4a44',
      deg: 292.50000000000006
    },
    {
      near: 2,
      t: 'box',
      at: [2.2771021995741534,1.3,23.681057454738706],
      size: [0.12,1.8,1.1],
      color: '4a4a44',
      deg: 337.49999999999994
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'aea797',
      faces: [
        [[-2.1999999999999997,-0.5499999999999999,41.14],[2.4,-0.5499999999999999,41.14],[2.4,3.3500000000000005,41.14],[1.71,4.73,41.14],[0.1,5.65,41.14],[-1.5099999999999998,4.73,41.14],[-2.1999999999999997,3.3500000000000005,41.14]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '2a1e16',
      faces: [
        [[-1.5999999999999999,0.05,41.19],[1.8,0.05,41.19],[1.8,3.3499999999999996,41.19],[1.29,4.369999999999999,41.19],[0.1,5.05,41.19],[-1.0899999999999999,4.369999999999999,41.19],[-1.5999999999999999,3.3499999999999996,41.19]]
      ]
    },
    { near: 2, t: 'box', at: [0.1,6.6,39.6], size: [9.1,0.24,3.1], color: 'a86a54' },
    { near: 2, t: 'box', at: [0.1,7.3,39.6], size: [9.1,0.24,3.1], color: 'a86a54' },
    { near: 2, t: 'box', at: [0.1,9.5,39.6], size: [9.1,0.24,3.1], color: 'a86a54' },
    { near: 2, t: 'box', at: [0.1,10.1,39.6], size: [9.1,0.24,3.1], color: 'a86a54' }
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

// Adrian Temple of Tehran: Fire temple with a porch of six grey marble columns, a balustrade with urns and a carved tablet on the flat roof, a pale brick wall with a wooden door and two windows, and a small pool in front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'adrian_temple_of_tehran',
  title: 'Adrian Temple of Tehran',
  anchor: [51.41419122,35.69569],
  heading: 3,
  description: 'Fire temple with a porch of six grey marble columns, a balustrade with urns and a carved tablet on the flat roof, a pale brick wall with a wooden door and two windows, and a small pool in front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'c6ad8c', trim: 'd8d0c0', roof: '9a948a', base: 'bdb4a2', glass: '30383f', door: '8a5530' },
  mat: { wall: 'brick', trim: 'stone_marble', roof: 'gravel', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0,1.3,14.4,4.2,0] },
      h: 0.6,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,-5.3,14,9.6,0] },
      h: 6,
      floors: 1,
      face: { style: 'arched', bay: 3.6, w: 1.1, h: 0.42 },
      faces: { "0": 'blank' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [0,1.4,14.1,3.8,0] },
      y: 5.3,
      h: 1,
      floors: 1,
      slot: 'trim',
      face: 'blank',
      base: false,
      cornice: 'classical',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'trim', color: 'd8d0c0', at: [[-6.4,0.6,2.7,0.72,0.75,0.72,0]], near: 1 },
    {
      t: 'turned',
      at: [-6.4,2.7],
      n: 16,
      slot: 'trim',
      color: 'a9a5a0',
      layers: [[1.35,0.33],[1.55,0.34],[1.6,0.26],[4.6,0.22],[4.65,0.28],[4.75,0.22]],
      near: 1
    },
    {
      t: 'turned',
      at: [-6.4,2.7],
      n: 12,
      slot: 'trim',
      color: 'd8d0c0',
      layers: [[4.7,0.23],[5,0.34],[5.2,0.42]],
      near: 1
    },
    { t: 'boxes', near: 1, slot: 'trim', color: 'd8d0c0', at: [[-6.4,5.18,2.7,0.86,0.14,0.86,0]] },
    { t: 'boxes', slot: 'trim', color: 'd8d0c0', at: [[-4.3,0.6,2.7,0.72,0.75,0.72,0]], near: 1 },
    {
      t: 'turned',
      at: [-4.3,2.7],
      n: 16,
      slot: 'trim',
      color: 'a9a5a0',
      layers: [[1.35,0.33],[1.55,0.34],[1.6,0.26],[4.6,0.22],[4.65,0.28],[4.75,0.22]],
      near: 1
    },
    {
      t: 'turned',
      at: [-4.3,2.7],
      n: 12,
      slot: 'trim',
      color: 'd8d0c0',
      layers: [[4.7,0.23],[5,0.34],[5.2,0.42]],
      near: 1
    },
    { t: 'boxes', near: 1, slot: 'trim', color: 'd8d0c0', at: [[-4.3,5.18,2.7,0.86,0.14,0.86,0]] },
    { t: 'boxes', slot: 'trim', color: 'd8d0c0', at: [[-1.75,0.6,2.7,0.72,0.75,0.72,0]], near: 1 },
    {
      t: 'turned',
      at: [-1.75,2.7],
      n: 16,
      slot: 'trim',
      color: 'a9a5a0',
      layers: [[1.35,0.33],[1.55,0.34],[1.6,0.26],[4.6,0.22],[4.65,0.28],[4.75,0.22]],
      near: 1
    },
    {
      t: 'turned',
      at: [-1.75,2.7],
      n: 12,
      slot: 'trim',
      color: 'd8d0c0',
      layers: [[4.7,0.23],[5,0.34],[5.2,0.42]],
      near: 1
    },
    { t: 'boxes', near: 1, slot: 'trim', color: 'd8d0c0', at: [[-1.75,5.18,2.7,0.86,0.14,0.86,0]] },
    { t: 'boxes', slot: 'trim', color: 'd8d0c0', at: [[1.75,0.6,2.7,0.72,0.75,0.72,0]], near: 1 },
    {
      t: 'turned',
      at: [1.75,2.7],
      n: 16,
      slot: 'trim',
      color: 'a9a5a0',
      layers: [[1.35,0.33],[1.55,0.34],[1.6,0.26],[4.6,0.22],[4.65,0.28],[4.75,0.22]],
      near: 1
    },
    {
      t: 'turned',
      at: [1.75,2.7],
      n: 12,
      slot: 'trim',
      color: 'd8d0c0',
      layers: [[4.7,0.23],[5,0.34],[5.2,0.42]],
      near: 1
    },
    { t: 'boxes', near: 1, slot: 'trim', color: 'd8d0c0', at: [[1.75,5.18,2.7,0.86,0.14,0.86,0]] },
    { t: 'boxes', slot: 'trim', color: 'd8d0c0', at: [[4.3,0.6,2.7,0.72,0.75,0.72,0]], near: 1 },
    {
      t: 'turned',
      at: [4.3,2.7],
      n: 16,
      slot: 'trim',
      color: 'a9a5a0',
      layers: [[1.35,0.33],[1.55,0.34],[1.6,0.26],[4.6,0.22],[4.65,0.28],[4.75,0.22]],
      near: 1
    },
    {
      t: 'turned',
      at: [4.3,2.7],
      n: 12,
      slot: 'trim',
      color: 'd8d0c0',
      layers: [[4.7,0.23],[5,0.34],[5.2,0.42]],
      near: 1
    },
    { t: 'boxes', near: 1, slot: 'trim', color: 'd8d0c0', at: [[4.3,5.18,2.7,0.86,0.14,0.86,0]] },
    { t: 'boxes', slot: 'trim', color: 'd8d0c0', at: [[6.4,0.6,2.7,0.72,0.75,0.72,0]], near: 1 },
    {
      t: 'turned',
      at: [6.4,2.7],
      n: 16,
      slot: 'trim',
      color: 'a9a5a0',
      layers: [[1.35,0.33],[1.55,0.34],[1.6,0.26],[4.6,0.22],[4.65,0.28],[4.75,0.22]],
      near: 1
    },
    {
      t: 'turned',
      at: [6.4,2.7],
      n: 12,
      slot: 'trim',
      color: 'd8d0c0',
      layers: [[4.7,0.23],[5,0.34],[5.2,0.42]],
      near: 1
    },
    { t: 'boxes', near: 1, slot: 'trim', color: 'd8d0c0', at: [[6.4,5.18,2.7,0.86,0.14,0.86,0]] },
    { t: 'column', at: [-6.4,0.3], h: 4.7, r: 0.24, order: 'corinthian' },
    { t: 'column', at: [6.4,0.3], h: 4.7, r: 0.24, order: 'corinthian' },
    { t: 'boxes', slot: 'trim', color: 'd8d0c0', at: [[-6.8,6.3,3.05,0.55,1,0.55,0]], near: 1 },
    {
      t: 'turned',
      at: [-6.8,3.05],
      n: 10,
      slot: 'trim',
      color: 'd8d0c0',
      near: 1,
      layers: [[7.3,0.12],[7.45,0.3],[7.7,0.26],[7.85,0.08],[8.05,0.14],[8.2,0.02]]
    },
    { t: 'boxes', slot: 'trim', color: 'd8d0c0', at: [[-3.2,6.3,3.05,0.55,1,0.55,0]], near: 1 },
    {
      t: 'turned',
      at: [-3.2,3.05],
      n: 10,
      slot: 'trim',
      color: 'd8d0c0',
      near: 1,
      layers: [[7.3,0.12],[7.45,0.3],[7.7,0.26],[7.85,0.08],[8.05,0.14],[8.2,0.02]]
    },
    { t: 'boxes', slot: 'trim', color: 'd8d0c0', at: [[3.2,6.3,3.05,0.55,1,0.55,0]], near: 1 },
    {
      t: 'turned',
      at: [3.2,3.05],
      n: 10,
      slot: 'trim',
      color: 'd8d0c0',
      near: 1,
      layers: [[7.3,0.12],[7.45,0.3],[7.7,0.26],[7.85,0.08],[8.05,0.14],[8.2,0.02]]
    },
    { t: 'boxes', slot: 'trim', color: 'd8d0c0', at: [[6.8,6.3,3.05,0.55,1,0.55,0]], near: 1 },
    {
      t: 'turned',
      at: [6.8,3.05],
      n: 10,
      slot: 'trim',
      color: 'd8d0c0',
      near: 1,
      layers: [[7.3,0.12],[7.45,0.3],[7.7,0.26],[7.85,0.08],[8.05,0.14],[8.2,0.02]]
    },
    { t: 'balustrade', mass: 2, edges: [0,1,3], h: 0.85, near: 1 },
    { t: 'boxes', slot: 'trim', color: 'd8d0c0', at: [[0,6.3,3.05,3,0.9,0.4,0]], near: 1 },
    { t: 'boxes', near: 2, slot: 'trim', color: 'a9a5a0', at: [[0,6.45,3.28,2.2,0.55,0.06,0]] },
    {
      t: 'door',
      at: [0,-0.42],
      deg: 0,
      y: 0.6,
      w: 1.8,
      h: 3.3,
      head: 'segment',
      surround: 'arch',
      color: '8a5530',
      near: 1
    },
    { t: 'boxes', slot: 'trim', color: '6b5a42', at: [[0,4.3,-0.45,1.5,0.7,0.14,0]], near: 1 },
    {
      t: 'window',
      at: [-3.9,-0.34],
      deg: 0,
      y: 1.7,
      w: 1.15,
      h: 1.9,
      head: 'flat',
      lights: [2,3],
      trim: 'd8d0c0',
      near: 1
    },
    {
      t: 'window',
      at: [3.9,-0.34],
      deg: 0,
      y: 1.7,
      w: 1.15,
      h: 1.9,
      head: 'flat',
      lights: [2,3],
      trim: 'd8d0c0',
      near: 1
    },
    { t: 'steps', at: [0,3.7], deg: 0, w: 4.6, n: 3, h: 0.6, out: 0.4, near: 1 },
    {
      t: 'wall',
      path: [[3,8.4],[2.8531695488854605,9.327050983124842],[2.4270509831248424,10.16335575687742],[1.7633557568774194,10.827050983124842],[0.9270509831248424,11.253169548885461],[1.8369701987210297e-16,11.4],[-0.927050983124842,11.253169548885461],[-1.7633557568774192,10.827050983124842],[-2.427050983124842,10.16335575687742],[-2.8531695488854605,9.327050983124844],[-3,8.4],[-2.853169548885461,7.472949016875159],[-2.4270509831248424,6.636644243122581],[-1.7633557568774196,5.972949016875159],[-0.9270509831248427,5.546830451114539],[-5.51091059616309e-16,5.4],[0.9270509831248417,5.546830451114539],[1.7633557568774187,5.972949016875157],[2.427050983124842,6.63664424312258],[2.8531695488854605,7.472949016875157]],
      thick: 0.35,
      h: 0.4,
      closed: true,
      color: 'c9c2b4',
      near: 1
    },
    { t: 'turned', at: [0,8.4], n: 20, slot: 'trim', color: '4d93b0', layers: [[0.04,2.9],[0.18,2.9]], near: 1 }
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

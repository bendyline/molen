// Mount Zion Baptist Church: Red brick church with a plain steep front gable, a white door under two name boards, tall narrow windows and an open white octagonal belfry.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mount_zion_baptist_church_wood_county_west_virginia',
  title: 'Mount Zion Baptist Church',
  anchor: [-81.5062408,39.1741821],
  heading: 138,
  description: 'Red brick church with a plain steep front gable, a white door under two name boards, tall narrow windows and an open white octagonal belfry.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8c4a3c', trim: 'eeece6', roof: '5c554e', base: '8a8078', glass: '39434c', door: 'eeece6' },
  mat: { wall: 'brick', roof: 'shingle_asphalt', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [0.6000000000000005,-12.55,12.299999999999999,23.4,90] },
      h: 5.6,
      floors: 1,
      face: { style: 'modern', bay: 4.6, w: 1, h: 0.72, sillAt: 0.18, lights: [2,5], frame: 'eeece6' },
      faces: { "0": 'blank' },
      base: { h: 0.4, out: 0.07 },
      cornice: 'eaves',
      corniceColor: 'eeece6',
      roof: { type: 'gable', pitch: 35, dir: 0, over: 0.4, verge: 'board' }
    },
    {
      of: { rect: [5.9,6.949999999999999,29.9,13,90] },
      h: 4,
      floors: 1,
      face: { style: 'modern', bay: 4.2, w: 1.2, h: 0.55 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 28, dir: 90, over: 0.35 },
      y: 0.02
    },
    {
      of: { rect: [-3.3000000000000003,16.299999999999997,11.2,5.8,90] },
      h: 3.2,
      floors: 1,
      face: { style: 'modern', bay: 3.6, w: 1.2, h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 22, dir: 0, over: 0.3 },
      y: 0.02
    },
    {
      of: { rect: [0,-20.5,10,4,0] },
      h: 3.2,
      floors: 1,
      face: { style: 'modern', bay: 3.4, w: 1, h: 0.5 },
      roof: { type: 'hip', pitch: 22 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'door', at: [-11.14,-12.55], deg: 90, y: 0.3, w: 1.8, h: 3.1, color: 'eeece6' },
    { t: 'window', head: 'flat', at: [-11.17,-12.55], deg: 90, y: 2.75, w: 1.5, h: 0.55, lights: [4,1] },
    {
      t: 'sign',
      at: [-11.18,-12.55],
      deg: 90,
      y: 5.55,
      h: 0.48,
      text: 'MT. ZION\nBAPTIST CHURCH',
      color: '2a2a30',
      board: 'eeece6',
      w: 3.2
    },
    { t: 'sign', at: [-11.18,-12.55], deg: 90, y: 4, h: 0.45, text: '1815 - 2015', color: '2a2a30', board: 'eeece6' },
    { t: 'steps', at: [-11.6,-12.55], deg: 90, n: 2, w: 2.6, h: 0.3, out: 0.7 },
    { t: 'box', at: [-9.6,8.6,-12.55], size: [3.1,2.35,3.1], color: 'eeece6', slot: 'trim' },
    { t: 'box', at: [-9.6,10.95,-12.55], size: [3.45,0.2,3.45], color: 'eeece6', slot: 'trim' },
    {
      t: 'box',
      at: [-8.306568654484199,11.15,-12.014243194688875],
      size: [0.28,2.2,0.28],
      color: 'eeece6',
      slot: 'trim'
    },
    { t: 'box', at: [-9.064243194688874,11.15,-11.2565686544842], size: [0.28,2.2,0.28], color: 'eeece6', slot: 'trim' },
    { t: 'box', at: [-10.135756805311125,11.15,-11.2565686544842], size: [0.28,2.2,0.28], color: 'eeece6', slot: 'trim' },
    { t: 'box', at: [-10.8934313455158,11.15,-12.014243194688875], size: [0.28,2.2,0.28], color: 'eeece6', slot: 'trim' },
    { t: 'box', at: [-10.8934313455158,11.15,-13.085756805311126], size: [0.28,2.2,0.28], color: 'eeece6', slot: 'trim' },
    {
      t: 'box',
      at: [-10.135756805311127,11.15,-13.843431345515802],
      size: [0.28,2.2,0.28],
      color: 'eeece6',
      slot: 'trim'
    },
    {
      t: 'box',
      at: [-9.064243194688874,11.15,-13.843431345515802],
      size: [0.28,2.2,0.28],
      color: 'eeece6',
      slot: 'trim'
    },
    {
      t: 'box',
      at: [-8.306568654484199,11.15,-13.085756805311128],
      size: [0.28,2.2,0.28],
      color: 'eeece6',
      slot: 'trim'
    },
    {
      t: 'sheet',
      faces: [
        [[-8.214180701233069,12.65,-11.975974851452365],[-9.025974851452364,12.65,-11.164180701233072],[-8.620077776342717,13.2,-11.570077776342718]],
        [[-9.025974851452364,12.65,-11.164180701233072],[-10.174025148547635,12.65,-11.164180701233072],[-9.6,13.2,-11.164180701233072]],
        [[-10.174025148547635,12.65,-11.164180701233072],[-10.98581929876693,12.65,-11.975974851452365],[-10.579922223657283,13.2,-11.570077776342718]],
        [[-10.98581929876693,12.65,-11.975974851452365],[-10.98581929876693,12.65,-13.124025148547636],[-10.98581929876693,13.2,-12.55]],
        [[-10.98581929876693,12.65,-13.124025148547636],[-10.174025148547635,12.65,-13.93581929876693],[-10.579922223657283,13.2,-13.529922223657284]],
        [[-10.174025148547635,12.65,-13.93581929876693],[-9.025974851452364,12.65,-13.93581929876693],[-9.6,13.2,-13.93581929876693]],
        [[-9.025974851452364,12.65,-13.93581929876693],[-8.21418070123307,12.65,-13.124025148547636],[-8.620077776342718,13.2,-13.529922223657284]],
        [[-8.21418070123307,12.65,-13.124025148547636],[-8.214180701233069,12.65,-11.975974851452365],[-8.214180701233069,13.2,-12.55]]
      ],
      color: 'eeece6',
      slot: 'trim'
    },
    {
      t: 'turned',
      at: [-9.6,-12.55],
      layers: [[13.25,1.7],[13.4,2.3],[13.75,1.85],[14.35,1.25],[14.5,1.15],[15.9,0.14],[16,0.1]],
      color: '5c554e',
      slot: 'roof',
      n: 8
    },
    { t: 'rods', lines: [[[-9.6,15.9,-12.55],[-9.6,17.4,-12.55],0.07]], color: 'eeece6' },
    { t: 'finial', at: [-9.6,-12.55], y: 16.4, h: 0.6, kind: 'ball', color: 'eeece6' }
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

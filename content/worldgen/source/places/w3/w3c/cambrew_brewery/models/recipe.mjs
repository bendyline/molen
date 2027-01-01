// Cambrew Brewery: Cambrew Brewery in Sihanoukville: a long white factory block banded in red with tall narrow windows and red-framed glazed ends, beside a lower white annex.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cambrew_brewery',
  title: 'Cambrew Brewery',
  anchor: [103.53482904,10.6334839],
  heading: -90,
  description: 'Cambrew Brewery in Sihanoukville: a long white factory block banded in red with tall narrow windows and red-framed glazed ends, beside a lower white annex.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-7.12,-35.22],[-14.17,-35.51],[-14.46,-13.21],[-50.85,-13.21],[-51.14,22.01],[-63.17,22.01],[-63.17,44.9],[-73.44,44.9],[-73.74,89.21],[28.09,89.8],[28.39,46.66],[72.99,46.95],[73.58,-53.41],[-7.12,-54]]
    }
  ],
  parts: []
};

const design = {
  front: 8,
  ground: false,
  tone: { wall: 'e4e2dc', trim: 'e4e2dc', roof: 'b9b8b2', base: 'b0302e', glass: '2f3d4a', door: '55504a' },
  mat: { wall: 'metal_painted', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 8,
      floors: 2,
      face: { style: 'ribbon', bay: 6, w: 2.4, h: 0.3 },
      base: { h: 1.2, color: 'b0302e' },
      roof: { type: 'flat', parapet: 0.5, coping: 'b0302e' }
    },
    {
      of: { rect: [-23,79.4,100,22,0] },
      y: 0.02,
      h: 19,
      floors: [5,9.5,4.5],
      face: {
        style: 'modern',
        bay: 2.6,
        w: 0.85,
        h: 0.78,
        surround: 'none',
        frame: '59606a',
        sill: false,
        rows: {
          "0": { style: 'modern', bay: 3.6, w: 2.4, h: 0.55 },
          "1": { style: 'modern', bay: 2.6, w: 0.85, h: 0.78, surround: 'none', frame: '59606a', sill: false },
          "2": { style: 'modern', bay: 2.6, w: 0.9, h: 0.55 }
        }
      },
      base: false,
      roof: { type: 'flat', parapet: 0.9, coping: 'b0302e' }
    },
    {
      of: { rect: [55,74,34,17,0] },
      y: 0.02,
      h: 13.5,
      floors: 4,
      face: { style: 'modern', bay: 4.2, w: 2.6, h: 0.42, surround: 'none' },
      roof: { type: 'flat', parapet: 0.5, coping: 'b0302e' }
    }
  ],
  parts: [
    { t: 'box', at: [-23,4.7,90.6], size: [100.6,0.8,0.5], deg: 0, color: 'b0302e' },
    { t: 'box', at: [-23,18.6,90.6], size: [100.8,1.2,0.6], deg: 0, color: 'b0302e' },
    { t: 'box', at: [-13,19.6,81.4], size: [66,1.1,14], deg: 0, color: 'b0302e' },
    { t: 'box', at: [-59,11.4,90.55], size: [27,4.4,0.24], deg: 0, color: '2f3d4a', slot: 'glass' },
    { t: 'box', at: [-59,11,90.6], size: [28,0.45,0.6], deg: 0, color: 'b0302e' },
    { t: 'box', at: [-59,15.8,90.6], size: [28,0.45,0.6], deg: 0, color: 'b0302e' },
    { t: 'box', at: [-73,11.2,90.6], size: [0.7,4.8,0.55], deg: 0, color: 'b0302e' },
    { t: 'box', at: [-59,11.2,90.6], size: [0.7,4.8,0.55], deg: 0, color: 'b0302e' },
    { t: 'box', at: [-45.2,11.2,90.6], size: [0.7,4.8,0.55], deg: 0, color: 'b0302e' },
    { t: 'box', at: [20.5,7.2,90.55], size: [9,8.6,0.24], deg: 0, color: '2f3d4a', slot: 'glass' },
    { t: 'box', at: [20.5,6.6,90.6], size: [10.4,0.7,0.7], deg: 0, color: 'b0302e' },
    { t: 'box', at: [20.5,15.8,90.6], size: [10.4,0.7,0.7], deg: 0, color: 'b0302e' },
    { t: 'box', at: [15.6,6.8,90.6], size: [0.7,9.4,0.65], deg: 0, color: 'b0302e' },
    { t: 'box', at: [25.4,6.8,90.6], size: [0.7,9.4,0.65], deg: 0, color: 'b0302e' },
    { t: 'box', at: [55,3.6,82.6], size: [34.5,0.5,0.4], deg: 0, color: 'b0302e' },
    { t: 'box', at: [47,12.9,82.7], size: [12,0.8,0.5], deg: 0, color: 'b0302e' },
    { t: 'box', at: [67,12.9,82.7], size: [9,0.8,0.5], deg: 0, color: 'b0302e' },
    { t: 'turned', at: [-68,40], layers: [[0,0.55],[27,0.45]], color: 'b9bbbd', slot: 'metal' },
    { t: 'turned', at: [-65.4,40], layers: [[0,0.55],[27,0.45]], color: 'b9bbbd', slot: 'metal' },
    { t: 'turned', at: [-62.8,40], layers: [[0,0.55],[27,0.45]], color: 'b9bbbd', slot: 'metal' },
    { t: 'box', at: [-42,0,95], size: [8,12,6], deg: 0, color: '3d434a' },
    { t: 'box', at: [14,0,98], size: [14,4.2,5], deg: 0, color: 'e4e2dc' },
    { t: 'box', at: [14,4.2,98], size: [14.4,0.5,5.4], deg: 0, color: 'b0302e' },
    { t: 'box', at: [52,0,96], size: [30,3.4,3], deg: 0, color: 'b0302e' }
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

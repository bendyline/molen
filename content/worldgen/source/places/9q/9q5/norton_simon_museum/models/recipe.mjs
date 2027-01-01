// Norton Simon Museum: The Norton Simon Museum in Pasadena: long curving walls of dark brown-red tile with no windows, gray rounded roof drums above the galleries, the name in white letters and a glazed entrance under a broad flat canopy facing the sculpture garden.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'norton_simon_museum',
  title: 'Norton Simon Museum',
  anchor: [-118.15939537,34.14637322],
  heading: 0,
  description: 'The Norton Simon Museum in Pasadena: long curving walls of dark brown-red tile with no windows, gray rounded roof drums above the galleries, the name in white letters and a glazed entrance under a broad flat canopy facing the sculpture garden.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-63.87,-2.32],[-60.66,-2.08],[-57.94,5.58],[-47.32,6.82],[-44.35,-1.58],[-11.48,1.14],[-0.12,-1.58],[2.85,9.04],[-2.84,9.54],[-2.84,23.38],[2.6,22.63],[0.87,34.25],[-11.98,34.74],[-17.66,27.08],[-34.22,26.59],[-36.2,31.78],[-44.6,34],[-45.09,40.92],[-35.21,47.84],[-18.16,48.58],[-16.18,41.41],[33.74,40.18],[35.96,46.85],[46.09,47.1],[49.3,39.19],[59.93,42.9],[60.42,31.78],[44.86,24.86],[43.13,31.28],[25.33,33.75],[22.37,22.63],[28.55,22.63],[24.35,-0.84],[36.45,-1.58],[41.89,4.1],[53.75,4.84],[55.23,0.39],[62.89,-1.34],[63.14,-8.5],[54.49,-14.18],[42.38,-14.68],[40.9,-9.49],[22.37,-31.98],[25.58,-43.1],[16.69,-48.78],[-0.61,-43.59],[2.11,-35.44],[-0.86,-19.62],[-30.76,-13.2],[-31.75,-10.23],[-56.21,-16.41]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 0,
  tone: { wall: '6f473f', trim: 'aeb2b2', roof: '77756f', base: '5c3f39', glass: '46606a', door: '3a3f42' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 6.8,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'band',
      corniceColor: '8f9494',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { circle: [11,17,9,16,9] },
      y: 6.8,
      h: 3.6,
      face: 'blank',
      color: 'aeb2b2',
      base: false,
      cornice: 'band',
      corniceColor: '9aa0a0',
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: { circle: [-3,-28,10,16,9] },
      y: 6.8,
      h: 2.6,
      face: 'blank',
      color: 'aeb2b2',
      base: false,
      cornice: 'band',
      corniceColor: '9aa0a0',
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: { circle: [-45,-1,6.5,16,9] },
      y: 6.8,
      h: 2.6,
      face: 'blank',
      color: 'aeb2b2',
      base: false,
      cornice: 'band',
      corniceColor: '9aa0a0',
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: { circle: [-30,38,7.5,16,9] },
      y: 6.8,
      h: 2.6,
      face: 'blank',
      color: 'aeb2b2',
      base: false,
      cornice: 'band',
      corniceColor: '9aa0a0',
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: { circle: [40,34,6,16,9] },
      y: 6.8,
      h: 2.6,
      face: 'blank',
      color: 'aeb2b2',
      base: false,
      cornice: 'band',
      corniceColor: '9aa0a0',
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: { circle: [48,-4,5.5,16,9] },
      y: 6.8,
      h: 2.6,
      face: 'blank',
      color: 'aeb2b2',
      base: false,
      cornice: 'band',
      corniceColor: '9aa0a0',
      roof: { type: 'flat', parapet: 0.25 }
    }
  ],
  parts: [
    { t: 'box', at: [28.75,2.1,16], deg: -4, size: [0.3,4.2,11], slot: 'glass' },
    { t: 'box', at: [31.4,4.85,16], size: [8,0.55,19], color: '9ca0a0' },
    { t: 'box', at: [31.4,4.5,16], size: [7.6,0.16,18.6], color: 'e4e0d4' },
    { t: 'box', at: [-10.4,4.6,40.25], size: [0.55,0.9,0.1], color: 'f2f0ea' },
    { t: 'box', at: [-9.6,4.6,40.25], size: [0.55,0.9,0.1], color: 'f2f0ea' },
    { t: 'box', at: [-8.8,4.6,40.25], size: [0.55,0.9,0.1], color: 'f2f0ea' },
    { t: 'box', at: [-8,4.6,40.25], size: [0.55,0.9,0.1], color: 'f2f0ea' },
    { t: 'box', at: [-7.2,4.6,40.25], size: [0.55,0.9,0.1], color: 'f2f0ea' },
    { t: 'box', at: [-6.4,4.6,40.25], size: [0.55,0.9,0.1], color: 'f2f0ea' },
    { t: 'box', at: [-4.8,4.6,40.25], size: [0.55,0.9,0.1], color: 'f2f0ea' },
    { t: 'box', at: [-4,4.6,40.25], size: [0.55,0.9,0.1], color: 'f2f0ea' },
    { t: 'box', at: [-3.2,4.6,40.25], size: [0.55,0.9,0.1], color: 'f2f0ea' },
    { t: 'box', at: [-2.4000000000000004,4.6,40.25], size: [0.55,0.9,0.1], color: 'f2f0ea' },
    { t: 'box', at: [-1.5999999999999996,4.6,40.25], size: [0.55,0.9,0.1], color: 'f2f0ea' },
    { t: 'box', at: [0,4.6,40.25], size: [0.55,0.9,0.1], color: 'f2f0ea' },
    { t: 'box', at: [0.8000000000000007,4.6,40.25], size: [0.55,0.9,0.1], color: 'f2f0ea' },
    { t: 'box', at: [1.5999999999999996,4.6,40.25], size: [0.55,0.9,0.1], color: 'f2f0ea' },
    { t: 'box', at: [2.4000000000000004,4.6,40.25], size: [0.55,0.9,0.1], color: 'f2f0ea' },
    { t: 'box', at: [3.200000000000001,4.6,40.25], size: [0.55,0.9,0.1], color: 'f2f0ea' },
    { t: 'box', at: [24,3.6,40.3], size: [2.2,5.4,0.12], color: 'b03a34' },
    { t: 'box', at: [24,4.4,40.4], size: [1.4,2.8,0.06], color: 'e8e4da' }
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

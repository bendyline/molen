// Toyota Commemorative Museum of Industry and Technology: The Toyota Commemorative Museum of Industry and Technology in Nagoya: the long red brick spinning mill with a row of gabled roofs and skylights, further brick halls, and the dark steel entrance canopy on slim columns.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'toyota_commemorative_museum_of_industry_and_technology',
  title: 'Toyota Commemorative Museum of Industry and Technology',
  anchor: [136.87593895,35.18319504],
  heading: -1.878,
  description: 'The Toyota Commemorative Museum of Industry and Technology in Nagoya: the long red brick spinning mill with a row of gabled roofs and skylights, further brick halls, and the dark steel entrance canopy on slim columns.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-43.39,59.52],[-43.23,59.53],[-43.14,66.86],[-39,67],[-38.53,75.07],[-32.9,74.52],[23.01,74.64],[23.27,66.59],[13.04,66.25],[12.19,39.86],[12.32,28.39],[13,22.55],[-43.64,22.4]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'a5573c', trim: 'd8cbb0', roof: '7c8890', base: '8a5040', glass: '384650', door: '2a2c30' },
  mat: { wall: 'brick', roof: 'metal_standing_seam', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-53.4,0,15.3,45,0] },
      h: 8.4,
      floors: 1,
      face: { style: 'mill', bay: 5, w: 1.6, h: 0.55, sillAt: 0.22, head: 'segment', frame: '3a3a3a', trim: 'd8cbb0' },
      base: { h: 0.8 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 21, dir: 90, over: 0.2, gableColor: 'a5573c', verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [-38.15,0,15.3,45,0] },
      h: 8.4,
      floors: 1,
      face: { style: 'mill', bay: 5, w: 1.6, h: 0.55, sillAt: 0.22, head: 'segment', frame: '3a3a3a', trim: 'd8cbb0' },
      base: { h: 0.8 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 21, dir: 90, over: 0.2, gableColor: 'a5573c', verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [-22.9,0,15.3,45,0] },
      h: 8.4,
      floors: 1,
      face: { style: 'mill', bay: 5, w: 1.6, h: 0.55, sillAt: 0.22, head: 'segment', frame: '3a3a3a', trim: 'd8cbb0' },
      base: { h: 0.8 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 21, dir: 90, over: 0.2, gableColor: 'a5573c', verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [-7.649999999999999,0,15.3,45,0] },
      h: 8.4,
      floors: 1,
      face: { style: 'mill', bay: 5, w: 1.6, h: 0.55, sillAt: 0.22, head: 'segment', frame: '3a3a3a', trim: 'd8cbb0' },
      base: { h: 0.8 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 21, dir: 90, over: 0.2, gableColor: 'a5573c', verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [7.600000000000001,0,15.3,45,0] },
      h: 8.4,
      floors: 1,
      face: { style: 'mill', bay: 5, w: 1.6, h: 0.55, sillAt: 0.22, head: 'segment', frame: '3a3a3a', trim: 'd8cbb0' },
      base: { h: 0.8 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 21, dir: 90, over: 0.2, gableColor: 'a5573c', verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [22.85,0,15.3,45,0] },
      h: 8.4,
      floors: 1,
      face: { style: 'mill', bay: 5, w: 1.6, h: 0.55, sillAt: 0.22, head: 'segment', frame: '3a3a3a', trim: 'd8cbb0' },
      base: { h: 0.8 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 21, dir: 90, over: 0.2, gableColor: 'a5573c', verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [38.1,0,15.3,45,0] },
      h: 8.4,
      floors: 1,
      face: { style: 'mill', bay: 5, w: 1.6, h: 0.55, sillAt: 0.22, head: 'segment', frame: '3a3a3a', trim: 'd8cbb0' },
      base: { h: 0.8 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 21, dir: 90, over: 0.2, gableColor: 'a5573c', verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [53.35,0,15.3,45,0] },
      h: 8.4,
      floors: 1,
      face: { style: 'mill', bay: 5, w: 1.6, h: 0.55, sillAt: 0.22, head: 'segment', frame: '3a3a3a', trim: 'd8cbb0' },
      base: { h: 0.8 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 21, dir: 90, over: 0.2, gableColor: 'a5573c', verge: 'coped' },
      y: 0.02
    },
    {
      of: 'plan',
      h: 8,
      floors: 1,
      face: { style: 'mill', bay: 5, w: 1.6, h: 0.55, sillAt: 0.22, head: 'segment', frame: '3a3a3a', trim: 'd8cbb0' },
      base: { h: 0.8 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [34,33,20,18,0] },
      h: 13,
      floors: 3,
      face: { style: 'georgian', bay: 3.4, w: 1.2, h: 0.5, surround: 'lintel' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.7 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'box', at: [-53.4,11.55,0], size: [2.6,0.9,34], color: 'a8c0c8', deg: 0 },
    { t: 'box', at: [-38.15,11.55,0], size: [2.6,0.9,34], color: 'a8c0c8', deg: 0 },
    { t: 'box', at: [-22.9,11.55,0], size: [2.6,0.9,34], color: 'a8c0c8', deg: 0 },
    { t: 'box', at: [-7.649999999999999,11.55,0], size: [2.6,0.9,34], color: 'a8c0c8', deg: 0 },
    { t: 'box', at: [7.600000000000001,11.55,0], size: [2.6,0.9,34], color: 'a8c0c8', deg: 0 },
    { t: 'box', at: [22.85,11.55,0], size: [2.6,0.9,34], color: 'a8c0c8', deg: 0 },
    { t: 'box', at: [38.1,11.55,0], size: [2.6,0.9,34], color: 'a8c0c8', deg: 0 },
    { t: 'box', at: [53.35,11.55,0], size: [2.6,0.9,34], color: 'a8c0c8', deg: 0 },
    { t: 'box', at: [31,5.6,55], size: [34,0.45,9], color: '34383c', deg: 0 },
    { t: 'box', near: 2, at: [15,5.95,55], size: [0.5,0.2,10.4], color: '2a2e32', deg: 0 },
    { t: 'box', near: 2, at: [17,5.95,55], size: [0.5,0.2,10.4], color: '2a2e32', deg: 0 },
    { t: 'box', near: 2, at: [19,5.95,55], size: [0.5,0.2,10.4], color: '2a2e32', deg: 0 },
    { t: 'box', near: 2, at: [21,5.95,55], size: [0.5,0.2,10.4], color: '2a2e32', deg: 0 },
    { t: 'box', near: 2, at: [23,5.95,55], size: [0.5,0.2,10.4], color: '2a2e32', deg: 0 },
    { t: 'box', near: 2, at: [25,5.95,55], size: [0.5,0.2,10.4], color: '2a2e32', deg: 0 },
    { t: 'box', near: 2, at: [27,5.95,55], size: [0.5,0.2,10.4], color: '2a2e32', deg: 0 },
    { t: 'box', near: 2, at: [29,5.95,55], size: [0.5,0.2,10.4], color: '2a2e32', deg: 0 },
    { t: 'box', near: 2, at: [31,5.95,55], size: [0.5,0.2,10.4], color: '2a2e32', deg: 0 },
    { t: 'box', near: 2, at: [33,5.95,55], size: [0.5,0.2,10.4], color: '2a2e32', deg: 0 },
    { t: 'box', near: 2, at: [35,5.95,55], size: [0.5,0.2,10.4], color: '2a2e32', deg: 0 },
    { t: 'box', near: 2, at: [37,5.95,55], size: [0.5,0.2,10.4], color: '2a2e32', deg: 0 },
    { t: 'box', near: 2, at: [39,5.95,55], size: [0.5,0.2,10.4], color: '2a2e32', deg: 0 },
    { t: 'box', near: 2, at: [41,5.95,55], size: [0.5,0.2,10.4], color: '2a2e32', deg: 0 },
    { t: 'box', near: 2, at: [43,5.95,55], size: [0.5,0.2,10.4], color: '2a2e32', deg: 0 },
    { t: 'box', near: 2, at: [45,5.95,55], size: [0.5,0.2,10.4], color: '2a2e32', deg: 0 },
    { t: 'box', near: 2, at: [47,5.95,55], size: [0.5,0.2,10.4], color: '2a2e32', deg: 0 },
    { t: 'column', at: [16,51.5], h: 5.4, r: 0.18, color: 'c8ccd0' },
    { t: 'column', at: [16,58.5], h: 5.4, r: 0.18, color: 'c8ccd0' },
    { t: 'column', at: [22,51.5], h: 5.4, r: 0.18, color: 'c8ccd0' },
    { t: 'column', at: [22,58.5], h: 5.4, r: 0.18, color: 'c8ccd0' },
    { t: 'column', at: [28,51.5], h: 5.4, r: 0.18, color: 'c8ccd0' },
    { t: 'column', at: [28,58.5], h: 5.4, r: 0.18, color: 'c8ccd0' },
    { t: 'column', at: [34,51.5], h: 5.4, r: 0.18, color: 'c8ccd0' },
    { t: 'column', at: [34,58.5], h: 5.4, r: 0.18, color: 'c8ccd0' },
    { t: 'column', at: [40,51.5], h: 5.4, r: 0.18, color: 'c8ccd0' },
    { t: 'column', at: [40,58.5], h: 5.4, r: 0.18, color: 'c8ccd0' },
    { t: 'column', at: [46,51.5], h: 5.4, r: 0.18, color: 'c8ccd0' },
    { t: 'column', at: [46,58.5], h: 5.4, r: 0.18, color: 'c8ccd0' }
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

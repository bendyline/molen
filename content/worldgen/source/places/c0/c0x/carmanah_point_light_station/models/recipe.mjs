// Carmanah Point Light Station: Carmanah Point Light Station on Vancouver Island: a short white octagonal tower with a red-gabled porch, a white gallery and a red lantern with domed cap, among white station houses with red and grey roofs on the grassy point.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'carmanah_point_light_station',
  title: 'Carmanah Point Light Station',
  anchor: [-124.751,48.6117],
  heading: 0,
  description: 'Carmanah Point Light Station on Vancouver Island: a short white octagonal tower with a red-gabled porch, a white gallery and a red lantern with domed cap, among white station houses with red and grey roofs on the grassy point.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -44.7,
    z: -65.5,
    step: 6,
    nx: 11,
    h: [14.3,14.7,14.9,14.6,14.3,14,13.6,12.8,11.9,10.9,9.8,14,14.4,14.6,14.4,14.1,13.7,13.2,12.4,11.5,10.3,9.1,13.6,14.1,14.2,13.9,13.6,13.1,12.6,11.7,10.7,9.6,8.4,13.1,13.6,13.7,13.3,12.9,12.3,11.7,10.8,9.8,8.7,7.6,12.3,12.8,12.9,12.3,11.7,11,10.3,9.4,8.5,7.5,6.4,11.5,12.1,12.1,11.4,10.6,9.8,8.9,8.1,7.2,6.2,5.2,10.5,11.2,11.4,10.4,9.4,8.4,7.4,6.5,5.6,4.6,3.7,9.5,10.4,10.6,9.4,8.2,7,5.9,5,4,3.1,2.3,8.4,9.5,9.7,8.5,7.2,5.9,4.7,3.6,2.6,1.7,0.8,7.3,8.6,8.9,7.6,6.3,4.8,3.4,2.3,1.3,0.3,-0.6,6.3,7.8,8.3,7,5.7,4.1,2.6,1.4,0.2,-0.8,-1.9,5.3,7,7.6,6.4,5.1,3.4,1.8,0.5,-0.8,-1.9,-3.1,4.8,6.5,7.2,6,4.7,3.1,1.4,0,-1.4,-2.7,-4,4.3,6,6.8,5.7,4.4,2.8,1.1,-0.4,-1.9,-3.4,-4.8,3.6,5.4,6.2,5.2,4,2.2,0.5,-1.1,-2.7,-4.3,-6,2.9,4.8,5.7,4.7,3.4,1.7,-0.1,-1.8,-3.5,-5.4,-7.2]
  }
};

const design = {
  tone: { wall: 'f1f0ea', trim: 'edebe4', roof: '6f7376', base: '4a4a46', glass: '34424b', door: '8a2a26' },
  mat: { wall: 'wood_painted_lap', trim: 'wood_painted_lap', roof: 'shingle_asphalt', base: 'concrete_plain' },
  masses: [
    {
      of: { rect: [-5.95,0.4,7.3,5.2,0] },
      h: 3.6,
      color: 'efeee8',
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 36, dir: 0, over: 0.3, color: '6f7376', maxGable: 20 }
    },
    {
      of: { ring: [[-4.8,-34.8],[8.5,-32.8],[7.3,-23.7],[-6.2,-25.7]] },
      h: 3.4,
      color: 'efeee8',
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, over: 0.3, color: 'a5382c', maxGable: 20 }
    },
    {
      of: { ring: [[-35.6,-21.9],[-26.7,-18.2],[-31.2,-7.1],[-40.3,-10.9]] },
      h: 4.8,
      color: 'efeee8',
      floors: 2,
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, over: 0.3, color: 'a5382c', maxGable: 20 }
    },
    {
      of: { rect: [-17.7,11.25,8.4,8.5,0] },
      h: 3,
      color: 'efeee8',
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 34, over: 0.3, color: 'a5382c', maxGable: 20 }
    },
    {
      of: { rect: [-29,-55,12.5,10,10] },
      h: 3.4,
      color: 'efeee8',
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, over: 0.3, color: 'a5382c', maxGable: 20 }
    },
    {
      of: { rect: [-23.6,-10,1.4,1.5,0] },
      y: 0.02,
      h: 2.3,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 38, dir: 0, over: 0.2, color: 'a5382c' }
    }
  ],
  parts: [
    { t: 'door', mass: 5, edge: 3, w: 0.9, h: 1.9 },
    {
      t: 'beacon',
      at: [-22,-10],
      h: 6.8,
      r: 1.9,
      top: 1.5,
      n: 8,
      curve: 0.3,
      color: 'f1f0ea',
      door: false,
      windows: false,
      gallery: { out: 0.7, style: 'corbel', color: 'e4e2db', rail: 'iron' },
      watch: { r: 1.2, h: 0.8, out: 0, color: '8e2a26' },
      lantern: {
        r: 1.15,
        h: 1.5,
        sill: 0.3,
        n: 8,
        color: 'e6e4de',
        sillColor: '8e2a26',
        roof: '8e2a26',
        top: 'dome',
        rise: 0.9,
        ball: 0.55,
        vane: true
      }
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: '8e2a26',
      at: [[-22,7.25,-7.88,0.9,0.5,0.06,0],[-20.5,7.25,-8.5,0.9,0.5,0.06,45],[-19.88,7.25,-10,0.9,0.5,0.06,90],[-20.5,7.25,-11.5,0.9,0.5,0.06,135],[-22,7.25,-12.12,0.9,0.5,0.06,180],[-23.5,7.25,-11.5,0.9,0.5,0.06,225],[-24.12,7.25,-10,0.9,0.5,0.06,270],[-23.5,7.25,-8.5,0.9,0.5,0.06,315]]
    },
    { t: 'rods', near: 1, slot: 'trim', color: 'c9c9c4', lines: [[[-27,0,-5],[-27,7.5,-5],0.06]] }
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

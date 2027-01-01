// Bochum Observatory: The Sternwarte Bochum in Sundern: a very large pale radio dome, about forty meters across, that covers a parabolic antenna, on a low round base with a flat annex.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bochum_observatory',
  title: 'Bochum Observatory',
  anchor: [7.19257784,51.42701786],
  heading: -27.408,
  description: 'The Sternwarte Bochum in Sundern: a very large pale radio dome, about forty meters across, that covers a parabolic antenna, on a low round base with a flat annex.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building and 1 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    {
      ring: [[10.78,-13.66],[13.07,-10.8],[14.62,-8.11],[15.49,-5.77],[16.03,-2.76],[16.07,0.82],[15.59,4.14],[14.29,7.87],[12.25,11.42],[9.54,14.22],[22.52,14.24],[22.8,-15.82],[8.65,-15.61]]
    }
  ],
  ground: {
    x: -26.6,
    z: -23.8,
    step: 6,
    nx: 10,
    h: [-1.2,-1,-0.7,-0.5,-0.3,0,0.2,0.5,0.7,0.9,-1.2,-0.9,-0.7,-0.5,-0.2,0,0.3,0.5,0.7,1,-1.1,-0.9,-0.7,-0.4,-0.2,0.1,0.3,0.5,0.8,1.1,-1.1,-0.9,-0.6,-0.4,-0.1,0.1,0.3,0.6,0.8,1.1,-1.1,-0.8,-0.6,-0.3,-0.1,0.1,0.4,0.6,0.9,1.1,-1,-0.8,-0.5,-0.3,-0.1,0.2,0.4,0.7,0.9,1.1,-1,-0.7,-0.5,-0.3,0,0.2,0.5,0.7,0.9,1.2,-0.9,-0.7,-0.5,-0.2,0,0.3,0.5,0.7,1,1.3,-0.9,-0.7,-0.4,-0.2,0,0.3,0.5,0.8,1,1.3]
  }
};

const design = {
  front: 14,
  tone: { wall: 'd4d3cc', trim: 'b9b9b2', roof: 'c8c8c2', base: '8d8c86', glass: '45535c', door: '55595c' },
  mat: { wall: 'concrete_panel', roof: 'membrane' },
  masses: [
    {
      of: { circle: [-3,-0.2,15.2,32] },
      h: 5.5,
      floors: 1,
      color: 'b9b8b0',
      face: { style: 'ribbon', h: 0.24 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: 'part:0',
      h: 5,
      floors: 1,
      face: { style: 'modern', bay: 3.4, w: 1.6, h: 0.42 },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-3,-0.2],
      color: 'dcdbd4',
      layers: [[5.6,12.124355652982143],[9,15.497096502248416],[13,17.893015397076034],[17,19.187495928338333],[21,19.6],[25,19.187495928338333],[29,17.893015397076034],[33,15.497096502248416],[36,12.61586303032813],[38.4,9.022194854911977],[39.9,5.191338940966979],[40.55,1.3991068579633361],[40.6,0.2]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-3,-0.2],
      color: 'c4c4bc',
      layers: [[12.88,17.898878888540054],[13.12,18.006186224376478]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-3,-0.2],
      color: 'c4c4bc',
      layers: [[24.88,19.27212117388395],[25.12,19.22208756894718]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-3,-0.2],
      color: 'c4c4bc',
      layers: [[34.88,13.89855483784344],[35.12,13.653586723157362]]
    },
    { t: 'door', at: [22.9,4], deg: -90, w: 1.8, h: 2.6 },
    { t: 'sign', mass: 1, edge: 10, text: 'STERNWARTE BOCHUM', h: 0.6, y: 3.6, w: 9, color: '3a4650' }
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

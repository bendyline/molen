// Virginia Museum of Transportation: The Virginia Museum of Transportation in Roanoke, in the long brick Norfolk and Western freight station, with rolling stock under an open roof on the track side and the streamlined black steam locomotive 611 with its maroon stripe.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'virginia_museum_of_transportation',
  title: 'Virginia Museum of Transportation',
  anchor: [-79.94601468,37.27303924],
  heading: 0,
  description: 'The Virginia Museum of Transportation in Roanoke, in the long brick Norfolk and Western freight station, with rolling stock under an open roof on the track side and the streamlined black steam locomotive 611 with its maroon stripe.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-117.23,14.52],[-117.23,14.33],[-83.02,15],[-83.02,18.56],[100.88,22.13],[100.88,18.8],[119.42,19.27],[120.37,-22.31],[103.26,-22.54],[102.78,1.45],[-119.61,-2.58],[-119.85,14.28]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 3,
  tone: { wall: '98584a', trim: 'd8d2c4', roof: '77736c', base: '857a70', glass: '43525c', door: '4a4f52' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 7.4,
      floors: 1,
      face: { style: 'mill', bay: 5.2, w: 2.8, h: 0.52, sillAt: 0.26, lights: [4,4], head: 'segment', frame: 'e4e0d4' },
      faces: { "0": 'blank', "2": 'blank' },
      base: { h: 0.9, out: 0.1 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, coping: true }
    }
  ],
  parts: [
    { t: 'canopy', mass: 0, edge: 3, x: 110, w: 130, depth: 3, y: 4.4, thick: 0.3, color: '4f5250' },
    { t: 'door', edge: 3, x: 45, w: 3.4, h: 3.8, color: '3f5a4a' },
    { t: 'door', edge: 3, x: 80, w: 3.4, h: 3.8, color: '3f5a4a' },
    { t: 'door', edge: 3, x: 115, w: 3.4, h: 3.8, color: '3f5a4a' },
    { t: 'door', edge: 3, x: 150, w: 3.4, h: 3.8, color: '3f5a4a' },
    {
      t: 'sign',
      mass: 0,
      edge: 3,
      x: 92,
      text: 'VIRGINIA MUSEUM OF TRANSPORTATION',
      h: 1.2,
      y: 5.6,
      w: 44,
      color: 'f2eee2',
      board: '26343c'
    },
    {
      t: 'rods',
      near: 1,
      color: '8a8f90',
      lines: [
        [[-50,0,-24.6],[-50,6.2,-24.6],0.2],
        [[-50,0,-4],[-50,6.2,-4],0.2],
        [[-39.7,0,-24.6],[-39.7,6.2,-24.6],0.2],
        [[-39.7,0,-4],[-39.7,6.2,-4],0.2],
        [[-29.4,0,-24.6],[-29.4,6.2,-24.6],0.2],
        [[-29.4,0,-4],[-29.4,6.2,-4],0.2],
        [[-19.099999999999998,0,-24.6],[-19.099999999999998,6.2,-24.6],0.2],
        [[-19.099999999999998,0,-4],[-19.099999999999998,6.2,-4],0.2],
        [[-8.799999999999997,0,-24.6],[-8.799999999999997,6.2,-24.6],0.2],
        [[-8.799999999999997,0,-4],[-8.799999999999997,6.2,-4],0.2],
        [[1.5,0,-24.6],[1.5,6.2,-24.6],0.2],
        [[1.5,0,-4],[1.5,6.2,-4],0.2],
        [[11.800000000000004,0,-24.6],[11.800000000000004,6.2,-24.6],0.2],
        [[11.800000000000004,0,-4],[11.800000000000004,6.2,-4],0.2],
        [[22.10000000000001,0,-24.6],[22.10000000000001,6.2,-24.6],0.2],
        [[22.10000000000001,0,-4],[22.10000000000001,6.2,-4],0.2]
      ]
    },
    { t: 'box', at: [-14,6.2,-14.4], size: [74,0.35,23], color: 'a3a6a4' },
    { t: 'box', at: [-14,6.55,-14.4], size: [74,0.3,9], color: '8d918f' },
    { t: 'box', near: 1, at: [-76,0.5,-19], size: [30,0.7,2.3], color: '2a2b2d' },
    { t: 'rods', near: 1, color: '17181a', lines: [[[-89,2.6,-19],[-75,2.6,-19],1.45]] },
    { t: 'turned', near: 1, at: [-89.2,-19], color: '17181a', layers: [[1.3,1],[2,1.45],[3.2,1.45],[4,0.8]] },
    { t: 'box', near: 1, at: [-73,1.2,-19], size: [4.2,3.2,3], color: '1a1b1d' },
    { t: 'box', near: 1, at: [-65.2,1.2,-19], size: [10.6,2.9,3], color: '1a1b1d' },
    { t: 'box', near: 1, at: [-75,1.9,-20.52], size: [29,0.55,0.08], color: '8a2a2c' },
    { t: 'box', near: 2, at: [-75,1.8,-20.52], size: [29,0.08,0.1], color: 'c7a44a' },
    { t: 'box', near: 2, at: [-75,2.47,-20.52], size: [29,0.08,0.1], color: 'c7a44a' },
    { t: 'box', near: 1, at: [-75,1.9,-17.48], size: [29,0.55,0.08], color: '8a2a2c' },
    { t: 'box', near: 2, at: [-75,1.8,-17.48], size: [29,0.08,0.1], color: 'c7a44a' },
    { t: 'box', near: 2, at: [-75,2.47,-17.48], size: [29,0.08,0.1], color: 'c7a44a' },
    {
      t: 'rods',
      near: 2,
      color: '3a3d40',
      lines: [
        [[-87,0.85,-20.1],[-87,0.85,-20.35],0.85],
        [[-87,0.85,-17.9],[-87,0.85,-17.65],0.85],
        [[-84.6,0.85,-20.1],[-84.6,0.85,-20.35],0.85],
        [[-84.6,0.85,-17.9],[-84.6,0.85,-17.65],0.85],
        [[-82.2,0.85,-20.1],[-82.2,0.85,-20.35],0.85],
        [[-82.2,0.85,-17.9],[-82.2,0.85,-17.65],0.85],
        [[-79.8,0.85,-20.1],[-79.8,0.85,-20.35],0.85],
        [[-79.8,0.85,-17.9],[-79.8,0.85,-17.65],0.85],
        [[-77.4,0.85,-20.1],[-77.4,0.85,-20.35],0.85],
        [[-77.4,0.85,-17.9],[-77.4,0.85,-17.65],0.85],
        [[-75,0.85,-20.1],[-75,0.85,-20.35],0.85],
        [[-75,0.85,-17.9],[-75,0.85,-17.65],0.85],
        [[-72.6,0.85,-20.1],[-72.6,0.85,-20.35],0.85],
        [[-72.6,0.85,-17.9],[-72.6,0.85,-17.65],0.85],
        [[-70.2,0.85,-20.1],[-70.2,0.85,-20.35],0.85],
        [[-70.2,0.85,-17.9],[-70.2,0.85,-17.65],0.85],
        [[-67.8,0.85,-20.1],[-67.8,0.85,-20.35],0.85],
        [[-67.8,0.85,-17.9],[-67.8,0.85,-17.65],0.85],
        [[-65.4,0.85,-20.1],[-65.4,0.85,-20.35],0.85],
        [[-65.4,0.85,-17.9],[-65.4,0.85,-17.65],0.85],
        [[-63,0.85,-20.1],[-63,0.85,-20.35],0.85],
        [[-63,0.85,-17.9],[-63,0.85,-17.65],0.85]
      ]
    },
    { t: 'box', near: 1, at: [-44,1.1,-19], size: [21,2.8,3], color: '6c2a2e' },
    { t: 'box', near: 1, at: [-44,3.9,-19], size: [20.4,0.35,2.6], color: '54504a' },
    { t: 'box', near: 2, at: [-44,0.5,-19], size: [19,0.6,2.2], color: '222325' },
    { t: 'box', near: 2, at: [-44,2.5,-19], size: [19,0.9,3.08], slot: 'glass', bars: false },
    { t: 'box', near: 1, at: [-20,1.1,-19], size: [19,2.8,3], color: '6c2a2e' },
    { t: 'box', near: 1, at: [-20,3.9,-19], size: [18.4,0.35,2.6], color: '54504a' },
    { t: 'box', near: 2, at: [-20,0.5,-19], size: [17,0.6,2.2], color: '222325' },
    { t: 'box', near: 2, at: [-20,2.5,-19], size: [17,0.9,3.08], slot: 'glass', bars: false },
    { t: 'box', near: 1, at: [-34,1.1,-10], size: [16,2.8,3], color: 'a8342a' },
    { t: 'box', near: 1, at: [-34,3.9,-10], size: [15.4,0.35,2.6], color: '54504a' },
    { t: 'box', near: 2, at: [-34,0.5,-10], size: [14,0.6,2.2], color: '222325' },
    { t: 'box', near: 2, at: [-34,2.5,-10], size: [14,0.9,3.08], slot: 'glass', bars: false },
    { t: 'box', near: 1, at: [-10,1.1,-10], size: [20,2.8,3], color: '2f4a38' },
    { t: 'box', near: 1, at: [-10,3.9,-10], size: [19.4,0.35,2.6], color: '54504a' },
    { t: 'box', near: 2, at: [-10,0.5,-10], size: [18,0.6,2.2], color: '222325' },
    { t: 'box', near: 2, at: [-10,2.5,-10], size: [18,0.9,3.08], slot: 'glass', bars: false },
    { t: 'box', near: 1, at: [-72,1.1,-9], size: [17,2.8,3], color: 'a8342a' },
    { t: 'box', near: 1, at: [-72,3.9,-9], size: [16.4,0.35,2.6], color: '54504a' },
    { t: 'box', near: 2, at: [-72,0.5,-9], size: [15,0.6,2.2], color: '222325' },
    { t: 'box', near: 2, at: [-72,2.5,-9], size: [15,0.9,3.08], slot: 'glass', bars: false }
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

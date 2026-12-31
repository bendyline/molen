// J. & K. Smit Shipyard: The former J. & K. Smit shipyard on the Noord at Kinderdijk, now a yard of Royal IHC: a tall hall banded in dark and light gray over a white foot with a yellow roof edge, two brick halls with gables to the river behind a lean-to with long windows, a white shed and a white office block.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'j_k_smit',
  title: 'J. & K. Smit Shipyard',
  anchor: [4.62863398,51.88293656],
  heading: 1,
  description: 'The former J. & K. Smit shipyard on the Noord at Kinderdijk, now a yard of Royal IHC: a tall hall banded in dark and light gray over a white foot with a yellow roof edge, two brick halls with gables to the river behind a lean-to with long windows, a white shed and a white office block.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a87251', trim: 'd9d5c9', roof: '54585c', base: 'a7a69f', glass: '46525a', door: '3d444a' },
  mat: {
    wall: 'metal_corrugated',
    trim: 'metal_painted',
    roof: 'metal_corrugated',
    base: 'concrete_plain',
    door: 'metal_painted'
  },
  masses: [
    {
      of: { rect: [-49.6,12.6,39,75,0] },
      h: 27,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '5a6068',
      roof: { type: 'gable', pitch: 12, over: 0.35, axis: 'z', color: '8e9295', trim: 'd9b52f' },
      grow: 0
    },
    {
      of: { rect: [-9.6,12.4,40.6,74.6,0] },
      h: 16,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: 'a9adb0',
      roof: { type: 'gable', pitch: 9, over: 0.3, axis: 'z', color: '8e9295', trim: 'c6c8c8' },
      grow: -0.045
    },
    {
      of: { rect: [-45.5,-42.4,34,35,0] },
      h: 19,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: 'a87251',
      roof: { type: 'gable', pitch: 20, over: 0.45, axis: 'x', color: '54585c', trim: 'd9d5c9' },
      grow: -0.09
    },
    {
      of: { rect: [19,-42.4,95,35,0] },
      h: 16,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: 'b5aa99',
      roof: { type: 'gable', pitch: 16, over: 0.4, axis: 'x', color: '54585c', trim: 'b5aa99' },
      grow: -0.135
    },
    {
      of: { rect: [-66.6,-42.4,8.6,35,0] },
      h: 12.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: 'a87251',
      roof: { type: 'none' },
      grow: -0.18
    },
    {
      of: { rect: [-45.5,-77.4,34,35,0] },
      h: 19,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: 'a87251',
      roof: { type: 'gable', pitch: 20, over: 0.45, axis: 'x', color: '54585c', trim: 'd9d5c9' },
      grow: -0.225
    },
    {
      of: { rect: [19,-77.4,95,35,0] },
      h: 16,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: 'b5aa99',
      roof: { type: 'gable', pitch: 16, over: 0.4, axis: 'x', color: '54585c', trim: 'b5aa99' },
      grow: -0.27
    },
    {
      of: { rect: [-66.6,-77.4,8.6,35,0] },
      h: 12.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: 'a87251',
      roof: { type: 'none' },
      grow: -0.315
    },
    {
      of: { ring: [[-7.9,-94.8],[28,-94.8],[22,-211],[16,-211],[15.6,-202],[-17.8,-199.4],[-13,-187]] },
      h: 15.5,
      floors: 1,
      face: { style: 'ribbon', h: 0.22, sillAt: 0.6, glass: '46525a', frame: 'c9ccca' },
      color: 'b5aa99',
      base: false,
      cornice: 'band',
      corniceColor: 'd9d5c9',
      roof: { type: 'flat', parapet: 0.5, color: '777b7d' },
      grow: -0.36
    },
    {
      of: { ring: [[28,-94.8],[66,-94.8],[64,-118],[57,-214.3],[22,-211]] },
      h: 14,
      floors: 1,
      face: { style: 'ribbon', h: 0.22, sillAt: 0.6, glass: '46525a', frame: 'c9ccca' },
      color: 'a87251',
      base: false,
      cornice: 'band',
      corniceColor: 'd9d5c9',
      roof: { type: 'flat', parapet: 0.5, color: '777b7d' },
      grow: -0.405
    },
    {
      of: { rect: [-50,-104.5,42,17,0] },
      h: 11,
      floors: 1,
      face: 'blank',
      color: 'a87251',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 24, over: 0.3, axis: 'x', color: 'cfc9bc', trim: 'e4e3dd' },
      grow: -0.45
    },
    {
      of: { rect: [-63.4,-120,15,13.5,0] },
      h: 13,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: 'e4e3dd',
      roof: { type: 'flat', parapet: 0.4, color: '9b9c98' },
      grow: -0.495
    },
    {
      of: { rect: [-3.9,84.8,32.2,30,0] },
      h: 15,
      floors: [3.8,3.7,3.7,3.8],
      face: { style: 'ribbon', h: 0.42, sillAt: 0.34, glass: '3f4b52', frame: 'd8d7d0', lights: [14,1] },
      color: 'e4e3dd',
      base: { h: 0.6, out: 0.05, color: 'a7a69f' },
      cornice: 'band',
      corniceColor: 'f0efea',
      roof: { type: 'flat', parapet: 0.5, color: '9b9c98' },
      grow: -0.54
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [0.05], h: 7.2, out: 0.1, color: 'e4e3dd' },
    { t: 'bands', mass: 0, ys: [12.6], h: 6.4, out: 0.1, color: 'c6c8c8' },
    { t: 'bands', mass: 0, ys: [7.2], h: 0.25, out: 0.2, color: '8b9094', near: 2 },
    { t: 'boxes', color: 'd9b52f', at: [[-69.22,26.45,12.6,75.4,0.6,0.3,90]] },
    {
      t: 'rods',
      color: 'd9b52f',
      lines: [[[-69.5,27.05,50.4],[-49.6,31.25,50.4],0.3],[[-49.6,31.25,50.4],[-29.7,27.05,50.4],0.3]]
    },
    { t: 'boxes', color: '3d444a', at: [[-69.22,0,22.6,9,6.6,0.12,90],[-69.22,0,-6.4,5,5.2,0.12,90]], slot: 'door' },
    { t: 'boxes', color: '3d444a', at: [[-55.6,0,50.22,14,6.8,0.12,0],[-36.6,0,50.22,1.4,2.5,0.12,0]], slot: 'door' },
    {
      t: 'boxes',
      color: '767c80',
      at: [[-55.6,0.4,50.32,0.14,6.2,0.06,0],[-59.1,0.4,50.32,0.1,6.2,0.06,0],[-52.1,0.4,50.32,0.1,6.2,0.06,0]],
      near: 2
    },
    {
      t: 'boxes',
      color: '767c80',
      at: [[-69.32,0.4,18.6,0.1,6,0.06,90],[-69.32,0.4,20.6,0.1,6,0.06,90],[-69.32,0.4,22.6,0.1,6,0.06,90],[-69.32,0.4,24.6,0.1,6,0.06,90],[-69.32,0.4,26.6,0.1,6,0.06,90]],
      near: 2
    },
    {
      t: 'boxes',
      color: '4d535a',
      at: [[-69.12,7.5,-24.4,0.18,18.8,0.14,90],[-69.12,7.5,-21.44,0.18,18.8,0.14,90],[-69.12,7.5,-18.48,0.18,18.8,0.14,90],[-69.12,7.5,-15.52,0.18,18.8,0.14,90],[-69.12,7.5,-12.56,0.18,18.8,0.14,90],[-69.12,7.5,-9.6,0.18,18.8,0.14,90],[-69.12,7.5,-6.64,0.18,18.8,0.14,90],[-69.12,7.5,-3.68,0.18,18.8,0.14,90],[-69.12,7.5,-0.72,0.18,18.8,0.14,90],[-69.12,7.5,2.24,0.18,18.8,0.14,90],[-69.12,7.5,5.2,0.18,18.8,0.14,90],[-69.12,7.5,8.16,0.18,18.8,0.14,90],[-69.12,7.5,11.12,0.18,18.8,0.14,90],[-69.12,7.5,14.08,0.18,18.8,0.14,90],[-69.12,7.5,17.04,0.18,18.8,0.14,90],[-69.12,7.5,20,0.18,18.8,0.14,90],[-69.12,7.5,22.96,0.18,18.8,0.14,90],[-69.12,7.5,25.92,0.18,18.8,0.14,90],[-69.12,7.5,28.88,0.18,18.8,0.14,90],[-69.12,7.5,31.84,0.18,18.8,0.14,90],[-69.12,7.5,34.8,0.18,18.8,0.14,90],[-69.12,7.5,37.76,0.18,18.8,0.14,90],[-69.12,7.5,40.72,0.18,18.8,0.14,90],[-69.12,7.5,43.68,0.18,18.8,0.14,90],[-69.12,7.5,46.64,0.18,18.8,0.14,90],[-69.12,7.5,49.6,0.18,18.8,0.14,90]],
      slot: 'wall',
      near: 2
    },
    {
      t: 'boxes',
      color: '4d535a',
      at: [[-68.2,7.5,50.12,0.18,18.8,0.14,0],[-65.1,7.5,50.12,0.18,18.8,0.14,0],[-62,7.5,50.12,0.18,18.8,0.14,0],[-58.9,7.5,50.12,0.18,18.8,0.14,0],[-55.8,7.5,50.12,0.18,18.8,0.14,0],[-52.7,7.5,50.12,0.18,18.8,0.14,0],[-49.6,7.5,50.12,0.18,18.8,0.14,0],[-46.5,7.5,50.12,0.18,18.8,0.14,0],[-43.4,7.5,50.12,0.18,18.8,0.14,0],[-40.3,7.5,50.12,0.18,18.8,0.14,0],[-37.2,7.5,50.12,0.18,18.8,0.14,0],[-34.1,7.5,50.12,0.18,18.8,0.14,0],[-31,7.5,50.12,0.18,18.8,0.14,0]],
      slot: 'wall',
      near: 2
    },
    { t: 'boxes', color: 'dcdcd6', at: [[-58.6,23.6,50.3,0.9,0.5,0.5,0],[-40.6,23.6,50.3,0.9,0.5,0.5,0]], near: 2 },
    { t: 'boxes', color: '80868a', at: [[-69.35,0,49.2,0.35,27,0.35,90],[-69.35,0,-24,0.35,27,0.35,90]], near: 1 },
    { t: 'bands', mass: 1, ys: [0.05], h: 4.6, out: 0.08, color: 'e4e3dd' },
    { t: 'door', mass: 1, edge: 0, u: 0.5, w: 12, h: 9, color: '3d444a', surround: false },
    {
      t: 'sheet',
      slot: 'glass',
      color: '46525a',
      faces: [[[-62.62,19.2,-50.9],[-62.62,19.2,-33.9],[-62.62,22,-36.4],[-62.62,22,-48.4]]]
    },
    {
      t: 'boxes',
      color: 'd9d5c9',
      at: [[-62.66,18.9,-42.4,17.6,0.3,0.16,90],[-62.66,21.9,-42.4,12.4,0.25,0.16,90],[-62.66,19.2,-48.4,0.14,2.8,0.1,90],[-62.66,19.2,-46.4,0.14,2.8,0.1,90],[-62.66,19.2,-44.4,0.14,2.8,0.1,90],[-62.66,19.2,-42.4,0.14,2.8,0.1,90],[-62.66,19.2,-40.4,0.14,2.8,0.1,90],[-62.66,19.2,-38.4,0.14,2.8,0.1,90],[-62.66,19.2,-36.4,0.14,2.8,0.1,90]],
      near: 2
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'd3cfc3',
      faces: [
        [[-71.5,12.5,-60],[-71.5,12.5,-24.8],[-62.5,17.2,-24.8],[-62.5,17.2,-60]],
        [[-70.9,12.5,-24.9],[-62.5,12.5,-24.9],[-62.5,17.2,-24.9]],
        [[-70.9,12.5,-59.9],[-62.5,12.5,-59.9],[-62.5,17.2,-59.9]]
      ]
    },
    { t: 'boxes', color: 'd9d5c9', at: [[-71.25,12.15,-42.4,35.3,0.45,0.5,90]], near: 1 },
    {
      t: 'window',
      mass: 4,
      edge: 3,
      x: 3.2,
      y: 6,
      w: 5,
      h: 4,
      head: 'flat',
      surround: 'flat',
      trim: 'd9d5c9',
      glass: '46525a',
      frame: 'c9ccca',
      lights: [6,3],
      near: 1
    },
    {
      t: 'window',
      mass: 4,
      edge: 3,
      x: 8.92,
      y: 6,
      w: 5,
      h: 4,
      head: 'flat',
      surround: 'flat',
      trim: 'd9d5c9',
      glass: '46525a',
      frame: 'c9ccca',
      lights: [6,3],
      near: 1
    },
    {
      t: 'window',
      mass: 4,
      edge: 3,
      x: 14.64,
      y: 6,
      w: 5,
      h: 4,
      head: 'flat',
      surround: 'flat',
      trim: 'd9d5c9',
      glass: '46525a',
      frame: 'c9ccca',
      lights: [6,3],
      near: 1
    },
    {
      t: 'window',
      mass: 4,
      edge: 3,
      x: 20.36,
      y: 6,
      w: 5,
      h: 4,
      head: 'flat',
      surround: 'flat',
      trim: 'd9d5c9',
      glass: '46525a',
      frame: 'c9ccca',
      lights: [6,3],
      near: 1
    },
    {
      t: 'window',
      mass: 4,
      edge: 3,
      x: 26.08,
      y: 6,
      w: 5,
      h: 4,
      head: 'flat',
      surround: 'flat',
      trim: 'd9d5c9',
      glass: '46525a',
      frame: 'c9ccca',
      lights: [6,3],
      near: 1
    },
    {
      t: 'window',
      mass: 4,
      edge: 3,
      x: 31.799999999999997,
      y: 6,
      w: 5,
      h: 4,
      head: 'flat',
      surround: 'flat',
      trim: 'd9d5c9',
      glass: '46525a',
      frame: 'c9ccca',
      lights: [6,3],
      near: 1
    },
    { t: 'door', mass: 4, edge: 3, u: 0.18, w: 4.2, h: 4.6, color: '5a4a40', surround: false },
    { t: 'door', mass: 4, edge: 3, u: 0.82, w: 4.2, h: 4.6, color: '5a4a40', surround: false },
    {
      t: 'boxes',
      color: '3c4043',
      at: [[-58,25.2,-42.4,1.6,1.44,1.6,90],[-40,25.2,-42.4,1.6,1.44,1.6,90],[-22,20.799999999999997,-42.4,1.6,1.44,1.6,90],[-4,20.799999999999997,-42.4,1.6,1.44,1.6,90],[14,20.799999999999997,-42.4,1.6,1.44,1.6,90],[32,20.799999999999997,-42.4,1.6,1.44,1.6,90]],
      near: 2
    },
    {
      t: 'sheet',
      slot: 'glass',
      color: '46525a',
      faces: [[[-62.62,19.2,-85.9],[-62.62,19.2,-68.9],[-62.62,22,-71.4],[-62.62,22,-83.4]]]
    },
    {
      t: 'boxes',
      color: 'd9d5c9',
      at: [[-62.66,18.9,-77.4,17.6,0.3,0.16,90],[-62.66,21.9,-77.4,12.4,0.25,0.16,90],[-62.66,19.2,-83.4,0.14,2.8,0.1,90],[-62.66,19.2,-81.4,0.14,2.8,0.1,90],[-62.66,19.2,-79.4,0.14,2.8,0.1,90],[-62.66,19.2,-77.4,0.14,2.8,0.1,90],[-62.66,19.2,-75.4,0.14,2.8,0.1,90],[-62.66,19.2,-73.4,0.14,2.8,0.1,90],[-62.66,19.2,-71.4,0.14,2.8,0.1,90]],
      near: 2
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'd3cfc3',
      faces: [
        [[-71.5,12.5,-95],[-71.5,12.5,-59.8],[-62.5,17.2,-59.8],[-62.5,17.2,-95]],
        [[-70.9,12.5,-59.9],[-62.5,12.5,-59.9],[-62.5,17.2,-59.9]],
        [[-70.9,12.5,-94.9],[-62.5,12.5,-94.9],[-62.5,17.2,-94.9]]
      ]
    },
    { t: 'boxes', color: 'd9d5c9', at: [[-71.25,12.15,-77.4,35.3,0.45,0.5,90]], near: 1 },
    {
      t: 'window',
      mass: 7,
      edge: 3,
      x: 3.2,
      y: 6,
      w: 5,
      h: 4,
      head: 'flat',
      surround: 'flat',
      trim: 'd9d5c9',
      glass: '46525a',
      frame: 'c9ccca',
      lights: [6,3],
      near: 1
    },
    {
      t: 'window',
      mass: 7,
      edge: 3,
      x: 8.92,
      y: 6,
      w: 5,
      h: 4,
      head: 'flat',
      surround: 'flat',
      trim: 'd9d5c9',
      glass: '46525a',
      frame: 'c9ccca',
      lights: [6,3],
      near: 1
    },
    {
      t: 'window',
      mass: 7,
      edge: 3,
      x: 14.64,
      y: 6,
      w: 5,
      h: 4,
      head: 'flat',
      surround: 'flat',
      trim: 'd9d5c9',
      glass: '46525a',
      frame: 'c9ccca',
      lights: [6,3],
      near: 1
    },
    {
      t: 'window',
      mass: 7,
      edge: 3,
      x: 20.36,
      y: 6,
      w: 5,
      h: 4,
      head: 'flat',
      surround: 'flat',
      trim: 'd9d5c9',
      glass: '46525a',
      frame: 'c9ccca',
      lights: [6,3],
      near: 1
    },
    {
      t: 'window',
      mass: 7,
      edge: 3,
      x: 26.08,
      y: 6,
      w: 5,
      h: 4,
      head: 'flat',
      surround: 'flat',
      trim: 'd9d5c9',
      glass: '46525a',
      frame: 'c9ccca',
      lights: [6,3],
      near: 1
    },
    {
      t: 'window',
      mass: 7,
      edge: 3,
      x: 31.799999999999997,
      y: 6,
      w: 5,
      h: 4,
      head: 'flat',
      surround: 'flat',
      trim: 'd9d5c9',
      glass: '46525a',
      frame: 'c9ccca',
      lights: [6,3],
      near: 1
    },
    { t: 'door', mass: 7, edge: 3, u: 0.18, w: 4.2, h: 4.6, color: '4c6a86', surround: false },
    { t: 'door', mass: 7, edge: 3, u: 0.82, w: 4.2, h: 4.6, color: '4c6a86', surround: false },
    {
      t: 'boxes',
      color: '3c4043',
      at: [[-58,25.2,-77.4,1.6,1.44,1.6,90],[-40,25.2,-77.4,1.6,1.44,1.6,90],[-22,20.799999999999997,-77.4,1.6,1.44,1.6,90],[-4,20.799999999999997,-77.4,1.6,1.44,1.6,90],[14,20.799999999999997,-77.4,1.6,1.44,1.6,90],[32,20.799999999999997,-77.4,1.6,1.44,1.6,90]],
      near: 2
    },
    { t: 'boxes', slot: 'roof', near: 1, color: '9fb0b6', at: [[10,15.4,-109.75,20,1.6,3.4,3]] },
    { t: 'boxes', slot: 'roof', near: 1, color: '9fb0b6', at: [[9.45,15.4,-121.25,20,1.6,3.4,3]] },
    { t: 'boxes', slot: 'roof', near: 1, color: '9fb0b6', at: [[8.9,15.4,-132.75,20,1.6,3.4,3]] },
    { t: 'boxes', slot: 'roof', near: 1, color: '9fb0b6', at: [[8.35,15.4,-144.25,20,1.6,3.4,3]] },
    { t: 'boxes', slot: 'roof', near: 1, color: '9fb0b6', at: [[7.8,15.4,-155.75,20,1.6,3.4,3]] },
    { t: 'boxes', slot: 'roof', near: 1, color: '9fb0b6', at: [[7.25,15.4,-167.25,20,1.6,3.4,3]] },
    { t: 'boxes', slot: 'roof', near: 1, color: '9fb0b6', at: [[6.699999999999999,15.4,-178.75,20,1.6,3.4,3]] },
    { t: 'boxes', slot: 'roof', near: 1, color: '9fb0b6', at: [[6.1499999999999995,15.4,-190.25,20,1.6,3.4,3]] },
    { t: 'boxes', slot: 'roof', near: 1, color: '9fb0b6', at: [[43,15.4,-110.25,20,1.6,3.4,3]] },
    { t: 'boxes', slot: 'roof', near: 1, color: '9fb0b6', at: [[42.45,15.4,-122.75,20,1.6,3.4,3]] },
    { t: 'boxes', slot: 'roof', near: 1, color: '9fb0b6', at: [[41.9,15.4,-135.25,20,1.6,3.4,3]] },
    { t: 'boxes', slot: 'roof', near: 1, color: '9fb0b6', at: [[41.35,15.4,-147.75,20,1.6,3.4,3]] },
    { t: 'boxes', slot: 'roof', near: 1, color: '9fb0b6', at: [[40.8,15.4,-160.25,20,1.6,3.4,3]] },
    { t: 'boxes', slot: 'roof', near: 1, color: '9fb0b6', at: [[40.25,15.4,-172.75,20,1.6,3.4,3]] },
    { t: 'boxes', slot: 'roof', near: 1, color: '9fb0b6', at: [[39.7,15.4,-185.25,20,1.6,3.4,3]] },
    { t: 'boxes', slot: 'roof', near: 1, color: '9fb0b6', at: [[39.15,15.4,-197.75,20,1.6,3.4,3]] },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'e4e3dd',
      faces: [[[-71.1,0,-113],[-71.1,0,-96],[-71.1,11,-96],[-71.1,14.7,-104.5],[-71.1,11,-113]]]
    },
    { t: 'boxes', color: '7d868b', at: [[-71.14,0,-108,4.6,6.4,0.1,90]], slot: 'door' },
    {
      t: 'window',
      mass: 10,
      edge: 0,
      x: 6,
      y: 5,
      w: 4.4,
      h: 2.8,
      head: 'flat',
      surround: 'flat',
      lights: [5,3],
      trim: 'd9d5c9',
      glass: '46525a',
      frame: 'c9ccca',
      near: 1
    },
    {
      t: 'window',
      mass: 10,
      edge: 0,
      x: 12,
      y: 5,
      w: 4.4,
      h: 2.8,
      head: 'flat',
      surround: 'flat',
      lights: [5,3],
      trim: 'd9d5c9',
      glass: '46525a',
      frame: 'c9ccca',
      near: 1
    },
    {
      t: 'window',
      mass: 10,
      edge: 0,
      x: 18,
      y: 5,
      w: 4.4,
      h: 2.8,
      head: 'flat',
      surround: 'flat',
      lights: [5,3],
      trim: 'd9d5c9',
      glass: '46525a',
      frame: 'c9ccca',
      near: 1
    },
    {
      t: 'window',
      mass: 10,
      edge: 0,
      x: 24,
      y: 5,
      w: 4.4,
      h: 2.8,
      head: 'flat',
      surround: 'flat',
      lights: [5,3],
      trim: 'd9d5c9',
      glass: '46525a',
      frame: 'c9ccca',
      near: 1
    },
    {
      t: 'window',
      mass: 10,
      edge: 0,
      x: 30,
      y: 5,
      w: 4.4,
      h: 2.8,
      head: 'flat',
      surround: 'flat',
      lights: [5,3],
      trim: 'd9d5c9',
      glass: '46525a',
      frame: 'c9ccca',
      near: 1
    },
    {
      t: 'window',
      mass: 10,
      edge: 0,
      x: 36,
      y: 5,
      w: 4.4,
      h: 2.8,
      head: 'flat',
      surround: 'flat',
      lights: [5,3],
      trim: 'd9d5c9',
      glass: '46525a',
      frame: 'c9ccca',
      near: 1
    },
    { t: 'boxes', slot: 'trim', near: 1, color: '34383b', at: [[-63,13.2,-119,5,2.4,4]] },
    { t: 'door', mass: 12, edge: 3, u: 0.5, w: 3.4, h: 2.8, color: '3f4b52', surround: 'flat' },
    { t: 'boxes', slot: 'trim', color: 'b9bab5', at: [[-4,15.4,83,10,2.4,7]] },
    { t: 'rods', color: '8a8d8c', near: 1, lines: [[[-9,17.6,83],[-9,25,83],0.12],[[9,15.4,96],[9,22,96],0.1]] }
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

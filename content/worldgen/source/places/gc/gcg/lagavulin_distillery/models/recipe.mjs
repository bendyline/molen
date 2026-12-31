// Lagavulin distillery: Lagavulin Distillery on its bay on Islay: whitewashed gables with black windows, two dark pagoda kilns and a tall red brick chimney, with the name in black letters on the entrance wall and, very large, on the warehouse that faces the sea.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lagavulin_distillery',
  title: 'Lagavulin distillery',
  anchor: [-6.1262436,55.6355266],
  heading: 73.301,
  description: 'Lagavulin Distillery on its bay on Islay: whitewashed gables with black windows, two dark pagoda kilns and a tall red brick chimney, with the name in black letters on the entrance wall and, very large, on the warehouse that faces the sea.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -44.4,
    z: -89.3,
    step: 7,
    nx: 18,
    h: [3.3,2.9,2.4,2,1.4,0.9,0.4,0,-0.3,-0.1,0.3,0.2,0.3,0.3,0,-0.6,-1.3,-1.5,3.1,2.7,2.2,1.8,1.2,0.7,0.2,-0.2,-0.6,-0.9,-1.2,-1.1,-0.9,-0.5,0,-0.5,-1.4,-1.6,2.9,2.5,2.1,1.7,1.2,0.6,0.1,-0.4,-0.8,-1.2,-1.4,-1.6,-1.8,-1.4,-0.6,-1,-1.5,-1.7,2.7,2.3,2,1.5,1.1,0.6,0.1,-0.4,-0.9,-1.3,-1.5,-1.8,-2,-1.2,-0.9,-1.3,-1.5,-1.7,2.6,2.2,1.9,1.4,0.9,0.4,0,-0.5,-0.9,-1.3,-1.5,-1.8,-1.8,-1.2,-1.1,-1.5,-1.7,-1.9,2.4,2.1,1.7,1.3,0.9,0.4,-0.1,-0.5,-0.9,-1.2,-1.5,-1.7,-1.8,-1.6,-1.5,-1.6,-1.8,-2,2.3,2,1.6,1.2,0.8,0.3,-0.1,-0.5,-0.9,-1.2,-1.5,-1.7,-1.7,-1.8,-1.9,-1.9,-1.8,-2,2.1,1.9,1.5,1.1,0.7,0.3,-0.1,-0.5,-0.9,-1.2,-1.4,-1.5,-1.7,-2.1,-2.7,-2.9,-2.9,-2.7,2,1.8,1.5,1.1,0.7,0.3,-0.1,-0.4,-0.8,-1.1,-1.3,-1.5,-1.7,-2.3,-2.8,-3.2,-3.6,-3.6,1.8,1.6,1.4,1.1,0.7,0.3,-0.1,-0.4,-0.7,-1,-1.2,-1.5,-1.8,-2.5,-2.8,-2.8,-3.4,-3.4,1.7,1.5,1.3,1,0.7,0.3,-0.1,-0.4,-0.6,-0.8,-1.1,-1.5,-2,-2.7,-2.8,-2.8,-3.2,-3.1,1.7,1.4,1.2,1,0.6,0.3,-0.1,-0.3,-0.5,-0.7,-1.1,-1.6,-2.2,-2.8,-2.8,-2.8,-2.8,-2.8,1.5,1.3,1.1,0.9,0.6,0.3,0,-0.3,-0.5,-0.7,-1.2,-1.7,-2.4,-2.8,-2.8,-3.2,-3.4,-3.2,1.4,1.2,1,0.8,0.6,0.4,0.1,-0.2,-0.5,-0.8,-1.2,-1.7,-2.5,-2.8,-2.8,-3.4,-3.7,-3.7,1.3,1.2,1,0.8,0.6,0.4,0.1,-0.2,-0.5,-0.8,-1,-1.3,-1.8,-2.1,-2.7,-3.5,-3.7,-3.8,1.2,1.1,0.9,0.7,0.6,0.4,0.1,-0.2,-0.5,-0.8,-1,-1.2,-1.4,-1.5,-2.2,-3.1,-3.5,-3.9,1,1,0.8,0.7,0.5,0.4,0.1,-0.1,-0.4,-0.6,-0.9,-1.1,-1.3,-1.5,-2.3,-2.9,-3.4,-3.7,0.9,0.9,0.8,0.6,0.5,0.4,0.1,-0.1,-0.3,-0.5,-0.7,-0.9,-1.1,-1.5,-2.4,-2.8,-2.9,-3.1,0.8,0.7,0.7,0.6,0.5,0.3,0.2,0,-0.1,-0.4,-0.5,-0.7,-0.8,-1.3,-1.9,-2.1,-2.4,-2.7,0.7,0.6,0.5,0.5,0.4,0.3,0.2,0,-0.1,-0.3,-0.4,-0.5,-0.7,-1,-1.4,-1.7,-2.2,-2.8,0.6,0.5,0.5,0.4,0.3,0.3,0.2,0,-0.1,-0.2,-0.3,-0.4,-0.5,-0.5,-1.1,-1.7,-1.9,-2.5,0.4,0.4,0.4,0.3,0.3,0.2,0.2,0.1,0,-0.1,-0.3,-0.3,-0.1,0.1,-0.7,-1.3,-1.4,-2.1,0.3,0.3,0.3,0.3,0.2,0.1,0.2,0.1,0,-0.1,-0.2,-0.3,0.3,0.6,-0.2,-0.7,-0.9,-1.6]
  }
};

const design = {
  front: 0,
  tone: { wall: 'e3e2db', wall2: '7c3b30', trim: 'cfcdc4', roof: '3b3e43', base: '2a2b2d', glass: '20242a', door: '1b1c1e' },
  mat: { wall: 'plaster_lime', wall2: 'brick', roof: 'slate', trim: 'wood_painted_lap', base: 'concrete_plain' },
  masses: [
    {
      of: { rect: [-28.2,14.6,12.2,59,-12] },
      h: 8.6,
      floors: 3,
      face: { style: 'cottage', bay: 3.8, w: 0.85, h: 0.42, sillAt: 0.3, frame: '1b1c1e', lights: [2,2], glass: '20242a' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 38, dir: 78, over: 0.12, gableColor: 'e3e2db', color: '3b3e43' },
      faces: { "0": 'blank', "2": 'blank' }
    },
    {
      of: { ring: [[-19,16],[-10.3,16.3],[-10.8,38.2],[-17.3,38.5]] },
      h: 7.4,
      floors: 2,
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'flat', color: '3b3e43' },
      faces: { all: 'blank' }
    },
    {
      of: { ring: [[-10.5,17.2],[-2.7,17.5],[-3.2,42],[-11,41.9]] },
      h: 7.6,
      floors: 2,
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 43, dir: 91, over: 0.12, gableColor: 'e3e2db', color: '3b3e43' }
    },
    {
      of: { rect: [-7.798,44.688,5.9,5.7,1] },
      h: 3.5,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 42, dir: 91, over: 0.12, gableColor: 'e3e2db', color: '3b3e43' }
    },
    {
      of: { ring: [[-2.7,17.6],[3.2,17.8],[3,25.8],[-2.9,25.5]] },
      h: 7.1,
      floors: 2,
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'shed', pitch: 5, down: 0, over: 0.05, color: '6c7074' }
    },
    {
      of: { rect: [5.5,19.5,4.6,4.2,0] },
      h: 5.7,
      floors: 2,
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'shed', pitch: 12, down: 0, over: 0.05, color: '6c7074' }
    },
    {
      of: { ring: [[-10.4,7.4],[9.9,7.5],[9.8,17.6],[-10.5,17.2]] },
      h: 6.9,
      floors: 2,
      face: { style: 'cottage', bay: 3.8, w: 0.85, h: 0.42, sillAt: 0.3, frame: '1b1c1e', lights: [2,2], glass: '20242a' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.12, gableColor: 'e3e2db', color: '3b3e43' }
    },
    {
      of: { rect: [-0.05,0.025,20.1,14.75,0] },
      h: 6.4,
      floors: 2,
      face: { style: 'cottage', bay: 3.8, w: 0.85, h: 0.42, sillAt: 0.3, frame: '1b1c1e', lights: [2,2], glass: '20242a' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 30, dir: 0, over: 0.12, gableColor: 'e3e2db', color: '3b3e43' }
    },
    {
      of: { rect: [-14.85,5.05,9.3,21.7,0] },
      h: 6,
      floors: 2,
      face: { style: 'cottage', bay: 3.8, w: 0.85, h: 0.42, sillAt: 0.3, frame: '1b1c1e', lights: [2,2], glass: '20242a' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 33, dir: 90, over: 0.12, gableColor: 'e3e2db', color: '3b3e43' }
    },
    {
      of: { ring: [[0.7,-9.7],[-9.6,-6.3],[-11.8,-12.5],[-1.8,-16.4]] },
      h: 3.6,
      floors: 1,
      face: { style: 'cottage', bay: 3.8, w: 0.85, h: 0.42, sillAt: 0.3, frame: '1b1c1e', lights: [2,2], glass: '20242a' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 34, dir: -19, over: 0.12, gableColor: 'e3e2db', color: '3b3e43' }
    },
    {
      of: { ring: [[0.3,-33.3],[-6.9,-30.6],[0.7,-9.7],[7.8,-11.7]] },
      h: 4.6,
      floors: 1,
      face: { style: 'cottage', bay: 3.8, w: 0.85, h: 0.42, sillAt: 0.3, frame: '1b1c1e', lights: [2,2], glass: '20242a' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 34, dir: 70, over: 0.12, gableColor: 'e3e2db', color: '3b3e43' }
    },
    {
      of: { ring: [[10.9,-31.9],[1.8,-29.1],[7.9,-11.6],[16.1,-14.6]] },
      h: 4.6,
      floors: 1,
      face: { style: 'cottage', bay: 3.8, w: 0.85, h: 0.42, sillAt: 0.3, frame: '1b1c1e', lights: [2,2], glass: '20242a' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 32, dir: 71, over: 0.12, gableColor: 'e3e2db', color: '3b3e43' }
    },
    {
      of: { rect: [-24.6,-30.4,26.7,7.5,-9.7] },
      h: 4.7,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 5,
        w: 0.85,
        h: 0.42,
        sillAt: 0.3,
        frame: '2f4f45',
        lights: [2,2],
        glass: '20242a',
        rows: {
          "0": { style: 'cottage', bay: 3.8, w: 0.85, h: 0.42, sillAt: 0.3, frame: '2f4f45', lights: [2,2], glass: '20242a', n: 2 }
        }
      },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 40, dir: -9.7, over: 0.12, gableColor: 'e3e2db', color: '3b3e43' }
    },
    {
      of: { rect: [-34.751,-24.201,3.7,1.6,-9.7] },
      h: 4.7,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 42, dir: 80.3, over: 0.12, gableColor: 'e3e2db', color: '3b3e43' },
      faces: {  }
    },
    {
      of: { rect: [-4.225,-58.3,4.95,34.6,0] },
      h: 5,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.12, gableColor: 'e3e2db', color: '3b3e43' },
      faces: {
        "0": { style: 'cottage', bay: 3.8, w: 0.85, h: 0.42, sillAt: 0.3, frame: '1b1c1e', lights: [2,2], glass: '20242a', n: 1 },
        "2": { style: 'cottage', bay: 3.8, w: 0.85, h: 0.42, sillAt: 0.3, frame: '1b1c1e', lights: [2,2], glass: '20242a', n: 1 }
      }
    },
    {
      of: { rect: [1.775,-55.3,6.95,40.6,0] },
      h: 6,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.12, gableColor: 'e3e2db', color: '3b3e43' },
      faces: {
        "0": { style: 'cottage', bay: 3.8, w: 0.85, h: 0.42, sillAt: 0.3, frame: '1b1c1e', lights: [2,2], glass: '20242a', n: 1 },
        "2": { style: 'cottage', bay: 3.8, w: 0.85, h: 0.42, sillAt: 0.3, frame: '1b1c1e', lights: [2,2], glass: '20242a', n: 1 }
      }
    },
    {
      of: { rect: [9.25,-59.6,7.9,49,0] },
      h: 6.8,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.12, gableColor: 'e3e2db', color: '3b3e43' },
      faces: {
        "0": { style: 'cottage', bay: 3.8, w: 0.85, h: 0.42, sillAt: 0.3, frame: '1b1c1e', lights: [2,2], glass: '20242a', n: 1 },
        "2": { style: 'cottage', bay: 3.8, w: 0.85, h: 0.42, sillAt: 0.3, frame: '1b1c1e', lights: [2,2], glass: '20242a', n: 1 }
      }
    },
    {
      of: { rect: [18,-59.7,9.4,49,0] },
      h: 7,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.12, gableColor: 'e3e2db', color: '3b3e43' },
      faces: {
        "0": { style: 'cottage', bay: 3.8, w: 0.85, h: 0.42, sillAt: 0.3, frame: '1b1c1e', lights: [2,2], glass: '20242a', n: 1 },
        "2": { style: 'cottage', bay: 3.8, w: 0.85, h: 0.42, sillAt: 0.3, frame: '1b1c1e', lights: [2,2], glass: '20242a', n: 1 }
      }
    },
    {
      of: { rect: [26.05,-66.3,6.5,36,0] },
      h: 7.8,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.12, gableColor: 'e3e2db', color: '3b3e43' },
      faces: {
        "0": { style: 'cottage', bay: 3.8, w: 0.85, h: 0.42, sillAt: 0.3, frame: '1b1c1e', lights: [2,2], glass: '20242a', n: 1 },
        "2": { style: 'cottage', bay: 3.8, w: 0.85, h: 0.42, sillAt: 0.3, frame: '1b1c1e', lights: [2,2], glass: '20242a', n: 1 }
      }
    },
    {
      of: { ring: [[25,-17],[36.7,-21],[46.5,8],[34.7,12]] },
      h: 3.3,
      floors: 1,
      face: { style: 'cottage', bay: 3.8, w: 0.85, h: 0.42, sillAt: 0.3, frame: '1b1c1e', lights: [2,2], glass: '20242a' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 24, dir: 71, over: 0.12, gableColor: 'e3e2db', color: '6c7074' }
    },
    {
      of: { ring: [[22.2,1],[30.2,-1.6],[35,13.2],[27,15.8]] },
      h: 3,
      floors: 1,
      face: { style: 'cottage', bay: 3.8, w: 0.85, h: 0.42, sillAt: 0.3, frame: '1b1c1e', lights: [2,2], glass: '20242a' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 26, dir: 71, over: 0.12, gableColor: 'e3e2db', color: '6c7074' }
    },
    {
      of: { ring: [[13.9,6.6],[22.9,3.6],[27,15.9],[18,18.8]] },
      h: 3.2,
      floors: 1,
      face: { style: 'cottage', bay: 3.8, w: 0.85, h: 0.42, sillAt: 0.3, frame: '1b1c1e', lights: [2,2], glass: '20242a' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 28, dir: 71, over: 0.12, gableColor: 'e3e2db', color: '6c7074' }
    },
    {
      of: { rect: [43.014,-42.559,20,6.9,48] },
      h: 3.4,
      floors: 1,
      face: { style: 'cottage', bay: 3.8, w: 0.85, h: 0.42, sillAt: 0.3, frame: '1b1c1e', lights: [2,2], glass: '20242a' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 32, dir: 48, over: 0.12, gableColor: 'e3e2db', color: '6c7074' }
    },
    {
      of: { rect: [37.871,-37.928,20,6.86,48] },
      h: 3.4,
      floors: 1,
      face: { style: 'cottage', bay: 3.8, w: 0.85, h: 0.42, sillAt: 0.3, frame: '1b1c1e', lights: [2,2], glass: '20242a' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 32, dir: 48, over: 0.12, gableColor: 'e3e2db', color: '6c7074' }
    },
    {
      of: { ring: [[53.9,-29.8],[63,-28.6],[62.7,-25.1],[53.6,-26.4]] },
      h: 2.8,
      floors: 1,
      face: { style: 'cottage', bay: 3.8, w: 0.85, h: 0.42, sillAt: 0.3, frame: '1b1c1e', lights: [2,2], glass: '20242a' },
      cornice: 'none',
      base: false,
      roof: { type: 'flat', parapet: 0.2, color: '6c7074' }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 2.4,
      y: 1.7,
      w: 0.9,
      h: 1.15,
      frame: '1b1c1e',
      head: 'flat',
      surround: 'none',
      lights: [2,2],
      glass: '20242a'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 2.4,
      y: 4.1,
      w: 0.9,
      h: 1.15,
      frame: '1b1c1e',
      head: 'flat',
      surround: 'none',
      lights: [2,2],
      glass: '20242a'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 2.4,
      y: 6.8,
      w: 0.9,
      h: 1.15,
      frame: '1b1c1e',
      head: 'flat',
      surround: 'none',
      lights: [2,2],
      glass: '20242a'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 6.1,
      y: 1.7,
      w: 1.7,
      h: 0.8,
      frame: '1b1c1e',
      head: 'flat',
      surround: 'none',
      lights: [2,2],
      glass: '20242a'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 6.1,
      y: 4.1,
      w: 1.15,
      h: 1.35,
      frame: '1b1c1e',
      head: 'flat',
      surround: 'none',
      lights: [2,2],
      glass: '20242a'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 6.1,
      y: 6.5,
      w: 1.15,
      h: 1.95,
      frame: '1b1c1e',
      head: 'flat',
      surround: 'none',
      lights: [2,2],
      glass: '20242a'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 9.8,
      y: 1.7,
      w: 0.9,
      h: 1.15,
      frame: '1b1c1e',
      head: 'flat',
      surround: 'none',
      lights: [2,2],
      glass: '20242a'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 9.8,
      y: 4.1,
      w: 0.9,
      h: 1.15,
      frame: '1b1c1e',
      head: 'flat',
      surround: 'none',
      lights: [2,2],
      glass: '20242a'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 9.8,
      y: 6.8,
      w: 0.9,
      h: 1.15,
      frame: '1b1c1e',
      head: 'flat',
      surround: 'none',
      lights: [2,2],
      glass: '20242a'
    },
    { t: 'box', at: [-22.067,9.7,43.455], size: [2.5,1.35,0.14], color: 'c9c8c1', deg: -12, slot: 'trim', near: 1 },
    { t: 'box', at: [-22.056,9.86,43.504], size: [2.18,1.03,0.14], color: 'e3e2db', deg: -12, slot: 'trim', near: 2 },
    {
      t: 'turned',
      at: [-14,34.6],
      layers: [[7.36,4.525],[8.92,3.507],[10.584,2.407],[12.56,1.414]],
      color: '33353a',
      n: 4,
      deg: 45,
      slot: 'roof'
    },
    {
      t: 'rods',
      color: '55585c',
      lines: [
        [[-17.086,7.41,31.29],[-16.392,8.97,32.035],0.09],
        [[-16.392,8.97,32.035],[-15.642,10.634,32.84],0.09],
        [[-15.642,10.634,32.84],[-14.964,12.61,33.566],0.09],
        [[-10.69,7.41,31.514],[-11.435,8.97,32.208],0.09],
        [[-11.435,8.97,32.208],[-12.24,10.634,32.958],0.09],
        [[-12.24,10.634,32.958],[-12.966,12.61,33.636],0.09],
        [[-10.914,7.41,37.91],[-11.608,8.97,37.165],0.09],
        [[-11.608,8.97,37.165],[-12.358,10.634,36.36],0.09],
        [[-12.358,10.634,36.36],[-13.036,12.61,35.634],0.09],
        [[-17.31,7.41,37.686],[-16.565,8.97,36.992],0.09],
        [[-16.565,8.97,36.992],[-15.76,10.634,36.242],0.09],
        [[-15.76,10.634,36.242],[-15.034,12.61,35.564],0.09]
      ],
      near: 2
    },
    {
      t: 'turned',
      at: [-14,34.6],
      layers: [[12.56,1.3293607486307093],[14.285,1.3293607486307093]],
      color: 'cfcdc4',
      n: 4,
      deg: 45,
      slot: 'trim'
    },
    {
      t: 'boxes',
      color: '4a4b4c',
      at: [[-14,12.905000000000001,34.6,2.02,0.09,2.02,2],[-14,13.307500000000001,34.6,2.02,0.09,2.02,2],[-14,13.71,34.6,2.02,0.09,2.02,2],[-14,14.055,34.6,2.02,0.09,2.02,2]],
      near: 2
    },
    {
      t: 'turned',
      at: [-14,34.6],
      layers: [[14.285,2.291025971044414],[14.469000000000001,2.291025971044414],[14.86,1.3010764773832475],[15.55,0.5656854249492381],[16.125,0.12]],
      color: '2b2d31',
      n: 4,
      deg: 45,
      slot: 'roof'
    },
    { t: 'rods', color: 'cfcdc4', lines: [[[-14,16.01,34.6],[-14,17.505,34.6],0.06]], near: 1 },
    { t: 'turned', at: [-14,34.6], layers: [[16.355,0.06],[16.585,0.22],[16.815,0.06]], color: 'cfcdc4', n: 6, near: 2 },
    {
      t: 'turned',
      at: [-14.6,22.6],
      layers: [[7.42,5.798],[9.1,4.398],[10.892,2.865],[13.02,1.414]],
      color: '33353a',
      n: 4,
      deg: 45,
      slot: 'roof'
    },
    {
      t: 'rods',
      color: '55585c',
      lines: [
        [[-18.554,7.47,18.359],[-17.6,9.15,19.383],0.09],
        [[-17.6,9.15,19.383],[-16.554,10.942,20.505],0.09],
        [[-16.554,10.942,20.505],[-15.564,13.07,21.566],0.09],
        [[-10.359,7.47,18.646],[-11.383,9.15,19.6],0.09],
        [[-11.383,9.15,19.6],[-12.505,10.942,20.646],0.09],
        [[-12.505,10.942,20.646],[-13.566,13.07,21.636],0.09],
        [[-10.646,7.47,26.841],[-11.6,9.15,25.817],0.09],
        [[-11.6,9.15,25.817],[-12.646,10.942,24.695],0.09],
        [[-12.646,10.942,24.695],[-13.636,13.07,23.634],0.09],
        [[-18.841,7.47,26.554],[-17.817,9.15,25.6],0.09],
        [[-17.817,9.15,25.6],[-16.695,10.942,24.554],0.09],
        [[-16.695,10.942,24.554],[-15.634,13.07,23.564],0.09]
      ],
      near: 2
    },
    {
      t: 'turned',
      at: [-14.6,22.6],
      layers: [[13.02,1.3293607486307093],[14.594999999999999,1.3293607486307093]],
      color: 'cfcdc4',
      n: 4,
      deg: 45,
      slot: 'trim'
    },
    {
      t: 'boxes',
      color: '4a4b4c',
      at: [[-14.6,13.334999999999999,22.6,2.02,0.09,2.02,2],[-14.6,13.7025,22.6,2.02,0.09,2.02,2],[-14.6,14.07,22.6,2.02,0.09,2.02,2],[-14.6,14.385,22.6,2.02,0.09,2.02,2]],
      near: 2
    },
    {
      t: 'turned',
      at: [-14.6,22.6],
      layers: [[14.594999999999999,2.291025971044414],[14.763,2.291025971044414],[15.12,1.3010764773832475],[15.75,0.5656854249492381],[16.275,0.12]],
      color: '2b2d31',
      n: 4,
      deg: 45,
      slot: 'roof'
    },
    { t: 'rods', color: 'cfcdc4', lines: [[[-14.6,16.17,22.6],[-14.6,17.535,22.6],0.06]], near: 1 },
    {
      t: 'turned',
      at: [-14.6,22.6],
      layers: [[16.485,0.06],[16.695,0.22],[16.905,0.06]],
      color: 'cfcdc4',
      n: 6,
      near: 2
    },
    {
      t: 'window',
      x: 3.2,
      y: 5.6,
      w: 0.9,
      h: 1,
      frame: '1b1c1e',
      head: 'flat',
      surround: 'none',
      lights: [2,2],
      glass: '20242a',
      at: [-14,38.4],
      deg: 1
    },
    { t: 'door', at: [-14,38.4], deg: 1, w: 2.2, h: 1.9, color: '1b1c1e', surround: 'none' },
    {
      t: 'window',
      x: 0,
      y: 7.4,
      w: 0.95,
      h: 1.35,
      frame: '1b1c1e',
      head: 'flat',
      surround: 'none',
      lights: [2,2],
      glass: '20242a',
      at: [-7.05,42],
      deg: 1
    },
    {
      t: 'window',
      x: 0,
      y: 3.4,
      w: 0.9,
      h: 1.3,
      frame: '1b1c1e',
      head: 'flat',
      surround: 'none',
      lights: [2,2],
      glass: '20242a',
      at: [-7.848,47.558],
      deg: 1
    },
    {
      t: 'window',
      x: 0,
      y: 0.7,
      w: 2.6,
      h: 1.1,
      frame: '1b1c1e',
      head: 'flat',
      surround: 'none',
      lights: [2,2],
      glass: '20242a',
      at: [-7.848,47.558],
      deg: 1
    },
    {
      t: 'window',
      mass: 4,
      edge: 0,
      x: 3,
      y: 3.1,
      w: 1.5,
      h: 1.1,
      frame: '1b1c1e',
      head: 'flat',
      surround: 'none',
      lights: [2,2],
      glass: '20242a'
    },
    {
      t: 'window',
      mass: 5,
      edge: 0,
      x: 1.3,
      y: 3.3,
      w: 0.8,
      h: 0.9,
      frame: '1b1c1e',
      head: 'flat',
      surround: 'none',
      lights: [2,2],
      glass: '20242a'
    },
    {
      t: 'window',
      mass: 5,
      edge: 0,
      x: 3.4,
      y: 1.2,
      w: 0.8,
      h: 1,
      frame: '1b1c1e',
      head: 'flat',
      surround: 'none',
      lights: [2,2],
      glass: '20242a'
    },
    { t: 'door', at: [0,25.7], deg: 0, w: 1.2, h: 2.2, color: '1b1c1e', surround: 'none', hood: true },
    { t: 'box', at: [-5,10,0], size: [1.6,1.2,1.2], color: 'c8c7c0', deg: 0, near: 1 },
    { t: 'box', at: [0,10,0], size: [1.6,1.2,1.2], color: 'c8c7c0', deg: 0, near: 1 },
    { t: 'box', at: [5,10,0], size: [1.6,1.2,1.2], color: 'c8c7c0', deg: 0, near: 1 },
    { t: 'door', at: [-34.613,-23.393], y: 2.1, deg: -9.7, w: 1.7, h: 2.5, color: '2f4f45', surround: 'none' },
    { t: 'box', at: [-32.821,0,-22.705], size: [7.2,2.05,1.9], color: 'e3e2db', deg: -9.7, slot: 'wall' },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'e3e2db',
      faces: [
        [[-29.433,2.05,-24.248],[-25.293,0.1,-24.955],[-24.972,0.1,-23.083],[-29.112,2.05,-22.375]],
        [[-29.117,2.05,-22.405],[-29.117,0,-22.405],[-24.977,0,-23.112],[-24.977,0.1,-23.112]]
      ]
    },
    {
      t: 'rods',
      color: '2f4f45',
      lines: [[[-29.121,2.95,-22.424],[-24.981,1,-23.132],0.07],[[-36.218,2.95,-21.211],[-29.121,2.95,-22.424],0.07]],
      near: 1
    },
    { t: 'door', mass: 12, edge: 0, x: 14.5, w: 1.7, h: 2.2, color: '2f4f45', surround: 'none' },
    { t: 'sign', mass: 18, edge: 1, text: 'LAGAVULIN', h: 3, y: 2.6, w: 29, weight: 0.2, gap: 0.42, color: '1b1c1e' },
    { t: 'box', at: [15.4,0,1.8], size: [4.1,4,4.1], color: '7c3b30', slot: 'wall2', deg: 15 },
    { t: 'turned', at: [15.4,1.8], slot: 'wall2', color: '7c3b30', n: 8, layers: [[3.9,2.15],[22.6,1.45]] },
    {
      t: 'turned',
      at: [15.4,1.8],
      slot: 'trim',
      color: '2c2422',
      n: 8,
      layers: [[22.5,1.5],[22.9,1.72],[24,1.72],[24.2,1.5]]
    },
    {
      t: 'turned',
      at: [15.4,1.8],
      slot: 'trim',
      color: '5e2c25',
      n: 8,
      near: 2,
      layers: [[3.7,2.35],[4.3,2.35],[4.5,2.1]]
    },
    { t: 'wall', path: [[-20.5,48],[-19,53],[-2,54.6],[1.6,50.4]], h: 1.55, thick: 0.4, color: 'e3e2db' },
    {
      t: 'sign',
      at: [-10.4,54.06],
      deg: 5.4,
      text: 'LAGAVULIN',
      h: 0.92,
      y: 0.36,
      w: 9.4,
      weight: 0.19,
      gap: 0.4,
      color: '1b1c1e'
    },
    {
      t: 'turned',
      at: [-20.5,48],
      slot: 'wall',
      color: 'e3e2db',
      n: 10,
      near: 1,
      layers: [[0,0.55],[1.8,0.5],[2.2,0.3],[2.35,0.05]]
    },
    {
      t: 'turned',
      at: [1.6,50.4],
      slot: 'wall',
      color: 'e3e2db',
      n: 10,
      near: 1,
      layers: [[0,0.55],[1.8,0.5],[2.2,0.3],[2.35,0.05]]
    }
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

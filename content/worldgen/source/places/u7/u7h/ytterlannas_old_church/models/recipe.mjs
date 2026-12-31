// Ytterlännäs old church: The old church of Ytterlannas: a low medieval stone church plastered white with a red foot band, a tall gray boarded roof with a small dark turret and vane on the ridge, two round-headed windows and a gabled porch with a round doorway.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ytterlannas_old_church',
  title: 'Ytterlännäs old church',
  anchor: [17.70735105,63.00644045],
  heading: 96.00900596,
  description: 'The old church of Ytterlannas: a low medieval stone church plastered white with a red foot band, a tall gray boarded roof with a small dark turret and vane on the ridge, two round-headed windows and a gabled porch with a round doorway.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  tone: { wall: 'e8e4da', trim: '8a3f32', roof: '8c877c', base: '8a3f32', glass: '323a44', door: '2e2420' },
  mat: { wall: 'plaster_lime', roof: 'wood_painted_lap', trim: 'wood_painted_lap', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [2.45,0,9.7,19,0] },
      h: 5,
      floors: 1,
      face: {
        style: 'arched',
        bay: 6.4,
        w: 1.5,
        h: 0.48,
        sillAt: 0.3,
        frame: 'b08a48',
        lights: [3,4],
        surround: 'arch',
        trim: 'd8d2c4',
        rows: {  }
      },
      faces: {
        "0": 'blank',
        "3": {
          style: 'arched',
          bay: 5.6,
          w: 1.5,
          h: 0.48,
          sillAt: 0.3,
          frame: 'b08a48',
          lights: [3,4],
          surround: 'arch',
          trim: 'd8d2c4',
          skip: [0]
        }
      },
      base: { h: 0.45, out: 0.06, color: '8a3f32' },
      cornice: 'simple',
      corniceColor: '4a4038',
      roof: { type: 'gambrel', lower: 2.9, lowerRise: 3.9, upper: 30, dir: 90, over: 0.5, gableColor: 'e8e4da' }
    },
    {
      of: { rect: [-4.8,-7.1,5,5,0] },
      h: 3.4,
      floors: 1,
      face: 'blank',
      base: { h: 0.45, out: 0.06, color: '8a3f32' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 48, dir: 0, over: 0.45, gableColor: 'e8e4da', verge: 'board', color: '6e655c' }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 3, w: 1.5, h: 2.7, head: 'round', surround: 'd8d2c4' },
    { t: 'box', at: [-2.4,0,-9.45], size: [0.28,5,0.28], color: '8a3f32' },
    { t: 'box', at: [7.3,0,-9.45], size: [0.28,5,0.28], color: '8a3f32' },
    { t: 'box', at: [-2.4,0,9.45], size: [0.28,5,0.28], color: '8a3f32' },
    { t: 'box', at: [7.3,0,9.45], size: [0.28,5,0.28], color: '8a3f32' },
    { t: 'box', at: [2.45,10.1,0], size: [2.6,1.9,2.8], color: '4a4038' },
    {
      t: 'boxes',
      at: [[1.12,10.5,-0.75,0.04,1,0.5],[1.12,10.5,0,0.04,1,0.5],[1.12,10.5,0.75,0.04,1,0.5]],
      color: 'b08a48',
      near: 2
    },
    {
      t: 'turned',
      at: [2.45,0],
      layers: [[12,2.1],[12.2,2],[12.9,0.7],[13.2,0.62],[13.5,0.8],[14.2,0.1],[15,0.08]],
      color: '514a44',
      n: 8
    },
    { t: 'finial', at: [2.45,0], y: 14.9, kind: 'vane', h: 1.4, color: '2e2a26' }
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

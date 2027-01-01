// Orta Cami Mosque: The Orta Juma Jami mosque in Bakhchysarai: a white two-storey hall with a red tiled hip roof on deep eaves, ogee-headed windows in white frames and a single slender white minaret with a gallery and dark pointed cap.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'orta_cami_mosque',
  title: 'Orta Cami Mosque',
  anchor: [33.87721463,44.74980753],
  heading: 9.86580694,
  description: 'The Orta Juma Jami mosque in Bakhchysarai: a white two-storey hall with a red tiled hip roof on deep eaves, ogee-headed windows in white frames and a single slender white minaret with a gallery and dark pointed cap.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-9.66,11.33],[8.92,11.77],[9.4,-5.32],[3.99,-5.46],[4.02,-11.49],[-9.82,-11.88]]}],
  parts: [],
  ground: {
    x: -14.9,
    z: -17,
    step: 6,
    nx: 6,
    h: [1.2,1.6,2,2.8,3.6,4,0.7,1.1,1.4,2.2,3,3.5,0.2,0.4,0.5,1.3,2.3,3,-0.3,-0.3,-0.3,0.4,1.6,2.5,-0.9,-0.9,-0.8,-0.1,0.8,1.6,-1.8,-1.5,-1.1,-0.4,0.1,0.6,-2.6,-2.3,-1.5,-0.8,-0.4,0]
  }
};

const design = {
  tone: { wall: 'e8e4da', trim: 'f6f3ec', roof: 'a4503a', base: 'a89c88', glass: '322c2a', door: '5a3222' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'plaster_lime' },
  masses: [
    {
      of: 'plan',
      h: 7,
      floors: [3.2,3.8],
      face: {
        style: 'arched',
        bay: 2.6,
        w: 1.1,
        h: 0.62,
        sillAt: 0.18,
        head: 'ogee',
        surround: 'arch',
        frame: '6a4434',
        trim: 'fbf9f4',
        rows: { "0": { head: 'segment', h: 0.45, w: 0.9 } }
      },
      base: { h: 0.9, out: 0.15 },
      cornice: 'eaves',
      corniceColor: '7a4a30',
      corniceScale: 1.4,
      roof: { type: 'hip', pitch: 25, over: 1.1 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 4, w: 1.6, h: 2.6, head: 'round', surround: 'arch' },
    {
      t: 'turned',
      at: [6.8,-8.8],
      n: 4,
      deg: 45,
      slot: 'wall',
      color: 'e8e4da',
      layers: [[0,2.4041630560342617],[6,2.3334523779156067]]
    },
    {
      t: 'turned',
      at: [6.8,-8.8],
      n: 12,
      deg: 15,
      slot: 'wall',
      color: 'e8e4da',
      layers: [[6,1.45],[8,1.05],[19.6,0.95]]
    },
    {
      t: 'turned',
      at: [6.8,-8.8],
      n: 12,
      deg: 15,
      slot: 'trim',
      color: 'd8d2c4',
      layers: [[19.6,1],[20.8,1.75],[21,1.75]]
    },
    { t: 'turned', at: [6.8,-8.8], n: 12, deg: 15, slot: 'trim', color: 'e8e4da', layers: [[21,1.7],[22.1,1.7]] },
    { t: 'turned', at: [6.8,-8.8], n: 12, deg: 15, slot: 'wall', color: 'e8e4da', layers: [[22.1,0.85],[25.6,0.82]] },
    {
      t: 'turned',
      at: [6.8,-8.8],
      n: 12,
      deg: 15,
      slot: 'roof2',
      color: '34383c',
      layers: [[25.6,1.05],[25.9,1],[32,0.05]]
    },
    { t: 'finial', at: [6.8,32,-8.8], h: 1.4, kind: 'crescent' }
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

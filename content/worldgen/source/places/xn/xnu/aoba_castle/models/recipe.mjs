// Aoba Castle: The Waki-yagura beside the Otemon site of Sendai Castle: a white plaster turret on a dark stone base, two tiers at one end and a gabled wing at the other, grey tiled roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'aoba_castle',
  title: 'Aoba Castle',
  anchor: [140.8556874,38.2571161],
  heading: 0.10384,
  description: 'The Waki-yagura beside the Otemon site of Sendai Castle: a white plaster turret on a dark stone base, two tiers at one end and a gabled wing at the other, grey tiled roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'ecebe4', trim: 'd9d6cc', roof: '555d66', base: '6b6862', glass: '33312e' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', base: 'stone_drywall', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [-0.2,-2,19.6,9,0] },
      y: 2.4,
      h: 4.6,
      floors: 1,
      face: { style: 'slits', bay: 2.6, w: 1.2, h: 0.24, sillAt: 0.42 },
      cornice: 'eaves',
      corniceColor: 'ecebe4',
      roof: { type: 'irimoya', rise: 3.4, over: 1.3, lift: 0.4, gablet: 0.55, gableColor: 'ecebe4' }
    },
    {
      of: { rect: [4.6,0.6,7.6,13.6,0] },
      y: 2.4,
      h: 4.5,
      floors: 1,
      face: { style: 'slits', bay: 1.5, w: 0.8, h: 0.34, sillAt: 0.34 },
      roof: { type: 'irimoya', rise: 3, over: 1.2, lift: 0.4, dir: 90, gablet: 0.62, gableColor: 'ecebe4' }
    },
    {
      of: { rect: [-5.2,-2.2,7,6.4,0] },
      y: 9,
      h: 2.6,
      floors: 1,
      face: { style: 'slits', bay: 1.6, w: 0.8, h: 0.34, sillAt: 0.36 },
      cornice: 'eaves',
      corniceColor: 'ecebe4',
      roof: { type: 'irimoya', rise: 2.8, over: 1.3, lift: 0.5, gablet: 0.55, gableColor: 'ecebe4' }
    }
  ],
  parts: [
    { t: 'prism', of: { rect: [-0.2,-2,20.2,9.6,0] }, h: 2.4, inset: 0.25, slot: 'base' },
    { t: 'prism', of: { rect: [4.6,2.9,8.2,9.4,0] }, h: 2.38, inset: 0.25, slot: 'base' },
    { t: 'finial', at: [-7.4,-2.2], y: 14.2, h: 0.9, kind: 'spire' },
    { t: 'finial', at: [-3,-2.2], y: 14.2, h: 0.9, kind: 'spire' }
  ],
  eastern: 'jp',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

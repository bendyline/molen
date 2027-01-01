// Eski Dürbe: The Old Durbe in Bakhchysarai: a square limestone tomb chamber with a pale metal dome, and in front of it an unroofed forecourt pierced by pointed arches.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'eski_durbe',
  title: 'Eski Dürbe',
  anchor: [33.8849621,44.7474243],
  heading: -90,
  description: 'The Old Durbe in Bakhchysarai: a square limestone tomb chamber with a pale metal dome, and in front of it an unroofed forecourt pierced by pointed arches.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  masses: [
    {
      of: { rect: [-3.85,0,9.6,9.4] },
      h: 6.2,
      face: {
        style: 'lancet',
        n: 2,
        w: 0.75,
        h: 1.4,
        head: 'pointed',
        surround: 'arch',
        sillAt: 0.5,
        glass: '241f1a',
        frame: 'cfc4a8'
      },
      faces: { "1": 'blank' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.25 }
    }
  ],
  parts: [
    {
      t: 'cupola',
      at: [-3.85,0],
      y: 6.2,
      r: 3.7,
      drum: 1.5,
      rise: 3,
      shape: 'dome',
      n: 8,
      wins: 0,
      columns: 0,
      ribs: 0,
      lantern: false,
      dome: 'b9c0c4',
      color: 'c2b596'
    },
    {
      t: 'wall',
      path: [[0.9,4.45],[8,4.45],[8,-4.45],[0.9,-4.45]],
      h: 4.9,
      thick: 0.6,
      color: 'c2b596',
      ragged: 0.03,
      holes: [
        { edge: 0, n: 2, bay: 2.9, w: 1.8, h: 2.7, sill: 1.15, head: 'pointed' },
        { edge: 1, n: 3, bay: 2.75, w: 1.8, h: 2.7, sill: 1.15, head: 'pointed' },
        { edge: 2, n: 2, bay: 2.9, w: 1.8, h: 2.7, sill: 1.15, head: 'pointed' }
      ]
    }
  ],
  tone: { wall: 'c2b596', trim: 'cfc4a8', base: 'a99e85', roof: '8f8a7c', glass: '241f1a', door: '4a3a2a', metal: 'b9c0c4' },
  mat: { wall: 'stone_limestone', trim: 'stone_limestone', base: 'stone_limestone', roof: 'metal_painted' },
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

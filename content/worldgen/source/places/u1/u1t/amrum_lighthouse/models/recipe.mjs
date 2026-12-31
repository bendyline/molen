// Amrum Lighthouse: Amrum Lighthouse on its dune: a tall red tower with two white bands, a corbelled gallery and a dark lantern with a red conical cap.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'amrum_lighthouse',
  title: 'Amrum Lighthouse',
  anchor: [8.354708,54.6311708],
  heading: -45,
  description: 'Amrum Lighthouse on its dune: a tall red tower with two white bands, a corbelled gallery and a dark lantern with a red conical cap.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'a62d2a', trim: 'e8e6de', roof: '5f6468', base: 'aaa598', glass: '303c45', door: '7c2320' },
  mat: { wall: 'brick', trim: 'metal_painted', roof: 'slate', base: 'stone_granite' },
  masses: [],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 34.8,
      r: 4.75,
      top: 2.7,
      curve: 0.25,
      color: 'a62d2a',
      marks: [[9.2,15.8,"eeede8"],[21.2,27.6,"eeede8"]],
      door: { deg: 0, w: 1.3, h: 2.6 },
      windows: { n: 5, deg: 0, from: 5, to: 31, w: 0.6, h: 1.1, frame: 'e8e6de' },
      gallery: { out: 1, style: 'corbel', color: '23262a', deck: '7c2320' },
      watch: { r: 2.2, h: 2.4, out: 0.45, color: 'a62d2a' },
      lantern: {
        r: 1.75,
        h: 2.4,
        sill: 0.35,
        n: 12,
        color: '23262a',
        roof: 'a62d2a',
        top: 'cone',
        rise: 1.4,
        vane: true,
        ball: 0.3
      }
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

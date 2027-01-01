// Thomas Viaduct: Thomas Viaduct: eight round granite arches on a curve, with a flat buttress on every pier.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'thomas_viaduct',
  title: 'Thomas Viaduct',
  anchor: [-76.713171,39.22146904],
  heading: 102.43956,
  description: 'Thomas Viaduct: eight round granite arches on a curve, with a flat buttress on every pier.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones. The deck is fitted to the published ground at both banks; its true level was not measured."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  cornice: 'none',
  tone: { base: '80705f', wall: '80705f', trim: '8f8070' },
  mat: { base: 'stone_granite', wall: 'stone_granite', trim: 'stone_granite' },
  profile: [[-104.452,0,0],[-85.697,0,6.103],[-49.264,0,13.427],[-19.983,0,16.184],[11.797,0,16.342],[45.1,0,14.117],[79.709,0,8.53],[104.452,0,0]],
  masses: [],
  parts: [
    {
      t: 'archbridge',
      path: [[-104.452,0,0],[-85.697,0,6.103],[-49.264,0,13.427],[-19.983,0,16.184],[11.797,0,16.342],[45.1,0,14.117],[79.709,0,8.53],[104.452,0,0]],
      w: 7.92,
      drop: 22,
      spans: [[-80.5,17.7,8.9,2.4],[-57.5,17.7,8.9,2.4],[-34.5,17.7,8.9,2.4],[-11.5,17.7,8.9,2.4],[11.5,17.7,8.9,2.4],[34.5,17.7,8.9,2.4],[57.5,17.7,8.9,2.4],[80.5,17.7,8.9,2.4]],
      ring: 0.75,
      course: { h: 0.4, out: 0.3 },
      pilasters: { out: 0.9, share: 0.75, top: 0.3 },
      cutwaters: 5,
      parapet: { style: 'rail', h: 1.1, bars: [0.5,1], every: 3, color: '4b4c4a' },
      deck: '6f675d',
      tracks: 2
    }
  ],
  bury: 2.5,
  raise: { by: [0.1, -0.010531, 0], foot: -22, top: -1.5 }
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

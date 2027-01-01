// Heinz Nixdorf MuseumsForum: The Heinz Nixdorf MuseumsForum in Paderborn: a five-storey office block banded all round with bronze-tinted glass and dark spandrels under a dark flat roof edge, with the tall HNF letter pillar in the forecourt.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'heinz_nixdorf_museumsforum',
  title: 'Heinz Nixdorf MuseumsForum',
  anchor: [8.73561998,51.73133856],
  heading: 36.87,
  description: 'The Heinz Nixdorf MuseumsForum in Paderborn: a five-storey office block banded all round with bronze-tinted glass and dark spandrels under a dark flat roof edge, with the tall HNF letter pillar in the forecourt.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-12.17,27.29],[33.66,27.37],[33.73,-24.01],[33.55,-27.34],[-21.05,-27.08],[-20.97,-24.82],[-33.28,-25.53],[-33.51,-5.48],[-33.47,26.63]]
    }
  ],
  parts: []
};

const design = {
  front: 7,
  tone: { wall: '3c372f', trim: '2c2925', base: '8d8a82', roof: '55534e', glass: '9a8350', door: '2a2622' },
  mat: { wall: 'metal_painted', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 20,
      floors: 5,
      base: { h: 0.5 },
      courses: false,
      cornice: 'none',
      face: { style: 'ribbon', h: 0.55, sillAt: 0.25, glass: 'a48a52', frame: '4a4234' },
      roof: { type: 'flat', parapet: 0.4, coping: '262422' }
    },
    { of: 'plan', grow: -12, y: 20, h: 2.4, floors: 1, face: 'blank', cornice: 'none', roof: { type: 'flat' } }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [3.4,7.4,11.4,15.4], h: 0.7, out: 0.55, color: '332f29' },
    { t: 'bands', mass: 0, ys: [19.3], h: 1.1, out: 1.6, color: '262422' },
    { t: 'door', edge: 7, w: 5, h: 3.2, color: '1c1a18' },
    { t: 'box', at: [-44,0,13], size: [2.4,19,2.4], color: 'b9b7b0' },
    { t: 'sign', at: [-45.26,13], deg: 90, y: 15.2, h: 2, text: 'H', color: '2e2d2a' },
    { t: 'sign', at: [-44,14.26], deg: 0, y: 15.2, h: 2, text: 'H', color: '2e2d2a' },
    { t: 'sign', at: [-45.26,13], deg: 90, y: 12, h: 2, text: 'N', color: '2e2d2a' },
    { t: 'sign', at: [-44,14.26], deg: 0, y: 12, h: 2, text: 'N', color: '2e2d2a' },
    { t: 'sign', at: [-45.26,13], deg: 90, y: 8.8, h: 2, text: 'F', color: '2e2d2a' },
    { t: 'sign', at: [-44,14.26], deg: 0, y: 8.8, h: 2, text: 'F', color: '2e2d2a' },
    { t: 'box', at: [-41,0,-4], size: [6,0.7,13], color: 'a6a29a' },
    { t: 'box', at: [-41,0.7,-4], size: [3.4,0.7,8], color: 'dfe4e6' }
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

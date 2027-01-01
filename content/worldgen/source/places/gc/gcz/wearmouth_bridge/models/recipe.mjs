// Wearmouth Bridge: Wearmouth Bridge: a green steel arch with latticed ribs that rise through the deck of the A183.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wearmouth_bridge',
  title: 'Wearmouth Bridge',
  anchor: [-1.38298874,54.90993712],
  heading: 83.35848,
  description: 'Wearmouth Bridge: a green steel arch with latticed ribs that rise through the deck of the A183.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones. The deck is fitted to the published ground at both banks; its true level was not measured."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  cornice: 'none',
  ground: false,
  tone: { base: '9b8d78', wall: '9b8d78', trim: '2f5f4c' },
  mat: { base: 'stone_granite', wall: 'stone_granite', trim: 'concrete_plain' },
  profile: [[-73.493,0,0],[0,0.9,0],[73.493,0,0]],
  masses: [],
  parts: [
    {
      t: 'deck',
      path: [[-73.493,0,0],[0,0.9,0],[73.493,0,0]],
      w: 26,
      thick: 0.5,
      walk: 4.4,
      lanes: 4,
      lamps: { every: 28, h: 8 },
      color: '3a6b57',
      deck: '5f6063',
      walkColor: '94705f',
      girders: { n: 4, h: 1.7, w: 0.35, in: 0.4, color: '3a6b57' },
      piers: [
        { x: -55, w: 5, d: 24, foot: -24, cap: { h: 1.2, out: 0.5 }, color: '94866f' },
        { x: 67, w: 5, d: 24, foot: -24, cap: { h: 1.2, out: 0.5 }, color: '94866f' }
      ],
      parapet: { style: 'rail', h: 1.4, bars: [0.15,0.4,0.65,1], every: 2, color: '3a6b57' }
    },
    {
      t: 'truss',
      from: [-51,-14,-8.9],
      to: [63,-14,-8.9],
      h: 5.4,
      sag: 34,
      camber: 36.5,
      bays: 22,
      type: 'x',
      r: 0.42,
      web: 0.16,
      color: '3a6b57'
    },
    {
      t: 'cable',
      from: [-51,-14,-8.9],
      to: [63,-14,-8.9],
      sag: -34,
      r: 0.2,
      color: '3a6b57',
      hang: { every: 5.2, y: [0,0.4], r: 0.11, color: '3a6b57' }
    },
    {
      t: 'truss',
      from: [-51,-14,8.9],
      to: [63,-14,8.9],
      h: 5.4,
      sag: 34,
      camber: 36.5,
      bays: 22,
      type: 'x',
      r: 0.42,
      web: 0.16,
      color: '3a6b57'
    },
    {
      t: 'cable',
      from: [-51,-14,8.9],
      to: [63,-14,8.9],
      sag: -34,
      r: 0.2,
      color: '3a6b57',
      hang: { every: 5.2, y: [0,0.4], r: 0.11, color: '3a6b57' }
    },
    {
      t: 'truss',
      from: [-16,22.462634656817485,-8.2],
      to: [-16,22.462634656817485,8.2],
      h: -3,
      bays: 4,
      type: 'x',
      r: 0.2,
      web: 0.1,
      color: '3a6b57'
    },
    { t: 'truss', from: [6,27.9,-8.2], to: [6,27.9,8.2], h: -3, bays: 4, type: 'x', r: 0.2, web: 0.1, color: '3a6b57' },
    {
      t: 'truss',
      from: [28,22.462634656817485,-8.2],
      to: [28,22.462634656817485,8.2],
      h: -3,
      bays: 4,
      type: 'x',
      r: 0.2,
      web: 0.1,
      color: '3a6b57'
    }
  ],
  bury: 0.9,
  raise: { by: [0.35, 0.025172, 0], foot: -24, top: -2 }
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

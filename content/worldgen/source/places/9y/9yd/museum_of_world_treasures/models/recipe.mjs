// Museum of World Treasures: The Museum of World Treasures in Old Town Wichita: a three-storey red brick warehouse with rows of paired segment-arched windows in green frames, a wide central window, large metal letters spelling the museum's name across the top floor, long banners and a dark steel-framed roof canopy above the parapet.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_of_world_treasures',
  title: 'Museum of World Treasures',
  anchor: [-97.32789482,37.68706971],
  heading: 0,
  description: 'The Museum of World Treasures in Old Town Wichita: a three-storey red brick warehouse with rows of paired segment-arched windows in green frames, a wide central window, large metal letters spelling the museum\'s name across the top floor, long banners and a dark steel-framed roof canopy above the parapet.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-21.45,15.55],[21.55,15.32],[21.31,-14.69],[7.85,-14.46],[7.85,-16.11],[-7.75,-15.87],[-7.75,-14.69],[-21.69,-14.69]]
    }
  ],
  parts: []
};

const design = {
  front: 1,
  ground: false,
  tone: { wall: '955344', trim: 'b8a890', roof: '6a6460', base: '7a5044', glass: '3c5468', door: '2f4438' },
  mat: { wall: 'brick', roof: 'membrane', trim: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 13.2,
      floors: [4.6,4,4],
      face: { style: 'arched', head: 'segment', bay: 3.6, w: 1.3, h: 0.56, frame: '2f4438', trim: '7a4034' },
      faces: { "1": 'blank' },
      base: { h: 0.7, color: '7a5044' },
      courses: [1],
      cornice: 'corbel',
      corniceColor: '844a3c',
      roof: { type: 'flat', parapet: 0.7, coping: true }
    },
    {
      of: { rect: [14.45,0.25,12.899999999999999,22.5,0] },
      y: 13.2,
      h: 2.4,
      face: { style: 'curtain', bay: 2, frame: '34383a', trim: '34383a' },
      base: false,
      cornice: 'none',
      roof: { type: 'shed', rise: 1, down: 180, over: 1.4, color: '46504c' }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 3.8000000000000007,
      y: 5.3,
      w: 1.35,
      h: 2.3,
      head: 'segment',
      surround: 'arch',
      lights: [2,3],
      frame: '2f4438',
      trim: '7a4034'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 3.8000000000000007,
      y: 9.3,
      w: 1.35,
      h: 2.2,
      head: 'segment',
      surround: 'arch',
      lights: [2,3],
      frame: '2f4438',
      trim: '7a4034'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 6.1,
      y: 5.3,
      w: 1.35,
      h: 2.3,
      head: 'segment',
      surround: 'arch',
      lights: [2,3],
      frame: '2f4438',
      trim: '7a4034'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 6.1,
      y: 9.3,
      w: 1.35,
      h: 2.2,
      head: 'segment',
      surround: 'arch',
      lights: [2,3],
      frame: '2f4438',
      trim: '7a4034'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 9.7,
      y: 5.3,
      w: 1.35,
      h: 2.3,
      head: 'segment',
      surround: 'arch',
      lights: [2,3],
      frame: '2f4438',
      trim: '7a4034'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 9.7,
      y: 9.3,
      w: 1.35,
      h: 2.2,
      head: 'segment',
      surround: 'arch',
      lights: [2,3],
      frame: '2f4438',
      trim: '7a4034'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 12,
      y: 5.3,
      w: 1.35,
      h: 2.3,
      head: 'segment',
      surround: 'arch',
      lights: [2,3],
      frame: '2f4438',
      trim: '7a4034'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 12,
      y: 9.3,
      w: 1.35,
      h: 2.2,
      head: 'segment',
      surround: 'arch',
      lights: [2,3],
      frame: '2f4438',
      trim: '7a4034'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 18,
      y: 5.3,
      w: 1.35,
      h: 2.3,
      head: 'segment',
      surround: 'arch',
      lights: [2,3],
      frame: '2f4438',
      trim: '7a4034'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 18,
      y: 9.3,
      w: 1.35,
      h: 2.2,
      head: 'segment',
      surround: 'arch',
      lights: [2,3],
      frame: '2f4438',
      trim: '7a4034'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 20.3,
      y: 5.3,
      w: 1.35,
      h: 2.3,
      head: 'segment',
      surround: 'arch',
      lights: [2,3],
      frame: '2f4438',
      trim: '7a4034'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 20.3,
      y: 9.3,
      w: 1.35,
      h: 2.2,
      head: 'segment',
      surround: 'arch',
      lights: [2,3],
      frame: '2f4438',
      trim: '7a4034'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 23.9,
      y: 5.3,
      w: 1.35,
      h: 2.3,
      head: 'segment',
      surround: 'arch',
      lights: [2,3],
      frame: '2f4438',
      trim: '7a4034'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 23.9,
      y: 9.3,
      w: 1.35,
      h: 2.2,
      head: 'segment',
      surround: 'arch',
      lights: [2,3],
      frame: '2f4438',
      trim: '7a4034'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 26.2,
      y: 5.3,
      w: 1.35,
      h: 2.3,
      head: 'segment',
      surround: 'arch',
      lights: [2,3],
      frame: '2f4438',
      trim: '7a4034'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 26.2,
      y: 9.3,
      w: 1.35,
      h: 2.2,
      head: 'segment',
      surround: 'arch',
      lights: [2,3],
      frame: '2f4438',
      trim: '7a4034'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 15,
      y: 9.1,
      w: 5,
      h: 2.6,
      head: 'segment',
      surround: 'arch',
      lights: [6,3],
      frame: '2f4438',
      trim: '7a4034'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 15,
      y: 5.3,
      w: 1.35,
      h: 2.3,
      head: 'segment',
      surround: 'arch',
      lights: [2,3],
      frame: '2f4438',
      trim: '7a4034'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 3.8000000000000007,
      y: 0.9,
      w: 1.6,
      h: 2.8,
      head: 'segment',
      surround: 'arch',
      lights: [2,3],
      frame: '2f4438',
      trim: '7a4034'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 6.1,
      y: 0.9,
      w: 1.6,
      h: 2.8,
      head: 'segment',
      surround: 'arch',
      lights: [2,3],
      frame: '2f4438',
      trim: '7a4034'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 9.7,
      y: 0.9,
      w: 1.6,
      h: 2.8,
      head: 'segment',
      surround: 'arch',
      lights: [2,3],
      frame: '2f4438',
      trim: '7a4034'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 12,
      y: 0.9,
      w: 1.6,
      h: 2.8,
      head: 'segment',
      surround: 'arch',
      lights: [2,3],
      frame: '2f4438',
      trim: '7a4034'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 20.3,
      y: 0.9,
      w: 1.6,
      h: 2.8,
      head: 'segment',
      surround: 'arch',
      lights: [2,3],
      frame: '2f4438',
      trim: '7a4034'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 23.9,
      y: 0.9,
      w: 1.6,
      h: 2.8,
      head: 'segment',
      surround: 'arch',
      lights: [2,3],
      frame: '2f4438',
      trim: '7a4034'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 26.2,
      y: 0.9,
      w: 1.6,
      h: 2.8,
      head: 'segment',
      surround: 'arch',
      lights: [2,3],
      frame: '2f4438',
      trim: '7a4034'
    },
    { t: 'door', mass: 0, edge: 1, x: 15, w: 2.4, h: 3.2, color: '2f4438', surround: 'b8a890' },
    { t: 'canopy', mass: 0, edge: 1, x: 15, y: 3.8, w: 5, depth: 1.8, thick: 0.3, color: '2f4438' },
    {
      t: 'sign',
      mass: 0,
      edge: 1,
      x: 15,
      y: 12.05,
      h: 0.95,
      text: 'MUSEUM OF WORLD TREASURES',
      color: 'd8d0bc',
      board: '4a2c26',
      w: 24
    },
    { t: 'box', at: [21.75,4.6,7.1], size: [0.1,6.6,1.5], color: '26305a' },
    { t: 'box', at: [21.83,6.4,7.1], size: [0.04,3,1.1], color: 'b89870' },
    { t: 'box', at: [21.75,4.6,-7.1], size: [0.1,6.6,1.5], color: '26305a' },
    { t: 'box', at: [21.83,6.4,-7.1], size: [0.04,3,1.1], color: 'b89870' },
    {
      t: 'rods',
      lines: [
        [[20.9,13.9,-10],[21.7,15.5,-10],0.09],
        [[20.9,13.9,-7.1],[21.7,15.5,-7.1],0.09],
        [[20.9,13.9,-4.2],[21.7,15.5,-4.2],0.09],
        [[20.9,13.9,-1.3000000000000007],[21.7,15.5,-1.3000000000000007],0.09],
        [[20.9,13.9,1.5999999999999996],[21.7,15.5,1.5999999999999996],0.09],
        [[20.9,13.9,4.5],[21.7,15.5,4.5],0.09],
        [[20.9,13.9,7.399999999999999],[21.7,15.5,7.399999999999999],0.09],
        [[20.9,13.9,10.3],[21.7,15.5,10.3],0.09]
      ],
      color: '34383a'
    },
    { t: 'rods', lines: [[[21.7,15.5,-10],[21.7,15.5,10.5],0.14]], color: '34383a' }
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

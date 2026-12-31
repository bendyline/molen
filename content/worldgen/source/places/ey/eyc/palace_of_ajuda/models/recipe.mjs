// Palace of Ajuda: Neoclassical royal palace on a hill in Lisbon, begun in 1796 and never finished. Long limestone fronts with a balustrade join two taller corner blocks and a central gate with three arches; behind them lies a large court, closed on the west since 2021 by the slatted museum wing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'palace_of_ajuda',
  title: 'Palace of Ajuda',
  anchor: [-9.1981462,38.7075988],
  heading: 217,
  description: 'Neoclassical royal palace on a hill in Lisbon, begun in 1796 and never finished. Long limestone fronts with a balustrade join two taller corner blocks and a central gate with three arches; behind them lies a large court, closed on the west since 2021 by the slatted museum wing.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  bury: 4,
  front: 4,
  tone: {
    wall: 'e2d8c2',
    wall2: 'd8cdb6',
    roof: 'a26f58',
    roof2: 'b3aea2',
    trim: 'eee7d6',
    base: 'cbbfa6',
    glass: '3d4850',
    door: '5c4a3a'
  },
  mat: {
    wall: 'stone_limestone',
    wall2: 'stone_limestone',
    roof: 'tile_ceramic',
    roof2: 'gravel',
    trim: 'stone_limestone',
    base: 'stone_limestone'
  },
  masses: [
    {
      of: {
        ring: [[-58.8,-23.6],[-62.5,-28.2],[-75.4,-17.8],[-64.4,-4],[-62.5,-5.4],[-40.2,21.9],[-42.1,23.6],[-27.4,42],[-25.6,40.6],[-3.9,67.4],[-5.4,68.9],[5.4,82],[18.9,71],[15.8,67.2],[74.6,19.4],[66.4,9.3],[46.7,25],[43.2,20.3],[62.5,4.6],[50.2,-10.6],[47.8,-8.8],[9.4,22.4],[-15.4,-7.9],[23.1,-39.2],[13.7,-54.9],[11.4,-52.9],[7.4,-58.1],[12,-61.8],[10,-64.4],[20,-72.5],[12.6,-81.5]]
      },
      grow: 0.3,
      y: -13,
      h: 10.8,
      floors: [5.4,5.4],
      slot: 'base',
      face: { style: 'classical', bay: 4, w: 1.4, h: 0.36, surround: 'flat' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'base', color: 'cbbfa6' }
    },
    {
      of: {
        ring: [[-58.8,-23.6],[-62.5,-28.2],[-75.4,-17.8],[-64.4,-4],[-62.5,-5.4],[-40.2,21.9],[-42.1,23.6],[-27.4,42],[-25.6,40.6],[-3.9,67.4],[-5.4,68.9],[5.4,82],[18.9,71],[15.8,67.2],[74.6,19.4],[66.4,9.3],[46.7,25],[43.2,20.3],[62.5,4.6],[50.2,-10.6],[47.8,-8.8],[9.4,22.4],[-15.4,-7.9],[23.1,-39.2],[13.7,-54.9],[11.4,-52.9],[7.4,-58.1],[12,-61.8],[10,-64.4],[20,-72.5],[12.6,-81.5]]
      },
      y: -2.2,
      h: 19.8,
      floors: [6,3.2,7,3.6],
      face: {
        style: 'classical',
        bay: 4,
        w: 1.5,
        h: 0.56,
        surround: 'flat',
        rows: {
          "1": { h: 0.42, surround: 'flat', lights: [2,2] },
          "2": { h: 0.56, surround: 'pediment' },
          "3": { h: 0.42, surround: 'flat', lights: [2,2] }
        }
      },
      base: false,
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 15, over: 0.1 }
    },
    {
      of: { ring: [[-62.5,-28.2],[-75.4,-17.8],[-64.4,-4],[-51.5,-14.4]] },
      grow: 0.3,
      y: -2.2,
      h: 26.4,
      floors: [6,3.2,7,3.6,6.6],
      face: {
        style: 'classical',
        bay: 5.2,
        w: 1.8,
        h: 0.56,
        surround: 'flat',
        rows: {
          "1": { h: 0.42, surround: 'flat', lights: [2,2] },
          "2": { h: 0.56, surround: 'pediment' },
          "3": { h: 0.42, surround: 'flat', lights: [2,2] }
        }
      },
      base: false,
      courses: [1,2,4],
      pilasters: { bay: 5.6, w: 1.1, d: 0.3 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 18, over: 0.1 }
    },
    {
      of: { ring: [[-5.4,68.9],[5.4,82],[18.9,71],[8.1,57.9]] },
      grow: 0.3,
      y: -2.2,
      h: 26.4,
      floors: [6,3.2,7,3.6,6.6],
      face: {
        style: 'classical',
        bay: 5.2,
        w: 1.8,
        h: 0.56,
        surround: 'flat',
        rows: {
          "1": { h: 0.42, surround: 'flat', lights: [2,2] },
          "2": { h: 0.56, surround: 'pediment' },
          "3": { h: 0.42, surround: 'flat', lights: [2,2] }
        }
      },
      base: false,
      courses: [1,2,4],
      pilasters: { bay: 5.6, w: 1.1, d: 0.3 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 18, over: 0.1 }
    },
    {
      of: { ring: [[-42.1,23.6],[-27.4,42],[-16.5,33.3],[-31.2,14.9]] },
      grow: 0.35,
      y: -2.2,
      h: 21.4,
      floors: [9.2,8.4,3.8],
      face: { style: 'classical', bay: 4.4, w: 1.7, h: 0.6, surround: 'pediment', rows: { "0": 'blank' } },
      base: false,
      courses: [1],
      pilasters: { bay: 4.7, w: 1, d: 0.35 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 15, over: 0.1 }
    },
    {
      of: { ring: [[10.6,-63.6],[21.3,-70.4],[78,-0.3],[66.6,9.1],[13.9,-54.8]] },
      y: -9,
      h: 27.5,
      floors: [11,16.5],
      color: 'eee9dc',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 1, slot: 'roof2', color: 'b3aea2' }
    },
    {
      of: { ring: [[74.8,19.2],[86,10.2],[81.6,-3],[78,-0.4],[66.6,9.2]] },
      y: -2,
      h: 15,
      floors: 1,
      color: 'eee9dc',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.8, slot: 'roof2', color: 'b3aea2' }
    }
  ],
  parts: [
    { t: 'door', mass: 4, edge: 0, x: 6.2, w: 3.1, h: 6.4, head: 'round', surround: 'arch', trim: 'eee7d6' },
    { t: 'door', mass: 4, edge: 0, x: 12.1, w: 3.1, h: 6.4, head: 'round', surround: 'arch', trim: 'eee7d6' },
    { t: 'door', mass: 4, edge: 0, x: 18, w: 3.1, h: 6.4, head: 'round', surround: 'arch', trim: 'eee7d6' },
    { t: 'front', mass: 4, edge: 0, shape: 'triangle', w: 15, h: 3.8 },
    { t: 'relief', mass: 4, edge: 0, w: 4.4, y: 22.3, h: 1.9, d: 0.7, color: 'd2c7ae' },
    { t: 'fins', mass: 5, edge: 2, bay: 1.7, w: 0.5, depth: 0.7, y: 8, h: 18 },
    { t: 'fins', mass: 5, edge: 0, bay: 1.7, w: 0.5, depth: 0.7, y: 8, h: 18 },
    { t: 'balustrade', mass: 1, edges: [4], y: 19.8, color: 'eee7d6' },
    { t: 'balustrade', mass: 1, edges: [8], y: 19.8, color: 'eee7d6' },
    { t: 'balustrade', mass: 1, edges: [13], y: 19.8, color: 'eee7d6' },
    { t: 'statue', at: [-73.9,-17.7], y: 24.2, h: 2.6, pedestal: [1.6,1.2], color: 'd8cdb6', stone: 'd8cdb6' },
    { t: 'statue', at: [-64.6,-5.8], y: 24.2, h: 2.6, pedestal: [1.6,1.2], color: 'd8cdb6', stone: 'd8cdb6' },
    { t: 'statue', at: [-5.3,67.4], y: 24.2, h: 2.6, pedestal: [1.6,1.2], color: 'd8cdb6', stone: 'd8cdb6' },
    { t: 'statue', at: [5,80.2], y: 24.2, h: 2.6, pedestal: [1.6,1.2], color: 'd8cdb6', stone: 'd8cdb6' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

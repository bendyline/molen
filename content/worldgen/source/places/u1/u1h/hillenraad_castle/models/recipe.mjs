// Hillenraad Castle: Moated red brick castle near Swalmen: square end pavilions crowned with slate bell caps and lanterns flank a recessed front with a pediment and a double stair.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hillenraad_castle',
  title: 'Hillenraad Castle',
  anchor: [6.0339709,51.221538],
  heading: 148,
  description: 'Moated red brick castle near Swalmen: square end pavilions crowned with slate bell caps and lanterns flank a recessed front with a pediment and a double stair.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  tone: { wall: '9c5640', roof: '4c535e', trim: 'd8d0c0', base: '8a7a6a', glass: '2f3942', door: '3c2c20' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_limestone', base: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0.2,0,17.4,30,0] },
      h: 10.4,
      floors: 3,
      face: { style: 'classical', bay: 3.1, w: 1.2, h: 0.6, surround: 'lintel', frame: 'eeeae0', head: 'segment' },
      base: { h: 1.2, out: 0.16 },
      courses: true,
      cornice: 'classical',
      roof: { type: 'hip', pitch: 48, over: 0.4 }
    },
    {
      of: { rect: [-12.2,15.6,8,7.4,0] },
      y: 0.02,
      h: 12.6,
      floors: 3,
      face: { style: 'classical', bay: 3.1, w: 1.2, h: 0.6, surround: 'lintel', frame: 'eeeae0', head: 'segment' },
      base: { h: 1.2, out: 0.16 },
      courses: true,
      cornice: 'classical',
      roof: { type: 'pyramid', rise: 4.2, over: 0.4 }
    },
    {
      of: { rect: [-13,-14.6,8,7.4,0] },
      y: 0.02,
      h: 12.6,
      floors: 3,
      face: { style: 'classical', bay: 3.1, w: 1.2, h: 0.6, surround: 'lintel', frame: 'eeeae0', head: 'segment' },
      base: { h: 1.2, out: 0.16 },
      courses: true,
      cornice: 'classical',
      roof: { type: 'pyramid', rise: 4.2, over: 0.4 }
    },
    {
      of: { rect: [6.6,16,8,7.4,0] },
      y: 0.02,
      h: 12.6,
      floors: 3,
      face: { style: 'classical', bay: 3.1, w: 1.2, h: 0.6, surround: 'lintel', frame: 'eeeae0', head: 'segment' },
      base: { h: 1.2, out: 0.16 },
      courses: true,
      cornice: 'classical',
      roof: { type: 'pyramid', rise: 4.2, over: 0.4 }
    },
    {
      of: { rect: [7,-15.8,8,7.4,0] },
      y: 0.02,
      h: 12.6,
      floors: 3,
      face: { style: 'classical', bay: 3.1, w: 1.2, h: 0.6, surround: 'lintel', frame: 'eeeae0', head: 'segment' },
      base: { h: 1.2, out: 0.16 },
      courses: true,
      cornice: 'classical',
      roof: { type: 'pyramid', rise: 4.2, over: 0.4 }
    },
    {
      of: { rect: [13,0.6,9.4,10.8,0] },
      h: 10.4,
      floors: 3,
      face: { style: 'classical', bay: 3.1, w: 1.2, h: 0.6, surround: 'lintel', frame: 'eeeae0', head: 'segment' },
      base: { h: 1.2, out: 0.16 },
      courses: true,
      cornice: 'classical',
      roof: { type: 'hip', pitch: 45 }
    }
  ],
  parts: [
    {
      t: 'cupola',
      at: [-12.2,15.6],
      y: 15.8,
      r: 1.5,
      n: 8,
      drum: 2.4,
      rise: 2.6,
      shape: 'bell',
      wins: 4,
      slot: 'roof',
      color: '4a515c',
      dome: '454c58'
    },
    { t: 'turned', at: [-12.2,15.6], slot: 'roof', color: '454c58', layers: [[20.6,0.45],[21.3,0.75],[22.2,0.15]] },
    { t: 'finial', at: [-12.2,22.1,15.6], h: 2.2, style: 'spire' },
    {
      t: 'cupola',
      at: [-13,-14.6],
      y: 15.8,
      r: 1.5,
      n: 8,
      drum: 2.4,
      rise: 2.6,
      shape: 'bell',
      wins: 4,
      slot: 'roof',
      color: '4a515c',
      dome: '454c58'
    },
    { t: 'turned', at: [-13,-14.6], slot: 'roof', color: '454c58', layers: [[20.6,0.45],[21.3,0.75],[22.2,0.15]] },
    { t: 'finial', at: [-13,22.1,-14.6], h: 2.2, style: 'spire' },
    {
      t: 'cupola',
      at: [6.6,16],
      y: 15.8,
      r: 1.5,
      n: 8,
      drum: 2.4,
      rise: 2.6,
      shape: 'bell',
      wins: 4,
      slot: 'roof',
      color: '4a515c',
      dome: '454c58'
    },
    { t: 'turned', at: [6.6,16], slot: 'roof', color: '454c58', layers: [[20.6,0.45],[21.3,0.75],[22.2,0.15]] },
    { t: 'finial', at: [6.6,22.1,16], h: 2.2, style: 'spire' },
    {
      t: 'cupola',
      at: [7,-15.8],
      y: 15.8,
      r: 1.5,
      n: 8,
      drum: 2.4,
      rise: 2.6,
      shape: 'bell',
      wins: 4,
      slot: 'roof',
      color: '4a515c',
      dome: '454c58'
    },
    { t: 'turned', at: [7,-15.8], slot: 'roof', color: '454c58', layers: [[20.6,0.45],[21.3,0.75],[22.2,0.15]] },
    { t: 'finial', at: [7,22.1,-15.8], h: 2.2, style: 'spire' },
    { t: 'front', mass: 0, edge: 3, shape: 'triangle', w: 7.6, h: 2.8, thick: 0.5, out: 0.2 },
    { t: 'door', mass: 0, edge: 3, y: 2, w: 1.8, h: 3, head: 'round', steps: 10 },
    { t: 'relief', mass: 0, edge: 3, y: 10.6, w: 2, h: 1.6, out: 0.3 },
    { t: 'dormers', mass: 0, edge: 3, n: 4, w: 1, h: 1.1, in: 1.2, roof: 'gable' },
    { t: 'chimneys', at: [[-3,-8,19.4,1,0.8],[3,-2,19.4,1,0.8],[-3,6,19.4,1,0.8],[3,10,19.4,1,0.8]] },
    { t: 'flag', at: [0,0], y: 17, h: 5 }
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

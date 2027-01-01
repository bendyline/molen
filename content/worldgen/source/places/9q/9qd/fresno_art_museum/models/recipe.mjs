// Fresno Art Museum: The Fresno Art Museum beside Radio Park: a long low white stucco museum with flat roofs, a recessed entrance court with dark grille doors between two gallery wings, a taller block behind, a banner on one wing and a large red steel sculpture in the paved forecourt.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fresno_art_museum',
  title: 'Fresno Art Museum',
  anchor: [-119.77393925,36.77080898],
  heading: 0,
  description: 'The Fresno Art Museum beside Radio Park: a long low white stucco museum with flat roofs, a recessed entrance court with dark grille doors between two gallery wings, a taller block behind, a banner on one wing and a large red steel sculpture in the paved forecourt.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-13.13,18.83],[-13.13,8.54],[2.9,8.54],[2.66,20.74],[33.75,20.98],[33.99,3.52],[39.73,3.52],[39.73,-2.46],[45.95,-2.46],[46.19,-20.88],[13.66,-21.11],[13.42,-14.42],[-9.54,-14.66],[-9.54,-11.07],[-46.13,-11.55],[-46.37,18.59]]
    }
  ],
  parts: []
};

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'd6d2c4', trim: 'e2dfd4', roof: '9a9890', base: 'b0aca0', glass: '30383c', door: '34363a' },
  mat: { wall: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 4.9,
      floors: 1,
      face: 'blank',
      faces: {
        "8": { style: 'modern', bay: 4, w: 1.8 },
        "9": { style: 'modern', bay: 5, w: 2.2 },
        "14": { style: 'modern', bay: 6, w: 1.6 }
      },
      base: { h: 0.25 },
      cornice: 'band',
      corniceColor: 'e2dfd4',
      roof: { type: 'flat', parapet: 0.35 }
    },
    {
      of: { rect: [2,-2,20,16,0] },
      y: 4.9,
      h: 2.4,
      face: { style: 'ribbon', h: 0.4, sillAt: 0.35 },
      base: false,
      cornice: 'band',
      corniceColor: 'e2dfd4',
      roof: { type: 'flat', parapet: 0.25 }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 1, x: 3.6, y: 0.1, w: 2.7, h: 3.1, lights: [7,2], frame: '1c1e20', surround: 'none' },
    { t: 'window', mass: 0, edge: 1, x: 7.2, y: 0.1, w: 2.7, h: 3.1, lights: [7,2], frame: '1c1e20', surround: 'none' },
    { t: 'window', mass: 0, edge: 1, x: 11.4, y: 0.1, w: 2.7, h: 3.1, lights: [7,2], frame: '1c1e20', surround: 'none' },
    { t: 'canopy', mass: 0, edge: 1, x: 7.8, y: 3.45, w: 13, depth: 2.2, thick: 0.4, color: 'e2dfd4' },
    { t: 'box', at: [-10.6,0,10.5], size: [0.25,3.5,0.25], color: 'c8c4b8' },
    { t: 'box', at: [0.4,0,10.5], size: [0.25,3.5,0.25], color: 'c8c4b8' },
    { t: 'sign', at: [-5.2,10.73], deg: 0, y: 3.5, h: 0.38, text: 'FRESNO ART MUSEUM', color: '4a4844', w: 9 },
    { t: 'box', at: [-29,1,18.72], size: [3,3.8,0.08], color: 'eeece4' },
    { t: 'box', at: [-29,2,18.79], size: [0.55,2,0.05], color: '8c2c30' },
    { t: 'box', at: [-29.15,3.7,18.8], size: [0.8,0.45,0.06], color: '8c2c30' },
    { t: 'box', at: [-28.8,1.8,18.8], size: [0.9,0.3,0.06], color: '8c2c30' },
    { t: 'box', at: [36,0,21.3], size: [0.14,2.6,0.14], color: '34363a' },
    { t: 'box', at: [39,0,21.3], size: [0.14,2.6,0.14], color: '34363a' },
    { t: 'box', at: [-46,0,24], size: [0.12,2.2,0.12], color: '26282a', near: 2 },
    { t: 'box', at: [-45.55,0,24], size: [0.12,2.2,0.12], color: '26282a', near: 2 },
    { t: 'box', at: [-45.1,0,24], size: [0.12,2.2,0.12], color: '26282a', near: 2 },
    { t: 'box', at: [-44.65,0,24], size: [0.12,2.2,0.12], color: '26282a', near: 2 },
    { t: 'box', at: [-44.2,0,24], size: [0.12,2.2,0.12], color: '26282a', near: 2 },
    { t: 'box', at: [-43.75,0,24], size: [0.12,2.2,0.12], color: '26282a', near: 2 },
    { t: 'box', at: [-43.3,0,24], size: [0.12,2.2,0.12], color: '26282a', near: 2 },
    { t: 'box', at: [-42.85,0,24], size: [0.12,2.2,0.12], color: '26282a', near: 2 },
    { t: 'box', at: [-42.4,0,24], size: [0.12,2.2,0.12], color: '26282a', near: 2 },
    { t: 'box', at: [-41.95,0,24], size: [0.12,2.2,0.12], color: '26282a', near: 2 },
    { t: 'box', at: [-41.5,0,24], size: [0.12,2.2,0.12], color: '26282a', near: 2 },
    { t: 'box', at: [-41.05,0,24], size: [0.12,2.2,0.12], color: '26282a', near: 2 },
    { t: 'box', at: [-40.6,0,24], size: [0.12,2.2,0.12], color: '26282a', near: 2 },
    { t: 'box', at: [-40.15,0,24], size: [0.12,2.2,0.12], color: '26282a', near: 2 },
    { t: 'box', at: [-39.7,0,24], size: [0.12,2.2,0.12], color: '26282a', near: 2 },
    { t: 'box', at: [-39.25,0,24], size: [0.12,2.2,0.12], color: '26282a', near: 2 },
    {
      t: 'rods',
      lines: [
        [[12.7,5.6,33],[12.567852593996914,6.434345884812358,33],0.36],
        [[12.567852593996914,6.434345884812358,33],[12.184345884812359,7.187020181189677,33],0.36],
        [[12.184345884812359,7.187020181189677,33],[11.587020181189677,7.784345884812359,33],0.36],
        [[11.587020181189677,7.784345884812359,33],[10.834345884812357,8.167852593996914,33],0.36],
        [[10.834345884812357,8.167852593996914,33],[10,8.3,33],0.36],
        [[10,8.3,33],[9.165654115187643,8.167852593996916,33],0.36],
        [[9.165654115187643,8.167852593996916,33],[8.412979818810323,7.784345884812359,33],0.36],
        [[8.412979818810323,7.784345884812359,33],[7.815654115187642,7.187020181189677,33],0.36],
        [[7.815654115187642,7.187020181189677,33],[7.432147406003086,6.434345884812358,33],0.36],
        [[7.432147406003086,6.434345884812358,33],[7.3,5.6,33],0.36],
        [[7.3,5.6,33],[7.432147406003084,4.765654115187643,33],0.36],
        [[7.432147406003084,4.765654115187643,33],[7.815654115187641,4.012979818810322,33],0.36],
        [[7.815654115187641,4.012979818810322,33],[8.412979818810323,3.4156541151876416,33],0.36],
        [[8.412979818810323,3.4156541151876416,33],[9.16565411518764,3.032147406003085,33],0.36],
        [[9.16565411518764,3.032147406003085,33],[10,2.8999999999999995,33],0.36],
        [[10,2.8999999999999995,33],[10.834345884812357,3.0321474060030846,33],0.36],
        [[10.834345884812357,3.0321474060030846,33],[11.587020181189677,3.415654115187641,33],0.36],
        [[11.587020181189677,3.415654115187641,33],[12.184345884812359,4.012979818810321,33],0.36],
        [[12.184345884812359,4.012979818810321,33],[12.567852593996914,4.765654115187641,33],0.36],
        [[12.567852593996914,4.765654115187641,33],[12.7,5.599999999999999,33],0.36]
      ],
      color: 'b0404a'
    },
    { t: 'turned', at: [15,33], layers: [[0,1.6],[1.4,1.6],[1.45,0]], color: 'b0404a', slot: 'trim' },
    { t: 'turned', at: [14.6,33], layers: [[4.1,0],[4.15,1.45],[6.8,1.45],[6.85,0]], color: 'b0404a', slot: 'trim' },
    {
      t: 'rods',
      lines: [
        [[11,7.7,33],[18.5,9.2,33],0.45],
        [[11.5,1.2,33],[16,4.2,33],0.45],
        [[15,1.4,33],[15.4,2.6,33],0.45],
        [[10,0,33],[10,3.1,33],0.45]
      ],
      color: 'b0404a'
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

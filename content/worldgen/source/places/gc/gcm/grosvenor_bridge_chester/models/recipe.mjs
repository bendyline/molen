// Grosvenor Bridge (Chester): Grosvenor Bridge, Chester: one very wide, low stone arch with a pale voussoir ring, a pedimented pavilion with a niche on each abutment, a small side arch beyond each and lamps on the parapet. Span 61 m and rise 12.6 m are measured from photographs against the 106 m deck.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'grosvenor_bridge_chester',
  title: 'Grosvenor Bridge (Chester)',
  anchor: [-2.8961494,53.1836005],
  heading: -86.934,
  description: 'Grosvenor Bridge, Chester: one very wide, low stone arch with a pale voussoir ring, a pedimented pavilion with a niche on each abutment, a small side arch beyond each and lamps on the parapet. Span 61 m and rise 12.6 m are measured from photographs against the 106 m deck.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones. The deck is fitted to the published ground at both banks; its true level was not measured."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  cornice: 'none',
  tone: { base: '8d6b5a', wall: '8d6b5a', trim: 'b3a18c' },
  mat: { base: 'stone_sandstone', wall: 'stone_sandstone', trim: 'stone_sandstone' },
  masses: [],
  parts: [
    {
      t: 'archbridge',
      path: [[-53,0,0],[0,0.954,0],[53,0,0]],
      w: 11,
      drop: 20,
      spans: [[-45.5,7,3.5,3.4],[0,61,12.6,2.1],[45.5,7,3.5,3.4]],
      ring: 1.7,
      ringColor: 'b3a18c',
      course: { h: 0.55, out: 0.45, color: 'a48c7a' },
      deck: '67676a',
      walk: 1.7,
      walkColor: '96897c',
      lanes: 2,
      parapet: { style: 'solid', h: 1.2, t: 0.5, color: '8a6a59', cap: 'ab9787' }
    },
    { t: 'box', at: [-36,-19,-5.9], size: [9,19.2,0.9], deg: 0, color: '93705d' },
    { t: 'box', at: [-39.7,-18.5,-6.45], size: [1.3,19.4,0.4], deg: 0, color: '9c7a66' },
    { t: 'box', at: [-32.3,-18.5,-6.45], size: [1.3,19.4,0.4], deg: 0, color: '9c7a66' },
    { t: 'box', at: [-36,-0.4,-6], size: [9.8,0.6,1.5], deg: 0, color: 'ab9787' },
    { t: 'box', at: [-36,0.2,-5.9], size: [9,1.2,0.9], deg: 0, color: '8a6a59' },
    { t: 'box', at: [-36,1.4,-6], size: [9.6,0.35,1.3], deg: 0, color: 'ab9787' },
    {
      t: 'sheet',
      faces: [[[-40.8,1.75,-6.6499999999999995],[-31.2,1.75,-6.6499999999999995],[-36,3.4,-6.6499999999999995]]],
      color: '93705d',
      slot: 'wall'
    },
    {
      t: 'rods',
      slot: 'trim',
      lines: [
        [[-40.9,1.7999999999999998,-6.7],[-36,3.45,-6.7],0.17],
        [[-36,3.45,-6.7],[-31.1,1.7999999999999998,-6.7],0.17]
      ],
      color: 'ab9787'
    },
    {
      t: 'sheet',
      faces: [
        [[-37.3,-10.5,-6.39],[-34.7,-10.5,-6.39],[-34.7,-6,-6.39],[-34.79895660773533,-5.5025115379253835,-6.39],[-35.08076118445749,-5.080761184457488,-6.39],[-35.502511537925386,-4.798956607735327,-6.39],[-36,-4.7,-6.39],[-36.497488462074614,-4.798956607735327,-6.39],[-36.91923881554251,-5.080761184457488,-6.39],[-37.20104339226467,-5.5025115379253835,-6.39],[-37.3,-6,-6.39]]
      ],
      color: '57433a',
      slot: 'wall'
    },
    { t: 'box', at: [-36,-10.9,-6.45], size: [3.4,0.4,0.3], deg: 0, color: 'ab9787' },
    { t: 'box', at: [-36,-19,5.9], size: [9,19.2,0.9], deg: 0, color: '93705d' },
    { t: 'box', at: [-39.7,-18.5,6.45], size: [1.3,19.4,0.4], deg: 0, color: '9c7a66' },
    { t: 'box', at: [-32.3,-18.5,6.45], size: [1.3,19.4,0.4], deg: 0, color: '9c7a66' },
    { t: 'box', at: [-36,-0.4,6], size: [9.8,0.6,1.5], deg: 0, color: 'ab9787' },
    { t: 'box', at: [-36,0.2,5.9], size: [9,1.2,0.9], deg: 0, color: '8a6a59' },
    { t: 'box', at: [-36,1.4,6], size: [9.6,0.35,1.3], deg: 0, color: 'ab9787' },
    {
      t: 'sheet',
      faces: [[[-40.8,1.75,6.6499999999999995],[-31.2,1.75,6.6499999999999995],[-36,3.4,6.6499999999999995]]],
      color: '93705d',
      slot: 'wall'
    },
    {
      t: 'rods',
      slot: 'trim',
      lines: [[[-40.9,1.7999999999999998,6.7],[-36,3.45,6.7],0.17],[[-36,3.45,6.7],[-31.1,1.7999999999999998,6.7],0.17]],
      color: 'ab9787'
    },
    {
      t: 'sheet',
      faces: [
        [[-37.3,-10.5,6.39],[-34.7,-10.5,6.39],[-34.7,-6,6.39],[-34.79895660773533,-5.5025115379253835,6.39],[-35.08076118445749,-5.080761184457488,6.39],[-35.502511537925386,-4.798956607735327,6.39],[-36,-4.7,6.39],[-36.497488462074614,-4.798956607735327,6.39],[-36.91923881554251,-5.080761184457488,6.39],[-37.20104339226467,-5.5025115379253835,6.39],[-37.3,-6,6.39]]
      ],
      color: '57433a',
      slot: 'wall'
    },
    { t: 'box', at: [-36,-10.9,6.45], size: [3.4,0.4,0.3], deg: 0, color: 'ab9787' },
    { t: 'box', at: [36,-19,-5.9], size: [9,19.2,0.9], deg: 0, color: '93705d' },
    { t: 'box', at: [32.3,-18.5,-6.45], size: [1.3,19.4,0.4], deg: 0, color: '9c7a66' },
    { t: 'box', at: [39.7,-18.5,-6.45], size: [1.3,19.4,0.4], deg: 0, color: '9c7a66' },
    { t: 'box', at: [36,-0.4,-6], size: [9.8,0.6,1.5], deg: 0, color: 'ab9787' },
    { t: 'box', at: [36,0.2,-5.9], size: [9,1.2,0.9], deg: 0, color: '8a6a59' },
    { t: 'box', at: [36,1.4,-6], size: [9.6,0.35,1.3], deg: 0, color: 'ab9787' },
    {
      t: 'sheet',
      faces: [[[31.2,1.75,-6.6499999999999995],[40.8,1.75,-6.6499999999999995],[36,3.4,-6.6499999999999995]]],
      color: '93705d',
      slot: 'wall'
    },
    {
      t: 'rods',
      slot: 'trim',
      lines: [[[31.1,1.7999999999999998,-6.7],[36,3.45,-6.7],0.17],[[36,3.45,-6.7],[40.9,1.7999999999999998,-6.7],0.17]],
      color: 'ab9787'
    },
    {
      t: 'sheet',
      faces: [
        [[34.7,-10.5,-6.39],[37.3,-10.5,-6.39],[37.3,-6,-6.39],[37.20104339226467,-5.5025115379253835,-6.39],[36.91923881554251,-5.080761184457488,-6.39],[36.497488462074614,-4.798956607735327,-6.39],[36,-4.7,-6.39],[35.502511537925386,-4.798956607735327,-6.39],[35.08076118445749,-5.080761184457488,-6.39],[34.79895660773533,-5.5025115379253835,-6.39],[34.7,-6,-6.39]]
      ],
      color: '57433a',
      slot: 'wall'
    },
    { t: 'box', at: [36,-10.9,-6.45], size: [3.4,0.4,0.3], deg: 0, color: 'ab9787' },
    { t: 'box', at: [36,-19,5.9], size: [9,19.2,0.9], deg: 0, color: '93705d' },
    { t: 'box', at: [32.3,-18.5,6.45], size: [1.3,19.4,0.4], deg: 0, color: '9c7a66' },
    { t: 'box', at: [39.7,-18.5,6.45], size: [1.3,19.4,0.4], deg: 0, color: '9c7a66' },
    { t: 'box', at: [36,-0.4,6], size: [9.8,0.6,1.5], deg: 0, color: 'ab9787' },
    { t: 'box', at: [36,0.2,5.9], size: [9,1.2,0.9], deg: 0, color: '8a6a59' },
    { t: 'box', at: [36,1.4,6], size: [9.6,0.35,1.3], deg: 0, color: 'ab9787' },
    {
      t: 'sheet',
      faces: [[[31.2,1.75,6.6499999999999995],[40.8,1.75,6.6499999999999995],[36,3.4,6.6499999999999995]]],
      color: '93705d',
      slot: 'wall'
    },
    {
      t: 'rods',
      slot: 'trim',
      lines: [[[31.1,1.7999999999999998,6.7],[36,3.45,6.7],0.17],[[36,3.45,6.7],[40.9,1.7999999999999998,6.7],0.17]],
      color: 'ab9787'
    },
    {
      t: 'sheet',
      faces: [
        [[34.7,-10.5,6.39],[37.3,-10.5,6.39],[37.3,-6,6.39],[37.20104339226467,-5.5025115379253835,6.39],[36.91923881554251,-5.080761184457488,6.39],[36.497488462074614,-4.798956607735327,6.39],[36,-4.7,6.39],[35.502511537925386,-4.798956607735327,6.39],[35.08076118445749,-5.080761184457488,6.39],[34.79895660773533,-5.5025115379253835,6.39],[34.7,-6,6.39]]
      ],
      color: '57433a',
      slot: 'wall'
    },
    { t: 'box', at: [36,-10.9,6.45], size: [3.4,0.4,0.3], deg: 0, color: 'ab9787' },
    { t: 'rods', lines: [[[-36,1.4,-5.3],[-36,5.2,-5.3],0.1]], color: '26282a' },
    { t: 'box', at: [-36,5.1,-5.3], size: [0.55,0.6,0.55], deg: 0, color: '2e3032' },
    { t: 'rods', lines: [[[-36,1.4,5.3],[-36,5.2,5.3],0.1]], color: '26282a' },
    { t: 'box', at: [-36,5.1,5.3], size: [0.55,0.6,0.55], deg: 0, color: '2e3032' },
    { t: 'rods', lines: [[[0,1.4,-5.3],[0,4.6,-5.3],0.1]], color: '26282a' },
    { t: 'box', at: [0,4.5,-5.3], size: [0.55,0.6,0.55], deg: 0, color: '2e3032' },
    { t: 'rods', lines: [[[0,1.4,5.3],[0,4.6,5.3],0.1]], color: '26282a' },
    { t: 'box', at: [0,4.5,5.3], size: [0.55,0.6,0.55], deg: 0, color: '2e3032' },
    { t: 'rods', lines: [[[36,1.4,-5.3],[36,5.2,-5.3],0.1]], color: '26282a' },
    { t: 'box', at: [36,5.1,-5.3], size: [0.55,0.6,0.55], deg: 0, color: '2e3032' },
    { t: 'rods', lines: [[[36,1.4,5.3],[36,5.2,5.3],0.1]], color: '26282a' },
    { t: 'box', at: [36,5.1,5.3], size: [0.55,0.6,0.55], deg: 0, color: '2e3032' }
  ],
  ground: false,
  bury: 2.5,
  raise: { by: [1.05, -0.019811, 0], foot: -20, top: -1.5 }
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

// Tsuruga Nuclear Power Plant: Nuclear station on the Tsuruga peninsula: a tall pale cylindrical containment with a shallow dome beside ribbed white reactor and turbine blocks and round tanks.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tsuruga_nuclear_power_plant',
  title: 'Tsuruga Nuclear Power Plant',
  anchor: [136.0185886,35.7519446],
  heading: -21.038,
  description: 'Nuclear station on the Tsuruga peninsula: a tall pale cylindrical containment with a shallow dome beside ribbed white reactor and turbine blocks and round tanks.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-39.89,11.01],[-29.94,8.09],[-28.43,13.6],[-1.2,13.69],[32.2,4.48],[36.36,19.31],[45.28,17.03],[35.29,-19.78],[-17.3,-5.22],[-19.28,-12.22],[-44.52,-5.31]]
    }
  ],
  parts: [],
  ground: {
    x: -136.2,
    z: -173.2,
    step: 17,
    nx: 21,
    h: [11.3,6.1,4.8,4,4.2,5,4.5,4,2.1,-1.5,-4.7,-6.1,-5.6,-4.9,-4.5,-4.4,-4.9,-5.5,-5,-2.5,2,9.9,4.7,4.5,4.5,5.2,6.5,6.8,7.4,5.5,-0.2,-5.2,-8,-7.4,-5.9,-4.5,-4.6,-5.2,-6.1,-5.3,-3.6,0.2,10.7,4.7,3.8,4.2,4.6,6.3,8,8.9,7.3,2,-4.2,-7.4,-7.3,-5,-3.7,-3.1,-3.6,-4.4,-4.2,-3,-0.2,12.3,5.1,3.4,3.5,4.2,6.8,9.4,11.2,9.5,4.8,-1.7,-5.1,-4.4,-2.9,-2.3,-1.7,-1.6,-2.5,-2.8,-2,0.7,14.7,6,3.4,3.6,5,8,10.6,11.5,10.5,6.8,1.9,-1.8,-2.2,-1.8,-1.6,-1.6,-1.4,-1.6,-1.8,-1.5,0,16.6,7.2,3.8,4,6,9.2,10.7,11.3,9.6,6.1,2.5,-1,-2.3,-2.3,-2,-1.6,-1.6,-1.8,-2.3,-2.9,-1.7,14.8,4.9,1.5,3,5.5,7.6,9.4,9,6.8,2.9,0.2,-1.8,-2.7,-2.6,-2.4,-1.8,-2.5,-3.4,-4.2,-4,-3.3,11.7,2.7,-0.6,0.6,2.8,4.7,6.1,5.8,3.8,1,-1.1,-2.4,-3.4,-2.9,-2.8,-3.2,-4.5,-5.4,-5.4,-4.7,-3.9,9.6,2.6,-1,-1.2,0.2,1.5,3.2,3.4,2.7,0.1,-1.5,-2,-2.4,-2.6,-3.6,-4.5,-5.6,-6.3,-5.5,-4.5,-4.4,11.1,5.5,0.8,-1.6,-1.5,-0.2,2,2.4,2,-0.2,-1.6,-1.6,-1.9,-2.9,-3.8,-4.9,-5.6,-5.6,-5.5,-4.8,-4.1,16.9,10.6,4.3,0.3,-0.3,0.5,2,1.7,0.3,-1.1,-1.7,-1.6,-2.1,-2.7,-3.5,-4.3,-4.9,-5.3,-4.8,-4.6,-4.5,22.6,16.7,10.4,6.1,3.9,3.4,4.3,1.3,-0.6,-1.2,-2.4,-1.6,-1.7,-2.7,-3.8,-4.5,-4.5,-4.4,-3.7,-4.1,-4.4,29.6,25.1,18.3,13.5,11.4,10.4,9.5,6.1,2.5,0.4,-1.4,-1.3,-1.8,-3.1,-4.1,-4.5,-4.5,-4.5,-3.9,-3.6,-3.5,37,34.1,28.9,23.9,20.8,19.2,17.1,13.4,8.3,3.7,0.8,0,-1.5,-2.6,-4,-4.3,-3.9,-4.2,-3.6,-3.6,-2.5,47,46.1,41.4,35,30.7,27.4,22.4,17.7,12.4,7.4,3.4,0.6,-1.7,-2.6,-2.7,-2,-1.8,-2.2,-2.6,-2.6,-2,57.3,57.5,53.9,46,37.5,30.2,23.6,18.5,14.5,10.2,5.9,1.9,-1.5,-2.6,-1.9,-0.1,0.8,0.2,-0.6,-1.6,-1.6,68.9,66.3,61.7,52.7,42,31.6,23.3,17.6,14.4,11,6.5,2.1,-1.3,-2.5,-1.5,0.4,2.1,1.1,0.1,-1.1,-1.9,77.2,71.8,65.6,57.9,45.8,32.6,22.4,15.9,12.7,9.8,5.8,1.8,-0.9,-1.6,-1.7,-0.6,0.2,-0.6,-1.3,-1.5,-2.2,84.3,75.6,67,59,46.8,34.2,22.4,13.7,10,7.5,4.8,1.7,-0.9,-1.6,-2.5,-2.8,-3.2,-3.5,-3.8,-3,-2.9,85.8,74.1,65.1,55.8,44.2,32.5,20,10.6,5.9,4,2.5,1.1,-0.3,-1.2,-1.6,-3.2,-4.3,-5.4,-5.7,-5,-4.5,82.6,72,62.6,52,41.1,29.4,17.5,8.1,2.8,1.3,0.6,1,1.2,1.2,0.6,-1.4,-3.5,-5.7,-7.4,-6.4,-5.7,81.8,70.2,61.3,51.1,39.7,27.6,15.1,6.8,1.7,0.4,0.7,2.4,3,3.4,2.7,0.9,-1.2,-4.9,-7.2,-6.5,-5.9,83.3,69.2,59.2,50,40.4,28.4,16.5,7.8,2,0.7,1.8,2.9,3.4,3.9,3.7,1.7,-0.8,-3.9,-6,-6.5,-6.5,82.2,68.6,58.3,51.5,42.5,31.4,20.2,10.7,3.1,0.7,2.2,2.5,2.9,4,3.5,1.6,-0.5,-3.3,-5.4,-6.5,-6.2,82.4,70,57.9,51.3,43.3,34.2,24.2,13.9,4.9,1.4,2.6,3,1.7,1.8,1.5,0.5,-0.9,-2.5,-4.2,-4.8,-5.3]
  }
};

const design = {
  tone: { wall: 'd6d3c9', wall2: 'c3c1b8', trim: 'dedbd2', roof: 'b9b8b1', base: '98958c', glass: '4a5a64' },
  mat: { wall: 'concrete_panel', wall2: 'concrete_plain', roof: 'membrane', trim: 'concrete_plain' },
  masses: [
    {
      of: {
        ring: [[-81,-124],[-62,-121],[-51,-106],[-39,-115],[-56,-137],[-12,-169],[62,-69],[63,-69],[72,-57],[63,-51],[54,-63],[-45,10],[-85,-44],[-88,-42],[-132,-102],[-89,-134],[-81,-124]]
      },
      h: 22,
      floors: 1,
      face: { style: 'ribbon', h: 0.07, sillAt: 0.2 },
      pilasters: { bay: 7, w: 0.8, d: 0.3 },
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { ring: [[24,-108],[-24,-108],[-24,-62],[24,-62]] },
      h: 40,
      floors: 1,
      face: 'blank',
      pilasters: { bay: 4.5, w: 0.7, d: 0.3 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: {
        ring: [[93,168],[82,177],[79,172],[69,179],[55,159],[53,154],[52,149],[53,144],[55,140],[58,137],[73,127],[76,131],[88,123],[89,125],[138,90],[191,162],[159,186],[168,199],[147,215],[124,185],[118,188],[111,190],[104,188],[98,184],[94,177],[93,170],[93,168]]
      },
      h: 24,
      floors: 1,
      slot: 'wall2',
      face: { style: 'ribbon', h: 0.07, sillAt: 0.5 },
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { circle: [-78,-94,25,24,0] },
      h: 46,
      floors: 1,
      slot: 'trim',
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [112,171,19,24,0] },
      h: 46,
      floors: 1,
      slot: 'trim',
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat' }
    },
    { of: 'plan', h: 12, floors: 3, face: 'modern', roof: { type: 'flat', parapet: 0.7 } }
  ],
  parts: [
    {
      t: 'dome',
      at: [-78,-94],
      y: 46.12,
      r: 25,
      n: 'round',
      drum: 0,
      rise: 12,
      shape: 'saucer',
      ribs: 0,
      dome: 'd9d5ca',
      roofSlot: 'trim',
      wins: 0,
      lantern: 0,
      finial: false
    },
    {
      t: 'dome',
      at: [112,171],
      y: 46.12,
      r: 19,
      n: 'round',
      drum: 0,
      rise: 11,
      shape: 'saucer',
      ribs: 0,
      dome: 'd9d5ca',
      roofSlot: 'trim',
      wins: 0,
      lantern: 0,
      finial: false
    },
    { t: 'turned', at: [-108,-62], layers: [[0,10],[13,10],[14,4],[14.5,0.3]], color: 'cfccc2', n: 20, slot: 'trim' },
    { t: 'turned', at: [-104,-38], layers: [[0,7],[7,7],[8,2],[8.3,0.3]], color: 'cfccc2', n: 20, slot: 'trim' },
    { t: 'turned', at: [40,-110], layers: [[0,2.4],[92,1.6]], color: 'bdbab0', n: 12, slot: 'trim' },
    { t: 'turned', at: [40,-110], layers: [[78,2.5],[84,2.4]], color: 'a8433a', n: 12, slot: 'trim', capBottom: false }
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

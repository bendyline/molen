// Nathan Bedford Forrest Statue: The former Nashville roadside statue: a rearing gilded horse with a silver rider holding a sword aloft, before a row of flag poles.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nathan_bedford_forrest_statue',
  title: 'Nathan Bedford Forrest Statue',
  anchor: [-86.7713889,36.0616667],
  heading: 0,
  description: 'The former Nashville roadside statue: a rearing gilded horse with a silver rider holding a sword aloft, before a row of flag poles.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  masses: [],
  tone: { base: '8f8a7e', trim: 'cfccc3', metal: '3a3b36' },
  mat: { base: 'stone_granite', trim: 'metal_painted' },
  parts: [
    { t: 'box', at: [0,0,0], size: [4.6,0.55,2.4], color: '8f877a', slot: 'trim' },
    {
      t: 'statue',
      at: [0.3,0],
      y: 0.55,
      h: 5.9,
      pedestal: [0,0],
      kind: 'rider',
      gait: 'rear',
      deg: 90,
      color: 'b9bdc2',
      horseColor: 'b88a2e',
      wear: 'coat',
      hat: 'cowboy',
      beard: true,
      detail: 3,
      arms: [[[0.21,0.74,-0.08],[0.22,0.73,-0.22],[0.22,0.73,-0.26]],[[0.19,0.9,-0.01],[0.2,1.04,0.05],[0.2,1.08,0.06]]],
      hold: [null,"sword"]
    },
    { t: 'rods', lines: [[[-9,0,-4.551606805293005],[-9,10.5,-4.551606805293005],0.06]], color: 'd9dcdd' },
    {
      t: 'turned',
      at: [-9,-4.551606805293005],
      layers: [[10.5,0.05],[10.59,0.12],[10.7,0.02]],
      color: 'c9a648',
      slot: 'trim',
      n: 6,
      near: 1
    },
    { t: 'rods', lines: [[[-6.4,0,-5.119281663516068],[-6.4,11,-5.119281663516068],0.06]], color: 'd9dcdd' },
    {
      t: 'turned',
      at: [-6.4,-5.119281663516068],
      layers: [[11,0.05],[11.09,0.12],[11.2,0.02]],
      color: 'c9a648',
      slot: 'trim',
      n: 6,
      near: 1
    },
    { t: 'rods', lines: [[[-3.8,0,-5.495274102079395],[-3.8,11.5,-5.495274102079395],0.06]], color: 'd9dcdd' },
    {
      t: 'turned',
      at: [-3.8,-5.495274102079395],
      layers: [[11.5,0.05],[11.59,0.12],[11.7,0.02]],
      color: 'c9a648',
      slot: 'trim',
      n: 6,
      near: 1
    },
    { t: 'rods', lines: [[[-1.2,0,-5.6795841209829865],[-1.2,10.5,-5.6795841209829865],0.06]], color: 'd9dcdd' },
    {
      t: 'turned',
      at: [-1.2,-5.6795841209829865],
      layers: [[10.5,0.05],[10.59,0.12],[10.7,0.02]],
      color: 'c9a648',
      slot: 'trim',
      n: 6,
      near: 1
    },
    { t: 'rods', lines: [[[1.4,0,-5.6722117202268425],[1.4,11,-5.6722117202268425],0.06]], color: 'd9dcdd' },
    {
      t: 'turned',
      at: [1.4,-5.6722117202268425],
      layers: [[11,0.05],[11.09,0.12],[11.2,0.02]],
      color: 'c9a648',
      slot: 'trim',
      n: 6,
      near: 1
    },
    { t: 'rods', lines: [[[4,0,-5.473156899810964],[4,11.5,-5.473156899810964],0.06]], color: 'd9dcdd' },
    {
      t: 'turned',
      at: [4,-5.473156899810964],
      layers: [[11.5,0.05],[11.59,0.12],[11.7,0.02]],
      color: 'c9a648',
      slot: 'trim',
      n: 6,
      near: 1
    },
    { t: 'rods', lines: [[[6.6,0,-5.08241965973535],[6.6,10.5,-5.08241965973535],0.06]], color: 'd9dcdd' },
    {
      t: 'turned',
      at: [6.6,-5.08241965973535],
      layers: [[10.5,0.05],[10.59,0.12],[10.7,0.02]],
      color: 'c9a648',
      slot: 'trim',
      n: 6,
      near: 1
    },
    { t: 'rods', lines: [[[9.2,0,-4.5],[9.2,11,-4.5],0.06]], color: 'd9dcdd' },
    {
      t: 'turned',
      at: [9.2,-4.5],
      layers: [[11,0.05],[11.09,0.12],[11.2,0.02]],
      color: 'c9a648',
      slot: 'trim',
      n: 6,
      near: 1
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

// Atik Valide Mosque: The Atik Valide Mosque in Üsküdar, by Sinan: a central lead dome over a stone prayer hall with small side domes, a wide lead-roofed double porch, two slender minarets and a walled courtyard ringed with small domes and chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'atik_valide_mosque',
  title: 'Atik Valide Mosque',
  anchor: [29.02360596,41.01894059],
  heading: 130.10090755,
  description: 'The Atik Valide Mosque in Üsküdar, by Sinan: a central lead dome over a stone prayer hall with small side domes, a wide lead-roofed double porch, two slender minarets and a walled courtyard ringed with small domes and chimneys.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[27.4,44.84],[35,12.23],[32.83,-44.55],[-35.27,-42.87],[-34.74,31.19]],
      holes: [
        [[28.48,6.23],[27.39,-37.03],[23.7,-36.86],[23.58,-26.16],[17.21,-26.39],[16.92,-13.78],[-17.17,-13.35],[-18.07,-36.45],[-28.8,-36.25],[-27.45,5.91]],
        [[20.83,33.88],[24.7,12.94],[-27.24,12.81],[-27.65,19.33],[-17.98,20.32],[-19.19,25.17]]
      ]
    }
  ],
  parts: [],
  ground: {
    x: -39.3,
    z: -48.8,
    step: 6,
    nx: 15,
    h: [4.2,4.1,4,3.8,3.6,3.4,3.1,2.9,2.6,2.4,2.1,1.9,1.6,1.3,1.1,4,3.9,3.7,3.6,3.3,3.1,2.8,2.6,2.3,2.1,1.8,1.6,1.2,1,0.7,3.7,3.6,3.5,3.3,3,2.8,2.5,2.3,2,1.8,1.5,1.2,0.8,0.6,0.2,3.4,3.2,3.1,2.9,2.7,2.5,2.2,2,1.8,1.5,1.2,0.8,0.5,0.1,-0.2,2.9,2.8,2.6,2.5,2.4,2.2,2,1.7,1.4,1.1,0.8,0.5,0.1,-0.3,-0.7,2.5,2.3,2.2,2.1,2,1.9,1.6,1.3,1.1,0.8,0.5,0.1,-0.3,-0.7,-1.1,2,1.9,1.7,1.6,1.5,1.4,1.2,1,0.7,0.4,0.1,-0.3,-0.7,-1,-1.4,1.4,1.3,1.2,1.1,1,0.8,0.7,0.5,0.3,0,-0.3,-0.7,-1,-1.3,-1.7,0.6,0.7,0.6,0.4,0.3,0.2,0.1,0.1,-0.1,-0.4,-0.7,-0.9,-1.2,-1.6,-1.9,-0.2,-0.2,-0.1,-0.2,-0.4,-0.4,-0.4,-0.5,-0.5,-0.7,-0.9,-1.2,-1.5,-1.8,-2.2,-1.1,-1.1,-1,-1,-1,-1,-1,-1,-1,-1,-1.2,-1.5,-1.7,-2,-2.4,-2.1,-2,-2,-1.8,-1.7,-1.7,-1.6,-1.5,-1.5,-1.5,-1.5,-1.7,-2,-2.3,-2.6,-3.2,-3.1,-2.9,-2.7,-2.5,-2.3,-2.2,-2,-1.9,-1.9,-1.9,-2,-2.2,-2.5,-2.7,-4.2,-4.1,-3.9,-3.7,-3.4,-3,-2.7,-2.5,-2.4,-2.3,-2.3,-2.4,-2.4,-2.7,-2.9,-5.2,-5,-4.9,-4.6,-4.2,-3.7,-3.3,-3.1,-2.9,-2.8,-2.7,-2.8,-2.8,-2.9,-3.2,-6.3,-6,-5.7,-5.3,-4.9,-4.5,-4.1,-3.7,-3.5,-3.3,-3.2,-3.2,-3.2,-3.2,-3.4,-7.3,-6.8,-6.4,-6,-5.7,-5.3,-4.9,-4.4,-4,-3.9,-3.8,-3.6,-3.6,-3.7,-3.8,-8,-7.6,-7.2,-6.8,-6.4,-6,-5.6,-5.2,-4.8,-4.5,-4.4,-4.2,-4.1,-4.2,-4.4]
  }
};

const design = {
  tone: { wall: 'b3a991', trim: 'd8d3c6', roof: '7c8288', base: '958c78', glass: '30343a', door: '4a3a28', gold: 'd0a840' },
  mat: { wall: 'stone_limestone', roof: 'metal_standing_seam', trim: 'stone_marble' },
  masses: [
    {
      of: 'plan',
      h: 5.8,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.1, h: 0.36, sillAt: 0.4, surround: 'flat' },
      courtFace: { style: 'arched', bay: 3.2, w: 2, h: 0.7 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [0,-29,20,21,0] },
      h: 14.5,
      floors: 3,
      face: { style: 'arched', bay: 3.6, w: 1.1, h: 0.5, surround: 'arch' },
      cornice: 'simple',
      roof: { type: 'flat' },
      y: 0.02
    },
    {
      of: { rect: [-13.6,-27,7.4,18,0] },
      h: 9.6,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 1, h: 0.5 },
      cornice: 'simple',
      roof: { type: 'flat' },
      y: 0.02
    },
    {
      of: { rect: [13.6,-27,7.4,18,0] },
      h: 9.6,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 1, h: 0.5 },
      cornice: 'simple',
      roof: { type: 'flat' },
      y: 0.02
    },
    {
      of: { rect: [0,-15,30,7,0] },
      h: 8.2,
      floors: 1,
      face: { style: 'arched', bay: 5, w: 3, h: 0.72, head: 'pointed' },
      cornice: 'simple',
      roof: { type: 'flat' },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'dome',
      at: [0,-29],
      y: 15,
      r: 7.8,
      drum: 3,
      rise: 6.3,
      n: 'round',
      wins: 20,
      dome: '7c8288',
      roofSlot: 'wall',
      ribs: 24,
      finial: 'spire',
      finialH: 2.6
    },
    {
      t: 'dome',
      near: 0,
      at: [0,-40],
      y: 12,
      r: 5,
      drum: 0.8,
      rise: 4.25,
      n: 12,
      wins: 6,
      dome: '7c8288',
      roofSlot: 'wall',
      finial: 'spire',
      finialH: 1.2
    },
    {
      t: 'dome',
      near: 1,
      at: [-13.6,-31.5],
      y: 9.8,
      r: 3.3,
      drum: 0.6,
      rise: 2.8049999999999997,
      n: 12,
      wins: 6,
      dome: '7c8288',
      roofSlot: 'wall',
      finial: 'spire',
      finialH: 1.2
    },
    {
      t: 'dome',
      near: 1,
      at: [-13.6,-23],
      y: 9.8,
      r: 3.3,
      drum: 0.6,
      rise: 2.8049999999999997,
      n: 12,
      wins: 6,
      dome: '7c8288',
      roofSlot: 'wall',
      finial: 'spire',
      finialH: 1.2
    },
    {
      t: 'dome',
      near: 1,
      at: [13.6,-31.5],
      y: 9.8,
      r: 3.3,
      drum: 0.6,
      rise: 2.8049999999999997,
      n: 12,
      wins: 6,
      dome: '7c8288',
      roofSlot: 'wall',
      finial: 'spire',
      finialH: 1.2
    },
    {
      t: 'dome',
      near: 1,
      at: [13.6,-23],
      y: 9.8,
      r: 3.3,
      drum: 0.6,
      rise: 2.8049999999999997,
      n: 12,
      wins: 6,
      dome: '7c8288',
      roofSlot: 'wall',
      finial: 'spire',
      finialH: 1.2
    },
    {
      t: 'dome',
      near: 1,
      at: [-12,-15],
      y: 8.3,
      r: 2.6,
      drum: 0.4,
      rise: 2.21,
      n: 8,
      wins: 0,
      dome: '7c8288',
      roofSlot: 'wall',
      finial: 'spire',
      finialH: 1.2
    },
    {
      t: 'dome',
      near: 1,
      at: [-6,-15],
      y: 8.3,
      r: 2.6,
      drum: 0.4,
      rise: 2.21,
      n: 8,
      wins: 0,
      dome: '7c8288',
      roofSlot: 'wall',
      finial: 'spire',
      finialH: 1.2
    },
    {
      t: 'dome',
      near: 1,
      at: [0,-15],
      y: 8.3,
      r: 2.9,
      drum: 0.4,
      rise: 2.465,
      n: 8,
      wins: 0,
      dome: '7c8288',
      roofSlot: 'wall',
      finial: 'spire',
      finialH: 1.2
    },
    {
      t: 'dome',
      near: 1,
      at: [6,-15],
      y: 8.3,
      r: 2.6,
      drum: 0.4,
      rise: 2.21,
      n: 8,
      wins: 0,
      dome: '7c8288',
      roofSlot: 'wall',
      finial: 'spire',
      finialH: 1.2
    },
    {
      t: 'dome',
      near: 1,
      at: [12,-15],
      y: 8.3,
      r: 2.6,
      drum: 0.4,
      rise: 2.21,
      n: 8,
      wins: 0,
      dome: '7c8288',
      roofSlot: 'wall',
      finial: 'spire',
      finialH: 1.2
    },
    { t: 'sheet', slot: 'roof', color: '7c8288', faces: [[[-21,6.6,-11.5],[21,6.6,-11.5],[21,5,-5.6],[-21,5,-5.6]]] },
    { t: 'column', near: 1, at: [-20,-6], h: 5, r: 0.24, order: 'doric', color: 'd8d3c6' },
    { t: 'column', near: 1, at: [-15.559999999999999,-6], h: 5, r: 0.24, order: 'doric', color: 'd8d3c6' },
    { t: 'column', near: 1, at: [-11.12,-6], h: 5, r: 0.24, order: 'doric', color: 'd8d3c6' },
    { t: 'column', near: 1, at: [-6.68,-6], h: 5, r: 0.24, order: 'doric', color: 'd8d3c6' },
    { t: 'column', near: 1, at: [-2.2399999999999984,-6], h: 5, r: 0.24, order: 'doric', color: 'd8d3c6' },
    { t: 'column', near: 1, at: [2.200000000000003,-6], h: 5, r: 0.24, order: 'doric', color: 'd8d3c6' },
    { t: 'column', near: 1, at: [6.640000000000001,-6], h: 5, r: 0.24, order: 'doric', color: 'd8d3c6' },
    { t: 'column', near: 1, at: [11.080000000000002,-6], h: 5, r: 0.24, order: 'doric', color: 'd8d3c6' },
    { t: 'column', near: 1, at: [15.520000000000003,-6], h: 5, r: 0.24, order: 'doric', color: 'd8d3c6' },
    { t: 'column', near: 1, at: [19.96,-6], h: 5, r: 0.24, order: 'doric', color: 'd8d3c6' },
    { t: 'box', at: [0,4.55,-6], size: [41,0.5,0.4], color: 'd8d3c6', slot: 'trim', deg: 0 },
    { t: 'minaret', at: [-17.6,-12.6], r: 1.25, h: 39, balconies: 1, top: 'cone', topColor: '6e767c' },
    { t: 'minaret', at: [17.6,-12.6], r: 1.25, h: 39, balconies: 1, top: 'cone', topColor: '6e767c' },
    { t: 'turned', at: [0,0.5], n: 8, deg: 22.5, slot: 'trim', color: 'd8d3c6', layers: [[0,2.3],[1.2,2.3]] },
    { t: 'column', near: 2, at: [3.1446908035148646,1.7926406114187488], h: 3.2, r: 0.16, color: 'd8d3c6' },
    { t: 'column', near: 2, at: [1.3095972499290107,3.637667133871656], h: 3.2, r: 0.16, color: 'd8d3c6' },
    { t: 'column', near: 2, at: [-1.292640611418749,3.644690803514864], h: 3.2, r: 0.16, color: 'd8d3c6' },
    { t: 'column', near: 2, at: [-3.137667133871656,1.809597249929011], h: 3.2, r: 0.16, color: 'd8d3c6' },
    { t: 'column', near: 2, at: [-3.1446908035148646,-0.7926406114187488], h: 3.2, r: 0.16, color: 'd8d3c6' },
    { t: 'column', near: 2, at: [-1.3095972499290127,-2.637667133871655], h: 3.2, r: 0.16, color: 'd8d3c6' },
    { t: 'column', near: 2, at: [1.2926406114187472,-2.6446908035148646], h: 3.2, r: 0.16, color: 'd8d3c6' },
    { t: 'column', near: 2, at: [3.137667133871655,-0.8095972499290129], h: 3.2, r: 0.16, color: 'd8d3c6' },
    { t: 'turned', at: [0,0.5], n: 8, deg: 22.5, slot: 'wall', color: '7c8288', layers: [[3.2,4.6],[3.5,4.4],[4.4,2.2]] },
    {
      t: 'dome',
      near: 1,
      at: [0,0.5],
      y: 4.2,
      r: 2.2,
      drum: 0.3,
      rise: 1.87,
      n: 8,
      wins: 0,
      dome: '7c8288',
      roofSlot: 'wall',
      finial: 'none',
      finialH: 1.2
    },
    {
      t: 'turned',
      at: [31.6,-38],
      n: 8,
      slot: 'roof',
      near: 1,
      layers: [[6.1,2.1],[7.045,1.8900000000000001],[7.675,1.302],[8.032,0.21000000000000002]]
    },
    {
      t: 'turned',
      at: [31.6,-31.4],
      n: 8,
      slot: 'roof',
      near: 1,
      layers: [[6.1,2.1],[7.045,1.8900000000000001],[7.675,1.302],[8.032,0.21000000000000002]]
    },
    {
      t: 'turned',
      at: [31.6,-24.8],
      n: 8,
      slot: 'roof',
      near: 1,
      layers: [[6.1,2.1],[7.045,1.8900000000000001],[7.675,1.302],[8.032,0.21000000000000002]]
    },
    {
      t: 'turned',
      at: [31.6,-18.200000000000003],
      n: 8,
      slot: 'roof',
      near: 1,
      layers: [[6.1,2.1],[7.045,1.8900000000000001],[7.675,1.302],[8.032,0.21000000000000002]]
    },
    {
      t: 'turned',
      at: [31.6,-11.600000000000001],
      n: 8,
      slot: 'roof',
      near: 1,
      layers: [[6.1,2.1],[7.045,1.8900000000000001],[7.675,1.302],[8.032,0.21000000000000002]]
    },
    {
      t: 'turned',
      at: [31.6,-5],
      n: 8,
      slot: 'roof',
      near: 1,
      layers: [[6.1,2.1],[7.045,1.8900000000000001],[7.675,1.302],[8.032,0.21000000000000002]]
    },
    {
      t: 'turned',
      at: [31.6,1.5999999999999943],
      n: 8,
      slot: 'roof',
      near: 1,
      layers: [[6.1,2.1],[7.045,1.8900000000000001],[7.675,1.302],[8.032,0.21000000000000002]]
    },
    {
      t: 'turned',
      at: [31.6,8.199999999999996],
      n: 8,
      slot: 'roof',
      near: 1,
      layers: [[6.1,2.1],[7.045,1.8900000000000001],[7.675,1.302],[8.032,0.21000000000000002]]
    },
    {
      t: 'turned',
      at: [31.6,14.799999999999997],
      n: 8,
      slot: 'roof',
      near: 1,
      layers: [[6.1,2.1],[7.045,1.8900000000000001],[7.675,1.302],[8.032,0.21000000000000002]]
    },
    {
      t: 'turned',
      at: [31.6,21.4],
      n: 8,
      slot: 'roof',
      near: 1,
      layers: [[6.1,2.1],[7.045,1.8900000000000001],[7.675,1.302],[8.032,0.21000000000000002]]
    },
    {
      t: 'turned',
      at: [31.6,28],
      n: 8,
      slot: 'roof',
      near: 1,
      layers: [[6.1,2.1],[7.045,1.8900000000000001],[7.675,1.302],[8.032,0.21000000000000002]]
    },
    {
      t: 'turned',
      at: [31.6,34.599999999999994],
      n: 8,
      slot: 'roof',
      near: 1,
      layers: [[6.1,2.1],[7.045,1.8900000000000001],[7.675,1.302],[8.032,0.21000000000000002]]
    },
    {
      t: 'turned',
      at: [-31.8,-38],
      n: 8,
      slot: 'roof',
      near: 1,
      layers: [[6.1,2.1],[7.045,1.8900000000000001],[7.675,1.302],[8.032,0.21000000000000002]]
    },
    {
      t: 'turned',
      at: [-31.8,-31.8],
      n: 8,
      slot: 'roof',
      near: 1,
      layers: [[6.1,2.1],[7.045,1.8900000000000001],[7.675,1.302],[8.032,0.21000000000000002]]
    },
    {
      t: 'turned',
      at: [-31.8,-25.6],
      n: 8,
      slot: 'roof',
      near: 1,
      layers: [[6.1,2.1],[7.045,1.8900000000000001],[7.675,1.302],[8.032,0.21000000000000002]]
    },
    {
      t: 'turned',
      at: [-31.8,-19.4],
      n: 8,
      slot: 'roof',
      near: 1,
      layers: [[6.1,2.1],[7.045,1.8900000000000001],[7.675,1.302],[8.032,0.21000000000000002]]
    },
    {
      t: 'turned',
      at: [-31.8,-13.2],
      n: 8,
      slot: 'roof',
      near: 1,
      layers: [[6.1,2.1],[7.045,1.8900000000000001],[7.675,1.302],[8.032,0.21000000000000002]]
    },
    {
      t: 'turned',
      at: [-31.8,-7],
      n: 8,
      slot: 'roof',
      near: 1,
      layers: [[6.1,2.1],[7.045,1.8900000000000001],[7.675,1.302],[8.032,0.21000000000000002]]
    },
    {
      t: 'turned',
      at: [-31.8,-0.7999999999999972],
      n: 8,
      slot: 'roof',
      near: 1,
      layers: [[6.1,2.1],[7.045,1.8900000000000001],[7.675,1.302],[8.032,0.21000000000000002]]
    },
    {
      t: 'turned',
      at: [-31.8,5.399999999999999],
      n: 8,
      slot: 'roof',
      near: 1,
      layers: [[6.1,2.1],[7.045,1.8900000000000001],[7.675,1.302],[8.032,0.21000000000000002]]
    },
    {
      t: 'turned',
      at: [-31.8,11.600000000000001],
      n: 8,
      slot: 'roof',
      near: 1,
      layers: [[6.1,2.1],[7.045,1.8900000000000001],[7.675,1.302],[8.032,0.21000000000000002]]
    },
    {
      t: 'turned',
      at: [-31.8,17.800000000000004],
      n: 8,
      slot: 'roof',
      near: 1,
      layers: [[6.1,2.1],[7.045,1.8900000000000001],[7.675,1.302],[8.032,0.21000000000000002]]
    },
    {
      t: 'turned',
      at: [-31.8,24],
      n: 8,
      slot: 'roof',
      near: 1,
      layers: [[6.1,2.1],[7.045,1.8900000000000001],[7.675,1.302],[8.032,0.21000000000000002]]
    },
    {
      t: 'turned',
      at: [-31.8,30.200000000000003],
      n: 8,
      slot: 'roof',
      near: 1,
      layers: [[6.1,2.1],[7.045,1.8900000000000001],[7.675,1.302],[8.032,0.21000000000000002]]
    },
    {
      t: 'turned',
      at: [-27,37.5],
      n: 8,
      slot: 'roof',
      near: 1,
      layers: [[6.1,1.9],[6.955,1.71],[7.5249999999999995,1.178],[7.848,0.19]]
    },
    {
      t: 'turned',
      at: [-20.4,38.05],
      n: 8,
      slot: 'roof',
      near: 1,
      layers: [[6.1,1.9],[6.955,1.71],[7.5249999999999995,1.178],[7.848,0.19]]
    },
    {
      t: 'turned',
      at: [-13.8,38.6],
      n: 8,
      slot: 'roof',
      near: 1,
      layers: [[6.1,1.9],[6.955,1.71],[7.5249999999999995,1.178],[7.848,0.19]]
    },
    {
      t: 'turned',
      at: [-7.200000000000003,39.15],
      n: 8,
      slot: 'roof',
      near: 1,
      layers: [[6.1,1.9],[6.955,1.71],[7.5249999999999995,1.178],[7.848,0.19]]
    },
    {
      t: 'turned',
      at: [-0.6000000000000014,39.7],
      n: 8,
      slot: 'roof',
      near: 1,
      layers: [[6.1,1.9],[6.955,1.71],[7.5249999999999995,1.178],[7.848,0.19]]
    },
    {
      t: 'turned',
      at: [6,40.25],
      n: 8,
      slot: 'roof',
      near: 1,
      layers: [[6.1,1.9],[6.955,1.71],[7.5249999999999995,1.178],[7.848,0.19]]
    },
    {
      t: 'turned',
      at: [12.599999999999994,40.8],
      n: 8,
      slot: 'roof',
      near: 1,
      layers: [[6.1,1.9],[6.955,1.71],[7.5249999999999995,1.178],[7.848,0.19]]
    },
    {
      t: 'turned',
      at: [19.199999999999996,41.35],
      n: 8,
      slot: 'roof',
      near: 1,
      layers: [[6.1,1.9],[6.955,1.71],[7.5249999999999995,1.178],[7.848,0.19]]
    },
    {
      t: 'turned',
      at: [25.799999999999997,41.9],
      n: 8,
      slot: 'roof',
      near: 1,
      layers: [[6.1,1.9],[6.955,1.71],[7.5249999999999995,1.178],[7.848,0.19]]
    },
    { t: 'turned', at: [34,-35], n: 6, deg: 30, slot: 'wall', color: 'b3a991', layers: [[6,0.55],[8.6,0.45]], near: 2 },
    { t: 'turned', at: [34,-35], n: 6, deg: 30, slot: 'wall', color: '7c8288', layers: [[8.6,0.65],[9.4,0.05]], near: 2 },
    { t: 'turned', at: [34,-22], n: 6, deg: 30, slot: 'wall', color: 'b3a991', layers: [[6,0.55],[8.6,0.45]], near: 2 },
    { t: 'turned', at: [34,-22], n: 6, deg: 30, slot: 'wall', color: '7c8288', layers: [[8.6,0.65],[9.4,0.05]], near: 2 },
    { t: 'turned', at: [34,-9], n: 6, deg: 30, slot: 'wall', color: 'b3a991', layers: [[6,0.55],[8.6,0.45]], near: 2 },
    { t: 'turned', at: [34,-9], n: 6, deg: 30, slot: 'wall', color: '7c8288', layers: [[8.6,0.65],[9.4,0.05]], near: 2 },
    { t: 'turned', at: [34,4], n: 6, deg: 30, slot: 'wall', color: 'b3a991', layers: [[6,0.55],[8.6,0.45]], near: 2 },
    { t: 'turned', at: [34,4], n: 6, deg: 30, slot: 'wall', color: '7c8288', layers: [[8.6,0.65],[9.4,0.05]], near: 2 },
    { t: 'turned', at: [34,17], n: 6, deg: 30, slot: 'wall', color: 'b3a991', layers: [[6,0.55],[8.6,0.45]], near: 2 },
    { t: 'turned', at: [34,17], n: 6, deg: 30, slot: 'wall', color: '7c8288', layers: [[8.6,0.65],[9.4,0.05]], near: 2 },
    { t: 'turned', at: [34,30], n: 6, deg: 30, slot: 'wall', color: 'b3a991', layers: [[6,0.55],[8.6,0.45]], near: 2 },
    { t: 'turned', at: [34,30], n: 6, deg: 30, slot: 'wall', color: '7c8288', layers: [[8.6,0.65],[9.4,0.05]], near: 2 },
    { t: 'turned', at: [-34,-35], n: 6, deg: 30, slot: 'wall', color: 'b3a991', layers: [[6,0.55],[8.6,0.45]], near: 2 },
    {
      t: 'turned',
      at: [-34,-35],
      n: 6,
      deg: 30,
      slot: 'wall',
      color: '7c8288',
      layers: [[8.6,0.65],[9.4,0.05]],
      near: 2
    },
    { t: 'turned', at: [-34,-23], n: 6, deg: 30, slot: 'wall', color: 'b3a991', layers: [[6,0.55],[8.6,0.45]], near: 2 },
    {
      t: 'turned',
      at: [-34,-23],
      n: 6,
      deg: 30,
      slot: 'wall',
      color: '7c8288',
      layers: [[8.6,0.65],[9.4,0.05]],
      near: 2
    },
    { t: 'turned', at: [-34,-11], n: 6, deg: 30, slot: 'wall', color: 'b3a991', layers: [[6,0.55],[8.6,0.45]], near: 2 },
    {
      t: 'turned',
      at: [-34,-11],
      n: 6,
      deg: 30,
      slot: 'wall',
      color: '7c8288',
      layers: [[8.6,0.65],[9.4,0.05]],
      near: 2
    },
    { t: 'turned', at: [-34,1], n: 6, deg: 30, slot: 'wall', color: 'b3a991', layers: [[6,0.55],[8.6,0.45]], near: 2 },
    { t: 'turned', at: [-34,1], n: 6, deg: 30, slot: 'wall', color: '7c8288', layers: [[8.6,0.65],[9.4,0.05]], near: 2 },
    { t: 'turned', at: [-34,13], n: 6, deg: 30, slot: 'wall', color: 'b3a991', layers: [[6,0.55],[8.6,0.45]], near: 2 },
    { t: 'turned', at: [-34,13], n: 6, deg: 30, slot: 'wall', color: '7c8288', layers: [[8.6,0.65],[9.4,0.05]], near: 2 },
    { t: 'turned', at: [-34,25], n: 6, deg: 30, slot: 'wall', color: 'b3a991', layers: [[6,0.55],[8.6,0.45]], near: 2 },
    { t: 'turned', at: [-34,25], n: 6, deg: 30, slot: 'wall', color: '7c8288', layers: [[8.6,0.65],[9.4,0.05]], near: 2 },
    { t: 'door', mass: 0, edge: 4, w: 3, h: 4.4, head: 'pointed', surround: 'arch' }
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

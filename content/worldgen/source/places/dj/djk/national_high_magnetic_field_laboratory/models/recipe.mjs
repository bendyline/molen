// National High Magnetic Field Laboratory: National High Magnetic Field Laboratory in Tallahassee: a grey ribbed hall that carries the name of the laboratory inside a dark glass frame, a white three-storey office pavilion with deep set windows, large blank magnet halls, a glazed entrance block under a wide flat frame, and a dark round water tank.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'national_high_magnetic_field_laboratory',
  title: 'National High Magnetic Field Laboratory',
  anchor: [-84.3209525,30.4248045],
  heading: -63.435,
  description: 'National High Magnetic Field Laboratory in Tallahassee: a grey ribbed hall that carries the name of the laboratory inside a dark glass frame, a white three-storey office pavilion with deep set windows, large blank magnet halls, a glazed entrance block under a wide flat frame, and a dark round water tank.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[175.32,15.29],[173.47,18.51],[173.01,22.2],[173.7,25.88],[175.66,29.22],[178.65,31.76],[182.11,32.9],[186.14,32.91],[188.79,31.86],[191.78,29.8],[193.86,26.46],[194.89,22.78],[194.43,18.97],[191.89,14.48],[188.67,12.07],[184.99,11.02],[181.19,11.49],[178.31,12.64]]
    },
    { ring: [[28.51,53.29],[46.58,67.56],[52.57,59.96],[34.49,45.69]] }
  ],
  parts: []
};

const design = {
  front: 0,
  bury: 1.5,
  tone: {
    wall: 'dcdcd6',
    wall2: 'c2c8c9',
    trim: 'd3cfc4',
    roof: 'b9bab5',
    base: 'a9aaa5',
    glass: '5d7f83',
    door: '36444a',
    roof2: '5c6266'
  },
  mat: {
    wall: 'concrete_panel',
    wall2: 'metal_standing_seam',
    roof: 'membrane',
    roof2: 'metal_standing_seam',
    trim: 'concrete_plain'
  },
  masses: [
    {
      of: {
        ring: [[-93.5,10.7],[-78.7,-8],[-76.6,-10.7],[-66.5,-23.3],[-36.3,0.8],[-14,-27.1],[35.4,12.4],[23.6,27.3],[16.6,35.9],[-12.7,12.3],[-34.9,40.4],[-65.7,15.8],[-91.4,47.9]]
      },
      h: 11.4,
      floors: 3,
      face: { style: 'ribbon', h: 0.42, sillAt: 0.3, edge: 1.6, glass: '5d7f83' },
      cornice: 'band',
      corniceColor: 'e4e3dd',
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: {
        ring: [[-83.2,-16.4],[-86.4,-29.7],[-74.3,-32.6],[-78.6,-50.4],[-64.2,-53.8],[-66.7,-63.5],[-80.9,-60.1],[-84.5,-74.8],[-94.7,-72.2],[-91.1,-57.6],[-105.2,-54.6],[-112.1,-83.4],[-122.3,-80.9],[-115.4,-52.1],[-131.3,-48.1],[-129,-38.4],[-113.3,-42.2],[-108.9,-24],[-95.4,-21.2],[-96.9,-27.1],[-89.7,-28.9],[-85.9,-14.4]]
      },
      h: 13,
      floors: [4,4,5],
      y: 0.02,
      face: {
        style: 'modern',
        bay: 5.6,
        w: 4.7,
        h: 2.1,
        sillAt: 0.3,
        lights: [3,1],
        surround: 'none',
        glass: '3f5359',
        edge: 0.8
      },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { ring: [[-93.5,10.7],[-122.9,-12.9],[-158.6,32],[-102.2,74.6],[-84.8,52.9],[-91.4,47.9]] },
      h: 8.2,
      y: 0.02,
      slot: 'wall2',
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: {
        ring: [[21.6,29.7],[85.4,80.7],[98.1,64],[121.4,82.5],[159,36.1],[141.5,22.4],[148.3,14.1],[140.1,4.1],[144.7,-1.6],[120.8,-20.5],[116.7,-15],[113.1,-17.5],[77.3,27.7],[54,9.8],[33.6,35.2],[23.6,27.3]]
      },
      h: 9.6,
      y: 0.02,
      slot: 'wall2',
      floors: 2,
      face: 'blank',
      faces: {
        "0": { style: 'ribbon', h: 0.3, sillAt: 0.4, glass: '5d7f83', edge: 2, rows: { "0": 'blank' } },
        "3": { style: 'ribbon', h: 0.3, sillAt: 0.4, glass: '5d7f83', edge: 2 }
      },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-148.35,40,26,3.4,37] },
      h: 10.4,
      y: 0.02,
      slot: 'wall2',
      color: 'd3d7d6',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'flat', parapet: 0.3, coping: 'eef0ee' }
    },
    {
      of: { rect: [104,33,44,34,38.6] },
      y: 9.4,
      h: 5.4,
      slot: 'wall2',
      color: 'b3babc',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [-116,24,34,30,37] },
      y: 8,
      h: 4.6,
      slot: 'wall2',
      color: 'b3babc',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [-39.2,27.37,26,18,38.6] },
      h: 12.4,
      y: 0.02,
      floors: 3,
      face: { style: 'curtain', bay: 2.6, frame: 'e9ebe8', glass: '7fa0a3' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-39.2,27.37,30.5,22.5,38.6] },
      y: 12.4,
      h: 2,
      slot: 'trim',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: 'plan',
      h: 10.6,
      y: 0.02,
      slot: 'roof2',
      face: 'blank',
      cornice: 'none',
      base: { h: 0.4, out: 0.2 },
      roof: { type: 'saucer', rise: 1.3, color: '6d7376' }
    },
    {
      of: 'plan:1',
      h: 5,
      y: 0.02,
      floors: 1,
      face: { style: 'mill', bay: 5, w: 3.2, h: 3.2, sillAt: 0.05, head: 'flat', surround: 'none', glass: '2b2622' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'wall2',
      color: 'b1b8b9',
      near: 1,
      at: [[-149.39,0.35,41.38,25.96,0.2,0.1,37],[-149.39,0.88,41.38,25.96,0.2,0.1,37],[-149.39,1.4100000000000001,41.38,25.96,0.2,0.1,37],[-149.39,1.94,41.38,25.96,0.2,0.1,37],[-149.39,2.47,41.38,25.96,0.2,0.1,37],[-149.39,3.0000000000000004,41.38,25.96,0.2,0.1,37],[-149.39,3.5300000000000002,41.38,25.96,0.2,0.1,37],[-149.39,4.06,41.38,25.96,0.2,0.1,37],[-149.39,4.59,41.38,25.96,0.2,0.1,37],[-149.39,5.12,41.38,25.96,0.2,0.1,37],[-149.39,5.65,41.38,25.96,0.2,0.1,37],[-149.39,6.18,41.38,25.96,0.2,0.1,37],[-149.39,6.71,41.38,25.96,0.2,0.1,37],[-149.39,7.24,41.38,25.96,0.2,0.1,37],[-149.39,7.77,41.38,25.96,0.2,0.1,37],[-149.39,8.3,41.38,25.96,0.2,0.1,37],[-149.39,8.83,41.38,25.96,0.2,0.1,37],[-149.39,9.36,41.38,25.96,0.2,0.1,37],[-149.39,9.89,41.38,25.96,0.2,0.1,37]]
    },
    {
      t: 'boxes',
      slot: 'glass',
      color: '36444a',
      bars: false,
      at: [[-149.91,7.55,41.07,21.2,0.95,0.2,37],[-157.97,0.3,34.98,1.1,7.25,0.2,37],[-142.01,0.3,47.04,1.4,7.25,0.2,37]]
    },
    { t: 'boxes', slot: 'wall2', color: 'cdd2d1', at: [[-150.09,0.3,41.01,18.7,7.2,0.3,37]] },
    {
      t: 'boxes',
      slot: 'wall2',
      color: 'aab2b4',
      near: 1,
      at: [[-150.21,0.6,41.16,18.66,0.2,0.1,37],[-150.21,1.13,41.16,18.66,0.2,0.1,37],[-150.21,1.6600000000000001,41.16,18.66,0.2,0.1,37],[-150.21,2.19,41.16,18.66,0.2,0.1,37],[-150.21,2.72,41.16,18.66,0.2,0.1,37],[-150.21,3.2500000000000004,41.16,18.66,0.2,0.1,37],[-150.21,3.7800000000000002,41.16,18.66,0.2,0.1,37],[-150.21,4.31,41.16,18.66,0.2,0.1,37],[-150.21,4.84,41.16,18.66,0.2,0.1,37],[-150.21,5.37,41.16,18.66,0.2,0.1,37],[-150.21,5.9,41.16,18.66,0.2,0.1,37],[-150.21,6.43,41.16,18.66,0.2,0.1,37],[-150.21,6.96,41.16,18.66,0.2,0.1,37]]
    },
    {
      t: 'boxes',
      slot: 'paint',
      color: '2a2d30',
      near: 1,
      at: [[-156.93,9.3,35.77,0.55,0.55,0.35,37],[-142.73,9.3,46.5,0.55,0.55,0.35,37]]
    },
    { t: 'boxes', slot: 'paint', color: '3c4688', at: [[-156.35,2,36.66,1.9,2.4,0.1,37]] },
    { t: 'boxes', slot: 'paint', color: 'e8e9ec', near: 1, at: [[-156.39,3.75,36.7,1.5,0.28,0.08,37]] },
    {
      t: 'rods',
      slot: 'paint',
      color: 'e8e9ec',
      near: 1,
      lines: [[[-156.9,3.75,36.36],[-156.41,2.3,36.73],0.13],[[-155.91,3.75,37.1],[-156.41,2.3,36.73],0.13]]
    },
    {
      t: 'sign',
      at: [-152.16,39.9],
      deg: 37,
      y: 2.15,
      h: 0.56,
      w: 7.6,
      text: 'NATIONAL\nHIGH MAGNETIC FIELD\nLABORATORY',
      color: '2b2f3a',
      d: 0.1
    },
    { t: 'bands', mass: 2, ys: [2,4,6], h: 0.18, out: 0.08, color: 'aab2b4', near: 1 },
    { t: 'bands', mass: 3, ys: [2.4,9.1], h: 0.18, out: 0.08, color: 'aab2b4', near: 1 },
    {
      t: 'boxes',
      slot: 'trim',
      at: [[-34.84,0,42.24,1.2,12.4,1.2,38.6],[-40.85,0,37.44,1.2,12.4,1.2,38.6],[-46.86,0,32.63,1.2,12.4,1.2,38.6],[-52.8,0,27.89,1.2,12.4,1.2,38.6],[-30.16,0,36.38,1.2,12.4,1.2,38.6],[-25.48,0,30.53,1.2,12.4,1.2,38.6]]
    },
    { t: 'boxes', slot: 'trim', at: [[-45.38,3.6,35.1,9,0.35,3.6,38.6]] },
    { t: 'flag', at: [-22,48], h: 12, color: '7a2432' },
    { t: 'flag', at: [-17,52], h: 12, color: 'b22234' },
    { t: 'flag', at: [-12,56], h: 12, color: '9a5a2c' },
    {
      t: 'rods',
      slot: 'paint',
      color: '767c7f',
      near: 2,
      lines: [
        [[195.1,0.4,22],[195.1,10.6,22],0.09],
        [[194.93,0.4,23.93],[194.93,10.6,23.93],0.09],
        [[194.43,0.4,25.8],[194.43,10.6,25.8],0.09],
        [[193.61,0.4,27.55],[193.61,10.6,27.55],0.09],
        [[192.5,0.4,29.13],[192.5,10.6,29.13],0.09],
        [[191.13,0.4,30.5],[191.13,10.6,30.5],0.09],
        [[189.55,0.4,31.61],[189.55,10.6,31.61],0.09],
        [[187.8,0.4,32.43],[187.8,10.6,32.43],0.09],
        [[185.93,0.4,32.93],[185.93,10.6,32.93],0.09],
        [[184,0.4,33.1],[184,10.6,33.1],0.09],
        [[182.07,0.4,32.93],[182.07,10.6,32.93],0.09],
        [[180.2,0.4,32.43],[180.2,10.6,32.43],0.09],
        [[178.45,0.4,31.61],[178.45,10.6,31.61],0.09],
        [[176.87,0.4,30.5],[176.87,10.6,30.5],0.09],
        [[175.5,0.4,29.13],[175.5,10.6,29.13],0.09],
        [[174.39,0.4,27.55],[174.39,10.6,27.55],0.09],
        [[173.57,0.4,25.8],[173.57,10.6,25.8],0.09],
        [[173.07,0.4,23.93],[173.07,10.6,23.93],0.09],
        [[172.9,0.4,22],[172.9,10.6,22],0.09],
        [[173.07,0.4,20.07],[173.07,10.6,20.07],0.09],
        [[173.57,0.4,18.2],[173.57,10.6,18.2],0.09],
        [[174.39,0.4,16.45],[174.39,10.6,16.45],0.09],
        [[175.5,0.4,14.87],[175.5,10.6,14.87],0.09],
        [[176.87,0.4,13.5],[176.87,10.6,13.5],0.09],
        [[178.45,0.4,12.39],[178.45,10.6,12.39],0.09],
        [[180.2,0.4,11.57],[180.2,10.6,11.57],0.09],
        [[182.07,0.4,11.07],[182.07,10.6,11.07],0.09],
        [[184,0.4,10.9],[184,10.6,10.9],0.09],
        [[185.93,0.4,11.07],[185.93,10.6,11.07],0.09],
        [[187.8,0.4,11.57],[187.8,10.6,11.57],0.09],
        [[189.55,0.4,12.39],[189.55,10.6,12.39],0.09],
        [[191.13,0.4,13.5],[191.13,10.6,13.5],0.09],
        [[192.5,0.4,14.87],[192.5,10.6,14.87],0.09],
        [[193.61,0.4,16.45],[193.61,10.6,16.45],0.09],
        [[194.43,0.4,18.2],[194.43,10.6,18.2],0.09],
        [[194.93,0.4,20.07],[194.93,10.6,20.07],0.09]
      ]
    },
    {
      t: 'boxes',
      slot: 'wall2',
      color: 'a9afb0',
      near: 1,
      at: [[-52,11.4,8,9,2.4,5,38.6],[8,11.4,6,8,2.2,5,38.6],[-98,13,-44,8,2.4,6,-14],[52,9.6,36,7,2,5,38.6],[128,9.6,8,7,2,5,38.6],[-104,8.2,58,6,1.8,4,37]]
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

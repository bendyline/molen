// The Venetian Macao: The Venetian Macao, a casino resort of 2007 on the Cotai Strip. A cream-colored hotel tower bends in a crescent above a wide podium; along the lagoon stand copies of Venetian palaces, and the red-brick bell tower and the Rialto bridge stand at the road. The Four Seasons towers next door are not part of it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'the_venetian_macao',
  title: 'The Venetian Macao',
  anchor: [113.56115248,22.14811244],
  heading: 0,
  description: 'The Venetian Macao, a casino resort of 2007 on the Cotai Strip. A cream-colored hotel tower bends in a crescent above a wide podium; along the lagoon stand copies of Venetian palaces, and the red-brick bell tower and the Rialto bridge stand at the road. The Four Seasons towers next door are not part of it.',
  estimates: ["Outline and wall positions follow the mapped building and 1 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-164.91,-10.39],[-170.72,117.65],[-151.36,118.48],[-154.13,181.81],[-120.11,182.91],[-106.56,190.93],[-67.57,154.43],[-46.27,154.98],[-47.38,181.81],[-12.26,183.19],[-11.7,156.64],[101.13,163],[108.32,41.87],[122.98,41.87],[123.53,25.83],[188.52,28.6],[190.73,-35.28],[148.14,-36.11],[148.42,-45.24],[157.55,-44.96],[160.31,-87],[150.36,-87.83],[145.93,-108.29],[132.93,-108.85],[141.51,-112.44],[152.29,-145.35],[127.68,-160.56],[131,-171.62],[89.51,-177.15],[90.07,-189.6],[64.07,-190.43],[63.79,-177.43],[6.83,-180.2],[6.27,-173.56],[-55.12,-170.24],[-71.71,-156.97],[-109.6,-161.67],[-156.62,-118.25],[-178.74,-120.19],[-179.29,-78.15],[-188.14,-78.15],[-190.08,-11.5]]
    },
    { ring: [[-106.56,190.93],[-58.72,146.13],[-96.88,105.48],[-145.55,149.17]] },
    { ring: [[-164.91,-10.39],[-270.28,-15.1],[-276.09,112.95],[-170.72,117.65]] },
    { ring: [[-172.1,253.99],[-166.02,117.65],[-219.67,115.44],[-225.75,251.5]] },
    { ring: [[182.71,82.25],[185.2,28.32],[140.12,26.39],[137.63,80.31]] }
  ],
  parts: [
    {
      ring: [[-55.4,26.11],[-52.63,-45.52],[-1.47,-92.53],[26.46,-91.98],[31.99,-102.49],[27.57,-124.33],[-12.53,-125.44],[-84.71,-59.07],[-88.03,37.45],[-22.21,108.25],[17.89,109.63],[18.99,78.38],[-8.11,77.27]]
    }
  ]
};

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: 'ede4d0',
    wall2: 'd9b0a0',
    trim: 'f4efe4',
    roof: 'cfc8b8',
    roof2: 'b4694c',
    base: 'd8cfbd',
    glass: '5e7d93',
    door: '5a4632',
    gold: 'c9a24a'
  },
  mat: {
    wall: 'stucco',
    wall2: 'stucco',
    trim: 'stone_limestone',
    roof: 'membrane',
    roof2: 'tile_ceramic',
    base: 'stone_limestone'
  },
  masses: [
    {
      of: 'plan',
      h: 24,
      floors: 3,
      face: { style: 'palazzo', bay: 11, w: 4, h: 0.56 },
      base: { h: 2, out: 0.3 },
      courses: true,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.4 }
    },
    {
      of: 'part:0',
      h: 134,
      floors: 12,
      face: { style: 'modern', bay: 5.8, w: 2.9, h: 0.93, lights: [2,3], rows: { "11": { none: true, n: 0 } } },
      base: false,
      courses: [10],
      cornice: 'classical',
      corniceScale: 2.4,
      roof: { type: 'flat', parapet: 2 }
    },
    {
      of: { rect: [7.6,-108.5,40.6,34.4,0] },
      h: 146,
      floors: 12,
      face: { style: 'modern', bay: 6, w: 3, h: 0.93, lights: [2,3], rows: { "11": { head: 'round', h: 0.8, w: 4 } } },
      base: false,
      courses: [10],
      cornice: 'classical',
      corniceScale: 2.4,
      quoins: 'f4efe4',
      roof: { type: 'flat', parapet: 2 }
    },
    {
      of: { rect: [4.6,93,38,33.4,1] },
      h: 146,
      floors: 12,
      face: { style: 'modern', bay: 6, w: 3, h: 0.93, lights: [2,3], rows: { "11": { head: 'round', h: 0.8, w: 4 } } },
      base: false,
      courses: [10],
      cornice: 'classical',
      corniceScale: 2.4,
      quoins: 'f4efe4',
      roof: { type: 'flat', parapet: 2 }
    },
    {
      of: { rect: [-70.6,-10,38,36,1.5] },
      h: 146,
      floors: 12,
      face: { style: 'modern', bay: 6, w: 3, h: 0.93, lights: [2,3], rows: { "11": { head: 'round', h: 0.8, w: 4 } } },
      base: false,
      courses: [10],
      cornice: 'classical',
      corniceScale: 2.4,
      quoins: 'f4efe4',
      roof: { type: 'flat', parapet: 2 }
    },
    { of: 'plan:1', h: 30, floors: 1, face: 'blank', cornice: 'simple', roof: { type: 'flat', parapet: 1 } },
    {
      of: 'plan:2',
      h: 28,
      floors: 2,
      face: { style: 'palazzo', bay: 12, w: 4, h: 0.5 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: 'plan:3',
      h: 22,
      floors: 2,
      face: { style: 'palazzo', bay: 12, w: 4, h: 0.5 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: {
        ring: [[158.59794005605033,-44.935846710682476],[161.29794005605035,-86.93584671068248],[146.32883921529535,-87.8981460504453],[143.62883921529533,-45.898146050445305]]
      },
      h: 28,
      floors: [6,7,6,5],
      slot: 'trim',
      color: 'efeae0',
      face: { style: 'gothic', bay: 5.2, w: 2.2, h: 0.66, surround: 'arch' },
      courses: true,
      cornice: 'classical',
      roof: { type: 'hip', pitch: 20, slot: 'roof2' }
    },
    {
      of: {
        ring: [[151.37674434317188,-88.01440729484261],[146.87674434317188,-108.51440729484261],[134.17906788193739,-105.7271124618887],[138.67906788193739,-85.2271124618887]]
      },
      h: 23,
      floors: 4,
      slot: 'wall2',
      color: 'cf9a84',
      face: { style: 'gothic', bay: 4.6, w: 1.8, h: 0.6, surround: 'arch' },
      courses: true,
      cornice: 'classical',
      roof: { type: 'hip', pitch: 20, slot: 'roof2' }
    },
    {
      of: {
        ring: [[142.45011735540035,-112.08810737269533],[153.25011735540036,-144.98810737269534],[138.9983570243949,-149.6664967822655],[128.19835702439488,-116.76649678226552]]
      },
      h: 29,
      floors: [6,7,7,5],
      color: 'dcae58',
      face: { style: 'gothic', bay: 3.4, w: 1.7, h: 0.6, surround: 'arch' },
      courses: true,
      cornice: 'classical',
      roof: { type: 'hip', pitch: 20, slot: 'roof2' }
    },
    {
      of: {
        ring: [[152.82813598054008,-146.14915981184876],[128.22813598054006,-161.44915981184874],[121.36236823351919,-150.41008225781516],[145.96236823351921,-135.11008225781518]]
      },
      h: 32,
      floors: 4,
      slot: 'trim',
      color: 'f0ece2',
      face: { style: 'gothic', bay: 4, w: 2, h: 0.68, surround: 'arch' },
      courses: true,
      cornice: 'classical',
      roof: { type: 'hip', pitch: 20, slot: 'roof2' }
    },
    {
      of: {
        ring: [[131.3330299893738,-172.54291623497406],[107.83302998937383,-180.84291623497407],[103.50364012751416,-168.58500518031119],[127.00364012751416,-160.28500518031117]]
      },
      h: 25,
      floors: 4,
      slot: 'wall2',
      color: 'a8694f',
      face: { style: 'gothic', bay: 4.4, w: 1.8, h: 0.6, surround: 'arch' },
      courses: true,
      cornice: 'classical',
      roof: { type: 'hip', pitch: 20, slot: 'roof2' }
    },
    {
      of: {
        ring: [[90.13075467578697,-190.59952696307664],[64.13075467578697,-191.39952696307665],[63.66943453898235,-176.40662251692686],[89.66943453898236,-175.60662251692685]]
      },
      h: 27,
      floors: 4,
      slot: 'trim',
      color: 'efeae0',
      face: { style: 'gothic', bay: 4.4, w: 1.9, h: 0.62, surround: 'arch' },
      courses: true,
      cornice: 'classical',
      roof: { type: 'hip', pitch: 20, slot: 'roof2' }
    },
    {
      of: {
        ring: [[189.49940785540608,28.634408408167346],[191.69940785540606,-35.26559159183265],[156.7201329161931,-36.46988587768974],[154.52013291619312,27.430114122310258]]
      },
      h: 28,
      floors: [7,6,15],
      slot: 'wall2',
      color: 'e3bfae',
      face: { style: 'gothic', bay: 4.2, w: 2.8, h: 0.84, surround: 'arch', rows: { "2": { bay: 9, w: 3.2, h: 0.42 } } },
      courses: true,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.4, crenel: { w: 1.2, gap: 1.2, h: 2.2, t: 0.4, style: 'pointed' } }
    },
    {
      of: 'plan:4',
      h: 11,
      floors: 1,
      slot: 'trim',
      color: 'efeae0',
      face: { style: 'arched', bay: 6, w: 4, h: 0.8 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [211.7,43.2],
      deg: 2.6,
      w: 18.4,
      h: 13,
      stages: [1,1],
      belfry: false,
      face: 'arched',
      slot: 'trim',
      color: 'efeae0',
      top: 'flat',
      parapet: 1,
      cornice: 'classical'
    },
    {
      t: 'tower',
      at: [211.7,43.2],
      deg: 2.6,
      w: 13,
      y: 13,
      h: 48,
      stages: 1,
      belfry: false,
      face: 'blank',
      slot: 'roof2',
      color: 'a55a42',
      top: 'flat',
      cornice: 'classical',
      pilasters: true
    },
    {
      t: 'tower',
      at: [211.7,43.2],
      deg: 2.6,
      w: 12.8,
      y: 61,
      h: 10,
      stages: 1,
      belfry: { n: 4, w: 1.8, h: 0.7 },
      slot: 'trim',
      color: 'f2ede2',
      top: 'flat',
      cornice: 'classical'
    },
    {
      t: 'tower',
      at: [211.7,43.2],
      deg: 2.6,
      w: 11.4,
      y: 71,
      h: 6.4,
      stages: 1,
      belfry: false,
      face: 'blank',
      slot: 'roof2',
      color: 'a55a42',
      top: 'pyramid',
      topH: 17,
      topSlot: 'roof',
      topColor: '7f9c8c',
      finial: false,
      cornice: 'classical'
    },
    { t: 'statue', at: [211.7,43.2], y: 93.6, h: 3.4, pedestal: [0.6,0.5], color: 'c9a24a' },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'f0ece2',
      faces: [
        [[197.6,0,71],[197.6,0,75.5],[197.6,3.633333333333333,75.5],[197.6,2.4,71]],
        [[197.6,0,75.5],[197.6,2.832864975063611,80],[197.6,4.866666666666667,80],[197.6,3.633333333333333,75.5]],
        [[197.6,2.832864975063611,80],[197.6,4.699999999999999,84.5],[197.6,6.1,84.5],[197.6,4.866666666666667,80]],
        [[197.6,4.699999999999999,84.5],[197.6,5.933333333333334,89],[197.6,7.333333333333334,89],[197.6,6.1,84.5]],
        [[197.6,5.933333333333334,89],[197.6,6.622051815557915,93.5],[197.6,8.566666666666666,93.5],[197.6,7.333333333333334,89]],
        [[197.6,6.622051815557915,93.5],[197.6,6.8,98],[197.6,9.8,98],[197.6,8.566666666666666,93.5]],
        [[197.6,6.8,98],[197.6,6.622051815557915,102.5],[197.6,8.566666666666666,102.5],[197.6,9.8,98]],
        [[197.6,6.622051815557915,102.5],[197.6,5.933333333333334,107],[197.6,7.333333333333334,107],[197.6,8.566666666666666,102.5]],
        [[197.6,5.933333333333334,107],[197.6,4.699999999999999,111.5],[197.6,6.1,111.5],[197.6,7.333333333333334,107]],
        [[197.6,4.699999999999999,111.5],[197.6,2.832864975063611,116],[197.6,4.866666666666667,116],[197.6,6.1,111.5]],
        [[197.6,2.832864975063611,116],[197.6,0,120.5],[197.6,3.633333333333333,120.5],[197.6,4.866666666666667,116]],
        [[197.6,0,120.5],[197.6,0,125],[197.6,2.4,125],[197.6,3.633333333333333,120.5]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'f0ece2',
      faces: [
        [[212.4,0,71],[212.4,0,75.5],[212.4,3.633333333333333,75.5],[212.4,2.4,71]],
        [[212.4,0,75.5],[212.4,2.832864975063611,80],[212.4,4.866666666666667,80],[212.4,3.633333333333333,75.5]],
        [[212.4,2.832864975063611,80],[212.4,4.699999999999999,84.5],[212.4,6.1,84.5],[212.4,4.866666666666667,80]],
        [[212.4,4.699999999999999,84.5],[212.4,5.933333333333334,89],[212.4,7.333333333333334,89],[212.4,6.1,84.5]],
        [[212.4,5.933333333333334,89],[212.4,6.622051815557915,93.5],[212.4,8.566666666666666,93.5],[212.4,7.333333333333334,89]],
        [[212.4,6.622051815557915,93.5],[212.4,6.8,98],[212.4,9.8,98],[212.4,8.566666666666666,93.5]],
        [[212.4,6.8,98],[212.4,6.622051815557915,102.5],[212.4,8.566666666666666,102.5],[212.4,9.8,98]],
        [[212.4,6.622051815557915,102.5],[212.4,5.933333333333334,107],[212.4,7.333333333333334,107],[212.4,8.566666666666666,102.5]],
        [[212.4,5.933333333333334,107],[212.4,4.699999999999999,111.5],[212.4,6.1,111.5],[212.4,7.333333333333334,107]],
        [[212.4,4.699999999999999,111.5],[212.4,2.832864975063611,116],[212.4,4.866666666666667,116],[212.4,6.1,111.5]],
        [[212.4,2.832864975063611,116],[212.4,0,120.5],[212.4,3.633333333333333,120.5],[212.4,4.866666666666667,116]],
        [[212.4,0,120.5],[212.4,0,125],[212.4,2.4,125],[212.4,3.633333333333333,120.5]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'e6e0d3',
      faces: [
        [[197.6,2.4,71],[212.4,2.4,71],[212.4,3.633333333333333,75.5],[197.6,3.633333333333333,75.5]],
        [[197.6,3.633333333333333,75.5],[212.4,3.633333333333333,75.5],[212.4,4.866666666666667,80],[197.6,4.866666666666667,80]],
        [[197.6,4.866666666666667,80],[212.4,4.866666666666667,80],[212.4,6.1,84.5],[197.6,6.1,84.5]],
        [[197.6,6.1,84.5],[212.4,6.1,84.5],[212.4,7.333333333333334,89],[197.6,7.333333333333334,89]],
        [[197.6,7.333333333333334,89],[212.4,7.333333333333334,89],[212.4,8.566666666666666,93.5],[197.6,8.566666666666666,93.5]],
        [[197.6,8.566666666666666,93.5],[212.4,8.566666666666666,93.5],[212.4,9.8,98],[197.6,9.8,98]],
        [[197.6,9.8,98],[212.4,9.8,98],[212.4,8.566666666666666,102.5],[197.6,8.566666666666666,102.5]],
        [[197.6,8.566666666666666,102.5],[212.4,8.566666666666666,102.5],[212.4,7.333333333333334,107],[197.6,7.333333333333334,107]],
        [[197.6,7.333333333333334,107],[212.4,7.333333333333334,107],[212.4,6.1,111.5],[197.6,6.1,111.5]],
        [[197.6,6.1,111.5],[212.4,6.1,111.5],[212.4,4.866666666666667,116],[197.6,4.866666666666667,116]],
        [[197.6,4.866666666666667,116],[212.4,4.866666666666667,116],[212.4,3.633333333333333,120.5],[197.6,3.633333333333333,120.5]],
        [[197.6,3.633333333333333,120.5],[212.4,3.633333333333333,120.5],[212.4,2.4,125],[197.6,2.4,125]]
      ]
    },
    {
      near: 1,
      t: 'gate',
      at: [205,76.5],
      deg: 90,
      y: 2.733333333333333,
      w: 4.3,
      h: 4.6,
      thick: 8,
      arches: [{"w":2.6,"h":3.7}],
      slot: 'trim',
      color: 'f0ece2',
      cornice: 'none'
    },
    {
      near: 1,
      t: 'gate',
      at: [205,81],
      deg: 90,
      y: 3.9666666666666672,
      w: 4.3,
      h: 4.6,
      thick: 8,
      arches: [{"w":2.6,"h":3.7}],
      slot: 'trim',
      color: 'f0ece2',
      cornice: 'none'
    },
    {
      near: 1,
      t: 'gate',
      at: [205,85.5],
      deg: 90,
      y: 5.199999999999999,
      w: 4.3,
      h: 4.6,
      thick: 8,
      arches: [{"w":2.6,"h":3.7}],
      slot: 'trim',
      color: 'f0ece2',
      cornice: 'none'
    },
    {
      near: 1,
      t: 'gate',
      at: [205,90],
      deg: 90,
      y: 6.433333333333334,
      w: 4.3,
      h: 4.6,
      thick: 8,
      arches: [{"w":2.6,"h":3.7}],
      slot: 'trim',
      color: 'f0ece2',
      cornice: 'none'
    },
    {
      near: 1,
      t: 'gate',
      at: [205,106],
      deg: 90,
      y: 6.433333333333334,
      w: 4.3,
      h: 4.6,
      thick: 8,
      arches: [{"w":2.6,"h":3.7}],
      slot: 'trim',
      color: 'f0ece2',
      cornice: 'none'
    },
    {
      near: 1,
      t: 'gate',
      at: [205,110.5],
      deg: 90,
      y: 5.199999999999999,
      w: 4.3,
      h: 4.6,
      thick: 8,
      arches: [{"w":2.6,"h":3.7}],
      slot: 'trim',
      color: 'f0ece2',
      cornice: 'none'
    },
    {
      near: 1,
      t: 'gate',
      at: [205,115],
      deg: 90,
      y: 3.9666666666666672,
      w: 4.3,
      h: 4.6,
      thick: 8,
      arches: [{"w":2.6,"h":3.7}],
      slot: 'trim',
      color: 'f0ece2',
      cornice: 'none'
    },
    {
      near: 1,
      t: 'gate',
      at: [205,119.5],
      deg: 90,
      y: 2.733333333333333,
      w: 4.3,
      h: 4.6,
      thick: 8,
      arches: [{"w":2.6,"h":3.7}],
      slot: 'trim',
      color: 'f0ece2',
      cornice: 'none'
    },
    {
      t: 'gate',
      at: [205,98],
      deg: 90,
      y: 9.2,
      w: 8.4,
      h: 6,
      thick: 10,
      arches: [{"w":5,"h":5}],
      slot: 'trim',
      color: 'f0ece2',
      cornice: 'classical',
      roof: { type: 'gable', dir: 0, rise: 2.4, slot: 'trim', color: 'e6e0d3' }
    },
    {
      t: 'cupola',
      at: [172,-4],
      y: 28,
      r: 6,
      n: 12,
      columns: 0,
      drum: 4,
      rise: 6,
      shape: 'dome',
      color: 'efeae0',
      dome: '8fa79a',
      roofSlot: 'roof',
      lantern: true,
      near: 1
    }
  ],
  bury: 1.55
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

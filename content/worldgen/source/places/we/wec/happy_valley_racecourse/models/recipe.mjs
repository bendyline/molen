// Happy Valley Racecourse: City racecourse in a valley on Hong Kong Island. A bent line of tall grandstands follows the south-west side of the track, each with long open balconies in tiers below a flat roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'happy_valley_racecourse',
  title: 'Happy Valley Racecourse',
  anchor: [114.182,22.2728449],
  heading: 53,
  description: 'City racecourse in a valley on Hong Kong Island. A bent line of tall grandstands follows the south-west side of the track, each with long open balconies in tiers below a flat roof.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -284.7,
    z: 33.9,
    step: 20,
    nx: 25,
    h: [13.3,13.4,12.3,9.5,6.7,2,-1.6,-1.6,-2,-3,-2.3,-2.5,-1.7,-1.6,-0.2,0.4,-1.8,-4.4,-5.8,-6.5,-5.1,-3.9,-3.7,-3.5,-3.1,11.2,12.2,12.9,10.2,8.6,4.1,-0.3,-2.1,-4.7,-6.2,-4.8,-2.1,0.2,0.3,-0.9,-1.4,-3.1,-5,-5,-4.3,-4,-3.3,-2.4,-1.3,0.8,9.5,9.5,10.7,8.9,6.3,4.5,1,-2,-5.2,-7.5,-6,-1.3,1.9,3.9,2.6,0,-2.4,-4,-3.6,-2.6,-2.4,-2.2,-1.4,1,3.6,10.7,10.9,11.1,10.4,9.1,7.3,4.8,1.4,-3.5,-6.5,-5.8,-2,2.7,6.1,6.6,2.9,-1.2,-2.5,-1.2,-0.1,-0.2,-0.2,-0.4,0.1,2.7,13.5,13.3,12.9,13.3,12,9.8,8.2,5.4,-0.1,-4.9,-5.8,-3.6,1.9,6.4,8.4,6,1.1,0.4,3.1,5.1,5,4.2,3.2,1.1,-0.5,17.6,15.8,15.3,15.3,14.5,12.4,10.8,8.3,2,-3.7,-4.8,-1.8,3.4,7.6,9.7,9.6,6,4.5,7.3,10.9,11.6,11.7,10.3,4.8,-1.6,19.7,16.9,15.9,15.7,15.9,15.3,14.2,12,6.9,-0.2,-1,1.6,6.2,9.1,10,10.8,10.5,10.4,12.3,15.5,17.5,19.7,17.3,10.4,2.8,20.8,16,13.7,14.1,14.6,15,15.4,15,13.5,8.8,5.9,6.7,10.5,12.3,12.5,14.1,14.3,15.6,18.4,19.7,20.6,22.1,20.6,14.1,7.6,21.5,14.9,12.6,11.7,11,10.6,11.5,13.3,15.3,16.5,14.4,14.3,18.2,20.4,20.5,21.4,19.8,19.9,22.2,22.7,20.6,19,18.4,14.6,12.4,21.5,16.9,13.8,11,9.3,8.4,8.8,11.1,14.8,18.1,19.1,18.9,22.8,26.3,26.3,27.2,24.8,22,23.7,24.5,19.1,15.4,14,13.8,15.9]
  }
};

const design = {
  bury: 3,
  tone: {
    wall: 'd6d0c0',
    wall2: 'c3beb0',
    roof: '9b9c98',
    trim: 'efe9d8',
    base: 'aaa69a',
    glass: '34454f',
    door: '39434a',
    metal: '8a8f92'
  },
  mat: { wall: 'concrete_panel', wall2: 'concrete_plain', roof: 'membrane', trim: 'concrete_plain', base: 'concrete_plain' },
  masses: [
    {
      of: { ring: [[-20,174.6],[35.3,169.4],[153.1,133.4],[154.6,158],[59.9,187.7],[31.6,193.7],[0.8,199.2],[-8.4,199.2]] },
      h: 8.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'ribbon', h: 0.34 },
      roof: { type: 'flat', color: 'b5b1a4' }
    },
    {
      of: {
        ring: [[-19.4,180.97],[36.55,175.71],[154.97,139.52],[154.6,158],[59.9,187.7],[31.6,193.7],[0.8,199.2],[-8.4,199.2]]
      },
      grow: -0.06,
      y: 8.4,
      h: 20.6,
      floors: 5,
      face: { style: 'curtain', h: 0.6, sillAt: 0.2, mullion: 3, edge: 0.3 },
      base: false,
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[-20.09,173.6],[35.11,168.41],[152.81,132.44],[155.73,142.01],[37.05,178.27],[-19.16,183.56]] },
      y: 29.9,
      h: 0.8,
      floors: 1,
      slot: 'trim',
      face: 'blank',
      base: false,
      roof: { type: 'flat', color: 'cfcabb' }
    },
    {
      of: { ring: [[-84.6,161.3],[-20.4,174.7],[-8.8,199.4],[-88.6,178.4]] },
      h: 8.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'ribbon', h: 0.34 },
      roof: { type: 'flat', color: 'b5b1a4' }
    },
    {
      of: { ring: [[-85.91,167.56],[-21.71,180.96],[-8.8,199.4],[-88.6,178.4]] },
      grow: -0.06,
      y: 8.4,
      h: 20.6,
      floors: 5,
      face: { style: 'curtain', h: 0.6, sillAt: 0.2, mullion: 3, edge: 0.3 },
      base: false,
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[-84.4,160.32],[-20.2,173.72],[-22.24,183.51],[-86.44,170.11]] },
      y: 29.9,
      h: 0.8,
      floors: 1,
      slot: 'trim',
      face: 'blank',
      base: false,
      roof: { type: 'flat', color: 'cfcabb' }
    },
    {
      of: { ring: [[-199.8,127.7],[-130.9,146.7],[-85.1,161.2],[-89.1,178.2],[-136,162.6],[-204.6,143.6]] },
      h: 8.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'ribbon', h: 0.34 },
      roof: { type: 'flat', color: 'b5b1a4' }
    },
    {
      of: { ring: [[-201.5,133.87],[-132.72,152.84],[-87.03,167.3],[-89.1,178.2],[-136,162.6],[-204.6,143.6]] },
      grow: -0.06,
      y: 8.4,
      h: 23.6,
      floors: 5,
      face: { style: 'curtain', h: 0.6, sillAt: 0.2, mullion: 3, edge: 0.3 },
      base: false,
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[-199.53,126.74],[-130.62,145.74],[-84.8,160.25],[-87.82,169.78],[-133.46,155.33],[-202.19,136.38]] },
      y: 32.9,
      h: 0.8,
      floors: 1,
      slot: 'trim',
      face: 'blank',
      base: false,
      roof: { type: 'flat', color: 'cfcabb' }
    },
    {
      of: {
        ring: [[-200.7,127],[-242.2,98.5],[-257.7,82.6],[-279.9,40.9],[-261.7,38.4],[-243,72.3],[-225.4,93.5],[-191.3,118.1],[-196.4,127.1]]
      },
      h: 14,
      floors: 2,
      face: { style: 'curtain', h: 0.7, sillAt: 0.16, mullion: 2.4 },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { ring: [[-254.2,111.9],[-242.6,100.4],[-239.6,100.8],[-201,126.9],[-209.7,140.2],[-240.6,127.9]] },
      h: 20,
      floors: 4,
      face: { style: 'ribbon', h: 0.45 },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { ring: [[153.4,133.3],[152.1,129.2],[170.3,126.6],[173.3,144.8],[161.1,151.2]] },
      h: 11,
      floors: 2,
      face: { style: 'ribbon', h: 0.45 },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    {
      t: 'prism',
      of: { ring: [[-19.89,175.79],[35.53,170.58],[153.45,134.55],[155.03,139.71],[36.59,175.91],[-19.38,181.17]] },
      y: 11.92,
      h: 1.5,
      slot: 'trim',
      color: 'efe9d8',
      top: 'b9b4a6'
    },
    {
      t: 'prism',
      of: { ring: [[-19.84,176.29],[35.63,171.08],[153.6,135.03],[155.03,139.71],[36.59,175.91],[-19.38,181.17]] },
      y: 16.04,
      h: 1.5,
      slot: 'trim',
      color: 'e6d9b4',
      top: 'b9b4a6'
    },
    {
      t: 'prism',
      of: { ring: [[-19.79,176.79],[35.73,171.57],[153.74,135.5],[155.03,139.71],[36.59,175.91],[-19.38,181.17]] },
      y: 20.16,
      h: 1.5,
      slot: 'trim',
      color: 'efe9d8',
      top: 'b9b4a6'
    },
    {
      t: 'prism',
      of: { ring: [[-19.75,177.29],[35.83,172.06],[153.89,135.98],[155.03,139.71],[36.59,175.91],[-19.38,181.17]] },
      y: 24.28,
      h: 1.5,
      slot: 'trim',
      color: 'e6d9b4',
      top: 'b9b4a6'
    },
    {
      t: 'prism',
      of: { ring: [[-84.85,162.47],[-20.65,175.87],[-21.75,181.16],[-85.95,167.76]] },
      y: 11.92,
      h: 1.5,
      slot: 'trim',
      color: 'efe9d8',
      top: 'b9b4a6'
    },
    {
      t: 'prism',
      of: { ring: [[-84.95,162.96],[-20.75,176.36],[-21.75,181.16],[-85.95,167.76]] },
      y: 16.04,
      h: 1.5,
      slot: 'trim',
      color: 'e6d9b4',
      top: 'b9b4a6'
    },
    {
      t: 'prism',
      of: { ring: [[-85.05,163.45],[-20.85,176.85],[-21.75,181.16],[-85.95,167.76]] },
      y: 20.16,
      h: 1.5,
      slot: 'trim',
      color: 'efe9d8',
      top: 'b9b4a6'
    },
    {
      t: 'prism',
      of: { ring: [[-85.15,163.94],[-20.95,177.34],[-21.75,181.16],[-85.95,167.76]] },
      y: 24.28,
      h: 1.5,
      slot: 'trim',
      color: 'e6d9b4',
      top: 'b9b4a6'
    },
    {
      t: 'prism',
      of: { ring: [[-200.12,128.86],[-131.24,147.85],[-85.46,162.34],[-87.09,167.49],[-132.77,153.03],[-201.55,134.06]] },
      y: 12.52,
      h: 1.5,
      slot: 'trim',
      color: 'efe9d8',
      top: 'b9b4a6'
    },
    {
      t: 'prism',
      of: { ring: [[-200.25,129.34],[-131.38,148.33],[-85.61,162.82],[-87.09,167.49],[-132.77,153.03],[-201.55,134.06]] },
      y: 17.24,
      h: 1.5,
      slot: 'trim',
      color: 'e6d9b4',
      top: 'b9b4a6'
    },
    {
      t: 'prism',
      of: { ring: [[-200.38,129.82],[-131.52,148.81],[-85.76,163.3],[-87.09,167.49],[-132.77,153.03],[-201.55,134.06]] },
      y: 21.96,
      h: 1.5,
      slot: 'trim',
      color: 'efe9d8',
      top: 'b9b4a6'
    },
    {
      t: 'prism',
      of: { ring: [[-200.52,130.3],[-131.67,149.29],[-85.91,163.77],[-87.09,167.49],[-132.77,153.03],[-201.55,134.06]] },
      y: 26.68,
      h: 1.5,
      slot: 'trim',
      color: 'e6d9b4',
      top: 'b9b4a6'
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

// Takahama Nuclear Power Plant: Takahama nuclear power plant on Wakasa Bay: two pairs of reactors in a valley between wooded hills. Units 1 and 2 stand in tall gray cylinders with a green stripe under a nearly flat lid, units 3 and 4 by the water in shorter cylinders with round cream domes, each pair behind a long turbine hall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'takahama_nuclear_power_plant',
  title: 'Takahama Nuclear Power Plant',
  anchor: [135.5039556,35.5219917],
  heading: 6,
  description: 'Takahama nuclear power plant on Wakasa Bay: two pairs of reactors in a valley between wooded hills. Units 1 and 2 stand in tall gray cylinders with a green stripe under a nearly flat lid, units 3 and 4 by the water in shorter cylinders with round cream domes, each pair behind a long turbine hall.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: {
    wall: 'cfcabb',
    wall2: 'b9bbb4',
    trim: 'c6c3b6',
    base: 'a9a79e',
    roof: 'a39a8c',
    roof2: '8c7a68',
    glass: '4a5358',
    door: '7f8886'
  },
  mat: {
    wall: 'concrete_panel',
    wall2: 'concrete_plain',
    trim: 'concrete_plain',
    base: 'concrete_plain',
    roof: 'membrane',
    roof2: 'membrane'
  },
  masses: [
    {
      of: { ring: [[307.7,-24.4],[125.3,-118.1],[107.2,-57.8],[279.5,30.6]] },
      h: 31,
      floors: [9,8,7,7],
      face: { style: 'ribbon', h: 0.18, mullion: 3, edge: 6, rows: { "1": 'blank', "3": 'blank' } },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.9, slot: 'roof2' },
      slot: 'wall2',
      color: 'bdc4c6'
    },
    {
      of: { ring: [[-140.3,-46],[-321.9,-140],[-337.5,-109.5],[-156.1,-15.5]] },
      h: 28,
      floors: [9,10,9],
      face: { style: 'ribbon', h: 0.18, mullion: 3, edge: 6, rows: { "1": 'blank' } },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: {
        ring: [[319.9,-87.7],[287.6,-104.4],[284.1,-97.9],[200.1,-141.1],[204.8,-150.2],[174.1,-166],[147.5,-114.3],[125.3,-118.1],[291.7,-32.7]]
      },
      h: 18,
      floors: 3,
      face: { style: 'ribbon', h: 0.16, mullion: 3, edge: 8 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: {
        ring: [[-337.5,-109.5],[-362.2,-65.2],[-342.8,-54.5],[-364.1,-20.3],[-389.4,-33.5],[-399.7,-15.1],[-193.6,87.9],[-183.8,70.3],[-204.7,59.3],[-175.9,12.5],[-166.1,17.6],[-149.6,-11.8],[-139.3,-6.5],[-156.1,-15.5]]
      },
      h: 13,
      floors: 2,
      face: { style: 'ribbon', h: 0.16, mullion: 3, edge: 8 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { ring: [[-156.6,-82.9],[-169.2,-61],[-140.3,-46],[-139.3,-6.5],[-112.2,-60.7]] },
      h: 20,
      floors: 3,
      face: { style: 'ribbon', h: 0.2, mullion: 3, edge: 6 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: {
        ring: [[-255,-94],[-250.1,-102.9],[-294.2,-125.1],[-282.7,-146.1],[-300.9,-155.9],[-312.4,-134.9],[-339.8,-149.6],[-354.7,-121.9],[-336.9,-112.3]]
      },
      h: 12,
      floors: 2,
      face: { style: 'ribbon', h: 0.2, mullion: 3, edge: 4 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.8 },
      near: 1
    },
    {
      of: { rect: [-268,-12,62,44,27.2] },
      y: 0.02,
      h: 30,
      floors: 4,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [238,-98,62,34,27.2] },
      y: 0.02,
      h: 32,
      floors: 5,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.8 },
      slot: 'wall2'
    },
    {
      of: { rect: [-182,44,20,44,27.2] },
      y: 0.02,
      h: 22,
      floors: 3,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-352,-28,22,30,27.2] },
      y: 0.02,
      h: 24,
      floors: 3,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [196,-96,24,20,27.2] },
      y: 0.02,
      h: 40,
      floors: 6,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.8 },
      near: 1,
      slot: 'wall2'
    },
    {
      of: { rect: [274,-44,24,14,27.2] },
      y: 0.02,
      h: 38,
      floors: 5,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.8 },
      near: 1,
      slot: 'wall2'
    }
  ],
  parts: [
    { t: 'turned', at: [186,-123.5], slot: 'wall2', color: 'b4b3a9', layers: [[-1,21],[65.6,21]] },
    {
      t: 'turned',
      at: [186,-123.5],
      slot: 'trim',
      color: 'c9c6b9',
      layers: [[65.4,21.6],[67.4,21.6],[67.5,20.6],[69,15.12],[70,7.56],[70.3,0.1]]
    },
    { t: 'turned', near: 1, at: [186,-123.5], slot: 'wall2', color: '5f8a7c', layers: [[57,21.3],[60.4,21.3]] },
    { t: 'turned', at: [291,-71], slot: 'wall2', color: 'b4b3a9', layers: [[-1,20.4],[65.6,20.4]] },
    {
      t: 'turned',
      at: [291,-71],
      slot: 'trim',
      color: 'c9c6b9',
      layers: [[65.4,21],[67.4,21],[67.5,20],[69,14.687999999999999],[70,7.343999999999999],[70.3,0.1]]
    },
    { t: 'turned', near: 1, at: [291,-71], slot: 'wall2', color: '5f8a7c', layers: [[57,20.7],[60.4,20.7]] },
    { t: 'turned', at: [-210,16], slot: 'wall2', color: 'b7b8b0', layers: [[-1,25],[38,25]] },
    { t: 'turned', at: [-323.4,-39.2], slot: 'wall2', color: 'b7b8b0', layers: [[-1,24.4],[38,24.4]] },
    {
      t: 'turned',
      at: [-210,16],
      slot: 'wall',
      color: 'dcd6c4',
      layers: [[37,25.6],[39.4,25.6],[39.5,25],[44.84,24.37],[49.91,22.52],[54.46,19.55],[58.26,15.59],[61.12,10.85],[62.9,5.56],[64.22,3],[66.2,2.8],[66.4,0.1]]
    },
    {
      t: 'turned',
      at: [-323.4,-39.2],
      slot: 'wall',
      color: 'dcd6c4',
      layers: [[37,25],[39.4,25],[39.5,24.4],[44.71,23.79],[49.65,21.98],[54.09,19.08],[57.79,15.21],[60.58,10.59],[62.31,5.43],[63.63,3],[65.6,2.8],[65.8,0.1]]
    },
    { t: 'turned', at: [-210,16], slot: 'wall2', color: '5f8a7c', layers: [[34.4,25.3],[35.9,25.3]], near: 1 },
    { t: 'turned', at: [-323.4,-39.2], slot: 'wall2', color: '5f8a7c', layers: [[34.4,24.7],[35.9,24.7]], near: 1 },
    {
      t: 'sheet',
      near: 1,
      slot: 'roof2',
      color: '6f665c',
      faces: [
        [[279.63,31.5,22.33],[275.29,31.5,20.1],[296.39,31.5,-21.87],[300.92,31.5,-19.54]],
        [[268.79,31.5,16.77],[264.45,31.5,14.54],[285.06,31.5,-27.69],[289.59,31.5,-25.36]],
        [[257.94,31.5,11.2],[253.6,31.5,8.98],[273.74,31.5,-33.5],[278.27,31.5,-31.18]],
        [[247.1,31.5,5.64],[242.76,31.5,3.41],[262.42,31.5,-39.32],[266.95,31.5,-36.99]],
        [[236.25,31.5,0.07],[231.91,31.5,-2.15],[251.09,31.5,-45.14],[255.62,31.5,-42.81]],
        [[225.41,31.5,-5.49],[221.07,31.5,-7.72],[239.77,31.5,-50.95],[244.3,31.5,-48.63]],
        [[214.56,31.5,-11.06],[210.23,31.5,-13.28],[228.44,31.5,-56.77],[232.97,31.5,-54.44]],
        [[203.72,31.5,-16.62],[199.38,31.5,-18.85],[217.12,31.5,-62.59],[221.65,31.5,-60.26]],
        [[192.87,31.5,-22.19],[188.54,31.5,-24.41],[205.8,31.5,-68.4],[210.32,31.5,-66.08]],
        [[182.03,31.5,-27.75],[177.69,31.5,-29.98],[194.47,31.5,-74.22],[199,31.5,-71.89]],
        [[171.19,31.5,-33.32],[166.85,31.5,-35.54],[183.15,31.5,-80.04],[187.68,31.5,-77.71]],
        [[160.34,31.5,-38.88],[156,31.5,-41.11],[171.82,31.5,-85.85],[176.35,31.5,-83.53]],
        [[149.5,31.5,-44.45],[145.16,31.5,-46.67],[160.5,31.5,-91.67],[165.03,31.5,-89.34]],
        [[138.65,31.5,-50.01],[134.31,31.5,-52.24],[149.17,31.5,-97.49],[153.7,31.5,-95.16]],
        [[127.81,31.5,-55.58],[123.47,31.5,-57.8],[137.85,31.5,-103.3],[142.38,31.5,-100.98]],
        [[116.96,31.5,-61.14],[112.63,31.5,-63.37],[126.53,31.5,-109.12],[131.05,31.5,-106.79]]
      ]
    },
    {
      t: 'sheet',
      near: 1,
      slot: 'roof2',
      color: '857d70',
      faces: [
        [[-158.09,28.5,-21.17],[-163.28,28.5,-23.86],[-151.27,28.5,-47.04],[-146.09,28.5,-44.35]],
        [[-171.05,28.5,-27.89],[-176.23,28.5,-30.57],[-164.24,28.5,-53.75],[-159.06,28.5,-51.07]],
        [[-184.01,28.5,-34.6],[-189.19,28.5,-37.29],[-177.21,28.5,-60.47],[-172.03,28.5,-57.78]],
        [[-196.97,28.5,-41.32],[-202.15,28.5,-44],[-190.18,28.5,-67.18],[-185,28.5,-64.5]],
        [[-209.93,28.5,-48.03],[-215.11,28.5,-50.72],[-203.15,28.5,-73.9],[-197.97,28.5,-71.21]],
        [[-222.89,28.5,-54.75],[-228.07,28.5,-57.43],[-216.12,28.5,-80.61],[-210.94,28.5,-77.93]],
        [[-235.84,28.5,-61.46],[-241.03,28.5,-64.15],[-229.09,28.5,-87.33],[-223.91,28.5,-84.64]],
        [[-248.8,28.5,-68.17],[-253.99,28.5,-70.86],[-242.06,28.5,-94.04],[-236.87,28.5,-91.35]],
        [[-261.76,28.5,-74.89],[-266.95,28.5,-77.57],[-255.03,28.5,-100.75],[-249.84,28.5,-98.07]],
        [[-274.72,28.5,-81.6],[-279.9,28.5,-84.29],[-268,28.5,-107.47],[-262.81,28.5,-104.78]],
        [[-287.68,28.5,-88.32],[-292.86,28.5,-91],[-280.97,28.5,-114.18],[-275.78,28.5,-111.5]],
        [[-300.64,28.5,-95.03],[-305.82,28.5,-97.72],[-293.94,28.5,-120.9],[-288.75,28.5,-118.21]],
        [[-313.6,28.5,-101.75],[-318.78,28.5,-104.43],[-306.91,28.5,-127.61],[-301.72,28.5,-124.93]],
        [[-326.56,28.5,-108.46],[-331.74,28.5,-111.15],[-319.88,28.5,-134.33],[-314.69,28.5,-131.64]]
      ]
    },
    {
      t: 'boxes',
      slot: 'roof',
      color: 'b8b2a5',
      at: [[131.07,31,-99,4,1.6,4,27.2],[142.1,31,-93.34,4,1.6,4,27.2],[153.13,31,-87.67,4,1.6,4,27.2],[164.16,31,-82,4,1.6,4,27.2],[175.19,31,-76.33,4,1.6,4,27.2],[186.22,31,-70.66,4,1.6,4,27.2],[197.25,31,-65,4,1.6,4,27.2],[208.27,31,-59.33,4,1.6,4,27.2],[219.3,31,-53.66,4,1.6,4,27.2],[230.33,31,-47.99,4,1.6,4,27.2],[241.36,31,-42.32,4,1.6,4,27.2],[252.39,31,-36.66,4,1.6,4,27.2],[263.42,31,-30.99,4,1.6,4,27.2],[274.45,31,-25.32,4,1.6,4,27.2],[285.48,31,-19.65,4,1.6,4,27.2]],
      near: 2
    },
    { t: 'bands', mass: 0, edges: 'all', ys: [26.5], h: 1.6, color: '7fa39a', near: 1 },
    { t: 'bands', mass: 1, edges: 'all', ys: [24], h: 1.6, color: '7fa39a', near: 1 },
    {
      t: 'rods',
      color: 'd9d7cc',
      lines: [
        [[-234,0,0],[-234,58,0],1.2],
        [[-298,0,-30],[-298,58,-30],1.2],
        [[210,0,-112],[210,74,-112],1.1],
        [[268,0,-83],[268,74,-83],1.1]
      ]
    },
    { t: 'turned', at: [326,-53.5], slot: 'wall', color: 'd9d8d0', layers: [[0,7.6],[11,7.6],[13,3.04]], near: 1 },
    { t: 'turned', at: [344.6,-58.6], slot: 'wall', color: 'd9d8d0', layers: [[0,7.6],[11,7.6],[13,3.04]], near: 1 }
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

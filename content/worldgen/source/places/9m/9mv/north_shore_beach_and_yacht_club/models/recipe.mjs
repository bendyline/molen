// North Shore Beach and Yacht Club: North Shore Beach and Yacht Club by Albert Frey, built like a ship on the Salton Sea: long low wings of sand colored concrete block with yellow panels along the edge, a projecting entrance, and above it a white corrugated bridge with a curved front, two round portholes and a mast. The club is not mapped as a building; it stands at the museum label between the parking loop and the shore.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'north_shore_beach_and_yacht_club',
  title: 'North Shore Beach and Yacht Club',
  anchor: [-115.9375264,33.5194565],
  heading: -0.12217304763960307,
  description: 'North Shore Beach and Yacht Club by Albert Frey, built like a ship on the Salton Sea: long low wings of sand colored concrete block with yellow panels along the edge, a projecting entrance, and above it a white corrugated bridge with a curved front, two round portholes and a mast. The club is not mapped as a building; it stands at the museum label between the parking loop and the shore.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  deg: -137,
  front: 0,
  tone: {
    wall: '9a8672',
    wall2: 'edeeea',
    trim: 'e9eae5',
    roof: 'cfcabd',
    roof2: '8fc4ab',
    base: '8d7b69',
    glass: '2f3a3e',
    door: 'd9dcda',
    metal: 'd5d8d6'
  },
  mat: {
    wall: 'concrete_panel',
    wall2: 'metal_standing_seam',
    trim: 'metal_painted',
    roof: 'membrane',
    roof2: 'metal_standing_seam',
    base: 'concrete_plain'
  },
  masses: [
    {
      of: { rect: [0.95,-1.02,17,12.4,-137] },
      h: 4.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: { rect: [11.78,13.17,19,12,-137] },
      h: 3.3,
      floors: 1,
      face: { style: 'ribbon', h: 0.36, sillAt: 0.42, glass: '2f3a3e', frame: 'd9dcda' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.1 }
    },
    {
      of: { rect: [-14.69,-11.52,21,12,-137] },
      h: 3.3,
      floors: 1,
      face: { style: 'ribbon', h: 0.36, sillAt: 0.42, glass: '2f3a3e', frame: 'd9dcda' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.1 }
    },
    {
      of: { rect: [-5.73,6.14,44,6,-137] },
      h: 3.3,
      floors: 1,
      face: { style: 'curtain', bay: 3, glass: '3c4b50', frame: 'd9dcda' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.1 }
    },
    {
      of: { ring: [[2.18,7.64],[-7.77,-1.64],[-3.34,-6.39],[-0.21,-7.75],[3.37,-7.6],[7.35,-3.89],[7.74,-0.33],[6.61,2.88]] },
      y: 4.5,
      h: 4,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'shed', rise: 2.4, down: -227, over: 0.05, color: 'e4e6e2' }
    },
    {
      of: { ring: [[7.36,10.29],[2.98,6.19],[5.36,3.63],[6.95,2.81],[8.68,2.71],[10.44,4.35],[10.46,6.09],[9.75,7.73]] },
      y: 3.35,
      h: 2.7,
      floors: 1,
      slot: 'roof2',
      color: '8fc4ab',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.1 }
    },
    {
      of: {
        ring: [[-6.39,-2.54],[-10.77,-6.63],[-8.39,-9.19],[-6.8,-10.01],[-5.07,-10.11],[-3.31,-8.47],[-3.29,-6.73],[-4,-5.1]]
      },
      y: 3.35,
      h: 2.7,
      floors: 1,
      slot: 'roof2',
      color: '8fc4ab',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.1 }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'trim',
      color: 'e0bb52',
      at: [[15.79,3.05,8.58,19.4,0.95,0.16,-137],[-10.53,3.05,-15.98,21.4,0.95,0.16,-137],[-7.84,3.05,8.41,44.2,0.95,0.16,-137]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'e0bb52',
      at: [[18.73,3.05,19.65,0.16,0.95,12.2,-137],[-22.45,3.05,-18.74,0.16,0.95,12.2,-137]]
    },
    { t: 'door', mass: 0, edge: 0, w: 3.4, h: 2.7, surround: 'none', color: 'b9c2c2' },
    {
      t: 'sheet',
      near: 1,
      slot: 'door',
      color: '7a6a4c',
      faces: [
        [[4.95,6.1,-6.22],[5,6.37,-6.18],[5.13,6.58,-6.06],[5.31,6.7,-5.89],[5.51,6.7,-5.71],[5.69,6.58,-5.54],[5.82,6.37,-5.42],[5.86,6.1,-5.38],[5.82,5.83,-5.42],[5.69,5.62,-5.54],[5.51,5.5,-5.71],[5.31,5.5,-5.89],[5.13,5.62,-6.06],[5,5.83,-6.18]],
        [[4.95,8.5,-6.22],[5,8.77,-6.18],[5.13,8.98,-6.06],[5.31,9.1,-5.89],[5.51,9.1,-5.71],[5.69,8.98,-5.54],[5.82,8.77,-5.42],[5.86,8.5,-5.38],[5.82,8.23,-5.42],[5.69,8.02,-5.54],[5.51,7.9,-5.71],[5.31,7.9,-5.89],[5.13,8.02,-6.06],[5,8.23,-6.18]]
      ]
    },
    {
      t: 'sheet',
      near: 1,
      slot: 'glass',
      color: '1f2628',
      faces: [
        [[5.11,6.1,-6.13],[5.15,6.29,-6.1],[5.23,6.44,-6.02],[5.36,6.53,-5.9],[5.51,6.53,-5.76],[5.64,6.44,-5.64],[5.73,6.29,-5.56],[5.76,6.1,-5.53],[5.73,5.91,-5.56],[5.64,5.76,-5.64],[5.51,5.67,-5.76],[5.36,5.67,-5.9],[5.23,5.76,-6.02],[5.15,5.91,-6.1]],
        [[5.11,8.5,-6.13],[5.15,8.69,-6.1],[5.23,8.84,-6.02],[5.36,8.93,-5.9],[5.51,8.93,-5.76],[5.64,8.84,-5.64],[5.73,8.69,-5.56],[5.76,8.5,-5.53],[5.73,8.31,-5.56],[5.64,8.16,-5.64],[5.51,8.07,-5.76],[5.36,8.07,-5.9],[5.23,8.16,-6.02],[5.15,8.31,-6.1]]
      ]
    },
    { t: 'boxes', near: 1, slot: 'wall2', at: [[7.26,7.6,3.21,1.5,0.12,3.4,-137],[-3.71,7.6,-7.02,1.5,0.12,3.4,-137]] },
    {
      t: 'rods',
      near: 1,
      slot: 'wall2',
      lines: [[[-2.44,6,-0.91],[-2.44,14.5,-0.91],0.07],[[-1.71,6,-0.22],[-1.71,12,-0.22],0.04]]
    },
    {
      t: 'rods',
      near: 2,
      slot: 'wall2',
      lines: [
        [[9.8,4.2,7.09],[18.58,4.2,15.27],0.04],
        [[9.8,4.7,7.09],[18.58,4.7,15.27],0.04],
        [[9.8,5.2,7.09],[18.58,5.2,15.27],0.04],
        [[9.8,3.3,7.09],[9.8,5.2,7.09],0.04],
        [[11.26,3.3,8.45],[11.26,5.2,8.45],0.04],
        [[12.72,3.3,9.81],[12.72,5.2,9.81],0.04],
        [[14.19,3.3,11.18],[14.19,5.2,11.18],0.04],
        [[15.65,3.3,12.54],[15.65,5.2,12.54],0.04],
        [[17.11,3.3,13.91],[17.11,5.2,13.91],0.04],
        [[18.58,3.3,15.27],[18.58,5.2,15.27],0.04],
        [[-7.75,4.2,-9.28],[-16.53,4.2,-17.46],0.04],
        [[-7.75,4.7,-9.28],[-16.53,4.7,-17.46],0.04],
        [[-7.75,5.2,-9.28],[-16.53,5.2,-17.46],0.04],
        [[-7.75,3.3,-9.28],[-7.75,5.2,-9.28],0.04],
        [[-9.22,3.3,-10.65],[-9.22,5.2,-10.65],0.04],
        [[-10.68,3.3,-12.01],[-10.68,5.2,-12.01],0.04],
        [[-12.14,3.3,-13.37],[-12.14,5.2,-13.37],0.04],
        [[-13.6,3.3,-14.74],[-13.6,5.2,-14.74],0.04],
        [[-15.07,3.3,-16.1],[-15.07,5.2,-16.1],0.04],
        [[-16.53,3.3,-17.46],[-16.53,5.2,-17.46],0.04]
      ]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'base',
      color: 'b7ab9a',
      at: [[14.31,0,-3.61,0.55,1.05,0.55,-137],[12.84,0,-4.98,0.55,1.05,0.55,-137],[11.38,0,-6.34,0.55,1.05,0.55,-137],[9.92,0,-7.7,0.55,1.05,0.55,-137],[8.46,0,-9.07,0.55,1.05,0.55,-137],[6.99,0,-10.43,0.55,1.05,0.55,-137],[5.53,0,-11.8,0.55,1.05,0.55,-137],[4.07,0,-13.16,0.55,1.05,0.55,-137],[2.61,0,-14.52,0.55,1.05,0.55,-137]]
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

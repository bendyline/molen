// Whitegate Refinery: The oil refinery at Whitegate on Cork Harbour: groups of pale round storage tanks, a cluster of tall slim columns and chimneys linked by pipe racks, and a flare mast.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'whitegate_refinery',
  title: 'Whitegate Refinery',
  anchor: [-8.2475,51.8188889],
  heading: -28,
  description: 'The oil refinery at Whitegate on Cork Harbour: groups of pale round storage tanks, a cluster of tall slim columns and chimneys linked by pipe racks, and a flare mast.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -360.4,
    z: -268.6,
    step: 34,
    nx: 25,
    h: [-3.3,-3.4,-4.5,-5.9,-7.8,-8.9,-9.9,-10.3,-8.8,-6.6,-4.7,-3.5,-3.9,-5.3,-7,-7,-7.2,-7.6,-8.6,-10,-12.6,-15,-17.4,-20.2,-22.5,-1.7,-1.9,-2.5,-3.3,-3.8,-4.5,-5.1,-5.8,-5.2,-4.2,-2.9,-2.5,-2.6,-3.4,-3.8,-3.6,-3.3,-3.1,-3.9,-5.5,-7.4,-9.5,-11.9,-14.2,-16.8,-0.7,-1,-1.2,-1.6,-1.4,-1.3,-1.3,-1.3,-1.2,-1.1,-1.1,-1.1,-1.4,-1.7,-1.8,-1.7,-1.3,-1.1,-1.8,-3.4,-4.6,-6.4,-7.9,-9.6,-11.7,-0.2,-0.3,-0.7,-1.1,-1.3,-0.9,-0.5,0.1,0.5,0.5,0.2,-0.1,-0.3,-0.5,-0.5,-0.6,-0.5,-0.5,-1,-2,-3.4,-4.3,-5,-6,-7.6,0.1,0.1,-0.5,-1.1,-1.4,-1.3,-1,-0.6,0,0.4,0.4,0.3,0.4,0.5,0.4,0.4,0.4,0.2,-0.1,-0.7,-1.9,-2.6,-2.9,-3.7,-4.8,0.5,0.1,-0.5,-1.1,-1.5,-1.6,-1.6,-1.4,-1.1,-0.4,0.1,0.5,0.9,1.4,1.5,1.6,1.5,1.3,0.9,0.3,-0.3,-1.1,-1.7,-2.2,-3,0.6,-0.1,-0.7,-1.2,-1.6,-1.9,-2,-1.8,-1.5,-0.8,-0.2,0.4,1.2,1.8,2.3,2.5,2.5,2.4,1.8,1.3,0.6,0,-0.5,-0.7,-1.5,0.2,-0.6,-1.2,-1.6,-2,-2.3,-2.4,-2.1,-1.7,-0.9,-0.3,0.4,1.3,2.1,2.7,3.1,3.4,3.5,2.9,2.2,1.5,0.9,0.8,0.4,-0.4,-0.5,-1.4,-1.8,-2.2,-2.5,-2.8,-2.6,-2.3,-1.7,-1,-0.4,0.4,1.5,2.3,2.6,3.1,3.7,4,3.8,3.5,2.8,2,1.4,0.8,0.3,-1.4,-2.2,-2.6,-2.9,-3.1,-3.2,-2.9,-2.5,-1.8,-1.1,-0.4,0.4,1.7,2.2,2.4,3.1,3.6,3.9,4.2,4.4,4,2.9,1.9,1.2,0.6,-2.4,-3.1,-3.3,-3.5,-3.7,-3.5,-3.1,-2.5,-1.8,-1.1,-0.4,0.7,1.6,1.9,2.4,3,3.4,3.6,3.9,4.3,3.9,3,2,1.4,1,-3.5,-3.9,-4.2,-4.4,-4.3,-3.9,-3.2,-2.5,-1.8,-1.1,-0.2,1,1.4,1.8,2.3,2.8,3.1,3.3,3.6,3.6,3.2,2.5,1.8,1.5,1.4,-4.6,-4.8,-5.3,-5.6,-5,-4.3,-3.4,-2.4,-1.7,-0.9,0.1,1,1.4,1.9,2.3,2.6,2.8,3.1,3.4,3.3,2.9,2.3,1.8,2,2.1,-5.3,-5.7,-6.2,-6,-5.3,-4.6,-3.6,-2.4,-1.4,-0.5,0.4,1.1,1.6,2.3,2.7,3,3.2,3.6,3.8,4,4.2,3.9,3.6,3.9,4.5,-5.6,-6,-6.1,-5.4,-4.9,-4.3,-3.3,-2,-1,0.1,0.9,1.4,2.2,2.9,3.3,3.9,4.6,4.9,5,5.5,6.9,7.5,7.3,7.9,7.6,-5.5,-5.3,-4.4,-3.8,-3.8,-3.6,-2.8,-1.6,-0.4,0.7,1.6,2.2,3.4,3.9,4.6,5.6,6.4,6.4,6.2,6.7,8.6,9.5,10.3,10.5,9,-4.6,-3.3,-2.2,-2.4,-2.9,-2.7,-1.9,-0.7,0.6,1.7,2.4,3.6,5.1,5.4,6.2,7.2,7.8,7.6,7.1,7.5,9.3,10.4,10.8,10.2,8.7,-3.1,-1.6,-0.8,-1.1,-1.3,-1,-0.1,1.2,2.2,3,3.7,5.2,6.6,6.9,7.4,8.2,8.9,8.6,8.3,9,10.9,10.9,10,9.4,8.7]
  }
};

const design = {
  tone: { wall: 'dcdcd6', wall2: '7d8284', trim: '9fa4a4', roof: '8e9496', base: '8c8a84', glass: '4a6070' },
  mat: { wall: 'metal_painted', wall2: 'metal_painted', roof: 'membrane', trim: 'metal_painted' },
  masses: [
    {
      of: { ring: [[241.52,-101.13],[242.78,-90.16],[218.46,-87.35],[217.2,-98.34]] },
      h: 6,
      floors: 1,
      near: 1,
      face: { style: 'modern', bay: 5, w: 2.4, h: 0.35 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { ring: [[115.16,-1.65],[117.93,20.67],[107.22,22],[104.45,-0.33]] },
      h: 6,
      floors: 1,
      near: 1,
      face: { style: 'modern', bay: 5, w: 2.4, h: 0.35 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { ring: [[292.96,47.34],[289.43,16.34],[299.55,15.19],[303.09,46.2]] },
      h: 6,
      floors: 1,
      near: 1,
      face: { style: 'modern', bay: 5, w: 2.4, h: 0.35 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { ring: [[306.44,57.37],[309.22,81.22],[291.55,83.28],[288.76,59.43]] },
      h: 6,
      floors: 1,
      near: 1,
      face: { style: 'modern', bay: 5, w: 2.4, h: 0.35 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { ring: [[346.4,67.12],[336.16,68.8],[329.5,28.27],[339.74,26.58]] },
      h: 6,
      floors: 1,
      near: 1,
      face: { style: 'modern', bay: 5, w: 2.4, h: 0.35 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { ring: [[354.8,31.57],[369.63,29.93],[373.91,68.41],[359.07,70.05]] },
      h: 6,
      floors: 1,
      near: 1,
      face: { style: 'modern', bay: 5, w: 2.4, h: 0.35 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { ring: [[39.34,20.03],[39.28,19.48],[38.22,9.58],[38.18,9.22],[58.9,7.01],[59.46,12.25],[60.06,17.82]] },
      h: 6,
      floors: 1,
      near: 1,
      face: { style: 'modern', bay: 5, w: 2.4, h: 0.35 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { ring: [[-66.36,-59.23],[-52.52,-60.95],[-48.36,-27.49],[-62.21,-25.76]] },
      h: 6,
      floors: 1,
      near: 1,
      face: { style: 'modern', bay: 5, w: 2.4, h: 0.35 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { ring: [[-1.69,19.23],[-13.19,20.41],[-10.11,50.57],[1.39,49.39]] },
      h: 6,
      floors: 1,
      near: 1,
      face: { style: 'modern', bay: 5, w: 2.4, h: 0.35 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { ring: [[15.64,17.57],[4.14,18.74],[7.21,48.91],[18.72,47.73]] },
      h: 6,
      floors: 1,
      near: 1,
      face: { style: 'modern', bay: 5, w: 2.4, h: 0.35 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-226.39,-118.61],
      layers: [[0,10.9901],[13.4268,10.9901]],
      color: 'e4e4df',
      n: 4,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [-226.39,-118.61],
      layers: [[0,10.67],[13,10.67],[14.067,0.5]],
      color: 'e4e4df',
      n: 10,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [-226.39,-118.61],
      layers: [[0,10.67],[13,10.67],[13,10.85],[13.35,10.85],[13.35,10.67],[14.417,0.4]],
      color: 'e4e4df',
      n: 18,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [-226.39,-118.61],
      layers: [[5.8500000000000005,10.77],[6.1000000000000005,10.77]],
      color: 'b9bab6',
      n: 28,
      slot: 'wall',
      near: 3
    },
    {
      t: 'turned',
      at: [-187.24,-123.18],
      layers: [[0,10.5472],[13.4096,10.5472]],
      color: 'e4e4df',
      n: 4,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [-187.24,-123.18],
      layers: [[0,10.24],[13,10.24],[14.024000000000001,0.5]],
      color: 'e4e4df',
      n: 10,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [-187.24,-123.18],
      layers: [[0,10.24],[13,10.24],[13,10.42],[13.35,10.42],[13.35,10.24],[14.373999999999999,0.4]],
      color: 'e4e4df',
      n: 18,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [-187.24,-123.18],
      layers: [[5.8500000000000005,10.34],[6.1000000000000005,10.34]],
      color: 'b9bab6',
      n: 28,
      slot: 'wall',
      near: 3
    },
    {
      t: 'turned',
      at: [-147.21,-127.95],
      layers: [[0,10.5987],[13.4116,10.5987]],
      color: 'e4e4df',
      n: 4,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [-147.21,-127.95],
      layers: [[0,10.29],[13,10.29],[14.029,0.5]],
      color: 'e4e4df',
      n: 10,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [-147.21,-127.95],
      layers: [[0,10.29],[13,10.29],[13,10.469999999999999],[13.35,10.469999999999999],[13.35,10.29],[14.379,0.4]],
      color: 'e4e4df',
      n: 18,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [-147.21,-127.95],
      layers: [[5.8500000000000005,10.389999999999999],[6.1000000000000005,10.389999999999999]],
      color: 'b9bab6',
      n: 28,
      slot: 'wall',
      near: 3
    },
    {
      t: 'turned',
      at: [-68.17,-136.47],
      layers: [[0,10.8253],[13.4204,10.8253]],
      color: 'e4e4df',
      n: 4,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [-68.17,-136.47],
      layers: [[0,10.51],[13,10.51],[14.051,0.5]],
      color: 'e4e4df',
      n: 10,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [-68.17,-136.47],
      layers: [[0,10.51],[13,10.51],[13,10.69],[13.35,10.69],[13.35,10.51],[14.401,0.4]],
      color: 'e4e4df',
      n: 18,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [-68.17,-136.47],
      layers: [[5.8500000000000005,10.61],[6.1000000000000005,10.61]],
      color: 'b9bab6',
      n: 28,
      slot: 'wall',
      near: 3
    },
    {
      t: 'turned',
      at: [-107.41,-131.63],
      layers: [[0,11.3094],[13.4392,11.3094]],
      color: 'e4e4df',
      n: 4,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [-107.41,-131.63],
      layers: [[0,10.98],[13,10.98],[14.098,0.5]],
      color: 'e4e4df',
      n: 10,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [-107.41,-131.63],
      layers: [[0,10.98],[13,10.98],[13,11.16],[13.35,11.16],[13.35,10.98],[14.448,0.4]],
      color: 'e4e4df',
      n: 18,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [-107.41,-131.63],
      layers: [[5.8500000000000005,11.08],[6.1000000000000005,11.08]],
      color: 'b9bab6',
      n: 28,
      slot: 'wall',
      near: 3
    },
    {
      t: 'turned',
      at: [-166.46,-200.17],
      layers: [[0,12.596900000000002],[13.4892,12.596900000000002]],
      color: 'e4e4df',
      n: 4,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [-166.46,-200.17],
      layers: [[0,12.23],[13,12.23],[14.223,0.5]],
      color: 'e4e4df',
      n: 10,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [-166.46,-200.17],
      layers: [[0,12.23],[13,12.23],[13,12.41],[13.35,12.41],[13.35,12.23],[14.573,0.4]],
      color: 'e4e4df',
      n: 18,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [-166.46,-200.17],
      layers: [[5.8500000000000005,12.33],[6.1000000000000005,12.33]],
      color: 'b9bab6',
      n: 28,
      slot: 'wall',
      near: 3
    },
    {
      t: 'turned',
      at: [-123.82,-204.75],
      layers: [[0,12.8132],[13.4976,12.8132]],
      color: 'e4e4df',
      n: 4,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [-123.82,-204.75],
      layers: [[0,12.44],[13,12.44],[14.244,0.5]],
      color: 'e4e4df',
      n: 10,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [-123.82,-204.75],
      layers: [[0,12.44],[13,12.44],[13,12.62],[13.35,12.62],[13.35,12.44],[14.594,0.4]],
      color: 'e4e4df',
      n: 18,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [-123.82,-204.75],
      layers: [[5.8500000000000005,12.54],[6.1000000000000005,12.54]],
      color: 'b9bab6',
      n: 28,
      slot: 'wall',
      near: 3
    },
    {
      t: 'turned',
      at: [-81.73,-209.96],
      layers: [[0,12.4836],[13.4848,12.4836]],
      color: 'e4e4df',
      n: 4,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [-81.73,-209.96],
      layers: [[0,12.12],[13,12.12],[14.212,0.5]],
      color: 'e4e4df',
      n: 10,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [-81.73,-209.96],
      layers: [[0,12.12],[13,12.12],[13,12.299999999999999],[13.35,12.299999999999999],[13.35,12.12],[14.562,0.4]],
      color: 'e4e4df',
      n: 18,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [-81.73,-209.96],
      layers: [[5.8500000000000005,12.219999999999999],[6.1000000000000005,12.219999999999999]],
      color: 'b9bab6',
      n: 28,
      slot: 'wall',
      near: 3
    },
    {
      t: 'turned',
      at: [-125.1,-244.41],
      layers: [[0,7.8383],[10.3044,7.8383]],
      color: 'e4e4df',
      n: 4,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [-125.1,-244.41],
      layers: [[0,7.61],[10,7.61],[10.761,0.5]],
      color: 'e4e4df',
      n: 10,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [-125.1,-244.41],
      layers: [[0,7.61],[10,7.61],[10,7.79],[10.35,7.79],[10.35,7.61],[11.111,0.4]],
      color: 'e4e4df',
      n: 18,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [-125.1,-244.41],
      layers: [[4.5,7.71],[4.75,7.71]],
      color: 'b9bab6',
      n: 28,
      slot: 'wall',
      near: 3
    },
    {
      t: 'turned',
      at: [-101.06,-247.37],
      layers: [[0,7.6426],[10.2968,7.6426]],
      color: 'e4e4df',
      n: 4,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [-101.06,-247.37],
      layers: [[0,7.42],[10,7.42],[10.742,0.5]],
      color: 'e4e4df',
      n: 10,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [-101.06,-247.37],
      layers: [[0,7.42],[10,7.42],[10,7.6],[10.35,7.6],[10.35,7.42],[11.091999999999999,0.4]],
      color: 'e4e4df',
      n: 18,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [-101.06,-247.37],
      layers: [[4.5,7.52],[4.75,7.52]],
      color: 'b9bab6',
      n: 28,
      slot: 'wall',
      near: 3
    },
    {
      t: 'turned',
      at: [-76.6,-250.21],
      layers: [[0,7.8177],[10.3036,7.8177]],
      color: 'e4e4df',
      n: 4,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [-76.6,-250.21],
      layers: [[0,7.59],[10,7.59],[10.759,0.5]],
      color: 'e4e4df',
      n: 10,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [-76.6,-250.21],
      layers: [[0,7.59],[10,7.59],[10,7.77],[10.35,7.77],[10.35,7.59],[11.109,0.4]],
      color: 'e4e4df',
      n: 18,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [-76.6,-250.21],
      layers: [[4.5,7.6899999999999995],[4.75,7.6899999999999995]],
      color: 'b9bab6',
      n: 28,
      slot: 'wall',
      near: 3
    },
    {
      t: 'turned',
      at: [79.29,196.71],
      layers: [[0,19.8996],[15.7728,19.8996]],
      color: 'e4e4df',
      n: 6,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [79.29,196.71],
      layers: [[0,19.32],[15,19.32],[16.932,0.5]],
      color: 'e4e4df',
      n: 10,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [79.29,196.71],
      layers: [[0,19.32],[15,19.32],[15,19.5],[15.35,19.5],[15.35,19.32],[17.282,0.4]],
      color: 'e4e4df',
      n: 18,
      slot: 'wall',
      near: 2
    },
    { t: 'turned', at: [79.29,196.71], layers: [[6.75,19.42],[7,19.42]], color: 'b9bab6', n: 28, slot: 'wall', near: 3 },
    {
      t: 'turned',
      at: [168.54,165.96],
      layers: [[0,13.966800000000001],[13.5424,13.966800000000001]],
      color: 'e4e4df',
      n: 6,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [168.54,165.96],
      layers: [[0,13.56],[13,13.56],[14.356,0.5]],
      color: 'e4e4df',
      n: 10,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [168.54,165.96],
      layers: [[0,13.56],[13,13.56],[13,13.74],[13.35,13.74],[13.35,13.56],[14.706,0.4]],
      color: 'e4e4df',
      n: 18,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [168.54,165.96],
      layers: [[5.8500000000000005,13.66],[6.1000000000000005,13.66]],
      color: 'b9bab6',
      n: 28,
      slot: 'wall',
      near: 3
    },
    {
      t: 'turned',
      at: [215.97,160.01],
      layers: [[0,13.9256],[13.5408,13.9256]],
      color: 'e4e4df',
      n: 6,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [215.97,160.01],
      layers: [[0,13.52],[13,13.52],[14.352,0.5]],
      color: 'e4e4df',
      n: 10,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [215.97,160.01],
      layers: [[0,13.52],[13,13.52],[13,13.7],[13.35,13.7],[13.35,13.52],[14.702,0.4]],
      color: 'e4e4df',
      n: 18,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [215.97,160.01],
      layers: [[5.8500000000000005,13.62],[6.1000000000000005,13.62]],
      color: 'b9bab6',
      n: 28,
      slot: 'wall',
      near: 3
    },
    {
      t: 'turned',
      at: [264.65,153.83],
      layers: [[0,12.3085],[13.478,12.3085]],
      color: 'e4e4df',
      n: 4,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [264.65,153.83],
      layers: [[0,11.95],[13,11.95],[14.195,0.5]],
      color: 'e4e4df',
      n: 10,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [264.65,153.83],
      layers: [[0,11.95],[13,11.95],[13,12.129999999999999],[13.35,12.129999999999999],[13.35,11.95],[14.545,0.4]],
      color: 'e4e4df',
      n: 18,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [264.65,153.83],
      layers: [[5.8500000000000005,12.049999999999999],[6.1000000000000005,12.049999999999999]],
      color: 'b9bab6',
      n: 28,
      slot: 'wall',
      near: 3
    },
    {
      t: 'turned',
      at: [352.54,156.23],
      layers: [[0,20.1262],[15.7816,20.1262]],
      color: 'e4e4df',
      n: 6,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [352.54,156.23],
      layers: [[0,19.54],[15,19.54],[16.954,0.5]],
      color: 'e4e4df',
      n: 10,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [352.54,156.23],
      layers: [[0,19.54],[15,19.54],[15,19.72],[15.35,19.72],[15.35,19.54],[17.304,0.4]],
      color: 'e4e4df',
      n: 18,
      slot: 'wall',
      near: 2
    },
    { t: 'turned', at: [352.54,156.23], layers: [[6.75,19.64],[7,19.64]], color: 'b9bab6', n: 28, slot: 'wall', near: 3 },
    {
      t: 'turned',
      at: [421.54,148.3],
      layers: [[0,17.0259],[15.661200000000001,17.0259]],
      color: 'e4e4df',
      n: 6,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [421.54,148.3],
      layers: [[0,16.53],[15,16.53],[16.653,0.5]],
      color: 'e4e4df',
      n: 10,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [421.54,148.3],
      layers: [[0,16.53],[15,16.53],[15,16.71],[15.35,16.71],[15.35,16.53],[17.003,0.4]],
      color: 'e4e4df',
      n: 18,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [421.54,148.3],
      layers: [[6.75,16.630000000000003],[7,16.630000000000003]],
      color: 'b9bab6',
      n: 28,
      slot: 'wall',
      near: 3
    },
    { t: 'turned', at: [148.74,50.06], layers: [[0,11.33],[13.44,11.33]], color: 'e4e4df', n: 4, slot: 'wall', far: 0 },
    {
      t: 'turned',
      at: [148.74,50.06],
      layers: [[0,11],[13,11],[14.1,0.5]],
      color: 'e4e4df',
      n: 10,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [148.74,50.06],
      layers: [[0,11],[13,11],[13,11.18],[13.35,11.18],[13.35,11],[14.45,0.4]],
      color: 'e4e4df',
      n: 18,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [148.74,50.06],
      layers: [[5.8500000000000005,11.1],[6.1000000000000005,11.1]],
      color: 'b9bab6',
      n: 28,
      slot: 'wall',
      near: 3
    },
    {
      t: 'turned',
      at: [102.06,-62.38],
      layers: [[0,6.159400000000001],[10.2392,6.159400000000001]],
      color: 'e4e4df',
      n: 4,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [102.06,-62.38],
      layers: [[0,5.98],[10,5.98],[10.598,0.5]],
      color: 'e4e4df',
      n: 10,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [102.06,-62.38],
      layers: [[0,5.98],[10,5.98],[10,6.16],[10.35,6.16],[10.35,5.98],[10.948,0.4]],
      color: 'e4e4df',
      n: 18,
      slot: 'wall',
      near: 2
    },
    { t: 'turned', at: [102.06,-62.38], layers: [[4.5,6.08],[4.75,6.08]], color: 'b9bab6', n: 28, slot: 'wall', near: 3 },
    {
      t: 'turned',
      at: [39.52,-88.68],
      layers: [[0,11.124],[13.432,11.124]],
      color: 'e4e4df',
      n: 4,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [39.52,-88.68],
      layers: [[0,10.8],[13,10.8],[14.08,0.5]],
      color: 'e4e4df',
      n: 10,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [39.52,-88.68],
      layers: [[0,10.8],[13,10.8],[13,10.98],[13.35,10.98],[13.35,10.8],[14.43,0.4]],
      color: 'e4e4df',
      n: 18,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [39.52,-88.68],
      layers: [[5.8500000000000005,10.9],[6.1000000000000005,10.9]],
      color: 'b9bab6',
      n: 28,
      slot: 'wall',
      near: 3
    },
    {
      t: 'turned',
      at: [70.16,-92.41],
      layers: [[0,11.3094],[13.4392,11.3094]],
      color: 'e4e4df',
      n: 4,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [70.16,-92.41],
      layers: [[0,10.98],[13,10.98],[14.098,0.5]],
      color: 'e4e4df',
      n: 10,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [70.16,-92.41],
      layers: [[0,10.98],[13,10.98],[13,11.16],[13.35,11.16],[13.35,10.98],[14.448,0.4]],
      color: 'e4e4df',
      n: 18,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [70.16,-92.41],
      layers: [[5.8500000000000005,11.08],[6.1000000000000005,11.08]],
      color: 'b9bab6',
      n: 28,
      slot: 'wall',
      near: 3
    },
    {
      t: 'turned',
      at: [100.93,-95.77],
      layers: [[0,10.712000000000002],[13.416,10.712000000000002]],
      color: 'e4e4df',
      n: 4,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [100.93,-95.77],
      layers: [[0,10.4],[13,10.4],[14.04,0.5]],
      color: 'e4e4df',
      n: 10,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [100.93,-95.77],
      layers: [[0,10.4],[13,10.4],[13,10.58],[13.35,10.58],[13.35,10.4],[14.39,0.4]],
      color: 'e4e4df',
      n: 18,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [100.93,-95.77],
      layers: [[5.8500000000000005,10.5],[6.1000000000000005,10.5]],
      color: 'b9bab6',
      n: 28,
      slot: 'wall',
      near: 3
    },
    {
      t: 'turned',
      at: [130.11,-99.36],
      layers: [[0,11.1549],[13.4332,11.1549]],
      color: 'e4e4df',
      n: 4,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [130.11,-99.36],
      layers: [[0,10.83],[13,10.83],[14.083,0.5]],
      color: 'e4e4df',
      n: 10,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [130.11,-99.36],
      layers: [[0,10.83],[13,10.83],[13,11.01],[13.35,11.01],[13.35,10.83],[14.433,0.4]],
      color: 'e4e4df',
      n: 18,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [130.11,-99.36],
      layers: [[5.8500000000000005,10.93],[6.1000000000000005,10.93]],
      color: 'b9bab6',
      n: 28,
      slot: 'wall',
      near: 3
    },
    {
      t: 'turned',
      at: [270.82,204.42],
      layers: [[0,6.4375],[10.25,6.4375]],
      color: 'e4e4df',
      n: 4,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [270.82,204.42],
      layers: [[0,6.25],[10,6.25],[10.625,0.5]],
      color: 'e4e4df',
      n: 10,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [270.82,204.42],
      layers: [[0,6.25],[10,6.25],[10,6.43],[10.35,6.43],[10.35,6.25],[10.975,0.4]],
      color: 'e4e4df',
      n: 18,
      slot: 'wall',
      near: 2
    },
    { t: 'turned', at: [270.82,204.42], layers: [[4.5,6.35],[4.75,6.35]], color: 'b9bab6', n: 28, slot: 'wall', near: 3 },
    {
      t: 'turned',
      at: [216.69,210.67],
      layers: [[0,6.169700000000001],[10.2396,6.169700000000001]],
      color: 'e4e4df',
      n: 4,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [216.69,210.67],
      layers: [[0,5.99],[10,5.99],[10.599,0.5]],
      color: 'e4e4df',
      n: 10,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [216.69,210.67],
      layers: [[0,5.99],[10,5.99],[10,6.17],[10.35,6.17],[10.35,5.99],[10.949,0.4]],
      color: 'e4e4df',
      n: 18,
      slot: 'wall',
      near: 2
    },
    { t: 'turned', at: [216.69,210.67], layers: [[4.5,6.09],[4.75,6.09]], color: 'b9bab6', n: 28, slot: 'wall', near: 3 },
    {
      t: 'turned',
      at: [201.59,213.47],
      layers: [[0,4.8101],[10.1868,4.8101]],
      color: 'e4e4df',
      n: 4,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [201.59,213.47],
      layers: [[0,4.67],[10,4.67],[10.467,0.5]],
      color: 'e4e4df',
      n: 10,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [201.59,213.47],
      layers: [[0,4.67],[10,4.67],[10,4.85],[10.35,4.85],[10.35,4.67],[10.817,0.4]],
      color: 'e4e4df',
      n: 18,
      slot: 'wall',
      near: 2
    },
    { t: 'turned', at: [201.59,213.47], layers: [[4.5,4.77],[4.75,4.77]], color: 'b9bab6', n: 28, slot: 'wall', near: 3 },
    {
      t: 'turned',
      at: [-93.95,187.45],
      layers: [[0,6.3139],[10.2452,6.3139]],
      color: 'e4e4df',
      n: 4,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [-93.95,187.45],
      layers: [[0,6.13],[10,6.13],[10.613,0.5]],
      color: 'e4e4df',
      n: 10,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [-93.95,187.45],
      layers: [[0,6.13],[10,6.13],[10,6.31],[10.35,6.31],[10.35,6.13],[10.963,0.4]],
      color: 'e4e4df',
      n: 18,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [-93.95,187.45],
      layers: [[4.5,6.2299999999999995],[4.75,6.2299999999999995]],
      color: 'b9bab6',
      n: 28,
      slot: 'wall',
      near: 3
    },
    {
      t: 'turned',
      at: [97.09,-177.21],
      layers: [[0,15.583900000000002],[15.6052,15.583900000000002]],
      color: 'e4e4df',
      n: 6,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [97.09,-177.21],
      layers: [[0,15.13],[15,15.13],[16.513,0.5]],
      color: 'e4e4df',
      n: 10,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [97.09,-177.21],
      layers: [[0,15.13],[15,15.13],[15,15.31],[15.35,15.31],[15.35,15.13],[16.863,0.4]],
      color: 'e4e4df',
      n: 18,
      slot: 'wall',
      near: 2
    },
    { t: 'turned', at: [97.09,-177.21], layers: [[6.75,15.23],[7,15.23]], color: 'b9bab6', n: 28, slot: 'wall', near: 3 },
    {
      t: 'turned',
      at: [142.3,-182.46],
      layers: [[0,15.3676],[15.5968,15.3676]],
      color: 'e4e4df',
      n: 6,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [142.3,-182.46],
      layers: [[0,14.92],[15,14.92],[16.492,0.5]],
      color: 'e4e4df',
      n: 10,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [142.3,-182.46],
      layers: [[0,14.92],[15,14.92],[15,15.1],[15.35,15.1],[15.35,14.92],[16.842,0.4]],
      color: 'e4e4df',
      n: 18,
      slot: 'wall',
      near: 2
    },
    { t: 'turned', at: [142.3,-182.46], layers: [[6.75,15.02],[7,15.02]], color: 'b9bab6', n: 28, slot: 'wall', near: 3 },
    {
      t: 'turned',
      at: [-309.2,-43.97],
      layers: [[0,25.5852],[15.9936,25.5852]],
      color: 'e4e4df',
      n: 6,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [-309.2,-43.97],
      layers: [[0,24.84],[15,24.84],[17.484,0.5]],
      color: 'e4e4df',
      n: 10,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [-309.2,-43.97],
      layers: [[0,24.84],[15,24.84],[15,25.02],[15.35,25.02],[15.35,24.84],[17.834,0.4]],
      color: 'e4e4df',
      n: 18,
      slot: 'wall',
      near: 2
    },
    { t: 'turned', at: [-309.2,-43.97], layers: [[6.75,24.94],[7,24.94]], color: 'b9bab6', n: 28, slot: 'wall', near: 3 },
    {
      t: 'turned',
      at: [-341.65,-111.75],
      layers: [[0,15.1719],[15.5892,15.1719]],
      color: 'e4e4df',
      n: 6,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [-341.65,-111.75],
      layers: [[0,14.73],[15,14.73],[16.473,0.5]],
      color: 'e4e4df',
      n: 10,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [-341.65,-111.75],
      layers: [[0,14.73],[15,14.73],[15,14.91],[15.35,14.91],[15.35,14.73],[16.823,0.4]],
      color: 'e4e4df',
      n: 18,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [-341.65,-111.75],
      layers: [[6.75,14.83],[7,14.83]],
      color: 'b9bab6',
      n: 28,
      slot: 'wall',
      near: 3
    },
    {
      t: 'turned',
      at: [-282.89,-119.08],
      layers: [[0,14.4921],[15.5628,14.4921]],
      color: 'e4e4df',
      n: 6,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [-282.89,-119.08],
      layers: [[0,14.07],[15,14.07],[16.407,0.5]],
      color: 'e4e4df',
      n: 10,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [-282.89,-119.08],
      layers: [[0,14.07],[15,14.07],[15,14.25],[15.35,14.25],[15.35,14.07],[16.756999999999998,0.4]],
      color: 'e4e4df',
      n: 18,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [-282.89,-119.08],
      layers: [[6.75,14.17],[7,14.17]],
      color: 'b9bab6',
      n: 28,
      slot: 'wall',
      near: 3
    },
    {
      t: 'turned',
      at: [-199.78,-56.25],
      layers: [[0,22.175900000000002],[15.8612,22.175900000000002]],
      color: 'e4e4df',
      n: 6,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [-199.78,-56.25],
      layers: [[0,21.53],[15,21.53],[17.153,0.5]],
      color: 'e4e4df',
      n: 10,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [-199.78,-56.25],
      layers: [[0,21.53],[15,21.53],[15,21.71],[15.35,21.71],[15.35,21.53],[17.503,0.4]],
      color: 'e4e4df',
      n: 18,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [-199.78,-56.25],
      layers: [[6.75,21.630000000000003],[7,21.630000000000003]],
      color: 'b9bab6',
      n: 28,
      slot: 'wall',
      near: 3
    },
    {
      t: 'turned',
      at: [-119.03,-65.24],
      layers: [[0,22.052300000000002],[15.8564,22.052300000000002]],
      color: 'e4e4df',
      n: 6,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [-119.03,-65.24],
      layers: [[0,21.41],[15,21.41],[17.141,0.5]],
      color: 'e4e4df',
      n: 10,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [-119.03,-65.24],
      layers: [[0,21.41],[15,21.41],[15,21.59],[15.35,21.59],[15.35,21.41],[17.491,0.4]],
      color: 'e4e4df',
      n: 18,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [-119.03,-65.24],
      layers: [[6.75,21.51],[7,21.51]],
      color: 'b9bab6',
      n: 28,
      slot: 'wall',
      near: 3
    },
    {
      t: 'turned',
      at: [36.88,-170.55],
      layers: [[0,15.6148],[15.6064,15.6148]],
      color: 'e4e4df',
      n: 6,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [36.88,-170.55],
      layers: [[0,15.16],[15,15.16],[16.516,0.5]],
      color: 'e4e4df',
      n: 10,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [36.88,-170.55],
      layers: [[0,15.16],[15,15.16],[15,15.34],[15.35,15.34],[15.35,15.16],[16.866,0.4]],
      color: 'e4e4df',
      n: 18,
      slot: 'wall',
      near: 2
    },
    { t: 'turned', at: [36.88,-170.55], layers: [[6.75,15.26],[7,15.26]], color: 'b9bab6', n: 28, slot: 'wall', near: 3 },
    {
      t: 'turned',
      at: [31.73,-215.84],
      layers: [[0,15.686900000000001],[15.6092,15.686900000000001]],
      color: 'e4e4df',
      n: 6,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [31.73,-215.84],
      layers: [[0,15.23],[15,15.23],[16.523,0.5]],
      color: 'e4e4df',
      n: 10,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [31.73,-215.84],
      layers: [[0,15.23],[15,15.23],[15,15.41],[15.35,15.41],[15.35,15.23],[16.873,0.4]],
      color: 'e4e4df',
      n: 18,
      slot: 'wall',
      near: 2
    },
    { t: 'turned', at: [31.73,-215.84], layers: [[6.75,15.33],[7,15.33]], color: 'b9bab6', n: 28, slot: 'wall', near: 3 },
    {
      t: 'turned',
      at: [8.95,-257.86],
      layers: [[0,7.2512],[10.2816,7.2512]],
      color: 'e4e4df',
      n: 4,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [8.95,-257.86],
      layers: [[0,7.04],[10,7.04],[10.704,0.5]],
      color: 'e4e4df',
      n: 10,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [8.95,-257.86],
      layers: [[0,7.04],[10,7.04],[10,7.22],[10.35,7.22],[10.35,7.04],[11.054,0.4]],
      color: 'e4e4df',
      n: 18,
      slot: 'wall',
      near: 2
    },
    { t: 'turned', at: [8.95,-257.86], layers: [[4.5,7.14],[4.75,7.14]], color: 'b9bab6', n: 28, slot: 'wall', near: 3 },
    {
      t: 'turned',
      at: [197.18,-93.33],
      layers: [[0,1.7],[16.099999999999998,1.25],[46,1.1]],
      color: '75706a',
      n: 6,
      slot: 'wall2',
      near: 1
    },
    { t: 'turned', at: [197.18,-93.33], layers: [[0,1.5],[46,1.2]], color: '80807a', n: 3, slot: 'wall2', far: 0 },
    {
      t: 'turned',
      at: [197.18,-93.33],
      layers: [[27.599999999999998,2.2],[27.849999999999998,2.2]],
      color: '6b6e6e',
      n: 12,
      slot: 'wall2',
      near: 2
    },
    {
      t: 'turned',
      at: [204.18,-88.33],
      layers: [[0,1.5],[32,1.5],[32.9,0.2]],
      color: 'd4d5d0',
      n: 10,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [204.18,-88.33],
      layers: [[0,1.6500000000000001],[32,1.6500000000000001]],
      color: 'd4d5d0',
      n: 5,
      slot: 'wall',
      near: 1,
      far: 1
    },
    { t: 'turned', at: [204.18,-88.33], layers: [[0,1.875],[32,1.875]], color: 'd4d5d0', n: 3, slot: 'wall', far: 0 },
    { t: 'turned', at: [204.18,-88.33], layers: [[16,2.4],[16.18,2.4]], color: '6b6e6e', n: 8, slot: 'wall2', near: 2 },
    {
      t: 'turned',
      at: [204.18,-88.33],
      layers: [[29.44,2.4],[29.62,2.4]],
      color: '6b6e6e',
      n: 8,
      slot: 'wall2',
      near: 2
    },
    {
      t: 'rods',
      near: 3,
      color: '6b6e6e',
      slot: 'wall2',
      lines: [[[206.03,0,-88.58],[206.03,32,-88.58],0.05],[[206.03,0,-88.08],[206.03,32,-88.08],0.05]]
    },
    {
      t: 'turned',
      at: [209.18,-92.33],
      layers: [[0,1.1],[21,1.1],[21.66,0.2]],
      color: 'b9bcba',
      n: 10,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [209.18,-92.33],
      layers: [[0,1.2100000000000002],[21,1.2100000000000002]],
      color: 'b9bcba',
      n: 5,
      slot: 'wall',
      near: 1,
      far: 1
    },
    { t: 'turned', at: [209.18,-92.33], layers: [[0,1.375],[21,1.375]], color: 'd4d5d0', n: 3, slot: 'wall', far: 0 },
    { t: 'turned', at: [209.18,-92.33], layers: [[10.5,2],[10.68,2]], color: '6b6e6e', n: 8, slot: 'wall2', near: 2 },
    { t: 'turned', at: [209.18,-92.33], layers: [[19.32,2],[19.5,2]], color: '6b6e6e', n: 8, slot: 'wall2', near: 2 },
    {
      t: 'rods',
      near: 3,
      color: '6b6e6e',
      slot: 'wall2',
      lines: [[[210.63,0,-92.58],[210.63,21,-92.58],0.05],[[210.63,0,-92.08],[210.63,21,-92.08],0.05]]
    },
    {
      t: 'turned',
      at: [213.18,-98.33],
      layers: [[0,1.9],[32,1.9],[33.14,0.2]],
      color: 'd4d5d0',
      n: 10,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [213.18,-98.33],
      layers: [[0,2.09],[32,2.09]],
      color: 'd4d5d0',
      n: 5,
      slot: 'wall',
      near: 1,
      far: 1
    },
    { t: 'turned', at: [213.18,-98.33], layers: [[0,2.375],[32,2.375]], color: 'd4d5d0', n: 3, slot: 'wall', far: 0 },
    { t: 'turned', at: [213.18,-98.33], layers: [[16,2.8],[16.18,2.8]], color: '6b6e6e', n: 8, slot: 'wall2', near: 2 },
    {
      t: 'turned',
      at: [213.18,-98.33],
      layers: [[29.44,2.8],[29.62,2.8]],
      color: '6b6e6e',
      n: 8,
      slot: 'wall2',
      near: 2
    },
    {
      t: 'rods',
      near: 3,
      color: '6b6e6e',
      slot: 'wall2',
      lines: [[[215.43,0,-98.58],[215.43,32,-98.58],0.05],[[215.43,0,-98.08],[215.43,32,-98.08],0.05]]
    },
    {
      t: 'turned',
      at: [218.18,-90.33],
      layers: [[0,1.3],[19,1.3],[19.78,0.2]],
      color: 'b9bcba',
      n: 10,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [218.18,-90.33],
      layers: [[0,1.4300000000000002],[19,1.4300000000000002]],
      color: 'b9bcba',
      n: 5,
      slot: 'wall',
      near: 1,
      far: 1
    },
    { t: 'turned', at: [218.18,-90.33], layers: [[0,1.625],[19,1.625]], color: 'd4d5d0', n: 3, slot: 'wall', far: 0 },
    { t: 'turned', at: [218.18,-90.33], layers: [[9.5,2.2],[9.68,2.2]], color: '6b6e6e', n: 8, slot: 'wall2', near: 2 },
    {
      t: 'turned',
      at: [218.18,-90.33],
      layers: [[17.48,2.2],[17.66,2.2]],
      color: '6b6e6e',
      n: 8,
      slot: 'wall2',
      near: 2
    },
    {
      t: 'rods',
      near: 3,
      color: '6b6e6e',
      slot: 'wall2',
      lines: [[[219.83,0,-90.58],[219.83,19,-90.58],0.05],[[219.83,0,-90.08],[219.83,19,-90.08],0.05]]
    },
    {
      t: 'turned',
      at: [189.18,-99.33],
      layers: [[0,1.2],[24,1.2],[24.72,0.2]],
      color: 'd4d5d0',
      n: 10,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [189.18,-99.33],
      layers: [[0,1.32],[24,1.32]],
      color: 'd4d5d0',
      n: 5,
      slot: 'wall',
      near: 1,
      far: 1
    },
    { t: 'turned', at: [189.18,-99.33], layers: [[0,1.5],[24,1.5]], color: 'd4d5d0', n: 3, slot: 'wall', far: 0 },
    { t: 'turned', at: [189.18,-99.33], layers: [[12,2.1],[12.18,2.1]], color: '6b6e6e', n: 8, slot: 'wall2', near: 2 },
    {
      t: 'turned',
      at: [189.18,-99.33],
      layers: [[22.080000000000002,2.1],[22.26,2.1]],
      color: '6b6e6e',
      n: 8,
      slot: 'wall2',
      near: 2
    },
    {
      t: 'rods',
      near: 3,
      color: '6b6e6e',
      slot: 'wall2',
      lines: [[[190.73,0,-99.58],[190.73,24,-99.58],0.05],[[190.73,0,-99.08],[190.73,24,-99.08],0.05]]
    },
    {
      t: 'rods',
      near: 2,
      color: '7d8284',
      slot: 'wall2',
      lines: [
        [[191.18,0,-83.33],[191.18,13,-83.33],0.22],
        [[191.18,0,-75.33],[191.18,13,-75.33],0.22],
        [[191.18,13,-83.33],[191.18,13,-75.33],0.2],
        [[199.18,0,-83.33],[199.18,13,-83.33],0.22],
        [[199.18,0,-75.33],[199.18,13,-75.33],0.22],
        [[199.18,13,-83.33],[199.18,13,-75.33],0.2],
        [[207.18,0,-83.33],[207.18,13,-83.33],0.22],
        [[207.18,0,-75.33],[207.18,13,-75.33],0.22],
        [[207.18,13,-83.33],[207.18,13,-75.33],0.2],
        [[215.18,0,-83.33],[215.18,13,-83.33],0.22],
        [[215.18,0,-75.33],[215.18,13,-75.33],0.22],
        [[215.18,13,-83.33],[215.18,13,-75.33],0.2],
        [[191.18,6,-83.33],[215.18,6,-83.33],0.2],
        [[191.18,6,-75.33],[215.18,6,-75.33],0.2],
        [[191.18,9.5,-83.33],[215.18,9.5,-83.33],0.2],
        [[191.18,9.5,-75.33],[215.18,9.5,-75.33],0.2],
        [[191.18,13,-83.33],[215.18,13,-83.33],0.2],
        [[191.18,13,-75.33],[215.18,13,-75.33],0.2]
      ]
    },
    { t: 'boxes', far: 1, slot: 'trim', color: '9fa4a4', at: [[203.18,11,-79.33,23,4,3,0]] },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '9fa4a4',
      at: [[203.18,6.2,-79.33,23,0.25,7.4,0],[203.18,13.1,-79.33,23,0.25,7.4,0]]
    },
    {
      t: 'rods',
      near: 2,
      color: 'c9ccca',
      slot: 'wall',
      lines: [
        [[194.18,7.8,-81.33],[202.18,7.8,-81.33],1.1],
        [[205.18,7.8,-81.33],[213.18,7.8,-81.33],1.1],
        [[194.18,14.6,-79.33],[204.18,14.6,-79.33],1.3],
        [[207.18,2,-79.33],[213.18,2,-79.33],1.2]
      ]
    },
    {
      t: 'turned',
      at: [271.09,-21.62],
      layers: [[0,1.7],[13.299999999999999,1.25],[38,1.1]],
      color: '8d8f8c',
      n: 6,
      slot: 'wall2',
      near: 1
    },
    { t: 'turned', at: [271.09,-21.62], layers: [[0,1.5],[38,1.2]], color: '80807a', n: 3, slot: 'wall2', far: 0 },
    {
      t: 'turned',
      at: [271.09,-21.62],
      layers: [[22.8,2.2],[23.05,2.2]],
      color: '6b6e6e',
      n: 12,
      slot: 'wall2',
      near: 2
    },
    {
      t: 'turned',
      at: [278.09,-16.62],
      layers: [[0,1.5],[27,1.5],[27.9,0.2]],
      color: 'd4d5d0',
      n: 10,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [278.09,-16.62],
      layers: [[0,1.6500000000000001],[27,1.6500000000000001]],
      color: 'd4d5d0',
      n: 5,
      slot: 'wall',
      near: 1,
      far: 1
    },
    { t: 'turned', at: [278.09,-16.62], layers: [[0,1.875],[27,1.875]], color: 'd4d5d0', n: 3, slot: 'wall', far: 0 },
    { t: 'turned', at: [278.09,-16.62], layers: [[13.5,2.4],[13.68,2.4]], color: '6b6e6e', n: 8, slot: 'wall2', near: 2 },
    {
      t: 'turned',
      at: [278.09,-16.62],
      layers: [[24.84,2.4],[25.02,2.4]],
      color: '6b6e6e',
      n: 8,
      slot: 'wall2',
      near: 2
    },
    {
      t: 'rods',
      near: 3,
      color: '6b6e6e',
      slot: 'wall2',
      lines: [[[279.94,0,-16.87],[279.94,27,-16.87],0.05],[[279.94,0,-16.37],[279.94,27,-16.37],0.05]]
    },
    {
      t: 'turned',
      at: [283.09,-20.62],
      layers: [[0,1.1],[16,1.1],[16.66,0.2]],
      color: 'b9bcba',
      n: 10,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [283.09,-20.62],
      layers: [[0,1.2100000000000002],[16,1.2100000000000002]],
      color: 'b9bcba',
      n: 5,
      slot: 'wall',
      near: 1,
      far: 1
    },
    { t: 'turned', at: [283.09,-20.62], layers: [[0,1.375],[16,1.375]], color: 'd4d5d0', n: 3, slot: 'wall', far: 0 },
    { t: 'turned', at: [283.09,-20.62], layers: [[8,2],[8.18,2]], color: '6b6e6e', n: 8, slot: 'wall2', near: 2 },
    { t: 'turned', at: [283.09,-20.62], layers: [[14.72,2],[14.9,2]], color: '6b6e6e', n: 8, slot: 'wall2', near: 2 },
    {
      t: 'rods',
      near: 3,
      color: '6b6e6e',
      slot: 'wall2',
      lines: [[[284.54,0,-20.87],[284.54,16,-20.87],0.05],[[284.54,0,-20.37],[284.54,16,-20.37],0.05]]
    },
    {
      t: 'turned',
      at: [287.09,-26.62],
      layers: [[0,1.9],[36,1.9],[37.14,0.2]],
      color: 'd4d5d0',
      n: 10,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [287.09,-26.62],
      layers: [[0,2.09],[36,2.09]],
      color: 'd4d5d0',
      n: 5,
      slot: 'wall',
      near: 1,
      far: 1
    },
    { t: 'turned', at: [287.09,-26.62], layers: [[0,2.375],[36,2.375]], color: 'd4d5d0', n: 3, slot: 'wall', far: 0 },
    { t: 'turned', at: [287.09,-26.62], layers: [[18,2.8],[18.18,2.8]], color: '6b6e6e', n: 8, slot: 'wall2', near: 2 },
    {
      t: 'turned',
      at: [287.09,-26.62],
      layers: [[33.120000000000005,2.8],[33.300000000000004,2.8]],
      color: '6b6e6e',
      n: 8,
      slot: 'wall2',
      near: 2
    },
    {
      t: 'rods',
      near: 3,
      color: '6b6e6e',
      slot: 'wall2',
      lines: [[[289.34,0,-26.87],[289.34,36,-26.87],0.05],[[289.34,0,-26.37],[289.34,36,-26.37],0.05]]
    },
    {
      t: 'turned',
      at: [292.09,-18.62],
      layers: [[0,1.3],[14,1.3],[14.78,0.2]],
      color: 'b9bcba',
      n: 10,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [292.09,-18.62],
      layers: [[0,1.4300000000000002],[14,1.4300000000000002]],
      color: 'b9bcba',
      n: 5,
      slot: 'wall',
      near: 1,
      far: 1
    },
    { t: 'turned', at: [292.09,-18.62], layers: [[0,1.625],[14,1.625]], color: 'd4d5d0', n: 3, slot: 'wall', far: 0 },
    { t: 'turned', at: [292.09,-18.62], layers: [[7,2.2],[7.18,2.2]], color: '6b6e6e', n: 8, slot: 'wall2', near: 2 },
    {
      t: 'turned',
      at: [292.09,-18.62],
      layers: [[12.88,2.2],[13.06,2.2]],
      color: '6b6e6e',
      n: 8,
      slot: 'wall2',
      near: 2
    },
    {
      t: 'rods',
      near: 3,
      color: '6b6e6e',
      slot: 'wall2',
      lines: [[[293.74,0,-18.87],[293.74,14,-18.87],0.05],[[293.74,0,-18.37],[293.74,14,-18.37],0.05]]
    },
    {
      t: 'turned',
      at: [263.09,-27.62],
      layers: [[0,1.2],[19,1.2],[19.72,0.2]],
      color: 'd4d5d0',
      n: 10,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [263.09,-27.62],
      layers: [[0,1.32],[19,1.32]],
      color: 'd4d5d0',
      n: 5,
      slot: 'wall',
      near: 1,
      far: 1
    },
    { t: 'turned', at: [263.09,-27.62], layers: [[0,1.5],[19,1.5]], color: 'd4d5d0', n: 3, slot: 'wall', far: 0 },
    { t: 'turned', at: [263.09,-27.62], layers: [[9.5,2.1],[9.68,2.1]], color: '6b6e6e', n: 8, slot: 'wall2', near: 2 },
    {
      t: 'turned',
      at: [263.09,-27.62],
      layers: [[17.48,2.1],[17.66,2.1]],
      color: '6b6e6e',
      n: 8,
      slot: 'wall2',
      near: 2
    },
    {
      t: 'rods',
      near: 3,
      color: '6b6e6e',
      slot: 'wall2',
      lines: [[[264.64,0,-27.87],[264.64,19,-27.87],0.05],[[264.64,0,-27.37],[264.64,19,-27.37],0.05]]
    },
    {
      t: 'rods',
      near: 2,
      color: '7d8284',
      slot: 'wall2',
      lines: [
        [[265.09,0,-11.620000000000001],[265.09,13,-11.620000000000001],0.22],
        [[265.09,0,-3.620000000000001],[265.09,13,-3.620000000000001],0.22],
        [[265.09,13,-11.620000000000001],[265.09,13,-3.620000000000001],0.2],
        [[273.09,0,-11.620000000000001],[273.09,13,-11.620000000000001],0.22],
        [[273.09,0,-3.620000000000001],[273.09,13,-3.620000000000001],0.22],
        [[273.09,13,-11.620000000000001],[273.09,13,-3.620000000000001],0.2],
        [[281.09,0,-11.620000000000001],[281.09,13,-11.620000000000001],0.22],
        [[281.09,0,-3.620000000000001],[281.09,13,-3.620000000000001],0.22],
        [[281.09,13,-11.620000000000001],[281.09,13,-3.620000000000001],0.2],
        [[289.09,0,-11.620000000000001],[289.09,13,-11.620000000000001],0.22],
        [[289.09,0,-3.620000000000001],[289.09,13,-3.620000000000001],0.22],
        [[289.09,13,-11.620000000000001],[289.09,13,-3.620000000000001],0.2],
        [[265.09,6,-11.620000000000001],[289.09,6,-11.620000000000001],0.2],
        [[265.09,6,-3.620000000000001],[289.09,6,-3.620000000000001],0.2],
        [[265.09,9.5,-11.620000000000001],[289.09,9.5,-11.620000000000001],0.2],
        [[265.09,9.5,-3.620000000000001],[289.09,9.5,-3.620000000000001],0.2],
        [[265.09,13,-11.620000000000001],[289.09,13,-11.620000000000001],0.2],
        [[265.09,13,-3.620000000000001],[289.09,13,-3.620000000000001],0.2]
      ]
    },
    { t: 'boxes', far: 1, slot: 'trim', color: '9fa4a4', at: [[277.09,11,-7.620000000000001,23,4,3,0]] },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '9fa4a4',
      at: [[277.09,6.2,-7.620000000000001,23,0.25,7.4,0],[277.09,13.1,-7.620000000000001,23,0.25,7.4,0]]
    },
    {
      t: 'rods',
      near: 2,
      color: 'c9ccca',
      slot: 'wall',
      lines: [
        [[268.09,7.8,-9.620000000000001],[276.09,7.8,-9.620000000000001],1.1],
        [[279.09,7.8,-9.620000000000001],[287.09,7.8,-9.620000000000001],1.1],
        [[268.09,14.6,-7.620000000000001],[278.09,14.6,-7.620000000000001],1.3],
        [[281.09,2,-7.620000000000001],[287.09,2,-7.620000000000001],1.2]
      ]
    },
    {
      t: 'turned',
      at: [240.07,-34.25],
      layers: [[0,1.7],[14.7,1.25],[42,1.1]],
      color: '75706a',
      n: 6,
      slot: 'wall2',
      near: 1
    },
    { t: 'turned', at: [240.07,-34.25], layers: [[0,1.5],[42,1.2]], color: '80807a', n: 3, slot: 'wall2', far: 0 },
    {
      t: 'turned',
      at: [240.07,-34.25],
      layers: [[25.2,2.2],[25.45,2.2]],
      color: '6b6e6e',
      n: 12,
      slot: 'wall2',
      near: 2
    },
    {
      t: 'turned',
      at: [247.07,-29.25],
      layers: [[0,1.5],[31,1.5],[31.9,0.2]],
      color: 'd4d5d0',
      n: 10,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [247.07,-29.25],
      layers: [[0,1.6500000000000001],[31,1.6500000000000001]],
      color: 'd4d5d0',
      n: 5,
      slot: 'wall',
      near: 1,
      far: 1
    },
    { t: 'turned', at: [247.07,-29.25], layers: [[0,1.875],[31,1.875]], color: 'd4d5d0', n: 3, slot: 'wall', far: 0 },
    { t: 'turned', at: [247.07,-29.25], layers: [[15.5,2.4],[15.68,2.4]], color: '6b6e6e', n: 8, slot: 'wall2', near: 2 },
    { t: 'turned', at: [247.07,-29.25], layers: [[28.52,2.4],[28.7,2.4]], color: '6b6e6e', n: 8, slot: 'wall2', near: 2 },
    {
      t: 'rods',
      near: 3,
      color: '6b6e6e',
      slot: 'wall2',
      lines: [[[248.92,0,-29.5],[248.92,31,-29.5],0.05],[[248.92,0,-29],[248.92,31,-29],0.05]]
    },
    {
      t: 'turned',
      at: [252.07,-33.25],
      layers: [[0,1.1],[20,1.1],[20.66,0.2]],
      color: 'b9bcba',
      n: 10,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [252.07,-33.25],
      layers: [[0,1.2100000000000002],[20,1.2100000000000002]],
      color: 'b9bcba',
      n: 5,
      slot: 'wall',
      near: 1,
      far: 1
    },
    { t: 'turned', at: [252.07,-33.25], layers: [[0,1.375],[20,1.375]], color: 'd4d5d0', n: 3, slot: 'wall', far: 0 },
    { t: 'turned', at: [252.07,-33.25], layers: [[10,2],[10.18,2]], color: '6b6e6e', n: 8, slot: 'wall2', near: 2 },
    {
      t: 'turned',
      at: [252.07,-33.25],
      layers: [[18.400000000000002,2],[18.580000000000002,2]],
      color: '6b6e6e',
      n: 8,
      slot: 'wall2',
      near: 2
    },
    {
      t: 'rods',
      near: 3,
      color: '6b6e6e',
      slot: 'wall2',
      lines: [
        [[253.51999999999998,0,-33.5],[253.51999999999998,20,-33.5],0.05],
        [[253.51999999999998,0,-33],[253.51999999999998,20,-33],0.05]
      ]
    },
    {
      t: 'turned',
      at: [256.07,-39.25],
      layers: [[0,1.9],[31,1.9],[32.14,0.2]],
      color: 'd4d5d0',
      n: 10,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [256.07,-39.25],
      layers: [[0,2.09],[31,2.09]],
      color: 'd4d5d0',
      n: 5,
      slot: 'wall',
      near: 1,
      far: 1
    },
    { t: 'turned', at: [256.07,-39.25], layers: [[0,2.375],[31,2.375]], color: 'd4d5d0', n: 3, slot: 'wall', far: 0 },
    { t: 'turned', at: [256.07,-39.25], layers: [[15.5,2.8],[15.68,2.8]], color: '6b6e6e', n: 8, slot: 'wall2', near: 2 },
    { t: 'turned', at: [256.07,-39.25], layers: [[28.52,2.8],[28.7,2.8]], color: '6b6e6e', n: 8, slot: 'wall2', near: 2 },
    {
      t: 'rods',
      near: 3,
      color: '6b6e6e',
      slot: 'wall2',
      lines: [[[258.32,0,-39.5],[258.32,31,-39.5],0.05],[[258.32,0,-39],[258.32,31,-39],0.05]]
    },
    {
      t: 'turned',
      at: [261.07,-31.25],
      layers: [[0,1.3],[18,1.3],[18.78,0.2]],
      color: 'b9bcba',
      n: 10,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [261.07,-31.25],
      layers: [[0,1.4300000000000002],[18,1.4300000000000002]],
      color: 'b9bcba',
      n: 5,
      slot: 'wall',
      near: 1,
      far: 1
    },
    { t: 'turned', at: [261.07,-31.25], layers: [[0,1.625],[18,1.625]], color: 'd4d5d0', n: 3, slot: 'wall', far: 0 },
    { t: 'turned', at: [261.07,-31.25], layers: [[9,2.2],[9.18,2.2]], color: '6b6e6e', n: 8, slot: 'wall2', near: 2 },
    {
      t: 'turned',
      at: [261.07,-31.25],
      layers: [[16.560000000000002,2.2],[16.740000000000002,2.2]],
      color: '6b6e6e',
      n: 8,
      slot: 'wall2',
      near: 2
    },
    {
      t: 'rods',
      near: 3,
      color: '6b6e6e',
      slot: 'wall2',
      lines: [[[262.72,0,-31.5],[262.72,18,-31.5],0.05],[[262.72,0,-31],[262.72,18,-31],0.05]]
    },
    {
      t: 'turned',
      at: [232.07,-40.25],
      layers: [[0,1.2],[23,1.2],[23.72,0.2]],
      color: 'd4d5d0',
      n: 10,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [232.07,-40.25],
      layers: [[0,1.32],[23,1.32]],
      color: 'd4d5d0',
      n: 5,
      slot: 'wall',
      near: 1,
      far: 1
    },
    { t: 'turned', at: [232.07,-40.25], layers: [[0,1.5],[23,1.5]], color: 'd4d5d0', n: 3, slot: 'wall', far: 0 },
    { t: 'turned', at: [232.07,-40.25], layers: [[11.5,2.1],[11.68,2.1]], color: '6b6e6e', n: 8, slot: 'wall2', near: 2 },
    {
      t: 'turned',
      at: [232.07,-40.25],
      layers: [[21.16,2.1],[21.34,2.1]],
      color: '6b6e6e',
      n: 8,
      slot: 'wall2',
      near: 2
    },
    {
      t: 'rods',
      near: 3,
      color: '6b6e6e',
      slot: 'wall2',
      lines: [
        [[233.61999999999998,0,-40.5],[233.61999999999998,23,-40.5],0.05],
        [[233.61999999999998,0,-40],[233.61999999999998,23,-40],0.05]
      ]
    },
    {
      t: 'rods',
      near: 2,
      color: '7d8284',
      slot: 'wall2',
      lines: [
        [[234.07,0,-24.25],[234.07,13,-24.25],0.22],
        [[234.07,0,-16.25],[234.07,13,-16.25],0.22],
        [[234.07,13,-24.25],[234.07,13,-16.25],0.2],
        [[242.07,0,-24.25],[242.07,13,-24.25],0.22],
        [[242.07,0,-16.25],[242.07,13,-16.25],0.22],
        [[242.07,13,-24.25],[242.07,13,-16.25],0.2],
        [[250.07,0,-24.25],[250.07,13,-24.25],0.22],
        [[250.07,0,-16.25],[250.07,13,-16.25],0.22],
        [[250.07,13,-24.25],[250.07,13,-16.25],0.2],
        [[258.07,0,-24.25],[258.07,13,-24.25],0.22],
        [[258.07,0,-16.25],[258.07,13,-16.25],0.22],
        [[258.07,13,-24.25],[258.07,13,-16.25],0.2],
        [[234.07,6,-24.25],[258.07,6,-24.25],0.2],
        [[234.07,6,-16.25],[258.07,6,-16.25],0.2],
        [[234.07,9.5,-24.25],[258.07,9.5,-24.25],0.2],
        [[234.07,9.5,-16.25],[258.07,9.5,-16.25],0.2],
        [[234.07,13,-24.25],[258.07,13,-24.25],0.2],
        [[234.07,13,-16.25],[258.07,13,-16.25],0.2]
      ]
    },
    { t: 'boxes', far: 1, slot: 'trim', color: '9fa4a4', at: [[246.07,11,-20.25,23,4,3,0]] },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '9fa4a4',
      at: [[246.07,6.2,-20.25,23,0.25,7.4,0],[246.07,13.1,-20.25,23,0.25,7.4,0]]
    },
    {
      t: 'rods',
      near: 2,
      color: 'c9ccca',
      slot: 'wall',
      lines: [
        [[237.07,7.8,-22.25],[245.07,7.8,-22.25],1.1],
        [[248.07,7.8,-22.25],[256.07,7.8,-22.25],1.1],
        [[237.07,14.6,-20.25],[247.07,14.6,-20.25],1.3],
        [[250.07,2,-20.25],[256.07,2,-20.25],1.2]
      ]
    },
    {
      t: 'turned',
      at: [97.08,52.87],
      layers: [[0,1.7],[14,1.25],[40,1.1]],
      color: '8d8f8c',
      n: 6,
      slot: 'wall2',
      near: 1
    },
    { t: 'turned', at: [97.08,52.87], layers: [[0,1.5],[40,1.2]], color: '80807a', n: 3, slot: 'wall2', far: 0 },
    { t: 'turned', at: [97.08,52.87], layers: [[24,2.2],[24.25,2.2]], color: '6b6e6e', n: 12, slot: 'wall2', near: 2 },
    {
      t: 'turned',
      at: [104.08,57.87],
      layers: [[0,1.5],[26,1.5],[26.9,0.2]],
      color: 'd4d5d0',
      n: 10,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [104.08,57.87],
      layers: [[0,1.6500000000000001],[26,1.6500000000000001]],
      color: 'd4d5d0',
      n: 5,
      slot: 'wall',
      near: 1,
      far: 1
    },
    { t: 'turned', at: [104.08,57.87], layers: [[0,1.875],[26,1.875]], color: 'd4d5d0', n: 3, slot: 'wall', far: 0 },
    { t: 'turned', at: [104.08,57.87], layers: [[13,2.4],[13.18,2.4]], color: '6b6e6e', n: 8, slot: 'wall2', near: 2 },
    { t: 'turned', at: [104.08,57.87], layers: [[23.92,2.4],[24.1,2.4]], color: '6b6e6e', n: 8, slot: 'wall2', near: 2 },
    {
      t: 'rods',
      near: 3,
      color: '6b6e6e',
      slot: 'wall2',
      lines: [
        [[105.92999999999999,0,57.62],[105.92999999999999,26,57.62],0.05],
        [[105.92999999999999,0,58.12],[105.92999999999999,26,58.12],0.05]
      ]
    },
    {
      t: 'turned',
      at: [109.08,53.87],
      layers: [[0,1.1],[24,1.1],[24.66,0.2]],
      color: 'b9bcba',
      n: 10,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [109.08,53.87],
      layers: [[0,1.2100000000000002],[24,1.2100000000000002]],
      color: 'b9bcba',
      n: 5,
      slot: 'wall',
      near: 1,
      far: 1
    },
    { t: 'turned', at: [109.08,53.87], layers: [[0,1.375],[24,1.375]], color: 'd4d5d0', n: 3, slot: 'wall', far: 0 },
    { t: 'turned', at: [109.08,53.87], layers: [[12,2],[12.18,2]], color: '6b6e6e', n: 8, slot: 'wall2', near: 2 },
    {
      t: 'turned',
      at: [109.08,53.87],
      layers: [[22.080000000000002,2],[22.26,2]],
      color: '6b6e6e',
      n: 8,
      slot: 'wall2',
      near: 2
    },
    {
      t: 'rods',
      near: 3,
      color: '6b6e6e',
      slot: 'wall2',
      lines: [
        [[110.52999999999999,0,53.62],[110.52999999999999,24,53.62],0.05],
        [[110.52999999999999,0,54.12],[110.52999999999999,24,54.12],0.05]
      ]
    },
    {
      t: 'turned',
      at: [113.08,47.87],
      layers: [[0,1.9],[35,1.9],[36.14,0.2]],
      color: 'd4d5d0',
      n: 10,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [113.08,47.87],
      layers: [[0,2.09],[35,2.09]],
      color: 'd4d5d0',
      n: 5,
      slot: 'wall',
      near: 1,
      far: 1
    },
    { t: 'turned', at: [113.08,47.87], layers: [[0,2.375],[35,2.375]], color: 'd4d5d0', n: 3, slot: 'wall', far: 0 },
    { t: 'turned', at: [113.08,47.87], layers: [[17.5,2.8],[17.68,2.8]], color: '6b6e6e', n: 8, slot: 'wall2', near: 2 },
    { t: 'turned', at: [113.08,47.87], layers: [[32.2,2.8],[32.38,2.8]], color: '6b6e6e', n: 8, slot: 'wall2', near: 2 },
    {
      t: 'rods',
      near: 3,
      color: '6b6e6e',
      slot: 'wall2',
      lines: [[[115.33,0,47.62],[115.33,35,47.62],0.05],[[115.33,0,48.12],[115.33,35,48.12],0.05]]
    },
    {
      t: 'turned',
      at: [118.08,55.87],
      layers: [[0,1.3],[13,1.3],[13.78,0.2]],
      color: 'b9bcba',
      n: 10,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [118.08,55.87],
      layers: [[0,1.4300000000000002],[13,1.4300000000000002]],
      color: 'b9bcba',
      n: 5,
      slot: 'wall',
      near: 1,
      far: 1
    },
    { t: 'turned', at: [118.08,55.87], layers: [[0,1.625],[13,1.625]], color: 'd4d5d0', n: 3, slot: 'wall', far: 0 },
    { t: 'turned', at: [118.08,55.87], layers: [[6.5,2.2],[6.68,2.2]], color: '6b6e6e', n: 8, slot: 'wall2', near: 2 },
    { t: 'turned', at: [118.08,55.87], layers: [[11.96,2.2],[12.14,2.2]], color: '6b6e6e', n: 8, slot: 'wall2', near: 2 },
    {
      t: 'rods',
      near: 3,
      color: '6b6e6e',
      slot: 'wall2',
      lines: [
        [[119.72999999999999,0,55.62],[119.72999999999999,13,55.62],0.05],
        [[119.72999999999999,0,56.12],[119.72999999999999,13,56.12],0.05]
      ]
    },
    {
      t: 'turned',
      at: [89.08,46.87],
      layers: [[0,1.2],[27,1.2],[27.72,0.2]],
      color: 'd4d5d0',
      n: 10,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [89.08,46.87],
      layers: [[0,1.32],[27,1.32]],
      color: 'd4d5d0',
      n: 5,
      slot: 'wall',
      near: 1,
      far: 1
    },
    { t: 'turned', at: [89.08,46.87], layers: [[0,1.5],[27,1.5]], color: 'd4d5d0', n: 3, slot: 'wall', far: 0 },
    { t: 'turned', at: [89.08,46.87], layers: [[13.5,2.1],[13.68,2.1]], color: '6b6e6e', n: 8, slot: 'wall2', near: 2 },
    { t: 'turned', at: [89.08,46.87], layers: [[24.84,2.1],[25.02,2.1]], color: '6b6e6e', n: 8, slot: 'wall2', near: 2 },
    {
      t: 'rods',
      near: 3,
      color: '6b6e6e',
      slot: 'wall2',
      lines: [[[90.63,0,46.62],[90.63,27,46.62],0.05],[[90.63,0,47.12],[90.63,27,47.12],0.05]]
    },
    {
      t: 'rods',
      near: 2,
      color: '7d8284',
      slot: 'wall2',
      lines: [
        [[91.08,0,62.87],[91.08,13,62.87],0.22],
        [[91.08,0,70.87],[91.08,13,70.87],0.22],
        [[91.08,13,62.87],[91.08,13,70.87],0.2],
        [[99.08,0,62.87],[99.08,13,62.87],0.22],
        [[99.08,0,70.87],[99.08,13,70.87],0.22],
        [[99.08,13,62.87],[99.08,13,70.87],0.2],
        [[107.08,0,62.87],[107.08,13,62.87],0.22],
        [[107.08,0,70.87],[107.08,13,70.87],0.22],
        [[107.08,13,62.87],[107.08,13,70.87],0.2],
        [[115.08,0,62.87],[115.08,13,62.87],0.22],
        [[115.08,0,70.87],[115.08,13,70.87],0.22],
        [[115.08,13,62.87],[115.08,13,70.87],0.2],
        [[91.08,6,62.87],[115.08,6,62.87],0.2],
        [[91.08,6,70.87],[115.08,6,70.87],0.2],
        [[91.08,9.5,62.87],[115.08,9.5,62.87],0.2],
        [[91.08,9.5,70.87],[115.08,9.5,70.87],0.2],
        [[91.08,13,62.87],[115.08,13,62.87],0.2],
        [[91.08,13,70.87],[115.08,13,70.87],0.2]
      ]
    },
    { t: 'boxes', far: 1, slot: 'trim', color: '9fa4a4', at: [[103.08,11,66.87,23,4,3,0]] },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '9fa4a4',
      at: [[103.08,6.2,66.87,23,0.25,7.4,0],[103.08,13.1,66.87,23,0.25,7.4,0]]
    },
    {
      t: 'rods',
      near: 2,
      color: 'c9ccca',
      slot: 'wall',
      lines: [
        [[94.08,7.8,64.87],[102.08,7.8,64.87],1.1],
        [[105.08,7.8,64.87],[113.08,7.8,64.87],1.1],
        [[94.08,14.6,66.87],[104.08,14.6,66.87],1.3],
        [[107.08,2,66.87],[113.08,2,66.87],1.2]
      ]
    },
    {
      t: 'turned',
      at: [109.81,25.77],
      layers: [[0,1.7],[16.799999999999997,1.25],[48,1.1]],
      color: '75706a',
      n: 6,
      slot: 'wall2',
      near: 1
    },
    { t: 'turned', at: [109.81,25.77], layers: [[0,1.5],[48,1.2]], color: '80807a', n: 3, slot: 'wall2', far: 0 },
    {
      t: 'turned',
      at: [109.81,25.77],
      layers: [[28.799999999999997,2.2],[29.049999999999997,2.2]],
      color: '6b6e6e',
      n: 12,
      slot: 'wall2',
      near: 2
    },
    {
      t: 'turned',
      at: [116.81,30.77],
      layers: [[0,1.5],[30,1.5],[30.9,0.2]],
      color: 'd4d5d0',
      n: 10,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [116.81,30.77],
      layers: [[0,1.6500000000000001],[30,1.6500000000000001]],
      color: 'd4d5d0',
      n: 5,
      slot: 'wall',
      near: 1,
      far: 1
    },
    { t: 'turned', at: [116.81,30.77], layers: [[0,1.875],[30,1.875]], color: 'd4d5d0', n: 3, slot: 'wall', far: 0 },
    { t: 'turned', at: [116.81,30.77], layers: [[15,2.4],[15.18,2.4]], color: '6b6e6e', n: 8, slot: 'wall2', near: 2 },
    { t: 'turned', at: [116.81,30.77], layers: [[27.6,2.4],[27.78,2.4]], color: '6b6e6e', n: 8, slot: 'wall2', near: 2 },
    {
      t: 'rods',
      near: 3,
      color: '6b6e6e',
      slot: 'wall2',
      lines: [[[118.66,0,30.52],[118.66,30,30.52],0.05],[[118.66,0,31.02],[118.66,30,31.02],0.05]]
    },
    {
      t: 'turned',
      at: [121.81,26.77],
      layers: [[0,1.1],[19,1.1],[19.66,0.2]],
      color: 'b9bcba',
      n: 10,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [121.81,26.77],
      layers: [[0,1.2100000000000002],[19,1.2100000000000002]],
      color: 'b9bcba',
      n: 5,
      slot: 'wall',
      near: 1,
      far: 1
    },
    { t: 'turned', at: [121.81,26.77], layers: [[0,1.375],[19,1.375]], color: 'd4d5d0', n: 3, slot: 'wall', far: 0 },
    { t: 'turned', at: [121.81,26.77], layers: [[9.5,2],[9.68,2]], color: '6b6e6e', n: 8, slot: 'wall2', near: 2 },
    { t: 'turned', at: [121.81,26.77], layers: [[17.48,2],[17.66,2]], color: '6b6e6e', n: 8, slot: 'wall2', near: 2 },
    {
      t: 'rods',
      near: 3,
      color: '6b6e6e',
      slot: 'wall2',
      lines: [
        [[123.25999999999999,0,26.52],[123.25999999999999,19,26.52],0.05],
        [[123.25999999999999,0,27.02],[123.25999999999999,19,27.02],0.05]
      ]
    },
    {
      t: 'turned',
      at: [125.81,20.77],
      layers: [[0,1.9],[30,1.9],[31.14,0.2]],
      color: 'd4d5d0',
      n: 10,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [125.81,20.77],
      layers: [[0,2.09],[30,2.09]],
      color: 'd4d5d0',
      n: 5,
      slot: 'wall',
      near: 1,
      far: 1
    },
    { t: 'turned', at: [125.81,20.77], layers: [[0,2.375],[30,2.375]], color: 'd4d5d0', n: 3, slot: 'wall', far: 0 },
    { t: 'turned', at: [125.81,20.77], layers: [[15,2.8],[15.18,2.8]], color: '6b6e6e', n: 8, slot: 'wall2', near: 2 },
    { t: 'turned', at: [125.81,20.77], layers: [[27.6,2.8],[27.78,2.8]], color: '6b6e6e', n: 8, slot: 'wall2', near: 2 },
    {
      t: 'rods',
      near: 3,
      color: '6b6e6e',
      slot: 'wall2',
      lines: [[[128.06,0,20.52],[128.06,30,20.52],0.05],[[128.06,0,21.02],[128.06,30,21.02],0.05]]
    },
    {
      t: 'turned',
      at: [130.81,28.77],
      layers: [[0,1.3],[17,1.3],[17.78,0.2]],
      color: 'b9bcba',
      n: 10,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [130.81,28.77],
      layers: [[0,1.4300000000000002],[17,1.4300000000000002]],
      color: 'b9bcba',
      n: 5,
      slot: 'wall',
      near: 1,
      far: 1
    },
    { t: 'turned', at: [130.81,28.77], layers: [[0,1.625],[17,1.625]], color: 'd4d5d0', n: 3, slot: 'wall', far: 0 },
    { t: 'turned', at: [130.81,28.77], layers: [[8.5,2.2],[8.68,2.2]], color: '6b6e6e', n: 8, slot: 'wall2', near: 2 },
    { t: 'turned', at: [130.81,28.77], layers: [[15.64,2.2],[15.82,2.2]], color: '6b6e6e', n: 8, slot: 'wall2', near: 2 },
    {
      t: 'rods',
      near: 3,
      color: '6b6e6e',
      slot: 'wall2',
      lines: [[[132.46,0,28.52],[132.46,17,28.52],0.05],[[132.46,0,29.02],[132.46,17,29.02],0.05]]
    },
    {
      t: 'turned',
      at: [101.81,19.77],
      layers: [[0,1.2],[22,1.2],[22.72,0.2]],
      color: 'd4d5d0',
      n: 10,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [101.81,19.77],
      layers: [[0,1.32],[22,1.32]],
      color: 'd4d5d0',
      n: 5,
      slot: 'wall',
      near: 1,
      far: 1
    },
    { t: 'turned', at: [101.81,19.77], layers: [[0,1.5],[22,1.5]], color: 'd4d5d0', n: 3, slot: 'wall', far: 0 },
    { t: 'turned', at: [101.81,19.77], layers: [[11,2.1],[11.18,2.1]], color: '6b6e6e', n: 8, slot: 'wall2', near: 2 },
    {
      t: 'turned',
      at: [101.81,19.77],
      layers: [[20.240000000000002,2.1],[20.42,2.1]],
      color: '6b6e6e',
      n: 8,
      slot: 'wall2',
      near: 2
    },
    {
      t: 'rods',
      near: 3,
      color: '6b6e6e',
      slot: 'wall2',
      lines: [[[103.36,0,19.52],[103.36,22,19.52],0.05],[[103.36,0,20.02],[103.36,22,20.02],0.05]]
    },
    {
      t: 'rods',
      near: 2,
      color: '7d8284',
      slot: 'wall2',
      lines: [
        [[103.81,0,35.769999999999996],[103.81,13,35.769999999999996],0.22],
        [[103.81,0,43.769999999999996],[103.81,13,43.769999999999996],0.22],
        [[103.81,13,35.769999999999996],[103.81,13,43.769999999999996],0.2],
        [[111.81,0,35.769999999999996],[111.81,13,35.769999999999996],0.22],
        [[111.81,0,43.769999999999996],[111.81,13,43.769999999999996],0.22],
        [[111.81,13,35.769999999999996],[111.81,13,43.769999999999996],0.2],
        [[119.81,0,35.769999999999996],[119.81,13,35.769999999999996],0.22],
        [[119.81,0,43.769999999999996],[119.81,13,43.769999999999996],0.22],
        [[119.81,13,35.769999999999996],[119.81,13,43.769999999999996],0.2],
        [[127.81,0,35.769999999999996],[127.81,13,35.769999999999996],0.22],
        [[127.81,0,43.769999999999996],[127.81,13,43.769999999999996],0.22],
        [[127.81,13,35.769999999999996],[127.81,13,43.769999999999996],0.2],
        [[103.81,6,35.769999999999996],[127.81,6,35.769999999999996],0.2],
        [[103.81,6,43.769999999999996],[127.81,6,43.769999999999996],0.2],
        [[103.81,9.5,35.769999999999996],[127.81,9.5,35.769999999999996],0.2],
        [[103.81,9.5,43.769999999999996],[127.81,9.5,43.769999999999996],0.2],
        [[103.81,13,35.769999999999996],[127.81,13,35.769999999999996],0.2],
        [[103.81,13,43.769999999999996],[127.81,13,43.769999999999996],0.2]
      ]
    },
    { t: 'boxes', far: 1, slot: 'trim', color: '9fa4a4', at: [[115.81,11,39.769999999999996,23,4,3,0]] },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '9fa4a4',
      at: [[115.81,6.2,39.769999999999996,23,0.25,7.4,0],[115.81,13.1,39.769999999999996,23,0.25,7.4,0]]
    },
    {
      t: 'rods',
      near: 2,
      color: 'c9ccca',
      slot: 'wall',
      lines: [
        [[106.81,7.8,37.769999999999996],[114.81,7.8,37.769999999999996],1.1],
        [[117.81,7.8,37.769999999999996],[125.81,7.8,37.769999999999996],1.1],
        [[106.81,14.6,39.769999999999996],[116.81,14.6,39.769999999999996],1.3],
        [[119.81,2,39.769999999999996],[125.81,2,39.769999999999996],1.2]
      ]
    },
    {
      t: 'turned',
      at: [128.09,-5.06],
      layers: [[0,1.7],[12.6,1.25],[36,1.1]],
      color: '8d8f8c',
      n: 6,
      slot: 'wall2',
      near: 1
    },
    { t: 'turned', at: [128.09,-5.06], layers: [[0,1.5],[36,1.2]], color: '80807a', n: 3, slot: 'wall2', far: 0 },
    {
      t: 'turned',
      at: [128.09,-5.06],
      layers: [[21.599999999999998,2.2],[21.849999999999998,2.2]],
      color: '6b6e6e',
      n: 12,
      slot: 'wall2',
      near: 2
    },
    {
      t: 'turned',
      at: [135.09,-0.05999999999999961],
      layers: [[0,1.5],[25,1.5],[25.9,0.2]],
      color: 'd4d5d0',
      n: 10,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [135.09,-0.05999999999999961],
      layers: [[0,1.6500000000000001],[25,1.6500000000000001]],
      color: 'd4d5d0',
      n: 5,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [135.09,-0.05999999999999961],
      layers: [[0,1.875],[25,1.875]],
      color: 'd4d5d0',
      n: 3,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [135.09,-0.05999999999999961],
      layers: [[12.5,2.4],[12.68,2.4]],
      color: '6b6e6e',
      n: 8,
      slot: 'wall2',
      near: 2
    },
    {
      t: 'turned',
      at: [135.09,-0.05999999999999961],
      layers: [[23,2.4],[23.18,2.4]],
      color: '6b6e6e',
      n: 8,
      slot: 'wall2',
      near: 2
    },
    {
      t: 'rods',
      near: 3,
      color: '6b6e6e',
      slot: 'wall2',
      lines: [
        [[136.94,0,-0.3099999999999996],[136.94,25,-0.3099999999999996],0.05],
        [[136.94,0,0.1900000000000004],[136.94,25,0.1900000000000004],0.05]
      ]
    },
    {
      t: 'turned',
      at: [140.09,-4.06],
      layers: [[0,1.1],[23,1.1],[23.66,0.2]],
      color: 'b9bcba',
      n: 10,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [140.09,-4.06],
      layers: [[0,1.2100000000000002],[23,1.2100000000000002]],
      color: 'b9bcba',
      n: 5,
      slot: 'wall',
      near: 1,
      far: 1
    },
    { t: 'turned', at: [140.09,-4.06], layers: [[0,1.375],[23,1.375]], color: 'd4d5d0', n: 3, slot: 'wall', far: 0 },
    { t: 'turned', at: [140.09,-4.06], layers: [[11.5,2],[11.68,2]], color: '6b6e6e', n: 8, slot: 'wall2', near: 2 },
    { t: 'turned', at: [140.09,-4.06], layers: [[21.16,2],[21.34,2]], color: '6b6e6e', n: 8, slot: 'wall2', near: 2 },
    {
      t: 'rods',
      near: 3,
      color: '6b6e6e',
      slot: 'wall2',
      lines: [
        [[141.54,0,-4.31],[141.54,23,-4.31],0.05],
        [[141.54,0,-3.8099999999999996],[141.54,23,-3.8099999999999996],0.05]
      ]
    },
    {
      t: 'turned',
      at: [144.09,-10.059999999999999],
      layers: [[0,1.9],[34,1.9],[35.14,0.2]],
      color: 'd4d5d0',
      n: 10,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [144.09,-10.059999999999999],
      layers: [[0,2.09],[34,2.09]],
      color: 'd4d5d0',
      n: 5,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [144.09,-10.059999999999999],
      layers: [[0,2.375],[34,2.375]],
      color: 'd4d5d0',
      n: 3,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [144.09,-10.059999999999999],
      layers: [[17,2.8],[17.18,2.8]],
      color: '6b6e6e',
      n: 8,
      slot: 'wall2',
      near: 2
    },
    {
      t: 'turned',
      at: [144.09,-10.059999999999999],
      layers: [[31.28,2.8],[31.46,2.8]],
      color: '6b6e6e',
      n: 8,
      slot: 'wall2',
      near: 2
    },
    {
      t: 'rods',
      near: 3,
      color: '6b6e6e',
      slot: 'wall2',
      lines: [
        [[146.34,0,-10.309999999999999],[146.34,34,-10.309999999999999],0.05],
        [[146.34,0,-9.809999999999999],[146.34,34,-9.809999999999999],0.05]
      ]
    },
    {
      t: 'turned',
      at: [149.09,-2.0599999999999996],
      layers: [[0,1.3],[12,1.3],[12.78,0.2]],
      color: 'b9bcba',
      n: 10,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [149.09,-2.0599999999999996],
      layers: [[0,1.4300000000000002],[12,1.4300000000000002]],
      color: 'b9bcba',
      n: 5,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [149.09,-2.0599999999999996],
      layers: [[0,1.625],[12,1.625]],
      color: 'd4d5d0',
      n: 3,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [149.09,-2.0599999999999996],
      layers: [[6,2.2],[6.18,2.2]],
      color: '6b6e6e',
      n: 8,
      slot: 'wall2',
      near: 2
    },
    {
      t: 'turned',
      at: [149.09,-2.0599999999999996],
      layers: [[11.040000000000001,2.2],[11.22,2.2]],
      color: '6b6e6e',
      n: 8,
      slot: 'wall2',
      near: 2
    },
    {
      t: 'rods',
      near: 3,
      color: '6b6e6e',
      slot: 'wall2',
      lines: [
        [[150.74,0,-2.3099999999999996],[150.74,12,-2.3099999999999996],0.05],
        [[150.74,0,-1.8099999999999996],[150.74,12,-1.8099999999999996],0.05]
      ]
    },
    {
      t: 'turned',
      at: [120.09,-11.059999999999999],
      layers: [[0,1.2],[26,1.2],[26.72,0.2]],
      color: 'd4d5d0',
      n: 10,
      slot: 'wall',
      near: 2
    },
    {
      t: 'turned',
      at: [120.09,-11.059999999999999],
      layers: [[0,1.32],[26,1.32]],
      color: 'd4d5d0',
      n: 5,
      slot: 'wall',
      near: 1,
      far: 1
    },
    {
      t: 'turned',
      at: [120.09,-11.059999999999999],
      layers: [[0,1.5],[26,1.5]],
      color: 'd4d5d0',
      n: 3,
      slot: 'wall',
      far: 0
    },
    {
      t: 'turned',
      at: [120.09,-11.059999999999999],
      layers: [[13,2.1],[13.18,2.1]],
      color: '6b6e6e',
      n: 8,
      slot: 'wall2',
      near: 2
    },
    {
      t: 'turned',
      at: [120.09,-11.059999999999999],
      layers: [[23.92,2.1],[24.1,2.1]],
      color: '6b6e6e',
      n: 8,
      slot: 'wall2',
      near: 2
    },
    {
      t: 'rods',
      near: 3,
      color: '6b6e6e',
      slot: 'wall2',
      lines: [
        [[121.64,0,-11.309999999999999],[121.64,26,-11.309999999999999],0.05],
        [[121.64,0,-10.809999999999999],[121.64,26,-10.809999999999999],0.05]
      ]
    },
    {
      t: 'rods',
      near: 2,
      color: '7d8284',
      slot: 'wall2',
      lines: [
        [[122.09,0,4.94],[122.09,13,4.94],0.22],
        [[122.09,0,12.940000000000001],[122.09,13,12.940000000000001],0.22],
        [[122.09,13,4.94],[122.09,13,12.940000000000001],0.2],
        [[130.09,0,4.94],[130.09,13,4.94],0.22],
        [[130.09,0,12.940000000000001],[130.09,13,12.940000000000001],0.22],
        [[130.09,13,4.94],[130.09,13,12.940000000000001],0.2],
        [[138.09,0,4.94],[138.09,13,4.94],0.22],
        [[138.09,0,12.940000000000001],[138.09,13,12.940000000000001],0.22],
        [[138.09,13,4.94],[138.09,13,12.940000000000001],0.2],
        [[146.09,0,4.94],[146.09,13,4.94],0.22],
        [[146.09,0,12.940000000000001],[146.09,13,12.940000000000001],0.22],
        [[146.09,13,4.94],[146.09,13,12.940000000000001],0.2],
        [[122.09,6,4.94],[146.09,6,4.94],0.2],
        [[122.09,6,12.940000000000001],[146.09,6,12.940000000000001],0.2],
        [[122.09,9.5,4.94],[146.09,9.5,4.94],0.2],
        [[122.09,9.5,12.940000000000001],[146.09,9.5,12.940000000000001],0.2],
        [[122.09,13,4.94],[146.09,13,4.94],0.2],
        [[122.09,13,12.940000000000001],[146.09,13,12.940000000000001],0.2]
      ]
    },
    { t: 'boxes', far: 1, slot: 'trim', color: '9fa4a4', at: [[134.09,11,8.940000000000001,23,4,3,0]] },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '9fa4a4',
      at: [[134.09,6.2,8.940000000000001,23,0.25,7.4,0],[134.09,13.1,8.940000000000001,23,0.25,7.4,0]]
    },
    {
      t: 'rods',
      near: 2,
      color: 'c9ccca',
      slot: 'wall',
      lines: [
        [[125.09,7.8,6.94],[133.09,7.8,6.94],1.1],
        [[136.09,7.8,6.94],[144.09,7.8,6.94],1.1],
        [[125.09,14.6,8.940000000000001],[135.09,14.6,8.940000000000001],1.3],
        [[138.09,2,8.940000000000001],[144.09,2,8.940000000000001],1.2]
      ]
    },
    {
      t: 'rods',
      far: 1,
      color: 'a3a7a6',
      slot: 'wall',
      lines: [[[-60,5,20],[173.88666666666668,5,-12.603333333333332],0.9]]
    },
    {
      t: 'rods',
      near: 2,
      color: 'b7bab8',
      slot: 'wall',
      lines: [
        [[-60.22090087370832,4.6,18.41532249211554],[173.66576579295835,4.6,-14.188010841217793],0.26],
        [[-60.09664413224739,5.699999999999999,19.30670359030055],[173.7900225344193,5.699999999999999,-13.296629743032783],0.26],
        [[-59.95858108617969,4.6,20.297127032728337],[173.928085580487,4.6,-12.306206300604995],0.26],
        [[-59.82051804011199,5.699999999999999,21.287550475156124],[174.0661486265547,5.699999999999999,-11.315782858177208],0.26]
      ]
    },
    {
      t: 'rods',
      near: 2,
      color: '7d8284',
      slot: 'wall2',
      lines: [
        [[-60.30373870134894,0,17.82106842665887],[-60.30373870134894,5.4,17.82106842665887],0.14],
        [[-59.69626129865106,0,22.17893157334113],[-59.69626129865106,5.4,22.17893157334113],0.14],
        [[-60.30373870134894,4.3,17.82106842665887],[-59.69626129865106,4.3,22.17893157334113],0.13],
        [[-40.81318314579338,0,15.104123982214425],[-40.81318314579338,5.4,15.104123982214425],0.14],
        [[-40.2057057430955,0,19.461987128896688],[-40.2057057430955,5.4,19.461987128896688],0.14],
        [[-40.81318314579338,4.3,15.104123982214425],[-40.2057057430955,4.3,19.461987128896688],0.13],
        [[-21.322627590237826,0,12.387179537769981],[-21.322627590237826,5.4,12.387179537769981],0.14],
        [[-20.71515018753995,0,16.745042684452244],[-20.71515018753995,5.4,16.745042684452244],0.14],
        [[-21.322627590237826,4.3,12.387179537769981],[-20.71515018753995,4.3,16.745042684452244],0.13],
        [[-1.8320720346822672,0,9.670235093325534],[-1.8320720346822672,5.4,9.670235093325534],0.14],
        [[-1.2245946319843906,0,14.0280982400078],[-1.2245946319843906,5.4,14.0280982400078],0.14],
        [[-1.8320720346822672,4.3,9.670235093325534],[-1.2245946319843906,4.3,14.0280982400078],0.13],
        [[17.658483520873286,0,6.953290648881091],[17.658483520873286,5.4,6.953290648881091],0.14],
        [[18.26596092357116,0,11.311153795563357],[18.26596092357116,5.4,11.311153795563357],0.14],
        [[17.658483520873286,4.3,6.953290648881091],[18.26596092357116,4.3,11.311153795563357],0.13],
        [[37.14903907642884,0,4.236346204436646],[37.14903907642884,5.4,4.236346204436646],0.14],
        [[37.756516479126724,0,8.59420935111891],[37.756516479126724,5.4,8.59420935111891],0.14],
        [[37.14903907642884,4.3,4.236346204436646],[37.756516479126724,4.3,8.59420935111891],0.13],
        [[56.6395946319844,0,1.5194017599922018],[56.6395946319844,5.4,1.5194017599922018],0.14],
        [[57.24707203468228,0,5.877264906674466],[57.24707203468228,5.4,5.877264906674466],0.14],
        [[56.6395946319844,4.3,1.5194017599922018],[57.24707203468228,4.3,5.877264906674466],0.13],
        [[76.13015018753997,0,-1.1975426844522454],[76.13015018753997,5.4,-1.1975426844522454],0.14],
        [[76.73762759023784,0,3.160320462230019],[76.73762759023784,5.4,3.160320462230019],0.14],
        [[76.13015018753997,4.3,-1.1975426844522454],[76.73762759023784,4.3,3.160320462230019],0.13],
        [[95.62070574309551,0,-3.9144871288966856],[95.62070574309551,5.4,-3.9144871288966856],0.14],
        [[96.22818314579338,0,0.443376017785579],[96.22818314579338,5.4,0.443376017785579],0.14],
        [[95.62070574309551,4.3,-3.9144871288966856],[96.22818314579338,4.3,0.443376017785579],0.13],
        [[115.11126129865109,0,-6.631431573341133],[115.11126129865109,5.4,-6.631431573341133],0.14],
        [[115.71873870134895,0,-2.2735684266588683],[115.71873870134895,5.4,-2.2735684266588683],0.14],
        [[115.11126129865109,4.3,-6.631431573341133],[115.71873870134895,4.3,-2.2735684266588683],0.13],
        [[134.60181685420662,0,-9.348376017785576],[134.60181685420662,5.4,-9.348376017785576],0.14],
        [[135.2092942569045,0,-4.990512871103312],[135.2092942569045,5.4,-4.990512871103312],0.14],
        [[134.60181685420662,4.3,-9.348376017785576],[135.2092942569045,4.3,-4.990512871103312],0.13],
        [[154.09237240976216,0,-12.065320462230016],[154.09237240976216,5.4,-12.065320462230016],0.14],
        [[154.69984981246006,0,-7.707457315547752],[154.69984981246006,5.4,-7.707457315547752],0.14],
        [[154.09237240976216,4.3,-12.065320462230016],[154.69984981246006,4.3,-7.707457315547752],0.13],
        [[173.58292796531774,0,-14.782264906674463],[173.58292796531774,5.4,-14.782264906674463],0.14],
        [[174.19040536801563,0,-10.4244017599922],[174.19040536801563,5.4,-10.4244017599922],0.14],
        [[173.58292796531774,4.3,-14.782264906674463],[174.19040536801563,4.3,-10.4244017599922],0.13]
      ]
    },
    {
      t: 'rods',
      far: 1,
      color: 'a3a7a6',
      slot: 'wall',
      lines: [[[-120,5,60],[173.88666666666666,5,-12.603333333333339],0.9]]
    },
    {
      t: 'rods',
      near: 2,
      color: 'b7bab8',
      slot: 'wall',
      lines: [
        [[-120.38373599716708,4.6,58.44669813478571],[173.5029306694996,4.6,-14.156635198547628],0.26],
        [[-120.1678844987606,5.699999999999999,59.320430433968745],[173.71878216790606,5.699999999999999,-13.28290289936459],0.26],
        [[-119.92804950053117,4.6,60.29124409972768],[173.9586171661355,4.6,-12.31208923360566],0.26],
        [[-119.68821450230175,5.699999999999999,61.26205776548661],[174.1984521643649,5.699999999999999,-11.34127556784673],0.26]
      ]
    },
    {
      t: 'rods',
      near: 2,
      color: '7d8284',
      slot: 'wall2',
      lines: [
        [[-120.52763699610473,0,57.86420993533035],[-120.52763699610473,5.4,57.86420993533035],0.14],
        [[-119.47236300389527,0,62.13579006466965],[-119.47236300389527,5.4,62.13579006466965],0.14],
        [[-120.52763699610473,4.3,57.86420993533035],[-119.47236300389527,4.3,62.13579006466965],0.13],
        [[-102.15972032943806,0,53.326501601997016],[-102.15972032943806,5.4,53.326501601997016],0.14],
        [[-101.1044463372286,0,57.598081731336315],[-101.1044463372286,5.4,57.598081731336315],0.14],
        [[-102.15972032943806,4.3,53.326501601997016],[-101.1044463372286,4.3,57.598081731336315],0.13],
        [[-83.7918036627714,0,48.78879326866368],[-83.7918036627714,5.4,48.78879326866368],0.14],
        [[-82.73652967056194,0,53.06037339800298],[-82.73652967056194,5.4,53.06037339800298],0.14],
        [[-83.7918036627714,4.3,48.78879326866368],[-82.73652967056194,4.3,53.06037339800298],0.13],
        [[-65.42388699610474,0,44.251084935330354],[-65.42388699610474,5.4,44.251084935330354],0.14],
        [[-64.36861300389528,0,48.52266506466965],[-64.36861300389528,5.4,48.52266506466965],0.14],
        [[-65.42388699610474,4.3,44.251084935330354],[-64.36861300389528,4.3,48.52266506466965],0.13],
        [[-47.05597032943807,0,39.71337660199701],[-47.05597032943807,5.4,39.71337660199701],0.14],
        [[-46.000696337228604,0,43.98495673133631],[-46.000696337228604,5.4,43.98495673133631],0.14],
        [[-47.05597032943807,4.3,39.71337660199701],[-46.000696337228604,4.3,43.98495673133631],0.13],
        [[-28.68805366277139,0,35.175668268663685],[-28.68805366277139,5.4,35.175668268663685],0.14],
        [[-27.632779670561934,0,39.44724839800298],[-27.632779670561934,5.4,39.44724839800298],0.14],
        [[-28.68805366277139,4.3,35.175668268663685],[-27.632779670561934,4.3,39.44724839800298],0.13],
        [[-10.320136996104734,0,30.63795993533035],[-10.320136996104734,5.4,30.63795993533035],0.14],
        [[-9.264863003895274,0,34.90954006466965],[-9.264863003895274,5.4,34.90954006466965],0.14],
        [[-10.320136996104734,4.3,30.63795993533035],[-9.264863003895274,4.3,34.90954006466965],0.13],
        [[8.047779670561924,0,26.100251601997016],[8.047779670561924,5.4,26.100251601997016],0.14],
        [[9.103053662771385,0,30.371831731336314],[9.103053662771385,5.4,30.371831731336314],0.14],
        [[8.047779670561924,4.3,26.100251601997016],[9.103053662771385,4.3,30.371831731336314],0.13],
        [[26.4156963372286,0,21.56254326866368],[26.4156963372286,5.4,21.56254326866368],0.14],
        [[27.470970329438057,0,25.83412339800298],[27.470970329438057,5.4,25.83412339800298],0.14],
        [[26.4156963372286,4.3,21.56254326866368],[27.470970329438057,4.3,25.83412339800298],0.13],
        [[44.78361300389527,0,17.024834935330347],[44.78361300389527,5.4,17.024834935330347],0.14],
        [[45.83888699610473,0,21.296415064669645],[45.83888699610473,5.4,21.296415064669645],0.14],
        [[44.78361300389527,4.3,17.024834935330347],[45.83888699610473,4.3,21.296415064669645],0.13],
        [[63.15152967056194,0,12.487126601997014],[63.15152967056194,5.4,12.487126601997014],0.14],
        [[64.2068036627714,0,16.75870673133631],[64.2068036627714,5.4,16.75870673133631],0.14],
        [[63.15152967056194,4.3,12.487126601997014],[64.2068036627714,4.3,16.75870673133631],0.13],
        [[81.51944633722859,0,7.949418268663679],[81.51944633722859,5.4,7.949418268663679],0.14],
        [[82.57472032943805,0,12.220998398002974],[82.57472032943805,5.4,12.220998398002974],0.14],
        [[81.51944633722859,4.3,7.949418268663679],[82.57472032943805,4.3,12.220998398002974],0.13],
        [[99.88736300389526,0,3.411709935330352],[99.88736300389526,5.4,3.411709935330352],0.14],
        [[100.94263699610472,0,7.683290064669647],[100.94263699610472,5.4,7.683290064669647],0.14],
        [[99.88736300389526,4.3,3.411709935330352],[100.94263699610472,4.3,7.683290064669647],0.13],
        [[118.25527967056193,0,-1.1259983980029826],[118.25527967056193,5.4,-1.1259983980029826],0.14],
        [[119.3105536627714,0,3.1455817313363124],[119.3105536627714,5.4,3.1455817313363124],0.14],
        [[118.25527967056193,4.3,-1.1259983980029826],[119.3105536627714,4.3,3.1455817313363124],0.13],
        [[136.6231963372286,0,-5.663706731336317],[136.6231963372286,5.4,-5.663706731336317],0.14],
        [[137.67847032943803,0,-1.3921266019970222],[137.67847032943803,5.4,-1.3921266019970222],0.14],
        [[136.6231963372286,4.3,-5.663706731336317],[137.67847032943803,4.3,-1.3921266019970222],0.13],
        [[154.9911130038953,0,-10.201415064669659],[154.9911130038953,5.4,-10.201415064669659],0.14],
        [[156.04638699610473,0,-5.929834935330364],[156.04638699610473,5.4,-5.929834935330364],0.14],
        [[154.9911130038953,4.3,-10.201415064669659],[156.04638699610473,4.3,-5.929834935330364],0.13],
        [[173.35902967056194,0,-14.739123398002986],[173.35902967056194,5.4,-14.739123398002986],0.14],
        [[174.41430366277137,0,-10.467543268663691],[174.41430366277137,5.4,-10.467543268663691],0.14],
        [[173.35902967056194,4.3,-14.739123398002986],[174.41430366277137,4.3,-10.467543268663691],0.13]
      ]
    },
    {
      t: 'rods',
      far: 1,
      color: 'a3a7a6',
      slot: 'wall',
      lines: [[[200,5,-60],[173.88666666666668,5,-12.603333333333332],0.9]]
    },
    {
      t: 'rods',
      near: 2,
      color: 'b7bab8',
      slot: 'wall',
      lines: [
        [[201.40138116678423,4.6,-59.22790491169648],[175.28804783345092,4.6,-11.831238245029809],0.26],
        [[200.6131042604681,5.699999999999999,-59.66220839886721],[174.4997709271348,5.699999999999999,-12.265541732200541],0.26],
        [[199.73724103122797,4.6,-60.14476782905691],[173.62390769789465,4.6,-12.748101162390242],0.26],
        [[198.8613778019878,5.699999999999999,-60.62732725924661],[172.74804446865448,5.699999999999999,-13.230660592579943],0.26]
      ]
    },
    {
      t: 'rods',
      near: 2,
      color: '7d8284',
      slot: 'wall2',
      lines: [
        [[201.92689910432833,0,-58.93836925358266],[201.92689910432833,5.4,-58.93836925358266],0.14],
        [[198.07310089567167,0,-61.06163074641734],[198.07310089567167,5.4,-61.06163074641734],0.14],
        [[201.92689910432833,4.3,-58.93836925358266],[198.07310089567167,4.3,-61.06163074641734],0.13],
        [[188.87023243766166,0,-35.24003592024932],[188.87023243766166,5.4,-35.24003592024932],0.14],
        [[185.016434229005,0,-37.363297413084005],[185.016434229005,5.4,-37.363297413084005],0.14],
        [[188.87023243766166,4.3,-35.24003592024932],[185.016434229005,4.3,-37.363297413084005],0.13],
        [[175.813565770995,0,-11.541702586915989],[175.813565770995,5.4,-11.541702586915989],0.14],
        [[171.95976756233836,0,-13.664964079750675],[171.95976756233836,5.4,-13.664964079750675],0.14],
        [[175.813565770995,4.3,-11.541702586915989],[171.95976756233836,4.3,-13.664964079750675],0.13]
      ]
    },
    {
      t: 'turned',
      at: [315.61,298.32],
      layers: [[0,0.8],[60,0.55],[60,0.95],[62.5,0.8]],
      color: '8d8f8c',
      n: 6,
      slot: 'wall2',
      near: 1
    },
    { t: 'turned', at: [315.61,298.32], layers: [[0,0.9],[62,0.8]], color: '8d8f8c', n: 3, slot: 'wall2', far: 0 },
    {
      t: 'rods',
      near: 2,
      color: '8d8f8c',
      slot: 'wall2',
      lines: [
        [[341.61,0,298.32],[315.61,56,298.32],0.04],
        [[341.61,0,298.32],[315.61,32,298.32],0.04],
        [[302.61,0,320.8366604983954],[315.61,56,298.32],0.04],
        [[302.61,0,320.8366604983954],[315.61,32,298.32],0.04],
        [[302.61,0,275.80333950160457],[315.61,56,298.32],0.04],
        [[302.61,0,275.80333950160457],[315.61,32,298.32],0.04]
      ]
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

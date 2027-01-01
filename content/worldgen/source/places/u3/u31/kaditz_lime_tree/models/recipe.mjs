// Kaditz Lime Tree: The old Kaditz lime by the parsonage: a huge hollow, split and knotted trunk ringed by a bench, under a tall oval summer crown.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kaditz_lime_tree',
  title: 'Kaditz Lime Tree',
  anchor: [13.6714714,51.0833449],
  heading: 0,
  description: 'The old Kaditz lime by the parsonage: a huge hollow, split and knotted trunk ringed by a bench, under a tall oval summer crown.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '5d7a34', trim: '5e4a3a', base: '6a5a46', roof: '5d7a34' },
  mat: { wall: 'stucco', trim: 'wood_log', base: 'wood_log' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'turned',
      at: [-0.9,0.1],
      layers: [[0,2.1],[0.6,1.5],[2.5,1.35],[4,1.55],[5.5,1.05],[7,0.6]],
      color: '5e4a3a',
      near: 1,
      n: 9,
      slot: 'trim'
    },
    {
      t: 'turned',
      at: [0.9,-0.3],
      layers: [[0,1.9],[0.7,1.3],[3,1.15],[4.6,1.25],[6,0.8],[8,0.45]],
      color: '54423a',
      near: 1,
      n: 8,
      slot: 'trim'
    },
    {
      t: 'turned',
      at: [0.2,0.8],
      layers: [[0,1.3],[1,0.75],[3.4,0.6],[5,0.3]],
      color: '66503e',
      near: 1,
      n: 7,
      slot: 'trim'
    },
    {
      t: 'rods',
      lines: [
        [[-1.2,4.5,0],[-5.5,10.5,1],0.55],
        [[-0.6,5.5,0],[-1.8,15,-1],0.5],
        [[1,5,-0.3],[4.8,11,-1.5],0.5],
        [[0.8,6,0],[1.6,16,1],0.45],
        [[0,5,0.6],[0.5,10,5],0.35],
        [[0.4,5,-0.6],[-0.5,10,-5],0.35]
      ],
      color: '5e4a3a',
      near: 1
    },
    { t: 'box', at: [3.1,0.42,0], size: [1.42,0.12,0.55], color: '8a6a48', deg: 90, slot: 'trim' },
    { t: 'box', at: [3.1,0,0], size: [0.14,0.42,0.4], color: '6a4e34', deg: 90, slot: 'trim' },
    {
      t: 'box',
      at: [2.7930034904974996,0.42,1.2148744695291627],
      size: [1.42,0.12,0.55],
      color: '8a6a48',
      deg: 113.50762487298077,
      slot: 'trim'
    },
    {
      t: 'box',
      at: [2.7930034904974996,0,1.2148744695291627],
      size: [0.14,0.42,0.4],
      color: '6a4e34',
      deg: 113.50762487298077,
      slot: 'trim'
    },
    {
      t: 'box',
      at: [1.9328183857620742,0.42,2.1891281509104834],
      size: [1.42,0.12,0.55],
      color: '8a6a48',
      deg: 138.55816942294638,
      slot: 'trim'
    },
    {
      t: 'box',
      at: [1.9328183857620742,0,2.1891281509104834],
      size: [0.14,0.42,0.4],
      color: '6a4e34',
      deg: 138.55816942294638,
      slot: 'trim'
    },
    {
      t: 'box',
      at: [0.6898148952645748,0.42,2.729798154109106],
      size: [1.42,0.12,0.55],
      color: '8a6a48',
      deg: 165.81835118221352,
      slot: 'trim'
    },
    {
      t: 'box',
      at: [0.6898148952645748,0,2.729798154109106],
      size: [0.14,0.42,0.4],
      color: '6a4e34',
      deg: 165.81835118221352,
      slot: 'trim'
    },
    {
      t: 'box',
      at: [-0.6898148952645745,0.42,2.729798154109106],
      size: [1.42,0.12,0.55],
      color: '8a6a48',
      deg: -165.81835118221352,
      slot: 'trim'
    },
    {
      t: 'box',
      at: [-0.6898148952645745,0,2.729798154109106],
      size: [0.14,0.42,0.4],
      color: '6a4e34',
      deg: -165.81835118221352,
      slot: 'trim'
    },
    {
      t: 'box',
      at: [-1.9328183857620738,0.42,2.1891281509104834],
      size: [1.42,0.12,0.55],
      color: '8a6a48',
      deg: -138.55816942294638,
      slot: 'trim'
    },
    {
      t: 'box',
      at: [-1.9328183857620738,0,2.1891281509104834],
      size: [0.14,0.42,0.4],
      color: '6a4e34',
      deg: -138.55816942294638,
      slot: 'trim'
    },
    {
      t: 'box',
      at: [-2.793003490497499,0.42,1.214874469529163],
      size: [1.42,0.12,0.55],
      color: '8a6a48',
      deg: -113.50762487298077,
      slot: 'trim'
    },
    {
      t: 'box',
      at: [-2.793003490497499,0,1.214874469529163],
      size: [0.14,0.42,0.4],
      color: '6a4e34',
      deg: -113.50762487298077,
      slot: 'trim'
    },
    {
      t: 'box',
      at: [-3.1,0.42,3.429011037612589e-16],
      size: [1.42,0.12,0.55],
      color: '8a6a48',
      deg: -90.00000000000001,
      slot: 'trim'
    },
    {
      t: 'box',
      at: [-3.1,0,3.429011037612589e-16],
      size: [0.14,0.42,0.4],
      color: '6a4e34',
      deg: -90.00000000000001,
      slot: 'trim'
    },
    {
      t: 'box',
      at: [-2.7930034904974996,0.42,-1.2148744695291624],
      size: [1.42,0.12,0.55],
      color: '8a6a48',
      deg: -66.49237512701926,
      slot: 'trim'
    },
    {
      t: 'box',
      at: [-2.7930034904974996,0,-1.2148744695291624],
      size: [0.14,0.42,0.4],
      color: '6a4e34',
      deg: -66.49237512701926,
      slot: 'trim'
    },
    {
      t: 'box',
      at: [-1.9328183857620744,0.42,-2.189128150910483],
      size: [1.42,0.12,0.55],
      color: '8a6a48',
      deg: -41.441830577053636,
      slot: 'trim'
    },
    {
      t: 'box',
      at: [-1.9328183857620744,0,-2.189128150910483],
      size: [0.14,0.42,0.4],
      color: '6a4e34',
      deg: -41.441830577053636,
      slot: 'trim'
    },
    {
      t: 'box',
      at: [-0.6898148952645753,0.42,-2.729798154109106],
      size: [1.42,0.12,0.55],
      color: '8a6a48',
      deg: -14.181648817786504,
      slot: 'trim'
    },
    {
      t: 'box',
      at: [-0.6898148952645753,0,-2.729798154109106],
      size: [0.14,0.42,0.4],
      color: '6a4e34',
      deg: -14.181648817786504,
      slot: 'trim'
    },
    {
      t: 'box',
      at: [0.6898148952645741,0.42,-2.729798154109106],
      size: [1.42,0.12,0.55],
      color: '8a6a48',
      deg: 14.18164881778648,
      slot: 'trim'
    },
    {
      t: 'box',
      at: [0.6898148952645741,0,-2.729798154109106],
      size: [0.14,0.42,0.4],
      color: '6a4e34',
      deg: 14.18164881778648,
      slot: 'trim'
    },
    {
      t: 'box',
      at: [1.9328183857620735,0.42,-2.1891281509104834],
      size: [1.42,0.12,0.55],
      color: '8a6a48',
      deg: 41.441830577053615,
      slot: 'trim'
    },
    {
      t: 'box',
      at: [1.9328183857620735,0,-2.1891281509104834],
      size: [0.14,0.42,0.4],
      color: '6a4e34',
      deg: 41.441830577053615,
      slot: 'trim'
    },
    {
      t: 'box',
      at: [2.793003490497499,0.42,-1.2148744695291633],
      size: [1.42,0.12,0.55],
      color: '8a6a48',
      deg: 66.49237512701923,
      slot: 'trim'
    },
    {
      t: 'box',
      at: [2.793003490497499,0,-1.2148744695291633],
      size: [0.14,0.42,0.4],
      color: '6a4e34',
      deg: 66.49237512701923,
      slot: 'trim'
    },
    {
      t: 'rock',
      at: [0,0],
      y: 8,
      w: 12,
      d: 11.040000000000001,
      h: 11,
      shape: [[0,0.3],[0.14,0.76],[0.36,1],[0.62,0.94],[0.84,0.66],[1,0.14]],
      rough: 0.12,
      seed: 3,
      color: '5d7a34',
      slot: 'wall'
    },
    {
      t: 'rock',
      at: [-4.6,1],
      y: 6.4,
      w: 7.4,
      d: 6.808000000000001,
      h: 6.6,
      shape: [[0,0.3],[0.14,0.76],[0.36,1],[0.62,0.94],[0.84,0.66],[1,0.14]],
      rough: 0.12,
      seed: 4,
      color: '688639',
      slot: 'wall'
    },
    {
      t: 'rock',
      at: [4.4,-1],
      y: 7.2,
      w: 7.6,
      d: 6.992,
      h: 7,
      shape: [[0,0.3],[0.14,0.76],[0.36,1],[0.62,0.94],[0.84,0.66],[1,0.14]],
      rough: 0.12,
      seed: 5,
      color: '526e2e',
      slot: 'wall'
    },
    {
      t: 'rock',
      at: [0.4,4.4],
      y: 6.6,
      w: 7,
      d: 6.44,
      h: 6.2,
      shape: [[0,0.3],[0.14,0.76],[0.36,1],[0.62,0.94],[0.84,0.66],[1,0.14]],
      rough: 0.12,
      seed: 6,
      color: '74903f',
      slot: 'wall'
    },
    {
      t: 'rock',
      at: [-0.6,-4.4],
      y: 7.4,
      w: 7.2,
      d: 6.6240000000000006,
      h: 6.6,
      shape: [[0,0.3],[0.14,0.76],[0.36,1],[0.62,0.94],[0.84,0.66],[1,0.14]],
      rough: 0.12,
      seed: 4,
      color: '688639',
      slot: 'wall'
    },
    {
      t: 'rock',
      at: [-2.6,-0.6],
      y: 13.6,
      w: 8,
      d: 7.36,
      h: 6.6,
      shape: [[0,0.3],[0.14,0.76],[0.36,1],[0.62,0.94],[0.84,0.66],[1,0.14]],
      rough: 0.12,
      seed: 6,
      color: '74903f',
      slot: 'wall'
    },
    {
      t: 'rock',
      at: [2.8,0.8],
      y: 14,
      w: 7.6,
      d: 6.992,
      h: 6.4,
      shape: [[0,0.3],[0.14,0.76],[0.36,1],[0.62,0.94],[0.84,0.66],[1,0.14]],
      rough: 0.12,
      seed: 3,
      color: '5d7a34',
      slot: 'wall'
    },
    {
      t: 'rock',
      at: [0,0],
      y: 17,
      w: 7,
      d: 6.44,
      h: 5.4,
      shape: [[0,0.3],[0.14,0.76],[0.36,1],[0.62,0.94],[0.84,0.66],[1,0.14]],
      rough: 0.12,
      seed: 5,
      color: '526e2e',
      slot: 'wall'
    },
    {
      t: 'rock',
      at: [3.8,3],
      y: 10.6,
      w: 6,
      d: 5.5200000000000005,
      h: 5.4,
      shape: [[0,0.3],[0.14,0.76],[0.36,1],[0.62,0.94],[0.84,0.66],[1,0.14]],
      rough: 0.12,
      seed: 4,
      color: '688639',
      slot: 'wall'
    },
    {
      t: 'rock',
      at: [-4,-2.6],
      y: 10.8,
      w: 6.4,
      d: 5.888000000000001,
      h: 5.6,
      shape: [[0,0.3],[0.14,0.76],[0.36,1],[0.62,0.94],[0.84,0.66],[1,0.14]],
      rough: 0.12,
      seed: 5,
      color: '526e2e',
      slot: 'wall'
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

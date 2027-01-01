// Castle of Almansa: The castle of Almansa, strung out along a narrow white limestone crag: a tall square keep in the middle, a high battlemented platform on each side of it, and lower walls with small round towers beside the gates.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'castle_of_almansa',
  title: 'Castle of Almansa',
  anchor: [-1.0934085,38.8715201],
  heading: 164,
  description: 'The castle of Almansa, strung out along a narrow white limestone crag: a tall square keep in the middle, a high battlemented platform on each side of it, and lower walls with small round towers beside the gates.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[4.3,5.91],[4.88,-6.26],[-4.51,-5.56],[-4.01,6.19]]}], parts: [] };

const design = {
  bury: 8,
  ground: false,
  tone: { wall: 'cfc5b2', wall2: 'd8d0c0', trim: 'c9bfac', roof: 'b5aa95', base: 'c0b49f', glass: '2b2a28', door: '4a3a2c' },
  mat: {
    wall: 'stone_limestone',
    wall2: 'stone_limestone',
    trim: 'stone_limestone',
    roof: 'stone_limestone',
    base: 'stone_limestone'
  },
  masses: [
    {
      of: 'plan',
      h: 29,
      floors: [13,5.4,5.4,5.2],
      face: { style: 'slits', n: 1, bay: 99, w: 0.75, h: 1.7, head: 'round', rows: { "0": null } },
      faces: { "1": 'blank', "2": 'blank' },
      base: false,
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 1, gap: 0.8, h: 1.1 }, thick: 0.7, coping: 'bdb29d' }
    },
    {
      of: { ring: [[3.05,6.03],[-4.01,6.19],[-3.21,40.51],[2.82,40.56]] },
      h: 13.2,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 1, gap: 0.8, h: 1.1 }, thick: 0.7, coping: 'bdb29d' }
    },
    {
      of: {
        ring: [[3.64,-6.12],[3.71,-14.81],[1.63,-15.17],[2.77,-33.46],[1.9,-35.7],[0.43,-36.31],[-1.44,-35.64],[-1.93,-34.81],[-4.51,-5.56]]
      },
      h: 11.6,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 1, gap: 0.8, h: 1.1 }, thick: 0.7, coping: 'bdb29d' }
    },
    {
      of: { circle: [2.9,8,1.75,10,0] },
      h: 16.4,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'flat', parapet: 0.4, crenel: { w: 0.7, gap: 0.5, h: 0.9 }, thick: 0.45 }
    },
    {
      of: { ring: [[-21.2,19.95],[-15.71,20],[-15.69,32.5],[-14.15,32.3],[-14.1,37.6],[-21.2,37.6]] },
      h: 7.6,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 1, gap: 0.8, h: 1.1 }, thick: 0.7, coping: 'bdb29d' }
    },
    {
      of: { circle: [-21,41.3,2.3,12,0] },
      h: 4.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.8, gap: 0.6, h: 1 }, thick: 0.5 }
    },
    {
      of: { circle: [-21.5,-15.2,3.3,12,0] },
      h: 5.4,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.9, gap: 0.7, h: 1 }, thick: 0.6 }
    },
    {
      of: {
        ring: [[-4.05,-51.87],[-5.9,-55.5],[-9.9,-54.4],[-9.6,-51.3],[-8.49,-50.71],[-12.4,-30.31],[-1.7,-29.86],[-0.35,-42.82],[-2.86,-43]]
      },
      h: 5.6,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 1, gap: 0.8, h: 1.1 }, thick: 0.7, coping: 'bdb29d' }
    },
    {
      of: { circle: [-7.4,-53.2,2.9,12,0] },
      h: 7.4,
      floors: 1,
      face: 'slits',
      base: false,
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.8, gap: 0.6, h: 1 }, thick: 0.5 }
    }
  ],
  parts: [
    {
      t: 'gate',
      at: [-16.3,39.3],
      deg: 0,
      y: -4,
      w: 6.4,
      h: 7.6,
      thick: 1.6,
      arches: [{"w":3,"h":5.2,"head":"segment"}]
    },
    { t: 'gate', at: [1.9,-47.9], deg: 90, y: -4, w: 5.6, h: 8, thick: 3.4, arches: [{"w":2.4,"h":4.6,"head":"round"}] },
    { t: 'wall', path: [[-20.4,20.4],[-20.4,-12.5]], thick: 1.6, h: 3.4, crenel: { w: 1, gap: 0.8, h: 1, t: 0.5 } },
    {
      t: 'wall',
      path: [[-18.4,-16.6],[-13.2,-17.8],[-11.5,-29.2],[-2.6,-28.8]],
      thick: 1.5,
      h: 4.6,
      crenel: { w: 1, gap: 0.8, h: 1, t: 0.5 }
    },
    { t: 'wall', path: [[-13.2,-17],[-13.9,0.2]], thick: 1.4, h: 3.2 },
    {
      t: 'sheet',
      slot: 'base',
      color: 'cfc3ad',
      faces: [
        [[-3,-3.8,46.6],[4,-2.6,45.4],[-3.6,-1,43.5]],
        [[4,-2.6,45.4],[1.2,0.8,42.2],[-3.6,-1,43.5]],
        [[4,-2.6,45.4],[7,-0.4,39.4],[3.2,3.2,38]],
        [[4,-2.6,45.4],[3.2,3.2,38],[1.2,0.8,42.2]],
        [[7,-0.4,39.4],[8.4,1.6,32.6],[3.2,3.2,38]],
        [[8.4,1.6,32.6],[3.1,7.4,32],[3.2,3.2,38]],
        [[8.4,1.6,32.6],[7.4,3.8,26.6],[2.7,8.6,26]],
        [[8.4,1.6,32.6],[2.7,8.6,26],[3.1,7.4,32]],
        [[7.4,3.8,26.6],[8.8,3.2,19.4],[2.7,8.6,26]],
        [[8.8,3.2,19.4],[3.2,11,20],[2.7,8.6,26]],
        [[8.8,3.2,19.4],[8,5.4,14.6],[3,11.6,14]],
        [[8.8,3.2,19.4],[3,11.6,14],[3.2,11,20]],
        [[8,5.4,14.6],[10.4,3.2,8],[3,11.6,14]],
        [[10.4,3.2,8],[4.6,10.4,8.5],[3,11.6,14]],
        [[10.4,3.2,8],[9.8,0.6,2.4],[5.2,6.2,3]],
        [[10.4,3.2,8],[5.2,6.2,3],[4.6,10.4,8.5]],
        [[9.8,0.6,2.4],[11,1.8,-4.8],[5.2,6.2,3]],
        [[11,1.8,-4.8],[5.6,4.8,-4],[5.2,6.2,3]],
        [[11,1.8,-4.8],[9.4,2.6,-11.6],[4.6,7.6,-11]],
        [[11,1.8,-4.8],[4.6,7.6,-11],[5.6,4.8,-4]],
        [[9.4,2.6,-11.6],[8.6,3.4,-18.4],[4.6,7.6,-11]],
        [[8.6,3.4,-18.4],[3,8.8,-18],[4.6,7.6,-11]],
        [[8.6,3.4,-18.4],[8.4,0.6,-26.6],[3.4,6.2,-26]],
        [[8.6,3.4,-18.4],[3.4,6.2,-26],[3,8.8,-18]],
        [[8.4,0.6,-26.6],[7,0.8,-34],[3.4,6.2,-26]],
        [[7,0.8,-34],[3,4.6,-33],[3.4,6.2,-26]],
        [[7,0.8,-34],[5,-1.6,-40.6],[1.4,1.5,-38]],
        [[7,0.8,-34],[1.4,1.5,-38],[3,4.6,-33]],
        [[5,-1.6,-40.6],[1.6,-3.6,-45.4],[1.4,1.5,-38]],
        [[1.6,-3.6,-45.4],[-1,-1,-43],[1.4,1.5,-38]],
        [[-2,-7,50],[7,-7,49],[4,-2.6,45.4]],
        [[-2,-7,50],[4,-2.6,45.4],[-3,-3.8,46.6]],
        [[7,-7,49],[12.6,-7,42],[4,-2.6,45.4]],
        [[12.6,-7,42],[7,-0.4,39.4],[4,-2.6,45.4]],
        [[12.6,-7,42],[15,-7,33],[8.4,1.6,32.6]],
        [[12.6,-7,42],[8.4,1.6,32.6],[7,-0.4,39.4]],
        [[15,-7,33],[14,-7,27],[8.4,1.6,32.6]],
        [[14,-7,27],[7.4,3.8,26.6],[8.4,1.6,32.6]],
        [[14,-7,27],[17,-7,19],[8.8,3.2,19.4]],
        [[14,-7,27],[8.8,3.2,19.4],[7.4,3.8,26.6]],
        [[17,-7,19],[16.4,-7,13],[8.8,3.2,19.4]],
        [[16.4,-7,13],[8,5.4,14.6],[8.8,3.2,19.4]],
        [[16.4,-7,13],[19,-7,7],[10.4,3.2,8]],
        [[16.4,-7,13],[10.4,3.2,8],[8,5.4,14.6]],
        [[19,-7,7],[17.6,-7,1],[10.4,3.2,8]],
        [[17.6,-7,1],[9.8,0.6,2.4],[10.4,3.2,8]],
        [[17.6,-7,1],[19,-7,-6],[11,1.8,-4.8]],
        [[17.6,-7,1],[11,1.8,-4.8],[9.8,0.6,2.4]],
        [[19,-7,-6],[16.4,-7,-13],[11,1.8,-4.8]],
        [[16.4,-7,-13],[9.4,2.6,-11.6],[11,1.8,-4.8]],
        [[16.4,-7,-13],[16.6,-7,-19],[8.6,3.4,-18.4]],
        [[16.4,-7,-13],[8.6,3.4,-18.4],[9.4,2.6,-11.6]],
        [[16.6,-7,-19],[14.6,-7,-28],[8.6,3.4,-18.4]],
        [[14.6,-7,-28],[8.4,0.6,-26.6],[8.6,3.4,-18.4]],
        [[14.6,-7,-28],[12.4,-7,-36],[7,0.8,-34]],
        [[14.6,-7,-28],[7,0.8,-34],[8.4,0.6,-26.6]],
        [[12.4,-7,-36],[9.6,-7,-43],[7,0.8,-34]],
        [[9.6,-7,-43],[5,-1.6,-40.6],[7,0.8,-34]],
        [[9.6,-7,-43],[5,-7,-48],[1.6,-3.6,-45.4]],
        [[9.6,-7,-43],[1.6,-3.6,-45.4],[5,-1.6,-40.6]]
      ]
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

// Huayan Temple (Datong): Huayan Temple in Datong, a temple of the Liao and Jin dynasties that looks to the east. On the axis stand the Puguangming hall with double eaves and a gabled porch and, on a high terrace behind it, the great Daxiongbao hall under one huge hipped roof; galleries close both sides, and the lower temple beside them has the old library hall and a square wooden pagoda.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'huayan_temple_datong',
  title: 'Huayan Temple (Datong)',
  anchor: [113.28799965,40.09150109],
  heading: 2.48955292,
  description: 'Huayan Temple in Datong, a temple of the Liao and Jin dynasties that looks to the east. On the axis stand the Puguangming hall with double eaves and a gabled porch and, on a high terrace behind it, the great Daxiongbao hall under one huge hipped roof; galleries close both sides, and the lower temple beside them has the old library hall and a square wooden pagoda.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '9a5344', trim: 'b7ab96', roof: '8b877b', base: 'aaa497', glass: '4f3027', door: '5b2f26' },
  mat: { wall: 'plaster_lime', trim: 'wood_plain', roof: 'tile_ceramic', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [-63,1,35,61,0] },
      y: 0.02,
      h: 4,
      floors: 1,
      slot: 'base',
      color: 'aaa497',
      face: 'blank',
      cornice: 'eaves',
      corniceColor: 'c1bbad',
      roof: { type: 'flat', color: 'b5afa1', slot: 'base' }
    },
    {
      of: { rect: [-65.4,1,28.6,53.6,0] },
      y: 4,
      h: 8.2,
      floors: 1,
      color: '9a5344',
      face: 'blank',
      faces: {
        "1": {
          bay: 6,
          w: 4.800000000000001,
          h: 0.72,
          sillAt: 0.06,
          lights: [4,3],
          surround: 'none',
          sill: false,
          glass: '4f3027',
          frame: '8a5546',
          head: 'flat'
        }
      },
      pilasters: { bay: 6, w: 0.55, d: 0.3, color: '7a4436', caps: false, under: 0, edges: [1] },
      roof: { type: 'flared', rise: 11.4, over: 3.4, lift: 1.1, trim: '5d3a2f', color: '8b877b' }
    },
    {
      of: { rect: [56,-1.1,48,45,0] },
      y: 0.02,
      h: 1.8,
      floors: 1,
      slot: 'base',
      color: 'aaa497',
      face: 'blank',
      cornice: 'eaves',
      corniceColor: 'c1bbad',
      roof: { type: 'flat', color: 'b5afa1', slot: 'base' }
    },
    {
      of: { rect: [52,-1.1,33,40,0] },
      y: 1.8,
      h: 7.8,
      floors: 1,
      color: '9a5344',
      face: {
        bay: 5.2,
        w: 4.16,
        h: 0.72,
        sillAt: 0.06,
        lights: [4,3],
        surround: 'none',
        sill: false,
        glass: '4f3027',
        frame: '8a5546',
        head: 'flat'
      },
      pilasters: { bay: 5.2, w: 0.55, d: 0.3, color: '7a4436', caps: false, under: 0 },
      roof: { type: 'flared', rise: 9.6, over: 3.2, lift: 1.34, trim: '5d3a2f', color: '8b877b', top: 3.4 }
    },
    {
      of: { rect: [52,-1.1,23.6,30.4,0] },
      y: 12.6,
      h: 3.6,
      floors: 1,
      color: '9a5344',
      face: {
        bay: 4.2,
        w: 3.3600000000000003,
        h: 0.72,
        sillAt: 0.06,
        lights: [4,3],
        surround: 'none',
        sill: false,
        glass: '4f3027',
        frame: '8a5546',
        head: 'flat'
      },
      pilasters: { bay: 4.2, w: 0.55, d: 0.3, color: '7a4436', caps: false, under: 0 },
      roof: {
        type: 'irimoya',
        rise: 8.8,
        over: 3.4,
        lift: 1.43,
        trim: '5d3a2f',
        color: '8b877b',
        gablet: 0.34,
        gableColor: '8a4a3b'
      }
    },
    {
      of: { rect: [74.6,-1.1,13,15.6,0] },
      y: 1.8,
      h: 7,
      floors: 1,
      color: '9a5344',
      face: {
        bay: 5,
        w: 4,
        h: 0.72,
        sillAt: 0.06,
        lights: [4,3],
        surround: 'none',
        sill: false,
        glass: '4f3027',
        frame: '8a5546',
        head: 'flat'
      },
      pilasters: { bay: 5, w: 0.55, d: 0.3, color: '7a4436', caps: false, under: 0 },
      roof: {
        type: 'irimoya',
        rise: 5.6,
        over: 2.2,
        lift: 0.92,
        trim: '5d3a2f',
        color: '8b877b',
        gablet: 0.6,
        gableColor: '8a4a3b',
        dir: 0
      }
    },
    {
      of: { rect: [-1.1,-1.2,21,16,0] },
      y: 0.02,
      h: 0.9,
      floors: 1,
      slot: 'base',
      color: 'aaa497',
      face: 'blank',
      cornice: 'eaves',
      corniceColor: 'c1bbad',
      roof: { type: 'flat', color: 'b5afa1', slot: 'base' },
      near: 1
    },
    {
      of: { rect: [-1.1,-1.2,14,9.6,0] },
      y: 0.9,
      h: 4.2,
      floors: 1,
      color: '9a5344',
      face: 'blank',
      faces: {
        "1": {
          bay: 3.4,
          w: 2.72,
          h: 0.72,
          sillAt: 0.06,
          lights: [4,3],
          surround: 'none',
          sill: false,
          glass: '4f3027',
          frame: '8a5546',
          head: 'flat'
        }
      },
      pilasters: { bay: 3.4, w: 0.55, d: 0.3, color: '7a4436', caps: false, under: 0, edges: [1] },
      roof: {
        type: 'irimoya',
        rise: 4.4,
        over: 1.8,
        lift: 0.76,
        trim: '5d3a2f',
        color: '8b877b',
        gablet: 0.38,
        gableColor: '8a4a3b'
      },
      near: 1
    },
    {
      of: { ring: [[-22.1,9.2],[15.1,9],[15.1,-11.6],[-22.8,-11.3],[-22.9,-17.7],[22.6,-17.9],[22.8,17.8],[-22,17.9]] },
      y: 0.02,
      h: 4,
      floors: 1,
      color: '9a5344',
      face: {
        bay: 4,
        w: 3.1,
        h: 0.62,
        sillAt: 0.14,
        lights: [3,2],
        surround: 'none',
        sill: false,
        glass: '4f3027',
        frame: '8a5546'
      },
      roof: { type: 'gable', pitch: 27, over: 0.9, trim: '5d3a2f', color: '8b877b', maxGable: 30 }
    },
    {
      of: { rect: [-1.6,51.9,22.4,16.6,0] },
      y: 0.02,
      h: 5.6,
      floors: 1,
      color: '9a5344',
      face: {
        bay: 4,
        w: 3.2,
        h: 0.72,
        sillAt: 0.06,
        lights: [4,3],
        surround: 'none',
        sill: false,
        glass: '4f3027',
        frame: '8a5546',
        head: 'flat'
      },
      pilasters: { bay: 4, w: 0.55, d: 0.3, color: '7a4436', caps: false, under: 0 },
      roof: {
        type: 'irimoya',
        rise: 5.4,
        over: 2,
        lift: 0.84,
        trim: '5d3a2f',
        color: '8b877b',
        gablet: 0.38,
        gableColor: '8a4a3b'
      }
    },
    {
      of: { rect: [1.6,-54.9,24,14.4,0] },
      y: 0.02,
      h: 5.6,
      floors: 1,
      color: '9a5344',
      face: {
        bay: 4,
        w: 3.2,
        h: 0.72,
        sillAt: 0.06,
        lights: [4,3],
        surround: 'none',
        sill: false,
        glass: '4f3027',
        frame: '8a5546',
        head: 'flat'
      },
      pilasters: { bay: 4, w: 0.55, d: 0.3, color: '7a4436', caps: false, under: 0 },
      roof: {
        type: 'irimoya',
        rise: 5.2,
        over: 2,
        lift: 0.84,
        trim: '5d3a2f',
        color: '8b877b',
        gablet: 0.38,
        gableColor: '8a4a3b'
      }
    },
    {
      of: { ring: [[33.6,21.7],[44.2,21.6],[44.6,53.4],[82,53.2],[82,60.6],[10,61],[10,52.6],[33.8,52.4]] },
      y: 0.02,
      h: 4,
      floors: 1,
      color: '9a5344',
      face: {
        bay: 4,
        w: 3.1,
        h: 0.62,
        sillAt: 0.14,
        lights: [3,2],
        surround: 'none',
        sill: false,
        glass: '4f3027',
        frame: '8a5546'
      },
      roof: { type: 'gable', pitch: 27, over: 0.9, trim: '5d3a2f', color: '8b877b', maxGable: 30 }
    },
    {
      of: { ring: [[82,-64.4],[82,-56.4],[44.1,-55.8],[44.4,-23.6],[33.2,-23.5],[32.6,-55.4],[14.4,-55.2],[14.2,-62.9]] },
      y: 0.02,
      h: 4,
      floors: 1,
      color: '9a5344',
      face: {
        bay: 4,
        w: 3.1,
        h: 0.62,
        sillAt: 0.14,
        lights: [3,2],
        surround: 'none',
        sill: false,
        glass: '4f3027',
        frame: '8a5546'
      },
      roof: { type: 'gable', pitch: 27, over: 0.9, trim: '5d3a2f', color: '8b877b', maxGable: 30 }
    },
    {
      of: { ring: [[-127,54.2],[-13,54.6],[-13,60.8],[-127,60.8]] },
      y: 0.02,
      h: 4,
      floors: 1,
      color: '9a5344',
      face: {
        bay: 4,
        w: 3.1,
        h: 0.62,
        sillAt: 0.14,
        lights: [3,2],
        surround: 'none',
        sill: false,
        glass: '4f3027',
        frame: '8a5546'
      },
      roof: { type: 'gable', pitch: 27, over: 0.9, trim: '5d3a2f', color: '8b877b', maxGable: 30 }
    },
    {
      of: { ring: [[-127,-62],[-11,-62.6],[-11,-55.4],[-127,-54.4]] },
      y: 0.02,
      h: 4,
      floors: 1,
      color: '9a5344',
      face: {
        bay: 4,
        w: 3.1,
        h: 0.62,
        sillAt: 0.14,
        lights: [3,2],
        surround: 'none',
        sill: false,
        glass: '4f3027',
        frame: '8a5546'
      },
      roof: { type: 'gable', pitch: 27, over: 0.9, trim: '5d3a2f', color: '8b877b', maxGable: 30 }
    },
    {
      of: { rect: [-65.6,55.5,24,9.4,0] },
      y: 0.02,
      h: 5,
      floors: 1,
      color: '9a5344',
      face: {
        bay: 4,
        w: 3.2,
        h: 0.72,
        sillAt: 0.06,
        lights: [4,3],
        surround: 'none',
        sill: false,
        glass: '4f3027',
        frame: '8a5546',
        head: 'flat'
      },
      pilasters: { bay: 4, w: 0.55, d: 0.3, color: '7a4436', caps: false, under: 0 },
      roof: {
        type: 'irimoya',
        rise: 4.2,
        over: 1.6,
        lift: 0.67,
        trim: '5d3a2f',
        color: '8b877b',
        gablet: 0.38,
        gableColor: '8a4a3b'
      },
      near: 1
    },
    {
      of: { rect: [-67.2,-56.3,24,10.4,0] },
      y: 0.02,
      h: 5,
      floors: 1,
      color: '9a5344',
      face: {
        bay: 4,
        w: 3.2,
        h: 0.72,
        sillAt: 0.06,
        lights: [4,3],
        surround: 'none',
        sill: false,
        glass: '4f3027',
        frame: '8a5546',
        head: 'flat'
      },
      pilasters: { bay: 4, w: 0.55, d: 0.3, color: '7a4436', caps: false, under: 0 },
      roof: {
        type: 'irimoya',
        rise: 4.4,
        over: 1.6,
        lift: 0.67,
        trim: '5d3a2f',
        color: '8b877b',
        gablet: 0.38,
        gableColor: '8a4a3b'
      },
      near: 1
    },
    {
      of: { rect: [96.3,49.8,27,22.6,0] },
      y: 0.02,
      h: 1.6,
      floors: 1,
      slot: 'base',
      color: 'aaa497',
      face: 'blank',
      cornice: 'eaves',
      corniceColor: 'c1bbad',
      roof: { type: 'flat', color: 'b5afa1', slot: 'base' },
      near: 1
    },
    {
      of: { rect: [96.3,49.8,18.6,15.6,0] },
      y: 1.6,
      h: 6.2,
      floors: 1,
      color: '9a5344',
      face: {
        bay: 4.6,
        w: 3.7,
        h: 0.72,
        sillAt: 0.06,
        lights: [4,3],
        surround: 'none',
        sill: false,
        glass: '4f3027',
        frame: '8a5546',
        head: 'flat'
      },
      pilasters: { bay: 4.6, w: 0.55, d: 0.3, color: '7a4436', caps: false, under: 0 },
      roof: { type: 'flared', rise: 2.7, over: 2.3, lift: 0.97, trim: '5d3a2f', color: '8b877b', top: 1.7 }
    },
    {
      of: { rect: [96.3,49.8,14.6,11.6,0] },
      y: 9.2,
      h: 4.6,
      floors: 1,
      color: '9a5344',
      face: {
        bay: 3.6,
        w: 2.8800000000000003,
        h: 0.72,
        sillAt: 0.06,
        lights: [4,3],
        surround: 'none',
        sill: false,
        glass: '4f3027',
        frame: '8a5546',
        head: 'flat'
      },
      pilasters: { bay: 3.6, w: 0.55, d: 0.3, color: '7a4436', caps: false, under: 0 },
      roof: {
        type: 'irimoya',
        rise: 5.2,
        over: 2.5,
        lift: 1.05,
        trim: '5d3a2f',
        color: '8b877b',
        gablet: 0.38,
        gableColor: '8a4a3b'
      }
    },
    {
      of: { rect: [94.3,-53.3,27,22.6,0] },
      y: 0.02,
      h: 1.6,
      floors: 1,
      slot: 'base',
      color: 'aaa497',
      face: 'blank',
      cornice: 'eaves',
      corniceColor: 'c1bbad',
      roof: { type: 'flat', color: 'b5afa1', slot: 'base' },
      near: 1
    },
    {
      of: { rect: [94.3,-53.3,18.6,15.6,0] },
      y: 1.6,
      h: 6.2,
      floors: 1,
      color: '9a5344',
      face: {
        bay: 4.6,
        w: 3.7,
        h: 0.72,
        sillAt: 0.06,
        lights: [4,3],
        surround: 'none',
        sill: false,
        glass: '4f3027',
        frame: '8a5546',
        head: 'flat'
      },
      pilasters: { bay: 4.6, w: 0.55, d: 0.3, color: '7a4436', caps: false, under: 0 },
      roof: { type: 'flared', rise: 2.7, over: 2.3, lift: 0.97, trim: '5d3a2f', color: '8b877b', top: 1.7 }
    },
    {
      of: { rect: [94.3,-53.3,14.6,11.6,0] },
      y: 9.2,
      h: 4.6,
      floors: 1,
      color: '9a5344',
      face: {
        bay: 3.6,
        w: 2.8800000000000003,
        h: 0.72,
        sillAt: 0.06,
        lights: [4,3],
        surround: 'none',
        sill: false,
        glass: '4f3027',
        frame: '8a5546',
        head: 'flat'
      },
      pilasters: { bay: 3.6, w: 0.55, d: 0.3, color: '7a4436', caps: false, under: 0 },
      roof: {
        type: 'irimoya',
        rise: 5.2,
        over: 2.5,
        lift: 1.05,
        trim: '5d3a2f',
        color: '8b877b',
        gablet: 0.38,
        gableColor: '8a4a3b'
      }
    },
    {
      of: { rect: [41,95.6,24.3,30.5,0] },
      y: 0.02,
      h: 3.2,
      floors: 1,
      slot: 'base',
      color: 'aaa497',
      face: 'blank',
      cornice: 'eaves',
      corniceColor: 'c1bbad',
      roof: { type: 'flat', color: 'b5afa1', slot: 'base' }
    },
    {
      of: { rect: [38.6,95.6,16.6,24.8,0] },
      y: 3.2,
      h: 5.4,
      floors: 1,
      color: '9a5344',
      face: 'blank',
      faces: {
        "1": {
          bay: 4.8,
          w: 3.84,
          h: 0.72,
          sillAt: 0.06,
          lights: [4,3],
          surround: 'none',
          sill: false,
          glass: '4f3027',
          frame: '8a5546',
          head: 'flat'
        }
      },
      pilasters: { bay: 4.8, w: 0.55, d: 0.3, color: '7a4436', caps: false, under: 0, edges: [1] },
      roof: {
        type: 'irimoya',
        rise: 8,
        over: 2.8,
        lift: 1.18,
        trim: '5d3a2f',
        color: '8b877b',
        gablet: 0.38,
        gableColor: '8a4a3b'
      }
    },
    {
      of: { rect: [-34,96.5,24.6,24.6,0] },
      y: 0.02,
      h: 3,
      floors: 1,
      slot: 'base',
      color: 'aaa497',
      face: 'blank',
      cornice: 'eaves',
      corniceColor: 'c1bbad',
      roof: { type: 'flat', color: 'b5afa1', slot: 'base' }
    },
    {
      of: { rect: [-34,96.5,17.4,17.4,0] },
      y: 3,
      h: 6.2,
      floors: 1,
      color: '9a5344',
      face: {
        bay: 3.4,
        w: 2.72,
        h: 0.72,
        sillAt: 0.06,
        lights: [4,3],
        surround: 'none',
        sill: false,
        glass: '4f3027',
        frame: '8a5546',
        head: 'flat'
      },
      pilasters: { bay: 3.4, w: 0.55, d: 0.3, color: '7a4436', caps: false, under: 0 },
      roof: { type: 'flared', rise: 5.568, over: 2.4, lift: 1.01, trim: '5d3a2f', color: '8b877b', top: 1.75 }
    },
    {
      of: { rect: [-34,96.5,14.6,14.6,0] },
      y: 12.2,
      h: 5,
      floors: 1,
      color: '9a5344',
      face: {
        bay: 3.4,
        w: 2.72,
        h: 0.72,
        sillAt: 0.06,
        lights: [4,3],
        surround: 'none',
        sill: false,
        glass: '4f3027',
        frame: '8a5546',
        head: 'flat'
      },
      pilasters: { bay: 3.4, w: 0.55, d: 0.3, color: '7a4436', caps: false, under: 0 },
      roof: { type: 'flared', rise: 4.672, over: 2.4, lift: 1.01, trim: '5d3a2f', color: '8b877b', top: 1.75 }
    },
    {
      of: { rect: [-34,96.5,12,12,0] },
      y: 20.2,
      h: 4.6,
      floors: 1,
      color: '9a5344',
      face: {
        bay: 3.4,
        w: 2.72,
        h: 0.72,
        sillAt: 0.06,
        lights: [4,3],
        surround: 'none',
        sill: false,
        glass: '4f3027',
        frame: '8a5546',
        head: 'flat'
      },
      pilasters: { bay: 3.4, w: 0.55, d: 0.3, color: '7a4436', caps: false, under: 0 },
      roof: { type: 'flared', rise: 3.84, over: 2.4, lift: 1.01, trim: '5d3a2f', color: '8b877b', top: 1.75 }
    },
    {
      of: { rect: [-34,96.5,9.6,9.6,0] },
      y: 27.6,
      h: 4.2,
      floors: 1,
      color: '9a5344',
      face: {
        bay: 3.4,
        w: 2.72,
        h: 0.72,
        sillAt: 0.06,
        lights: [4,3],
        surround: 'none',
        sill: false,
        glass: '4f3027',
        frame: '8a5546',
        head: 'flat'
      },
      pilasters: { bay: 3.4, w: 0.55, d: 0.3, color: '7a4436', caps: false, under: 0 },
      roof: { type: 'flared', rise: 6.4, over: 2.7, lift: 1.13, trim: '5d3a2f', color: '8b877b' }
    }
  ],
  parts: [
    {
      near: 1,
      t: 'boxes',
      slot: 'roof',
      color: '6f6c62',
      at: [[-65.4,23,-11.6,0.8999999999999999,2.8499999999999996,2.0999999999999996],[-65.4,25.049999999999997,-12.28,0.75,1.9500000000000002,1.0499999999999998],[-65.4,23,13.6,0.8999999999999999,2.8499999999999996,2.0999999999999996],[-65.4,25.049999999999997,14.28,0.75,1.9500000000000002,1.0499999999999998],[-65.4,23,1,0.75,1.275,25.2]]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'roof',
      color: '6f6c62',
      at: [[52,24.400000000000002,-9.3,0.81,2.565,1.89],[52,26.285,-9.91,0.675,1.7550000000000001,0.945],[52,24.400000000000002,7.1,0.81,2.565,1.89],[52,26.285,7.71,0.675,1.7550000000000001,0.945],[52,24.400000000000002,-1.1,0.675,1.1475,16.4]]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'roof',
      color: '6f6c62',
      at: [[71.2,13.799999999999999,-1.1,0.9799999999999999,1.3299999999999998,0.42],[70.88,14.969999999999999,-1.1,0.48999999999999994,0.9099999999999999,0.35],[78,13.799999999999999,-1.1,0.9799999999999999,1.3299999999999998,0.42],[78.31,14.969999999999999,-1.1,0.48999999999999994,0.9099999999999999,0.35],[74.6,13.799999999999999,-1.1,6.8,0.595,0.35]]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'roof',
      color: '6f6c62',
      at: [[38.6,15.999999999999998,89,0.6,1.9,1.4],[38.6,17.5,88.55,0.5,1.3,0.7],[38.6,15.999999999999998,102.2,0.6,1.9,1.4],[38.6,17.5,102.65,0.5,1.3,0.7],[38.6,15.999999999999998,95.6,0.5,0.85,13.2]]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'roof',
      color: '6f6c62',
      at: [[-4.9,8.9,-1.2,0.84,1.14,0.36],[-5.17,9.96,-1.2,0.42,0.78,0.3],[2.7,8.9,-1.2,0.84,1.14,0.36],[2.97,9.96,-1.2,0.42,0.78,0.3],[-1.1,8.9,-1.2,7.6,0.51,0.3]]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'roof',
      color: '6f6c62',
      at: [[-6.2,10.4,51.9,0.9799999999999999,1.3299999999999998,0.42],[-6.52,11.57,51.9,0.48999999999999994,0.9099999999999999,0.35],[3,10.4,51.9,0.9799999999999999,1.3299999999999998,0.42],[3.31,11.57,51.9,0.48999999999999994,0.9099999999999999,0.35],[-1.6,10.4,51.9,9.2,0.595,0.35]]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'roof',
      color: '6f6c62',
      at: [[-4.4,10.2,-54.9,0.9799999999999999,1.3299999999999998,0.42],[-4.71,11.37,-54.9,0.48999999999999994,0.9099999999999999,0.35],[7.6,10.2,-54.9,0.9799999999999999,1.3299999999999998,0.42],[7.92,11.37,-54.9,0.48999999999999994,0.9099999999999999,0.35],[1.6,10.2,-54.9,12,0.595,0.35]]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'roof',
      color: '6f6c62',
      at: [[92.9,18.400000000000002,49.8,0.9799999999999999,1.3299999999999998,0.42],[92.58,19.57,49.8,0.48999999999999994,0.9099999999999999,0.35],[99.7,18.400000000000002,49.8,0.9799999999999999,1.3299999999999998,0.42],[100.02,19.57,49.8,0.48999999999999994,0.9099999999999999,0.35],[96.3,18.400000000000002,49.8,6.8,0.595,0.35]]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'roof',
      color: '6f6c62',
      at: [[90.9,18.400000000000002,-53.3,0.9799999999999999,1.3299999999999998,0.42],[90.58,19.57,-53.3,0.48999999999999994,0.9099999999999999,0.35],[97.7,18.400000000000002,-53.3,0.9799999999999999,1.3299999999999998,0.42],[98.02,19.57,-53.3,0.48999999999999994,0.9099999999999999,0.35],[94.3,18.400000000000002,-53.3,6.8,0.595,0.35]]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: '6a3a2e',
      at: [[-34,11.65,96.5,17,0.55,17],[-34,19.65,96.5,14.4,0.55,14.4],[-34,27.05,96.5,12,0.55,12]]
    },
    { near: 2, t: 'balustrade', mass: 27, edges: 'all', y: 0, d: 1.05, kind: 'wood', color: '7a4436' },
    { near: 2, t: 'balustrade', mass: 28, edges: 'all', y: 0, d: 1.05, kind: 'wood', color: '7a4436' },
    { near: 2, t: 'balustrade', mass: 29, edges: 'all', y: 0, d: 1.05, kind: 'wood', color: '7a4436' },
    {
      t: 'turned',
      at: [-34,96.5],
      slot: 'trim',
      color: 'a58a4c',
      n: 8,
      layers: [[37.2,1.1],[38.6,1.1],[39,0.5],[39.8,0.95],[40.6,0.4],[41.4,0.7],[42.2,0.3],[44.4,0.06]]
    },
    { t: 'steps', mass: 0, edge: 1, n: 12, w: 9, h: 4, out: 0.2 },
    { t: 'steps', mass: 2, edge: 1, n: 7, w: 9, h: 1.8, out: 0.2 },
    { t: 'steps', mass: 23, edge: 1, n: 10, w: 6, h: 3.2, out: 0.2 },
    { near: 1, t: 'boxes', slot: 'trim', color: '3b2a24', at: [[82.4,7.2,-1.1,0.35,1.5,3.6]] },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: '7a4436',
      at: [[82.8,1.8,-9.56,0.6,6.4,0.6],[82.8,1.8,-6.07,0.6,6.4,0.6],[82.8,1.8,-2.76,0.6,6.4,0.6],[82.8,1.8,0.56,0.6,6.4,0.6],[82.8,1.8,3.87,0.6,6.4,0.6],[82.8,1.8,7.36,0.6,6.4,0.6]]
    },
    {
      near: 2,
      t: 'turned',
      at: [92,-1.1],
      slot: 'trim',
      color: '5b564c',
      n: 12,
      layers: [[0,0.7],[0.6,0.5],[0.8,1.5],[1.5,1.7],[1.6,1.8]]
    },
    {
      near: 2,
      t: 'turned',
      at: [90,-9.1],
      slot: 'base',
      color: 'cfcabd',
      n: 6,
      layers: [[0,0.6],[0.4,0.3],[1.4,0.3],[1.5,0.6],[2.3,0.6],[2.4,0.9],[3,0.1]]
    },
    {
      near: 2,
      t: 'turned',
      at: [90,6.9],
      slot: 'base',
      color: 'cfcabd',
      n: 6,
      layers: [[0,0.6],[0.4,0.3],[1.4,0.3],[1.5,0.6],[2.3,0.6],[2.4,0.9],[3,0.1]]
    },
    { near: 2, t: 'bands', mass: 1, ys: [6.9], h: 1, out: 0.7, color: '6f4a3c' },
    { near: 2, t: 'bands', mass: 3, ys: [6.6], h: 0.9, out: 0.7, color: '6f4a3c' },
    { near: 2, t: 'bands', mass: 4, ys: [2.4], h: 0.8, out: 0.7, color: '6f4a3c' }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

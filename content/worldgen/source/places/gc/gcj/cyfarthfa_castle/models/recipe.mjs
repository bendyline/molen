// Cyfarthfa Castle: Cyfarthfa Castle: an ironmaster’s castellated mansion of dark grey-brown stone in Merthyr Tydfil, three storeys of white framed windows behind battlements, with a great round tower and a tall thin turret at the south corner, a round entrance tower on the park front and lower service wings running west.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cyfarthfa_castle',
  title: 'Cyfarthfa Castle',
  anchor: [-3.39012244,51.7567356],
  heading: 34.9920202,
  description: 'Cyfarthfa Castle: an ironmaster’s castellated mansion of dark grey-brown stone in Merthyr Tydfil, three storeys of white framed windows behind battlements, with a great round tower and a tall thin turret at the south corner, a round entrance tower on the park front and lower service wings running west.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building and 20 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    {
      ring: [[23.53,24.82],[25.17,22.99],[28.66,22.81],[30.64,24.35],[30.78,25.84],[43.42,24.89],[42.25,23.22],[41.8,21.28],[42.17,19.22],[43.41,17.45],[42.05,16.81],[3.42,19.95],[3.67,22.25],[9.46,21.81],[9.95,27.34],[23.66,26.31]]
    },
    { ring: [[23.98,-13.85],[4.82,-12.85],[5.65,3.49],[24.81,2.49]] },
    {
      ring: [[24.81,2.49],[37.97,1.63],[38.66,11.97],[9.08,14.18],[9.36,19.4],[42.05,16.81],[41.47,15.65],[41.74,14.1],[42.7,13.21],[43.26,13.04],[41.28,-14.91],[23.98,-13.85]]
    },
    {
      ring: [[43.26,13.04],[44.07,12.93],[45.16,13.51],[46.01,14.73],[45.78,16.01],[47.52,15.93],[50.48,17.24],[49.55,5.92],[47.66,6.13],[47.32,2.08],[49.05,1.99],[48.3,-8.76],[45.33,-8.49],[45.02,-12.79],[41.54,-12.6]]
    },
    { ring: [[25.62,12.99],[24.81,2.49],[21.08,2.63],[21.83,13.38]] },
    {
      ring: [[4.82,-12.85],[-12.17,-12],[-12.04,-10.52],[-16.86,-10.31],[-17.05,-14.45],[-27.24,-13.86],[-26.76,-3.82],[-34.13,-3.4],[-33.86,-0.43],[-52.04,0.34],[-51.63,9.97],[-38.66,9.47],[-38.4,11.77],[-21.4,10.93],[-20.82,22.71],[-13.6,22.39],[-14.16,9.01],[-8.38,8.57],[-8.67,0.43],[5.52,-0.25]]
    },
    {
      ring: [[-36,11.66],[-38.4,11.77],[-38.66,9.47],[-51.63,9.97],[-50.68,28.72],[-47.46,28.49],[-47.26,30.38],[-35.22,29.85],[-35.42,23.45],[-28.3,22.97],[-28.66,13.75],[-36.04,14.18]]
    },
    {
      ring: [[-38.68,-0.22],[-38.69,-3.14],[-27.58,-3.7],[-27.97,-14.26],[-46.82,-13.47],[-46.37,-2.5],[-42.22,-2.71],[-42.16,-0.04]]
    },
    {
      ring: [[1.57,-32.01],[-11.03,-31.31],[-10.98,-29.31],[-19.99,-28.64],[-19.47,-19.52],[-10.77,-19.97],[-11.03,-24.54],[1.98,-25.3]]
    },
    {
      ring: [[-10.28,-12.2],[-6.95,-12.27],[-7.39,-20.31],[-2.17,-20.59],[-1.97,-18.69],[3.92,-18.98],[3.46,-25.43],[-11.03,-24.54]]
    },
    { ring: [[-28.3,22.97],[-27.96,29.27],[-15.51,28.69],[-15.69,27.46],[-13.29,27.35],[-13.6,22.39]] },
    { ring: [[-35.42,23.45],[-35.08,31.33],[-27.86,31.01],[-28.3,22.97]] },
    { ring: [[38.66,11.97],[38.4,6.74],[30.05,7.39],[30.48,12.52]] },
    {
      ring: [[0.04,24.79],[-7.89,25.38],[-7.67,28.61],[-7.38,27.74],[-6.68,26.8],[-5.56,26.46],[-4.53,26.64],[-3.6,27.33],[-3.11,28.35],[0.12,28.13]]
    },
    { ring: [[3.67,22.25],[3.9,27.74],[9.95,27.34],[9.46,21.81]] },
    { ring: [[3.04,14.57],[3.42,19.95],[9.36,19.4],[9.08,14.18]] },
    { ring: [[45.33,-8.49],[51.67,-9.1],[51.22,-15.54],[44.88,-14.94]] },
    { ring: [[-3.03,0.1],[-2.91,3.17],[2.57,2.95],[2.45,-0.13]] },
    { ring: [[-47.17,32.12],[-47.46,28.49],[-50.68,28.72],[-50.5,32.2]] },
    {
      ring: [[-6.68,26.8],[-7.38,27.74],[-7.67,28.61],[-7.55,29.43],[-6.91,30.34],[-5.57,30.97],[-4.18,30.68],[-3.34,29.64],[-3.11,28.35],[-3.6,27.33],[-4.53,26.64],[-5.56,26.46]]
    }
  ],
  ground: {
    x: -56.3,
    z: -36.5,
    step: 6,
    nx: 20,
    h: [9.6,9.4,9.2,9,8.9,8.6,8.4,8.1,8,7.9,7.7,7.6,7.5,7.4,7.4,7.4,7.6,7.8,8,8.3,8.1,8,7.8,7.6,7.4,7.2,7,6.7,6.5,6.4,6.3,6.1,6,6,6,5.9,6.2,6.4,6.6,6.9,6.7,6.6,6.5,6.3,6,5.8,5.5,5.3,5.2,5,4.8,4.7,4.7,4.6,4.6,4.7,4.8,5,5.3,5.6,5.3,5.2,5.1,4.9,4.6,4.3,4.2,4,3.9,3.7,3.6,3.5,3.4,3.4,3.4,3.4,3.5,3.7,4,4.3,4,3.9,3.7,3.5,3.3,3,2.9,2.7,2.6,2.5,2.4,2.3,2.3,2.2,2.2,2.3,2.4,2.5,2.8,3.2,2.8,2.6,2.4,2.2,2,1.8,1.6,1.5,1.3,1.2,1.2,1.2,1.1,1.1,1.2,1.3,1.4,1.5,1.7,2.1,1.7,1.5,1.2,1,0.8,0.5,0.4,0.2,0.1,0.1,0.1,0,0.1,0.2,0.2,0.3,0.4,0.6,0.7,1,0.6,0.4,0.1,-0.2,-0.4,-0.7,-0.8,-0.9,-1,-1,-1,-1,-0.9,-0.8,-0.7,-0.6,-0.5,-0.4,-0.1,0.1,-0.3,-0.6,-0.9,-1.2,-1.5,-1.8,-1.9,-2,-2.1,-2.1,-2,-1.9,-1.8,-1.7,-1.5,-1.4,-1.2,-1.1,-1,-0.7,-1.3,-1.5,-1.8,-2.2,-2.5,-2.7,-2.9,-3.1,-3,-3,-2.9,-2.8,-2.6,-2.4,-2.3,-2.1,-1.9,-1.8,-1.7,-1.5,-2.2,-2.5,-2.8,-3.1,-3.4,-3.6,-3.8,-3.9,-3.9,-3.9,-3.7,-3.5,-3.3,-3.1,-3,-2.8,-2.6,-2.4,-2.3,-2.2,-3.2,-3.4,-3.7,-4,-4.2,-4.4,-4.6,-4.7,-4.7,-4.6,-4.5,-4.3,-4,-3.8,-3.7,-3.4,-3.3,-3.1,-3,-2.8,-4.2,-4.4,-4.6,-4.9,-5.1,-5.3,-5.4,-5.5,-5.5,-5.4,-5.2,-5,-4.8,-4.5,-4.3,-4.1,-3.9,-3.7,-3.6,-3.5,-5.2,-5.4,-5.5,-5.7,-5.9,-6,-6.1,-6.2,-6.2,-6.1,-5.9,-5.7,-5.5,-5.2,-4.9,-4.7,-4.5,-4.4,-4.3,-4.1]
  }
};

const design = {
  front: 0,
  tone: { wall: '8d8070', base: '7e7365', trim: 'b0a592', roof: '5f5e5b', glass: '2a3236', door: '3a2f26' },
  mat: { wall: 'stone_drywall' },
  masses: [
    {
      of: 'part:0',
      h: 10.6,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.15,
        h: 0.55,
        head: 'flat',
        surround: 'lintel',
        trim: 'b0a592',
        frame: 'e6e3da',
        edge: 0.6
      },
      base: false,
      cornice: 'band',
      corniceColor: 'b0a592',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 1, gap: 0.8, h: 0.8 }, color: '5f5e5b' }
    },
    {
      of: 'part:1',
      h: 10,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.15,
        h: 0.55,
        head: 'flat',
        surround: 'lintel',
        trim: 'b0a592',
        frame: 'e6e3da',
        edge: 0.6
      },
      base: false,
      cornice: 'band',
      corniceColor: 'b0a592',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 1, gap: 0.8, h: 0.8 }, color: '5f5e5b' }
    },
    {
      of: 'part:2',
      h: 9.6,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.15,
        h: 0.55,
        head: 'flat',
        surround: 'lintel',
        trim: 'b0a592',
        frame: 'e6e3da',
        edge: 0.6
      },
      base: false,
      cornice: 'band',
      corniceColor: 'b0a592',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 1, gap: 0.8, h: 0.8 }, color: '5f5e5b' }
    },
    {
      of: 'part:3',
      h: 10.2,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.15,
        h: 0.55,
        head: 'flat',
        surround: 'lintel',
        trim: 'b0a592',
        frame: 'e6e3da',
        edge: 0.6
      },
      base: false,
      cornice: 'band',
      corniceColor: 'b0a592',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 1, gap: 0.8, h: 0.8 }, color: '5f5e5b' }
    },
    {
      of: 'part:4',
      h: 9,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.15,
        h: 0.55,
        head: 'flat',
        surround: 'lintel',
        trim: 'b0a592',
        frame: 'e6e3da',
        edge: 0.6
      },
      base: false,
      cornice: 'band',
      corniceColor: 'b0a592',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 1, gap: 0.8, h: 0.8 }, color: '5f5e5b' }
    },
    {
      of: 'part:5',
      h: 6.4,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.15,
        h: 0.55,
        head: 'flat',
        surround: 'lintel',
        trim: 'b0a592',
        frame: 'e6e3da',
        edge: 0.6
      },
      base: false,
      cornice: 'band',
      corniceColor: 'b0a592',
      roof: { type: 'flat' }
    },
    {
      of: 'part:6',
      h: 5.4,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.15,
        h: 0.55,
        head: 'flat',
        surround: 'lintel',
        trim: 'b0a592',
        frame: 'e6e3da',
        edge: 0.6
      },
      base: false,
      cornice: 'band',
      corniceColor: 'b0a592',
      roof: { type: 'flat' }
    },
    {
      of: 'part:7',
      h: 4.4,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.15,
        h: 0.55,
        head: 'flat',
        surround: 'lintel',
        trim: 'b0a592',
        frame: 'e6e3da',
        edge: 0.6
      },
      base: false,
      cornice: 'band',
      corniceColor: 'b0a592',
      roof: { type: 'flat' }
    },
    {
      of: 'part:8',
      h: 4.4,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.15,
        h: 0.55,
        head: 'flat',
        surround: 'lintel',
        trim: 'b0a592',
        frame: 'e6e3da',
        edge: 0.6
      },
      base: false,
      cornice: 'band',
      corniceColor: 'b0a592',
      roof: { type: 'flat' }
    },
    {
      of: 'part:9',
      h: 5.6,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.15,
        h: 0.55,
        head: 'flat',
        surround: 'lintel',
        trim: 'b0a592',
        frame: 'e6e3da',
        edge: 0.6
      },
      base: false,
      cornice: 'band',
      corniceColor: 'b0a592',
      roof: { type: 'flat' }
    },
    {
      of: 'part:10',
      h: 6,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.15,
        h: 0.55,
        head: 'flat',
        surround: 'lintel',
        trim: 'b0a592',
        frame: 'e6e3da',
        edge: 0.6
      },
      base: false,
      cornice: 'band',
      corniceColor: 'b0a592',
      roof: { type: 'flat' }
    },
    {
      of: 'part:11',
      h: 7.6,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.15,
        h: 0.55,
        head: 'flat',
        surround: 'lintel',
        trim: 'b0a592',
        frame: 'e6e3da',
        edge: 0.6
      },
      base: false,
      cornice: 'band',
      corniceColor: 'b0a592',
      roof: { type: 'flat' }
    },
    {
      of: 'part:12',
      h: 4.6,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.15,
        h: 0.55,
        head: 'flat',
        surround: 'lintel',
        trim: 'b0a592',
        frame: 'e6e3da',
        edge: 0.6
      },
      base: false,
      cornice: 'band',
      corniceColor: 'b0a592',
      roof: { type: 'flat' }
    },
    {
      of: 'part:13',
      h: 4.5,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.15,
        h: 0.55,
        head: 'flat',
        surround: 'lintel',
        trim: 'b0a592',
        frame: 'e6e3da',
        edge: 0.6
      },
      base: false,
      cornice: 'band',
      corniceColor: 'b0a592',
      roof: { type: 'flat' }
    },
    {
      of: 'part:14',
      h: 13.4,
      floors: 4,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.15,
        h: 0.55,
        head: 'flat',
        surround: 'lintel',
        trim: 'b0a592',
        frame: 'e6e3da',
        edge: 0.6
      },
      base: false,
      cornice: 'band',
      corniceColor: 'b0a592',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 1, gap: 0.8, h: 0.8 }, color: '5f5e5b' }
    },
    {
      of: 'part:15',
      h: 12.4,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.15,
        h: 0.55,
        head: 'flat',
        surround: 'lintel',
        trim: 'b0a592',
        frame: 'e6e3da',
        edge: 0.6
      },
      base: false,
      cornice: 'band',
      corniceColor: 'b0a592',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 1, gap: 0.8, h: 0.8 }, color: '5f5e5b' }
    },
    {
      of: 'part:16',
      h: 13,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.15,
        h: 0.55,
        head: 'flat',
        surround: 'lintel',
        trim: 'b0a592',
        frame: 'e6e3da',
        edge: 0.6
      },
      base: false,
      cornice: 'band',
      corniceColor: 'b0a592',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 1, gap: 0.8, h: 0.8 }, color: '5f5e5b' }
    },
    {
      of: 'part:17',
      h: 11.4,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.15,
        h: 0.55,
        head: 'flat',
        surround: 'lintel',
        trim: 'b0a592',
        frame: 'e6e3da',
        edge: 0.6
      },
      base: false,
      cornice: 'band',
      corniceColor: 'b0a592',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 1, gap: 0.8, h: 0.8 }, color: '5f5e5b' }
    },
    {
      of: 'part:18',
      h: 8.6,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.15,
        h: 0.55,
        head: 'flat',
        surround: 'lintel',
        trim: 'b0a592',
        frame: 'e6e3da',
        edge: 0.6
      },
      base: false,
      cornice: 'band',
      corniceColor: 'b0a592',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 1, gap: 0.8, h: 0.8 }, color: '5f5e5b' }
    },
    {
      of: 'part:19',
      h: 8,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.15,
        h: 0.55,
        head: 'flat',
        surround: 'lintel',
        trim: 'b0a592',
        frame: 'e6e3da',
        edge: 0.6
      },
      base: false,
      cornice: 'band',
      corniceColor: 'b0a592',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 1, gap: 0.8, h: 0.8 }, color: '5f5e5b' }
    },
    {
      of: { circle: [47,21,5,14,12.857142857142858] },
      h: 15.6,
      floors: 4,
      face: {
        style: 'georgian',
        bay: 2.6,
        w: 0.9,
        h: 0.55,
        head: 'round',
        surround: 'hood',
        trim: 'b0a592',
        frame: 'e6e3da',
        edge: 0.2
      },
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 0.8, gap: 0.6, h: 0.8 }, color: '5f5e5b' },
      y: 0.02
    },
    {
      of: { circle: [27.1,28.3,3.6,8,22.5] },
      h: 13.4,
      floors: 4,
      face: {
        style: 'georgian',
        bay: 2.6,
        w: 0.9,
        h: 0.55,
        head: 'round',
        surround: 'hood',
        trim: 'b0a592',
        frame: 'e6e3da',
        edge: 0.2
      },
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 0.8, gap: 0.6, h: 0.8 }, color: '5f5e5b' },
      y: 0.02
    },
    {
      of: { circle: [49.3,-12.6,2.6,8,22.5] },
      h: 13,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 2.6,
        w: 0.9,
        h: 0.55,
        head: 'round',
        surround: 'hood',
        trim: 'b0a592',
        frame: 'e6e3da',
        edge: 0.2
      },
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 0.8, gap: 0.6, h: 0.8 }, color: '5f5e5b' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'portal', at: [27.1,32.1], deg: 0, w: 4, h: 4.6, d: 1.6, doorW: 2, doorH: 3, color: 'b0a592' },
    { t: 'chimneys', at: [[15,-5,13.4,2,0.9],[36,-6,13,2,0.9],[12,21,13.6,1.8,0.9],[38,21,13.6,1.8,0.9]] },
    { t: 'turned', at: [44.4,15.2], color: '8d8070', layers: [[0,2.3],[19.8,2.2],[19.9,2.6],[21,2.6]] },
    {
      t: 'boxes',
      at: [[46.57,21,15.52,0.7,0.8,0.55,-112.34],[46.07,21,16.73,0.7,0.8,0.55,-112.34],[44.93,21,17.28,0.7,0.8,0.55,-157.66],[43.73,21,17.22,0.7,0.8,0.55,157.66],[42.64,21,16.51,0.7,0.8,0.55,112.34],[42.14,21,15.3,0.7,0.8,0.55,112.34],[42.55,21,14.1,0.7,0.8,0.55,67.66],[43.44,21,13.29,0.7,0.8,0.55,22.34],[44.72,21,13.03,0.7,0.8,0.55,-22.34],[45.93,21,13.53,0.7,0.8,0.55,-22.34],[46.48,21,14.67,0.7,0.8,0.55,-67.66]],
      color: '8d8070',
      near: 1
    },
    { t: 'box', at: [44.4,13,17.45], size: [0.6,1.4,0.2], color: '2b2d2e', deg: 0, near: 1 },
    { t: 'box', at: [44.4,17,17.45], size: [0.6,1.4,0.2], color: '2b2d2e', deg: 0, near: 1 },
    { t: 'flag', at: [47,21], y: 15.6, h: 5, color: 'b23b30' }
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

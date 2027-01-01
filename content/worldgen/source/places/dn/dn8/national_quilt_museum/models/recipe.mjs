// National Quilt Museum: The National Quilt Museum in downtown Paducah, opened in 1991: a long low building of dark red brick with a shallow sloping metal roof edge, bands of wide dark windows, clipped shrubs and the museum name in large pale letters along the wall beside the angled glazed entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'national_quilt_museum',
  title: 'National Quilt Museum',
  anchor: [-88.59717202,37.08928528],
  heading: -27.759,
  description: 'The National Quilt Museum in downtown Paducah, opened in 1991: a long low building of dark red brick with a shallow sloping metal roof edge, bands of wide dark windows, clipped shrubs and the museum name in large pale letters along the wall beside the angled glazed entrance.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-36.26,0.26],[-38.06,0.11],[-38.26,9.71],[-13.38,22.26],[-11.04,17.3],[-9.08,15.1],[-6.69,13.14],[-2.93,11.61],[-3,14.81],[-1.93,14.83],[-1.85,15.68],[3.27,15.68],[3.39,14.94],[4.46,14.96],[4.43,11.45],[8.12,13.12],[8,13.86],[33.88,14.3],[34.04,6.31],[36.17,6.36],[36.19,-4.4],[37.67,-4.16],[37.95,-18],[33.49,-18.21],[33.78,-21.82],[14.61,-22.22],[14.62,-22.75],[-27.88,-22.79],[-28.23,-16.51],[-35.69,-16.13]]
    }
  ],
  parts: []
};

const design = {
  front: 16,
  ground: false,
  tone: { wall: '7e463a', trim: '8a847a', roof: '6e6a64', base: '6a4438', glass: '27323a', door: '30363a' },
  mat: { wall: 'brick', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      h: 5.6,
      floors: 1,
      face: { style: 'modern', bay: 5.2, w: 4, h: 1.5, sillAt: 0.22, lights: [3,1], frame: '3a3e42' },
      faces: { "8": 'blank', "12": 'blank', "24": 'blank', "26": 'blank', "27": 'blank' },
      base: { h: 0.4, out: 0.06 },
      cornice: 'band',
      corniceColor: '8a847a',
      corniceScale: 1.8,
      roof: { type: 'flat', parapet: 0.45, coping: true }
    }
  ],
  parts: [
    {
      t: 'sign',
      at: [20.9,14.45],
      deg: -1,
      y: 3.85,
      h: 1.1,
      text: 'THE NATIONAL QUILT MUSEUM',
      color: 'e4dcc4',
      w: 23,
      weight: 0.17
    },
    { t: 'door', edge: 10, w: 3.6, h: 3, lights: [3,1] },
    { t: 'box', at: [0.7,3.2,16.6], size: [6.4,0.3,2], color: '8a847a' },
    { t: 'turned', near: 2, at: [10,15.4], color: '3e5a34', layers: [[0,0.5],[0.8,0.55],[1.9,0.05]] },
    { t: 'turned', near: 2, at: [13.2,15.450000000000001], color: '3e5a34', layers: [[0,0.5],[0.8,0.55],[1.9,0.05]] },
    { t: 'turned', near: 2, at: [16.4,15.5], color: '3e5a34', layers: [[0,0.5],[0.8,0.55],[1.9,0.05]] },
    { t: 'turned', near: 2, at: [19.6,15.55], color: '3e5a34', layers: [[0,0.5],[0.8,0.55],[1.9,0.05]] },
    { t: 'turned', near: 2, at: [22.8,15.6], color: '3e5a34', layers: [[0,0.5],[0.8,0.55],[1.9,0.05]] },
    { t: 'turned', near: 2, at: [26,15.65], color: '3e5a34', layers: [[0,0.5],[0.8,0.55],[1.9,0.05]] },
    {
      t: 'turned',
      near: 2,
      at: [29.200000000000003,15.700000000000001],
      color: '3e5a34',
      layers: [[0,0.5],[0.8,0.55],[1.9,0.05]]
    },
    { t: 'turned', near: 2, at: [32.400000000000006,15.75], color: '3e5a34', layers: [[0,0.5],[0.8,0.55],[1.9,0.05]] },
    { t: 'flag', at: [-6,22], h: 7.5 }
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

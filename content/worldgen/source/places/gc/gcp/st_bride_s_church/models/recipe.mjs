// St Bride's Church: St Bride's Church off Fleet Street: Wren's Portland stone church with round-headed windows and a west tower carrying a spire of four diminishing open octagonal tiers, the shape said to have given the tiered wedding cake, ending in a slender obelisk.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_bride_s_church',
  title: 'St Bride\'s Church',
  anchor: [-0.1055113,51.5137731],
  heading: 87,
  description: 'St Bride\'s Church off Fleet Street: Wren\'s Portland stone church with round-headed windows and a west tower carrying a spire of four diminishing open octagonal tiers, the shape said to have given the tiered wedding cake, ending in a slender obelisk.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'bcb5a4', trim: 'cdc7b7', roof: '5a5e66', base: 'a29b8c', glass: '38404a', door: '4e3626' },
  mat: { wall: 'stone_limestone', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-0.2,-2,21.4,37,0] },
      h: 12,
      floors: 1,
      face: {
        style: 'arched',
        bay: 6.4,
        w: 2.4,
        h: 0.66,
        sillAt: 0.18,
        surround: 'arch',
        trim: 'cdc7b7',
        frame: 'd8d3c6',
        lights: [3,5]
      },
      faces: { "0": 'blank' },
      base: { h: 1, out: 0.2 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8, color: '5a5e66' }
    },
    {
      of: { rect: [-0.2,-2.6,11.6,34,0] },
      y: 12,
      h: 3.4,
      floors: 1,
      face: { style: 'classical', bay: 5.6, w: 1.6, h: 0.6, sillAt: 0.2, head: 'round' },
      base: false,
      cornice: 'simple',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.3, gableColor: 'bcb5a4' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-2.2,14.6],
      w: 9.6,
      h: 36,
      y: 0.02,
      stages: [1.7,0.7,1.2],
      belfry: { n: 1, w: 3.2, h: 5.6, head: 'round' },
      quoins: 'cdc7b7',
      top: 'flat',
      color: 'bcb5a4'
    },
    { t: 'box', at: [-2.2,14.5,14.6], size: [10.6,0.6,10.6], color: 'cdc7b7' },
    { t: 'box', at: [-2.2,23.4,14.6], size: [10.6,0.6,10.6], color: 'cdc7b7' },
    { t: 'box', at: [-2.2,35.4,14.6], size: [10.6,0.6,10.6], color: 'cdc7b7' },
    {
      t: 'turned',
      at: [-6.6000000000000005,10.2],
      layers: [[36,0.45],[37.2,0.5],[38.6,0.05]],
      color: 'cdc7b7',
      n: 8,
      near: 1
    },
    {
      t: 'turned',
      at: [-6.6000000000000005,19],
      layers: [[36,0.45],[37.2,0.5],[38.6,0.05]],
      color: 'cdc7b7',
      n: 8,
      near: 1
    },
    { t: 'turned', at: [2.2,10.2], layers: [[36,0.45],[37.2,0.5],[38.6,0.05]], color: 'cdc7b7', n: 8, near: 1 },
    { t: 'turned', at: [2.2,19], layers: [[36,0.45],[37.2,0.5],[38.6,0.05]], color: 'cdc7b7', n: 8, near: 1 },
    { t: 'turned', at: [-2.2,14.6], layers: [[36,4.25],[36.7,4.25]], color: 'cdc7b7', n: 8, near: 1 },
    { t: 'turned', at: [-2.2,14.6], layers: [[36.6,2.418],[42.6,2.418]], color: '6a655c', n: 8 },
    {
      t: 'turned',
      at: [1.1148797626504967,15.973068155325942],
      layers: [[36.65,0.663],[42.072,0.585]],
      color: 'bcb5a4',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-0.8269318446740577,17.914879762650497],
      layers: [[36.65,0.663],[42.072,0.585]],
      color: 'bcb5a4',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-3.5730681553259425,17.914879762650497],
      layers: [[36.65,0.663],[42.072,0.585]],
      color: 'bcb5a4',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.514879762650497,15.973068155325942],
      layers: [[36.65,0.663],[42.072,0.585]],
      color: 'bcb5a4',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.514879762650498,13.226931844674057],
      layers: [[36.65,0.663],[42.072,0.585]],
      color: 'bcb5a4',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-3.5730681553259442,11.285120237349503],
      layers: [[36.65,0.663],[42.072,0.585]],
      color: 'bcb5a4',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-0.8269318446740572,11.285120237349503],
      layers: [[36.65,0.663],[42.072,0.585]],
      color: 'bcb5a4',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [1.1148797626504958,13.226931844674056],
      layers: [[36.65,0.663],[42.072,0.585]],
      color: 'bcb5a4',
      n: 4,
      near: 1
    },
    { t: 'turned', at: [-2.2,14.6], layers: [[41.676,4],[42.6,4.2],[42.85,3.51]], color: 'cdc7b7', n: 8 },
    { t: 'turned', at: [-2.2,14.6], layers: [[42.85,3.45],[43.550000000000004,3.45]], color: 'cdc7b7', n: 8, near: 1 },
    { t: 'turned', at: [-2.2,14.6], layers: [[43.45,1.922],[48.15,1.922]], color: '6a655c', n: 8 },
    {
      t: 'turned',
      at: [0.43490442672219,15.691413149105236],
      layers: [[43.5,0.527],[47.726,0.46499999999999997]],
      color: 'bcb5a4',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-1.1085868508947638,17.23490442672219],
      layers: [[43.5,0.527],[47.726,0.46499999999999997]],
      color: 'bcb5a4',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-3.291413149105236,17.23490442672219],
      layers: [[43.5,0.527],[47.726,0.46499999999999997]],
      color: 'bcb5a4',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-4.83490442672219,15.691413149105236],
      layers: [[43.5,0.527],[47.726,0.46499999999999997]],
      color: 'bcb5a4',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-4.83490442672219,13.508586850894764],
      layers: [[43.5,0.527],[47.726,0.46499999999999997]],
      color: 'bcb5a4',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-3.291413149105238,11.96509557327781],
      layers: [[43.5,0.527],[47.726,0.46499999999999997]],
      color: 'bcb5a4',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-1.1085868508947634,11.96509557327781],
      layers: [[43.5,0.527],[47.726,0.46499999999999997]],
      color: 'bcb5a4',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [0.4349044267221891,13.508586850894762],
      layers: [[43.5,0.527],[47.726,0.46499999999999997]],
      color: 'bcb5a4',
      n: 4,
      near: 1
    },
    { t: 'turned', at: [-2.2,14.6], layers: [[47.408,3.2],[48.15,3.4],[48.4,2.79]], color: 'cdc7b7', n: 8 },
    { t: 'turned', at: [-2.2,14.6], layers: [[48.4,2.75],[49.1,2.75]], color: 'cdc7b7', n: 8, near: 1 },
    { t: 'turned', at: [-2.2,14.6], layers: [[49,1.488],[52.8,1.488]], color: '6a655c', n: 8 },
    {
      t: 'turned',
      at: [-0.16007399221507868,15.444965018662117],
      layers: [[49.05,0.40800000000000003],[52.448,0.36]],
      color: 'bcb5a4',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-1.355034981337882,16.639926007784922],
      layers: [[49.05,0.40800000000000003],[52.448,0.36]],
      color: 'bcb5a4',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-3.0449650186621184,16.639926007784922],
      layers: [[49.05,0.40800000000000003],[52.448,0.36]],
      color: 'bcb5a4',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-4.239926007784922,15.444965018662119],
      layers: [[49.05,0.40800000000000003],[52.448,0.36]],
      color: 'bcb5a4',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-4.239926007784922,13.755034981337882],
      layers: [[49.05,0.40800000000000003],[52.448,0.36]],
      color: 'bcb5a4',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-3.0449650186621198,12.560073992215079],
      layers: [[49.05,0.40800000000000003],[52.448,0.36]],
      color: 'bcb5a4',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-1.3550349813378815,12.560073992215079],
      layers: [[49.05,0.40800000000000003],[52.448,0.36]],
      color: 'bcb5a4',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-0.16007399221507956,13.75503498133788],
      layers: [[49.05,0.40800000000000003],[52.448,0.36]],
      color: 'bcb5a4',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-2.2,14.6],
      layers: [[52.184,2.5],[52.8,2.6999999999999997],[53.05,2.16]],
      color: 'cdc7b7',
      n: 8
    },
    { t: 'turned', at: [-2.2,14.6], layers: [[53,2.1],[53.7,2.1]], color: 'cdc7b7', n: 8, near: 1 },
    { t: 'turned', at: [-2.2,14.6], layers: [[53.6,1.085],[56.6,1.085]], color: '6a655c', n: 8 },
    {
      t: 'turned',
      at: [-0.7125539526568285,15.216120326107795],
      layers: [[53.65,0.29750000000000004],[56.312,0.2625]],
      color: 'bcb5a4',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-1.5838796738922054,16.08744604734317],
      layers: [[53.65,0.29750000000000004],[56.312,0.2625]],
      color: 'bcb5a4',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-2.8161203261077947,16.08744604734317],
      layers: [[53.65,0.29750000000000004],[56.312,0.2625]],
      color: 'bcb5a4',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-3.6874460473431716,15.216120326107795],
      layers: [[53.65,0.29750000000000004],[56.312,0.2625]],
      color: 'bcb5a4',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-3.687446047343172,13.983879673892206],
      layers: [[53.65,0.29750000000000004],[56.312,0.2625]],
      color: 'bcb5a4',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-2.8161203261077956,13.112553952656828],
      layers: [[53.65,0.29750000000000004],[56.312,0.2625]],
      color: 'bcb5a4',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-1.5838796738922052,13.112553952656828],
      layers: [[53.65,0.29750000000000004],[56.312,0.2625]],
      color: 'bcb5a4',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-0.7125539526568287,13.983879673892204],
      layers: [[53.65,0.29750000000000004],[56.312,0.2625]],
      color: 'bcb5a4',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-2.2,14.6],
      layers: [[56.096000000000004,1.85],[56.6,2.05],[56.85,1.575]],
      color: 'cdc7b7',
      n: 8
    },
    { t: 'turned', at: [-2.2,14.6], layers: [[56.8,1.3],[58,1.1],[58.4,0.95],[68,0.14]], color: 'cdc7b7', n: 8 },
    { t: 'turned', at: [-2.2,14.6], layers: [[67.8,0.12],[68.2,0.45],[68.6,0.12],[69.6,0.03]], color: 'b59a4a', n: 8 },
    { t: 'door', at: [-2.2,19.6], w: 2.4, h: 4, head: 'round', surround: 'pediment', trim: 'cdc7b7' },
    { t: 'rose', at: [-2.2,19.55], y: 11, r: 1.2, petals: 8 },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      y: 2.4,
      w: 5,
      h: 8.4,
      head: 'round',
      lights: [5,6],
      surround: 'arch',
      trim: 'cdc7b7'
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

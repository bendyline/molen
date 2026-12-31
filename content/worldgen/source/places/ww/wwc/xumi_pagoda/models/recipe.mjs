// Xumi Pagoda: The Xumi Pagoda of Kaiyuan Temple in Zhengding: a square Tang brick tower with a tall plain ground storey with one arched door, nine closely stacked dark tiled eaves that narrow upward and a small finial.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'xumi_pagoda',
  title: 'Xumi Pagoda',
  anchor: [114.5647373,38.1398581],
  heading: 94,
  description: 'The Xumi Pagoda of Kaiyuan Temple in Zhengding: a square Tang brick tower with a tall plain ground storey with one arched door, nine closely stacked dark tiled eaves that narrow upward and a small finial.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'a5967c', trim: 'bdb6a6', roof: '46423e', base: '8c877c', glass: '25211e', door: '2a1e18' },
  mat: { wall: 'brick', roof: 'tile_ceramic', trim: 'stone_granite', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0.3,0.1,14.4,14.4,-2] },
      h: 1,
      floors: 1,
      face: 'blank',
      slot: 'base',
      base: false,
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [0.3,0.1],
      n: 4,
      deg: 43,
      slot: 'wall',
      color: 'a5967c',
      layers: [[1,8.061017305526642],[11,7.566042558696059]]
    },
    {
      t: 'turned',
      at: [0.3,0.1],
      n: 4,
      deg: 43,
      slot: 'roof',
      color: '46423e',
      layers: [[10.65,7.0710678118654755],[11,7.636753236814713],[11.1,9.121677477306463],[11.45,9.050966799187808],[12.25,7.00035713374682]]
    },
    {
      t: 'turned',
      at: [0.3,0.1],
      n: 4,
      deg: 43,
      slot: 'roof',
      color: '46423e',
      layers: [[14.25,6.660945878777278],[14.6,7.226631303726515],[14.7,8.711555544218266],[15.049999999999999,8.640844866099611],[15.85,6.590235200658622]]
    },
    {
      t: 'turned',
      at: [0.3,0.1],
      n: 4,
      deg: 43,
      slot: 'roof',
      color: '46423e',
      layers: [[17.65,6.25082394568908],[18,6.816509370638318],[18.1,8.301433611130067],[18.45,8.230722933011412],[19.25,6.180113267570425]]
    },
    {
      t: 'turned',
      at: [0.3,0.1],
      n: 4,
      deg: 43,
      slot: 'roof',
      color: '46423e',
      layers: [[20.95,5.840702012600882],[21.3,6.40638743755012],[21.400000000000002,7.891311678041871],[21.75,7.820600999923215],[22.55,5.769991334482227]]
    },
    {
      t: 'turned',
      at: [0.3,0.1],
      n: 4,
      deg: 43,
      slot: 'roof',
      color: '46423e',
      layers: [[24.15,5.430580079512684],[24.5,5.996265504461922],[24.6,7.481189744953672],[24.95,7.410479066835018],[25.75,5.35986940139403]]
    },
    {
      t: 'turned',
      at: [0.3,0.1],
      n: 4,
      deg: 43,
      slot: 'roof',
      color: '46423e',
      layers: [[27.25,5.020458146424487],[27.6,5.586143571373725],[27.700000000000003,7.0710678118654755],[28.05,7.00035713374682],[28.85,4.949747468305833]]
    },
    {
      t: 'turned',
      at: [0.3,0.1],
      n: 4,
      deg: 43,
      slot: 'roof',
      color: '46423e',
      layers: [[30.25,4.61033621333629],[30.6,5.176021638285528],[30.700000000000003,6.660945878777278],[31.05,6.590235200658624],[31.85,4.539625535217636]]
    },
    {
      t: 'turned',
      at: [0.3,0.1],
      n: 4,
      deg: 43,
      slot: 'roof',
      color: '46423e',
      layers: [[33.15,4.200214280248092],[33.5,4.76589970519733],[33.6,6.25082394568908],[33.95,6.180113267570426],[34.75,4.129503602129438]]
    },
    {
      t: 'turned',
      at: [0.3,0.1],
      n: 4,
      deg: 43,
      slot: 'roof',
      color: '46423e',
      layers: [[35.949999999999996,3.7900923471598946],[36.3,4.355777772109133],[36.4,5.840702012600882],[36.75,5.769991334482229],[37.55,3.71938166904124]]
    },
    {
      t: 'turned',
      at: [0.3,0.1],
      n: 4,
      deg: 43,
      slot: 'wall',
      color: 'a5967c',
      layers: [[12,6.873077913133241],[14.299999999999999,6.802367235014587]]
    },
    {
      t: 'turned',
      at: [0.3,0.1],
      n: 4,
      deg: 43,
      slot: 'wall',
      color: 'a5967c',
      layers: [[15.6,6.462955980045044],[17.7,6.39224530192639]]
    },
    {
      t: 'turned',
      at: [0.3,0.1],
      n: 4,
      deg: 43,
      slot: 'wall',
      color: 'a5967c',
      layers: [[19,6.052834046956846],[21,5.982123368838192]]
    },
    {
      t: 'turned',
      at: [0.3,0.1],
      n: 4,
      deg: 43,
      slot: 'wall',
      color: 'a5967c',
      layers: [[22.3,5.642712113868648],[24.2,5.5720014357499945]]
    },
    {
      t: 'turned',
      at: [0.3,0.1],
      n: 4,
      deg: 43,
      slot: 'wall',
      color: 'a5967c',
      layers: [[25.5,5.232590180780451],[27.3,5.1618795026617965]]
    },
    {
      t: 'turned',
      at: [0.3,0.1],
      n: 4,
      deg: 43,
      slot: 'wall',
      color: 'a5967c',
      layers: [[28.6,4.822468247692254],[30.3,4.751757569573599]]
    },
    {
      t: 'turned',
      at: [0.3,0.1],
      n: 4,
      deg: 43,
      slot: 'wall',
      color: 'a5967c',
      layers: [[31.6,4.412346314604056],[33.2,4.341635636485402]]
    },
    {
      t: 'turned',
      at: [0.3,0.1],
      n: 4,
      deg: 43,
      slot: 'wall',
      color: 'a5967c',
      layers: [[34.5,4.002224381515859],[36,3.9315137033972043]]
    },
    {
      t: 'turned',
      at: [0.3,0.1],
      n: 4,
      deg: 43,
      slot: 'roof',
      color: '46423e',
      layers: [[37.2,4.242640687119286],[38.6,1.2727922061357857]]
    },
    {
      t: 'turned',
      at: [0.3,0.1],
      n: 10,
      deg: 18,
      slot: 'roof',
      color: '34302e',
      layers: [[38.4,1.1],[39.2,1.2],[39.8,0.6],[40.3,0.95],[41.2,0.8],[41.8,0.3],[42.4,0.55],[42.9,0.2],[44.2,0.06]]
    },
    { t: 'box', at: [5.14,12.6,0.1], size: [0.1,0.9,0.7], color: '25211e', slot: 'glass', deg: -2 },
    { t: 'box', at: [4.85,16.2,0.1], size: [0.1,0.9,0.7], color: '25211e', slot: 'glass', deg: -2 },
    { t: 'box', at: [4.56,19.6,0.1], size: [0.1,0.9,0.7], color: '25211e', slot: 'glass', deg: -2 },
    { t: 'box', at: [4.27,22.900000000000002,0.1], size: [0.1,0.9,0.7], color: '25211e', slot: 'glass', deg: -2 },
    { t: 'box', at: [3.979999999999999,26.1,0.1], size: [0.1,0.9,0.7], color: '25211e', slot: 'glass', deg: -2 },
    {
      t: 'box',
      at: [3.6899999999999995,29.200000000000003,0.1],
      size: [0.1,0.9,0.7],
      color: '25211e',
      slot: 'glass',
      deg: -2
    },
    { t: 'box', at: [3.3999999999999995,32.2,0.1], size: [0.1,0.9,0.7], color: '25211e', slot: 'glass', deg: -2 },
    { t: 'box', at: [3.1099999999999994,35.1,0.1], size: [0.1,0.9,0.7], color: '25211e', slot: 'glass', deg: -2 },
    { t: 'box', at: [6.03,1,0.1], size: [0.3,3.6,2.6], color: 'bdb6a6', slot: 'trim', deg: -2 },
    { t: 'box', at: [6.2,1,0.1], size: [0.1,2.8,1.5], color: '25211e', slot: 'glass', deg: -2 },
    { t: 'box', at: [0.45,1,6.03], size: [2.6,3.6,0.3], color: 'bdb6a6', slot: 'trim', deg: -2 },
    { t: 'box', at: [0.45,1,6.2], size: [1.5,2.8,0.1], color: '25211e', slot: 'glass', deg: -2 }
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

// Dermo Temple: Candi Dermo: a tall red brick gateway with a narrow raised passage, a short stone stair, low shoulder masses and a stepped roof of many projecting courses.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dermo_temple',
  title: 'Dermo Temple',
  anchor: [112.6200219,-7.4075489],
  heading: 10,
  description: 'Candi Dermo: a tall red brick gateway with a narrow raised passage, a short stone stair, low shoulder masses and a stepped roof of many projecting courses.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '9c6c58', trim: 'a9775f', roof: '86604f', base: '86604f' },
  mat: { wall: 'brick', roof: 'brick' },
  masses: [
    {
      of: { rect: [-2.56,0,4.2,3.9,0] },
      y: 0,
      h: 3.1,
      floors: 1,
      face: 'blank',
      color: '9c6c58',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-3.75,0,2.3,3.3,0] },
      y: 3.1,
      h: 2.1,
      floors: 1,
      face: 'blank',
      color: '86604f',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-2.56,0,4.5,4.3,0] },
      y: 0.5,
      h: 0.2,
      floors: 1,
      face: 'blank',
      color: '86604f',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' },
      near: 1
    },
    {
      of: { rect: [-2.56,0,4.35,4.15,0] },
      y: 1.25,
      h: 0.2,
      floors: 1,
      face: 'blank',
      color: 'a9775f',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' },
      near: 1
    },
    {
      of: { rect: [-2.56,0,4.4,4.2,0] },
      y: 2.75,
      h: 0.2,
      floors: 1,
      face: 'blank',
      color: 'a9775f',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' },
      near: 1
    },
    {
      of: { rect: [-3.75,0,2.6,3.6,0] },
      y: 5.2,
      h: 0.2,
      floors: 1,
      face: 'blank',
      color: 'a9775f',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' },
      near: 1
    },
    {
      of: { rect: [-3.45,0,1.7,2.9,0] },
      y: 5.4,
      h: 1.1,
      floors: 1,
      face: 'blank',
      color: '9c6c58',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-3.4,0,1.9,3.1,0] },
      y: 6.5,
      h: 0.2,
      floors: 1,
      face: 'blank',
      color: 'a9775f',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' },
      near: 1
    },
    {
      of: { rect: [-2.9,0,0.9,2.4,0] },
      y: 6.7,
      h: 0.5,
      floors: 1,
      face: 'blank',
      color: '86604f',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-1.6,0,2.5,3.4,0] },
      y: 3.1,
      h: 2,
      floors: 1,
      face: 'blank',
      color: 'a9775f',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [2.56,0,4.2,3.9,0] },
      y: 0,
      h: 3.1,
      floors: 1,
      face: 'blank',
      color: '9c6c58',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [3.75,0,2.3,3.3,0] },
      y: 3.1,
      h: 2.1,
      floors: 1,
      face: 'blank',
      color: '86604f',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [2.56,0,4.5,4.3,0] },
      y: 0.5,
      h: 0.2,
      floors: 1,
      face: 'blank',
      color: '86604f',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' },
      near: 1
    },
    {
      of: { rect: [2.56,0,4.35,4.15,0] },
      y: 1.25,
      h: 0.2,
      floors: 1,
      face: 'blank',
      color: 'a9775f',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' },
      near: 1
    },
    {
      of: { rect: [2.56,0,4.4,4.2,0] },
      y: 2.75,
      h: 0.2,
      floors: 1,
      face: 'blank',
      color: 'a9775f',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' },
      near: 1
    },
    {
      of: { rect: [3.75,0,2.6,3.6,0] },
      y: 5.2,
      h: 0.2,
      floors: 1,
      face: 'blank',
      color: 'a9775f',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' },
      near: 1
    },
    {
      of: { rect: [3.45,0,1.7,2.9,0] },
      y: 5.4,
      h: 1.1,
      floors: 1,
      face: 'blank',
      color: '9c6c58',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [3.4,0,1.9,3.1,0] },
      y: 6.5,
      h: 0.2,
      floors: 1,
      face: 'blank',
      color: 'a9775f',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' },
      near: 1
    },
    {
      of: { rect: [2.9,0,0.9,2.4,0] },
      y: 6.7,
      h: 0.5,
      floors: 1,
      face: 'blank',
      color: '86604f',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [1.6,0,2.5,3.4,0] },
      y: 3.1,
      h: 2,
      floors: 1,
      face: 'blank',
      color: 'a9775f',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,5.7,3.4,0] },
      y: 5.1,
      h: 2.9,
      floors: 1,
      face: 'blank',
      color: '9c6c58',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,5.95,3.6,0] },
      y: 6,
      h: 0.18,
      floors: 1,
      face: 'blank',
      color: '86604f',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' },
      near: 1
    },
    {
      of: { rect: [0,0,5.9,3.55,0] },
      y: 6.95,
      h: 0.18,
      floors: 1,
      face: 'blank',
      color: '86604f',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' },
      near: 1
    },
    {
      of: { rect: [0,0,6.1,3.75,0] },
      y: 7.55,
      h: 0.18,
      floors: 1,
      face: 'blank',
      color: '86604f',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' },
      near: 1
    },
    {
      of: { rect: [0,0,6.3,4,0] },
      y: 8,
      h: 0.26,
      floors: 1,
      face: 'blank',
      color: 'a9775f',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,6.6,4.3,0] },
      y: 8.26,
      h: 0.26,
      floors: 1,
      face: 'blank',
      color: '9c6c58',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,6.9,4.6,0] },
      y: 8.52,
      h: 0.26,
      floors: 1,
      face: 'blank',
      color: 'a9775f',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,7.2,4.9,0] },
      y: 8.78,
      h: 0.26,
      floors: 1,
      face: 'blank',
      color: '9c6c58',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,5.6,3.8,0] },
      y: 9.04,
      h: 0.32,
      floors: 1,
      face: 'blank',
      color: '9c6c58',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,6.05,4.2,0] },
      y: 9.36,
      h: 0.26,
      floors: 1,
      face: 'blank',
      color: 'a9775f',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,5.05,3.45,0] },
      y: 9.62,
      h: 0.31,
      floors: 1,
      face: 'blank',
      color: '9c6c58',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,5.5,3.85,0] },
      y: 9.93,
      h: 0.25,
      floors: 1,
      face: 'blank',
      color: 'a9775f',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,4.55,3.1,0] },
      y: 10.18,
      h: 0.3,
      floors: 1,
      face: 'blank',
      color: '9c6c58',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,5,3.5,0] },
      y: 10.48,
      h: 0.24,
      floors: 1,
      face: 'blank',
      color: 'a9775f',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,4.1,2.8,0] },
      y: 10.72,
      h: 0.29,
      floors: 1,
      face: 'blank',
      color: '9c6c58',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,4.55,3.1999999999999997,0] },
      y: 11.01,
      h: 0.23,
      floors: 1,
      face: 'blank',
      color: 'a9775f',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,3.7,2.55,0] },
      y: 11.24,
      h: 0.28,
      floors: 1,
      face: 'blank',
      color: '9c6c58',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,4.15,2.9499999999999997,0] },
      y: 11.51,
      h: 0.23,
      floors: 1,
      face: 'blank',
      color: 'a9775f',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,3.3,2.3,0] },
      y: 11.74,
      h: 0.26,
      floors: 1,
      face: 'blank',
      color: '9c6c58',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,3.75,2.6999999999999997,0] },
      y: 12,
      h: 0.22,
      floors: 1,
      face: 'blank',
      color: 'a9775f',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,2.95,2.05,0] },
      y: 12.22,
      h: 0.25,
      floors: 1,
      face: 'blank',
      color: '9c6c58',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,3.4000000000000004,2.4499999999999997,0] },
      y: 12.47,
      h: 0.21,
      floors: 1,
      face: 'blank',
      color: 'a9775f',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,2.6,1.85,0] },
      y: 12.68,
      h: 0.24,
      floors: 1,
      face: 'blank',
      color: '9c6c58',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,3.0500000000000003,2.25,0] },
      y: 12.92,
      h: 0.2,
      floors: 1,
      face: 'blank',
      color: 'a9775f',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,2.2,1.6,0] },
      y: 13.12,
      h: 0.21,
      floors: 1,
      face: 'blank',
      color: '9c6c58',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,2.6500000000000004,2,0] },
      y: 13.33,
      h: 0.17,
      floors: 1,
      face: 'blank',
      color: 'a9775f',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'boxes',
      at: [[0,0,3.55,1.7,0.27,3.2,0],[0,0.26,3.45,1.7,0.27,3,0],[0,0.52,3.35,1.7,0.27,2.8,0],[0,0.78,3.25,1.7,0.27,2.6,0],[0,1.04,3.15,1.7,0.27,2.4,0],[0,1.3,3.05,1.7,0.27,2.2,0],[0,1.56,2.95,1.7,0.27,2,0],[0,1.82,2.85,1.7,0.27,1.8,0],[0,2.08,2.75,1.7,0.27,1.6,0],[0,2.34,2.65,1.7,0.27,1.4,0],[0,2.6,2.55,1.7,0.27,1.2,0],[0,2.86,2.45,1.7,0.27,1,0]],
      color: '8e8a82'
    },
    { t: 'box', at: [-1.12,0,3.1], size: [0.55,2.2,1.9], deg: 0, color: '86604f' },
    { t: 'box', at: [1.12,0,3.1], size: [0.55,2.2,1.9], deg: 0, color: '86604f' },
    { t: 'box', at: [-1.12,2.2,2.6], size: [0.55,0.9,1], deg: 0, color: '9c6c58' },
    { t: 'box', at: [1.12,2.2,2.6], size: [0.55,0.9,1], deg: 0, color: '9c6c58' },
    { t: 'box', at: [-0.62,3.1,1.95], size: [0.55,2.2,0.5], deg: 0, color: 'a9775f' },
    { t: 'box', at: [0.62,3.1,1.95], size: [0.55,2.2,0.5], deg: 0, color: 'a9775f' },
    { t: 'box', at: [0,5.05,1.95], size: [1.8,0.5,0.48], deg: 0, color: 'a9775f' },
    { t: 'box', at: [0,5.55,1.95], size: [2.3,0.34,0.42], deg: 0, color: '97958c' },
    { t: 'box', at: [0,5.89,1.95], size: [1.7,0.32,0.42], deg: 0, color: '97958c' },
    { t: 'box', at: [0,6.21,1.95], size: [1.1,0.3,0.42], deg: 0, color: '97958c' },
    { t: 'box', at: [0,6.51,1.95], size: [0.5,0.28,0.42], deg: 0, color: '97958c' },
    { t: 'box', at: [-1.55,5.55,1.92], size: [0.5,0.6,0.42], deg: 0, color: '86604f', near: 2 },
    { t: 'box', at: [1.55,5.55,1.92], size: [0.5,0.6,0.42], deg: 0, color: '86604f', near: 2 },
    { t: 'box', at: [-3.6,0.95,2.22], size: [1.7,0.2,0.35], deg: 0, color: 'a9775f', near: 2 },
    { t: 'box', at: [-3.6,1.2,2.22], size: [1.3,0.2,0.35], deg: 0, color: 'a9775f', near: 2 },
    { t: 'box', at: [-3.6,1.45,2.22], size: [0.9,0.2,0.35], deg: 0, color: 'a9775f', near: 2 },
    { t: 'box', at: [3.6,0.95,2.22], size: [1.7,0.2,0.35], deg: 0, color: 'a9775f', near: 2 },
    { t: 'box', at: [3.6,1.2,2.22], size: [1.3,0.2,0.35], deg: 0, color: 'a9775f', near: 2 },
    { t: 'box', at: [3.6,1.45,2.22], size: [0.9,0.2,0.35], deg: 0, color: 'a9775f', near: 2 },
    {
      t: 'boxes',
      at: [[-2.55,9.62,-1.98,0.28,0.24,0.22,0],[-2.55,9.62,1.98,0.28,0.24,0.22,0],[-1.27,9.62,-1.98,0.28,0.24,0.22,0],[-1.27,9.62,1.98,0.28,0.24,0.22,0],[0,9.62,-1.98,0.28,0.24,0.22,0],[0,9.62,1.98,0.28,0.24,0.22,0],[1.27,9.62,-1.98,0.28,0.24,0.22,0],[1.27,9.62,1.98,0.28,0.24,0.22,0],[2.55,9.62,-1.98,0.28,0.24,0.22,0],[2.55,9.62,1.98,0.28,0.24,0.22,0],[-2.27,10.18,-1.81,0.28,0.24,0.22,0],[-2.27,10.18,1.81,0.28,0.24,0.22,0],[-1.14,10.18,-1.81,0.28,0.24,0.22,0],[-1.14,10.18,1.81,0.28,0.24,0.22,0],[0,10.18,-1.81,0.28,0.24,0.22,0],[0,10.18,1.81,0.28,0.24,0.22,0],[1.14,10.18,-1.81,0.28,0.24,0.22,0],[1.14,10.18,1.81,0.28,0.24,0.22,0],[2.27,10.18,-1.81,0.28,0.24,0.22,0],[2.27,10.18,1.81,0.28,0.24,0.22,0],[-2.02,10.72,-1.63,0.28,0.24,0.22,0],[-2.02,10.72,1.63,0.28,0.24,0.22,0],[-1.01,10.72,-1.63,0.28,0.24,0.22,0],[-1.01,10.72,1.63,0.28,0.24,0.22,0],[0,10.72,-1.63,0.28,0.24,0.22,0],[0,10.72,1.63,0.28,0.24,0.22,0],[1.01,10.72,-1.63,0.28,0.24,0.22,0],[1.01,10.72,1.63,0.28,0.24,0.22,0],[2.02,10.72,-1.63,0.28,0.24,0.22,0],[2.02,10.72,1.63,0.28,0.24,0.22,0],[-1.8,11.24,-1.48,0.28,0.24,0.22,0],[-1.8,11.24,1.48,0.28,0.24,0.22,0],[-0.9,11.24,-1.48,0.28,0.24,0.22,0],[-0.9,11.24,1.48,0.28,0.24,0.22,0],[0,11.24,-1.48,0.28,0.24,0.22,0],[0,11.24,1.48,0.28,0.24,0.22,0],[0.9,11.24,-1.48,0.28,0.24,0.22,0],[0.9,11.24,1.48,0.28,0.24,0.22,0],[1.8,11.24,-1.48,0.28,0.24,0.22,0],[1.8,11.24,1.48,0.28,0.24,0.22,0],[-1.6,11.74,-1.35,0.28,0.24,0.22,0],[-1.6,11.74,1.35,0.28,0.24,0.22,0],[-0.8,11.74,-1.35,0.28,0.24,0.22,0],[-0.8,11.74,1.35,0.28,0.24,0.22,0],[0,11.74,-1.35,0.28,0.24,0.22,0],[0,11.74,1.35,0.28,0.24,0.22,0],[0.8,11.74,-1.35,0.28,0.24,0.22,0],[0.8,11.74,1.35,0.28,0.24,0.22,0],[1.6,11.74,-1.35,0.28,0.24,0.22,0],[1.6,11.74,1.35,0.28,0.24,0.22,0],[-1.4,12.22,-1.23,0.28,0.24,0.22,0],[-1.4,12.22,1.23,0.28,0.24,0.22,0],[-0.7,12.22,-1.23,0.28,0.24,0.22,0],[-0.7,12.22,1.23,0.28,0.24,0.22,0],[0,12.22,-1.23,0.28,0.24,0.22,0],[0,12.22,1.23,0.28,0.24,0.22,0],[0.7,12.22,-1.23,0.28,0.24,0.22,0],[0.7,12.22,1.23,0.28,0.24,0.22,0],[1.4,12.22,-1.23,0.28,0.24,0.22,0],[1.4,12.22,1.23,0.28,0.24,0.22,0],[-1.23,12.68,-1.1,0.28,0.24,0.22,0],[-1.23,12.68,1.1,0.28,0.24,0.22,0],[-0.61,12.68,-1.1,0.28,0.24,0.22,0],[-0.61,12.68,1.1,0.28,0.24,0.22,0],[0,12.68,-1.1,0.28,0.24,0.22,0],[0,12.68,1.1,0.28,0.24,0.22,0],[0.61,12.68,-1.1,0.28,0.24,0.22,0],[0.61,12.68,1.1,0.28,0.24,0.22,0],[1.23,12.68,-1.1,0.28,0.24,0.22,0],[1.23,12.68,1.1,0.28,0.24,0.22,0],[-1.05,13.12,-1.01,0.28,0.24,0.22,0],[-1.05,13.12,1.01,0.28,0.24,0.22,0],[-0.53,13.12,-1.01,0.28,0.24,0.22,0],[-0.53,13.12,1.01,0.28,0.24,0.22,0],[0,13.12,-1.01,0.28,0.24,0.22,0],[0,13.12,1.01,0.28,0.24,0.22,0],[0.53,13.12,-1.01,0.28,0.24,0.22,0],[0.53,13.12,1.01,0.28,0.24,0.22,0],[1.05,13.12,-1.01,0.28,0.24,0.22,0],[1.05,13.12,1.01,0.28,0.24,0.22,0],[-0.85,13.5,-0.88,0.28,0.24,0.22,0],[-0.85,13.5,0.88,0.28,0.24,0.22,0],[-0.43,13.5,-0.88,0.28,0.24,0.22,0],[-0.43,13.5,0.88,0.28,0.24,0.22,0],[0,13.5,-0.88,0.28,0.24,0.22,0],[0,13.5,0.88,0.28,0.24,0.22,0],[0.43,13.5,-0.88,0.28,0.24,0.22,0],[0.43,13.5,0.88,0.28,0.24,0.22,0],[0.85,13.5,-0.88,0.28,0.24,0.22,0],[0.85,13.5,0.88,0.28,0.24,0.22,0]],
      color: '86604f',
      near: 2
    },
    { t: 'box', at: [0,13.45,0], size: [0.05,1,0.05], deg: 0, color: '4b4b4b', near: 2 }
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

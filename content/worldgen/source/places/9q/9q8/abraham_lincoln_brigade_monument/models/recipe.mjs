// Abraham Lincoln Brigade Monument: A long free-standing wall of translucent onyx panels in an open black steel frame on the Embarcadero, with the name in red along the top row.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'abraham_lincoln_brigade_monument',
  title: 'Abraham Lincoln Brigade Monument',
  anchor: [-122.39515003159,37.79551342821],
  heading: -35,
  description: 'A long free-standing wall of translucent onyx panels in an open black steel frame on the Embarcadero, with the name in red along the top row.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  masses: [],
  tone: { base: '8f8a7e', trim: 'cfccc3', metal: '3a3b36' },
  mat: { trim: 'metal_painted' },
  parts: [
    { t: 'box', at: [-6,0,0], size: [0.11,2.6,0.16], color: '1f2123', slot: 'trim' },
    { t: 'box', at: [-4.5,0,0], size: [0.11,2.6,0.16], color: '1f2123', slot: 'trim' },
    { t: 'box', at: [-3,0,0], size: [0.11,2.6,0.16], color: '1f2123', slot: 'trim' },
    { t: 'box', at: [-1.5,0,0], size: [0.11,2.6,0.16], color: '1f2123', slot: 'trim' },
    { t: 'box', at: [0,0,0], size: [0.11,2.6,0.16], color: '1f2123', slot: 'trim' },
    { t: 'box', at: [1.5,0,0], size: [0.11,2.6,0.16], color: '1f2123', slot: 'trim' },
    { t: 'box', at: [3,0,0], size: [0.11,2.6,0.16], color: '1f2123', slot: 'trim' },
    { t: 'box', at: [4.5,0,0], size: [0.11,2.6,0.16], color: '1f2123', slot: 'trim' },
    { t: 'box', at: [6,0,0], size: [0.11,2.6,0.16], color: '1f2123', slot: 'trim' },
    { t: 'box', at: [0,0.42,0], size: [12.12,0.09,0.12], color: '1f2123', slot: 'trim' },
    { t: 'box', at: [0,1.11,0], size: [12.12,0.09,0.12], color: '1f2123', slot: 'trim' },
    { t: 'box', at: [0,1.8,0], size: [12.12,0.09,0.12], color: '1f2123', slot: 'trim' },
    { t: 'box', at: [0,2.49,0], size: [12.12,0.09,0.12], color: '1f2123', slot: 'trim' },
    { t: 'box', at: [-5.25,0.555,0], size: [1.22,0.51,0.06], color: 'cbc9b8', slot: 'trim' },
    { t: 'box', at: [-5.25,0.645,0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [-5.29,0.775,0.045], size: [0.7999999999999999,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [-5.25,0.905,0.045], size: [0.6599999999999999,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [-5.25,0.645,-0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    {
      t: 'box',
      at: [-5.29,0.775,-0.045],
      size: [0.7999999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [-5.25,0.905,-0.045],
      size: [0.6599999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    { t: 'box', at: [-5.25,1.245,0], size: [1.22,0.51,0.06], color: 'd8d5c4', slot: 'trim' },
    { t: 'box', at: [-5.25,1.3350000000000002,0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    {
      t: 'box',
      at: [-5.29,1.4650000000000003,0.045],
      size: [0.7999999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [-5.25,1.5950000000000002,0.045],
      size: [0.6599999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    { t: 'box', at: [-5.25,1.3350000000000002,-0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    {
      t: 'box',
      at: [-5.29,1.4650000000000003,-0.045],
      size: [0.7999999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [-5.25,1.5950000000000002,-0.045],
      size: [0.6599999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    { t: 'box', at: [-5.25,1.935,0], size: [1.22,0.51,0.06], color: 'd8d5c4', slot: 'trim' },
    { t: 'box', at: [-5.25,2.025,0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [-5.29,2.155,0.045], size: [0.7999999999999999,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [-5.25,2.285,0.045], size: [0.6599999999999999,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [-5.25,2.025,-0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    {
      t: 'box',
      at: [-5.29,2.155,-0.045],
      size: [0.7999999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [-5.25,2.285,-0.045],
      size: [0.6599999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    { t: 'box', at: [-3.75,0.555,0], size: [1.22,0.51,0.06], color: 'd8d5c4', slot: 'trim' },
    { t: 'box', at: [-3.75,0.645,0.045], size: [0.7999999999999999,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [-3.79,0.775,0.045], size: [0.6599999999999999,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [-3.75,0.905,0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    {
      t: 'box',
      at: [-3.75,0.645,-0.045],
      size: [0.7999999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [-3.79,0.775,-0.045],
      size: [0.6599999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    { t: 'box', at: [-3.75,0.905,-0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [-3.75,1.245,0], size: [1.22,0.51,0.06], color: 'd8d5c4', slot: 'trim' },
    {
      t: 'box',
      at: [-3.75,1.3350000000000002,0.045],
      size: [0.7999999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [-3.79,1.4650000000000003,0.045],
      size: [0.6599999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    { t: 'box', at: [-3.75,1.5950000000000002,0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    {
      t: 'box',
      at: [-3.75,1.3350000000000002,-0.045],
      size: [0.7999999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [-3.79,1.4650000000000003,-0.045],
      size: [0.6599999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    { t: 'box', at: [-3.75,1.5950000000000002,-0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [-3.75,1.935,0], size: [1.22,0.51,0.06], color: 'cbc9b8', slot: 'trim' },
    { t: 'box', at: [-3.75,2.025,0.045], size: [0.7999999999999999,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [-3.79,2.155,0.045], size: [0.6599999999999999,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [-3.75,2.285,0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    {
      t: 'box',
      at: [-3.75,2.025,-0.045],
      size: [0.7999999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [-3.79,2.155,-0.045],
      size: [0.6599999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    { t: 'box', at: [-3.75,2.285,-0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [-2.25,0.555,0], size: [1.22,0.51,0.06], color: 'd8d5c4', slot: 'trim' },
    { t: 'box', at: [-2.25,0.645,0.045], size: [0.6599999999999999,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [-2.29,0.775,0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [-2.25,0.905,0.045], size: [0.7999999999999999,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    {
      t: 'box',
      at: [-2.25,0.645,-0.045],
      size: [0.6599999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    { t: 'box', at: [-2.29,0.775,-0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    {
      t: 'box',
      at: [-2.25,0.905,-0.045],
      size: [0.7999999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    { t: 'box', at: [-2.25,1.245,0], size: [1.22,0.51,0.06], color: 'cbc9b8', slot: 'trim' },
    {
      t: 'box',
      at: [-2.25,1.3350000000000002,0.045],
      size: [0.6599999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    { t: 'box', at: [-2.29,1.4650000000000003,0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    {
      t: 'box',
      at: [-2.25,1.5950000000000002,0.045],
      size: [0.7999999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [-2.25,1.3350000000000002,-0.045],
      size: [0.6599999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    { t: 'box', at: [-2.29,1.4650000000000003,-0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    {
      t: 'box',
      at: [-2.25,1.5950000000000002,-0.045],
      size: [0.7999999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    { t: 'box', at: [-2.25,1.935,0], size: [1.22,0.51,0.06], color: 'd8d5c4', slot: 'trim' },
    { t: 'box', at: [-2.25,2.105,0.045], size: [0.42,0.17,0.012], color: '8c2a28', slot: 'trim', near: 1 },
    { t: 'box', at: [-2.25,2.105,-0.045], size: [0.42,0.17,0.012], color: '8c2a28', slot: 'trim', near: 1 },
    { t: 'box', at: [-0.75,0.555,0], size: [1.22,0.51,0.06], color: 'cbc9b8', slot: 'trim' },
    { t: 'box', at: [-0.75,0.645,0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [-0.79,0.775,0.045], size: [0.7999999999999999,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [-0.75,0.905,0.045], size: [0.6599999999999999,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [-0.75,0.645,-0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    {
      t: 'box',
      at: [-0.79,0.775,-0.045],
      size: [0.7999999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [-0.75,0.905,-0.045],
      size: [0.6599999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    { t: 'box', at: [-0.75,1.245,0], size: [1.22,0.51,0.06], color: 'd8d5c4', slot: 'trim' },
    { t: 'box', at: [-0.75,1.3350000000000002,0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    {
      t: 'box',
      at: [-0.79,1.4650000000000003,0.045],
      size: [0.7999999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [-0.75,1.5950000000000002,0.045],
      size: [0.6599999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    { t: 'box', at: [-0.75,1.3350000000000002,-0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    {
      t: 'box',
      at: [-0.79,1.4650000000000003,-0.045],
      size: [0.7999999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [-0.75,1.5950000000000002,-0.045],
      size: [0.6599999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    { t: 'box', at: [-0.75,1.935,0], size: [1.22,0.51,0.06], color: 'd8d5c4', slot: 'trim' },
    { t: 'box', at: [-0.75,2.105,0.045], size: [0.9,0.17,0.012], color: '8c2a28', slot: 'trim', near: 1 },
    { t: 'box', at: [-0.75,2.105,-0.045], size: [0.9,0.17,0.012], color: '8c2a28', slot: 'trim', near: 1 },
    { t: 'box', at: [0.75,0.555,0], size: [1.22,0.51,0.06], color: 'd8d5c4', slot: 'trim' },
    { t: 'box', at: [0.75,0.645,0.045], size: [0.7999999999999999,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [0.71,0.775,0.045], size: [0.6599999999999999,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [0.75,0.905,0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [0.75,0.645,-0.045], size: [0.7999999999999999,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [0.71,0.775,-0.045], size: [0.6599999999999999,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [0.75,0.905,-0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [0.75,1.245,0], size: [1.22,0.51,0.06], color: 'd8d5c4', slot: 'trim' },
    {
      t: 'box',
      at: [0.75,1.3350000000000002,0.045],
      size: [0.7999999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [0.71,1.4650000000000003,0.045],
      size: [0.6599999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    { t: 'box', at: [0.75,1.5950000000000002,0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    {
      t: 'box',
      at: [0.75,1.3350000000000002,-0.045],
      size: [0.7999999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [0.71,1.4650000000000003,-0.045],
      size: [0.6599999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    { t: 'box', at: [0.75,1.5950000000000002,-0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [0.75,1.935,0], size: [1.22,0.51,0.06], color: 'cbc9b8', slot: 'trim' },
    { t: 'box', at: [0.75,2.105,0.045], size: [0.86,0.17,0.012], color: '8c2a28', slot: 'trim', near: 1 },
    { t: 'box', at: [0.75,2.105,-0.045], size: [0.86,0.17,0.012], color: '8c2a28', slot: 'trim', near: 1 },
    { t: 'box', at: [2.25,0.555,0], size: [1.22,0.51,0.06], color: 'd8d5c4', slot: 'trim' },
    { t: 'box', at: [2.25,0.645,0.045], size: [0.6599999999999999,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [2.21,0.775,0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [2.25,0.905,0.045], size: [0.7999999999999999,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [2.25,0.645,-0.045], size: [0.6599999999999999,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [2.21,0.775,-0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [2.25,0.905,-0.045], size: [0.7999999999999999,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [2.25,1.245,0], size: [1.22,0.51,0.06], color: 'cbc9b8', slot: 'trim' },
    {
      t: 'box',
      at: [2.25,1.3350000000000002,0.045],
      size: [0.6599999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    { t: 'box', at: [2.21,1.4650000000000003,0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    {
      t: 'box',
      at: [2.25,1.5950000000000002,0.045],
      size: [0.7999999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [2.25,1.3350000000000002,-0.045],
      size: [0.6599999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    { t: 'box', at: [2.21,1.4650000000000003,-0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    {
      t: 'box',
      at: [2.25,1.5950000000000002,-0.045],
      size: [0.7999999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    { t: 'box', at: [2.25,1.935,0], size: [1.22,0.51,0.06], color: 'd8d5c4', slot: 'trim' },
    { t: 'box', at: [2.25,2.105,0.045], size: [0.94,0.17,0.012], color: '8c2a28', slot: 'trim', near: 1 },
    { t: 'box', at: [2.25,2.105,-0.045], size: [0.94,0.17,0.012], color: '8c2a28', slot: 'trim', near: 1 },
    { t: 'box', at: [3.75,0.555,0], size: [1.22,0.51,0.06], color: 'cbc9b8', slot: 'trim' },
    { t: 'box', at: [3.75,0.645,0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [3.71,0.775,0.045], size: [0.7999999999999999,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [3.75,0.905,0.045], size: [0.6599999999999999,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [3.75,0.645,-0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [3.71,0.775,-0.045], size: [0.7999999999999999,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [3.75,0.905,-0.045], size: [0.6599999999999999,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [3.75,1.245,0], size: [1.22,0.51,0.06], color: 'd8d5c4', slot: 'trim' },
    { t: 'box', at: [3.75,1.3350000000000002,0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    {
      t: 'box',
      at: [3.71,1.4650000000000003,0.045],
      size: [0.7999999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [3.75,1.5950000000000002,0.045],
      size: [0.6599999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    { t: 'box', at: [3.75,1.3350000000000002,-0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    {
      t: 'box',
      at: [3.71,1.4650000000000003,-0.045],
      size: [0.7999999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [3.75,1.5950000000000002,-0.045],
      size: [0.6599999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    { t: 'box', at: [3.75,1.935,0], size: [1.22,0.51,0.06], color: 'd8d5c4', slot: 'trim' },
    { t: 'box', at: [3.75,2.025,0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [3.71,2.155,0.045], size: [0.7999999999999999,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [3.75,2.285,0.045], size: [0.6599999999999999,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [3.75,2.025,-0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [3.71,2.155,-0.045], size: [0.7999999999999999,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [3.75,2.285,-0.045], size: [0.6599999999999999,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [5.25,0.555,0], size: [1.22,0.51,0.06], color: 'd8d5c4', slot: 'trim' },
    { t: 'box', at: [5.25,0.645,0.045], size: [0.7999999999999999,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [5.21,0.775,0.045], size: [0.6599999999999999,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [5.25,0.905,0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [5.25,0.645,-0.045], size: [0.7999999999999999,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [5.21,0.775,-0.045], size: [0.6599999999999999,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [5.25,0.905,-0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [5.25,1.245,0], size: [1.22,0.51,0.06], color: 'd8d5c4', slot: 'trim' },
    {
      t: 'box',
      at: [5.25,1.3350000000000002,0.045],
      size: [0.7999999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [5.21,1.4650000000000003,0.045],
      size: [0.6599999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    { t: 'box', at: [5.25,1.5950000000000002,0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    {
      t: 'box',
      at: [5.25,1.3350000000000002,-0.045],
      size: [0.7999999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [5.21,1.4650000000000003,-0.045],
      size: [0.6599999999999999,0.035,0.012],
      color: '8a5a52',
      slot: 'trim',
      near: 2
    },
    { t: 'box', at: [5.25,1.5950000000000002,-0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [5.25,1.935,0], size: [1.22,0.51,0.06], color: 'cbc9b8', slot: 'trim' },
    { t: 'box', at: [5.25,2.025,0.045], size: [0.7999999999999999,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [5.21,2.155,0.045], size: [0.6599999999999999,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [5.25,2.285,0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [5.25,2.025,-0.045], size: [0.7999999999999999,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [5.21,2.155,-0.045], size: [0.6599999999999999,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 },
    { t: 'box', at: [5.25,2.285,-0.045], size: [0.94,0.035,0.012], color: '8a5a52', slot: 'trim', near: 2 }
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

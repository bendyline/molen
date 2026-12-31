// Hongkong United Dockyards: Ship repair yard on Tsing Yi: pale metal-clad workshop halls with shallow gable roofs and tall yellow cranes on the quay.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hongkong_united_dockyards',
  title: 'Hongkong United Dockyards',
  anchor: [114.0830626,22.351699],
  heading: 87.905,
  description: 'Ship repair yard on Tsing Yi: pale metal-clad workshop halls with shallow gable roofs and tall yellow cranes on the quay.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'd9dcd8', trim: 'b9bcb8', base: '7e8488', roof: '9aa0a2', glass: '40505a', door: '56646c' },
  mat: { wall: 'metal_painted', roof: 'metal_standing_seam', base: 'concrete_plain' },
  masses: [
    {
      of: { ring: [[42.2,-40.4],[-42.6,-40.4],[-42.6,-13.5],[42.2,-13.5]] },
      h: 14,
      floors: 1,
      face: { style: 'ribbon', h: 0.18, sillAt: 0.7 },
      faces: { "1": 'blank', "3": 'blank' },
      cornice: 'band',
      roof: { type: 'gable', pitch: 15, dir: 0, over: 0.5 }
    },
    {
      of: { ring: [[42.2,-13.5],[-42.6,-13.5],[-42.6,13.5],[42.2,13.5]] },
      h: 17,
      floors: 1,
      face: { style: 'ribbon', h: 0.18, sillAt: 0.7 },
      faces: { "1": 'blank', "3": 'blank' },
      cornice: 'band',
      roof: { type: 'gable', pitch: 15, dir: 0, over: 0.5 }
    },
    {
      of: { ring: [[42.2,13.5],[-42.6,13.5],[-42.6,40.8],[42.2,40.8]] },
      h: 12,
      floors: 1,
      face: { style: 'ribbon', h: 0.18, sillAt: 0.7 },
      faces: { "1": 'blank', "3": 'blank' },
      cornice: 'band',
      roof: { type: 'gable', pitch: 15, dir: 0, over: 0.5 }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'door', color: '56646c', at: [[42.3,0,-27,0.3,9,16],[42.3,0,0,0.3,11,16],[42.3,0,27,0.3,9,16]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'b9bcb8',
      at: [[42.5,0,-32,0.2,9,0.5],[42.5,0,-22,0.2,9,0.5],[42.5,0,-5,0.2,9,0.5],[42.5,0,5,0.2,9,0.5],[42.5,0,22,0.2,9,0.5],[42.5,0,32,0.2,9,0.5]]
    },
    { t: 'boxes', slot: 'trim', color: '7e8488', at: [[0,0,41,80,3,0.2]] },
    {
      t: 'rods',
      color: 'd39a2a',
      lines: [
        [[52,0,-28],[54.6,18,-25.4],0.4],
        [[60,0,-28],[57.4,18,-25.4],0.4],
        [[60,0,-20],[57.4,18,-22.6],0.4],
        [[52,0,-20],[54.6,18,-22.6],0.4],
        [[53.4,9,-26.6],[58.6,9,-26.6],0.2],
        [[53.4,9,-21.4],[58.6,9,-21.4],0.2],
        [[54.8,21,-24],[81.57573566178517,52,-8.319383132080223],0.55],
        [[57.2,21,-24],[81.57573566178517,52,-8.319383132080223],0.3],
        [[56,20,-24],[50.88485286764296,31,-27.136123373583956],0.45],
        [[50.88485286764296,31,-27.136123373583956],[81.57573566178517,52,-8.319383132080223],0.12],
        [[81.57573566178517,52,-8.319383132080223],[81.57573566178517,6,-8.319383132080223],0.08]
      ]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd39a2a',
      at: [[56,18,-24,6,4.2,4.6,31.512678732195283],[52.16363965073222,18.5,-26.352092530187967,3,3,4,31.512678732195283]]
    },
    {
      t: 'rods',
      color: 'd39a2a',
      lines: [
        [[53,0,20],[55.6,18,22.6],0.4],
        [[61,0,20],[58.4,18,22.6],0.4],
        [[61,0,28],[58.4,18,25.4],0.4],
        [[53,0,28],[55.6,18,25.4],0.4],
        [[54.4,9,21.4],[59.6,9,21.4],0.2],
        [[54.4,9,26.6],[59.6,9,26.6],0.2],
        [[55.8,21,24],[83.32747685671119,44,9.61723384187391],0.55],
        [[58.2,21,24],[83.32747685671119,44,9.61723384187391],0.3],
        [[57,20,24],[51.73450462865776,31,26.876553231625216],0.45],
        [[51.73450462865776,31,26.876553231625216],[83.32747685671119,44,9.61723384187391],0.12],
        [[83.32747685671119,44,9.61723384187391],[83.32747685671119,6,9.61723384187391],0.08]
      ]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd39a2a',
      at: [[57,18,24,6,4.2,4.6,-28.64788975654116],[53.05087847149332,18.5,26.157414923718914,3,3,4,-28.64788975654116]]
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

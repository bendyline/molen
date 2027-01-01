// McPhaul Suspension Bridge: McPhaul Suspension Bridge: two dark X-braced steel towers, long cables and a rusty pony truss over a dry river channel. The places of the towers are read from an open aerial photograph.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mcphaul_suspension_bridge',
  title: 'McPhaul Suspension Bridge',
  anchor: [-114.42142081,32.75891893],
  heading: 76.54132,
  description: 'McPhaul Suspension Bridge: two dark X-braced steel towers, long cables and a rusty pony truss over a dry river channel. The places of the towers are read from an open aerial photograph.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  cornice: 'none',
  ground: false,
  tone: { base: '8b7a60', wall: '6a4534', trim: '6a4534' },
  mat: { base: 'concrete_plain', wall: 'metal_painted', trim: 'metal_painted' },
  profile: [[-180.456,0,0],[-90.217,0.8,1.031],[12.622,1.3,0.964],[120.557,0.7,1.089],[180.456,0,0]],
  masses: [],
  parts: [
    {
      t: 'deck',
      path: [[-180.456,0,0],[-90.217,0.8,1.031],[12.622,1.3,0.964],[120.557,0.7,1.089],[180.456,0,0]],
      w: 5.4,
      thick: 0.35,
      color: '5a4132',
      deck: '706453',
      parapet: false,
      drop: 9,
      girders: { n: 2, h: 0.5, w: 0.25, in: 0.2, color: '4a362b' }
    },
    {
      t: 'truss',
      from: [-180.4,0.05,-2.2],
      to: [180.4,0.05,-2.2],
      h: 1.6,
      camber: 1.2,
      sag: 1.2,
      bays: 90,
      type: 'warren',
      r: 0.13,
      web: 0.09,
      color: '6a4534',
      near: 2
    },
    {
      t: 'truss',
      from: [-180.4,0.05,3],
      to: [180.4,0.05,3],
      h: 1.6,
      camber: 1.2,
      sag: 1.2,
      bays: 90,
      type: 'warren',
      r: 0.13,
      web: 0.09,
      color: '6a4534',
      near: 2
    },
    { t: 'cable', from: [-180.4,1.5,-2.2], to: [180.4,1.5,-2.2], r: 0.14, color: '6a4534' },
    { t: 'cable', from: [-180.4,1.5,3], to: [180.4,1.5,3], r: 0.14, color: '6a4534' },
    { t: 'box', at: [-145.6,0,-2.55], size: [1.3,12,0.8], deg: 0, color: '4c3a30' },
    { t: 'box', at: [-145.6,12,-2.05], size: [1.15,12,0.72], deg: 0, color: '4c3a30' },
    { t: 'box', at: [-145.6,0,4.55], size: [1.3,12,0.8], deg: 0, color: '4c3a30' },
    { t: 'box', at: [-145.6,12,4.05], size: [1.15,12,0.72], deg: 0, color: '4c3a30' },
    {
      t: 'rods',
      lines: [
        [[-145.6,4.6,-2.87],[-145.6,4.6,4.87],0.22],
        [[-145.6,8.48,-2.676],[-145.6,8.48,4.676],0.22],
        [[-145.6,12.36,-2.482],[-145.6,12.36,4.482],0.22],
        [[-145.6,16.24,-2.288],[-145.6,16.24,4.288],0.22],
        [[-145.6,20.119999999999997,-2.094],[-145.6,20.119999999999997,4.094],0.22],
        [[-145.6,24,-1.9],[-145.6,24,3.9],0.22]
      ],
      color: '4c3a30',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[-145.6,4.6,-2.87],[-145.6,8.48,4.676],0.14],
        [[-145.6,4.6,4.87],[-145.6,8.48,-2.676],0.14],
        [[-145.6,8.48,-2.676],[-145.6,12.36,4.482],0.14],
        [[-145.6,8.48,4.676],[-145.6,12.36,-2.482],0.14],
        [[-145.6,12.36,-2.482],[-145.6,16.24,4.288],0.14],
        [[-145.6,12.36,4.482],[-145.6,16.24,-2.288],0.14],
        [[-145.6,16.24,-2.288],[-145.6,20.119999999999997,4.094],0.14],
        [[-145.6,16.24,4.288],[-145.6,20.119999999999997,-2.094],0.14],
        [[-145.6,20.119999999999997,-2.094],[-145.6,24,3.9],0.14],
        [[-145.6,20.119999999999997,4.094],[-145.6,24,-1.9],0.14]
      ],
      color: '4c3a30',
      near: 1
    },
    { t: 'box', at: [-145.6,23.6,1], size: [1.4,0.9,6.6], deg: 0, color: '4c3a30' },
    { t: 'box', at: [-145.6,-2,1], size: [3.6,1.4,10], deg: 0, color: 'a2947c' },
    { t: 'box', at: [-145.6,-9,-2.6], size: [2.4,7.2,2], deg: 0, color: 'a2947c' },
    { t: 'box', at: [-145.6,-9,4.6], size: [2.4,7.2,2], deg: 0, color: 'a2947c' },
    { t: 'box', at: [97.6,0,-2.55], size: [1.3,12,0.8], deg: 0, color: '4c3a30' },
    { t: 'box', at: [97.6,12,-2.05], size: [1.15,12,0.72], deg: 0, color: '4c3a30' },
    { t: 'box', at: [97.6,0,4.55], size: [1.3,12,0.8], deg: 0, color: '4c3a30' },
    { t: 'box', at: [97.6,12,4.05], size: [1.15,12,0.72], deg: 0, color: '4c3a30' },
    {
      t: 'rods',
      lines: [
        [[97.6,4.6,-2.87],[97.6,4.6,4.87],0.22],
        [[97.6,8.48,-2.676],[97.6,8.48,4.676],0.22],
        [[97.6,12.36,-2.482],[97.6,12.36,4.482],0.22],
        [[97.6,16.24,-2.288],[97.6,16.24,4.288],0.22],
        [[97.6,20.119999999999997,-2.094],[97.6,20.119999999999997,4.094],0.22],
        [[97.6,24,-1.9],[97.6,24,3.9],0.22]
      ],
      color: '4c3a30',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[97.6,4.6,-2.87],[97.6,8.48,4.676],0.14],
        [[97.6,4.6,4.87],[97.6,8.48,-2.676],0.14],
        [[97.6,8.48,-2.676],[97.6,12.36,4.482],0.14],
        [[97.6,8.48,4.676],[97.6,12.36,-2.482],0.14],
        [[97.6,12.36,-2.482],[97.6,16.24,4.288],0.14],
        [[97.6,12.36,4.482],[97.6,16.24,-2.288],0.14],
        [[97.6,16.24,-2.288],[97.6,20.119999999999997,4.094],0.14],
        [[97.6,16.24,4.288],[97.6,20.119999999999997,-2.094],0.14],
        [[97.6,20.119999999999997,-2.094],[97.6,24,3.9],0.14],
        [[97.6,20.119999999999997,4.094],[97.6,24,-1.9],0.14]
      ],
      color: '4c3a30',
      near: 1
    },
    { t: 'box', at: [97.6,23.6,1], size: [1.4,0.9,6.6], deg: 0, color: '4c3a30' },
    { t: 'box', at: [97.6,-2,1], size: [3.6,1.4,10], deg: 0, color: 'a2947c' },
    { t: 'box', at: [97.6,-9,-2.6], size: [2.4,7.2,2], deg: 0, color: 'a2947c' },
    { t: 'box', at: [97.6,-9,4.6], size: [2.4,7.2,2], deg: 0, color: 'a2947c' },
    {
      t: 'cable',
      from: [-145.6,24,-2.05],
      to: [97.6,24,-2.05],
      sag: 21,
      r: 0.24,
      color: '3a3836',
      hang: { every: 7.5, y: [1.3,1.3], r: 0.04, color: '55504a' }
    },
    { t: 'cable', from: [-145.6,24,-2.05], to: [-180,0,-2.05], r: 0.24, color: '3a3836' },
    { t: 'cable', from: [97.6,24,-2.05], to: [129,0,-2.05], r: 0.24, color: '3a3836' },
    {
      t: 'cable',
      from: [-145.6,24,4.05],
      to: [97.6,24,4.05],
      sag: 21,
      r: 0.24,
      color: '3a3836',
      hang: { every: 7.5, y: [1.3,1.3], r: 0.04, color: '55504a' }
    },
    { t: 'cable', from: [-145.6,24,4.05], to: [-180,0,4.05], r: 0.24, color: '3a3836' },
    { t: 'cable', from: [97.6,24,4.05], to: [129,0,4.05], r: 0.24, color: '3a3836' }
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

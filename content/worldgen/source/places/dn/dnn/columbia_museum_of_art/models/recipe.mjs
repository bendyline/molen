// Columbia Museum of Art: The Columbia Museum of Art on Boyd Plaza: brick wings with pale stone bands and tall windows, and a white square-gridded portal before a glass lobby under a flaring white roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'columbia_museum_of_art',
  title: 'Columbia Museum of Art',
  anchor: [-81.03618714,34.00592478],
  heading: 70.769,
  description: 'The Columbia Museum of Art on Boyd Plaza: brick wings with pale stone bands and tall windows, and a white square-gridded portal before a glass lobby under a flaring white roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[9.31,36.19],[8.99,25.85],[31.7,25.39],[31.33,-5.15],[37.13,-5.22],[36.79,-20.02],[30.21,-19.96],[29.96,-35.78],[-22.26,-34.86],[-21.81,5.94],[-37.4,6.26],[-36.87,30.31],[-35.85,30.4],[-35.7,36.74]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: '9a5443', trim: 'e8e8e4', roof: '8f8d88', base: 'b5aa9a', glass: '2e4248', door: '2a2e30' },
  mat: { wall: 'brick', roof: 'membrane', trim: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 11.4,
      floors: 3,
      face: { style: 'modern', bay: 4.8, w: 1.3, h: 0.68, surround: 'flat', lights: [1,4] },
      base: { h: 1, color: 'b5aa9a' },
      courses: [1,2],
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8, coping: 'd8d4ca' }
    },
    {
      of: { rect: [28.7,-12.6,17.4,15.2,0] },
      h: 13.6,
      floors: 1,
      face: 'blank',
      faces: { "1": { style: 'curtain', bay: 1.6 } },
      roof: { type: 'flat', parapet: 0.3 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'boxes', color: 'b5aa9a', at: [[41.4,0,-19.6,1.1,3.6,1.1,0]] },
    { t: 'boxes', color: 'e8e8e4', at: [[41.4,3.6,-19.6,0.6,9.4,0.6,0],[39.4,13,-19.6,4.4,0.4,0.45,0]] },
    { t: 'boxes', color: 'b5aa9a', at: [[41.4,0,-17,1.1,3.6,1.1,0]] },
    { t: 'boxes', color: 'e8e8e4', at: [[41.4,3.6,-17,0.6,9.4,0.6,0],[39.4,13,-17,4.4,0.4,0.45,0]] },
    { t: 'boxes', color: 'b5aa9a', at: [[41.4,0,-12.6,1.1,3.6,1.1,0]] },
    { t: 'boxes', color: 'e8e8e4', at: [[41.4,3.6,-12.6,0.6,9.4,0.6,0],[39.4,13,-12.6,4.4,0.4,0.45,0]] },
    { t: 'boxes', color: 'b5aa9a', at: [[41.4,0,-8.2,1.1,3.6,1.1,0]] },
    { t: 'boxes', color: 'e8e8e4', at: [[41.4,3.6,-8.2,0.6,9.4,0.6,0],[39.4,13,-8.2,4.4,0.4,0.45,0]] },
    { t: 'boxes', color: 'b5aa9a', at: [[41.4,0,-5.6,1.1,3.6,1.1,0]] },
    { t: 'boxes', color: 'e8e8e4', at: [[41.4,3.6,-5.6,0.6,9.4,0.6,0],[39.4,13,-5.6,4.4,0.4,0.45,0]] },
    { t: 'boxes', color: 'e8e8e4', at: [[41.4,6.6,-12.6,0.7,0.55,14.8,0]] },
    { t: 'boxes', color: 'e8e8e4', at: [[41.4,12.6,-12.6,0.7,0.55,14.8,0]] },
    { t: 'boxes', color: 'e8e8e4', at: [[41.4,9.6,-12.6,0.25,0.25,14.4,0]] },
    { t: 'boxes', color: 'b5aa9a', at: [[38,0,-12.6,0.8,4.6,7,0]] },
    { t: 'boxes', color: '2a2e30', at: [[38.45,0,-12.6,0.1,3.2,5.6,0]] },
    { t: 'boxes', color: 'e8e8e4', at: [[38.5,3.7,-12.6,0.1,0.6,5.4,0]] },
    {
      t: 'sheet',
      color: 'e6e6e2',
      faces: [
        [[36,14,-8],[36,14,-17.2],[43.5,18.4,-20.4],[43.5,18.4,-4.8]],
        [[36,14,-8],[43.5,18.4,-4.8],[36,18.4,-4.8]],
        [[36,14,-17.2],[43.5,18.4,-20.4],[36,18.4,-20.4]],
        [[36,18.45,-4.8],[43.5,18.45,-4.8],[43.5,18.45,-20.4],[36,18.45,-20.4]]
      ]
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

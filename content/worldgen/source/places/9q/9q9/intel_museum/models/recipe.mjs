// Intel Museum: The Intel Museum in the Robert Noyce Building at Intel's Santa Clara headquarters: a large office block of dark blue glass between silver bands and piers, with the museum entrance under a silver canopy on white round columns, the Intel name and a colorful microchip mural in the glazing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'intel_museum',
  title: 'Intel Museum',
  anchor: [-121.96352838,37.38776869],
  heading: -27.493,
  description: 'The Intel Museum in the Robert Noyce Building at Intel\'s Santa Clara headquarters: a large office block of dark blue glass between silver bands and piers, with the museum entrance under a silver canopy on white round columns, the Intel name and a colorful microchip mural in the glazing.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-55.68,45.89],[55.84,45.89],[55.78,-8.96],[-2.8,-8.96],[-2.73,-45.57],[-55.68,-45.57]]}],
  parts: []
};

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'b9bec2', trim: 'd8dade', roof: '8a8e90', base: '7a7e82', glass: '2c4666', door: '24303c' },
  mat: { wall: 'metal_painted', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 20,
      floors: 5,
      face: { style: 'ribbon', h: 0.62, sillAt: 0.22, glass: '2c4666', frame: '8a9298' },
      base: { h: 0.5 },
      cornice: 'band',
      corniceColor: 'd8dade',
      pilasters: { bay: 9.2, w: 0.9, d: 0.35, color: 'd8dade' },
      roof: { type: 'flat', parapet: 0.9 }
    }
  ],
  parts: [
    { t: 'canopy', mass: 0, edge: 2, x: 42, y: 4.5, w: 18, depth: 4.2, thick: 0.9, color: 'b9bec2' },
    { t: 'column', at: [9,-12.9], h: 4.6, r: 0.42, order: 'doric', color: 'e8e8e6' },
    { t: 'column', at: [16.5,-12.9], h: 4.6, r: 0.42, order: 'doric', color: 'e8e8e6' },
    { t: 'column', at: [24,-12.9], h: 4.6, r: 0.42, order: 'doric', color: 'e8e8e6' },
    { t: 'column', at: [31,-12.9], h: 4.6, r: 0.42, order: 'doric', color: 'e8e8e6' },
    { t: 'box', at: [16,0,-9.3], size: [12,4.2,0.18], color: '1c2c48' },
    { t: 'box', at: [16,0.1,-9.45], size: [3.6,3.2,0.12], color: '24303c' },
    { t: 'box', at: [13.6,0.3,-9.52], size: [0.85,0.8,0.05], color: 'd8a430', near: 1 },
    { t: 'box', at: [14.549999999999999,0.3,-9.52], size: [0.85,0.8,0.05], color: 'c86030', near: 1 },
    { t: 'box', at: [15.5,0.3,-9.52], size: [0.85,0.8,0.05], color: '50a070', near: 1 },
    { t: 'box', at: [16.45,0.3,-9.52], size: [0.85,0.8,0.05], color: '3a8ac0', near: 1 },
    { t: 'box', at: [17.4,0.3,-9.52], size: [0.85,0.8,0.05], color: 'e0c860', near: 1 },
    { t: 'box', at: [18.35,0.3,-9.52], size: [0.85,0.8,0.05], color: 'd8a430', near: 1 },
    { t: 'box', at: [13.9,1.2,-9.52], size: [0.85,0.8,0.05], color: 'c86030', near: 1 },
    { t: 'box', at: [14.85,1.2,-9.52], size: [0.85,0.8,0.05], color: '50a070', near: 1 },
    { t: 'box', at: [15.8,1.2,-9.52], size: [0.85,0.8,0.05], color: '3a8ac0', near: 1 },
    { t: 'box', at: [16.75,1.2,-9.52], size: [0.85,0.8,0.05], color: 'e0c860', near: 1 },
    { t: 'box', at: [17.7,1.2,-9.52], size: [0.85,0.8,0.05], color: 'd8a430', near: 1 },
    { t: 'box', at: [18.650000000000002,1.2,-9.52], size: [0.85,0.8,0.05], color: 'c86030', near: 1 },
    { t: 'box', at: [13.6,2.1,-9.52], size: [0.85,0.8,0.05], color: '50a070', near: 1 },
    { t: 'box', at: [14.549999999999999,2.1,-9.52], size: [0.85,0.8,0.05], color: '3a8ac0', near: 1 },
    { t: 'box', at: [15.5,2.1,-9.52], size: [0.85,0.8,0.05], color: 'e0c860', near: 1 },
    { t: 'box', at: [16.45,2.1,-9.52], size: [0.85,0.8,0.05], color: 'd8a430', near: 1 },
    { t: 'box', at: [17.4,2.1,-9.52], size: [0.85,0.8,0.05], color: 'c86030', near: 1 },
    { t: 'box', at: [18.35,2.1,-9.52], size: [0.85,0.8,0.05], color: '50a070', near: 1 },
    { t: 'box', at: [13.9,3,-9.52], size: [0.85,0.8,0.05], color: '3a8ac0', near: 1 },
    { t: 'box', at: [14.85,3,-9.52], size: [0.85,0.8,0.05], color: 'e0c860', near: 1 },
    { t: 'box', at: [15.8,3,-9.52], size: [0.85,0.8,0.05], color: 'd8a430', near: 1 },
    { t: 'box', at: [16.75,3,-9.52], size: [0.85,0.8,0.05], color: 'c86030', near: 1 },
    { t: 'box', at: [17.7,3,-9.52], size: [0.85,0.8,0.05], color: '50a070', near: 1 },
    { t: 'box', at: [18.650000000000002,3,-9.52], size: [0.85,0.8,0.05], color: '3a8ac0', near: 1 },
    { t: 'box', at: [14.2,0,-9.62], size: [0.09,3.35,0.08], color: 'b9bec2' },
    { t: 'box', at: [16,0,-9.62], size: [0.09,3.35,0.08], color: 'b9bec2' },
    { t: 'box', at: [17.8,0,-9.62], size: [0.09,3.35,0.08], color: 'b9bec2' },
    { t: 'box', at: [21.4,0.5,-9.5], size: [2.4,3.2,0.14], color: '1c5a9c' },
    { t: 'sign', at: [21.4,-9.62], deg: 180, y: 2.4, h: 0.7, text: 'INTEL', color: 'ffffff', w: 2.1 },
    { t: 'sign', at: [21.4,-9.62], deg: 180, y: 1.6, h: 0.32, text: 'MUSEUM', color: 'ffffff', w: 2 },
    { t: 'sign', at: [20,-13.4], deg: 180, y: 4.75, h: 0.55, text: 'INTEL MUSEUM', color: '1c5a9c', w: 9 }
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

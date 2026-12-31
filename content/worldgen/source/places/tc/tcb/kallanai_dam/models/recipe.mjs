// Kallanai Dam: Kallanai: a long, low, curving barrage of wide segmental arches between grey-white piers, with a green-banded road on top and small white pavilions. Heights and bay spacing are estimated from the photographs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kallanai_dam',
  title: 'Kallanai Dam',
  anchor: [78.81870759393749,10.830333159341153],
  heading: -71,
  description: 'Kallanai: a long, low, curving barrage of wide segmental arches between grey-white piers, with a green-banded road on top and small white pavilions. Heights and bay spacing are estimated from the photographs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  masses: [
    {
      h: 6,
      floors: 1,
      color: 'c6c5bb',
      face: {
        style: 'arched',
        bay: 12,
        w: 9.4,
        h: 0.72,
        head: 'segment',
        sillAt: 0,
        edge: 0.6,
        lights: [1,1],
        surround: 'arch',
        glass: '3f4440',
        frame: '55584f',
        trim: 'dddcd2'
      },
      pilasters: { bay: 12, w: 2.4, d: 1.6, color: 'bcbbb0', caps: false, under: 0.9 },
      roof: { type: 'flat', parapet: 1.1, coping: true, color: '77736a' },
      cornice: 'band',
      corniceColor: '7fa08c',
      base: false,
      of: {
        ring: [[-177,38.5],[-61.6,7.8],[-1,-4.1],[52.4,9.8],[166,36.5],[166.8,110.9],[174.8,110.7],[173.9,30.2],[54.3,2.1],[-0.8,-12.3],[-63.4,-0.1],[-179,30.7]]
      }
    },
    {
      h: 5,
      floors: 1,
      color: 'c6c5bb',
      face: {
        style: 'arched',
        bay: 12,
        w: 9.4,
        h: 0.72,
        head: 'segment',
        sillAt: 0,
        edge: 0.6,
        lights: [1,1],
        surround: 'arch',
        glass: '3f4440',
        frame: '55584f',
        trim: 'dddcd2'
      },
      pilasters: { bay: 12, w: 2.4, d: 1.6, color: 'bcbbb0', caps: false, under: 0.9 },
      roof: { type: 'flat', parapet: 1.1, coping: true, color: '77736a' },
      cornice: 'band',
      corniceColor: '7fa08c',
      base: false,
      of: {
        ring: [[-302.6,429.7],[-289.8,270.5],[-279.3,200.4],[-287.2,48.3],[-295.1,48.7],[-287.3,199.9],[-297.8,269.6],[-310.6,428.9]]
      }
    },
    {
      of: { circle: [-4.7,-10,4,8] },
      h: 10,
      floors: 2,
      color: 'dad8cc',
      face: { style: 'classical', bay: 2.6, w: 1.1 },
      cornice: 'classical',
      roof: { type: 'dome', rise: 2.4, color: 'd4d2c6' },
      base: false
    },
    {
      of: { circle: [172.5,34.5,3,8] },
      h: 10,
      floors: 2,
      color: 'dad8cc',
      face: { style: 'classical', bay: 2.6, w: 1.1 },
      cornice: 'classical',
      roof: { type: 'dome', rise: 2.4, color: 'd4d2c6' },
      base: false
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[-180.4,25.4],[-64.6,-5.4],[-0.6,-17.9],[55.6,-3.3],[179.4,25.8],[180.2,110.8]],
      h: 0.8,
      thick: 8,
      color: '8f887a'
    }
  ],
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

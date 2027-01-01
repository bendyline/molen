// Fort Pilar: Fort Pilar in Zamboanga City: a square Spanish fort of dark weathered coral stone with angled corner bastions and a small roofed lookout, a pale stone gateway, white red-roofed ranges inside and the open air shrine of Our Lady of the Pillar in a brick niche on the outer east wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_pilar',
  title: 'Fort Pilar',
  anchor: [122.08218603,6.90117399],
  heading: 2,
  description: 'Fort Pilar in Zamboanga City: a square Spanish fort of dark weathered coral stone with angled corner bastions and a small roofed lookout, a pale stone gateway, white red-roofed ranges inside and the open air shrine of Our Lady of the Pillar in a brick niche on the outer east wall.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[14.56,-25.69],[9.02,-40.03],[-29.05,-25.95],[-23.5,-11.32]] },
    { ring: [[-37.91,-7.84],[-23.45,32.58],[-10.85,27.99],[-25.31,-12.43]] },
    { ring: [[30.19,14.09],[40.74,10.46],[25.69,-29.64],[15.44,-26.02]] }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'e2ded2', trim: 'b8b2a2', roof: '93503c', base: '625e54', glass: '2e3438', door: '2a241e' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', base: 'stone_drywall' },
  masses: [
    {
      of: 'plan',
      h: 10.6,
      floors: 2,
      face: { bay: 3.4, w: 1.2, h: 0.55, lights: [2,3], surround: 'flat', trim: 'd8d4c8', frame: '5a4a3c' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 28, over: 0.6 }
    },
    {
      of: 'plan:1',
      h: 9.4,
      floors: 2,
      face: { bay: 3.4, w: 1.2, h: 0.55, lights: [2,3], surround: 'flat', trim: 'd8d4c8', frame: '5a4a3c' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 28, over: 0.6 }
    },
    {
      of: 'plan:2',
      h: 9.4,
      floors: 2,
      face: { bay: 3.4, w: 1.2, h: 0.55, lights: [2,3], surround: 'flat', trim: 'd8d4c8', frame: '5a4a3c' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 28, over: 0.6 }
    }
  ],
  parts: [
    { t: 'wall', path: [[-42,-38],[-42,34]], h: 8, thick: 3.2, color: '625e54' },
    { t: 'wall', path: [[-34,-47],[36,-47]], h: 8, thick: 3.2, color: '625e54' },
    { t: 'wall', path: [[46,-38],[46,33]], h: 8, thick: 3.2, color: '625e54' },
    { t: 'wall', path: [[-33,41],[37,41]], h: 8, thick: 3.2, color: '625e54' },
    {
      t: 'wall',
      path: [[-42,-38],[-47,-39],[-48,-53],[-34,-52],[-33,-47]],
      h: 8.6,
      thick: 2.4,
      color: '57544b',
      crenel: { w: 1.8, gap: 1.1, h: 0.9, t: 0.8 }
    },
    {
      t: 'wall',
      path: [[46,-38],[51,-39],[52,-53],[38,-52],[37,-47]],
      h: 8.6,
      thick: 2.4,
      color: '57544b',
      crenel: { w: 1.8, gap: 1.1, h: 0.9, t: 0.8 }
    },
    {
      t: 'wall',
      path: [[-42,32],[-47,33],[-48,47],[-34,46],[-33,41]],
      h: 8.6,
      thick: 2.4,
      color: '57544b',
      crenel: { w: 1.8, gap: 1.1, h: 0.9, t: 0.8 }
    },
    {
      t: 'wall',
      path: [[46,32],[51,33],[52,47],[38,46],[37,41]],
      h: 8.6,
      thick: 2.4,
      color: '57544b',
      crenel: { w: 1.8, gap: 1.1, h: 0.9, t: 0.8 }
    },
    { t: 'box', at: [50.6,10,-53.4], size: [0.4,2,0.4], color: '7a6a5a', deg: 0, near: 1 },
    { t: 'box', at: [52.4,10,-53.4], size: [0.4,2,0.4], color: '7a6a5a', deg: 0, near: 1 },
    { t: 'box', at: [50.6,10,-51.6], size: [0.4,2,0.4], color: '7a6a5a', deg: 0, near: 1 },
    { t: 'box', at: [52.4,10,-51.6], size: [0.4,2,0.4], color: '7a6a5a', deg: 0, near: 1 },
    { t: 'box', at: [51.5,9.4,-52.5], size: [2.8,0.6,2.8], color: '625e54', deg: 0 },
    { t: 'turned', at: [51.5,-52.5], n: 4, deg: 45, color: '8c4c3a', layers: [[12,2.1],[13.4,0.2]] },
    { t: 'box', at: [2,0,42.6], size: [9,9,0.8], color: 'b8b2a2', deg: 0 },
    { t: 'box', at: [2,0,43.05], size: [3.4,3.6,0.2], color: '28221c', deg: 0 },
    { t: 'box', at: [2,3.6,43.05], size: [2.6,0.9,0.2], color: '28221c', deg: 0 },
    { t: 'box', at: [2,9,42.6], size: [9.6,0.4,1.2], color: 'c8c2b2', deg: 0 },
    { t: 'box', at: [2,9.4,42.6], size: [4,1.6,0.6], color: 'b8b2a2', deg: 0 },
    { t: 'box', at: [2,5.3,43.08], size: [3.6,0.8,0.12], color: '4a3c2c', deg: 0, near: 1 },
    { t: 'box', at: [-1.9,0,43.1], size: [0.6,9,0.4], color: 'a8a292', deg: 0, near: 1 },
    { t: 'box', at: [5.9,0,43.1], size: [0.6,9,0.4], color: 'a8a292', deg: 0, near: 1 },
    { t: 'box', at: [47.9,0,-5], size: [0.8,9.6,8.4], color: 'b8b2a2', deg: 0 },
    { t: 'box', at: [48.35,0.6,-5], size: [0.2,7,5.8], color: '9c5f4a', deg: 0 },
    { t: 'box', at: [48.5,2.2,-5], size: [0.15,2.8,2.2], color: '3b7f8a', deg: 0 },
    { t: 'box', at: [48.62,2.4,-5], size: [0.15,1.9,0.8], color: 'e8e0c8', deg: 0, near: 1 },
    { t: 'box', at: [47.9,9.6,-5], size: [0.7,1.2,4.6], color: 'b8b2a2', deg: 0 },
    {
      t: 'sheet',
      color: 'f0ece0',
      faces: [
        [[48.4,9.2,0.20000000000000018],[48.4,9.898012982251808,0.1529387611932611],[48.4,9.656393103780028,-1.6307708099890217],[48.4,9.2,-1.6]],
        [[48.4,10.357108856572834,0.06962514334548331],[48.4,11.02714908522298,-0.1315786726733661],[48.4,10.394674401876564,-1.8168014398248937],[48.4,9.956571175451469,-1.6852450985817997]],
        [[48.4,11.456195443411302,-0.31496188690742066],[48.4,12.064664303550932,-0.6602190806492265],[48.4,11.073049736937147,-2.162450937347571],[48.4,10.675204712999697,-1.936705849131775]],
        [[48.4,12.442146969665414,-0.934476291166245],[48.4,12.958533291902436,-1.4064742252683033],[48.4,11.65750253701313,-2.65038699344466],[48.4,11.319865326319693,-2.341772959608699]],
        [[48.4,13.265523708833754,-1.7578530303345854],[48.4,13.663933726729702,-2.332923757489287],[48.4,12.118725898246343,-3.2561424568199184],[48.4,11.8582270403913,-2.8801346736803057]],
        [[48.4,13.885038113092579,-2.7438045565886973],[48.4,14.145493884734798,-3.3931116292502734],[48.4,12.43359215540352,-3.949342219125179],[48.4,12.263294150868225,-3.5247952870003023]],
        [[48.4,14.269625143345483,-3.842891143427165],[48.4,14.379066328775242,-4.533875593702145],[48.4,12.586312599583811,-4.695226349728326],[48.4,12.5147549014182,-4.2434288245485305]],
        [[48.4,14.399999999999999,-5],[48.4,14.352938761193261,-5.698012982251808],[48.4,12.569229190010978,-5.456393103780028],[48.4,12.6,-5]],
        [[48.4,14.269625143345483,-6.157108856572835],[48.4,14.068421327326632,-6.827149085222982],[48.4,12.383198560175106,-6.194674401876565],[48.4,12.5147549014182,-5.756571175451469]],
        [[48.4,13.885038113092579,-7.256195443411302],[48.4,13.539780919350772,-7.864664303550933],[48.4,12.037549062652428,-6.873049736937148],[48.4,12.263294150868225,-6.475204712999697]],
        [[48.4,13.265523708833754,-8.242146969665415],[48.4,12.793525774731698,-8.758533291902435],[48.4,11.54961300655534,-7.45750253701313],[48.4,11.8582270403913,-7.119865326319694]],
        [[48.4,12.442146969665416,-9.065523708833753],[48.4,11.867076242510713,-9.463933726729703],[48.4,10.94385754318008,-7.918725898246345],[48.4,11.319865326319695,-7.6582270403913]],
        [[48.4,11.456195443411302,-9.68503811309258],[48.4,10.806888370749729,-9.945493884734798],[48.4,10.250657780874823,-8.233592155403521],[48.4,10.675204712999697,-8.063294150868224]],
        [[48.4,10.357108856572832,-10.069625143345483],[48.4,9.666124406297854,-10.179066328775242],[48.4,9.504773650271673,-8.386312599583812],[48.4,9.956571175451467,-8.314754901418201]]
      ]
    },
    { t: 'turned', at: [48,-5], n: 8, color: 'c8a23c', layers: [[10.8,0.5],[11.6,0.8],[12.2,0.3],[12.7,0.08]] },
    { t: 'box', at: [50,0,-5], size: [3.4,0.5,11], color: 'cfc8b6', deg: 0 },
    { t: 'box', at: [49.6,0.5,-5], size: [1.8,0.9,3.4], color: 'e8e4da', deg: 0 },
    {
      t: 'rods',
      color: 'd8d8d8',
      lines: [[[-1,7.9,39.4],[-1,16,39.4],0.08],[[2,7.9,39.4],[2,17,39.4],0.08],[[5,7.9,39.4],[5,16,39.4],0.08]],
      near: 1
    },
    { t: 'box', at: [3,15.6,39.4], size: [1.9,1.2,0.08], color: 'a83838', deg: 0, near: 1 }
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

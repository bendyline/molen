// Tryon Palace: Red-brick Georgian house with a pedimented three-bay centre, hipped dark roof and tall paired chimneys, joined by curved white colonnades to two brick service wings around a circular forecourt.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tryon_palace',
  title: 'Tryon Palace',
  anchor: [-77.04423002,35.10580569],
  heading: -2.291,
  description: 'Red-brick Georgian house with a pedimented three-bay centre, hipped dark roof and tall paired chimneys, joined by curved white colonnades to two brick service wings around a circular forecourt.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-12.61,8.87],[12.06,9.37],[12.57,-9.43],[-12.1,-9.93]]}], parts: [] };

const design = {
  front: 2,
  tone: { wall: '9a5241', trim: 'eee8dc', roof: '4b4c50', base: '8a4636', glass: '39444e', door: 'e9e3d4' },
  mat: { wall: 'brick', roof: 'slate', trim: 'plaster_lime' },
  masses: [
    {
      of: 'plan',
      h: 10.2,
      floors: [1.9,4.2,3.9],
      face: {
        style: 'georgian',
        bay: 2.75,
        w: 1.15,
        h: 0.62,
        surround: 'lintel',
        rows: { "0": { h: 0.55, surround: 'none', w: 1 } }
      },
      base: { h: 1.6 },
      courses: [1],
      cornice: 'classical',
      dentils: true,
      roof: { type: 'hip', pitch: 27, over: 0.35 }
    },
    {
      of: { rect: [0,-9.6,8.6,1,0] },
      h: 10.21,
      floors: [1.9,4.2,3.9],
      face: { style: 'georgian', bay: 2.75, w: 1.15, surround: 'lintel' },
      cornice: 'classical',
      y: 0.02,
      roof: { type: 'gable', dir: 90, pitch: 24, over: 0.3, verge: 'board', gableColor: '9a5241' }
    },
    {
      of: { rect: [28.2,-29,13.4,13.4,0] },
      h: 7,
      floors: 2,
      face: { style: 'georgian', bay: 2.6, w: 1.1 },
      base: { h: 0.5 },
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'hip', pitch: 30, over: 0.4 }
    },
    {
      of: { rect: [-31.8,-30,13.4,13.4,0] },
      h: 7,
      floors: 2,
      face: { style: 'georgian', bay: 2.6, w: 1.1 },
      base: { h: 0.5 },
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'hip', pitch: 30, over: 0.4 }
    },
    {
      of: {
        ring: [[12.542191910281959,-0.019681426653716638],[16.66854175521199,-0.7002713882066616],[20.35631910897784,-2.016932647857797],[23.463919185385894,-3.981251551195019],[25.93534351957835,-6.588959050260826],[27.724604981303106,-9.79249451021812],[28.829171610631366,-13.535021381536671],[29.275957734935847,-17.787097249335396],[29.09888190008709,-22.457905522977722],[26.101118099912913,-22.342094477022275],[26.277167265064154,-17.8722777506646],[25.88332838936864,-14.102478618463328],[24.953520018696896,-10.94188048978188],[23.514656480421653,-8.361040949739174],[21.56420581461411,-6.303123448804982],[19.056180891022162,-4.7205673521422025],[15.934583244788008,-3.609103611793339],[12.057808089718042,-2.9803185733462834]]
      },
      y: 3.1,
      h: 0.45,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      color: 'eee8dc',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.2 },
      base: false
    },
    {
      of: {
        ring: [[-12.061258827755426,-2.9808790135170686],[-16.004707898836262,-3.6117737950610453],[-19.33193071253305,-4.738303635124757],[-22.17482015374318,-6.361528605810508],[-24.56773066370497,-8.48690642694904],[-26.538316631699285,-11.140792278849002],[-28.093248465068413,-14.355960806531545],[-29.22163181994047,-18.15497026213995],[-29.917979534422184,-22.63154986419455],[-32.88202046557782,-22.168450135805447],[-32.150243180059526,-17.504404737860046],[-30.894251534931584,-13.281539193468454],[-29.108558368300717,-9.593582721150998],[-26.782269336295023,-6.463093573050958],[-23.922054846256817,-3.9228463941894924],[-20.555569287466945,-1.9991963648752427],[-16.717167101163742,-0.6976012049389548],[-12.538741172244576,-0.019120986482931368]]
      },
      y: 3.1,
      h: 0.45,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      color: 'eee8dc',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.2 },
      base: false
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 2, y: 1.6, w: 1.5, h: 2.9, hood: 'pediment' },
    { t: 'steps', mass: 1, edge: 2, n: 8, w: 3.4, h: 1.6, out: 3 },
    { t: 'relief', mass: 1, edge: 2, y: 11, w: 2.4, h: 0.9, d: 0.34, color: 'e9e3d4' },
    {
      t: 'chimneys',
      at: [[-5.6,0,15.6,1.1,1.9],[5.6,0,15.6,1.1,1.9],[-10,0,15.2,0.9,1.6],[10,0,15.2,0.9,1.6]],
      color: '8d4838'
    },
    { t: 'column', at: [12.106246471774435,-2.6842548586770265], h: 3.1, r: 0.17, color: 'eee8dc' },
    { t: 'column', at: [16.007979095830407,-3.318220389434671], h: 3.1, r: 0.17, color: 'eee8dc' },
    { t: 'column', at: [19.18619471281773,-4.450203881713762], h: 3.1, r: 0.17, color: 'eee8dc' },
    { t: 'column', at: [21.754177151691287,-6.070936259043986], h: 3.1, r: 0.17, color: 'eee8dc' },
    { t: 'column', at: [23.756725184337323,-8.183832759791338], h: 3.1, r: 0.17, color: 'eee8dc' },
    { t: 'column', at: [25.230628514957516,-10.826941891825504], h: 3.1, r: 0.17, color: 'eee8dc' },
    { t: 'column', at: [26.177912711494912,-14.045732894770662], h: 3.1, r: 0.17, color: 'eee8dc' },
    { t: 'column', at: [26.577046312051323,-17.86375970053168], h: 3.1, r: 0.17, color: 'eee8dc' },
    { t: 'column', at: [26.400894479930333,-22.35367558161782], h: 3.1, r: 0.17, color: 'eee8dc' },
    {
      t: 'wall',
      path: [[12.501826591901631,-0.26640118887809705],[16.60737854600999,-0.9426740735055512],[20.247974257481534,-2.2422355398814977],[23.30560973782158,-4.174740875995849],[25.733619599648623,-6.736632541884022],[27.493681234419256,-9.888276675181768],[28.58368467552614,-13.582309484613893],[29.026058529113207,-17.794195624446164],[28.849068250072573,-22.448254602481434]],
      thick: 0.3,
      h: 3.1,
      color: '9a5241'
    },
    { t: 'column', at: [-12.10900706220434,-2.684703210813655], h: 3.1, r: 0.17, color: 'eee8dc' },
    { t: 'column', at: [-16.07595381906901,-3.3203565360488363], h: 3.1, r: 0.17, color: 'eee8dc' },
    { t: 'column', at: [-19.45429457002644,-4.464392908099805], h: 3.1, r: 0.17, color: 'eee8dc' },
    { t: 'column', at: [-22.349543622994542,-6.117660384648406], h: 3.1, r: 0.17, color: 'eee8dc' },
    { t: 'column', at: [-24.78918453096398,-8.284525141559232], h: 3.1, r: 0.17, color: 'eee8dc' },
    { t: 'column', at: [-26.795340805359427,-10.986071323079202], h: 3.1, r: 0.17, color: 'eee8dc' },
    { t: 'column', at: [-28.37334877205473,-14.248518645225236], h: 3.1, r: 0.17, color: 'eee8dc' },
    { t: 'column', at: [-29.514492955952374,-18.08991370971196], h: 3.1, r: 0.17, color: 'eee8dc' },
    { t: 'column', at: [-30.214383627537746,-22.585239891355638], h: 3.1, r: 0.17, color: 'eee8dc' },
    {
      t: 'wall',
      path: [[-12.49895097687048,-0.2659341554024428],[-16.657795500969783,-0.9404489207824624],[-20.453599406222455,-2.227455304062702],[-23.776451955214014,-4.126069911824577],[-26.59772444691252,-6.631744644209132],[-28.894371556917264,-9.722516850959165],[-30.660834612442986,-13.371074327890378],[-31.90619223338294,-17.55861853155004],[-32.63501705464818,-22.207041779837873]],
      thick: 0.3,
      h: 3.1,
      color: '9a5241'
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

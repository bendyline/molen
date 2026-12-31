// Libyco-Punic Mausoleum of Dougga: The 21 m Numidian tomb tower at Dougga: five steps, a tall square storey with corner pilasters, a storey with engaged columns under a flaring cornice, a small top storey and a pyramid crowned by a lion.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'libyco_punic_mausoleum_of_dougga',
  title: 'Libyco-Punic Mausoleum of Dougga',
  anchor: [9.22017767,36.42016525],
  heading: -4,
  description: 'The 21 m Numidian tomb tower at Dougga: five steps, a tall square storey with corner pilasters, a storey with engaged columns under a flaring cornice, a small top storey and a pyramid crowned by a lion.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  masses: [],
  parts: [
    { t: 'turned', at: [0,0], layers: [[0,6.92958],[0.5,6.92958]], color: 'bd9d6c', slot: 'trim', n: 4, deg: 39.7 },
    {
      t: 'turned',
      at: [0,0],
      layers: [[0.5,6.540674999999999],[1,6.540674999999999]],
      color: 'cbae7d',
      slot: 'trim',
      n: 4,
      deg: 39.7
    },
    { t: 'turned', at: [0,0], layers: [[1,6.15177],[1.5,6.15177]], color: 'bd9d6c', slot: 'trim', n: 4, deg: 39.7 },
    { t: 'turned', at: [0,0], layers: [[1.5,5.762865],[2,5.762865]], color: 'cbae7d', slot: 'trim', n: 4, deg: 39.7 },
    { t: 'turned', at: [0,0], layers: [[2,5.37396],[2.5,5.37396]], color: 'bd9d6c', slot: 'trim', n: 4, deg: 39.7 },
    { t: 'turned', at: [0,0], layers: [[2.5,4.80828],[7.2,4.80828]], color: 'bd9d6c', slot: 'trim', n: 4, deg: 39.7 },
    {
      t: 'turned',
      at: [0,0],
      layers: [[7.2,4.9497],[7.5,5.161829999999999]],
      color: 'cbae7d',
      slot: 'trim',
      n: 4,
      deg: 39.7
    },
    {
      t: 'box',
      at: [-2.8224728019631242,2.5,3.676431324284248],
      size: [0.55,4.7,0.16],
      color: 'cbae7d',
      slot: 'trim',
      deg: -5.3,
      near: 1
    },
    {
      t: 'box',
      at: [3.4505927965997425,2.5,3.0944966233709104],
      size: [0.55,4.7,0.16],
      color: 'cbae7d',
      slot: 'trim',
      deg: -5.3,
      near: 1
    },
    {
      t: 'box',
      at: [-3.6764313242842483,2.5,-2.822472801963124],
      size: [0.55,4.7,0.16],
      color: 'cbae7d',
      slot: 'trim',
      deg: 84.7,
      near: 1
    },
    {
      t: 'box',
      at: [-3.09449662337091,2.5,3.450592796599743],
      size: [0.55,4.7,0.16],
      color: 'cbae7d',
      slot: 'trim',
      deg: 84.7,
      near: 1
    },
    {
      t: 'box',
      at: [2.8224728019631233,2.5,-3.6764313242842483],
      size: [0.55,4.7,0.16],
      color: 'cbae7d',
      slot: 'trim',
      deg: 174.7,
      near: 1
    },
    {
      t: 'box',
      at: [-3.4505927965997434,2.5,-3.09449662337091],
      size: [0.55,4.7,0.16],
      color: 'cbae7d',
      slot: 'trim',
      deg: 174.7,
      near: 1
    },
    {
      t: 'box',
      at: [3.67643132428425,2.5,2.822472801963122],
      size: [0.55,4.7,0.16],
      color: 'cbae7d',
      slot: 'trim',
      deg: 264.7,
      near: 1
    },
    {
      t: 'box',
      at: [3.094496623370908,2.5,-3.4505927965997447],
      size: [0.55,4.7,0.16],
      color: 'cbae7d',
      slot: 'trim',
      deg: 264.7,
      near: 1
    },
    {
      t: 'box',
      at: [0.3159074090672406,3.4,3.405378467791271],
      size: [0.9,1.1,0.08],
      color: '4a4034',
      slot: 'trim',
      deg: -5.3,
      near: 1
    },
    { t: 'turned', at: [0,0], layers: [[7.5,4.66686],[7.95,4.66686]], color: 'bd9d6c', slot: 'trim', n: 4, deg: 39.7 },
    {
      t: 'turned',
      at: [0,0],
      layers: [[7.95,4.3133099999999995],[8.4,4.3133099999999995]],
      color: 'cbae7d',
      slot: 'trim',
      n: 4,
      deg: 39.7
    },
    {
      t: 'turned',
      at: [0,0],
      layers: [[8.4,3.9597599999999993],[8.85,3.9597599999999993]],
      color: 'bd9d6c',
      slot: 'trim',
      n: 4,
      deg: 39.7
    },
    {
      t: 'turned',
      at: [0,0],
      layers: [[8.85,3.3233699999999997],[13,3.3233699999999997]],
      color: 'bd9d6c',
      slot: 'trim',
      n: 4,
      deg: 39.7
    },
    {
      t: 'column',
      at: [-1.970752337883264,2.5730400740617405],
      y: 8.85,
      h: 3.85,
      r: 0.22,
      order: 'ionic',
      color: 'cbae7d',
      deg: -5.3,
      near: 1
    },
    {
      t: 'column',
      at: [-0.5269515255156201,2.4391027222642263],
      y: 8.85,
      h: 3.85,
      r: 0.22,
      order: 'ionic',
      color: 'cbae7d',
      deg: -5.3,
      near: 1
    },
    {
      t: 'column',
      at: [0.966635521761253,2.300546841094384],
      y: 8.85,
      h: 3.85,
      r: 0.22,
      order: 'ionic',
      color: 'cbae7d',
      deg: -5.3,
      near: 1
    },
    {
      t: 'column',
      at: [2.4104363341288972,2.16660948929687],
      y: 8.85,
      h: 3.85,
      r: 0.22,
      order: 'ionic',
      color: 'cbae7d',
      deg: -5.3,
      near: 1
    },
    {
      t: 'box',
      at: [0.2179945863738853,9.6,2.3499102877156135],
      size: [0.8,1.9,0.06],
      color: '9d8158',
      slot: 'trim',
      deg: -5.3,
      near: 1
    },
    {
      t: 'column',
      at: [-2.573040074061741,-1.9707523378832639],
      y: 8.85,
      h: 3.85,
      r: 0.22,
      order: 'ionic',
      color: 'cbae7d',
      deg: 84.7,
      near: 1
    },
    {
      t: 'column',
      at: [-2.4391027222642263,-0.5269515255156199],
      y: 8.85,
      h: 3.85,
      r: 0.22,
      order: 'ionic',
      color: 'cbae7d',
      deg: 84.7,
      near: 1
    },
    {
      t: 'column',
      at: [-2.300546841094384,0.9666355217612532],
      y: 8.85,
      h: 3.85,
      r: 0.22,
      order: 'ionic',
      color: 'cbae7d',
      deg: 84.7,
      near: 1
    },
    {
      t: 'column',
      at: [-2.1666094892968695,2.4104363341288972],
      y: 8.85,
      h: 3.85,
      r: 0.22,
      order: 'ionic',
      color: 'cbae7d',
      deg: 84.7,
      near: 1
    },
    {
      t: 'box',
      at: [-2.3499102877156135,9.6,0.2179945863738855],
      size: [0.8,1.9,0.06],
      color: '9d8158',
      slot: 'trim',
      deg: 84.7,
      near: 1
    },
    {
      t: 'column',
      at: [1.9707523378832639,-2.573040074061741],
      y: 8.85,
      h: 3.85,
      r: 0.22,
      order: 'ionic',
      color: 'cbae7d',
      deg: 174.7,
      near: 1
    },
    {
      t: 'column',
      at: [0.5269515255156196,-2.4391027222642263],
      y: 8.85,
      h: 3.85,
      r: 0.22,
      order: 'ionic',
      color: 'cbae7d',
      deg: 174.7,
      near: 1
    },
    {
      t: 'column',
      at: [-0.9666355217612534,-2.300546841094384],
      y: 8.85,
      h: 3.85,
      r: 0.22,
      order: 'ionic',
      color: 'cbae7d',
      deg: 174.7,
      near: 1
    },
    {
      t: 'column',
      at: [-2.4104363341288977,-2.1666094892968695],
      y: 8.85,
      h: 3.85,
      r: 0.22,
      order: 'ionic',
      color: 'cbae7d',
      deg: 174.7,
      near: 1
    },
    {
      t: 'box',
      at: [-0.21799458637388566,9.6,-2.3499102877156135],
      size: [0.8,1.9,0.06],
      color: '9d8158',
      slot: 'trim',
      deg: 174.7,
      near: 1
    },
    {
      t: 'column',
      at: [2.5730400740617423,1.9707523378832625],
      y: 8.85,
      h: 3.85,
      r: 0.22,
      order: 'ionic',
      color: 'cbae7d',
      deg: 264.7,
      near: 1
    },
    {
      t: 'column',
      at: [2.4391027222642268,0.5269515255156185],
      y: 8.85,
      h: 3.85,
      r: 0.22,
      order: 'ionic',
      color: 'cbae7d',
      deg: 264.7,
      near: 1
    },
    {
      t: 'column',
      at: [2.3005468410943837,-0.9666355217612546],
      y: 8.85,
      h: 3.85,
      r: 0.22,
      order: 'ionic',
      color: 'cbae7d',
      deg: 264.7,
      near: 1
    },
    {
      t: 'column',
      at: [2.166609489296868,-2.4104363341288986],
      y: 8.85,
      h: 3.85,
      r: 0.22,
      order: 'ionic',
      color: 'cbae7d',
      deg: 264.7,
      near: 1
    },
    {
      t: 'box',
      at: [2.3499102877156135,9.6,-0.21799458637388683],
      size: [0.8,1.9,0.06],
      color: '9d8158',
      slot: 'trim',
      deg: 264.7,
      near: 1
    },
    {
      t: 'turned',
      at: [0,0],
      layers: [[13,3.7476299999999996],[13.5,3.7476299999999996]],
      color: 'cbae7d',
      slot: 'trim',
      n: 4,
      deg: 39.7
    },
    { t: 'turned', at: [0,0], layers: [[13.5,3.67692],[14.3,4.38402]], color: 'bd9d6c', slot: 'trim', n: 4, deg: 39.7 },
    { t: 'turned', at: [0,0], layers: [[14.3,4.45473],[14.55,4.45473]], color: 'cbae7d', slot: 'trim', n: 4, deg: 39.7 },
    { t: 'turned', at: [0,0], layers: [[14.55,3.67692],[15,3.67692]], color: 'bd9d6c', slot: 'trim', n: 4, deg: 39.7 },
    { t: 'turned', at: [0,0], layers: [[15,3.11124],[15.45,3.11124]], color: 'cbae7d', slot: 'trim', n: 4, deg: 39.7 },
    { t: 'turned', at: [0,0], layers: [[15.45,2.47485],[17.9,2.40414]], color: 'bd9d6c', slot: 'trim', n: 4, deg: 39.7 },
    {
      t: 'box',
      at: [-1.354624130832479,15.45,1.8530497737962548],
      size: [0.32,2.45,0.1],
      color: 'cbae7d',
      slot: 'trim',
      deg: -5.3,
      near: 1
    },
    {
      t: 'box',
      at: [1.6723789516486507,15.45,1.5722431879587078],
      size: [0.32,2.45,0.1],
      color: 'cbae7d',
      slot: 'trim',
      deg: -5.3,
      near: 1
    },
    {
      t: 'box',
      at: [0.16164852803148275,16.1,1.7425182218230186],
      size: [1.7,0.55,0.1],
      color: '9d8158',
      slot: 'trim',
      deg: -5.3,
      near: 1
    },
    {
      t: 'box',
      at: [-0.43116776150693836,16.45,1.8477268092001846],
      size: [0.2,0.55,0.1],
      color: 'cbae7d',
      slot: 'trim',
      deg: -5.3,
      near: 1
    },
    {
      t: 'box',
      at: [-0.03287788223310553,16.45,1.81077857422156],
      size: [0.2,0.55,0.1],
      color: 'cbae7d',
      slot: 'trim',
      deg: -5.3,
      near: 1
    },
    {
      t: 'box',
      at: [0.36541199704072735,16.45,1.7738303392429353],
      size: [0.2,0.55,0.1],
      color: 'cbae7d',
      slot: 'trim',
      deg: -5.3,
      near: 1
    },
    {
      t: 'box',
      at: [0.7637018763145603,16.45,1.7368821042643108],
      size: [0.2,0.55,0.1],
      color: 'cbae7d',
      slot: 'trim',
      deg: -5.3,
      near: 1
    },
    {
      t: 'box',
      at: [-0.3813815265977093,15.8,1.8431082798278566],
      size: [0.45,0.45,0.08],
      color: 'cbae7d',
      slot: 'trim',
      deg: -5.3,
      near: 1
    },
    {
      t: 'box',
      at: [0.713915641405331,15.8,1.7415006336366388],
      size: [0.45,0.45,0.08],
      color: 'cbae7d',
      slot: 'trim',
      deg: -5.3,
      near: 1
    },
    {
      t: 'statue',
      kind: 'horse',
      at: [2.5026191569516305,2.077714454697447],
      y: 14.55,
      h: 0.95,
      deg: 39.7,
      pedestal: [0,0],
      color: '9d8158',
      detail: 0.4,
      near: 1
    },
    {
      t: 'statue',
      kind: 'angel',
      at: [1.7953572212913869,1.4905342827177337],
      y: 18.3,
      h: 0.9,
      deg: 39.7,
      pedestal: [0,0],
      wings: true,
      wear: 'robe',
      color: 'cbae7d',
      detail: 0.4,
      near: 1
    },
    {
      t: 'box',
      at: [-1.853049773796255,15.45,-1.3546241308324787],
      size: [0.32,2.45,0.1],
      color: 'cbae7d',
      slot: 'trim',
      deg: 84.7,
      near: 1
    },
    {
      t: 'box',
      at: [-1.5722431879587075,15.45,1.672378951648651],
      size: [0.32,2.45,0.1],
      color: 'cbae7d',
      slot: 'trim',
      deg: 84.7,
      near: 1
    },
    {
      t: 'box',
      at: [-1.7425182218230186,16.1,0.16164852803148289],
      size: [1.7,0.55,0.1],
      color: '9d8158',
      slot: 'trim',
      deg: 84.7,
      near: 1
    },
    {
      t: 'box',
      at: [-1.8477268092001846,16.45,-0.43116776150693825],
      size: [0.2,0.55,0.1],
      color: 'cbae7d',
      slot: 'trim',
      deg: 84.7,
      near: 1
    },
    {
      t: 'box',
      at: [-1.81077857422156,16.45,-0.03287788223310539],
      size: [0.2,0.55,0.1],
      color: 'cbae7d',
      slot: 'trim',
      deg: 84.7,
      near: 1
    },
    {
      t: 'box',
      at: [-1.7738303392429353,16.45,0.36541199704072747],
      size: [0.2,0.55,0.1],
      color: 'cbae7d',
      slot: 'trim',
      deg: 84.7,
      near: 1
    },
    {
      t: 'box',
      at: [-1.7368821042643108,16.45,0.7637018763145604],
      size: [0.2,0.55,0.1],
      color: 'cbae7d',
      slot: 'trim',
      deg: 84.7,
      near: 1
    },
    {
      t: 'box',
      at: [-1.8431082798278566,15.8,-0.3813815265977092],
      size: [0.45,0.45,0.08],
      color: 'cbae7d',
      slot: 'trim',
      deg: 84.7,
      near: 1
    },
    {
      t: 'box',
      at: [-1.7415006336366388,15.8,0.7139156414053311],
      size: [0.45,0.45,0.08],
      color: 'cbae7d',
      slot: 'trim',
      deg: 84.7,
      near: 1
    },
    {
      t: 'statue',
      kind: 'horse',
      at: [-2.077714454697447,2.5026191569516305],
      y: 14.55,
      h: 0.95,
      deg: 129.7,
      pedestal: [0,0],
      color: '9d8158',
      detail: 0.4,
      near: 1
    },
    {
      t: 'statue',
      kind: 'angel',
      at: [-1.4905342827177335,1.795357221291387],
      y: 18.3,
      h: 0.9,
      deg: 129.7,
      pedestal: [0,0],
      wings: true,
      wear: 'robe',
      color: 'cbae7d',
      detail: 0.4,
      near: 1
    },
    {
      t: 'box',
      at: [1.3546241308324787,15.45,-1.853049773796255],
      size: [0.32,2.45,0.1],
      color: 'cbae7d',
      slot: 'trim',
      deg: 174.7,
      near: 1
    },
    {
      t: 'box',
      at: [-1.672378951648651,15.45,-1.5722431879587075],
      size: [0.32,2.45,0.1],
      color: 'cbae7d',
      slot: 'trim',
      deg: 174.7,
      near: 1
    },
    {
      t: 'box',
      at: [-0.16164852803148302,16.1,-1.7425182218230186],
      size: [1.7,0.55,0.1],
      color: '9d8158',
      slot: 'trim',
      deg: 174.7,
      near: 1
    },
    {
      t: 'box',
      at: [0.43116776150693814,16.45,-1.8477268092001848],
      size: [0.2,0.55,0.1],
      color: 'cbae7d',
      slot: 'trim',
      deg: 174.7,
      near: 1
    },
    {
      t: 'box',
      at: [0.03287788223310528,16.45,-1.81077857422156],
      size: [0.2,0.55,0.1],
      color: 'cbae7d',
      slot: 'trim',
      deg: 174.7,
      near: 1
    },
    {
      t: 'box',
      at: [-0.3654119970407276,16.45,-1.7738303392429353],
      size: [0.2,0.55,0.1],
      color: 'cbae7d',
      slot: 'trim',
      deg: 174.7,
      near: 1
    },
    {
      t: 'box',
      at: [-0.7637018763145605,16.45,-1.7368821042643106],
      size: [0.2,0.55,0.1],
      color: 'cbae7d',
      slot: 'trim',
      deg: 174.7,
      near: 1
    },
    {
      t: 'box',
      at: [0.3813815265977091,15.8,-1.8431082798278566],
      size: [0.45,0.45,0.08],
      color: 'cbae7d',
      slot: 'trim',
      deg: 174.7,
      near: 1
    },
    {
      t: 'box',
      at: [-0.7139156414053313,15.8,-1.7415006336366388],
      size: [0.45,0.45,0.08],
      color: 'cbae7d',
      slot: 'trim',
      deg: 174.7,
      near: 1
    },
    {
      t: 'statue',
      kind: 'horse',
      at: [-2.5026191569516305,-2.077714454697447],
      y: 14.55,
      h: 0.95,
      deg: 219.7,
      pedestal: [0,0],
      color: '9d8158',
      detail: 0.4,
      near: 1
    },
    {
      t: 'statue',
      kind: 'angel',
      at: [-1.795357221291387,-1.4905342827177335],
      y: 18.3,
      h: 0.9,
      deg: 219.7,
      pedestal: [0,0],
      wings: true,
      wear: 'robe',
      color: 'cbae7d',
      detail: 0.4,
      near: 1
    },
    {
      t: 'box',
      at: [1.853049773796256,15.45,1.3546241308324778],
      size: [0.32,2.45,0.1],
      color: 'cbae7d',
      slot: 'trim',
      deg: 264.7,
      near: 1
    },
    {
      t: 'box',
      at: [1.5722431879587067,15.45,-1.6723789516486518],
      size: [0.32,2.45,0.1],
      color: 'cbae7d',
      slot: 'trim',
      deg: 264.7,
      near: 1
    },
    {
      t: 'box',
      at: [1.7425182218230186,16.1,-0.16164852803148388],
      size: [1.7,0.55,0.1],
      color: '9d8158',
      slot: 'trim',
      deg: 264.7,
      near: 1
    },
    {
      t: 'box',
      at: [1.847726809200185,16.45,0.43116776150693725],
      size: [0.2,0.55,0.1],
      color: 'cbae7d',
      slot: 'trim',
      deg: 264.7,
      near: 1
    },
    {
      t: 'box',
      at: [1.81077857422156,16.45,0.032877882233104366],
      size: [0.2,0.55,0.1],
      color: 'cbae7d',
      slot: 'trim',
      deg: 264.7,
      near: 1
    },
    {
      t: 'box',
      at: [1.7738303392429353,16.45,-0.36541199704072846],
      size: [0.2,0.55,0.1],
      color: 'cbae7d',
      slot: 'trim',
      deg: 264.7,
      near: 1
    },
    {
      t: 'box',
      at: [1.7368821042643103,16.45,-0.7637018763145614],
      size: [0.2,0.55,0.1],
      color: 'cbae7d',
      slot: 'trim',
      deg: 264.7,
      near: 1
    },
    {
      t: 'box',
      at: [1.8431082798278569,15.8,0.3813815265977082],
      size: [0.45,0.45,0.08],
      color: 'cbae7d',
      slot: 'trim',
      deg: 264.7,
      near: 1
    },
    {
      t: 'box',
      at: [1.7415006336366385,15.8,-0.7139156414053321],
      size: [0.45,0.45,0.08],
      color: 'cbae7d',
      slot: 'trim',
      deg: 264.7,
      near: 1
    },
    {
      t: 'statue',
      kind: 'horse',
      at: [2.0777144546974458,-2.502619156951632],
      y: 14.55,
      h: 0.95,
      deg: 309.7,
      pedestal: [0,0],
      color: '9d8158',
      detail: 0.4,
      near: 1
    },
    {
      t: 'statue',
      kind: 'angel',
      at: [1.4905342827177326,-1.795357221291388],
      y: 18.3,
      h: 0.9,
      deg: 309.7,
      pedestal: [0,0],
      wings: true,
      wear: 'robe',
      color: 'cbae7d',
      detail: 0.4,
      near: 1
    },
    {
      t: 'turned',
      at: [0,0],
      layers: [[17.9,2.61627],[18.3,2.8991099999999994]],
      color: 'cbae7d',
      slot: 'trim',
      n: 4,
      deg: 39.7
    },
    { t: 'turned', at: [0,0], layers: [[18.3,2.33343],[21,0.318195]], color: 'bd9d6c', slot: 'trim', n: 4, deg: 39.7 },
    { t: 'box', at: [0,21,0], size: [0.55,0.15,0.55], color: 'cbae7d', slot: 'trim', deg: -5.3 },
    {
      t: 'statue',
      kind: 'lion',
      pose: 'sit',
      at: [0,0],
      y: 21.15,
      h: 0.95,
      deg: -5.3,
      pedestal: [0,0],
      color: 'cbae7d',
      detail: 0.6
    }
  ],
  deg: -5.3,
  tone: { wall: 'bd9d6c', trim: 'cbae7d', base: '9d8158' },
  mat: { wall: 'stone_limestone', trim: 'stone_limestone', base: 'stone_limestone' },
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

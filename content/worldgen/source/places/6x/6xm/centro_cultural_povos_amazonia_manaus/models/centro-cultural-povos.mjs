/** Main pavilion at the Centro Cultural dos Povos da Amazônia. Units are metres. */
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { approach, outline, rim, stairFloor } from './site-outline.mjs';

export const surfaces = {
  roof: { slot: 'roof', graph: 'metal_painted', metallic: 0.25, roughness: 0.71 },
  frame: { slot: 'trim', graph: 'metal_painted', metallic: 0.35, roughness: 0.65 },
  deck: { slot: 'trim', graph: 'concrete_panel', roughness: 0.91 },
  walls: { slot: 'wall', graph: 'concrete_plain', roughness: 0.88 },
  base: { slot: 'foundation', graph: 'concrete_boardformed', roughness: 0.93 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.2, roughness: 0.4 },
};
const green = rgb('367658');
const sage = rgb('508269');
const darkerGreen = rgb('326750');
const jade = rgb('286745');
const red = rgb('98463b');
const darkRed = rgb('722f2d');
const sand = rgb('bcb098');
const concrete = rgb('b5aa97');
const shade = rgb('726b60');
const dark = rgb('4e5551');
const glass = rgb('526e68');
const silver = rgb('aab0a3');
const pale = rgb('e6dfb3');

const floor = approach.platform;
const eave = 8.95;
const roofRidge = 11.88;
const xMin = -76.60;
const xMax = 76.66;
const front = 21;
const rear = -21.12;

function deck(out) {
  const [a, b, c, d] = outline.map(([x, z]) => [x, floor, z]);
  quad4(out, 'deck', d, c, b, a, concrete);
  const skirt = rim;
  for (let i = 0; i < skirt.length; i++) {
    const lower = skirt[i];
    const next = skirt[(i + 1) % skirt.length];
    const A = [lower[0], floor, lower[2]];
    const B = [next[0], floor, next[2]];
    quad4(out, 'base', lower, A, B, next, shade);
  }
}

function roofPanel(out, xa, xb, a, b, slot, color) {
  quad4(out, slot, [xa,a[1],a[0]],[xa,b[1],b[0]],[xb,b[1],b[0]],[xb,a[1],a[0]], color);
}

function roof(out, tier) {
  const cross = [[rear,eave],[0,roofRidge],[front,eave]];
  for(let i=0;i<cross.length-1;i++) {
    const a=cross[i],b=cross[i+1];
    roofPanel(out,xMin,xMax,a,b,'roof',i===0?sage:green);
    roofPanel(out,xMax,xMin,[a[0],a[1]-.38],[b[0],b[1]-.38],'roof',darkerGreen);
    quad4(out,'roof',[xMin,a[1],a[0]],[xMin,a[1]-.38,a[0]],[xMin,b[1]-.38,b[0]],[xMin,b[1],b[0]],darkerGreen);
    quad4(out,'roof',[xMax,b[1],b[0]],[xMax,b[1]-.38,b[0]],[xMax,a[1]-.38,a[0]],[xMax,a[1],a[0]],darkerGreen);
  }
  box(out,'roof',[xMin,eave-.85,front-.4],[xMax,eave,front],jade);
  box(out,'roof',[xMin,eave-.52,rear],[xMax,eave,rear+.24],darkerGreen);
  if (tier < 2) return;
  const step = tier === 2 ? 5.7 : 2.85;
  for(let x=xMin+1.3;x<xMax-.8;x+=step) {
    for(let i=0;i<cross.length-1;i++){
      const [z,y]=cross[i],[Z,Y]=cross[i+1];
      beam(out,'roof',[x,y+.02,z+.05],[x,Y+.02,Z-.05],.075,.1,i?sage:darkerGreen);
    }
  }
  beam(out,'roof',[xMin,roofRidge+.01,0],[xMax,roofRidge+.01,0],.28,.12,sage);
}

function internalRooms(out, tier) {
  for(const [left,right] of [[xMin+2,-8.6],[8.6,xMax-2]]){
    box(out,'walls',[left,floor,rear+1.35],[right,6.8,-6.8],sand);
    box(out,'deck',[left,3.95,-7.73],[right,4.26,2.75],concrete);
    box(out,'walls',[left,4.26,-7.56],[right,4.85,-6.57],dark);
    if(tier<1) continue;
    const skip=tier===1?7.5:4.5;
    for(let x=left+.9;x+3.35<right;x+=skip) {
      box(out,'glazing',[x,floor+.82,-6.79],[x+3.2,3.47,-6.72],glass);
      box(out,'glazing',[x,4.93,-6.79],[x+3.2,6.45,-6.72],dark);
      if(tier===3) {
        box(out,'frame',[x+1.57,floor+.83,-6.72],[x+1.64,3.43,-6.66],silver);
        box(out,'frame',[x+1.57,4.95,-6.72],[x+1.64,6.45,-6.66],silver);
      }
    }
  }
  box(out,'walls',[-8.6,floor,rear+1.35],[8.6,6.8,-13.6],shade);
  box(out,'glazing',[-6.55,1.05,-13.59],[6.55,5.97,-13.49],glass);
}

function lowerStair(out, tier) {
  const {center,halfWidth,front:toe,tieHeight,steps}=approach;
  const left=center-halfWidth,right=center+halfWidth;
  const run=(toe-front)/steps;
  const rise=(floor-tieHeight)/steps;
  const grouping=tier===0?6:tier===1?3:1;
  for(let i=0;i<steps;i+=grouping) {
    const k=Math.min(steps,i+grouping);
    const next=floor-rise*k;
    box(out,'deck',[left,Math.min(...stairFloor.slice(i,k)),front+run*i],[right,next,front+run*k],concrete);
  }
  if(tier===0)return;
  for(const x of [left+.2,center,right-.2]) {
    beam(out,'frame',[x,floor+1.04,front],[x,tieHeight+1.04,toe-.08],.115,.115,red);
    const stride=tier===3?3:6;
    for(let i=0;i<=steps;i+=stride) {
      const z=Math.min(toe-.08,front+run*i),y=floor-rise*i;
      box(out,'frame',[x-.057,y-.21,z-.075],[x+.057,y+1.05,z+.075],red);
    }
  }
}

function arches(out, tier) {
  const postBase = floor;
  const bay = 10.45;
  const count = 14;
  const frameZ = front-.77;
  const archY = 7.8;
  const spring = 4.95;
  for(let i=0;i<=count;i++) {
    const x=(i-count/2)*bay;
    box(out,'frame',[x-.33,postBase,frameZ-.31],[x+.33,eave-.63,frameZ+.31],red);
    box(out,'frame',[x-.24,postBase,rear+1.6],[x+.24,eave-.37,rear+2.18],darkRed);
    if(tier>=1) {
      const middle=[x,roofRidge-.39,0];
      beam(out,'frame',[x,eave-.68,frameZ],middle,.26,.32,red);
      beam(out,'frame',middle,[x,eave-.37,rear+1.89],.26,.32,red);
    }
    if(tier>=2) {
      box(out,'base',[x-.55,postBase-.05,frameZ-.55],[x+.55,postBase+.48,frameZ+.55],shade);
      box(out,'deck',[x-.46,archY-.39,frameZ-.38],[x+.46,archY-.25,frameZ+.39],shade);
      if(tier===3) {
        const x2=x+(.5-(i%2)) * 1.35;
        beam(out,'frame',[x,6.93,frameZ-.25],[x2,8.14,frameZ-2.3],.098,.098,darkRed);
      }
    }
  }

  if(tier===0)return;
  const segments = tier===1 ? 4 : tier===2 ? 8 : 14;
  for(let i=0;i<count;i++) {
    const left=(i-count/2)*bay+.32;
    const span=bay-.64;
    let previous=[left,spring,frameZ];
    for(let step=1;step<=segments;step++) {
      const t=step/segments;
      const point=[left+t*span,spring+(archY-spring)*4*t*(1-t),frameZ];
      beam(out,'frame',previous,point,tier===1?.26:.185,.26,red);
      previous=point;
    }
    if(tier>=2 && (i<6 || i>7)) {
      box(out,'deck',[left+.25,3.87,frameZ-.6],[left+span-.25,4.07,frameZ+.02],shade);
      beam(out,'frame',[left+.22,4.89,frameZ-.37],[left+span-.22,4.89,frameZ-.37],.085,.085,red);
      const divisions=tier===3?9:3;
      for(let step=0;step<=divisions;step++) {
        const x=left+.22+(span-.44)*step/divisions;
        box(out,'frame',[x-.033,4.01,frameZ-.41],[x+.033,4.91,frameZ-.32],darkRed);
      }
    }
  }
}

const letters = {
  A:['01110','10001','10001','11111','10001','10001','10001'],
  C:['01111','10000','10000','10000','10000','10000','01111'],
  D:['11110','10001','10001','10001','10001','10001','11110'],
  E:['11111','10000','10000','11110','10000','10000','11111'],
  I:['111','010','010','010','010','010','111'],
  L:['10000','10000','10000','10000','10000','10000','11111'],
  M:['10001','11011','10101','10101','10001','10001','10001'],
  N:['10001','11001','10101','10011','10001','10001','10001'],
  O:['01110','10001','10001','10001','10001','10001','01110'],
  P:['11110','10001','10001','11110','10000','10000','10000'],
  R:['11110','10001','10001','11110','10100','10010','10001'],
  S:['01111','10000','10000','01110','00001','00001','11110'],
  T:['11111','00100','00100','00100','00100','00100','00100'],
  U:['10001','10001','10001','10001','10001','10001','01110'],
  V:['10001','10001','10001','10001','10001','01010','00100'],
  Z:['11111','00001','00010','00100','01000','10000','11111'],
};

function sign(out, tier) {
  const fascia=[7.98,9.5];
  box(out,'roof',[-47,fascia[0],front-.22],[47,fascia[1],front+.13],jade);
  if(tier<2)return;
  const title='CENTRO CULTURAL DOS POVOS DA AMAZONIA';
  const scale=.162;
  const advance=key=>key===' '?4:(letters[key]?.[0].length??0)+2;
  const width=[...title].reduce((sum,key)=>sum+advance(key),0);
  let offset=-width/2;
  for(const key of title) {
    const shape=letters[key];
    if(shape) {
      for(let y=0;y<shape.length;y++) {
        for(let x=0;x<shape[y].length;) {
          if(shape[y][x]==='0') {x++;continue;}
          const start=x++;
          while(shape[y][x]==='1') x++;
          const xa=(offset+start)*scale,xb=(offset+x)*scale;
          const ya=8.16+(6-y)*scale,yb=ya+scale;
          quad4(out,'deck',[xa,ya,front+.14],[xb,ya,front+.14],[xb,yb,front+.14],[xa,yb,front+.14],pale);
        }
      }
    }
    offset+=advance(key);
  }
}

function build(out,tier){
  deck(out);
  roof(out,tier);
  internalRooms(out,tier);
  arches(out,tier);
  lowerStair(out,tier);
  sign(out,tier);
}
export function buildSkyline(out){build(out,0);}
export function buildDistrict(out){build(out,1);}
export function buildStreet(out){build(out,2);}
export function buildMaster(out){build(out,3);}

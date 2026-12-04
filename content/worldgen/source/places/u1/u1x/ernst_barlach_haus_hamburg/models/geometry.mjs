import {readFileSync} from 'node:fs';
import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import {beam,normalFor,sphere} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {rgb} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {box,quad} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces={
  whiteBrick:{graph:'brick_stack',slot:'wall',roughness:.9},
  paving:{graph:'stone_granite',slot:'foundation',roughness:.94},
  roof:{graph:'concrete_plain',slot:'roof',roughness:.95},
  trim:{graph:'metal_painted',slot:'trim',roughness:.73,metallic:.22},
  glass:{localRef:'palette:#ffffff',slot:'window',roughness:.26,metallic:.22},
};
const {outline,frontZ,midX,doorY,toes}=JSON.parse(readFileSync(new URL('./site-controls.json',import.meta.url)));
const roofY=4.65;
const chalk=rgb('e1ded3'),eave=rgb('d6d5c9'),dark=rgb('5c6462');
const earth=rgb('8d8780'),slate=rgb('73848a'),glass=rgb('667d86'),roof=rgb('9b9d95');
const courtColor=rgb('9fbdc3');
const roofTriangles=earcut(outline.flat());

function face(out,slot,points,direction,color){
  if(normalFor(...points.slice(0,3)).reduce((sum,n,i)=>sum+n*direction[i],0)<0) points.reverse();
  quad(out,slot,points,normalFor(...points.slice(0,3)),color);
}

function faceWall(out,slot,a,b,y0,y1,color){
  face(out,slot,[[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]],
    [b[1]-a[1],0,a[0]-b[0]],color);
}

function body(out){
  for(let i=0;i<outline.length;i++){
    const a=outline[i],b=outline[(i+1)%outline.length];
    faceWall(out,'paving',a,b,-4.2,.06,earth);
    faceWall(out,'trim',a,b,roofY-.11,roofY,eave);
    if(i===outline.length-1){
      faceWall(out,'whiteBrick',a,[midX+3.73,frontZ],.06,roofY-.11,chalk);
      faceWall(out,'whiteBrick',[midX-3.63,frontZ],b,.06,roofY-.11,chalk);
      faceWall(out,'whiteBrick',[midX+3.73,frontZ],[midX-3.63,frontZ],3.83,roofY-.11,chalk);
    }else {
      faceWall(out,'whiteBrick',a,b,.06,roofY-.11,chalk);
    }
  }
  for(let i=0;i<roofTriangles.length;i+=3){
    const points=roofTriangles.slice(i,i+3).map(j=>[outline[j][0],roofY,outline[j][1]]);
    if(normalFor(...points)[1]<0) points.reverse();
    out.addTriangle('roof','palette:#ffffff',points,[0,1,0],points.map(([x,,z])=>[x,z]),roof);
  }
}

function entry(out,tier){
  box(out,'paving',[midX-3.63,doorY-.17,frontZ-1.92],[midX+3.73,doorY,frontZ+.24],earth);
  box(out,'glass',[midX-3.55,doorY,frontZ-1.82],[midX+3.64,3.84,frontZ-1.69],glass);
  box(out,'trim',[midX-3.64,3.69,frontZ-1.70],[midX+3.74,3.85,frontZ+.16],dark);
  for(const [x0,x1,z0,z1] of [[midX-3.66,midX-3.54,frontZ-1.71,frontZ],[midX+3.60,midX+3.74,frontZ-1.71,frontZ]]){
    box(out,'whiteBrick',[x0,doorY,z0],[x1,3.83,z1],chalk);
  }
  const mullions=tier===0?3:7;
  for(let i=0;i<mullions;i++){
    const x=midX-3.37+i*6.73/(mullions-1);
    box(out,'trim',[x-.031,doorY,frontZ-1.72],[x+.031,3.69,frontZ-1.64],dark);
  }
  if(tier===0) return;
  for(const x of [midX-3.52,midX+3.57]){
    box(out,'trim',[x-.035,doorY,frontZ-.42],[x+.035,3.69,frontZ-.35],dark);
  }
  for(const x of [midX-2.42,midX+2.40]){
    const z=frontZ-.08;
    box(out,'trim',[x-.06,2.43,z-.03],[x+.06,2.6,z+.13],dark);
    sphere(out,'trim',[x,2.58,z+.14],[.115,.115,.115],chalk,tier+5,tier+3);
  }
  if(tier===1) return;
  for(const x of [midX-.64,midX+.56]){
    const y=doorY+1.05;
    const z=frontZ-1.57;
    beam(out,'trim',[x,y-.19,z],[x,y+.19,z],.026,.032,eave);
  }
  for(const x of [midX-2.02,midX+1.95]){
    const start=[x,doorY+.83,frontZ+.12];
    const end=[x,doorY+.20,toes[0][2]-.27];
    beam(out,'trim',start,end,.044,.044,dark);
    for(const [x1,y,z] of [start,end]) beam(out,'trim',[x1,y-.68,z],[x1,y,z],.035,.035,dark);
  }
}

function stairs(out){
  const rows=4;
  const toeZ=toes[0][2],landing=frontZ+.24;
  for(let i=1;i<toes.length;i++){
    const [x0,ground0]=toes[i-1],[x1,ground1]=toes[i];
    for(let j=0;j<rows;j++){
      const z0=toeZ+(landing-toeZ)*j/rows,z1=toeZ+(landing-toeZ)*(j+1)/rows;
      const y0=ground0+(doorY-ground0)*j/rows,y1=ground1+(doorY-ground1)*j/rows;
      face(out,'paving',[[x0,y0,z0],[x1,y1,z0],[x1,y1,z1],[x0,y0,z1]],[0,1,0],earth);
      face(out,'paving',[[x0,-.8,z0],[x1,-.8,z0],[x1,y1,z0],[x0,y0,z0]],[0,0,1],earth);
    }
  }
}

function yardRoof(out,tier){
  const width=7.95,near=-3.85,far=9.85;
  const segments=[5,8,12,16][tier];
  const roofLine=Array.from({length:segments+1},(_,i)=>{
    const t=i*2/segments-1;
    return [t*width,roofY+.19+1.16*(1-t*t)];
  });
  const groupCount=tier===0?1:tier===1?2:5;
  for(let j=0;j<groupCount;j++){
    const z0=near+(far-near)*j/groupCount,z1=near+(far-near)*(j+1)/groupCount;
    for(let i=1;i<roofLine.length;i++){
      const [a,y0]=roofLine[i-1],[b,y1]=roofLine[i];
      face(out,'glass',[[a,y0,z0],[b,y1,z0],[b,y1,z1],[a,y0,z1]],[0,1,0],i%3===0?glass:courtColor);
      if(tier>=2){
        beam(out,'trim',[a,y0+.025,z0],[b,y1+.025,z0],.049,.049,slate);
        if(j===0) beam(out,'trim',[a,y0+.015,near],[a,y0+.015,far],.045,.045,slate);
      }
    }
  }
  for(let i=1;i<roofLine.length;i++){
    const [a,y0]=roofLine[i-1],[b,y1]=roofLine[i];
    for(const [z,side] of [[near,-1],[far,1]]){
      face(out,'glass',[[a,roofY,z],[b,roofY,z],[b,y1,z],[a,y0,z]],[0,0,side],glass);
    }
  }
  for(const x of [-width,width]){
    box(out,'trim',[x-.13,roofY-.009,near-.12],[x+.13,roofY+.23,far+.12],dark);
  }
  if(tier===0)return;
  for(const x of [-16.5,11.6]){
    for(const z of [-3.05,6.79,14.05]){
      box(out,'trim',[x-1.2,roofY-.009,z-.83],[x+1.2,roofY+.22,z+.83],dark);
      box(out,'glass',[x-1.0,roofY+.22,z-.65],[x+1.0,roofY+.26,z+.65],glass);
    }
  }
}

function build(out,tier){body(out);entry(out,tier);stairs(out);yardRoof(out,tier);}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);

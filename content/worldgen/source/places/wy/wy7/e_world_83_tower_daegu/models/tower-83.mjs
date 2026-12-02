/** Tower and observation head, excluding the independently mapped visitor podium. */
import {
  lathe,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {beam} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {center,radius,minY} from './site-outline.mjs';

export const surfaces={
  shaft:{slot:'wall',graph:'concrete_boardformed',roughness:.91},
  plinth:{slot:'foundation',graph:'stone_granite',roughness:.93},
  cladding:{slot:'trim',graph:'metal_standing_seam',metallic:.11,roughness:.78},
  steel:{slot:'trim',graph:'metal_painted',metallic:.16,roughness:.68},
  glass:{slot:'window',localRef:'palette:#ffffff',roughness:.43,metallic:.22},
};
const concrete=rgb('c1b6a3');
const ribs=rgb('aea28e');
const shade=rgb('a39885');
const stone=rgb('989083');
const silver=rgb('d1d1bd');
const lowerSilver=rgb('b8bcaf');
const zincShadow=rgb('889088');
const steel=rgb('abaeaa');
const darkSteel=rgb('737a73');
const windowTone=[rgb('577070'),rgb('4d6769'),rgb('6c7a78'),rgb('617879')];
const aerialWhite=rgb('d6d2c5');
const aerialRed=rgb('9d5945');
const angle=Math.PI/8;
const sizes=(layers)=>layers.map(([y,r])=>[y,r,r]);
const polar=(r,i,n=8)=>{
  const a=angle+i*2*Math.PI/n;
  return [center[0]+r*Math.cos(a),center[1]+r*Math.sin(a)];
};
const P=([x,z],y)=>[x,y,z];
const collar=(out,slot,profile,n,color,{capTop=true}={})=>
  lathe(out,slot,center,sizes(profile),n,color,{rotation:angle,capTop});

function shaft(out,tier){
  const outline=[
    [minY,radius],[3.2,8.10],[8.1,7.88],[12.62,7.33],[19.80,6.37],
    [31.4,5.69],[59.6,5.20],[98,4.83],[117.3,4.77],[130.0,4.74],
  ];
  const profile=tier===0?outline.filter((_,i)=>[0,2,4,5,7,9].includes(i)):outline;
  collar(out,'shaft',profile,8,concrete);
  collar(out,'plinth',[[minY,radius+.045],[.70,radius+.045],[1.03,radius-.015]],8,stone);
  collar(out,'shaft',[[9.35,7.77],[10.20,7.77],[10.46,7.60]],8,shade,{capTop:false});
  if(tier===0)return;
  for(let i=0;i<8;i++){
    const radii=tier===1?[[12.1,7.44],[31.5,5.73],[90.1,4.98],[121,4.89]]:
      [[12.1,7.44],[19.8,6.44],[31.5,5.75],[59.6,5.27],[98,4.90],[121,4.88]];
    const points=radii.map(([y,r])=>P(polar(r,i),y));
    for(let j=1;j<points.length;j++)
      beam(out,'shaft',points[j-1],points[j],tier===3?.238:.209,.18,j<2?shade:ribs);
  }
  if(tier>=2){
    for(const y of [16,28,42,56,70,84,98,112]){
      const r=y<28?7.44-(y-12.1)*.095:y<56?5.84-(y-28)*.0208:5.26-(y-56)*.0091;
      collar(out,'shaft',[[y-.055,r],[y+.055,r]],8,shade,{capTop:false});
    }
  }
}

function saucer(out,tier){
  collar(out,'cladding',[[116.6,4.81],[119,5.05],[123.08,6.92],[126.69,10.65],[130.30,16.58],[131.93,17.14]],8,lowerSilver,{capTop:false});
  collar(out,'cladding',[[130.94,17.04],[132.11,17.16],[132.47,16.65]],8,silver,{capTop:false});
  if(tier<=1)collar(out,'glass',[[132.35,16.43],[137.86,16.08]],8,windowTone[1],{capTop:false});
  collar(out,'cladding',[[137.37,16.29],[138.44,16.51],[139.35,15.78]],8,silver,{capTop:false});
  if(tier<=1)collar(out,'glass',[[139.17,15.53],[143.88,15.72]],8,windowTone[0],{capTop:false});
  collar(out,'cladding',[[143.74,15.94],[144.33,16.41],[145.22,16.36],[146.22,15.32]],8,silver,{capTop:false});
  if(tier<=1)collar(out,'glass',[[145.93,15.18],[149.18,14.08]],8,windowTone[2],{capTop:false});
  collar(out,'cladding',[[148.98,14.31],[150.64,14.19],[151.56,12.46],[152.45,9.70],[153.0,6.44]],8,silver);
  if(tier===0)return;
  for(let i=0;i<8;i++){
    const a=polar(6.1,i),b=polar(16.65,i),m=polar(10.9,i);
    beam(out,'steel',P(a,120.7),P(b,130.0),.61,.61,darkSteel);
    if(tier>=2){
      const A=P(polar(6.75,i+.38),124.17),B=P(polar(16.61,i-.29),130.2);
      beam(out,'steel',A,P(m,128.99),.32,.38,steel);
      beam(out,'steel',P(m,128.99),B,.32,.38,steel);
      if(tier>=3){
        const C=P(polar(11.45,i-.19),126.6);
        beam(out,'steel',A,C,.18,.18,darkSteel);
        beam(out,'steel',C,P(b,130.0),.20,.18,darkSteel);
      }
    }
  }
  const bands=[
    {lo:132.35,hi:137.86,r0:16.43,r1:16.08},
    {lo:139.17,hi:143.88,r0:15.53,r1:15.72},
    {lo:145.93,hi:149.18,r0:15.18,r1:14.08},
  ];
  for(const [j,band] of bands.entries()){
    for(let i=0;i<8;i++){
      const width=tier===1?1:tier===2?4:7;
      const F0=wallFace(polar(band.r0,i+1),polar(band.r0,i));
      const F1=wallFace(polar(band.r1,i+1),polar(band.r1,i));
      for(let step=0;step<width;step++){
        const t=step/width;
        const a=F0.P(t*F0.length,band.lo,.18),b=F1.P(t*F1.length,band.hi,.19);
        if(tier===1){
          const c=F0.P(t*F0.length+.18,band.lo,.18),d=F1.P(t*F1.length+.18,band.hi,.19);
          quad4(out,'steel',a,c,d,b,steel);
        }else beam(out,'steel',a,b,step===0?.44:.15,step===0?.34:.12,step===0?silver:steel);
      }
      if(tier>=2){
        const faceW=F0.length;
        for(let k=0;k<width;k++){
          const u0=k*faceW/width,u1=(k+1)*faceW/width;
          const t0=u0/faceW,t1=u1/faceW;
          const a=F0.P(u0,band.lo),b=F0.P(u1,band.lo);
          const c=F1.P(t1*F1.length,band.hi),d=F1.P(t0*F1.length,band.hi);
          quad4(out,'glass',a,b,c,d,windowTone[(i+j+k)%4]);
          if(tier===3){
            const mx=(u0+u1)/2;
            const q=F0.P(mx,band.lo+.27,.105),Q=F1.P((mx/faceW)*F1.length,band.hi-.48,.10);
            beam(out,'steel',q,Q,.051,.05,darkSteel);
          }
        }
      }
    }
  }
}
function antenna(out,tier){
  const mast=[
    [152.85,3.17],[156.55,2.66],[163.5,2.25],[170.3,1.96],[177.4,1.67],
    [183.8,1.37],[190.1,1.05],[195.6,.72],[200.0,.44],[201.972,.19],
  ];
  collar(out,'cladding',[[152.5,3.68],[154.25,3.68],[154.83,2.73]],8,zincShadow,{capTop:false});
  if(tier<=1){
    for(let i=1;i<mast.length;i++)
      collar(out,'steel',mast.slice(i-1,i+1),6,i%3===2?aerialRed:aerialWhite,{capTop:i===mast.length-1});
    if(tier===0)return;
  }else{
    const sections=tier===2?4:5;
    const p=(r,i,y)=>P(polar(r,i,sections),y);
    for(let i=1;i<mast.length;i++){
      const [y0,r0]=mast[i-1],[y1,r1]=mast[i];
      const color=i%3===2?aerialRed:aerialWhite;
      for(let j=0;j<sections;j++){
        const A=p(r0,j,y0),B=p(r0,j+1,y0),C=p(r1,j+1,y1),D=p(r1,j,y1);
        beam(out,'steel',A,D,.23,.22,color);
        beam(out,'steel',A,B,.17,.18,color);
        beam(out,'steel',A,C,.18,.16,color);
        if(tier===3)beam(out,'steel',B,D,.143,.13,color);
      }
    }
    collar(out,'steel',[[198.62,.24],[202,.17]],6,aerialRed);
  }
  const rails=tier===3?[[160.1,2.50],[170.2,2.19],[182.3,1.63],[191.2,1.02]]:[[160.1,2.50],[182.3,1.63]];
  for(const [y,r] of rails){
    collar(out,'steel',[[y-.16,r-.014],[y+.155,r]],8,aerialWhite);
    if(tier>=3){
      for(let i=0;i<4;i++){
        const a=polar(r+.12,i,4),b=polar(r+.12,i+1,4);
        beam(out,'steel',P(a,y+.17),P(a,y+1.0),.085,.080,darkSteel);
        beam(out,'steel',P(a,y+1.0),P(b,y+1.0),.085,.080,darkSteel);
      }
    }
  }
  if(tier===3){
    const mastPane=polar(.96,1,4);
    for(const y of [166.9,173.2,179.8,186.0,192.7]){
      const b=polar(1.46,1,4);
      beam(out,'steel',P(mastPane,y),P(b,y),.081,.077,aerialWhite);
    }
  }
}
function build(out,tier){
  shaft(out,tier);
  saucer(out,tier);
  antenna(out,tier);
}
export function buildSkyline(out){build(out,0);}
export function buildDistrict(out){build(out,1);}
export function buildStreet(out){build(out,2);}
export function buildMaster(out){build(out,3);}

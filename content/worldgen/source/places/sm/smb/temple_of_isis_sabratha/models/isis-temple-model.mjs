import {withFootprintCaps} from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {extrude,fbox,lathe,rgb,wallFace}
  from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with {type:'json'};

export const surfaces={
  wall:{slot:'wall',graph:'stone_ashlar',roughness:.97},
  rubble:{slot:'foundation',graph:'stone_drywall',roughness:.99},
  limestone:{slot:'trim',graph:'stone_limestone_raw',roughness:.94},
  top:{slot:'foundation',graph:'stone_sandstone_raw',roughness:.97},
};
const S={
  wall:rgb('c2ac89'),top:rgb('c9b58e'),rubble:rgb('b7a181'),base:rgb('cbb694'),
  shafts:['cfbe9a','bfa986','cbb893','d0be99','c9b38a','cbb691'].map(rgb),
};
const F=wallFace(...site.frame),Y=y=>site.grade+y;
const xz=([x,,z])=>[x,z];
function block(out,u,v,left,right,bottom,top,slot='wall',color=S.wall){
  fbox(out,slot,F,u,v,Y(bottom),Y(top),left,right,color);
}
function rect(mesh,u,v,a,b,low,high){
  const ring=[[u,a],[u,b],[v,b],[v,a]].map(([x,z])=>xz(F.P(x,0,z)));
  extrude(mesh,'wall',ring,Y(low),Y(high),S.wall,{topSlot:'top',topColor:S.top});
}

const col=[
  [8.32,7.28,7.43,.54],[12.34,7.25,7.25,.53],[16.38,7.20,7.31,.53],
  [20.47,7.22,7.43,.55],[24.55,7.25,7.51,.56],[28.77,7.28,7.76,.58],
];
function shaft(out,u,d,y,h,r,level,i,standing){
  const steps=level===0?8:level===1?10:level===2?14:18;
  const c=xz(F.P(u,0,d)),stone=S.shafts[i%S.shafts.length];
  block(out,u-r*1.62,u+r*1.62,d-r*1.62,d+r*1.62,y-.19,y+.14,'limestone',S.base);
  const profile=standing&&level===0?[[0,1.24],[.22,1.0],[h-.5,.81],[h,1.22]]:
    standing?[[0,1.28],[.18,1.31],[.28,1.0],[h*.48,.92],
    [h-.58,.81],[h-.36,1.16],[h-.13,1.24],[h,1.22]]:level===0?[[0,1.20],[h,.91]]:[[0,1.3],[.16,1.18],[.24,1.02],[h,.91]];
  lathe(out,'limestone',c,profile.map(([z,k])=>[Y(y+z),r*k,r*k]),steps,stone);
  if(standing&&level>=2){
    for(let j=0;j<6;j++){
      const angle=(j*.168+i*.021)*Math.PI*2;
      const k=[Math.cos(angle),Math.sin(angle)];
      const leaf=[c[0]+k[0]*r*.98,c[1]+k[1]*r*.98];
      lathe(out,'limestone',leaf,[[Y(y+h-.60),.043,.043],[Y(y+h-.26),.14,.13],[Y(y+h-.16),.082,.081]],
        5,S.shafts[(i+j)%S.shafts.length]);
    }
    block(out,u-r*1.22,u+r*1.22,d-r*1.20,d+r*1.20,y+h-.09,y+h+.085,'limestone',stone);
  }
}

function draw(out,level){
  const mesh=withFootprintCaps(out);
  rect(mesh,5.38,34.2,4.1,25.22,site.foundation-site.grade,.24);
  rect(mesh,6.44,32.38,5.75,15.32,.14,1.38);
  rect(mesh,6.33,32.65,6.27,14.81,1.30,1.69);
  for(let j=0;j<5;j++){
    const y=.29+j*.264,d=21.7-j*.84;
    block(out,10.4-j*.25,24.9+j*.24,14.72,d,y-.326,y,'limestone',S.base);
  }
  block(out,6.3,8.42,10.18,24.5,.17,.92,'rubble',S.rubble);
  block(out,30.72,33.12,10.75,23.33,.17,1.10,'rubble',S.rubble);
  block(out,12.36,20.53,6.1,7.92,1.54,2.28,'rubble',S.rubble);
  for(const [i,[u,d,h,r]] of col.entries())shaft(out,u,d,1.72,h,r,level,i,true);
  const broken=[[8.1,19.25,1.32,.39],[9.91,21.1,2.41,.40],[15.11,20.48,.83,.41],
    [20.73,20.68,2.95,.45],[25.42,19.91,1.72,.42],[29.94,18.86,.62,.43]];
  for(const [i,[u,d,h,r]] of broken.entries())shaft(out,u,d,.26,h,r,level,i,false);
  if(level>=1){
    for(let i=0;i<16;i++){
      const u=6.7+i*1.54,w=.58+(i*37%7)*.135;
      block(out,u,u+w,5.59,6.31,.22,.74+(i%4)*.11,'rubble',S.shafts[(i+2)%6]);
    }
    for(const [u,d,h] of [[7.7,16.3,.49],[16.83,10.08,.64],[25.70,11.42,.51],[28.40,11.9,1.04],[31.25,16.96,.74]])
      block(out,u,u+1.14,d,d+.83,1.43,1.43+h,'rubble',S.rubble);
  }
  if(level>=2)for(let j=0;j<4;j++)for(let i=0;i<11;i++){
    const x=6.4+i*2.46,d=21.96+j*.69;
    block(out,x,x+2.41,d,d+.64,.226,.256,'top',S.shafts[(i+2*j)%6]);
  }
}
export const buildSkyline=out=>draw(out,0);
export const buildDistrict=out=>draw(out,1);
export const buildStreet=out=>draw(out,2);
export const buildCloseup=out=>draw(out,3);
export const buildMaster=buildCloseup;

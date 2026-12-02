import fit from './exterior-fit.json' with {type:'json'};
import {abox,facade,fbox,wallFace,quad4,tri,rgb} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces={
 plaster:{slot:'wall',graph:'plaster_lime',roughness:.9},
 limestone:{slot:'trim',graph:'stone_limestone',roughness:.88},
 granite:{slot:'foundation',graph:'concrete_plain',roughness:.95},
 zinc:{slot:'roof',graph:'metal_painted',roughness:.85},
 bronze:{slot:'trim',graph:'metal_painted',roughness:.73},
 glass:{slot:'window',localRef:'palette:#657573',roughness:.43,baseColorFactor:[.55,.68,.67,1]},
};
const c={
 ivory:rgb('f2eee2'),snow:rgb('eeeade'),cream:rgb('e0dacc'),chalk:rgb('f0f0e5'),
 slate:rgb('878c8c'), darkRoof:rgb('727b7e'), metal:rgb('394542'),
 stone:rgb('999890'), darkStone:rgb('7f8079'), cap:rgb('acaaa2'),
 dark:rgb('293230'), pane:rgb('647572'), paneLight:rgb('73837d'), shadow:rgb('989890'),
};
const {shell,entry}=fit;
const lowerByHeight={20:9,25:20,31:25,38:25,42:38};
const curving=new Set([347394182,347394183,347394185]);
const point=([x,z],y)=>[x,y,z];
const lerp=(a,b,t)=>a+(b-a)*t;
const dayFace=facade([0,45.48],[1,0]);
const entryFace=facade([0,48.23],[1,0]);

function slab(out,p,low,high,{
 wall='plaster',roof='zinc',wallColor=c.ivory,roofColor=c.slate,
 roofVisible=true,
}={}){
 for(const r of p.rings)for(const [i,b] of r.entries()){
  const a=r[(i+r.length-1)%r.length];
  quad4(out,wall,point(a,low),point(b,low),point(b,high),point(a,high),wallColor);
 }
 if(!roofVisible)return;
 const v=p.rings.flat();
 for(let j=0;j<p.triangles.length;j+=3){
  const [a,b,d]=p.triangles.slice(j,j+3).map(i=>point(v[i],high));
  tri(out,roof,a,b,d,roofColor);
 }
}

function plate(out,slot,f,u0,u1,y0,y1,d,color){
 quad4(out,slot,f.P(u0,y0,d),f.P(u1,y0,d),f.P(u1,y1,d),f.P(u0,y1,d),color);
}

function ribbons(out,f,low,high,level,arc){
 const n=arc?Math.max(1,Math.round(f.length/(level>1?3.1:4.8))):Math.max(1,Math.round(f.length/(level>1?5:7)));
 const count=arc&&f.length<2.1?0:n;
 const centre=low+(high-low)*.52;
 const width=arc?Math.min(f.length*.68/count,1.65):Math.min(f.length*.65/count,2.25);
 const tall=(high-low)*(arc?.59:.47);
 for(let j=0;j<count;j++){
  const u=(j+.5)*f.length/count;
  plate(out,'limestone',f,u-width/2-.22,u+width/2+.22,centre-tall/2-.18,centre+tall/2+.24,.04,c.cream);
  plate(out,'glass',f,u-width/2,u+width/2,centre-tall/2,centre+tall/2,.067,j%3===0?c.paneLight:c.pane);
  if(level>1){
   const rib=Math.max(.17,width*.14);
   for(const edge of [-1,1])fbox(out,'limestone',f,u+edge*(width/2+.21)-rib/2,u+edge*(width/2+.21)+rib/2,
    low+.23,high-.58,-.011,arc?.24:.14,c.snow);
   plate(out,'bronze',f,u-.031,u+.031,centre-tall/2+.05,centre+tall/2-.05,.084,c.metal);
   if(level>2)for(const y of [centre-tall*.19,centre+tall*.20])plate(out,'bronze',f,u-width/2+.03,u+width/2-.03,y,y+.024,.081,c.metal);
  }
 }
}

function walls(out,p,low,high,level,arc,part){
 if(!level)return;
 const outer=p.rings[0];
 for(const [i,b] of outer.entries()){
  const a=outer[(i+outer.length-1)%outer.length];
  const f=wallFace(a,b);
  if(f.length<.8)continue;
  plate(out,'limestone',f,.014,f.length-.014,high-.47,high-.045,.061,c.cream);
  if(level>1)plate(out,'limestone',f,.014,f.length-.014,high-.16,high-.02,.092,c.chalk);
  const [x,z]=[(a[0]+b[0])/2,(a[1]+b[1])/2];
  if(arc&&z<8.5)continue;
  if(part===347394185&&x>-.9&&x<16.5&&z>43)continue;
  if(high-low>4.7&&f.length>2.7)ribbons(out,f,low,high,level,arc);
 }
}

function structure(out,level){
 const foundation=level?shell.foundation:shell.foundationSky;
 const foyer=level?shell.foyer:shell.foyerSky;
 for(const p of foundation)slab(out,p,shell.bottom,entry.threshold,
  {wall:'granite',roof:'granite',wallColor:c.stone,roofColor:c.cap});
 for(const p of foyer){
  slab(out,p,entry.threshold,9,{roofColor:c.slate});
  if(level)walls(out,p,entry.threshold,9,level,false);
 }
 for(const {way,height,polygons,sky} of shell.parts){
  if(height===9)continue;
  const arc=curving.has(way);
  const base=lowerByHeight[height];
  for(const p of level?polygons:sky){
   slab(out,p,base,height,{wallColor:height===42?c.snow:c.ivory,roofColor:height===38?c.darkRoof:c.slate});
   walls(out,p,base,height,level,arc,way);
  }
 }
}

function steps(out,level){
 const {x0,x1,front,toe,toeGrades,threshold}=entry;
 const n=[3,9,13,15][level];
 const mid=(x0+x1)/2;
 const x=[x0,mid,x1];
 const tread=(k,j)=>lerp(toeGrades[j],threshold,k/n);
 const flightStart=front+1.15;
 const delta=(toe-flightStart)/n;
 for(let j=0;j<2;j++){
  const a=x[j],b=x[j+1];
  quad4(out,'granite',[a,threshold,flightStart],[b,threshold,flightStart],
   [b,threshold,front-2.82],[a,threshold,front-2.82],c.cap);
  for(let i=0;i<n;i++){
   const z=toe-i*delta,p=z-delta;
   const lo=tread(i,j),ro=tread(i,j+1),li=tread(i+1,j),ri=tread(i+1,j+1);
   quad4(out,'granite',[a,lo,z],[b,ro,z],[b,ro,p],[a,lo,p],c.cap);
   quad4(out,'granite',[a,lo,p],[b,ro,p],[b,ri,p],[a,li,p],c.darkStone);
   if(j===0)quad4(out,'granite',[a,-5,p],[a,-5,z],[a,lo,z],[a,lo,p],c.stone);
   else quad4(out,'granite',[b,-5,z],[b,-5,p],[b,ro,p],[b,ro,z],c.stone);
   if(i===n-1){
    if(j===0)quad4(out,'granite',[a,-5,front-2.82],[a,-5,p],[a,threshold,p],[a,threshold,front-2.82],c.stone);
    else quad4(out,'granite',[b,-5,p],[b,-5,front-2.82],[b,threshold,front-2.82],[b,threshold,p],c.stone);
   }
  }
 }
 const left=toeGrades[0],centre=toeGrades[1],right=toeGrades[2];
 quad4(out,'granite',[x0,-5,toe],[mid,-5,toe],[mid,centre,toe],[x0,left,toe],c.darkStone);
 quad4(out,'granite',[mid,-5,toe],[x1,-5,toe],[x1,right,toe],[mid,centre,toe],c.darkStone);
}

function facadeEntry(out,level){
 const {threshold:t}=entry;
 for(const x of [1.12,4.44,7.76,11.08,14.4]){
  plate(out,'bronze',dayFace,x-1.11,x+1.11,t,6.46,.032,c.dark);
  if(level)plate(out,'glass',dayFace,x-.91,x+.91,t+.3,6.16,.045,c.pane);
  if(level>1){
   for(const d of [-.54,.0,.54])plate(out,'bronze',dayFace,x+d-.032,x+d+.032,t+.05,6.22,.073,c.metal);
   for(const y of [t+1.13,t+2.7,5.74])plate(out,'bronze',dayFace,x-.9,x+.9,y,y+.068,.076,c.metal);
  }
 }
 fbox(out,'limestone',entryFace,-.29,15.91,8.44,9.15,-2.7,.17,c.ivory);
 for(const x of [.43,3.37,6.3,9.24,12.17,15.11]){
  fbox(out,'plaster',entryFace,x-.287,x+.287,t,8.54,-.63,.032,c.ivory);
  if(!level)continue;
  fbox(out,'limestone',entryFace,x-.43,x+.43,t,t+.38,-.77,.148,c.cream);
  fbox(out,'limestone',entryFace,x-.43,x+.43,8.21,8.53,-.77,.142,c.snow);
 }
 if(!level)return;
 fbox(out,'limestone',entryFace,-.15,15.69,9.15,9.44,-2.15,-.035,c.cream);
 fbox(out,'limestone',entryFace,4.26,11.26,9.35,9.77,-1.99,.013,c.snow);
 for(const [x,w,h] of [[5.62,.31,2.41],[7.76,.46,3.4],[9.91,.31,2.48]]){
  abox(out,'bronze',[x-w,9.76,47.11],[x+w,10.24,47.79],c.metal);
  abox(out,'bronze',[x-w*.88,10.24,47.19],[x+w*.78,9.73+h,47.70],c.metal);
  if(level>1){
   abox(out,'bronze',[x-w*.49,9.70+h,47.28],[x+w*.47,10.08+h,47.64],c.metal);
   tri(out,'bronze',[x-w*.79,10.22,47.72],[x+w*1.52,10.26,47.85],[x+w*.44,9.79+h,47.57],c.metal);
  }
 }
}

function make(out,level){
 structure(out,level);
 steps(out,level);
 facadeEntry(out,level);
}
export const buildSkyline=out=>make(out,0);
export const buildDistrict=out=>make(out,1);
export const buildStreet=out=>make(out,2);
export const buildCloseup=out=>make(out,3);

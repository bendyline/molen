import fit from './exterior-fit.json' with {type:'json'};
import {abox,facade,fbox,quad4,tri,rgb} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces={
 lime:{slot:'wall',graph:'plaster_lime',roughness:.90},
 trim:{slot:'trim',graph:'stone_limestone',roughness:.87},
 base:{slot:'foundation',graph:'stone_limestone_weathered',roughness:.90},
 roof:{slot:'roof',graph:'slate',roughness:.86},
 iron:{slot:'trim',graph:'metal_painted',roughness:.75},
 glass:{slot:'window',localRef:'palette:#52605d',roughness:.49,baseColorFactor:[.39,.46,.45,1]},
};
const c={
 wall:rgb('deb875'), panel:rgb('e0bf84'), pale:rgb('e4c690'), cream:rgb('ead5ab'),
 ledge:rgb('d7bb86'), base:rgb('b3a188'), dark:rgb('a0927d'), zinc:rgb('666866'),
 shed:rgb('828580'), glass:rgb('4b5a55'), door:rgb('3b4944'), iron:rgb('424841'),
 paleGlass:rgb('698381'), pave:rgb('bdad95'),
};
const {outline,bottom,eave,highest}=fit.shell;
const point=([x,z],y)=>[x,y,z];
const mix=(a,b,t)=>a+(b-a)*t;

function frontGrade(x){
 const profile=fit.shell.frontGrade;
 for(let i=1;i<profile.length;i++){
  const [a,y]=profile[i-1], [b,z]=profile[i];
  if(x<=b)return mix(y,z,Math.max(0,(x-a)/(b-a)));
 }
 return profile.at(-1)[1];
}
function followGrade(f,datum){
 return {P(u,y,d){return f.P(u,y+datum(u)*Math.max(0,1-y/eave),d);}};
}

function wallSection(out,a,b,gradeA,gradeB,colour){
 const aLow=gradeA+.52,bLow=gradeB+.52;
 quad4(out,'base',point(b,bottom),point(a,bottom),point(a,aLow),point(b,bLow),c.base);
 quad4(out,'lime',point(b,bLow),point(a,aLow),point(a,eave),point(b,eave),colour);
}

function plate(out,role,f,a,b,y0,y1,d,colour){
 quad4(out,role,f.P(a,y0,d),f.P(b,y0,d),f.P(b,y1,d),f.P(a,y1,d),colour);
}
function arch(out,f,u,w,low,spring,rise,detail,door=false){
 const h=w/2;
 const tone=door?c.door:c.glass;
 plate(out,'glass',f,u-h,u+h,low,spring,.091,tone);
 const center=f.P(u,spring,.091);
 const n=[4,6,8,10][detail];
 const end=(a,rim,z)=>f.P(u+(h+rim)*Math.cos(a),spring+(rise+rim)*Math.sin(a),z);
 for(let i=0;i<n;i++){
  const a=i*Math.PI/n,b=(i+1)*Math.PI/n;
  tri(out,'glass',center,end(a,0,.091),end(b,0,.091),tone);
  if(detail)quad4(out,'trim',end(a,0,.107),end(a,.155,.126),end(b,.155,.126),end(b,0,.107),c.cream);
 }
 if(!detail)return;
 for(const s of [-1,1]){
  const e=u+s*(h+.074);
  plate(out,'trim',f,e-.074,e+.074,low,spring,.132,c.pale);
 }
 plate(out,'iron',f,u-.021,u+.021,low+.02,spring+rise*.90,.135,c.iron);
 if(detail>1){
  const bars=door?4:2;
  for(let i=1;i<=bars;i++){
   const y=mix(low,spring,i/(bars+1));
   plate(out,'iron',f,u-h+.02,u+h-.02,y-.014,y+.014,.136,c.iron);
  }
  fbox(out,'trim',f,u-h-.21,u+h+.21,low-.115,low,.012,.20,c.ledge);
 }
}

function column(out,f,u,width,y0,y1,detail,major=false){
 const left=u-width*.5,right=u+width*.5;
 const d=major?.42:.155;
 fbox(out,'trim',f,left,right,y0+.19,y1-.33,.015,d,c.pale);
 fbox(out,'trim',f,left-.092,right+.092,y0,y0+.2,.02,d+.08,c.cream);
 fbox(out,'trim',f,left-.11,right+.11,y1-.34,y1,.026,d+.11,c.cream);
 if(detail>1){
  const rib=major?.09:.043;
  for(const t of [.26,.5,.74]){
   const x=mix(left,right,t);
   plate(out,'trim',f,x-rib/2,x+rib/2,y0+.28,y1-.365,d+.014,c.ledge);
  }
  for(const t of [.22,.50,.78]){
   const x=mix(left,right,t);
   const points=[f.P(x-rib,y1-.29,d+.123),f.P(x+rib,y1-.29,d+.123),f.P(x,y1-.10,d+.123)];
   tri(out,'trim',...points,c.ledge);
  }
 }
}

function shell(out,detail){
 for(const [i,a] of outline.entries()){
  const b=outline[(i+1)%outline.length];
  const vector=[a[0]-b[0],a[1]-b[1]],length=Math.hypot(...vector);
  const f=facade(b,vector);
  const own=fit.shell.cornerGrade[i],next=fit.shell.cornerGrade[(i+1)%outline.length];
  if(i===2){
   const line=fit.shell.frontGrade;
   for(let i=1;i<line.length;i++){
    const [x,low]=line[i-1],[end,high]=line[i];
    wallSection(out,[end,fit.entry.face],[x,fit.entry.face],high,low,c.wall);
   }
  }else wallSection(out,a,b,own,next,i===0?c.pale:c.wall);
  if(i===0)continue;
  fbox(out,'trim',f,.015,length-.015,10.47,10.75,-.04,.12,c.cream);
  fbox(out,'trim',f,.015,length-.015,11.09,11.56,-.04,.17,c.pale);
  if(detail&&i!==2)fbox(out,'trim',f,.021,length-.021,4.78,4.99,-.025,.145,c.ledge);
  if(i===2)continue;
  const wing=followGrade(f,u=>mix(next,own,u/length));
  const bays=detail?5:3;
  for(let j=0;j<bays;j++){
   const x=(j+.5)*length/bays;
   arch(out,wing,x,1.82,.8,3.70,.61,detail,false);
   arch(out,wing,x,1.89,6.12,8.92,.76,detail,false);
   if(detail&&j<bays-1)column(out,wing,(j+1)*length/bays,.43,5.13,10.21,detail);
  }
 }
 quad4(out,'roof',...outline.toReversed().map(p=>point(p,eave)),c.shed);
}

function frontage(out,detail){
 const f=facade([0,fit.entry.face],[1,0]);
 const wing=followGrade(f,frontGrade);
 const threshold=fit.entry.threshold;
 if(detail){
  for(const [left,right] of [[-39.56,-10.58],[10.58,39.57]]){
   const marks=[left,...fit.shell.frontGrade.map(([x])=>x).filter(x=>x>left&&x<right),right];
   for(let i=1;i<marks.length;i++)plate(out,'trim',wing,marks[i-1],marks[i],4.78,4.99,.145,c.ledge);
  }
 }
 const wings=detail?[-35,-29.82,-24.6,-19.45,-14.12,14.12,19.45,24.6,29.82,35]:[-34.0,-24.5,-15.0,15.0,24.5,34.0];
 for(const x of wings){
  arch(out,wing,x,1.79,.65,3.75,.61,detail);
  arch(out,wing,x,2.09,5.82,9.02,.76,detail);
  if(detail){
   fbox(out,'trim',wing,x-1.33,x+1.33,5.42,5.70,.04,.29,c.ledge);
   if(detail>1)for(const delta of [-.67,-.33,.0,.33,.67])
    plate(out,'iron',wing,x+delta-.019,x+delta+.019,5.70,6.21,.225,c.iron);
  }
 }
 for(const x of [-5.18,0,5.18]){
  const central=x===0;
  arch(out,f,x,central?3.09:2.23,threshold,central?4.31:3.60,central?1.14:.81,detail,true);
  arch(out,f,x,central?2.82:1.94,6.0,8.93,.83,detail);
 }
 for(const x of [-8.65,-2.71,2.71,8.65])column(out,f,x,.88,threshold,10.46,detail,true);
 if(detail){
  for(const x of [-37.1,-32.4,-27.2,-22.1,-16.8,16.8,22.1,27.2,32.4,37.1])column(out,wing,x,.53,4.96,10.20,detail);
 }
 fbox(out,'trim',f,-10.63,10.63,10.3,10.61,.023,.36,c.cream);
 fbox(out,'lime',f,-9.18,9.18,11.56,13.36,-.13,.10,c.pale);
 fbox(out,'trim',f,-9.42,9.42,13.27,13.63,-.06,.27,c.cream);
 fbox(out,'trim',f,-7.89,7.89,12.00,12.78,.09,.285,c.ledge);
 if(detail>1){
  for(let i=0;i<19;i++){
   const x=-5.56+i*.62;
   plate(out,'trim',f,x,x+.24,12.24,12.63,.298,c.cream);
  }
 }
 const crest=[[-3.11,13.68],[-2.12,14.19],[-1.17,15.06],[0,15.53],[1.17,15.06],[2.12,14.19],[3.11,13.68]];
 for(let i=0;i<crest.length-1;i++)
  tri(out,'trim',f.P(0,13.68,.18),f.P(...crest[i+1],.18),f.P(...crest[i],.18),c.cream);
 fbox(out,'trim',f,-.65,.65,13.66,14.39,.165,.276,c.pale);
 if(detail){
  const sections=[[-38.85,-11.53],[11.53,39.04]];
  for(const [a,b] of sections){
   fbox(out,'trim',f,a,b,11.59,11.79,.01,.14,c.ledge);
   const count=detail===1?12:22;
   for(let i=0;i<=count;i++){
    const x=mix(a,b,i/count);
    plate(out,'trim',f,x-.054,x+.054,11.80,12.29,.12,c.cream);
   }
   plate(out,'trim',f,a,b,12.27,12.40,.13,c.cream);
  }
 }
}

function roofQuad(out,p,colour){
 const [a,b,d]=p;
 if((b[2]-a[2])*(d[0]-a[0])-(b[0]-a[0])*(d[2]-a[2])<0)quad4(out,'roof',...p.toReversed(),colour);
 else quad4(out,'roof',...p,colour);
}
const ring=(x0,x1,z0,z1,y)=>[[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]];
function mansard(out,x0,x1,z0,z1,top,detail){
 const base=ring(x0,x1,z0,z1,eave+.04);
 const shoulder=ring(x0+1.27,x1-1.27,z0+1.15,z1-1.15,top-.72);
 const crown=ring(x0+2.48,x1-2.48,z0+2.27,z1-2.27,top);
 for(const [i,p] of base.entries()){
  const j=(i+1)%base.length;
  roofQuad(out,[p,base[j],shoulder[j],shoulder[i]],c.zinc);
  roofQuad(out,[shoulder[i],shoulder[j],crown[j],crown[i]],c.zinc);
 }
 roofQuad(out,crown,c.shed);
 if(detail){
  const f=facade([0,z1-.61],[1,0]),x=(x0+x1)/2;
  fbox(out,'trim',f,x-.82,x+.82,eave+.38,eave+2.08,-.28,.13,c.pale);
  arch(out,f,x,1.04,eave+.51,eave+1.54,.33,detail);
 }
}
function roof(out,detail){
 mansard(out,-39.22,-29.16,2.8,15.27,16.1,detail);
 mansard(out,-8.96,8.96,1.1,14.74,highest,detail);
 mansard(out,29.16,39.29,2.8,15.27,16.1,detail);
 for(const [x0,x1] of [[-27.88,-10.77],[10.77,27.88]]){
  abox(out,'roof',[x0,11.54,-12.50],[x1,12.16,7.05],c.shed);
  if(detail){
   const center=(x0+x1)/2;
   abox(out,'glass',[center-3.18,12.16,-7.45],[center+3.18,12.43,1.3],c.paleGlass);
   for(const x of [center-3.12,center,center+3.12])
    abox(out,'iron',[x-.031,12.42,-7.44],[x+.031,12.48,1.29],c.iron);
  }
 }
}

function entrance(out){
 const {toe,threshold,face}=fit.entry;
 const rows=[0,.17,.375,.58,.79,1];
 function at(i,j,tier){
  const [x,edge,y]=toe[i];
  return [x,mix(y+.025,threshold,tier/4),mix(edge,face+.065,rows[j])];
 }
 for(let tier=0;tier<5;tier++){
  for(let i=1;i<toe.length;i++){
   const a=at(i-1,tier+1,tier),b=at(i,tier+1,tier),d=at(i-1,tier,tier),e=at(i,tier,tier);
   quad4(out,'base',b,a,d,e,c.pave);
   if(tier<4)quad4(out,'base',a,b,at(i,tier+1,tier+1),at(i-1,tier+1,tier+1),c.base);
  }
  for(const i of [0,2]){
   const a=at(i,tier+1,tier),b=at(i,tier,tier);
   const points=[[a[0],a[1]-.52,a[2]],[b[0],b[1]-.52,b[2]],b,a];
   quad4(out,'base',...(i===0?points.toReversed():points),c.base);
  }
 }
}
function correos(out,detail){
 shell(out,detail);
 frontage(out,detail);
 roof(out,detail);
 entrance(out);
}
export const buildSkyline=out=>correos(out,0);
export const buildDistrict=out=>correos(out,1);
export const buildStreet=out=>correos(out,2);
export const buildCloseup=out=>correos(out,3);

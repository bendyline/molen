import plan from './exterior-fit.json' with { type: 'json' };
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stone: {graph:'stone_limestone',slot:'foundation',roughness:.86},
  finish: {graph:'stone_ashlar',slot:'wall',roughness:.83},
  metal: {graph:'metal_painted',slot:'roof',roughness:.55,metallic:.22},
  glass: {localRef:'palette:#597276',name:'blue grey glazing',slot:'window',
    roughness:.34,metallic:.16,baseColorFactor:[.31,.40,.43,1]},
};
const c={base:[.62,.58,.50],paper:[.89,.87,.81],terra:[.59,.43,.37],terraLight:[.69,.55,.46],
  light:[.78,.80,.76],zinc:[.61,.68,.67],grey:[.51,.58,.57],dark:[.37,.42,.40],
  glass:[.46,.59,.63],darkGlass:[.34,.49,.53]};

function face(out,role,pts,color,up=false) {
  let n=normalFor(pts[0],pts[1],pts[2]);
  if(up&&n[1]<0){pts=pts.toReversed();n=normalFor(pts[0],pts[1],pts[2]);}
  if(pts.length===4)quad(out,role,pts,n,color);
  else out.addTriangle(role,'palette:#ffffff',pts,n,[[0,0],[1,0],[.5,1]],color);
}
const xyz=([x,z],y)=>[x,y,z];
const mix=(a,b,t)=>a.map((u,i)=>u+t*(b[i]-u));
function layout([a,b,c,d],u,v){
 return mix(mix(a,b,u),mix(d,c,u),v);
}
function band(out,outline,lo,hi,role,color,roof=false){
 const area=outline.reduce((sum,[x,z],i)=>{
  const [a,b]=outline[(i+1)%outline.length];
  return sum+x*b-a*z;
 },0);
 for(let i=0;i<outline.length;i++){
  const a=outline[i],b=outline[(i+1)%outline.length];
  const edge=[xyz(a,lo),xyz(b,lo),xyz(b,hi),xyz(a,hi)];
  face(out,role,area>0?edge.toReversed():edge,color);
 }
 if(roof)for(let i=1;i<outline.length-1;i++){
  face(out,role,[xyz(outline[0],hi),xyz(outline[i],hi),xyz(outline[i+1],hi)],color,true);
 }
}
function course(out,a,b,lo,hi,count,windowColor,shift){
 const length=Math.hypot(...b.map((n,i)=>n-a[i]));
 const direction=[(b[1]-a[1])/length,-(b[0]-a[0])/length];
 const at=(t,y,offset)=>xyz(mix(a,b,t).map((v,i)=>v+offset*direction[i]),y);
 for(let i=0;i<count;i++){
  const u=(i+.15)/count,v=(i+.85)/count;
  face(out,'glass',[at(u,lo,shift),at(v,lo,shift),at(v,hi,shift),at(u,hi,shift)].reverse(),i%5?windowColor:c.darkGlass);
  if(count<13)continue;
  const mid=(u+v)*.5;
  face(out,'metal',[at(mid-.002,lo,shift+.02),at(mid+.002,lo,shift+.02),at(mid+.002,hi,shift+.02),at(mid-.002,hi,shift+.02)].reverse(),c.light);
 }
}
function factory(out,detail){
 const ring=plan.historic;
 band(out,ring,plan.floor,5.4,'stone',c.terra);
 band(out,ring,5.4,12.1,'finish',c.terraLight);
 band(out,ring,12.1,12.85,'metal',c.paper);
 const rows=[5,9,14,14][detail];
 for(let i=0;i<rows;i++){
  const v=i/rows,w=(i+1)/rows,crest=v+(w-v)*.59;
  const a=layout(ring,.003,v),b=layout(ring,.997,v);
  const e=layout(ring,.003,crest),f=layout(ring,.997,crest);
  const g=layout(ring,.003,w),h=layout(ring,.997,w);
  const cap=detail>1?15.3:15.0;
  face(out,'metal',[xyz(a,12.79),xyz(b,12.79),xyz(f,cap),xyz(e,cap)],i%3===1?c.grey:c.zinc,true);
  face(out,'metal',[xyz(e,cap),xyz(f,cap),xyz(h,12.79),xyz(g,12.79)],c.grey,true);
  face(out,'metal',[xyz(a,12.79),xyz(g,12.79),xyz(e,cap)],c.light);
  face(out,'metal',[xyz(b,12.79),xyz(f,cap),xyz(h,12.79)],c.light);
  if(detail>0){
   for(const part of [.18,.38,.58,.78]){
    const aw=mix(e,f,part),bw=mix(e,f,part+.037);
    const cw=mix(g,h,part),dw=mix(g,h,part+.037);
    face(out,'glass',[xyz(aw,cap+.037),xyz(bw,cap+.037),xyz(dw,12.847),xyz(cw,12.847)],c.darkGlass,true);
   }
  }
  if(detail>1){
   for(const part of [.10,.21,.33,.45,.56,.68,.80,.90]){
    const aw=mix(a,b,part),bw=mix(a,b,part+.004);
    const cw=mix(e,f,part),dw=mix(e,f,part+.004);
    face(out,'metal',[xyz(aw,12.823),xyz(bw,12.823),xyz(dw,cap+.033),xyz(cw,cap+.033)],c.light,true);
   }
  }
 }
 if(detail===0)return;
 for(let i=0;i<4;i++){
  const a=ring[i],b=ring[(i+1)%4],count=[0,8,14,21][detail];
  course(out,a,b,7.20,10.84,count,c.darkGlass,.085);
  if(detail>1)course(out,a,b,3.32,5.12,count,c.glass,.09);
 }
 const [a,b]=ring;
 const glass=Array.from({length:4},(_,i)=>mix(a,b,.5+(i-1.5)*.027));
 for(let i=0;i<3;i++){
  face(out,'glass',[xyz(glass[i],2.35),xyz(glass[i+1],2.35),xyz(glass[i+1],7.10),xyz(glass[i],7.10)]
   .map(p=>[p[0],p[1],p[2]+.047]).reverse(),i===1?c.darkGlass:c.glass);
 }
}
function loftHall(out,outline,bottom,high,color,profile){
 const n=profile.length-1;
 for(let i=0;i<n;i++){
  const [v,rise]=profile[i];
  const [w,newRise]=profile[i+1];
  const a=layout(outline,.08,v),b=layout(outline,.90,v);
  const e=layout(outline,.08,w),f=layout(outline,.90,w);
  face(out,'metal',[xyz(a,high+rise),xyz(b,high+rise),xyz(f,high+newRise),xyz(e,high+newRise)],color,true);
  face(out,'finish',[xyz(a,bottom),xyz(a,high+rise),xyz(e,high+newRise),xyz(e,bottom)],c.paper);
  face(out,'finish',[xyz(b,bottom),xyz(f,bottom),xyz(f,high+newRise),xyz(b,high+rise)],c.paper);
 }
}
function congress(out,detail){
 const modern=plan.hallFoot;
 band(out,modern,plan.floor,5.0,'stone',c.base);
 band(out,modern,5.0,13.2,'finish',c.paper);
 band(out,modern,13.2,13.8,'metal',c.light,true);
 const upper=modern.map(([x,z])=>[x,.66*z+10]);
 const profile=detail===0?[[0,0],[.28,9.2],[.67,14.2],[1,0]]:
  [[0,0],[.14,4.6],[.28,9.2],[.47,13.3],[.67,14.2],[.82,10.4],[1,0]];
 loftHall(out,upper,13.77,13.8,c.grey,profile);
 if(detail>0){
  const count=[0,8,14,23][detail];
  course(out,modern[2],modern[3],4.8,12.38,count,c.glass,.095);
  course(out,modern[0],modern[1],6.3,10.9,count,c.darkGlass,.082);
  course(out,modern[3],modern[0],6.3,10.9,Math.ceil(count/3),c.darkGlass,.078);
 }
 foyer(out,detail);
 entrance(out,detail);
}

function foyerGrade(x){
 const levels=plan.entry.groundProfile;
 if(x<levels[0][0])return levels[0][1];
 if(x>=levels.at(-1)[0])return levels.at(-1)[1];
 const i=levels.findIndex(([a])=>a>x);
 const [ax,ay]=levels[i-1], [bx,by]=levels[i];
 return ay+(by-ay)*(x-ax)/(bx-ax);
}

function foyer(out,detail){
 const curve=plan.curved;
 const inset=curve.map(([x,z])=>[x,106.5+(z-106.5)*.87]);
 band(out,curve,12.47,13.65,'metal',c.paper,true);
 for(let i=0;i<curve.length;i++){
  const j=(i+1)%curve.length;
  const a=inset[i],b=inset[j],al=foyerGrade(a[0]),bl=foyerGrade(b[0]);
  face(out,'stone',[xyz(a,plan.floor),xyz(b,plan.floor),xyz(b,bl),xyz(a,al)].reverse(),c.paper);
  face(out,'glass',[xyz(a,al),xyz(b,bl),xyz(b,12.50),xyz(a,12.50)].reverse(),i%2?c.glass:c.darkGlass);
  if(detail===0||i===0)continue;
  tube(out,'metal',xyz(a,al),xyz(a,12.51),.147,c.light,[4,4,6,8][detail]);
  if(detail>1)tube(out,'metal',xyz(a,4.77),xyz(b,4.77),.074,c.light,[4,4,5,7][detail]);
 }
 if(detail===0)return;
 for(const [x,z] of [[-178,111.0],[-169,114.76],[-159,115.87],[-149,114.72],[-140,111.35]]){
  tube(out,'metal',[x,foyerGrade(x)-.12,z],[x,12.52,z],.345,c.paper,[4,5,8,12][detail]);
 }
 if(detail===1)return;
 const ia=inset[5],ib=inset[6];
 const door=Array.from({length:5},(_,i)=>mix(ia,ib,.13+i*.18));
 const toFrame=([x,z],y)=>[x,y,z+.087];
 for(let i=1;i<door.length;i++){
  const a=door[i-1],b=door[i],lo=foyerGrade(a[0])+.03;
  const head=Math.max(foyerGrade(a[0]),foyerGrade(b[0]))+2.48;
  face(out,'glass',[toFrame(a,lo),toFrame(b,foyerGrade(b[0])+.03),toFrame(b,head),toFrame(a,head)].reverse(),c.darkGlass);
  tube(out,'metal',toFrame(a,lo),toFrame(a,head),.054,c.light,6);
  tube(out,'metal',toFrame(a,head),toFrame(b,head),.051,c.light,6);
 }
}

function entrance(out,detail){
 if(detail===0)return;
 const rows=plan.entry.sections;
 for(let i=1;i<rows.length;i++){
  const a=rows[i-1],b=rows[i];
  for(let j=1;j<a.length;j++)face(out,'stone',[a[j-1],b[j-1],b[j],a[j]],c.paper,true);
  const edge=a.at(-1),next=b.at(-1);
  face(out,'stone',[[edge[0],edge[1]-.25,edge[2]],edge,next,[next[0],next[1]-.25,next[2]]],c.base);
 }
}

function build(out,detail){
 factory(out,detail);
 congress(out,detail);
}
export const buildSkyline=outward(out=>build(out,0), { grade: -3 });
export const buildDistrict=outward(out=>build(out,1), { grade: -3 });
export const buildStreet=outward(out=>build(out,2), { grade: -3 });
export const buildCloseup=outward(out=>build(out,3), { grade: -3 });

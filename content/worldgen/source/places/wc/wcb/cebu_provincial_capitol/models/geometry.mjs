import plan from './exterior-fit.json' with {type:'json'};
import {normalFor} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {box,quad,tube} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces={
 wall:{graph:'plaster_lime',slot:'wall',roughness:.86},
 stone:{graph:'stone_limestone',slot:'trim',roughness:.81},
 base:{graph:'stone_ashlar',slot:'foundation',roughness:.92},
 roof:{graph:'stone_limestone_raw',slot:'roof',roughness:.90},
 bronze:{graph:'metal_painted',slot:'trim',roughness:.53,metallic:.32},
 green:{graph:'stone_marble',slot:'trim',roughness:.75},
 pane:{localRef:'palette:#49544f',name:'dark louver and glazing',slot:'window',
  roughness:.54,baseColorFactor:[.28,.32,.30,1]},
};
const c={pale:[.93,.92,.86],white:[.97,.96,.91],light:[.88,.87,.82],wall:[.91,.89,.83],
 shadow:[.69,.70,.66],roof:[.62,.64,.58],base:[.71,.71,.66],green:[.37,.49,.40],
 glass:[.37,.46,.42],dark:[.33,.38,.35],gold:[.66,.50,.26],bronze:[.59,.44,.24]};
const center=2.08, turn=2*Math.PI;
const at=([x,z],y)=>[x,y,z];
const lerp=(a,b,t)=>a.map((u,i)=>u+(b[i]-u)*t);
function face(out,role,pts,color,positiveY=false){
 let n=normalFor(pts[0],pts[1],pts[2]);
 if(positiveY&&n[1]<0){pts=pts.toReversed();n=normalFor(pts[0],pts[1],pts[2]);}
 if(pts.length===4)quad(out,role,pts,n,color);
 else out.addTriangle(role,'palette:#ffffff',pts,n,[[0,0],[1,0],[.5,1]],color);
}
const area=ring=>ring.reduce((sum,[x,z],i)=>{
 const [u,v]=ring[(i+1)%ring.length];return sum+x*v-u*z;
},0);
function mass(out,{ring,tri},role,lo,hi,color,cap=false){
 const reverse=area(ring)>0;
 for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length];
  const p=[at(a,lo),at(b,lo),at(b,hi),at(a,hi)];
  face(out,role,reverse?p.toReversed():p,color);
 }
 if(cap)for(let i=0;i<tri.length;i+=3)face(out,role,tri.slice(i,i+3).map(j=>at(ring[j],hi)),color,true);
}
function frame([nx,nz],x,z){
 return (u,y,d=0)=>[x+nz*u+nx*d,y,z-nx*u+nz*d];
}
function panel(out,role,p,a,b,lo,hi,d,col){
 face(out,role,[p(a,lo,d),p(b,lo,d),p(b,hi,d),p(a,hi,d)],col);
}
function sill(out,p,w,y,detail){
 panel(out,'stone',p,-w,w,y-.12,y+.04,.109,c.pale);
 if(detail>0)face(out,'stone',[p(-w,y+.04,0),p(w,y+.04,0),p(w,y+.04,.11),p(-w,y+.04,.11)],c.white,true);
}
function aperture(out,p,w,lo,hi,detail){
 panel(out,'stone',p,-w-.13,w+.13,lo-.12,hi+.12,.035,c.light);
 panel(out,'pane',p,-w,w,lo,hi,.058,c.glass);
 if(detail===0)return;
 sill(out,p,w+.26,lo-.11,detail);
 for(const u of [-.5,0,.5]){
  panel(out,'bronze',p,u*w-.024,u*w+.024,lo,hi,.071,c.shadow);
 }
 panel(out,'bronze',p,-w,w,(lo+hi)*.5,(lo+hi)*.5+.038,.073,c.shadow);
 if(detail>1)for(const t of [.22,.41,.70,.85]){
  const y=lo+(hi-lo)*t;
  panel(out,'pane',p,-w,w,y,y+.031,.072,c.dark);
 }
}
function arcWindows(out,piece,lo,hi,detail,filter){
 if(detail===0)return;
 const {ring}=piece,sign=area(ring)>0?1:-1;
 for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length],dx=b[0]-a[0],dz=b[1]-a[1],w=Math.hypot(dx,dz);
  if(w<4.3||!filter(i,a,b))continue;
  const n=Math.max(1,Math.round(w/(detail===1?6.1:4.7)));
  for(let j=0;j<n;j++){
   const [x,z]=lerp(a,b,(j+.5)/n);
   const p=frame([sign*dz/w,-sign*dx/w],x,z);
   aperture(out,p,.82,lo,lo+1.63,detail-1);
   aperture(out,p,.87,hi,hi+2.12,detail-1);
  }
 }
}
function soffit(out,{ring,tri},level){
 for(let i=0;i<tri.length;i+=3){
  const vertices=tri.slice(i,i+3).map(j=>at(ring[j],level));
  const n=normalFor(...vertices);
  face(out,'stone',n[1]>0?vertices.toReversed():vertices,c.shadow);
 }
}
function wing(out,piece,top,detail,returnWing=false){
 const terrace=returnWing?(piece.passageRoof??2.95):2.38;
 const low=returnWing?piece.below:[piece];
 if(returnWing)soffit(out,piece,terrace);
 if(detail===0){
  for(const base of low)mass(out,base,'wall',plan.base,terrace,c.wall);
  mass(out,piece,'roof',terrace,top+.25,c.pale,true);
  return;
 }
 for(const base of low){
  mass(out,base,'base',plan.base,-.45,c.base);
  mass(out,base,'wall',-.45,terrace,c.wall);
 }
 mass(out,piece,'stone',terrace,terrace+.24,c.light,true);
 mass(out,piece,'wall',terrace+.24,top-.39,c.pale);
 mass(out,piece,'stone',top-.39,top,c.white,true);
 mass(out,piece,'roof',top,top+.25,c.roof,true);
 arcWindows(out,piece,.17,returnWing?Math.max(3.92,terrace+.28):5.09,detail,(i,a,b)=>!returnWing||Math.max(a[1],b[1])<30);
 if(detail>0&&returnWing){
  for(const sub of piece.below)arcWindows(out,sub,.17,Math.max(3.92,terrace+.28),detail,(_,a,b)=>a[1]>35.8&&b[1]>35.8);
 }
}
function radial(out,[x,z],sections,n,role,col){
 const sample=([r,y])=>Array.from({length:n},(_,i)=>{
  const theta=i*turn/n;return [x+r*Math.sin(theta),y,z+r*Math.cos(theta)];
 });
 const rows=sections.map(sample);
 for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){
  const k=(i+1)%n;
  face(out,role,[rows[j-1][i],rows[j-1][k],rows[j][k],rows[j][i]],col);
 }
 for(let i=1;i<n-1;i++){
  const ring=rows.at(-1);face(out,role,[ring[0],ring[i],ring[i+1]],col,true);
 }
}
function dome(out,detail){
 const site=[2.49,11.95];
 radial(out,site,[[6.34,12.13],[6.34,12.57],[6.03,12.86],[6.03,14.81],[6.16,15.15]],8,'stone',c.white);
 const cap=[[5.68,15.15],[5.68,15.51],[5.58,16.33],[5.24,17.36],[4.65,18.46],
  [3.78,19.47],[2.75,20.24],[1.61,20.81],[.61,21.13],[.28,21.38],[.162,21.67],[.065,21.93]];
 radial(out,site,detail===0?cap.filter((_,i)=>i%2===0||i===cap.length-1):cap,[8,16,28,40][detail],'wall',c.pale);
 if(detail===0)return;
 for(const [nx,nz] of [[1,0],[-1,0],[0,1],[0,-1]]){
  const p=frame([nx,nz],site[0]+nx*5.61,site[1]+nz*5.61);
  aperture(out,p,.31,13.09,14.36,detail-1);
 }
}
function figure(out,x,z,detail){
 const y=12.67,n=[4,5,7,10][detail];
 box(out,'stone',[x-.75,y-.51,z-.63],[x+.75,y-.16,z+.63],c.pale);
 radial(out,[x,z],[[.39,y-.17],[.35,y+.22],[.25,y+1.12],[.34,y+1.39],[.19,y+1.79],[.11,y+1.93]],n,'bronze',c.gold);
 radial(out,[x,z],[[.146,y+1.84],[.196,y+1.96],[.183,y+2.11],[.112,y+2.22]],n,'bronze',c.gold);
 if(detail>1){
  const sign=x<center?-1:1;
  tube(out,'bronze',[x+sign*.21,y+1.68,z],[x+sign*.55,y+1.35,z+.13],.082,c.bronze,n);
  tube(out,'bronze',[x-sign*.19,y+1.67,z],[x-sign*.37,y+1.22,z+.18],.079,c.gold,n);
 }
}
const profile=x=>24.851-2.73*(1-((x-center)/9.337)**2);
function portico(out,detail){
 const block=plan.parts.central,curved=block.curved;
 const entry=plan.step.threshold;
 if(detail===0){
  mass(out,block,'base',plan.base,entry,c.base,true);
  mass(out,curved,'wall',entry,12.42,c.pale,true);
  for(const x of [-6.16,10.30])figure(out,x,23.39,detail);
  dome(out,detail);
  return;
 }
 mass(out,block,'base',plan.base,entry,c.base,true);
 mass(out,curved,'wall',entry,4.21,c.pale);
 mass(out,curved,'stone',4.21,4.58,c.light);
 mass(out,curved,'wall',4.58,11.0,c.wall);
 mass(out,curved,'stone',11,11.43,c.white);
 mass(out,curved,'wall',11.43,12.20,c.pale);
 mass(out,curved,'roof',12.20,12.42,c.roof,true);
 arcWindows(out,block,.17,5.56,detail,(i,a,b)=>!(a[1]>24&&b[1]>24));
 for(const x of [-6.16,10.30])figure(out,x,23.39,detail);
 if(detail>0){
  const bays=[[-4.94,-2.62],[-.91,1.42],[3.18,5.49]];
  for(const [a,b] of bays){
   const x=center+(a+b)*.5,w=(b-a)/2;
   const p=frame([0,1],x,profile(x)+.12);
   panel(out,'green',p,-w-.39,w+.39,entry+.03,entry+4.02,.12,c.green);
   panel(out,'pane',p,-w,w,entry+.05,entry+3.77,.16,c.dark);
   for(const t of [-.5,0,.5]){
    panel(out,'bronze',p,t*w-.034,t*w+.034,entry+.06,entry+3.75,.171,c.shadow);
   }
   panel(out,'bronze',p,-w,w,entry+2.60,entry+2.66,.175,c.shadow);
  }
  for(const from of [-6.45,-3.30,-.38,2.14,4.65,7.54,10.65]){
   const z=profile(from)+.03,r=detail>1?.26:.24;
   tube(out,'stone',[from,4.56,z],[from,10.22,z],r,c.pale,detail>1?8:4);
   box(out,'stone',[from-.38,4.55,z-.29],[from+.38,4.85,z+.29],c.white);
   box(out,'stone',[from-.4,10.07,z-.30],[from+.4,10.42,z+.3],c.white);
  }
  for(const x of [-4.38,-1.40,1.51,4.52,7.70]){
   aperture(out,frame([0,1],x,profile(x)+.11),.59,5.62,9.45,detail-1);
  }
  const rail=curved.ring.slice(5,22);
  for(let i=1;i<rail.length;i++){
   const a=rail[i-1],b=rail[i];
   face(out,'stone',[[a[0],4.56,a[1]+.49],[b[0],4.56,b[1]+.49],[b[0],5.29,b[1]+.49],[a[0],5.29,a[1]+.49]],c.white);
   if(detail>1) {
    const x=(a[0]+b[0])*.5,z=(a[1]+b[1])*.5+.51;
    tube(out,'stone',[x,4.63,z],[x,5.21,z],.052,c.light,4);
   }
  }
 }
 dome(out,detail);
}
function steps(out,detail){
 const {front,threshold,edges}=plan.step,n=[5,9,16,16][detail];
 for(let i=1;i<edges.length;i++){
  const [a,z,y]=edges[i-1],[b,v,w]=edges[i];
  for(let j=0;j<n;j++){
   const t=j/n,u=(j+1)/n;
   const p=front+(z-front)*t,q=front+(v-front)*t,n0=front+(z-front)*u,m=front+(v-front)*u;
   const high=threshold+(y-threshold)*t,hi=threshold+(w-threshold)*t;
   const low=threshold+(y-threshold)*u,lo=threshold+(w-threshold)*u;
   face(out,'stone',[[a,high,p],[b,hi,q],[b,hi,m],[a,high,n0]],c.white,true);
   face(out,'base',[[a,low,n0],[b,lo,m],[b,hi,m],[a,high,n0]],c.base);
   const floor=Math.min(y,w)-.52;
   if(i===1)face(out,'base',[[a,floor,n0],[a,floor,p],[a,high,p],[a,high,n0]],c.base);
   if(i===edges.length-1)face(out,'base',[[b,floor,q],[b,floor,m],[b,hi,m],[b,hi,q]],c.base);
  }
 }
}
function build(out,detail){
 const {parts}=plan;
 wing(out,parts.east,10.59,detail);
 wing(out,parts.west,10.59,detail);
 wing(out,parts.eastReturn,7.96,detail,true);
 wing(out,parts.westReturn,7.96,detail,true);
 portico(out,detail);
 steps(out,detail);
}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);

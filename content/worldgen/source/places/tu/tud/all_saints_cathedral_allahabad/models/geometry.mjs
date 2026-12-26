import plan from './exterior-fit.json' with {type:'json'};
import {normalFor} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {box,quad,tube} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces={
 wall:{graph:'stone_limestone',slot:'wall',roughness:.91},
 dress:{graph:'stone_ashlar',slot:'trim',roughness:.86},
 base:{graph:'stone_ashlar',slot:'foundation',roughness:.94},
 roof:{graph:'tile_flat',slot:'roof',roughness:.83},
 glass:{localRef:'palette:#444443',name:'recessed leaded glazing',
  slot:'window',roughness:.5,metallic:.06,baseColorFactor:[.22,.28,.29,1]},
 door:{localRef:'palette:#655348',name:'recessed dark wood',slot:'door',roughness:.83,baseColorFactor:[.34,.29,.24,1]},
};
const c={stone:[.88,.80,.65],light:[.94,.87,.73],shadow:[.62,.56,.48],rust:[.63,.43,.34],
 dress:[.78,.59,.46],base:[.70,.63,.53],tile:[.61,.37,.30],tileShade:[.48,.32,.28],
 dark:[.37,.45,.47],wisteria:[.38,.37,.46],blue:[.34,.45,.58],arm:[.48,.42,.35]};
const mid=-4.7, turn=Math.PI*2;
function face(out,role,pts,color,up=false){
 let n=normalFor(pts[0],pts[1],pts[2]);
 if(up&&n[1]<0){pts=pts.toReversed();n=normalFor(pts[0],pts[1],pts[2]);}
 if(pts.length===4)quad(out,role,pts,n,color);
 else out.addTriangle(role,'palette:#ffffff',pts,n,[[0,0],[1,0],[.5,1]],color);
}
const at=([x,z],y)=>[x,y,z];
const pLerp=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t);
function slab(out,slot,lo,hi,col){
 const {outline:ring,triangles}=plan;
 for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length];
  face(out,slot,[at(b,lo),at(a,lo),at(a,hi),at(b,hi)],col);
 }
 for(let i=0;i<triangles.length;i+=3){
  face(out,slot,triangles.slice(i,i+3).map(j=>at(ring[j],hi)),col,true);
 }
}
function pitched(out,from,to,ridge,over=0){
 const [x0,y,z0]=from,[x1,,z1]=to,center=(x0+x1)*.5;
 const a=[x0,y,z0-over],b=[center,ridge,z0-over],d=[x1,y,z0-over];
 const A=[x0,y,z1+over],B=[center,ridge,z1+over],D=[x1,y,z1+over];
 face(out,'roof',[a,A,B,b],c.tileShade,true);
 face(out,'roof',[b,B,D,d],c.tile,true);
 face(out,'wall',[a,b,d],c.stone);
 face(out,'wall',[D,B,A],c.stone);
}
function edgeBand(out,w,d,lo,hi,x,z,slot,col){
 box(out,slot,[x-w/2,lo,z-d/2],[x+w/2,hi,z+d/2],col);
}
function pointCylinder(out,x,z,profile,sides,role,col){
 const ring=([radius,y])=>Array.from({length:sides},(_,i)=>[x+radius*Math.sin(turn*i/sides),y,z+radius*Math.cos(turn*i/sides)]);
 const rings=profile.map(ring);
 for(let j=1;j<rings.length;j++)for(let i=0;i<sides;i++){
  const k=(i+1)%sides;
  face(out,role,[rings[j-1][i],rings[j-1][k],rings[j][k],rings[j][i]],col);
 }
 const last=rings.at(-1);
 for(let i=1;i<sides-1;i++)face(out,role,[last[0],last[i],last[i+1]],col,true);
}
function axes(side,x,z){
 const [nx,nz]=side;
 return (u,y,d=0)=>[x+nz*u+nx*d,y,z-nx*u+nz*d];
}
function pointedPath(w,h,n){
 const arc=Array.from({length:n+1},(_,i)=>{
  const t=i/n,d=2-t;
  return [(t-1)*w,h*Math.sqrt((4-d*d)/3)];
 });
 return arc.concat(arc.slice(0,-1).reverse().map(([x,y])=>[-x,y]));
}
function lancet(out,p,w,lo,spring,tip,detail,col=c.dark,wood=false){
 const path=pointedPath(w,tip-spring,[3,4,7,8][detail]);
 const trim=wood?.34:.16;
 const depth=wood?.025:.027;
 const opening=wood?'door':'glass';
 face(out,opening,[p(-w,lo,depth),p(w,lo,depth),p(w,spring,depth),p(-w,spring,depth)],col);
 for(let i=1;i<path.length;i++){
  const [u,y]=path[i-1],[v,b]=path[i];
  const y0=spring+y,y1=spring+b;
  if(v-u>.0001)face(out,opening,[p(u,spring-.004,depth),p(v,spring-.004,depth),p(v,y1,depth),p(u,y0,depth)],col);
  const uo=u*(1+trim/w),vo=v*(1+trim/w);
  face(out,'dress',[p(u,y0,.085),p(v,y1,.085),p(vo,y1+trim,.122),p(uo,y0+trim,.122)],c.dress);
 }
 face(out,'dress',[p(-w-trim,lo,.09),p(-w,lo,.09),p(-w,spring,.115),p(-w-trim,spring+trim,.115)],c.dress);
 face(out,'dress',[p(w,lo,.09),p(w+trim,lo,.09),p(w+trim,spring+trim,.115),p(w,spring,.115)],c.dress);
 if(detail>1&&!wood){
  const T=[-.49,.49];
  for(const t of T)tube(out,'dress',p(w*t,lo,.116),p(w*t,spring+.19,.116),.046,c.light,4);
  tube(out,'dress',p(-w,lo+(spring-lo)*.51,.113),p(w,lo+(spring-lo)*.51,.113),.061,c.light,4);
 }
}
function rose(out,p,r,y,detail){
 const n=[12,18,28,40][detail];
 const q=(a,rad,d)=>p(Math.sin(a)*rad,y+Math.cos(a)*rad,d);
 for(let i=0;i<n;i++){
  const a=turn*i/n,b=turn*(i+1)/n;
  face(out,'glass',[p(0,y,.045),q(b,r,.045),q(a,r,.045)],i%4===0?c.wisteria:i%3===0?c.blue:c.dark);
  face(out,'dress',[q(b,r,.11),q(a,r,.11),q(a,r+.24,.14),q(b,r+.24,.14)],c.dress);
  if(detail>0)face(out,'dress',[q(b,r*.43,.113),q(a,r*.43,.113),q(a,r*.50,.14),q(b,r*.50,.14)],c.light);
 }
 if(detail===0)return;
 const count=[0,8,12,12][detail];
 for(let i=0;i<count;i++){
  const a=turn*i/count;
  tube(out,'dress',q(a,.25,.12),q(a,r*.96,.12),.067,c.light,4);
  if(detail>1){
   tube(out,'dress',q(a-.095,r*.73,.13),q(a,r*.96,.13),.045,c.light,4);
   tube(out,'dress',q(a+.095,r*.73,.13),q(a,r*.96,.13),.045,c.light,4);
  }
 }
}
function stairs(out,detail){
 const {threshold,entryZ,edges}=plan.step,count=[3,4,7,7][detail];
 for(let i=1;i<edges.length;i++){
  const [x,z,y]=edges[i-1],[u,v,w]=edges[i];
  for(let j=0;j<count;j++){
   const a=j/count,b=(j+1)/count;
   const s=entryZ+(z-entryZ)*a,t=entryZ+(v-entryZ)*a;
   const e=entryZ+(z-entryZ)*b,f=entryZ+(v-entryZ)*b;
   const hy=threshold+(y-threshold)*a,iy=threshold+(w-threshold)*a;
   const ly=threshold+(y-threshold)*b,my=threshold+(w-threshold)*b;
   face(out,'wall',[[x,hy,s],[u,iy,t],[u,iy,f],[x,hy,e]],c.light,true);
   face(out,'base',[[x,j===count-1?ly-.5:ly,e],[u,j===count-1?my-.5:my,f],[u,iy,f],[x,hy,e]],c.base);
   const floor=Math.min(y,w)-.56;
   if(i===1)face(out,'base',[[x,floor,e],[x,floor,s],[x,hy,s],[x,hy,e]],c.base);
   if(i===edges.length-1)face(out,'base',[[u,floor,t],[u,floor,f],[u,iy,f],[u,iy,t]],c.base);
  }
 }
}
function westFront(out,detail){
 const z=44.238;
 box(out,'wall',[-14.63,7.5,41.97],[7.01,11.95,43.64],c.stone);
 box(out,'wall',[-10.95,7.48,43.05],[2.19,11.99,z],c.stone);
 box(out,'wall',[-11.32,11.7,41.96],[2.08,17.46,z],c.stone);
 face(out,'wall',[[2.08,17.43,z],[-4.62,23.45,z],[-11.3,17.43,z]],c.light);
 if(detail>0){
  tube(out,'dress',[-11.4,17.45,z],[-4.62,23.46,z],.175,c.dress,4);
  tube(out,'dress',[-4.62,23.46,z],[2.18,17.45,z],.175,c.dress,4);
  const frame=axes([0,1],mid,z);
  rose(out,frame,3.94,14.42,detail);
  lancet(out,frame,2.26,.80,4.74,7.99,detail,c.arm,true);
  lancet(out,axes([0,1],mid-5.21,z),.62,3.54,7.62,9.40,detail);
  lancet(out,axes([0,1],mid+5.28,z),.62,3.54,7.62,9.40,detail);

  if(detail>1){
    // Paired projecting piers flank the rose and meet the gable.
    for(const dx of [-5.93,5.93]){
      const x=mid+dx;
      box(out,'dress',[x-.33,.38,z-.27],[x+.33,18.04,z+.39],c.light);
      pointCylinder(out,x,z+.08,[[.54,17.86],[.45,18.94],[.14,20.04]],6,'dress',c.dress);
    }
    for(let j=-6;j<=6;j++){
      const x=mid+j*.76;
      box(out,'dress',[x-.084,8.58,z-.09],[x+.084,9.99,z+.19],c.dress);
    }
    box(out,'dress',[mid-.10,23.25,z-.14],[mid+.1,24.92,z+.14],c.dress);
    box(out,'dress',[mid-.56,24.19,z-.12],[mid+.56,24.38,z+.12],c.dress);
  }
  const trim=frame;
  for(const factor of (detail===1?[]:[1.12,1.25])){
   const p=pointedPath(2.26*factor,3.25*factor,[3,6,8,10][detail]);
   for(let i=1;i<p.length;i++){
    const [a,y]=p[i-1],[b,w]=p[i];
    tube(out,'dress',trim(a,4.74+y,.15),trim(b,4.74+w,.15),.11,c.light,4);
   }
  }
  tube(out,'dress',frame(0,.86,.14),frame(0,4.65,.14),.067,c.light,4);
  if(detail>1){
   for(const y of [1.27,2.39,3.56,4.37]){
    for(const u of [-1.05,1.05]){
     tube(out,'dress',frame(u-.75,y,.083),frame(u+.75,y,.083),.042,c.rust,4);
    }
   }
   box(out,'dress',[-10.4,9.98,z-.2],[1.12,10.18,z+.21],c.dress);
  }
 }
 const s=[6,8,12,14][detail];
 for(const x of [-12.71,5.07]){
  pointCylinder(out,x,42.62,[[1.60,.18],[1.60,9.05],[1.43,9.42],[1.43,12.94],[1.54,13.12],[1.28,13.52],[1.18,14.25]],s,'wall',c.stone);
  pointCylinder(out,x,42.62,[[1.25,13.95],[1.27,14.42],[1.08,14.66]],s,'dress',c.dress);
 }
 if(detail>0){
  for(const x of [-14.02,-10.29,1.17,6.04]) {
   edgeBand(out,.41,.72,10.74,15.6,x,43.49,'wall',c.stone);
   pointCylinder(out,x,43.49,[[.32,15.39],[.21,16.02],[.085,16.52]],6,'dress',c.dress);
  }
 }
}
function aisle(out,detail){
 box(out,'wall',[-11.16,7.47,-18.7],[1.74,17.23,44.09],c.stone);
 pitched(out,[-11.19,17.23,-18.8],[1.78,17.23,44.04],23.43);
 for(const [side,x0,x1] of [[-1,-15.34,-11.15],[1,1.72,6.15]]){
  const n=side===1?x1:x0,m=side===1?x0:x1;
  for(const [lo,hi] of [[8.83,42.64],[-19.12,-8.91]]){
   const fitX=n+(lo<0?(side===1?-2.24:-.79):0);
   face(out,'roof',[[m,12.54,lo],[fitX,9.91,lo],[fitX,9.91,hi],[m,12.54,hi]],side===1?c.tile:c.tileShade,true);
   box(out,'wall',[Math.min(m,fitX),7.45,lo],[Math.max(m,fitX),9.92,hi],c.stone);
  }
  if(detail===0)continue;
  for(const z of [13.42,19.66,25.95,32.12,38.62]){
   const flank=side===1?(5.675+(z-8.409)*.04048):(-16.0+(z-9.5)*.037);
   const neg=side===1?1.74:-11.16;
   lancet(out,axes([side,0],flank,z),.81,2.18,6.14,8.26,detail);
   lancet(out,axes([side,0],neg,z),.71,13.45,15.32,16.58,detail);
   const pier=flank-side*.43;
   edgeBand(out,.83,.87,.56,11.8,pier,z+2.39,'wall',c.stone);
   edgeBand(out,1.,1.07,10.8,11.24,pier,z+2.39,'dress',c.dress);
   if(detail>1){
    const d=z+2.39;
    const beam=[[pier,10.77,d],[pLerp([pier,10.9,d],[neg,15.37,d],.45)[0],13.32,d],[neg,15.64,d]];
    for(let i=1;i<beam.length;i++)tube(out,'wall',beam[i-1],beam[i],.41,c.stone,5);
   }
  }
 }
}
function transept(out,detail){
 const center=-.91;
 for(const [start,end,side] of [[-21.83,-10.9,-1],[1.65,9.21,1]]){
  box(out,'wall',[start,7.48,-6.91],[end,15.83,6.73],c.stone);
  const u=side===1?end:start;
  const from=[start,15.8,-6.96],to=[end,15.8,6.77];
  for(const startZ of [from[2],to[2]]){
   face(out,'roof',[[from[0],15.83,startZ],[to[0],15.83,startZ],[to[0],21.72,center],[from[0],21.72,center]],side===1?c.tile:c.tileShade,true);
  }
  const gable=[[u,15.81,from[2]],[u,21.72,center],[u,15.81,to[2]]];
  face(out,'wall',side<0?gable.toReversed():gable,c.stone);
  if(detail===0)continue;
  const p=axes([side,0],u,center);
  rose(out,p,2.08,13.23,detail);
  for(const z of [-5.7,4.96]){
   edgeBand(out,1.0,1.08,3.8,17.26,u-side*.59,z,'wall',c.stone);
   pointCylinder(out,u-side*.59,z,[[.64,17.14],[.44,17.84],[.14,18.8]],6,'dress',c.dress);
  }
 }
}
function apse(out,detail){
 const ends=plan.outline.slice(7,12);
 const topCenter=[mid,17.9,-17.35];
 const outer=[ends[0],...ends.slice(1)];
 for(let i=1;i<outer.length;i++){
  const a=outer[i-1],b=outer[i],m=pLerp(a,b,.5);
  face(out,'wall',[at(b,7.46),at(a,7.46),at(a,12.9),at(b,12.9)],c.stone);
  face(out,'roof',[at(a,12.9),at(b,12.9),topCenter],i%2===0?c.tile:c.tileShade,true);
  if(detail===0)continue;
  const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
  const s=axes([dz/len,-dx/len],m[0],m[1]);
  lancet(out,s,.91,2.44,7.06,10.86,detail,i%2===0?c.blue:c.wisteria);
  const [x,z]=a;
  const [u,v]=pLerp(a,[mid,-16.95],.075);
  edgeBand(out,.62,.7,1,14.08,u,v,'wall',c.stone);
  pointCylinder(out,u,v,[[.42,13.82],[.28,14.57],[.095,15.60]],6,'dress',c.dress);
 }
}
function tower(out,detail){
 const x=-5.01,z=-.29;
 edgeBand(out,11.19,11.1,15.8,26.46,x,z,'wall',c.stone);
 edgeBand(out,11.51,11.44,20.73,21.18,x,z,'dress',c.dress);
 edgeBand(out,11.65,11.59,26.44,27.22,x,z,'dress',c.light);
 edgeBand(out,11.81,11.77,27.22,28.14,x,z,'wall',c.stone);
 for(const [nx,nz] of [[0,1],[0,-1],[1,0],[-1,0]]){
  const move=(u,y,d=0)=>axes([nx,nz],x+nx*5.72,z+nz*5.72)(u,y,d);
  for(const u of [-4.22,-2.14,0,2.14,4.22]){
   const [a,,b]=move(u,28);
   edgeBand(out,nx===0?1.25:.5,nx===0?.5:1.25,28.02,29.0,a,b,'wall',c.stone);
  }
  if(detail>0){
   for(const u of [-2.77,0,2.77]){
    const [a,,b]=move(u,26,-.136);
    lancet(out,axes([nx,nz],a,b),.81,22.04,24.61,26.22,detail,c.dark);
   }
  }
 }
 const sides=[4,6,8,8][detail];
 for(const tx of [x-5.51,x+5.51])for(const tz of [z-5.45,z+5.45]){
  pointCylinder(out,tx,tz,[[.69,25.88],[.69,28.37],[.52,28.64],[.43,29.06],[.26,29.74],[.15,30.34],[.055,31.08]],sides,'dress',c.light);
 }
}
function build(out,detail){
 slab(out,'base',plan.base,.22,c.base);
 slab(out,'wall',.22,7.52,c.stone);
 aisle(out,detail);
 transept(out,detail);
 apse(out,detail);
 westFront(out,detail);
 tower(out,detail);
 stairs(out,detail);
}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);

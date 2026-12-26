import plan from './exterior-fit.json' with {type:'json'};
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const surfaces={
 wall:{graph:'plaster_lime',slot:'wall',roughness:.91},
 stone:{graph:'stone_granite',slot:'foundation',roughness:.94},
 trim:{graph:'stone_limestone',slot:'trim',roughness:.86},
 roof:{graph:'metal_painted',slot:'roof',roughness:.9},
 steps:{graph:'stone_granite',slot:'foundation',roughness:.91},
 glass:{localRef:'palette:#484443',name:'recessed bronze-framed glazing',slot:'window',roughness:.56,baseColorFactor:[.34,.32,.30,1]},
 bronze:{localRef:'palette:#433b35',name:'dark bronze joinery',slot:'door',roughness:.67,metallic:.18,baseColorFactor:[.36,.31,.27,1]},
};
const c={
 terra:[.84,.36,.205],sun:[.91,.46,.27],shadow:[.76,.34,.195],
 trim:[.83,.64,.47],light:[.93,.75,.57],stone:[.48,.43,.39],
 copper:[.34,.35,.33],pane:[.34,.36,.35],paneLight:[.44,.44,.40],
 frame:[.32,.28,.25],tread:[.68,.64,.59],
};
const tau=Math.PI*2;
const at=([x,z],y)=>[x,y,z];
const lerp=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t);
function face(out,role,points,col,up=false){
 let n=normalFor(points[0],points[1],points[2]);
 if(up&&n[1]<0){points=points.toReversed();n=normalFor(points[0],points[1],points[2]);}
 if(points.length===4)quad(out,role,points,n,col);
 else out.addTriangle(role,'palette:#ffffff',points,n,[[0,0],[1,0],[.5,1]],col);
}
function prism(out,part,role,y0,y1,col,cap=true){
 const {ring,tri}=part;
 const sign=ring.reduce((sum,[x,z],i)=>{
  const [u,v]=ring[(i+1)%ring.length];return sum+x*v-u*z;
 },0);
 for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length];
  const points=[at(b,y0),at(a,y0),at(a,y1),at(b,y1)];
  face(out,role,sign>0?points:points.toReversed(),col);
 }
 if(cap)for(let i=0;i<tri.length;i+=3)face(out,role,tri.slice(i,i+3).map(k=>at(ring[k],y1)),col,true);
}
function frame(x,z,nx=0,nz=1){return (u,y,d=0)=>[x+nz*u+nx*d,y,z-nx*u+nz*d];}
function offset(p,u){return (x,y,d)=>p(x+u,y,d);}
function rect(out,p,x0,x1,y0,y1,role,col,d=.052){face(out,role,[p(x0,y0,d),p(x1,y0,d),p(x1,y1,d),p(x0,y1,d)],col);}
function pane(out,p,a,b,lo,hi,detail,high=false){
 rect(out,p,a-.097,b+.097,lo-.085,hi+.085,'bronze',c.frame,.058);
 rect(out,p,a,b,lo,hi,'glass',high?c.paneLight:c.pane,.101);
 if(detail>1){
  const m=(a+b)*.5,h=lo+(hi-lo)*.68;
  rect(out,p,m-.028,m+.028,lo,hi,'bronze',c.frame,.113);
  rect(out,p,a,b,h-.031,h+.031,'bronze',c.frame,.114);
 }
}
function radial(out,x,z,profile,count,role,col){
 const rings=profile.map(([r,y])=>Array.from({length:count},(_,i)=>{
  const a=tau*i/count;return [x+r*Math.sin(a),y,z+r*Math.cos(a)];
 }));
 for(let j=1;j<rings.length;j++)for(let i=0;i<count;i++){
  const k=(i+1)%count;face(out,role,[rings[j-1][i],rings[j-1][k],rings[j][k],rings[j][i]],col);
 }
 const top=rings.at(-1);
 for(let i=1;i<count-1;i++)face(out,role,[top[0],top[i],top[i+1]],col,true);
}
function rotunda(out,detail){
 const {center:[x,z],r}=plan.rotunda;
 const n=[24,36,60,96][detail];
 radial(out,x,z,[[r,11.96],[r,23.10]],n,'wall',c.terra);
 radial(out,x,z,[[r,23.09],[r+.09,23.20],[r+.25,23.38],[r+.25,23.72],[r-.005,23.9]],n,'trim',c.trim);
 radial(out,x,z,[[r-.065,23.91],[r-.17,24.0]],n,'roof',c.copper);
 const count=detail===0?12:24;
 for(let i=0;i<count;i++){
  const a=tau*(i+.3)/count,sin=Math.sin(a),cos=Math.cos(a);
  const p=frame(x+r*sin,z+r*cos,sin,cos);
  pane(out,p,-.52,.52,13.34,17.15,detail,true);
  if(detail>0)rect(out,p,-.65,.65,13.21,13.36,'trim',c.trim,.139);
 }
 if(detail>1){
  for(let i=0;i<96;i++){
   const a=tau*(i+.36)/96,nx=Math.sin(a),nz=Math.cos(a),p=frame(x+(r+.24)*nx,z+(r+.24)*nz,nx,nz);
   const width=i%3===0?.067:.093;
   rect(out,p,-width,width,23.32,23.55,'wall',i%4===0?c.light:c.terra,.028);
  }
 }
}
function wallWindows(out,detail){
 if(detail===0)return;
 const east=frame(.43,23.235),west=frame(.62,-26.559,0,-1);
 for(const p of [east,west]){
  for(const u of [-21.32,-17.05,-12.79,-8.52,-4.26,0,4.26,8.52,12.79,17.05,21.32]){
   pane(out,p,u-.62,u+.62,9.27,10.55,detail);
   if(u===0)continue;
   pane(out,p,u-.65,u+.65,6.22,8.59,detail);
   if(detail>1&&Math.abs(u)>8.6){
    pane(out,p,u-.57,u+.57,2.46,4.01,detail);
    rect(out,p,u-.86,u+.86,6.11,6.23,'trim',c.trim,.135);
   }
  }
  rect(out,p,-22.4,22.4,5.94,6.055,'trim',c.trim,.065);
 }
 for(const [which,x] of [[-1,-23.581],[1,24.704]]){
  for(const u of [-20.1,-15.28,-10.49,-5.52,4.37,9.32,14.21,19.17]){
   const z=-which*u;
   const xx=which<0?x:24.58-(z+.5)*.0051;
   const p=frame(xx,z,which,0);
   if(Math.abs(z-(which>0?plan.north.centerZ:plan.park.centerZ))<2.36)continue;
   pane(out,p,-.69,.69,6.33,8.56,detail);
   pane(out,p,-.62,.62,9.25,10.52,detail);
   if(detail>1&&Math.abs(z-(which>0?-1.48:-6.645))>4.3) pane(out,p,-.61,.61,2.24,3.85,detail);
  }
 }
 if(detail>1){
  for(const p of [frame(0,23.238),frame(0,-26.557,0,-1)]){
   for(let i=0;i<58;i++){
    const x=-22.5+i*.785;
    rect(out,p,x-.077,x+.077,11.26,11.50,'trim',i%6===0?c.light:c.trim,.073);
   }
  }
 }
}
function portal(out,p,base,width,height,detail){
 const top=base+height,w=width*.50,u=w*.77;
 const wall=[p(-w-.29,base,.14),p(w+.29,base,.14),p(u+.24,top+.28,.14),p(-u-.24,top+.28,.14)];
 face(out,'wall',wall,c.sun);
 const dark=[p(-w,base,.172),p(w,base,.172),p(u,top,.172),p(-u,top,.172)];
 face(out,'stone',dark,c.stone);
 const opening=[p(-w*.71,base+.09,.195),p(w*.71,base+.09,.195),p(u*.71,top-.36,.195),p(-u*.71,top-.36,.195)];
 face(out,'bronze',opening,c.frame);
 if(detail>0){
  const head=top-.49;
  rect(out,p,-u*.64,u*.64,head-1.17,head,'glass',c.paneLight,.214);
  rect(out,p,-w*.60,w*.60,base+.78,base+2.44,'glass',c.pane,.214);
  for(const h of [base+.79,base+2.46,head-1.19])rect(out,p,-u*.63,u*.63,h,h+.105,'bronze',c.frame,.221);
  rect(out,p,-.033,.033,base+.09,head,'bronze',c.frame,.233);
 }
 if(detail>1){
  for(const u of [-.13,.13]){
   tube(out,'trim',p(u,base+1.28,.254),p(u,base+1.54,.254),.031,c.light,4);
  }
 }
}
function segment(out,a,b,left,right,count,side=0,skirt=false){
 const place=([u,y,d])=>side===0?[u,y,d]:[side*d,y,u];
 const draw=(role,points,col,up=false)=>face(out,role,points.map(place),col,up);
 for(let j=0;j<count;j++){
  const u=j/count,v=(j+1)/count;
  const p=lerp(a,b,u),q=lerp(a,b,v);
  const A=[left,p[1],p[0]],B=[right,p[2],p[0]],D=[right,p[2],q[0]],E=[left,p[1],q[0]];
  draw('steps',[A,B,D,E],c.tread,true);
  if(Math.abs(p[1]-q[1])+Math.abs(p[2]-q[2])>.0001)draw('stone',[[left,q[1],q[0]],[right,q[2],q[0]],D,E],c.stone);
  if(skirt){
   const low=Math.min(b[1],b[2])-.61;
   draw('stone',[[left,low,p[0]],[left,low,q[0]],E,A],c.stone);
   draw('stone',[[right,low,q[0]],[right,low,p[0]],B,D],c.stone);
  }
 }
}
function sideStair(out,fit,detail,counts=[2,3,5,6]){
 const {direction,depthStart,threshold,toe}=fit;
 for(let i=1;i<toe.length;i++){
  const [a,z,y]=toe[i-1],[b,,w]=toe[i];
  segment(out,[depthStart,threshold,threshold],[z,y,w],a,b,counts[detail],direction,true);
 }
}
function mainStair(out,detail){
 const {threshold,breaks,start,toe,left,right}=plan.main;
 const marks=[[start,threshold],...breaks];
 for(let i=1;i<marks.length;i++){
  const [z,a]=marks[i-1],[Z,b]=marks[i];
  const n=Math.abs(a-b)<.001?1:[2,3,5,6][detail];
  segment(out,[z,a,a],[Z,b,b],left,right,n);
 }
 const [last,y]=marks.at(-1);
 for(let i=1;i<toe.length;i++){
  const [a,z,h]=toe[i-1],[b,,k]=toe[i];
  segment(out,[last,y,y],[z,h,k],a,b,[2,4,6,8][detail]);
 }
 for(const [x,orientation] of [[left,-1],[right,1]]){
  const low=-1.32,outer=26.22;
  const pts=[[x,low,start],[x,low,outer],[x,threshold,outer],[x,threshold,start]];
  face(out,'stone',orientation<0?pts:pts.toReversed(),c.stone);
 }
 if(detail>0)for(const stair of plan.terrace)sideStair(out,stair,detail,[0,4,10,12]);
 // Low ochre cheeks frame the stair between the independent retail arcades.
 for(const side of [-1,1]){
  const x=side<0?left-.26:right+.24;
  const joins=marks.slice(1).concat([[toe[0][1]-.39,(side<0?toe[0][2]:toe.at(-1)[2])+.065]]);
  for(let i=1;i<joins.length;i++){
   const [z,a]=joins[i-1],[Z,b]=joins[i];
   const half=.23,low=Math.min(a,b)-1.57;
   face(out,'wall',[[x-half,low,z],[x-half,low,Z],[x-half,b+.54,Z],[x-half,a+.54,z]],c.terra);
   face(out,'wall',[[x+half,low,Z],[x+half,low,z],[x+half,a+.54,z],[x+half,b+.54,Z]],c.shadow);
   face(out,'trim',[[x-half,a+.542,z],[x+half,a+.542,z],[x+half,b+.542,Z],[x-half,b+.542,Z]],c.light,true);
  }
 }
}
function library(out,detail){
 prism(out,plan.wings,'stone',plan.base,.76,c.stone,false);
 prism(out,plan.wings,'wall',.76,11.09,c.terra);
 prism(out,plan.wings,'trim',11.09,11.26,c.trim);
 prism(out,plan.wings,'wall',11.26,12.04,c.sun);
 prism(out,plan.wings,'roof',12.05,12.18,c.copper);
 rotunda(out,detail);
 portal(out,frame(.48,23.244),plan.main.threshold,4.82,6.53,detail);
 if(detail>0){
  portal(out,frame(24.594,plan.north.centerZ,1,0),plan.north.threshold,3.04,5.46,detail);
  portal(out,frame(-23.581,plan.park.centerZ,-1,0),plan.park.threshold,3.09,5.61,detail);
  sideStair(out,plan.north,detail);
  sideStair(out,plan.park,detail);
 }
 wallWindows(out,detail);
 mainStair(out,detail);
}
export const buildSkyline=out=>library(out,0);
export const buildDistrict=out=>library(out,1);
export const buildStreet=out=>library(out,2);
export const buildCloseup=out=>library(out,3);

import plan from './exterior-fit.json' with {type:'json'};
import {normalFor} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {quad,tube} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces={
  stone:{graph:'stone_sandstone_raw',slot:'wall',roughness:.87},
  base:{graph:'stone_granite',slot:'foundation',roughness:.95},
  pavement:{graph:'stone_limestone',slot:'trim',roughness:.88},
  majolica:{graph:'tile_glazed',slot:'roof',roughness:.36},
  metal:{graph:'metal_painted',slot:'trim',roughness:.69},
  glazing:{localRef:'palette:#3c5558',name:'blue-green glazing',slot:'window',baseColorFactor:[.56,.64,.65,1],roughness:.45},
  finial:{localRef:'palette:#627277',name:'weathered metallic crown',slot:'roof',baseColorFactor:[.70,.72,.72,1],roughness:.69,metallic:.2},
  garden:{localRef:'palette:#557242',name:'roof garden and planted borders',slot:'trim',baseColorFactor:[.64,.73,.53,1],roughness:1},
};
const colors={
  sand:[.95,.905,.793],shade:[.823,.794,.724],base:[.423,.411,.39],trim:[.868,.847,.80],
  teal:[.13,.645,.865],blue:[.115,.515,.813],azure:[.197,.72,.917],
  roof:[.738,.729,.674],steel:[.413,.483,.482],glazing:[.367,.458,.47],paleGlass:[.401,.661,.685],
  corten:[.578,.289,.185],tread:[.68,.659,.617],joint:[.497,.504,.483],garden:[.46,.599,.302],
  leaf:[.266,.431,.215],smoke:[.48,.50,.496],dark:[.314,.348,.347],
};
const {shell,cones,stair,columns,entrance}=plan;
const mix=(a,b,t)=>a.map((u,i)=>u+(b[i]-u)*t);
const on=([x,z],y)=>[x,y,z];
const next=(i,ring)=>ring[(i+1)%ring.length];

function face(out,role,corners,col,up=false) {
  let normal=normalFor(...corners.slice(0,3));
  if(up&&normal[1]<0){
    corners=corners.toReversed();
    normal=normalFor(...corners.slice(0,3));
  }
  if(corners.length===4)quad(out,role,corners,normal,col);
  else out.addTriangle(role,'palette:#ffffff',corners,normal,[[0,0],[1,0],[.5,1]],col);
}
function sign(ring) {
  return ring.reduce((sum,[x,z],i)=>{
    const [a,b]=next(i,ring);
    return sum+x*b-a*z;
  },0);
}
function wall(out,role,a,b,h,y,c) {
  face(out,role,[on(a,h),on(b,h),on(b,y),on(a,y)],c);
}
function slab(out,role,x0,x1,z0,z1,h,y,col) {
  const r=[[x1,z1],[x0,z1],[x0,z0],[x1,z0]];
  for(let i=0;i<4;i++)wall(out,role,next(i,r),r[i],h,y,col);
  face(out,role,r.map(v=>on(v,y)),col,true);
}
function wallFrame(a,b) {
  const span=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const [x,z]=[(b[0]-a[0])/span,(b[1]-a[1])/span];
  return {span,at:(u,y,d=0)=>[a[0]+x*u-z*d,y,a[1]+z*u+x*d]};
}
function panel(out,f,x0,x1,y0,y1,role,col,d=.052) {
  face(out,role,[f(x0,y0,d),f(x1,y0,d),f(x1,y1,d),f(x0,y1,d)],col);
}
function windowPanel(out,f,u,y0,y1,detail,width=.63){
  panel(out,f,u-width*.57,u+width*.57,y0-.065,y1+.065,'metal',colors.steel);
  panel(out,f,u-width*.5,u+width*.5,y0,y1,'glazing',colors.glazing,.076);
  if(detail>1){
    const mid=y0+(y1-y0)*.61;
    panel(out,f,u-width*.5,u+width*.5,mid-.028,mid+.028,'metal',colors.steel,.088);
  }
}
function gallery(out,detail) {
  for(const [idx,r] of shell.rings.entries()){
    const ring=idx===0?(sign(r)>0?r.toReversed():r):(sign(r)<0?r.toReversed():r);
    for(const [i,a] of ring.entries()){
      const b=next(i,ring);
      wall(out,'base',a,b,shell.base,.36,colors.base);
      wall(out,'stone',a,b,.36,11.48,idx===0?colors.sand:colors.shade);
      wall(out,'pavement',a,b,11.48,12,colors.trim);
    }
  }
  const all=shell.rings.flat();
  for(let i=0;i<shell.triangles.length;i+=3){
    const r=shell.triangles.slice(i,i+3).map(k=>on(all[k],12));
    face(out,'pavement',r,colors.roof,true);
  }
  if(detail===0)return;
  const r=shell.rings[0];
  for(const [i,j] of [[39,38],[0,40],[1,0],[2,1],[40,39]]){
    const a=r[i],b=r[j];
    const f=wallFrame(a,b);
    const count=Math.floor(f.span/4.2);
    for(let k=1;k<count;k++){
      const u=f.span*k/count;
      windowPanel(out,f.at,u,5.55,9.15,detail);
      if(detail>1&&k%3!==1)windowPanel(out,f.at,u,1.91,3.04,detail,.53);
    }
  }
  // The main doors sit at the back of the open approach courtyard.
  const [,z,grade]=entrance;
  const f=wallFrame(r[36],r[35]);
  const u=r[36][1]-z;
  panel(out,f.at,u-4.85,u+4.85,grade+.08,4.08,'metal',colors.dark,.09);
  panel(out,f.at,u-4.62,u+4.62,grade+.17,3.94,'glazing',colors.glazing,.115);
  for(let k=-2;k<=2;k++){
    panel(out,f.at,u+k*1.71-.052,u+k*1.71+.052,grade+.15,3.93,'metal',colors.steel,.128);
  }
  const edgeX=-37.46;
  slab(out,'pavement',edgeX,edgeX+3.25,z-4.7,z+4.7,grade-.4,grade+.039,colors.tread);
  for(let j=0;j<2;j++){
    const corner=[[22.4,-13.6],[16.33,-22.2]][j];
    slab(out,'pavement',corner[0],corner[0]+1.02,corner[1],corner[1]+1.6,11.75,12.54,colors.trim);
  }
  for(const ring of shell.rings.slice(1)){
    for(const [i,a] of ring.entries()){
      const b=next(i,ring),f=wallFrame(a,b);
      const count=Math.floor(f.span/2.4);
      for(let k=1;k<count;k++)windowPanel(out,f.at,k*f.span/count,4.52,8.23,detail,.98);
      const railY=12.81;
      tube(out,'metal',on(a,railY),on(b,railY),.045,colors.steel,5);
      if(detail>1)for(let k=0;k<count;k++){
        const p=mix(a,b,k/count);
        tube(out,'metal',on(p,12.01),on(p,railY),.031,colors.steel,4);
      }
    }
  }
}
function coneProfile(out,tower,detail) {
  const {rim,center,height}=tower;
  const full=sign(rim)>0?rim.toReversed():rim;
  const ring=detail===0?full.filter((_,i)=>i%2===0):full;
  const stretch=height-12;
  const levels=[
    [11.98,1,'majolica'],[12.51,.997,'majolica'],[12+stretch*.26,.896,'majolica'],
    [12+stretch*.49,.76,'majolica'],[12+stretch*.64,.64,'majolica'],[12+stretch*.67,.6,'finial'],
    [12+stretch*.8,.365,'finial'],[height-.56,.055,'finial'],
    [height-.04,.008,'finial'],
  ];
  const profile=detail===0?levels.filter((_,i)=>[0,2,4,6,8].includes(i)):levels;
  const solids=profile.map(([y,r])=>ring.map(point=>on(mix(center,point,r),y)));
  for(let k=1;k<solids.length;k++){
    const low=solids[k-1],high=solids[k],role=profile[k][2];
    for(let i=0;i<ring.length;i++){
      const a=low[i],b=next(i,low),c=next(i,high),d=high[i];
      const shade=role==='majolica'?[colors.teal,colors.blue,colors.azure][(i+k)%3]:colors.smoke;
      face(out,role,[a,b,c,d],shade);
      if(detail>1&&k>=5&&k<=7&&i%3===1){
        const panel=([u,v])=>mix(mix(a,b,u),mix(d,c,u),v);
        const edge=(t)=>{const p=panel(t);return [p[0]+(p[0]-center[0])*.004,p[1],p[2]+(p[2]-center[1])*.004];};
        face(out,'glazing',[[.115,.03],[.89,.03],[.89,.95],[.115,.95]].map(edge),colors.paleGlass);
      }
    }
  }
  const peak=[center[0],height,center[1]];
  for(let i=0;i<ring.length;i++){
    const last=solids.at(-1);
    face(out,'finial',[last[i],next(i,last),peak],colors.steel);
  }
}
function colonnade(out,detail) {
  for(let i=0;i<columns.length;i++){
    const [x,z,h]=columns[i],r=.342;
    slab(out,'metal',x-r,x+r,z-r,z+r,h-.27,11.63,colors.corten);
    if(detail>1)slab(out,'base',x-.46,x+.46,z-.46,z+.46,h-.29,h+.04,colors.base);
  }
}
function roofStair(out,detail) {
  const {left,right,top}=stair;
  const a=[top[0]-.72,12,top[1]],b=[top[0]+.72,12,top[1]];
  const c=[left[0],left[2]+.034,left[1]],d=[right[0],right[2]+.034,right[1]];
  const count=[6,24,55,64][detail];
  for(let i=0;i<count;i++){
    const u=i/count,s=(i+1)/count;
    const l=mix(a,c,u),r=mix(b,d,u),l2=mix(a,c,s),r2=mix(b,d,s);
    const a1=[l[0],l2[1],l[2]],b1=[r[0],r2[1],r[2]];
    face(out,'pavement',[a1,b1,r2,l2],colors.tread,true);
    face(out,'metal',[r,l,a1,b1],colors.joint);
    if(i===count-1)
      face(out,'base',[[l2[0],l2[1]-.25,l2[2]],[r2[0],r2[1]-.25,r2[2]],r2,l2],colors.base);
  }
  for(const [m,n] of [[a,c],[b,d]]){
    const offset=(t,y)=>{const [x,w,z]=mix(m,n,t);return [x,w+y,z];};
    const points=[offset(0,1.02),offset(.983,1.02)];
    tube(out,'metal',...points,.036,colors.steel,5);
    tube(out,'metal',offset(0,-.46),offset(.995,-.47),.082,colors.joint,5);
    if(detail>0){
      for(let i=1;i<13;i++){
        const t=(i-1)/12;
        tube(out,'metal',offset(t,-.075),offset(t,1.01),.024,colors.steel,4);
      }
      const lower=offset(.86,-1.43),align=[lower[0],(c[1]+d[1])/2-.65,lower[2]];
      if(lower[1]>align[1]+.14)tube(out,'metal',align,lower,.08,colors.dark,5);
    }
  }
}
function gardens(out,detail) {
  const grass=[
    [-41,-26,-41,-14],[-43,-27,2,16],[-39,-24,-8,12],[-17,10,-40,-29],
    [-7,12,15,27],[12,35,24,32],[28,41,-31,15],[-5,37,34,43],
    [15,40,-40,-34],
  ];
  for(const [x,a,z,b] of grass){
    slab(out,'garden',x,a,z,b,12,12.14,colors.garden);
    if(detail>1){
      slab(out,'garden',x,x+.34,z,z+(b-z)*.93,12.05,12.38,colors.leaf);
      slab(out,'garden',x+.6,a,z,z+.36,12.05,12.35,colors.leaf);
    }
  }
  if(detail<2)return;
  const edges=[[-41,-40],[-38,-39],[-35,-40],[-32,-39],[-29,-40],[-42,3],[-40,5],[-38,7],[-36,10],[-34,12],[-32,14]];
  for(let k=0;k<edges.length;k++){
    const [x,z]=edges[k],h=.68+(k%4)*.16;
    const c=[[.64,.48,.22],[.56,.36,.42],[.74,.66,.4]][k%3];
    const r=.23;
    tube(out,'garden',[x,12.11,z],[x+.09,12.12+h,z+.08],.041,colors.leaf,4);
    face(out,'garden',[[x-r,12.11+h,z],[x+.09,12.16+h,z+r],[x+r,12.10+h,z],[x,12.09+h,z-r]],c,true);
  }
}
function hall(out,detail) {
  gallery(out,detail);
  for(const cone of cones)coneProfile(out,cone,detail);
  colonnade(out,detail);
  roofStair(out,detail);
  if(detail>0)gardens(out,detail);
}
export const buildSkyline=out=>hall(out,0);
export const buildDistrict=out=>hall(out,1);
export const buildStreet=out=>hall(out,2);
export const buildCloseup=out=>hall(out,3);

import plan from './exterior-fit.json' with { type:'json' };
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall:{graph:'plaster_lime',slot:'wall',roughness:.92},
  base:{graph:'stone_granite',slot:'foundation',roughness:.93},
  cut:{graph:'stone_limestone',slot:'trim',roughness:.88},
  roof:{graph:'metal_painted',slot:'roof',roughness:.83,baseColorFactor:[.52,.55,.535,1]},
  lawn:{localRef:'palette:#598245',name:'courtyard lawn',slot:'trim',roughness:1,baseColorFactor:[.56,.72,.49,1]},
  water:{localRef:'palette:#354d45',name:'court basin water',slot:'trim',roughness:.42},
  glass:{localRef:'palette:#464645',name:'dark warm glazing',slot:'window',roughness:.54,baseColorFactor:[.48,.477,.46,1]},
  bronze:{localRef:'palette:#302a24',name:'weathered bronze and ironwork',slot:'door',roughness:.72,metallic:.11},
};
const colors = {
  exterior:[[.95,.73,.433],[.94,.70,.402],[.91,.67,.40],[.97,.76,.47]],
  court:[[.97,.744,.425],[.924,.716,.414],[.95,.743,.455],[.98,.774,.485]],
  foundation:[.50,.482,.446],stone:[.78,.71,.57],ridge:[.225,.243,.235],slate:[.245,.261,.252],
  pane:[.27,.30,.287],paneLight:[.391,.42,.407],metal:[.34,.29,.235],gold:[.86,.63,.26],
  lawn:[.44,.578,.327],damp:[.303,.438,.39],sculpt:[.24,.232,.206],
};
const { outer, inner, eave, ridge, base, vestibule, entrance, lift, court } = plan;
const next = i => (i + 1) % 4;
const point = ([x,z],y) => [x,y,z];
const mix = (a,b,t) => a.map((v,i)=>v+(b[i]-v)*t);
const inward = (a,b,amount) => mix(a,b,amount);

function face(out, role, points, color, heightFace=false) {
  let n = normalFor(...points.slice(0,3));
  if (heightFace && n[1] < 0) {
    points = points.toReversed();
    n = normalFor(...points.slice(0,3));
  }
  if (points.length === 4) quad(out,role,points,n,color);
  else out.addTriangle(role,'palette:#ffffff',points,n,[[0,0],[1,0],[.5,1]],color);
}
function wall(out,role,a,b,bottom,top,color) {
  face(out,role,[point(b,bottom),point(a,bottom),point(a,top),point(b,top)],color);
}
function horizontal(out,role,ring,height,color) {
  face(out,role,ring.map(p=>point(p,height)),color,true);
}
function wallFrame(a,b) {
  const [rx,rz]=[a[0]-b[0],a[1]-b[1]];
  const length=Math.hypot(rx,rz);
  const [x,z]=[rx/length,rz/length];
  return {length,at:(u,y,d=0)=>[b[0]+u*x-d*z,y,b[1]+u*z+d*x]};
}
function panel(out,f,x0,x1,low,top,role,color,d=.059) {
  face(out,role,[f(x0,low,d),f(x1,low,d),f(x1,top,d),f(x0,top,d)],color);
}
function pane(out,f,x,width,lo,hi,detail,framed=true) {
  const a=x-width/2,b=x+width/2;
  panel(out,f,a-.09,b+.09,lo-.068,hi+.068,'bronze',colors.metal,.053);
  panel(out,f,a,b,lo,hi,'glass',colors.paneLight,.095);
  if (framed && detail>1) {
    panel(out,f,x-.033,x+.033,lo,hi,'bronze',colors.metal,.108);
    const h=(hi-lo)*.59+lo;
    panel(out,f,a,b,h-.031,h+.031,'bronze',colors.metal,.11);
    if (detail>2) panel(out,f,a-.14,b+.14,lo-.105,lo-.028,'cut',colors.stone,.135);
  }
}
function ringShell(out) {
  for (let i=0;i<4;i++) {
    const j=next(i),a=outer[i],b=outer[j],c=inner[i],d=inner[j],y=eave[i];
    wall(out,'base',a,b,base,.03,colors.foundation);
    wall(out,'wall',a,b,.03,y-.16,colors.exterior[i]);
    wall(out,'base',d,c,base,2.04,colors.foundation);
    wall(out,'wall',d,c,2.04,y-.16,colors.court[i]);
    wall(out,'cut',a,b,y-.16,y+.003,colors.stone);
    wall(out,'cut',d,c,y-.16,y+.003,colors.stone);
    const high=ridge[i],apex0=inward(a,c,.55),apex1=inward(b,d,.55);
    const p=inward(apex0,apex1,.07),q=inward(apex1,apex0,.07);
    face(out,'roof',[point(a,y),point(b,y),point(q,high),point(p,high)],colors.slate,true);
    face(out,'roof',[point(c,y),point(p,high),point(q,high),point(d,y)],colors.ridge,true);
    face(out,'roof',[point(a,y),point(p,high),point(c,y)],colors.slate,true);
    face(out,'roof',[point(b,y),point(d,y),point(q,high)],colors.slate,true);
    wall(out,'roof',a,c,(eave[(i+3)%4]??y)<y?eave[(i+3)%4]:y-.024,y+.014,colors.ridge);
  }
}

function squareTower(out,detail) {
  const {0:x,1:z}=outer[3];
  const footprint=[[x,z+11.45],[x-11.45,z+11.45],[x-11.45,z+.07],[x,z+.07]];
  const cap=[x-5.7,z+5.76];
  const belt=16.64,peak=17.78;
  for(let i=0;i<4;i++) {
    const a=footprint[i],b=footprint[next(i)];
    wall(out,'wall',a,b,10.78,16.43,colors.exterior[3]);
    wall(out,'cut',a,b,16.42,belt,colors.stone);
    face(out,'roof',[point(a,belt),point(b,belt),point(cap,peak)],colors.ridge,true);
    if(detail>0) {
      const f=wallFrame(a,b);
      for(const s of [2.69,5.73,8.77]) {
        pane(out,f.at,s,.28,14.26,15.56,detail,false);
        if(detail>1)panel(out,f.at,s-.301,s+.301,15.45,15.57,'cut',colors.stone,.125);
      }
    }
  }
  if(detail>0){
    const at=y=>[cap[0],y,cap[1]];
    tube(out,'bronze',at(peak),at(18.15),.058,colors.metal,5);
    const e=.155,m=18.16;
    const r=[[cap[0]+e,m,cap[1]],[cap[0],m,cap[1]+e],[cap[0]-e,m,cap[1]],[cap[0],m,cap[1]-e]];
    for(let i=0;i<4;i++){
      face(out,'cut',[r[i],r[next(i)],at(m+.142)],colors.gold);
      face(out,'cut',[r[next(i)],r[i],at(m-.13)],colors.gold);
    }
  }
}

function facadeOpenings(out,detail){
  const f=wallFrame(outer[0],outer[1]);
  for(const u of [4.3,8.37,12.47,16.58,21.2,25.25,30.03,32.09,47.4,51.4]){
    if(detail>0)pane(out,f.at,u,.72,.45,1.27,detail,false);
  }
  for(const u of [4.15,8.6,13.04,17.49,21.87,26.25,31.61,47.83,52.1]) {
    pane(out,f.at,u,.96,7.54,9.42,detail);
  }
  for(const i of [1,2,3]){
    const a=outer[i],j=next(i),b=outer[j],f=wallFrame(a,b),count=i===2?8:17;
    for(let k=0;k<count;k++){
      const u=(k+1)/(count+1)*f.length;
      if(i===3 && u<11.95)continue;
      if(i===2 && u>43)continue;
      pane(out,f.at,u,1.08,7.05,9.08,detail);
      if(detail>0&&i!==2&&k%3!==0)pane(out,f.at,u,1.29,3.22,5.46,detail);
      if(detail>1&&i===3&&k%3===0)pane(out,f.at,u,.61,.91,1.83,detail,false);
    }
    if(i===2){
      const u=f.length-.165*f.length,g=f.at;
      const key=[[u-.97,4.53],[u+.97,4.53],[u+.97,7.65],[u,9.73],[u-.97,7.65]];
      const vertices=key.map(([x,y])=>g(x,y,.071));
      face(out,'glass',[vertices[0],vertices[1],vertices[2],vertices[4]],colors.pane);
      face(out,'glass',vertices.slice(2,5),colors.paneLight);
      if(detail>0){
        panel(out,g,u-.075,u+.075,4.51,9.55,'bronze',colors.metal,.09);
        panel(out,g,u-.98,u+.98,6.07,6.15,'bronze',colors.metal,.091);
      }
    }
  }
  for(let i=0;i<4;i++){
    const f=wallFrame(inner[next(i)],inner[i]);
    const count=i%2===0?6:13;
    for(let k=0;k<count;k++){
      const u=(k+1)/(count+1)*f.length;
      pane(out,f.at,u,i===1?1.29:1.0,6.33,8.55,detail);
      if(detail>0&&!(i===1&&k%3===1))pane(out,f.at,u,.96,2.80,4.52,detail);
    }
    if(detail>0&&i===1){
      for(let k=0;k<4;k++){
        const u=(k*3+2.6)/(count+1)*f.length;
        panel(out,f.at,u-1.32,u+1.32,3.10,4.48,'wall',colors.court[1],.112);
        panel(out,f.at,u-1.19,u+1.19,3.19,4.39,'cut',colors.stone,.127);
      }
    }
  }
}
function frontPortal(out,detail) {
  const {x,row,width}=entrance;
  const f=(u,y,d=0)=>[x+u,y,row+d];
  panel(out,f,-width,width,vestibule,5.04,'cut',colors.stone,.10);
  panel(out,f,-width+.23,width-.23,vestibule+.066,4.84,'bronze',colors.metal,.141);
  panel(out,f,-width+.56,width-.56,2.45,4.72,'glass',colors.pane,.19);
  for(let i=-2;i<=2;i++)panel(out,f,i*1.36-.046,i*1.36+.046,vestibule+.09,4.78,'bronze',colors.metal,.208);
  panel(out,f,-width+.21,width-.21,3.65,3.74,'bronze',colors.metal,.216);
  if(detail>0){
    const above=[[[-1.82,5.5],[-.82,5.38],[.15,5.56],[.92,6.08],[.27,6.41],[-.2,5.86]],
      [[.11,5.59],[.62,5.51],[1.63,5.82],[1.92,6.38],[1.34,6.21]]];
    for(const shape of above)for(let k=1;k<shape.length-1;k++){
      face(out,'bronze',[shape[0],shape[k],shape[k+1]].map(([u,y])=>f(u,y,.29)),colors.sculpt);
    }
    const lf=(u,y,d=0)=>[lift.x+u,y,lift.row+d];
    const floor=lift.toe[2];
    panel(out,lf,-1.02,1.02,floor,2.83,'cut',colors.stone,.08);
    panel(out,lf,-.67,.67,floor+.018,2.46,'bronze',colors.metal,.111);
    panel(out,lf,-.48,.48,floor+.17,2.24,'glass',colors.pane,.129);
    panel(out,lf,-.034,.034,floor+.06,2.29,'bronze',colors.metal,.14);
    const [lx,lz]=lift.toe;
    horizontal(out,'cut',[[lx-1.05,lift.row],[lx+1.05,lift.row],[lx+1.05,lz],[lx-1.05,lz]],floor,colors.stone);
  }
}
function steps(out,detail) {
  const stair=entrance.toe;
  const y0=vestibule, z0=entrance.row+.04, z1=z0+1.24;
  const left=stair[0][0], right=stair.at(-1)[0];
  horizontal(out,'cut',[[left,z0],[right,z0],[right,z1],[left,z1]],y0,colors.stone);
  const pieces=[6,10,13,13][detail];
  for(let k=1;k<stair.length;k++){
    const [a,n,ay]=stair[k-1],[b,,by]=stair[k];
    for(let i=0;i<pieces;i++){
      const t=i/pieces,s=(i+1)/pieces;
      const lo=z1+(n-z1)*t, hi=z1+(n-z1)*s;
      const h=y0+(ay-y0)*s,k2=y0+(by-y0)*s;
      const prevA=y0+(ay-y0)*t,prevB=y0+(by-y0)*t;
      face(out,'cut',[[a,h,lo],[b,k2,lo],[b,k2,hi],[a,h,hi]],colors.stone,true);
      face(out,'base',[[b,prevB,lo],[a,prevA,lo],[a,h,lo],[b,k2,lo]],colors.foundation);
      if (i===pieces-1)face(out,'base',[[a,h-.37,hi],[b,k2-.37,hi],[b,k2,hi],[a,h,hi]],colors.foundation);
    }
  }
  for(const [x,z,t] of [stair[0],stair.at(-1)]){
    const side=x===left?-1:1;
    const h=Math.min(t-.57,-1.3),a=[x,h,z1],b=[x,h,z];
    const c=[x,t,z],d=[x,y0,z1];
    face(out,'base',side<0?[a,b,c,d]:[b,a,d,c],colors.foundation);
    if (detail>0) {
      tube(out,'bronze',[x,y0+.81,z1-.36],[x,t+.89,z-.12],.042,colors.metal,6);
      for(const u of [.04,.35,.64,.94]){
        const zz=z1+(z-z1)*u,yy=y0+(t-y0)*u;
        tube(out,'bronze',[x,yy-.08,zz],[x,yy+.83,zz],.035,colors.metal,5);
      }
    }
  }
}
function courtyard(out,detail) {
  const h=court.deck, middle=inner[0].map((n,i)=>(n+inner[2][i])/2);
  const edges=inner.map(p=>mix(p,middle,.085));
  horizontal(out,'lawn',edges,h-.027,colors.lawn);
  for(let i=0;i<4;i++){
    const j=next(i),a=inner[i],b=inner[j],c=edges[i],d=edges[j];
    horizontal(out,'cut',[a,b,d,c],h,colors.stone);
    if (detail>0){
      const ring=wallFrame(b,a),y=h+.18;
      for (let k=1;k<Math.floor(ring.length/3.2);k++){
        const u=k*3.2;
        panel(out,ring.at,u-.015,u+.015,h+.003,y-.076,'base',colors.foundation,.033);
      }
    }
  }
  if(detail>0){
    const [x,z]=court.basin, rx=3.25, rz=5.0, border=.25;
    const p=(r,s)=>[[x+r,z+s],[x-r,z+s],[x-r,z-s],[x+r,z-s]];
    const outer=p(rx,rz),inner=p(rx-border,rz-border);
    for(let i=0;i<4;i++){
      const j=next(i);
      wall(out,'cut',outer[i],outer[j],h-.047,h+.22,colors.stone);
      horizontal(out,'cut',[outer[i],outer[j],inner[j],inner[i]],h+.22,colors.stone);
    }
    horizontal(out,'water',inner,h+.121,colors.damp);
  }
}
function museum(out,detail){
  ringShell(out);
  squareTower(out,detail);
  facadeOpenings(out,detail);
  frontPortal(out,detail);
  steps(out,detail);
  courtyard(out,detail);
}
export const buildSkyline=out=>museum(out,0);
export const buildDistrict=out=>museum(out,1);
export const buildStreet=out=>museum(out,2);
export const buildCloseup=out=>museum(out,3);

import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from './site-controls.json' with { type:'json' };

export const surfaces = {
  wall:{graph:'plaster_lime',slot:'wall',roughness:.85,metallic:0},
  trim:{graph:'concrete_panel',slot:'trim',roughness:.82,metallic:0},
  foundation:{graph:'concrete_boardformed',slot:'foundation',roughness:.88,metallic:0},
  roof:{graph:'concrete_plain',slot:'roof',roughness:.9,metallic:0},
  metal:{graph:'metal_painted',slot:'trim',roughness:.66,metallic:.11},
  tile:{graph:'tile_glazed',slot:'wall',roughness:.68,metallic:0},
  glass:{name:'glazed-shopfront',slot:'window',localRef:'palette:#ffffff',roughness:.24,metallic:.22},
};
const lime=[.83,.80,.69];
const concrete=[.72,.69,.60];
const wall=[.74,.72,.65];
const stone=[.54,.51,.43];
const roof=[.67,.64,.55];
const glass=[.30,.43,.45];
const metal=[.34,.37,.35];
const pitch=site.frontZ;
const ref='palette:#ffffff';
const ledge=4.45;
const roofY=9.95;

function face(out,slot,points,color,top=false) {
  if(top&&normalFor(points[0],points[1],points[2])[1]<0)points=[...points].reverse();
  const normal=normalFor(points[0],points[1],points[2]);
  if(points.length===4)quad(out,slot,points,normal,color);
  else out.addTriangle(slot,ref,points,normal,[[0,0],[1,0],[0,1]],color);
}
function edge(a,b) {
  const dx=b[0]-a[0], dz=b[1]-a[1];
  const span=Math.hypot(dx,dz);
  return {span,at:(t,y,r=0)=>[a[0]+dx*t+r*dz/span,y,a[1]+dz*t-r*dx/span]};
}
function band(out,f,slot,tint,a,b,y0,y1,inset=0) {
  const p=f.at;
  face(out,slot,[p(a,y0,inset),p(a,y1,inset),p(b,y1,inset),p(b,y0,inset)],tint);
}
function cap(out,slot,outline,height,tint) {
  const indices=earcut(outline.flat());
  for(let i=0;i<indices.length;i+=3) {
    const points=indices.slice(i,i+3).map(j=>[outline[j][0],height,outline[j][1]]);
    face(out,slot,points,tint,true);
  }
}
function block(out,slot,plan,low,high,tint) {
  for(const [i,a] of plan.entries()) {
    band(out,edge(a,plan[(i+1)%plan.length]),slot,tint,0,1,low,high);
  }
  cap(out,slot,plan,high,tint);
}
function trimFooting(out) {
  const contour=site.foundation;
  for(const [i,a] of contour.entries()){
    const b=contour[(i+1)%contour.length];
    face(out,'foundation',[[a[0],a[2],a[1]],[a[0],-.012,a[1]],[b[0],-.012,b[1]],[b[0],b[2],b[1]]],stone);
  }
}
function windows(out,f,lo,hi,a,b,detailed) {
  band(out,f,'glass',glass,a,b,lo,hi,.016);
  for(const y of [lo,hi-.08])band(out,f,'metal',metal,a,b,y,y+.08,.034);
  if(!detailed)return;
  const n=Math.max(2,Math.round(f.span*(b-a)/1.70));
  for(let i=0;i<=n;i++){
    const t=a+(b-a)*i/n;
    band(out,f,'metal',metal,t-.035/f.span,t+.035/f.span,lo,hi,.039);
  }
  band(out,f,'metal',metal,a,b,lo+(hi-lo)*.33,lo+(hi-lo)*.33+.055,.037);
}
function ceramicPanel(out,f,detailed) {
  const left=.38, right=.67;
  const bottom=5.20, top=9.23;
  band(out,f,'tile',[.51,.48,.40],left,right,bottom,top,.032);
  const colors=[[.59,.31,.22],[.19,.41,.46],[.63,.48,.27],[.42,.43,.30],[.62,.59,.49],[.43,.31,.26]];
  const columns=detailed?20:12;
  const rows=detailed?7:4;
  for(let u=0;u<columns;u++) for(let v=0;v<rows;v++){
    const a=left+(right-left)*(u+.09)/columns;
    const b=left+(right-left)*(u+.91)/columns;
    const y0=bottom+(top-bottom)*(v+.13)/rows;
    const y1=bottom+(top-bottom)*(v+.87)/rows;
    const i=(u*7+v*11+Math.floor(u/3)*13+Math.floor(v/2)*7+(u+v)%3)%colors.length;
    if(detailed&&((u*17+v*5)%7)<3){
      const p=f.at;
      face(out,'tile',[p(a,y0,.065),p(a,y1,.065),p(b,y1,.065)],colors[i]);
      face(out,'tile',[p(a,y0,.066),p(b,y1,.066),p(b,y0,.066)],colors[(i+2)%colors.length]);
    } else band(out,f,'tile',colors[i],a,b,y0,y1,.067);
  }
}
function approach(out) {
  const c=site.center;
  for(let i=0;i<site.steps.length;i++){
    const z0=pitch-3.11;
    const z1=pitch+site.steps[i].run;
    const yl=site.steps[i].bottom, yh=site.steps[i].top;
    const width=site.steps[i].width;
    const ring=[[c-width/2,z0],[c+width/2,z0],[c+width/2,z1],[c-width/2,z1]];
    block(out,i===0?'foundation':'trim',ring,yl,yh,i===0?stone:concrete);
  }
}
function sidewalkConnection(out) {
  const from=pitch+site.steps[0].run-.045;
  const landing=site.steps[0].top;
  const head=site.toe.map(x=>[x,landing,from]);
  const toe=site.toe.map((x,i)=>[x,site.toeY[i],site.toeZ]);
  const bottom=p=>[p[0],p[1]-.47,p[2]];
  for(let i=0;i<2;i++){
    face(out,'trim',[head[i],head[i+1],toe[i]],concrete,true);
    face(out,'trim',[head[i+1],toe[i+1],toe[i]],concrete,true);
    face(out,'foundation',[toe[i+1],toe[i],bottom(toe[i]),bottom(toe[i+1])],stone);
  }
  face(out,'foundation',[head[0],toe[0],bottom(toe[0]),bottom(head[0])],stone);
  face(out,'foundation',[toe[2],head[2],bottom(head[2]),bottom(toe[2])],stone);
}
function gallery(out,detail) {
  trimFooting(out);
  const ring=site.ring;
  const lower=ring.map(([x,z])=>[x,z>15?z-3.05:z]);
  block(out,'wall',lower,-.012,ledge,wall);
  block(out,'wall',ring,ledge,roofY,lime);
  const roofPlan=ring;
  cap(out,'roof',roofPlan,roofY+.025,roof);
  for(const [i,a] of ring.entries()){
    const b=ring[(i+1)%ring.length];
    const frame=edge(a,b);
    band(out,frame,'trim',concrete,0,1,ledge-.24,ledge+.37,.081);
    if(detail&&(i===site.frontEdge)){
      ceramicPanel(out,frame,detail===2);
      windows(out,frame,5.28,9.12,.028,.369,detail===2);
      windows(out,frame,5.28,9.12,.68,.956,detail===2);
    } else if(detail&&frame.span>9) {
      windows(out,frame,6.38,8.40,.085,.89,detail===2);
    }
    if(detail){
      const inside=edge(lower[i],lower[(i+1)%lower.length]);
      if(i===site.frontEdge){
        windows(out,inside,1.16,3.91,.07,.338,detail===2);
        windows(out,inside,.09,3.92,.345,.54,detail===2);
        windows(out,inside,1.16,3.91,.549,.91,detail===2);
        band(out,inside,'metal',metal,.346,.539,3.87,4.01,.039);
      } else if(inside.span>8)windows(out,inside,1.16,3.91,.07,.91,detail===2);
    }
  }
  for(const [i,x] of site.columns.entries()){
    if(detail===0 && i%2)continue;
    box(out,'trim',[x-.33,site.columnBottom[i],pitch-1.93],[x+.33,ledge+.29,pitch-1.27],concrete);
  }
  for(const x of [-14.1,5.5]){
    box(out,'roof',[x-.95,roofY,-15.2],[x+.95,roofY+.29,4.3],roof);
    if(detail)box(out,'glass',[x-.82,roofY+.28,-15.07],[x+.82,roofY+.36,4.17],[.57,.63,.64]);
  }
  approach(out);
  sidewalkConnection(out);
}
export const buildSkyline=out=>gallery(out,0);
export const buildDistrict=out=>gallery(out,1);
export const buildMaster=out=>gallery(out,2);

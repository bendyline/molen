import {box} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import {beam} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {face,edge,cap} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import {rgb} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
export const surfaces={wall:{slot:'wall',graph:'plaster_lime',roughness:.96},stone:{slot:'trim',graph:'stone_limestone_raw',roughness:.94},roof:{slot:'roof',graph:'tile_ceramic',roughness:.86},metal:{slot:'roof',graph:'metal_painted',roughness:.65,metallic:.25},wood:{slot:'trim',graph:'wood_plain',roughness:.78},green:{slot:'wall',graph:'wood_plain',roughness:.81},door:{slot:'door',graph:'wood_plain',roughness:.82},glass:{slot:'window',localRef:'local:resmo-dark-glass',roughness:.32}};
const C={wall:rgb('e1e1d8'),stone:rgb('99968a'),roof:rgb('b96540'),metal:rgb('687d83'),wood:rgb('d4d8ce'),green:rgb('436f59'),door:rgb('663c2c'),glass:rgb('293b39')};
function opening(o,n){const r=o.w/2,cy=o.y+o.h-r;if(o.rect)return[[o.u-r,o.y],[o.u+r,o.y],[o.u+r,o.y+o.h],[o.u-r,o.y+o.h]];if(o.point)return[[o.u-r,o.y],[o.u+r,o.y],...Array.from({length:n+1},(_,i)=>{const t=i/n;return[o.u+r*(1-2*t),cy+r*(1-Math.pow(Math.abs(1-2*t),1.5))*1.45];})];return[[o.u-r,o.y],[o.u+r,o.y],...Array.from({length:n+1},(_,i)=>[o.u+r*Math.cos(i*Math.PI/n),cy+r*Math.sin(i*Math.PI/n)])];}
function wall(out,a,b,top,holes,d,{base=-.65,peak,role='wall'}={}){
 const E=edge(a,b),n=[3,5,8,12][d],outer=peak?[[0,base],[E.length,base],[E.length,top],[E.length/2,peak],[0,top]]:[[0,base],[E.length,base],[E.length,top],[0,top]],rings=holes.map(o=>opening(o,n)),points=[...outer,...rings.flat()],starts=rings.map((_,i)=>outer.length+rings.slice(0,i).reduce((sum,r)=>sum+r.length,0)),idx=earcut(points.flat(),starts,2);
 for(let i=0;i<idx.length;i+=3)face(out,role,idx.slice(i,i+3).map(k=>E.p(...points[k])),E.normal,C[role]);
 for(let i=0;i<holes.length;i++){const o=holes[i],ring=rings[i],mat=o.door||o.shutter?'door':'glass';face(out,mat,ring.map(p=>E.p(...p,-.13)),E.normal,C[mat]);if(d===0)continue;
  const f=o.door?'stone':'wood',t=o.door?.10:.065,ext=opening({...o,y:o.y-t,w:o.w+2*t,h:o.h+2*t},n);for(let j=0;j<ring.length;j++){const k=(j+1)%ring.length;face(out,f,[E.p(...ring[j],.018),E.p(...ring[k],.018),E.p(...ext[k],.018),E.p(...ext[j],.018)],E.normal,C[f]);face(out,role,[E.p(...ring[j]),E.p(...ring[k]),E.p(...ring[k],-.16),E.p(...ring[j],-.16)],E.normal,C[role]);}
  if(!o.door&&!o.shutter){const peakY=o.y+o.h-o.w/2;beam(out,'wood',E.p(o.u,o.y,-.07),E.p(o.u,o.y+o.h-.07,-.07),.07,.06,C.wood);for(let y=o.y+.8;y<peakY-.1;y+=d===1?1.4:.75)beam(out,'wood',E.p(o.u-o.w/2+.04,y,-.065),E.p(o.u+o.w/2-.04,y,-.065),.05,.05,C.wood);}
  if(d>1&&o.shutter)for(let y=o.y+.15;y<o.y+o.h-o.w/2;y+=.18)beam(out,'door',E.p(o.u-o.w*.46,y,-.07),E.p(o.u+o.w*.46,y,-.07),.075,.06,C.door);
 }
 return E;
}
function gable(out,x0,x1,z0,z1,eave,ridge,d,mat='roof'){const zc=(z0+z1)/2;for(const [za,zb,ya,yb,normal]of [[z0,zc,eave,ridge,[0,1,-1]],[zc,z1,ridge,eave,[0,1,1]]])face(out,mat,[[x0,ya,za],[x1,ya,za],[x1,yb,zb],[x0,yb,zb]],normal,C[mat]);if(d>0){for(const z of [z0,z1])beam(out,'wood',[x0,eave-.1,z],[x1,eave-.1,z],.16,.18,C.wood);for(const x of [x0,x1]){beam(out,'wood',[x,eave,z0],[x,ridge,zc],.10,.12,C.wood);beam(out,'wood',[x,ridge,zc],[x,eave,z1],.10,.12,C.wood);}}
}
function hip(out,ring,y,top,role,d){const center=ring.reduce((sum,p)=>sum.map((v,i)=>v+p[i]/ring.length),[0,0]);for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length];face(out,role,[[a[0],y,a[1]],[b[0],y,b[1]],[center[0],top,center[1]]],[0,1,0],C[role]);if(d>1)beam(out,'metal',[a[0],y+.01,a[1]],[center[0],top+.01,center[1]],.025,.025,C.metal);}}
function build(out,d){
 const tower=[[-15,-4.68],[-9.4,-4.68],[-9.4,4.67],[-15,4.67]];
 for(let i=0;i<4;i++){const E=edge(tower[i],tower[(i+1)%4]),open=[{u:E.length/2,y:14.5,w:1.05,h:2.05}];if(i===3)open.push({u:E.length/2,y:.14,w:1.85,h:2.7,door:true});else if(i===2)open.push({u:2.3,y:6.0,w:.40,h:.85,rect:true});wall(out,tower[i],tower[(i+1)%4],17.7,open,d);if(d>0){for(const y of[9.0,17.7])beam(out,'wood',E.p(0,y,.13),E.p(E.length,y,.13),.23,.23,C.wood);}}
 cap(out,'wall',tower,-.65,C.wall);
 const cover=tower.map(([x,z])=>[x+(x<-12?-.35:.35),z+(z<0?-.35:.35)]);hip(out,cover,17.95,19.05,'metal',d);
 const lantern=[[-14.25,-2.4],[-10.15,-2.4],[-10.15,2.4],[-14.25,2.4]];
 for(let i=0;i<4;i++){const a=lantern[i],b=lantern[(i+1)%4],E=edge(a,b),L=E.length;wall(out,a,b,23.5,[{u:L/2,y:19.25,w:1.55,h:3.55,shutter:true}],d,{base:18.65,role:'green'});if(d>0){for(const u of[.10,L-.10])beam(out,'wood',E.p(u,18.65,.05),E.p(u,23.5,.05),.12,.10,C.wood);for(const y of[18.9,21.9,23.45])beam(out,'wood',E.p(0,y,.08),E.p(L,y,.08),.10,.12,C.wood);if(d>1)for(let u=.30;u<L-.1;u+=.35)box(out,'wood',E.p(u,23.05,.03).map((v,j)=>v-(j===1?.03:.025)),E.p(u,23.20,.10).map((v,j)=>v+(j===1?.03:.025)),C.wood);}}
 const lroof=lantern.map(([x,z])=>[x+(x<-12?-.22:.22),z+(z<0?-.22:.22)]);hip(out,lroof,23.6,25.0,'metal',d);beam(out,'metal',[-12.2,24.95,0],[-12.2,25.75,0],.075,.075,rgb('a69557'));if(d>0)box(out,'metal',[-12.33,25.4,-.13],[-12.07,25.66,.13],rgb('b0a06c'));
 const nave=[[-9.4,-4.68],[6.9,-4.68],[6.9,4.67],[-9.4,4.67]],eave=9.15,ridge=13.55;
 for(let i=0;i<4;i++){const E=edge(nave[i],nave[(i+1)%4]),holes=[];if(i===0||i===2){for(const u of[4.45,12.0])holes.push({u,y:1.7,w:1.75,h:5.25,point:true});for(const u of[1.6,8.25])holes.push({u,y:6.45,w:.85,h:1.8});if(i===2)holes.push({u:E.length-1.6,y:.14,w:1.18,h:2.0,door:true});}wall(out,nave[i],nave[(i+1)%4],eave,holes,d,{peak:i===1||i===3?ridge:undefined});}
 gable(out,-9.58,7.03,-4.90,4.89,eave+.05,ridge,d);
 const choir=[[6.9,-4.2],[11.8,-4.2],[11.8,4.2],[6.9,4.2]];
 for(let i=0;i<4;i++){const E=edge(choir[i],choir[(i+1)%4]);wall(out,choir[i],choir[(i+1)%4],9.72,i===2?[{u:E.length/2,y:6.15,w:1.05,h:1.9}]:[],d,{peak:i===1||i===3?13.55:undefined});}
 gable(out,6.85,11.96,-4.42,4.42,9.79,13.55,d);
 const apse=[[11.78,-3.1],[13.91,-2.2],[14.78,0],[13.91,2.2],[11.78,3.1]];
 for(let i=0;i<apse.length-1;i++){const E=edge(apse[i],apse[i+1]);wall(out,apse[i],apse[i+1],6.4,(i===0||i===3)?[{u:E.length/2,y:1.1,w:1.13,h:4.2,point:true}]:[],d);face(out,'metal',[[apse[i][0],6.5,apse[i][1]],[apse[i+1][0],6.5,apse[i+1][1]],[11.78,8.0,0]],[0,1,0],C.metal);if(d>0)beam(out,'metal',[apse[i][0],6.51,apse[i][1]],[11.78,8.02,0],.035,.035,C.metal);}
 const sacristy=[[6.82,-10.10],[14.72,-10.10],[14.72,-4.25],[6.82,-4.25]];for(let i=0;i<4;i++){const E=edge(sacristy[i],sacristy[(i+1)%4]);wall(out,sacristy[i],sacristy[(i+1)%4],3.25,i===0?[{u:E.length*.5,y:1.0,w:1.25,h:1.65,rect:true}]:i===1?[{u:E.length*.65,y:.14,w:1.0,h:2.15,door:true,rect:true}]:[],d,{peak:i===1||i===3?5.4:undefined});}gable(out,6.65,14.89,-10.28,-4.1,3.30,5.4,d);
 if(d>0){for(const x of[-9.1,6.6,11.6])beam(out,'metal',[x,.2,4.63],[x,9.1,4.63],.05,.05,C.metal);box(out,'stone',[12.4,4.4,-8.0],[13.0,6.7,-7.4],C.stone);box(out,'metal',[12.32,6.6,-8.08],[13.08,6.78,-7.32],C.metal);}
}
export const buildSkyline=outward(out=>build(out,0));
export const buildDistrict=outward(out=>build(out,1));
export const buildStreet=outward(out=>build(out,2));
export const buildCloseup=outward(out=>build(out,3));
export const buildMaster=buildCloseup;

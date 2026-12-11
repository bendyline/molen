import {box,quad} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import {beam,normalFor} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {rgb} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces={wall:{slot:'wall',graph:'plaster_lime',roughness:.96},trim:{slot:'trim',graph:'plaster_lime',roughness:.93},roof:{slot:'roof',graph:'metal_standing_seam',roughness:.72},wood:{slot:'door',graph:'wood_painted_lap',roughness:.85},stone:{slot:'foundation',graph:'stone_granite',roughness:.95},glass:{slot:'window',localRef:'palette:#ffffff',roughness:.36,metallic:.06},metal:{slot:'trim',graph:'metal_painted',roughness:.7}};
const C={wall:rgb('e6cb87'),trim:rgb('f5ecd7'),roof:rgb('555960'),wood:rgb('9b9d8d'),stone:rgb('777772'),glass:rgb('414c4f'),metal:rgb('555b59')};
function face(o,k,p,n,color=C[k]){if(n&&normalFor(...p.slice(0,3)).reduce((v,a,i)=>v+a*n[i],0)<0)p.reverse();quad(o,k,p,normalFor(...p.slice(0,3)),color);}
function tri(o,k,p,n,color=C[k]){if(n&&normalFor(...p).reduce((v,a,i)=>v+a*n[i],0)<0)p.reverse();o.addTriangle(k,'palette:#ffffff',p,normalFor(...p),[[0,0],[1,0],[1,1]],color);}
const frame=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=[-u[1],0,u[0]];return{length:l,n,P:(x,y,d=0)=>[a[0]+x*u[0]+n[0]*d,y,a[1]+x*u[1]+n[2]*d]};};
function arch(o,F,h,tier){const n=[3,3,9,13,17][tier],r=h.r,ring=[[h.x-r,h.y],[h.x+r,h.y],...Array.from({length:n+1},(_,i)=>[h.x+r*Math.cos(i*Math.PI/n),h.spring+r*Math.sin(i*Math.PI/n)])],depth=tier>0?-.22:.025;
 for(let i=1;i<ring.length-1;i++)tri(o,(h.door||h.panel)?'wood':'glass',[F.P(...ring[0],depth),F.P(...ring[i],depth),F.P(...ring[i+1],depth)],F.n);
 if(h.door){const glazed=[[h.x-r,7.1],[h.x+r,7.1],...Array.from({length:n+1},(_,i)=>[h.x+r*Math.cos(i*Math.PI/n),h.spring+r*Math.sin(i*Math.PI/n)])];for(let i=1;i<glazed.length-1;i++)tri(o,'glass',[F.P(...glazed[0],depth+.012),F.P(...glazed[i],depth+.012),F.P(...glazed[i+1],depth+.012)],F.n);}
 if(tier===0)return;
 for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length];if(Math.hypot(a[0]-b[0],a[1]-b[1])>1e-7)face(o,'trim',[F.P(...a),F.P(...b),F.P(...b,depth),F.P(...a,depth)]);}
 for(let i=0;i<n;i++){const a=i*Math.PI/n,b=(i+1)*Math.PI/n;face(o,'trim',[F.P(h.x+r*Math.cos(a),h.spring+r*Math.sin(a),.04),F.P(h.x+(r+.12)*Math.cos(a),h.spring+(r+.12)*Math.sin(a),.04),F.P(h.x+(r+.12)*Math.cos(b),h.spring+(r+.12)*Math.sin(b),.04),F.P(h.x+r*Math.cos(b),h.spring+r*Math.sin(b),.04)],F.n);}
 if(tier>1&&!h.panel){const y0=h.door?7.1:h.y+.06;for(const dx of[-r*.46,0,r*.46])beam(o,'wood',F.P(h.x+dx,y0,depth+.025),F.P(h.x+dx,h.spring+.1,depth+.025),.055,.055,C.wood);for(let y=y0+.65;y<h.spring;y+=.7)beam(o,'wood',F.P(h.x-r+.04,y,depth+.03),F.P(h.x+r-.04,y,depth+.03),.045,.045,C.wood);for(const a of[Math.PI/4,Math.PI/2,3*Math.PI/4])beam(o,'wood',F.P(h.x,h.spring,depth+.03),F.P(h.x+r*Math.cos(a),h.spring+r*Math.sin(a),depth+.03),.05,.05,C.wood);}
}
function wall(o,a,b,holes,tier,{bottom=0,top=12.7}={}){const F=frame(a,b),n=[3,3,9,13,17][tier],slab=(u,v,y0,y1)=>{if(v-u>1e-6&&y1-y0>1e-6)face(o,'wall',[F.P(u,y0),F.P(v,y0),F.P(v,y1),F.P(u,y1)],F.n);};
 if(tier===0){slab(0,F.length,bottom,top);for(const h of holes)arch(o,F,h,tier);}else{let edge=0;for(const h of [...holes].sort((a,b)=>a.x-b.x)){slab(edge,h.x-h.r,bottom,top);slab(h.x-h.r,h.x+h.r,bottom,h.y);for(let i=0;i<n;i++){const a=i*Math.PI/n,b=(i+1)*Math.PI/n,u=h.x+h.r*Math.cos(a),v=h.x+h.r*Math.cos(b),y=h.spring+h.r*Math.sin(a),z=h.spring+h.r*Math.sin(b);face(o,'wall',[F.P(u,y),F.P(v,z),F.P(v,top),F.P(u,top)],F.n);}arch(o,F,h,tier);edge=h.x+h.r;}slab(edge,F.length,bottom,top);}
 if(tier>0)for(const[y,w,d]of[[top-.35,.16,.16],[top-.13,.2,.28]])beam(o,'trim',F.P(0,y,d),F.P(F.length,y,d),w,w,C.trim);
 return F;
}
function ringBand(o,points,y0,y1,k='trim',scale=1){for(let i=0;i<points.length;i++){const a=points[i].map(v=>v*scale),b=points[(i+1)%points.length].map(v=>v*scale);face(o,k,[[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]],[a[0]+b[0],0,a[1]+b[1]]);}}
function radial(o,k,profile,n,tier=0){for(let j=1;j<profile.length;j++){const[r0,y0]=profile[j-1],[r1,y1]=profile[j];for(let i=0;i<n;i++){const a=2*Math.PI*i/n+Math.PI/8,b=2*Math.PI*(i+1)/n+Math.PI/8,p=[[r0*Math.cos(a),y0,r0*Math.sin(a)],[r0*Math.cos(b),y0,r0*Math.sin(b)],[r1*Math.cos(b),y1,r1*Math.sin(b)],[r1*Math.cos(a),y1,r1*Math.sin(a)]];if(r1===0)tri(o,k,[p[0],p[1],p[2]],[Math.cos((a+b)/2),1,Math.sin((a+b)/2)]);else face(o,k,p,[Math.cos((a+b)/2),r0-r1,Math.sin((a+b)/2)]);}}}
function circle(o,F,x,y,r,k,tier){const n=[8,8,20,28,36][tier];for(let i=0;i<n;i++)tri(o,k,[F.P(x,y,.035),F.P(x+r*Math.cos(i*2*Math.PI/n),y+r*Math.sin(i*2*Math.PI/n),.035),F.P(x+r*Math.cos((i+1)*2*Math.PI/n),y+r*Math.sin((i+1)*2*Math.PI/n),.035)],F.n);}
function clock(o,F,y,tier){circle(o,F,F.length/2,y,.77,'trim',tier);if(tier<2)return;for(let i=0;i<12;i++){const a=2*Math.PI*i/12;beam(o,'metal',F.P(F.length/2+.62*Math.sin(a),y+.62*Math.cos(a),.05),F.P(F.length/2+.7*Math.sin(a),y+.7*Math.cos(a),.05),.035,.035,C.metal);}beam(o,'metal',F.P(F.length/2,y,.06),F.P(F.length/2-.29,y+.32,.06),.045,.045,C.metal);beam(o,'metal',F.P(F.length/2,y,.065),F.P(F.length/2+.12,y+.58,.065),.04,.04,C.metal);}
const outline=[[-24.2,8.7],[-8.8,8.7],[-8.8,25.2],[8.8,25.2],[8.8,8.3],[24.2,8.3],[24.2,-8.75],[8.9,-8.75],[8.9,-24.3],[-8.6,-24.3],[-8.6,-8.4],[-24.2,-8.4]];
export function build(o,tier=4){
 for(let i=0;i<outline.length;i++){const a=outline[i],b=outline[(i+1)%outline.length],F=frame(a,b),south=i===2,outer=[2,5,8,11].includes(i),holes=[];
  if(south)for(const x of[5.1,8.8,12.5])holes.push({x,y:5.0,spring:9.5,r:x===8.8?1.13:.94,door:true});
  else if(outer)for(const f of[.25,.5,.75])holes.push({x:F.length*f,y:4.8,spring:9.3,r:1.0});
  else for(const f of[.25,.75])holes.push({x:F.length*f,y:4.8,spring:9.3,r:1.0});
  wall(o,a,b,holes,tier);
  if(tier>0&&outer){for(const x of[.2,F.length-.2])beam(o,'trim',F.P(x,2.5,.075),F.P(x,12.2,.075),.22,.2,C.trim);}
 }
 // Four low cross-arm roofs. South entrance retains its photographed classical pediment.
 for(const[direction,end]of[[0,25.2],[1,24.2],[2,24.3],[3,24.2]]){
  const a=direction*Math.PI/2,P=(u,y,v)=>[Math.cos(a)*u+Math.sin(a)*v,y,-Math.sin(a)*u+Math.cos(a)*v],s=8.95,e=end+.3,yi=15.6,ye=12.72;
  if(direction===0){face(o,'roof',[P(-s,ye,8.5),P(-s,ye,e),P(0,yi,e),P(0,yi,8.5)],[-1,1,0]);face(o,'roof',[P(0,yi,8.5),P(0,yi,e),P(s,ye,e),P(s,ye,8.5)],[1,1,0]);tri(o,'wall',[P(-8.8,12.7,end),P(8.8,12.7,end),P(0,15.6,end)],[0,0,1]);
   if(tier>0){for(const sign of[-1,1])beam(o,'trim',P(sign*8.9,12.75,end+.12),P(0,15.68,end+.12),.2,.2,C.trim);beam(o,'trim',P(-8.8,12.7,end+.15),P(8.8,12.7,end+.15),.22,.28,C.trim);const F=frame([-8.8,end+.04],[8.8,end+.04]);circle(o,F,8.8,14.0,.55,'glass',tier);beam(o,'wood',F.P(8.8,13.5,.055),F.P(8.8,14.5,.055),.04,.04,C.wood);beam(o,'wood',F.P(8.3,14,.055),F.P(9.3,14,.055),.04,.04,C.wood);}
  }else{const r=e-6;face(o,'roof',[P(-s,ye,8.5),P(-s,ye,e),P(0,yi,r),P(0,yi,8.5)],[-Math.cos(a),1,Math.sin(a)]);face(o,'roof',[P(0,yi,8.5),P(0,yi,r),P(s,ye,e),P(s,ye,8.5)],[Math.cos(a),1,-Math.sin(a)]);tri(o,'roof',[P(-s,ye,e),P(s,ye,e),P(0,yi,r)],[Math.sin(a),1,Math.cos(a)]);}
 }
 // Central pyramidal skirt, octagonal yellow drum, lead dome, clock neck and open belfry lantern.
 radial(o,'roof',[[12.3,12.75],[7.4,15.6]],8);
 const drum=[[4.8,2.7],[2.7,4.8],[-2.7,4.8],[-4.8,2.7],[-4.8,-2.7],[-2.7,-4.8],[2.7,-4.8],[4.8,-2.7]].reverse();
 ringBand(o,drum,15.5,15.85,'trim',1.28);
 if(tier>0)for(let i=0;i<8;i++){const a=drum[i].map(v=>v*1.23),b=drum[(i+1)%8].map(v=>v*1.23),F=frame(a,b);for(const y of[15.87,16.5])beam(o,'trim',F.P(0,y),F.P(F.length,y),.08,.09,C.trim);if(tier>1){const N=Math.ceil(F.length/.55);for(let j=0;j<=N;j++)beam(o,'trim',F.P(F.length*j/N,15.87),F.P(F.length*j/N,16.5),.055,.055,C.trim);}}

 for(let i=0;i<8;i++){const a=drum[i],b=drum[(i+1)%8],F=frame(a,b);wall(o,a,b,i%2?[{x:F.length/2,y:16.15,spring:19.5,r:.85,panel:true}]:[],tier,{bottom:15.85,top:21.0});
  if(tier>0){const mid=F.length/2;for(const u of[.28,F.length-.28])beam(o,'trim',F.P(u,15.9,.11),F.P(u,20.65,.11),.18,.26,C.trim);beam(o,'trim',F.P(.2,20.5,.12),F.P(F.length-.2,20.5,.12),.16,.22,C.trim);}
 }
 ringBand(o,drum,20.95,21.22,'trim',1.065);
 const dome=(tier===0?[[6.9,21.2],[6.4,22.5],[4.3,24.2],[1.9,25.0]]:[[6.9,21.2],[6.8,21.8],[6.35,22.7],[5.5,23.5],[4.3,24.2],[2.8,24.75],[1.9,25.0]]).map(([r,y])=>[r*.78,y]);
 radial(o,'roof',dome,tier===0?8:tier===1?16:32);
 const neck=Array.from({length:8},(_,i)=>{const a=Math.PI/8+2*Math.PI*i/8;return[2.0*Math.cos(a),2.0*Math.sin(a)]}).reverse();ringBand(o,neck,25,26.2,'wall');
 for(let i=1;i<8;i+=2){const F=frame(neck[i],neck[(i+1)%8]);clock(o,F,25.65,tier);}
 ringBand(o,neck,26.15,26.35,'roof',1.09);
 const lantern=neck.map(p=>p.map(v=>v*.83));for(let i=0;i<8;i++){const a=lantern[i],b=lantern[(i+1)%8],F=frame(a,b);wall(o,a,b,[{x:F.length/2,y:26.65,spring:28.25,r:.38}],tier,{bottom:26.35,top:29.1});if(tier>1)for(let y=26.7;y<28.25;y+=.21)beam(o,'wood',F.P(F.length/2-.36,y,-.08),F.P(F.length/2+.36,y,-.08),.06,.09,C.wood);}
 ringBand(o,lantern,29.03,29.3,'trim',1.15);radial(o,'roof',[[1.95,29.3],[1.65,29.8],[.45,30.15],[.15,30.35],[.55,30.5],[0,32.6]],tier===0?8:16);
 if(tier>0){beam(o,'metal',[0,32.4,0],[0,33.4,0],.08,.08,C.metal);beam(o,'metal',[-.35,33.1,0],[.35,33.1,0],.05,.05,C.metal);}
 // Small entrance tread is within the church threshold; the independently mapped cemetery stair stays stock.
 if(tier>0)for(let i=0;i<3;i++)box(o,'stone',[-1.6,4.32,25.12+i*.3],[1.6,5.0-i*.18,25.42+i*.3],C.stone);
}
export const buildSkyline=o=>build(o,0),buildDistrict=o=>build(o,1),buildStreet=o=>build(o,2),buildCloseup=o=>build(o,3),buildMaster=o=>build(o,4);

import { beam, loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { face, edge, cap } from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with {type:'json'};
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces={
 masonry:{slot:'wall',graph:'stone_sandstone_raw',roughness:.96},
 trim:{slot:'trim',graph:'stone_sandstone_raw',roughness:.92},
 roof:{slot:'roof',graph:'slate',roughness:.83},
 metal:{slot:'trim',graph:'metal_painted',roughness:.66,metallic:.24},
 glass:{slot:'trim',graph:'metal_painted',roughness:.32,metallic:.12},
 frames:{slot:'trim',graph:'wood_plain',roughness:.82},
 doors:{slot:'door',graph:'wood_plain',roughness:.86},
};
const col={mortar:rgb('b6b2a5'),stone:rgb('a88772'),trim:rgb('a7806b'),roof:rgb('747b78'),metal:rgb('656d69'),glass:rgb('384547'),frames:rgb('ddd9c8'),wood:rgb('6c4934')};
const stones=['b29380','bfa38e','a38677','bcb09b','9e9a8c','b8a391','ae9188'].map(rgb);
const n=(a,b)=>{let h=(Math.imul(a+17,73856093)^Math.imul(b+59,19349663))>>>0;h=Math.imul(h^(h>>>16),0x21f0aaad);return ((h^(h>>>15))>>>0)/4294967295;};
const main=[site.outlines[0][15],site.outlines[0][0],site.outlines[0][4],site.outlines[0][5]];
const wing=site.outlines[1];
const apse=site.outlines[0].slice(6,15);
const p3=([x,z],y)=>[x,y,z];
function opening(u,y,w,h,kind='point',role='glass'){return {u,y,w,h,kind,role};}
function shape(o,detail){
 const {u,y,w,h,kind}=o;if(kind==='rect')return [[u-w/2,y],[u+w/2,y],[u+w/2,y+h],[u-w/2,y+h]];
 const rise=kind==='point'?w*.72:w/2, spring=y+h-rise,segments=detail>=2?12:detail===1?6:4,points=[[u-w/2,y],[u+w/2,y],[u+w/2,spring]];
 for(let j=1;j<=segments;j++){const t=j/segments,dx=w/2-w*t;const q=kind==='point'?rise*Math.pow(1-Math.abs(dx)/(w/2),.68):Math.sqrt(Math.max(0,(w/2)*(w/2)-dx*dx));points.push([u+dx,spring+q]);}return points;
}
function polygon(out,slot,points,target,color){const t=earcut(points.flatMap(p=>[p[0],p[1]]));for(let i=0;i<t.length;i+=3)face(out,slot,t.slice(i,i+3).map(k=>[points[k][0],points[k][1],points[k][2]]),target,color);}
function wall(out,a,b,top,opens,detail,seed=0){
 const e=edge(a,b),width=e.length, holes=opens.map(o=>shape(o,detail)),outline=[[0,-1.2],[width,-1.2],[width,top],[0,top]],all=[...outline,...holes.flat()],starts=holes.map((_,i)=>4+holes.slice(0,i).reduce((s,p)=>s+p.length,0));
 const tris=earcut(all.flat(),starts,2);for(let i=0;i<tris.length;i+=3)face(out,'masonry',tris.slice(i,i+3).map(k=>e.p(...all[k])),e.normal,col.mortar);
 if(detail>=1){
  const pitch=detail===1?.95:detail===2?.38:.23,mean=detail===1?1.55:detail===2?.65:.38;
  for(let row=0,y=-1.14;y<top-.03;y+=pitch,row++)for(let k=0,u=-mean*n(row,seed);u<width;k++){
   const span=mean*(.58+.84*n(row+seed,k)),start=Math.max(.025,u+.013),end=Math.min(width-.025,u+span-.013),low=y+.015+pitch*.15*n(k,row+33),high=Math.min(top-.02,y+pitch*(.77+.19*n(k,row))),over=opens.some(o=>start<o.u+o.w/2+.13&&end>o.u-o.w/2-.13&&low<o.y+o.h+.14&&high>o.y-.12);
   if(end>start+.07&&high>low&&!over){const w=end-start,d=detail>=3?.012+.012*n(k+34,row+seed):.008;
    const poly=detail>=3?[[start+w*(.025+.035*n(k,row)),low+.03*n(k+5,row)],[end-w*.04,low],[end,low+(high-low)*(.45+.15*n(row,k))],[end-w*.04,high],[start+w*.03,high-.03*n(k+8,row)],[start,low+(high-low)*.5]]:[[start+.02*w,low+.012],[end-.025*w,low],[end,high-.015],[start+.025*w,high]];
    face(out,'masonry',poly.map(([u,y])=>e.p(u,y,d)),e.normal,stones[Math.floor(n(row*7+k,seed)*stones.length)]);
   }u+=span;
  }
 }
 for(let j=0;j<opens.length;j++){
  const o=opens[j],ring=holes[j],deep=.16;
  for(let k=0;k<ring.length;k++){const a=ring[k],b=ring[(k+1)%ring.length];face(out,'trim',[e.p(...a),e.p(...b),e.p(...b,-deep),e.p(...a,-deep)],e.normal,col.trim);}
  const t=earcut(ring.flat());for(let i=0;i<t.length;i+=3)face(out,o.role==='door'?'doors':o.role==='niche'?'masonry':'glass',t.slice(i,i+3).map(k=>e.p(...ring[k],-deep)),e.normal,o.role==='door'?col.wood:o.role==='niche'?col.mortar:col.glass);
  if(detail>=1&&o.role!=='niche'){const thick=o.kind==='rect'?.11:.20,outer=shape({...o,w:o.w+thick*2,h:o.h+thick,y:o.y},detail);
   for(let k=0;k<ring.length;k++){let a=ring[k],b=ring[(k+1)%ring.length],A=outer[k],B=outer[(k+1)%ring.length];if(k===0)continue;face(out,o.kind==='rect'&&o.role!=='door'?'frames':'trim',[e.p(...a,.025),e.p(...b,.025),e.p(...B,.025),e.p(...A,.025)],e.normal,o.kind==='rect'&&o.role!=='door'?col.frames:col.trim);}
   if(o.kind==='rect'&&o.role!=='door')beam(out,'frames',e.p(o.u,o.y,-.09),e.p(o.u,o.y+o.h,-.09),.065,.055,col.frames);
   if(detail>=2){
    const count=o.role==='door'?Math.ceil(o.w/.17):o.kind==='rect'?3:5;
    for(let k=1;k<count;k++){const x=o.u-o.w/2+o.w*k/count;const ceiling=o.kind==='rect'?o.y+o.h:o.y+o.h-(o.kind==='point'?o.w*.72:o.w/2)+Math.sqrt(Math.max(0,(o.w/2)*(o.w/2)-(x-o.u)*(x-o.u)))*.88;beam(out,o.role==='door'?'doors':o.kind==='rect'?'frames':'metal',e.p(x,o.y+.04,-.12),e.p(x,ceiling-.04,-.12),o.role==='door'?.014:.025,.025,o.role==='door'?rgb('35271f'):o.kind==='rect'?col.frames:col.metal);}
    if(o.role!=='door')for(let yy=o.y+.45;yy<o.y+o.h-.4;yy+=o.kind==='rect'?.52:.48)beam(out,o.kind==='rect'?'frames':'metal',e.p(o.u-o.w*.45,yy,-.10),e.p(o.u+o.w*.45,yy,-.10),.027,.027,o.kind==='rect'?col.frames:col.metal);
    else {beam(out,'metal',e.p(o.u+.18,o.y+1.0,-.09),e.p(o.u+.18,o.y+1.14,-.09),.04,.035,col.metal);}
   }
  }
 }
 if(detail>=2){beam(out,'trim',e.p(0,top-.12,.04),e.p(width,top-.12,.04),.16,.12,col.trim);}
}
function hip(out,ring,eave,rise,axis='x',detail=0){
 const mid=[0,1].map(j=>ring.reduce((s,p)=>s+p[j],0)/4),x0=Math.min(...ring.map(p=>p[0]))-.25,x1=Math.max(...ring.map(p=>p[0]))+.25,z0=Math.min(...ring.map(p=>p[1]))-.25,z1=Math.max(...ring.map(p=>p[1]))+.25;
 const rr=ring.map(([x,z])=>[x+(x<mid[0]?-.24:.24),z+(z<mid[1]?-.24:.24)]),short=axis==='x'?(z1-z0)/2:(x1-x0)/2;
 const ridge=axis==='x'?[[x0+short,mid[1]],[x1-short,mid[1]]]:[[mid[0],z0+short],[mid[0],z1-short]];
 const bottom=rr.map(p=>p3(p,eave)),top=ridge.map(p=>p3(p,eave+rise));
 if(axis==='x'){
  face(out,'roof',[bottom[0],bottom[1],top[1],top[0]],[0,1,-1],col.roof);face(out,'roof',[bottom[1],bottom[2],top[1]],[1,1,0],col.roof);face(out,'roof',[bottom[2],bottom[3],top[0],top[1]],[0,1,1],col.roof);face(out,'roof',[bottom[3],bottom[0],top[0]],[-1,1,0],col.roof);
 }else{face(out,'roof',[bottom[0],bottom[1],top[0]],[0,1,-1],col.roof);face(out,'roof',[bottom[1],bottom[2],top[1],top[0]],[1,1,0],col.roof);face(out,'roof',[bottom[2],bottom[3],top[1]],[0,1,1],col.roof);face(out,'roof',[bottom[3],bottom[0],top[0],top[1]],[-1,1,0],col.roof);}
 for(let i=0;i<4;i++){const a=bottom[i],b=bottom[(i+1)%4];beam(out,'trim',[a[0],a[1]-.10,a[2]],[b[0],b[1]-.10,b[2]],.23,.18,col.trim);if(detail>=1)beam(out,'metal',[a[0],a[1]+.03,a[2]],[b[0],b[1]+.03,b[2]],.09,.12,col.metal);}
 if(detail>=1)beam(out,'roof',top[0],top[1],.14,.12,col.roof);
 if(detail>=2){for(let i=0;i<4;i++){const a=bottom[i],b=bottom[(i+1)%4],L=Math.hypot(b[0]-a[0],b[2]-a[2]),N=Math.ceil(L/(detail===2?.8:.40));beam(out,'metal',[a[0],eave+.26,a[2]],[b[0],eave+.26,b[2]],.025,.025,col.metal);for(let j=0;j<=N;j++){const t=j/N,x=a[0]+(b[0]-a[0])*t,z=a[2]+(b[2]-a[2])*t;beam(out,'metal',[x,eave+.04,z],[x,eave+.26,z],.018,.018,col.metal);}}
  // The two downpipes: back from the eaves to the corner of the wall, and down it into the ground.
  for(const i of [0,2]){const p=bottom[i],[x,z]=ring[i].map((v,j)=>v+(v<mid[j]?-.07:.07)),knee=[x,eave-.62,z];beam(out,'metal',[p[0],eave-.16,p[2]],knee,.09,.09,col.metal);beam(out,'metal',knee,[x,-1.15,z],.09,.09,col.metal);}
 }
 return{rr,ridge,mid,x0,x1,z0,z1,eave,rise,short};
}
function dormer(out,x,z,y,heading,detail){
 const c=Math.cos(heading),s=Math.sin(heading),P=([u,v,w])=>[x+c*u+s*w,y+v,z-s*u+c*w],n=[s,0,c];
 for(const points of [[[-.38,0,.2],[.38,0,.2],[.38,.85,.2],[-.38,.85,.2]],[[-.38,0,.2],[-.38,.85,.2],[-.38,.9,-.75],[-.38,.5,-.75]],[[.38,0,.2],[.38,.5,-.75],[.38,.9,-.75],[.38,.85,.2]]])face(out,'roof',points.map(P),n,col.roof);
 face(out,'roof',[[-.48,.85,.3],[.48,.85,.3],[.42,.97,-.75],[-.42,.97,-.75]].map(P),[0,1,0],col.roof);
 face(out,'glass',[[-.21,.17,.215],[.21,.17,.215],[.21,.66,.215],[-.21,.66,.215]].map(P),n,col.glass);
 if(detail>=2)for(const[a,b]of[[[-.25,.12,.23],[-.25,.71,.23]],[[.25,.12,.23],[.25,.71,.23]],[[-.25,.12,.23],[.25,.12,.23]],[[-.25,.71,.23],[.25,.71,.23]]])beam(out,'frames',P(a),P(b),.055,.055,col.frames);
}
function oculus(out,a,b,u,y,detail){const e=edge(a,b),r=.28,N=detail>=2?12:6,points=Array.from({length:N},(_,j)=>e.p(u+Math.cos(2*Math.PI*j/N)*r,y+Math.sin(2*Math.PI*j/N)*r,.03));face(out,'glass',points,e.normal,col.glass);}
function build(out,detail){
 const eave=8.05,wh=6.2;
 for(let i=0;i<4;i++){
  const a=main[i],b=main[(i+1)%4],e=edge(a,b),L=e.length;
  let oo=i===0?[opening(3.4,.06,1.6,2.75,'round','door'),opening(3.4,4.85,1.15,1.65,'round')]:i===1?[opening(L*.30,2.1,1.35,3.8),opening(L*.72,2.1,1.35,3.8)]:i===2?[opening(L*.17,2.1,1.35,3.8),opening(L*.50,2.1,1.35,3.8),opening(L*.83,2.1,1.35,3.8)]:[opening(L*.25,2.1,1.35,3.8),opening(L*.75,2.1,1.35,3.8)];
  wall(out,a,b,eave,oo,detail,20+i);if(detail>=1&&i!==0)for(const o of oo)oculus(out,a,b,o.u,6.75,detail);
  if(i===0&&detail>=1){const E=edge(a,b);for(const U of [1.60,5.20])beam(out,'frames',E.p(U,-.15,.22),E.p(U,6.15,.22),.13,.13,rgb('b99b6c'));for(const Y of [1.1,5.62])beam(out,'metal',E.p(1.55,Y,.30),E.p(5.25,Y,.30),.12,.16,rgb('874a3b'));beam(out,'trim',E.p(2.1,3.25,.14),E.p(4.7,3.25,.14),.24,.18,col.trim);for(const U of [2.28,4.52])beam(out,'trim',E.p(U,.06,.14),E.p(U,3.25,.14),.24,.21,col.trim);const R=1.10;for(let k=0;k<10;k++){const a=Math.PI*k/10,b=Math.PI*(k+1)/10;face(out,'trim',[E.p(3.4+R*Math.cos(a),1.65+R*Math.sin(a),.16),E.p(3.4+R*Math.cos(b),1.65+R*Math.sin(b),.16),E.p(3.4+(R+.19)*Math.cos(b),1.65+(R+.19)*Math.sin(b),.16),E.p(3.4+(R+.19)*Math.cos(a),1.65+(R+.19)*Math.sin(a),.16)],E.normal,col.trim);}}
 }
 const eastBay=[site.outlines[0][1],site.outlines[0][2],site.outlines[0][3],[8.65,1.42],[8.65,-2.46]];for(let k=0;k<3;k++)wall(out,eastBay[k],eastBay[k+1],1.95,[],detail,75+k);const bp=[9.04,2.7,-.5];for(let k=0;k<eastBay.length;k++)face(out,'trim',[p3(eastBay[k],1.95),p3(eastBay[(k+1)%eastBay.length],1.95),bp],[0,1,0],col.trim);
 cap(out,'masonry',main,-1.2,col.mortar);hip(out,main,eave,5.65,'x',detail);
 if(detail>=1){for(const x of [-5.4,0,5.4])dormer(out,x,main[2][1]-.35,eave+.65,0,detail);dormer(out,-8.9,0,eave+.7,-Math.PI/2,detail);dormer(out,8.6,0,eave+.7,Math.PI/2,detail);}
 if(detail>=2){beam(out,'metal',[1,13.7,0],[1,15.1,0],.035,.035,col.metal);const r=.15;for(const off of [0,Math.PI])for(let i=0;i<3;i++){let a=off+i*2*Math.PI/3,b=off+(i+1)*2*Math.PI/3;beam(out,'metal',[1+r*Math.cos(a),15.0+r*Math.sin(a),0],[1+r*Math.cos(b),15.0+r*Math.sin(b),0],.018,.018,col.metal);}}
 const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 const westSplit=mix(wing[1],wing[0],.30),eastSplit=mix(wing[2],wing[3],.30);
 const vestibule=[wing[1],wing[2],eastSplit,westSplit],women=[westSplit,eastSplit,wing[3],wing[0]];
 for(let i=0;i<4;i++){
  const a=vestibule[i],b=vestibule[(i+1)%4],e=edge(a,b),L=e.length;let oo=[];
  if(i===0){oo=[opening(L*.42,.06,1.55,2.38,'round','door'),opening(L*.80,.06,1.02,2.18,'rect','door'),opening(L*.18,1.12,.85,1.05,'round'),opening(L*.66,1.12,.8,1.05,'round'),... [.20,.47,.74].flatMap(t=>[opening(L*t-.4,3.65,.66,1.48,'rect'),opening(L*t+.4,3.65,.66,1.48,'rect')])].map(o=>({...o,u:L-o.u}));}
  else if(i===1||i===3)oo=[opening(L*.5,3.8,.85,1.4,'rect'),opening(L*.5,.9,.9,1.6,'round')];
  wall(out,a,b,wh,detail===0?oo.filter(o=>o.kind!=='rect'||o.role==='door'):oo,detail,40+i);
  if(i===0&&detail>=2){face(out,'trim',[e.p(L*.07,2.65,.05),e.p(L*.27,2.65,.05),e.p(L*.27,3.5,.05),e.p(L*.07,3.5,.05)],e.normal,col.trim);face(out,'metal',[e.p(L*.01,1.55,.055),e.p(L*.10,1.55,.055),e.p(L*.10,2.45,.055),e.p(L*.01,2.45,.055)],e.normal,rgb('333d36'));}
 }
 cap(out,'masonry',vestibule,-1.2,col.mortar);
 // The short northern vestibule has the higher two-storey street front.
 const vx0=vestibule[0][0]-.24,vx1=vestibule[1][0]+.24,nz=Math.min(...vestibule.map(p=>p[1]))-.24,sz=Math.max(...vestibule.map(p=>p[1]))+.1,peak=[(vx0+vx1)/2,11.05,sz-1.1];
 const vr=[[vx0,wh,nz],[vx1,wh,nz],[eastSplit[0]+.24,wh,sz],[westSplit[0]-.24,wh,sz]];
 for(let i=0;i<4;i++){face(out,'roof',[vr[i],vr[(i+1)%4],peak],[0,1,0],col.roof);beam(out,'trim',vr[i],vr[(i+1)%4],.21,.18,col.trim);if(detail>=1)beam(out,'metal',vr[i].map((v,k)=>k===1?v+.08:v),vr[(i+1)%4].map((v,k)=>k===1?v+.08:v),.09,.09,col.metal);}
 if(detail>=1)dormer(out,2.15,-24.15,wh+.75,Math.PI,detail);
 for(let i=1;i<4;i++){const a=women[i],b=women[(i+1)%4],e=edge(a,b),L=e.length;let oo=[];
  if(i===3){oo=[... [.17,.5,.83].map(t=>opening(L*t,2.8,1.0,1.65,t===.83?'round':'point')),... [.17,.5,.83].map(t=>opening(L*t,.02,3.05,1.82,'round','niche'))];}
  else if(i===1)oo=[... [.20,.55,.83].map(t=>opening(L*t,1.4,.95,2.2,'point'))];
  wall(out,a,b,4.95,detail===0?oo.filter(o=>o.role!=='niche'):oo,detail,45+i);
 }
 cap(out,'masonry',women,-1.2,col.mortar);
 const ridgeNorth=[(westSplit[0]+eastSplit[0])/2,8.55,(westSplit[1]+eastSplit[1])/2],ridgeSouth=[(wing[0][0]+wing[3][0])/2,8.55,(wing[0][1]+wing[3][1])/2];
 face(out,'masonry',[p3(women[0],4.95),p3(women[1],4.95),ridgeNorth],[0,0,-1],col.mortar);
 face(out,'roof',[p3(women[0],5.03),p3(women[3],5.03),ridgeSouth,ridgeNorth],[-1,1,0],col.roof);face(out,'roof',[p3(women[1],5.03),ridgeNorth,ridgeSouth,p3(women[2],5.03)],[1,1,0],col.roof);
 for(const[a,b]of[[women[0],women[3]],[women[1],women[2]]])beam(out,'metal',p3(a,5.03),p3(b,5.03),.10,.11,col.metal);
 for(let i=0;i<apse.length-1;i++){const a=apse[i],b=apse[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);wall(out,a,b,3.0,i===0?[opening(L*.55,.65,.82,1.6,'round')]:i===7?[.20,.50,.80].map(t=>opening(L*t,.65,.72,1.75,'round')):[],detail,60+i);}
 const roofCenter=[-11.7,.55],top=[roofCenter[0],4.6,roofCenter[1]];for(let i=0;i<apse.length-1;i++){face(out,'roof',[p3(apse[i],3.08),p3(apse[i+1],3.08),top],[0,1,0],col.roof);beam(out,'trim',p3(apse[i],3.0),p3(apse[i+1],3.0),.15,.15,col.trim);}cap(out,'masonry',apse,-1.2,col.mortar);
}
export const buildSkyline=outward(out=>build(out,0), { maxTriangles: 1000 });
export const buildDistrict=outward(out=>build(out,1));
export const buildStreet=outward(out=>build(out,2));
export const buildCloseup=outward(out=>build(out,3));
export const buildMaster=buildCloseup;

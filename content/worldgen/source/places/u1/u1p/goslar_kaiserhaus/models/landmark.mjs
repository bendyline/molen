import {box,quad} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import {beam,normalFor} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {rgb} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// Metres. +X follows the mapped hall toward NNW, +Z faces its ENE forecourt.
// Datum is the low north-east foundation. Upper floors/ridges remain level;
// the lower masonry follows the documented native slope, without changing terrain.
export const surfaces={stone:{slot:'wall',graph:'stone_sandstone',roughness:.95},trim:{slot:'trim',graph:'stone_sandstone_raw',roughness:.94},roof:{slot:'roof',graph:'slate',roughness:.9},glass:{slot:'window',localRef:'palette:#ffffff',roughness:.35,metallic:.06},door:{slot:'door',graph:'wood_plain',roughness:.9},metal:{slot:'trim',graph:'metal_painted',roughness:.78}};
const C={stone:rgb('f4f1e9'),trim:rgb('d9d0bb'),roof:rgb('50555d'),glass:rgb('69747a'),door:rgb('423c33'),metal:rgb('606a64')};
function face(o,k,p,color=C[k],n){if(n&&normalFor(...p.slice(0,3)).reduce((v,a,i)=>v+a*n[i],0)<0)p.reverse();quad(o,k,p,normalFor(...p.slice(0,3)),color);}
function tri(o,k,p,color=C[k],n){if(n&&normalFor(...p).reduce((v,a,i)=>v+a*n[i],0)<0)p.reverse();o.addTriangle(k,'palette:#ffffff',p,normalFor(...p),[[0,0],[1,0],[1,1]],color);}
const ground=(x,z)=>Math.max(0,4.15-.073*x-.065*z);
function archPoints(cx,sill,spring,r,n){return [[cx-r,sill],[cx+r,sill],...Array.from({length:n+1},(_,i)=>{const t=i*Math.PI/n;return[cx+r*Math.cos(t),spring+r*Math.sin(t)]})];}
function archRing(o,P,cx,spring,r,width,n){for(let i=0;i<n;i++){const a=i*Math.PI/n,b=(i+1)*Math.PI/n;face(o,'trim',[P(cx+r*Math.cos(a),spring+r*Math.sin(a),.035),P(cx+(r+width)*Math.cos(a),spring+(r+width)*Math.sin(a),.035),P(cx+(r+width)*Math.cos(b),spring+(r+width)*Math.sin(b),.035),P(cx+r*Math.cos(b),spring+r*Math.sin(b),.035)]);}}
function window(o,P,h,n,tier,normal){const ring=archPoints(h.x,h.y,h.spring,h.r,n),d=-.24;
 for(let i=1;i<ring.length-1;i++)tri(o,h.door?'door':'glass',[P(...ring[0],d),P(...ring[i],d),P(...ring[i+1],d)],h.door?C.door:C.glass,normal);
 for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length];if(Math.hypot(a[0]-b[0],a[1]-b[1])<1e-7)continue;face(o,'trim',[P(...a,0),P(...b,0),P(...b,d),P(...a,d)]);}
 if(tier>0){archRing(o,P,h.x,h.spring,h.r,.14,n);for(const x of[h.x-h.r-.07,h.x+h.r+.07])beam(o,'trim',P(x,h.y,.03),P(x,h.spring,.03),.13,.12,C.trim);if(!h.door&&tier>1){beam(o,'metal',P(h.x,h.y,d+.02),P(h.x,h.spring+h.r-.05,d+.02),.045,.045,C.metal);for(const y of[h.y+(h.spring-h.y)*.5,h.spring])beam(o,'metal',P(h.x-h.r+.05,y,d+.025),P(h.x+h.r-.05,y,d+.025),.035,.035,C.metal);}}
}
function wall(o,{x0,x1,z,y0=0,top,holes=[],sign=1},tier){const n=[4,6,10,14,18][tier],P=(x,y,d=0)=>[x,y,z+sign*d],normal=[0,0,sign],rings=holes.sort((a,b)=>a.x-b.x);
 const slab=(a,b,y0,y1)=>{if(b-a<1e-6||y1-y0<1e-6)return;face(o,'stone',[P(a,y0),P(b,y0),P(b,y1),P(a,y1)],C.stone,normal);};
 let edge=x0;for(const h of rings){slab(edge,h.x-h.r,y0,top);slab(h.x-h.r,h.x+h.r,y0,h.y);const curve=Array.from({length:n+1},(_,i)=>{const a=i*Math.PI/n;return[h.x+h.r*Math.cos(a),h.spring+h.r*Math.sin(a)]});for(let i=1;i<curve.length;i++){const a=curve[i-1],b=curve[i];face(o,'stone',[P(...a),P(...b),P(b[0],top),P(a[0],top)],C.stone,normal);}window(o,P,h,n,tier,normal);edge=h.x+h.r;}slab(edge,x1,y0,top);
 if(tier>0){beam(o,'trim',P(x0,top-.12,.09),P(x1,top-.12,.09),.22,.25,C.trim);}
}
function gableRoof(o,x0,x1,z0,z1,eave,ridge,tier){const zm=(z0+z1)/2,over=.24;for(const z of[z0,z1])box(o,'roof',[x0-over,eave-.10,z-.26],[x1+over,eave+.015,z+.26],C.roof);face(o,'roof',[[x0-over,eave,z1+over],[x1+over,eave,z1+over],[x1+over,ridge,zm],[x0-over,ridge,zm]],C.roof,[0,1,1]);face(o,'roof',[[x0-over,ridge,zm],[x1+over,ridge,zm],[x1+over,eave,z0-over],[x0-over,eave,z0-over]],C.roof,[0,1,-1]);for(const[x,sgn]of[[x0,-1],[x1,1]])tri(o,'stone',[[x,eave,z0],[x,eave,z1],[x,ridge,zm]],C.stone,[sgn,0,0]);if(tier>0){beam(o,'roof',[x0-.2,ridge+.05,zm],[x1+.2,ridge+.05,zm],.18,.20,C.roof);for(const x of[x0,x1])for(const z of[z0,z1])beam(o,'trim',[x,eave,z],[x,ridge+.16,zm],.20,.20,C.trim);}}
function hip(o,x0,x1,z0,z1,y,peak){const m=[(x0+x1)/2,peak,(z0+z1)/2],r=[[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]];for(let i=0;i<4;i++)tri(o,'roof',[r[i],r[(i+1)%4],m],C.roof,[0,1,0]);}
function turret(o,x,z,r,y0,y1,peak,tier){const n=tier===0?6:8;for(let i=0;i<n;i++){const a=2*Math.PI*i/n,b=2*Math.PI*(i+1)/n;face(o,'stone',[[x+r*Math.cos(a),y0,z+r*Math.sin(a)],[x+r*Math.cos(b),y0,z+r*Math.sin(b)],[x+r*Math.cos(b),y1,z+r*Math.sin(b)],[x+r*Math.cos(a),y1,z+r*Math.sin(a)]],C.stone,[Math.cos((a+b)/2),0,Math.sin((a+b)/2)]);tri(o,'roof',[[x+(r+.18)*Math.cos(a),y1,z+(r+.18)*Math.sin(a)],[x+(r+.18)*Math.cos(b),y1,z+(r+.18)*Math.sin(b)],[x,peak,z]],C.roof,[0,1,0]);}if(tier>0)beam(o,'metal',[x,peak,z],[x,peak+.65,z],.06,.06,C.metal);}
function dormer(o,x,z,eave,peak,tier,sgn=1){box(o,'trim',[x-.48,eave,z-.36],[x+.48,eave+1.25,z+.36],C.trim);face(o,'glass',[[x-.31,eave+.10,z+sgn*.37],[x+.31,eave+.10,z+sgn*.37],[x+.31,eave+1.06,z+sgn*.37],[x-.31,eave+1.06,z+sgn*.37]],C.glass,[0,0,sgn]);hip(o,x-.77,x+.77,z-.70,z+.70,eave+1.3,peak);if(tier>1)beam(o,'metal',[x,peak,z],[x,peak+.65,z],.045,.045,C.metal);}
function buttress(o,x,z,top,tier,sgn=1){const w=.72,d=3.8;face(o,'stone',[[x-w,ground(x,z),z],[x+w,ground(x,z),z],[x+w,ground(x,z+sgn*d),z+sgn*d],[x-w,ground(x,z+sgn*d),z+sgn*d]],C.trim,[0,-1,0]);for(const xx of[x-w,x+w])face(o,'stone',[[xx,ground(x,z+sgn*d),z+sgn*d],[xx,ground(x,z),z],[xx,top,z],[xx,ground(x,z+sgn*d)+1,z+sgn*d]],C.stone,[xx>x?1:-1,0,0]);face(o,'roof',[[x-w,ground(x,z+sgn*d)+1,z+sgn*d],[x+w,ground(x,z+sgn*d)+1,z+sgn*d],[x+w,top,z],[x-w,top,z]],C.roof,[0,1,sgn]);face(o,'stone',[[x-w,ground(x,z+sgn*d),z+sgn*d],[x+w,ground(x,z+sgn*d),z+sgn*d],[x+w,ground(x,z+sgn*d)+1,z+sgn*d],[x-w,ground(x,z+sgn*d)+1,z+sgn*d]],C.stone,[0,0,sgn]);}
// Close the transverse gable sides to the actual two roof triangles. The upper
// profile follows their diagonal crease; each strip is planar and outward wound.
function risalitCheeks(o,center=3.2){
 const side=3.55,edge=3.7,crease=9.95*side/edge;
 const roofY=z=>z>=crease?24-4.4*side/edge:24+((20.9-24+1.3*3/6.95)/edge)*side-1.3*z/6.95;
 const zs=[3,crease,9.7];
 for(const sign of[-1,1]){const x=center+sign*side;
  for(let i=1;i<zs.length;i++){const a=zs[i-1],b=zs[i];face(o,'stone',[[x,15.3,a],[x,15.3,b],[x,roofY(b),b],[x,roofY(a),a]],C.stone,[sign,0,0]);}
  face(o,'stone',[[x,0,9.2],[x,0,9.7],[x,15.4,9.7],[x,15.4,9.2]],C.stone,[sign,0,0]);
 }
}
export function build(o,tier=4){const detail=tier>1,n=[4,6,10,14,18][tier];
 // The north annex shares the mapped roof line, but has its own three-storey openings.
 const front=[];for(const x of[-18.8,-11.2,-3.6,10,17.6,25.2])for(const dx of[-1.78,0,1.78])front.push({x:x+dx,y:8.9,spring:12.7,r:.71});
 // Main facade has genuine recessed round-headed windows; large blind arches remain masonry.
 wall(o,{x0:-24,x1:31,z:9.2,y0:8.85,top:15.4,holes:front},tier);wall(o,{x0:-24,x1:31,z:9.2,y0:0,top:8.85,holes:[-20,-9,16,27].map(x=>({x,y:ground(x,9)+.65,spring:ground(x,9)+2.1,r:.55}))},tier);
 for(const x of[-18.8,-11.2,-3.6,10,17.6,25.2]){archRing(o,(u,y,d)=>[u,y,9.23+d],x,11.4,3.13,.16,n);if(detail){box(o,'trim',[x-3.30,8.8,9.21],[x-3.08,11.4,9.35],C.trim);box(o,'trim',[x+3.08,8.8,9.21],[x+3.30,11.4,9.35],C.trim);}}
 // Front central risalit: two triple arcades and a smaller triple gable light.
 const center=3.2;wall(o,{x0:center-3.55,x1:center+3.55,z:9.66,top:8.85,holes:[{x:center,y:ground(center,9)+.15,spring:ground(center,9)+2.1,r:.85,door:true}]},tier);
 wall(o,{x0:center-3.55,x1:center+3.55,z:9.66,y0:8.85,top:14.0,holes:[-1.95,0,1.95].map(dx=>({x:center+dx,y:9,spring:12.8,r:.76}))},tier);
 // Upper arcade overlays a recessed masonry band, with its own deep dark openings.
 wall(o,{x0:center-3.55,x1:center+3.55,z:9.70,y0:14,top:19.6,holes:[-1.6,0,1.6].map(dx=>({x:center+dx,y:14.9,spring:16.8,r:.62}))},tier);
 tri(o,'stone',[[center-3.55,19.6,9.7],[center+3.55,19.6,9.7],[center,24,9.7]],C.stone,[0,0,1]);
 if(tier>0)for(const dx of[-1.15,0,1.15]){const h={x:center+dx,y:19.65,spring:21.15-Math.abs(dx)*.5,r:.40};window(o,(u,y,d)=>[u,y,9.95+d],h,n,tier,[0,0,1]);}
 for(const x of[center-3.55,center+3.55])beam(o,'trim',[x,19.6,9.75],[center,24.12,9.75],.22,.24,C.trim);
 // Risalit transverse roof closes against the hall roof; its ridge is lower than the main ridge.
 for(const s of[-1,1])face(o,'roof',[[center+s*3.7,19.6,9.95],[center+s*3.7,20.9,3],[center,24,0],[center,24,9.95]],C.roof,[s,1,0]);
 risalitCheeks(o,center);
 gableRoof(o,-24,31,-9.2,9.2,15.4,25.1,tier);gableRoof(o,31,48.5,-9.2,9.2,15.4,25.1,tier);
 const north=[];for(const y of[2.1,6.5,11.1])for(const x of[34.4,40,45.4])for(const dx of[-.55,.55])north.push({x:x+dx,y,spring:y+1.35,r:.42});
 // Several vertical rows require separate storey bands, avoiding overlapping whole-wall panels.
 for(const[y0,top,y]of[[0,5.8,2.1],[5.8,10.3,6.5],[10.3,15.4,11.1]])wall(o,{x0:31,x1:48.5,z:9.2,y0,top,holes:north.filter(h=>h.y===y)},tier);
 // Rear has a quieter mixture of blind masonry panels and a few retained Romanesque apertures.
 const rear=[];for(const x of[-18,-4,16,39])for(const dx of[-.85,.85])rear.push({x:x+dx,y:8.8,spring:11.7,r:.65});wall(o,{x0:-24,x1:48.5,z:-9.2,sign:-1,top:15.4,holes:rear},tier);
 if(detail)for(const x of[2.5,9,25])for(const y of[7,10.4]){box(o,'trim',[x-.5,y,-9.29],[x+.5,y+2.3,-9.22],rgb('cec8b5'));}
 for(const[x,sgn]of[[-24,-1],[48.5,1]]){const out={...o,addQuad(k,r,p,n,uv,c){o.addQuad(k,r,p.map(([u,y,z])=>[x+sgn*z,y,u]),[sgn*n[2],n[1],n[0]],uv,c)},addTriangle(k,r,p,n,uv,c){o.addTriangle(k,r,p.map(([u,y,z])=>[x+sgn*z,y,u]),[sgn*n[2],n[1],n[0]],uv,c)}};
 // Directly wound gable-end masonry and dark paired windows, without duplicating attached roofs.
 face(o,'stone',[[x,0,-9.2],[x,0,9.2],[x,15.4,9.2],[x,15.4,-9.2]],C.stone,[sgn,0,0]);if(tier>0)for(const z of[-3,3])for(const y of[7,11.8]){const P=(u,v,d)=>[x+sgn*(.26+d),v,u];window(o,P,{x:z,y,spring:y+1.6,r:.55},n,tier,[sgn,0,0]);}}
 for(const x of[.2,10.9,30.9])for(const s of[-1,1])buttress(o,x,s*9.22,s===1?ground(x,9.2)+9:14.8,tier,s);
 if(tier>0)for(const x of[-18.5,-11,-3.5,10.7,18.3,25.8,36.8,44])for(const sign of[-1,1])dormer(o,x,sign*7.0,17.5,20.3,tier,sign);
 for(const x of[-15,31.5,47]){box(o,'stone',[x-.40,24,-.45],[x+.4,26.1,.45],C.trim);box(o,'trim',[x-.52,25.95,-.58],[x+.52,26.15,.58],C.trim);}
 turret(o,-25.6,-5.8,1.75,5.3,21.4,26,tier);
 // Gallery attached to the chapel, with a real row of small arched glazed apertures.
 wall(o,{x0:-45,x1:-24,z:9.1,y0:4.3,top:11.15,holes:Array.from({length:12},(_,i)=>({x:-44+i*1.66,y:8.1,spring:9.6,r:.48}))},tier);wall(o,{x0:-45,x1:-26.4,z:5.2,sign:-1,y0:4.3,top:11.15},tier);gableRoof(o,-45,-24,5.1,9.2,11.15,13.0,tier);
 // Porch at the head of two photographed stone stair flights. The two foot levels follow slope.
 wall(o,{x0:-24,x1:-18.2,z:14.15,y0:3.8,top:9,holes:[{x:-21.1,y:4.15,spring:6.7,r:1.4,door:true}]},tier);
 wall(o,{x0:-24,x1:-18.2,z:14.16,y0:9,top:12.25,holes:[-1.65,0,1.65].map(dx=>({x:-21.1+dx,y:9.5,spring:11.1,r:.52}))},tier);
 for(const x of[-24,-18.2])face(o,'stone',[[x,4,9.2],[x,4,14.15],[x,12.25,14.15],[x,12.25,9.2]],C.stone,[x===-24?-1:1,0,0]);hip(o,-24.3,-17.9,8.95,14.45,12.25,15.4);
 for(const[a,b,highAtEnd]of[[-32.6,-24,true],[-18.2,-9.7,false]]){const low=highAtEnd?4.6:3.55,high=9.0,N=tier===0?4:tier===1?10:Math.ceil((high-low)/.18);for(let i=0;i<N;i++){const u=a+(b-a)*i/N,v=a+(b-a)*(i+1)/N,y=low+(high-low)*(highAtEnd?(i+1)/N:1-i/N);box(o,'trim',[u,Math.min(low,y)-.18,9.25],[v,y,13.55],C.trim);}face(o,'stone',[[a,0,13.565],[b,0,13.565],[b,(highAtEnd?high:low)-.17,13.565],[a,(highAtEnd?low:high)-.17,13.565]],C.stone,[0,0,1]);for(const z of[9.35,13.45]){beam(o,'trim',[a,(highAtEnd?low:high)+.7,z],[b,(highAtEnd?high:low)+.7,z],.34,.43,C.trim);if(tier>0)for(let i=0;i<=N;i++){const u=a+(b-a)*i/N,y=low+(high-low)*(highAtEnd?i/N:1-i/N);box(o,'stone',[u-.17,y,z-.18],[u+.17,y+.6,z+.18],C.stone);}}}
 // St Ulrich: the same mapped connected building, an octagonal upper volume above a cross-like base.
 const cx=-49.2,cz=10.55,r=6.2,base=5.0;const ring=Array.from({length:8},(_,i)=>{const a=Math.PI/8+2*Math.PI*i/8;return[cx+r*Math.cos(a),cz+r*Math.sin(a)]});
 for(let i=0;i<8;i++){const a=ring[i],b=ring[(i+1)%8],mid=[(a[0]+b[0])/2,(a[1]+b[1])/2],norm=[mid[0]-cx,0,mid[1]-cz];face(o,'stone',[[a[0],base,a[1]],[b[0],base,b[1]],[b[0],15.7,b[1]],[a[0],15.7,a[1]]],C.stone,norm);if(tier>0){const ux=(b[0]-a[0])/Math.hypot(b[0]-a[0],b[1]-a[1]),uz=(b[1]-a[1])/Math.hypot(b[0]-a[0],b[1]-a[1]),nn=Math.hypot(norm[0],norm[2]),nx=norm[0]/nn,nz=norm[2]/nn,P=(u,y,d=0)=>[mid[0]+ux*u+nx*(.27+d),y,mid[1]+uz*u+nz*(.27+d)];window(o,P,{x:0,y:11.5,spring:13.3,r:.43},n,tier,[nx,0,nz]);beam(o,'trim',[a[0],10.5,a[1]],[b[0],10.5,b[1]],.17,.24,C.trim);}}
 for(let i=0;i<8;i++){const a=ring[i],b=ring[(i+1)%8];tri(o,'roof',[[a[0],15.7,a[1]],[b[0],15.7,b[1]],[cx,20.7,cz]],C.roof,[0,1,0]);}
 // Lower front apse is expressed as a shallow stone projection rather than a wholly round tower.
 if(tier>0){const n2=10;for(let i=0;i<n2;i++){const a=Math.PI*i/n2,b=Math.PI*(i+1)/n2;face(o,'stone',[[cx+2.4*Math.cos(a),base,cz+5+2.4*Math.sin(a)],[cx+2.4*Math.cos(b),base,cz+5+2.4*Math.sin(b)],[cx+2.4*Math.cos(b),10.2,cz+5+2.4*Math.sin(b)],[cx+2.4*Math.cos(a),10.2,cz+5+2.4*Math.sin(a)]],C.stone,[Math.cos((a+b)/2),0,Math.sin((a+b)/2)]);tri(o,'roof',[[cx+2.55*Math.cos(a),10.3,cz+5+2.55*Math.sin(a)],[cx+2.55*Math.cos(b),10.3,cz+5+2.55*Math.sin(b)],[cx,11.2,cz+5]],C.roof,[0,1,0]);}}
}
// Dedicated distant tier: connected massing and principal dark arch silhouettes.
// Fine reveals, mullions, tiny roof furniture and individual stair risers belong to nearer tiers.
export function buildSkyline(o){
 box(o,'stone',[-24,0,-9.2],[48.5,15.4,9.2],C.stone);gableRoof(o,-24,48.5,-9.2,9.2,15.4,25.1,0);
 const mark=(P,x,y,spring,r)=>{const ring=archPoints(x,y,spring,r,3);for(let i=1;i<ring.length-1;i++)tri(o,'glass',[P(...ring[0]),P(...ring[i]),P(...ring[i+1])],C.glass);};
 for(const x of[-18.8,-11.2,-3.6,10,17.6,25.2])for(const dx of[-1.78,0,1.78])mark((u,y)=>[u,y,9.235],x+dx,8.9,12.7,.71);
 for(const y of[2.1,6.5,11.1])for(const x of[34.4,40,45.4])for(const dx of[-.55,.55])mark((u,y)=>[u,y,9.235],x+dx,y,y+1.35,.42);
 box(o,'stone',[-.35,0,9.22],[6.75,19.6,9.70],C.stone);tri(o,'stone',[[-.35,19.6,9.70],[6.75,19.6,9.70],[3.2,24,9.70]],C.stone,[0,0,1]);
 for(const[y,spring,r,spacing]of[[9,12.8,.76,1.95],[14.9,16.8,.62,1.6],[19.7,21,.40,1.15]])for(const dx of[-spacing,0,spacing])mark((u,v)=>[u,v,9.74],3.2+dx,y,spring-Math.max(0,y-19)*Math.abs(dx)*.5,r);
 for(const s of[-1,1])face(o,'roof',[[3.2+s*3.7,19.6,9.95],[3.2+s*3.7,20.9,3],[3.2,24,0],[3.2,24,9.95]],C.roof,[s,1,0]);
 risalitCheeks(o);
 for(const x of[.2,10.9,30.9])for(const s of[-1,1])buttress(o,x,s*9.22,s===1?ground(x,9.2)+9:14.8,0,s);
 turret(o,-25.6,-5.8,1.75,5.3,21.4,26,0);
 box(o,'stone',[-45,4.3,5.2],[-24,11.15,9.1],C.stone);gableRoof(o,-45,-24,5.1,9.2,11.15,13,0);
 for(let i=0;i<12;i++)mark((x,y)=>[x,y,9.135],-44+i*1.66,8.1,9.6,.48);
 box(o,'stone',[-24,3.8,9.2],[-18.2,12.25,14.15],C.stone);hip(o,-24.3,-17.9,8.95,14.45,12.25,15.4);mark((x,y)=>[x,y,14.19],-21.1,4.15,6.7,1.4);
 for(const[a,b,atEnd,low]of[[-32.6,-24,true,4.6],[-18.2,-9.7,false,3.55]]){const ya=atEnd?low:9,yb=atEnd?9:low;face(o,'trim',[[a,ya,9.25],[b,yb,9.25],[b,yb,13.55],[a,ya,13.55]],C.trim,[0,1,0]);for(const[z,s]of[[9.25,-1],[13.55,1]])face(o,'stone',[[a,0,z],[b,0,z],[b,yb,z],[a,ya,z]],C.stone,[0,0,s]);}
 const cx=-49.2,cz=10.55,r=6.2,ring=Array.from({length:8},(_,i)=>{const a=Math.PI/8+2*Math.PI*i/8;return[cx+r*Math.cos(a),cz+r*Math.sin(a)]});for(let i=0;i<8;i++){const a=ring[i],b=ring[(i+1)%8],n=[(a[0]+b[0])/2-cx,0,(a[1]+b[1])/2-cz];face(o,'stone',[[a[0],5,a[1]],[b[0],5,b[1]],[b[0],15.7,b[1]],[a[0],15.7,a[1]]],C.stone,n);tri(o,'roof',[[a[0],15.7,a[1]],[b[0],15.7,b[1]],[cx,20.7,cz]],C.roof,[0,1,0]);}
 // Small shallow front apse retains the asymmetry of the mapped chapel envelope.
 for(let i=0;i<4;i++){const a=Math.PI*i/4,b=Math.PI*(i+1)/4;face(o,'stone',[[cx+2.4*Math.cos(a),5,cz+5+2.4*Math.sin(a)],[cx+2.4*Math.cos(b),5,cz+5+2.4*Math.sin(b)],[cx+2.4*Math.cos(b),10.2,cz+5+2.4*Math.sin(b)],[cx+2.4*Math.cos(a),10.2,cz+5+2.4*Math.sin(a)]],C.stone,[Math.cos((a+b)/2),0,Math.sin((a+b)/2)]);tri(o,'roof',[[cx+2.55*Math.cos(a),10.3,cz+5+2.55*Math.sin(a)],[cx+2.55*Math.cos(b),10.3,cz+5+2.55*Math.sin(b)],[cx,11.2,cz+5]],C.roof,[0,1,0]);}
}
export function buildDistrict(o){build(o,0);for(const x of[-18.5,-11,-3.5,10.7,18.3,25.8,36.8,44])for(const sign of[-1,1])dormer(o,x,sign*7.0,17.5,20.3,1,sign);}
export const buildStreet=o=>build(o,2),buildCloseup=o=>build(o,3),buildMaster=o=>build(o,4);

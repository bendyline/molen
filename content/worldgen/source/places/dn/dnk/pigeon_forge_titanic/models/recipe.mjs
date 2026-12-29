export const site={"id":"pigeon_forge_titanic","title":"The Titanic Museum","anchor":[-83.57888,35.82056],"heading":-8.64,"description":"Pigeon Forge replica with a pointed east bow, a low south wing and a brick entrance pavilion beneath the funnels.","estimates":["Local outline traced in metres relative to the original anchor from the cited OSM snapshot. The eastern point is near (34,-1), the covered frontage follows the north edge and the broad annexe runs south to z=19. Heights, opening sizes, ice, deck hardware and remaining elevations are estimates."],"sources":[{"url":"https://commons.wikimedia.org/wiki/File:Titanic_Pigeon_Forge_museum.JPG","license":"CC BY-SA 3.0","creator":"Doug Coldwell","facts":"Pigeon Forge entrance, Doug Coldwell. Red brick gabled hall with projecting pilasters, three gridded arch lights, blue signboard, green canopy, round portholes and buff funnels above white deck bands."}],"footprint":[64,42],"camera":[0.8,0.32],"distance":1.19};
export const surfaces={"stone":{"slot":"wall","graph":"stone_ashlar","roughness":0.88,"metallic":0},"roof":{"slot":"roof","graph":"metal_painted","roughness":0.8,"metallic":0.1},"trim":{"slot":"trim","graph":"concrete_plain","roughness":0.83,"metallic":0}};
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// Local metres. Profiles run from the bottom up with two horizontal radii.
export function build(out, level) {
 const L=level,S=(a,b,c,d)=>[a,b,c,d][L],tau=2*Math.PI,cos=Math.cos,sin=Math.sin;
 const shade=(color,f=1)=>rgb(color).map(v=>Math.min(1,v*f))
 function box(x,y,z,w,h,d,c,slot='stone'){
   abox(out,slot,[x-w/2,y,z-d/2],[x+w/2,y+h,z+d/2],shade(c))
 }
 function profile(x,z,bands,c,n=8,jitter=0,slot='stone',phase=0){
   const rings=bands.map(([y,a,b=a,u=0,v=0],j)=>Array.from({length:n},(_,i)=>{
     const t=phase+tau*i/n,k=1+jitter*(.6*sin(3*t+x)+.3*cos(5*t-z)+.1*cos(j+t*2))
     return [x+u+a*k*cos(t),y,z+v+b*k*sin(t)]
   }))
   for(let i=0;i<n;i++){
     const k=(i+1)%n
     for(let j=1;j<rings.length;j++){
       const a=rings[j-1],b=rings[j],v=shade(Array.isArray(c)?c[(j-1)%c.length]:c,1+jitter*cos(3*i))
       tri(out,slot,a[i],b[i],b[k],v);tri(out,slot,a[i],b[k],a[k],v)
     }
     if(i>0&&i<n-1){
       const a=rings[0],b=rings.at(-1)
       tri(out,slot,a[0],a[i],a[k],shade(Array.isArray(c)?c[0]:c))
       tri(out,slot,b[0],b[k],b[i],shade(Array.isArray(c)?c[(rings.length-2)%c.length]:c))
     }
   }
 }
 function rock(x,y,z,a,h,b,c,n=S(5,8,11,16),j=.14){
   profile(x,z,[[y,a*.92,b*.87],[y+.52*h,a,b],[y+.86*h,a*.79,b*.8,a*.07],[y+h,a*.42,b*.36]],c,n,j)
 }
 function beam(p,q,r,c,slot='stone'){
   const [dx,dy,dz]=q.map((v,i)=>v-p[i]),d=Math.hypot(dx,dy,dz)
   if(d<.00001)return
   const a=Math.atan2(dz,dx),u=[-sin(a),0,cos(a)],v=[dy*cos(a)/d,-Math.hypot(dx,dz)/d,dy*sin(a)/d]
   const ring=b=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([s,t])=>b.map((a,i)=>a+r*(s*u[i]+t*v[i])))
   const A=ring(p),B=ring(q)
   for(let i=0;i<4;i++){let k=(i+1)%4;quad4(out,slot,A[i],A[k],B[k],B[i],rgb(c))}
   quad4(out,slot,...A.reverse(),rgb(c));quad4(out,slot,...B,rgb(c))
 }
 function hip(x,y,z,w,h,d,c,top=.54,over=.1){
   const ring=(u,v,t)=>[[-u,-v],[-u,v],[u,v],[u,-v]].map(([a,b])=>[a+x,t+y,b+z])
   const A=ring(w/2,d/2,0),B=ring(w/2,d/2,over),C=ring(w*top/2,d*.09,h)
   for(let i=0;i<4;i++){let j=(i+1)%4
     quad4(out,'roof',A[i],A[j],B[j],B[i],shade(c,.79))
     quad4(out,'roof',B[i],B[j],C[j],C[i],rgb(c))
   }
   quad4(out,'roof',...A.reverse(),rgb(c));quad4(out,'roof',...C,rgb(c))
 }


// Count emitted triangles while adding complete repeated elements in distance order.
const cap=[1000,4000,16000,64000][L]
let used=0
const sink=out
out={addQuad(...a){used+=2;sink.addQuad(...a)},addTriangle(...a){used++;sink.addTriangle(...a)}}
function room(n=12){return used+n<=cap}


// Forward half of the liner. A squared museum hall sits behind the port side.
// Local X runs to the bow. Reflect the hull so the annex meets the south return.
// Reverse face winding and transform normals by the inverse transpose.
const base=out;
function mapped(method){
 return (slot,key,points,[a,b,c],uv,...rest)=>{
   const d=Math.hypot(a/1.03,b,c/1.45);
   const pts=points.map(([x,y,z])=>[x*1.03+1.9,y,-(z+5)*1.45-1.45]);
   base[method](slot,key,pts.reverse(),[a/1.03/d,b/d,-c/1.45/d],uv.slice().reverse(),...rest);
 };
}
out={addQuad:mapped('addQuad'),addTriangle:mapped('addTriangle')};

const hull='252936',gold='e5ad42',white='f3f0e7',ivory='fff9eb',rail='deded4',glaze='253849',rust='a5372e',deck='bc9469'
const n=S(7,8,14,26)
function rim(t){return 6.3*(1-Math.pow(Math.max(0,(t-10)/21),2.2))+.045}
function skin(x,s,y){return [x,y,-5+s*rim(x)]}
const bands=[[-.7,rust],[2.3,hull],[11.3,gold],[11.58,white],[12.97,deck]]
for(let i=0;i<n;i++){
 const x=i?10+21*(i-1)/(n-1):-30,X=10+21*i/(n-1)
 for(let j=0;j<bands.length-1;j++){
  const [a,c]=bands[j],b=bands[j+1][0]
  for(let s of [-1,1]){
   let q=[skin(x,s,a),skin(X,s,a),skin(X,s,b),skin(x,s,b)]
   if(s<0)q.reverse()
   quad4(out,'stone',...q,rgb(c))
  }
  if(!i||i===n-1){
   if(!i)quad4(out,'stone',skin(x,-1,a),skin(x,1,a),skin(x,1,b),skin(x,-1,b),rgb(c))
   if(i===n-1)quad4(out,'stone',skin(X,1,a),skin(X,-1,a),skin(X,-1,b),skin(X,1,b),rgb(c))
  }
 }
 for(let y of [-.7,12.97]){
 let q=[skin(x,1,y),skin(X,1,y),skin(X,-1,y),skin(x,-1,y)]
 if(y<0)q.reverse();quad4(out,'roof',...q,rgb(y<0?rust:deck))
 }
}
box(-9,-.56,-13.05,41,12.6,12.4,'65636a')
box(-9,11.96,-13.05,41.2,.38,12.53,'797e83','roof')
for(let k=0;k<3;k++){
 box(-11-k,12.93+k*1.96,-5,37-2*k,1.96,12.2-k*.35,white)
 box(-11-k,14.66+k*1.96,-5,37.34-2*k,.25,12.48-k*.35,rail)
}
box(3.1,16.98,-5,3.1,1.71,14.1,ivory)
box(3.1,18.64,-5,3.46,.25,14.42,rail)
for(let x of [-21,-8]){
 profile(x,-5,[[18.8,1.83],[23.28,1.86,1.86,-.48],[25.14,1.9,1.9,-.68]],['e7a24c','2a2d36'],S(6,13,28,48))
}
beam([15,12.72,-5],[13.35,31.2,-5],.15,'b7814a')
beam([13,24.7,-8.4],[13,24.7,-1.6],.084,deck)
beam([13.35,31,-5],[30,13,-5],.036,'575653')
beam([13.35,31,-5],[-6,19,-5],.034,'575653')
const ice=['e7f5fa','c5dbe9','f9f9fb','e0ecf8']
for(let j=0;j<4;j++)rock(3+j*3.42,-.47,1.78,4.1,[7.9,10.5,6.9,5.2][j],3.2,ice[j],S(5,8,12,22),.24)
// Three arched windows rise over the doors of the brick admission hall.
const brick='975c48', lintel='d3b399', green='304d48', cx=-7.5
box(-4,-.19,3.26,35,5.33,4.4,brick)
box(-4,5.11,3.26,35.3,.22,4.57,green,'roof')
box(cx,0,4.3,12,9,3.6,brick)
for (let s of [-1,1]) {
 beam([cx,10.77,4.34],[cx+6.22*s,8.93,4.34],.15,green)
 if(L)box(cx+5.71*s,0,6.12,.72,9.38,.35,brick)
}
for(const z of [2.5,6.1]){
 let q=[[cx-6,9,z],[cx+6,9,z],[cx,10.77,z]]
 if(z<4)q.reverse()
 tri(out,'stone',...q,rgb(brick))
}
for(const s of [-1,1]){
 const a=[cx,10.77,2.5],b=[cx,10.77,6.1],c=[cx+6*s,9,6.1],d=[cx+6*s,9,2.5]
 quad4(out,'roof',...(s>0?[a,b,c,d]:[d,c,b,a]),rgb(green))
}
box(cx,3.84,6.46,12.51,.28,2.19,green,'roof')
box(cx,6.39,6.46,5.31,1.2,.19,'254a81')
if(L){
 for(let x of [cx-3.47,cx,cx+3.47]){
  box(x,.02,6.11,2.76,3.62,.13,'1c2629')
  box(x,4.46,6.11,2.63,2.46,.17,'435464')
  if(L>=2){
   const seg=L===2?6:14;
   const arc=i=>[x+1.315*cos(Math.PI*i/seg),6.92+.6*sin(Math.PI*i/seg),6.195]
   for(let k=0;k<seg;k++){
    tri(out,'stone',[x,6.92,6.195],arc(k),arc(k+1),rgb('435464'))
    beam(arc(k),arc(k+1),.059,lintel)
   }
   for(let j=-1;j<=1;j++){
    box(x+.65*j,4.47,6.213,.058,3.02-Math.abs(j)*.09,.052,'252b32')
    box(x,5.71+.63*j,6.22,2.63,.064,.054,'252b32')
    box(x+j*1.31,.04,6.2,.091,3.57,.085,green)
   }
   box(x,4.38,6.18,2.94,.14,.27,lintel)
  }
 }
 for(let s of [-1,1]){
  beam([cx,10.76,6.14],[cx+6.15*s,8.95,6.14],.14,lintel)
  box(cx+5.71*s,9.36,6.12,.85,.23,.43,lintel)
  box(cx+5.71*s,.03,7.38,.18,3.82,.18,green)
 }
 if(L>=2){
  for(let i=0;i<3;i++)box(-18.24+2.18*i,.21,5.48,1.63,2.66,.08,glaze)
  for(let i=0;i<2;i++)box(cx,6.4+i*1.13,6.565,5.36,.05,.05,'dcaf58')
  for(let i=0;i<10;i++)box(-21+3.74*i,0,5.53,.22,3.62,.21,green)
  for(let i=0;i<12;i++)box(-20+i*2.97,3.64,5.53,2.7,1.12,.12,glaze)
 }
 if(L===3) {
  for(let s of [-1,1])for(let j=0;j<36;j++)box(cx+5.71*s,.09+.254*j,6.301,.715,.224,.044,j%3?'a3664f':'8d5342')
  // Sign lettering in raised brass strokes.
  const strokes={T:[[-2,3,2,3],[0,3,0,-3]],I:[[-1,3,1,3],[0,3,0,-3],[-1,-3,1,-3]],A:[[-2,-3,0,3],[0,3,2,-3],[-1.3,-1,1.3,-1]],N:[[-2,-3,-2,3],[-2,3,2,-3],[2,-3,2,3]],C:[[2,3,-2,3],[-2,3,-2,-3],[-2,-3,2,-3]]}
  for(const [i,g] of [...'TITANIC'].entries())for(const [a,b,c,d] of strokes[g]){
   const at=(u,v)=>[cx+(i-3)*.69+u*.117,6.97+v*.127,6.594]
   beam(at(a,b),at(c,d),.039,'ecc379')
  }
 }
}

if(!L){for(let j=0;j<7;j++)for(let s of [-1,1])box(-26+j*5,10,s*6.34-5,3.19,.34,.11,'aa9c7b');
 for(let k=0;k<3;k++)box(-11-k,13.42+k*1.96,1.11-k*.175,34-k*2,.63,.07,glaze)
}
if(L){
 for(let k=0;k<3;k++)for(let s of [1,-1])for(let j=-8;j<=8-k;j++){
 const x=-11+j*2
 box(x,13.44+k*1.96,-5+s*(6.1-.175*k),k===2?1.27:.91,.74,.13,glaze)
 }
 for(let j=-5;j<=5;j++)box(4.66,17.39,-5+j*1.14,.16,.97,.86,glaze)
 for(let x of [-8,-21]){
 profile(x,-5,[[18.79,2.07],[19.17,2.11],[19.36,1.89]],'b16e35',S(6,12,28,44))
 profile(x-.68,-5,[[25.09,1.94],[25.25,1.96],[25.26,1.69],[25.265,1.64]],['353438','61646c','131721'],S(6,12,28,44))
 for(let s of [-1,1])beam([x-.46,22.8,-5+1.73*s],[x+2.7,18.81,-5+s*5],.04,'504b48')
 }
 for(let s of [1,-1]){
 beam([13.42,30.21,-5],[8,13,-5+5*s],.035,'6b624d')
 beam([13.52,29.36,-5],[18,13,-5+5*s],.035,'6b624d')
 }
}

function point(x,y,s,offset){
 const i=x<=10?0:Math.min(n-2,Math.floor((x-10)*(n-1)/21))
 const u=10+i*21/(n-1),v=10+(i+1)*21/(n-1)
 const z=x<=10?rim(x):rim(u)+(rim(v)-rim(u))*(x-u)/(v-u)
 return [x,y,-5+s*(z+offset)]
}
function port(x,y,s,r,depth,color,N){
 const a=i=>point(x+cos(tau*i/N)*r,y+sin(tau*i/N)*r,s,depth)
 const b=i=>point(x+cos(tau*i/N)*r,y+sin(tau*i/N)*r,s,-.035)
 for(let i=0;i<N;i++){
 let q=[b(i),b(i+1),a(i+1),a(i)]
 if(s<0)q.reverse()
 quad4(out,'trim',...q,rgb(color))
 if(i>0&&i<N-1){
 let f=[a(0),a(i),a(i+1)]
 if(s<0)f.reverse();tri(out,'trim',...f,rgb(color))
 }
 }
}
if(L>1){
 for(let j=-3;j<=3;j++){
 let x=-12+j*3.17
 box(x,.02,1.45,2.94,3,.32,glaze)
 for(let i=-1;i<2;i++)box(x+i*1.03,.04,1.63,.097,3,.14,'af8555')
 for(let s of [1,-1])beam([x,3.2,6.48],[x+s*.83,2.52,6.48],.062,'385054')
 }
 for(let j=-1;j<=1;j++)for(let s of [-1]){
  const x=-12+6.9*j
  profile(x,4,[[4.15,1.32],[5.4,1.32],[6.09,.27],[6.42,.11]],['29424a','485654',gold],8)
  if(s>0)continue
  for(let i=-2;i<=2;i++)box(x+.42*i,4.91,5.3,.31,.4,.14,glaze)
 }
 for(let s of [1,-1]){
 for(let y of [13.85,13.31])for(let j=0;j<15;j++)beam(point(7.8+1.5*j,y,s,-.04),point(9.3+1.5*j,y,s,-.04),.044,rail)
 for(let j=0;j<16;j++)beam(point(7.8+1.5*j,12.92,s,-.04),point(7.8+1.5*j,13.89,s,-.04),.047,white)
 for(let y of [19.72,19.29])beam([-29,y,-5+5.6*s],[4.13,y,-5+5.6*s],.042,white)
 for(let j=0;j<23;j++)beam([-29+1.5*j,18.74,-5+5.6*s],[-29+1.5*j,19.75,-5+5.6*s],.045,white)
 }
}
const np=S(3,4,6,13)
for(let k=0;k<4;k++)for(let s of [1,-1])for(let j=0;j<32;j++){
 if(!L||!room((np*3-2)*(L===3?2:1)))continue
 const x=-29+j*1.84,y=10.31-k*1.51
 port(x,y,s,.197,.067,'c3af87',np)
 if(L===3)port(x,y,s,.151,.081,'384a52',np)
}
if(L===3){
 for(let x of [-21,-8]){
 for(let j=0;j<26;j++){
 const t=tau*j/26,xx=x+1.89*cos(t),z=-5+1.89*sin(t)
 beam([xx,19,z],[xx-.68,25.1,z],.022,'695342')
 }
 for(let j=0;j<14;j++)beam([x+.72-1.52,j*.41+19.39,-3.05],[x+.72-.81,j*.41+19.39,-3.05],.037,rail)
 for(let i=0;i<4;i++)profile(x-i*.16,-5,[[19+i*1.4,1.91],[19.06+i*1.4,1.91]],'794f38',32)
 }
 for(let s of [-1,1])for(let k=0;k<3;k++)for(let j=-8;j<=8-k;j++){
 let x=-11+j*2,y=13.44+k*1.96,z=-5+s*(6.17-.175*k)
 for(let i of [-1,0,1])box(x+i*(k===2?.65:.47),y-.02,z,.045,.79,.082,rail)
 for(let i of [0,.78])box(x,y+i-.04,z,k===2?1.38:1,.062,.132,white)
 }
 for(let i=0;i<40;i++){
 const j=i%4,f=i*.731,t=i*.294
 rock(3+j*3.42+cos(f)*1.87,.05+(.56+.38*sin(t))*[7.9,10.5,6.9,5.2][j]*.81,3.17+.32*sin(f),.55+Math.abs(cos(t))*.82,1.16+.43*cos(f),1.04,ice[(j+i%7)%4],8,.31)
 }
}

}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

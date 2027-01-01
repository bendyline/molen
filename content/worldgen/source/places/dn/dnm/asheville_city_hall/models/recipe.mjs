export const site={"id":"asheville_city_hall","title":"Asheville City Hall","anchor":[-82.54842872,35.59547066],"heading":74.476,"description":"Pink masonry civic tower with a triple arcade, vertical stepped bays, geometric tile bands and an octagonal open lantern.","estimates":["Mapped footprint. Story and open photographs control the roof, bay rhythm and entrance. Heights, tile colors, relief and rear windows estimated."],"sources":[{"url":"https://qualla.com/a/asheville-city-hall-wp","license":"Qualla story overlay, textual facts","facts":"Douglas Ellington's 1928 Art Deco masterpiece - a salmon-tile roof and stepped pink octagon that became the silhouette in the city's seal."},{"url":"https://www.openstreetmap.org/way/380236113","license":"ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.","facts":"Plan control near the story, approximately 38 × 34 metres."},{"url":"https://commons.wikimedia.org/wiki/File:Asheville_City_Hall_-_Hi-Res.jpg","license":"AbeEzekowitz, Creative Commons Attribution-Share Alike 3.0 Unported https://creativecommons.org/licenses/by-sa/3.0/","facts":"Triple arcade, projecting piers, repeated rectangular bays, octagonal tiled cap with open lantern. Reference for physical facts only."},{"url":"https://commons.wikimedia.org/wiki/File:Asheville_City_Hall,_Asheville,_NC_(46744658301).jpg","license":"Warren LeMay, CC0 1.0 Universal Public Domain Dedication","facts":"Dark paired door, round relief above the lintel and golden soffit."}],"footprint":[37.524,34.205],"camera":[0.45,0.51],"distance":1.54};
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


// Setback shoulders above a square base and a colonnaded octagonal lantern.
const wall='d3a68c',light='efd6b3',sand='d4bb9c',copper='91534d',tile='b96355',stone='bfa990',shadow='443736',glass='263939',metal='265454',gold='dcaf62'
box(0,-.92,0,37.52,8.4,34.2,stone)
box(0,7.4,0,36.3,20,32.9,wall)
box(0,25,0,31.2,6.61,29.4,wall)
box(0,30,0,28.4,3.08,27.6,sand)
box(0,7.16,0,37.98,.59,34.62,light)
box(0,26.99,0,36.75,.51,33.18,light)
box(0,31.44,0,31.62,.38,29.73,light)
const oct=(a,c)=>profile(0,0,a,c,8,0,'roof',Math.PI/8)
oct([[32.73,15.14],[33.3,15.72],[36.14,10.2],[37.87,10.2],[40.45,5.95],[41.95,5.95]],[copper,tile,metal,tile,sand])
oct([[41.92,3.42],[47.01,3.48]],shadow)
if(L>1){oct([[41.427,6.113],[41.698,6.246],[41.776,6.028]],light);for(let j=0;j<8;j++)for(let s of [-1,1]){const t=tau*j/8+Math.PI/8+s*.072;beam([4.421*cos(t),41.922,4.421*sin(t)],[4.421*cos(t),46.442,4.421*sin(t)],.114,sand)}}
oct([[46.27,5.45],[47.19,5.52],[49.02,2.16],[49.71,2.13],[50.42,.42]],[copper,tile,metal,metal])
for(let k=0;k<8;k++){
 const t=tau*k/8+Math.PI/8
 beam([cos(t)*5.39,41.2,sin(t)*5.39],[cos(t)*5.21,46.94,sin(t)*5.21],.39,copper)
}
for(let side=0;side<4;side++){
 const a=side*Math.PI/2,c=cos(a),s=sin(a)
 const Z=side%2?18.15:16.45
 function slab(x,y,z,w,h,d,col){
  box(x*c+(z+Z)*s,y,-x*s+(z+Z)*c,side%2?d:w,h,side%2?w:d,col)
 }
 function rod(x,y,z,X,Y,Z1,r,col){
  beam([x*c+(z+Z)*s,y,-x*s+(z+Z)*c],[X*c+(Z1+Z)*s,Y,-X*s+(Z1+Z)*c],r,col)
 }
 for(let j=-3;j<=3;j++){
   const edge=Math.abs(j)>1,x=j*4.15
   if(!edge)slab(x,7.58,.05,3.96,23.81,1.34,wall)
   for(let k of [-1,1])if(!edge&&L)slab(x+k*1.79,7.62,1.01,.51,24.18,.93,sand)
   const z=edge?.04:.76
   slab(x,8.09,z,edge?1.84:2.73,edge?18.06:22.08,.13,glass)
   if(!L)continue
   const width=edge?1.86:2.72
   for(let f=0;f<(edge?5:6);f++){
    const y=8.07+3.73*f
    slab(x,y+2.51,z+.067,width+.16,1.18,.24,wall)
    if(L>=2){
     slab(x,y+2.47,z+.19,width+.28,.14,.23,light)
     for(let k of [-1,1])slab(x+k*width/2,y,z+.103,.162,2.55,.19,light)
     if(L===3)slab(x,y,z+.194,width+.3,.13,.33,sand)
     slab(x,y+.97,z+.11,width,.072,.13,metal)
     slab(x,y,z+.115,.068,2.51,.12,metal)
    }
   }
 }

 if(L)for(let j=-3;j<=3;j++){
  const x=j*4.14
  slab(x,.28,.714,2.85,4.21,.34,glass)
  if(Math.abs(j)>1)continue
  const count=S(4,4,5,20)
  for(let k=0;k<count;k++){
   let u=Math.PI*k/count,v=u+Math.PI/count
   rod(x+1.49*cos(u),4.49+1.49*sin(u),1.06,x+1.49*cos(v),4.49+1.49*sin(v),1.06,.18,light)
   if(L>1)rod(x,4.41,.85,x+1.41*cos(u),4.48+1.41*sin(u),.85,.133,shadow)
  }
  if(L>1)for(let k of [-1,1]){
    slab(x+1.5*k,0,1.01,.41,4.58,.5,light)
    slab(x+.42*k,.18,1.04,.81,2.84,.14,metal)
    slab(x+.87*k,.14,1.12,.114,2.98,.19,gold)
    if(L===3)for(let i=0;i<3;i++)slab(x+.43*k,.47+i*.8,1.12,.6,.62,.11,glass)
  }
 }
 if(L===3)for(let j=-3;j<=3;j++){
   const edge=Math.abs(j)>1,x=j*4.15,z=edge?.04:.76,width=edge?1.86:2.72
   for(let f=0;f<(edge?5:6);f++){
    const y=8.07+3.73*f
    for(let i of [-1,1]){
      slab(x+i*width*.25,y,z+.096,.045,2.53,.064,metal)
      slab(x,y+1.36+i*.79,z+.116,width,.047,.077,metal)
      slab(x+i*width*.44,y+2.7,z+.256,.09,.8,.18,sand)
    }
    slab(x,y+2.71,z+.208,width*.71,.76,.155,'b88772')
    for(let k=-2;k<=2;k++)slab(x+k*.183,y+2.78,z+.302,.064,.57,.097,'d8a98c')
   }
   if(!edge)for(let k of [-1,1]){
      rod(x+k*1.62,10.83,1.21,x,11.66,1.21,.13,light)
      rod(x+k*1.59,28.24,1.14,x,27.36,1.14,.1,sand)
      rod(x+k*1.65,31.28,1.25,x,30.6,1.25,.12,light)
      slab(x+1.76*k,31.73,1.04,.53,.42,.94,light)
   }
 }
}
function crown(k,r,y,q=0){
 const a=k*Math.PI/4
 return [r*cos(Math.PI/8)*cos(a)-q*sin(a),y,r*cos(Math.PI/8)*sin(a)+q*cos(a)]
}
for(let k=0;k<8;k++)if(room(48)){
 for(let [h,w,H,W] of [[33.3,15.72,36.14,10.2],[37.87,10.2,40.45,5.95]])beam(crown(k,w,h,.38268*w),crown(k,W,H,.38268*W),.18,light)
 beam(crown(k,5.4,41.6),crown(k,5.36,46.8),.22,copper)
 beam(crown(k,5.95,40.7,-1.9),crown(k,5.95,40.7,1.9),.165,metal)
}
if(L)for(let j=0;j<17;j++)for(let k=0;k<8;k++)if(room())beam(crown(k,10.23,36.21,.43*(j-8)),crown(k,10.23,37.8,.43*(j-8)),.1,j%2?gold:light)
for(let [h,w,H,W] of [[33.3,15.72,36.14,10.2],[37.87,10.2,40.45,5.95],[47.19,5.52,49.02,2.16]]){
 const N=S(1,3,7,21)
 for(let j=1;j<=N;j++)for(let k=0;k<8;k++)if(room()){
 let f=(j-.5)/N*.737
 beam(crown(k,w,h,w*(f-.3685)),crown(k,W,H,W*(f-.3685)),.062,j%3?'a34138':'d37457')
 }
}

if(L===3){
 for(let j=0;j<32;j++)for(let k=-1;k<=1;k++)for(let s of [-1,1])for(let side=0;side<4;side++)if(room()){
 const a=side*Math.PI*.5,t=k*4.15+s*1.79,r=(side%2?18.15:16.45)+1.5
 box(t*cos(a)+r*sin(a),7.78+j*.743,-t*sin(a)+r*cos(a),side%2?.087:.455,.689,side%2?.455:.087,j%3?light:sand)
 }
 for(let j=0;j<8;j++)for(let k=0;k<8;k++)for(let i of [-1,0,1])if(room()){
 const x=i*1.6
 beam(crown(k,5.46,45.28+j*.22,x-.57),crown(k,5.46,45.28+j*.22,x+.57),.07,j%2?gold:metal)
 }
}


}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

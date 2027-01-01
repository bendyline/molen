// The Nazca Lines — Colibrí geoglyph traced against a patch of desert pavement, with a long bill and radiating feather cuts.
export const site = {
  "id": "nazca_lines_hummingbird",
  "title": "The Nazca Lines",
  "anchor": [
    -75.14888143,
    -14.69206819
  ],
  "heading": 0,
  "description": "Colibrí geoglyph traced against a patch of desert pavement, with a long bill and radiating feather cuts.",
  "estimates": [
    "Raise the narrow scraped line a few centimetres above a dark, level, stony field to keep the mapped cut visible from altitude. Small rocks use a deterministic scattering pattern. One figure represents the wider group."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/nazca-lines-wk",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Where ancient Peruvians etched hundreds of massive geoglyphs into the desert floor that can only be fully seen from the air - created 1,500 years before humans could fly."
    },
    {
      "url": "https://www.openstreetmap.org/way/506261221",
      "license": "ODbL 1.0 © OpenStreetMap contributors. Protomaps Qualla archive z15, sequence 123645, 2026-10-21. Element revisions unavailable.",
      "facts": "OSM Colibrí way supplies the plan and orientation. The linework spans about 66 by 88 m. Coordinates are rounded to metre offsets."
    }
  ],
  "elevation": 450.95
};
export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "stone_sandstone_raw",
    "roughness": 0.83,
    "metallic": 0
  },
  "trim": {
    "slot": "trim",
    "graph": "concrete_plain",
    "roughness": 0.83,
    "metallic": 0
  }
};
import { abox, extrude, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// Local metres. Profiles run from the bottom up with two horizontal radii.
export function build(out, level) {
 const L=level,S=(a,b,c,d)=>[a,b,c,d][L],tau=2*Math.PI,cos=Math.cos,sin=Math.sin;
 const shade=(color,f=1)=>rgb(color).map(v=>Math.min(1,v*f))
 function box(x,y,z,w,h,d,c,slot='wall'){
   abox(out,slot,[x-w/2,y,z-d/2],[x+w/2,y+h,z+d/2],shade(c))
 }
 function profile(x,z,bands,c,n=8,jitter=0,slot='wall',phase=0){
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


 const bird=[[-2,-1],[1,-3],[4,-6],[5,-6],[23,-44],[24,-43],[7,-6],[9,-3],[5,-1],[5,1],[32,6],[34,7],[32,8],[6,3],[5,4],[6,5],[23,8],[24,9],[23,10],[5,7],[4,7],[5,8],[18,10],[18,12],[17,12],[4,10],[3,10],[3,11],[4,12],[6,11],[11,15],[11,16],[6,13],[5,14],[11,18],[10,18],[4,14],[4,17],[9,19],[7,19],[2,16],[2,14],[0,14],[-3,27],[-4,27],[-4,25],[-2,17],[-2,16],[-4,17],[-7,31],[-9,32],[-9,30],[-5,16],[-5,15],[-6,16],[-14,43],[-15,44],[-15,42],[-7,15],[-8,14],[-9,14],[-13,30],[-14,31],[-15,30],[-10,14],[-11,14],[-14,24],[-15,25],[-15,23],[-11,10],[-12,9],[-13,11],[-17,12],[-17,11],[-14,10],[-14,9],[-18,10],[-19,9],[-13,7],[-15,6],[-20,7],[-18,6],[-14,5],[-8,7],[-7,4],[-16,0],[-17,-1],[-16,-1],[-5,3],[-4,3],[-5,2],[-22,-5],[-23,-5],[-21,-6],[-5,0],[-4,0],[-5,-1],[-31,-11],[-32,-12],[-30,-12],[-2,-1]]
 box(0,-3,0,91,3,103,'776557')
 // One continuous scraped outline. Endpoints are shared to keep the fine cuts joined.
 const n=bird.length-1
 function rail(i,side,y){
   const [x,z]=bird[i%n], [x0,z0]=bird[(i+n-1)%n], [x1,z1]=bird[(i+1)%n]
   const normal=(u,v)=>[-v/Math.hypot(u,v),u/Math.hypot(u,v)]
   const [a,b]=normal(x-x0,z-z0),[c,d]=normal(x1-x,z1-z)
   const u=a+c,v=b+d,f=side*S(.39,.32,.26,.245)/Math.max(.01,Math.hypot(u,v))
   return [x+f*u,y,z+f*v]
 }
 const row=i=>[rail(i,1,.071),rail(i,-1,.071),rail(i,-1,-.113),rail(i,1,-.113)]
 for(let i=0;i<n;i++){
   const A=row(i),B=row(i+1)
   for(let j=0;j<4;j++){const k=(j+1)%4
    const col=shade('d5c3a5',.97+.046*cos(i*17))
    tri(out,'trim',A[j],B[j],B[k],col)
    tri(out,'trim',A[j],B[k],A[k],col)
   }
 }
 // Pebbles only outside the hummingbird.
 function inside(x,z){let on=false
 for(let i=1;i<bird.length;i++){
 const [u,v]=bird[i-1],[p,q]=bird[i]
 if((v>z)!==(q>z)&&x<(p-u)*(z-v)/(q-v)+u)on=!on}
 return on}
 for(let i=1;i<S(9,180,922,3790);i++){
   const x=44.9*sin(i*117.4),z=50.9*sin(i*34.75),w=.05+.26*cos(i)**2
   if(!inside(x,z))profile(x,z,[[-.09,w*1.5,w],[.044+w*.07,w*.64,w*.46]],i%2?'665951':'877568',5,.18)
 }

}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

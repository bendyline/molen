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
    "Raise the light interior a few centimetres above a dark, level, stony field to keep the mapped cut visible from altitude. Small rocks use a deterministic scattering pattern. One figure represents the wider group."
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
 box(0,-3,0,91,3,103,'8d563d')
 const faces=[98,99,0,1,2,3,3,4,5,3,5,6,3,6,7,3,7,8,9,10,11,9,11,12,9,12,13,9,13,14,15,16,17,15,17,18,15,18,19,15,19,20,21,22,23,21,23,24,21,24,25,21,25,26,28,29,30,30,31,32,33,34,35,33,35,36,37,38,39,37,39,40,37,40,41,42,43,44,42,44,45,42,45,46,42,46,47,42,47,48,48,49,50,48,50,51,48,51,52,48,52,53,54,55,56,54,56,57,54,57,58,60,61,62,60,62,63,60,63,64,65,66,67,65,67,68,65,68,69,70,71,72,72,73,74,75,76,77,75,77,78,79,80,81,79,81,82,79,82,83,84,85,86,84,86,87,84,87,88,84,88,89,91,92,93,91,93,94,96,97,98,96,98,0,1,3,8,1,8,9,1,9,14,14,15,20,20,21,26,28,30,32,28,32,33,28,33,36,36,37,41,42,48,53,53,54,58,53,58,59,64,65,69,70,72,74,70,74,75,70,75,78,78,79,83,83,84,89,90,91,94,90,94,95,95,96,0,0,1,14,0,14,20,0,20,26,0,26,27,27,28,36,27,36,41,27,41,42,27,42,53,27,53,59,27,59,60,27,60,64,27,64,69,27,69,70,27,70,78,27,78,83,27,83,89,89,90,95,89,95,0,89,0,27]
 const p=(i,y)=>[bird[i][0],y,bird[i][1]],c=rgb('edcc94')
 for(let i=0;i<faces.length;i+=3){
 const [a,b,d]=faces.slice(i,i+3)
 tri(out,'trim',p(a,.081),p(d,.081),p(b,.081),c)
 tri(out,'trim',p(a,-.12),p(b,-.12),p(d,-.12),c)
 }
 for(let i=0;i<bird.length-1;i++)quad4(out,'trim',p(i,-.12),p(i,.081),p(i+1,.081),p(i+1,-.12),c)
 // Pebbles only outside the hummingbird.
 function inside(x,z){let on=false
 for(let i=1;i<bird.length;i++){
 const [u,v]=bird[i-1],[p,q]=bird[i]
 if((v>z)!==(q>z)&&x<(p-u)*(z-v)/(q-v)+u)on=!on}
 return on}
 for(let i=1;i<S(11,93,404,1620);i++){
   const x=44.9*sin(i*117.4),z=50.9*sin(i*34.75),w=.05+.26*cos(i)**2
   if(!inside(x,z))profile(x,z,[[-.09,w*1.5,w],[.044+w*.07,w*.64,w*.46]],i%2?'78452e':'a96d50',5,.18)
 }

}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

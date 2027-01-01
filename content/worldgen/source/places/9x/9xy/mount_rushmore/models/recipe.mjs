// Mount Rushmore — Four carved granite busts staggered down the southeast wall with a fractured crown and paler talus below.
export const site = {
  "id": "mount_rushmore",
  "title": "Mount Rushmore",
  "anchor": [
    -103.4590003,
    43.87895627
  ],
  "heading": -72,
  "description": "Four carved granite busts staggered down the southeast wall with a fractured crown and paler talus below.",
  "estimates": [
    "Schematic rock relief, with an 18 m face convention. Chins, hairlines, moustache and spectacles are geometric cues. The shoulder, crown and scree apron are estimated to frame the carving, excluding the visitor center."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/mount-rushmore-shrine-wk",
      "license": "Qualla story overlay, factual reference only",
      "facts": "The South Dakota granite where four presidents' faces gaze across stolen Lakota territory - where dynamite carved a democratic monument on land the treaty of 1868 promised would remain Indigenous forever, and where America's most famous sculpture asks uncomfortable questions about whose faces belong on whose mountains."
    },
    {
      "url": "https://www.openstreetmap.org/node/11872642652",
      "license": "ODbL 1.0 © OpenStreetMap contributors. Protomaps Qualla archive z15, sequence 123645, 2026-10-21. Element revisions unavailable.",
      "facts": "OSM artwork nodes 11872642649–11872642652 set the order, a roughly 45 m lateral span and the recess of the middle heads. Hall of Records is behind the ridge."
    }
  ]
};
export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "stone_sandstone_raw",
    "roughness": 0.83,
    "metallic": 0
  }
};
import { abox, extrude, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// Local metres. Profiles run from the bottom up with two horizontal radii.
export function build(out, level) {
 const L=level,S=(a,b,c,d)=>[a,b,c,d][L],tau=2*Math.PI,cos=Math.cos,sin=Math.sin;
 const shade=(color,f=1)=>rgb(color).map(v=>Math.min(1,v*f))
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
 function rock(x,y,z,a,h,b,c,n=S(5,8,11,16),j=.14){
   profile(x,z,[[y,a*.92,b*.87],[y+.52*h,a,b],[y+.86*h,a*.79,b*.8,a*.07],[y+h,a*.42,b*.36]],c,n,j)
 }


 const granite='aca9a4',ash='938d88',light='d4d1ce',shadow='716256'
 rock(0,-31,-11,46,42,17,ash,S(7,23,29,49))
 rock(-3,-36,1,48,22,23,'ab9884')
 for(let i=0;i<S(2,13,36,104);i++){
  const x=36*sin(i*2.4),z=-11+4*sin(i*3.3),a=5+2*cos(i)
  rock(x,-10,z,a,19+5*sin(i*5.12)-Math.abs(x)*.23,a*1.23,i%2?ash:granite,S(4,4,6,12))
 }
 // Granite shoulders join the portrait bases to the talus.
 for(const [x,h,z] of [[-24,21,7],[-11,17,4],[5,12,4],[22,14,7]])
   rock(x,-24,z,10,h,9,'ad9c88',S(4,6,12,18),.10)
 // West to east across the facade. The third carving is set farther back.
 for(const [j,[x,y,z]] of [[-22,-6,10],[-6.5,-7,7],[8,-11,4],[23,-9,8]].entries()){
   const n=S(5,6,12,24),c=j===2?'bab7b4':light
   profile(x,z,[[y,3.7,3.4,0,2],[y+4,5.4,5.4],[y+10,6.65,6.02],[y+15.3,6,5.66],[y+18.3,3.6,3.1]],c,n,.024)
   rock(x,y+13.6,z-1.58,7.1,j===1?6.4:5.6,6.2,j===3?ash:granite,n,.05)
   rock(x,y+5.6,z+5.56,1.22,5.4,2.14,'ccc8c5',n,.02)
   for(let s of [-1,1]){
     rock(x+s*2.73,y+9.73,z+5.4,2.45,1.13,.87,c,S(4,5,9,12),.03)
     if(L){
       rock(x+s*2.56,y+8.35,z+5.37,1.48,.91,.57,shadow,n,.01)
       rock(x+s*2.5,y+8.48,z+5.7,.78,.45,.36,'cfcac5',n,.01)
       rock(x+s*3.1,y+5.2,z+4.1,2.25,3.11,1.38,'c5c1bd',n,.02)
       if(j===2&&L>=2){
          for(let k=0,N=L===2?10:19;k<N;k++){
            let a=tau*k/N
            rock(x+s*2.24+1.69*cos(a),y+8.51+.97*sin(a),z+5.98-.23*s*cos(a),L===2?.56:.31,L===2?.58:.35,.137,'968f8a',5,.04)
          }
          rock(x+s*.69,y+8.91,z+6.29,.79,.21,.14,'928b88',6)
          rock(x+s*1.17,y+3.8,z+5.53,1.81,1.83,1.01,ash,n,.1)
        }
        if(L>=2){
          rock(x+s*2.55,y+10.11,z+5.66,2.52,.87,.81,granite,n,.032)
          if(j===3)rock(x+s*2.46,y+.17,z+4.12,1.66,4.23,1.16,granite,n,.095)
          if(j===1)for(let k=0;k<4;k++)rock(x+s*(6.1+.31*sin(k)),y+6.3+k*2.2,z+1.46,1.53,3.53,1.94,granite,n,.14)
        }
       if(j<2)rock(x+s*5.5,y+6.2,z-1.25,1.96,10.4,4.44,granite,n,.12)
     }
   }
   if(L){
     rock(x,y+3.55,z+5.2,2.78,j===2?2.17:.49,.68,j===2?shadow:'897364',n,.03)
     rock(x,y+.1,z+3.88,3.48,3.1,2.03,j===3?ash:c,n,.05)
     if(j===3)for(let s of [-1,1])rock(x+3.72*s,y+.48,z+3.18,1.46,6.69,1.5,ash,n)
   }
   if(L>=2)for(let i=0;i<S(0,0,9,22);i++){
     const a=(i*2.4)%tau
     rock(x+5.3*cos(a),y+14+1.7*sin(i),z-1+4.2*sin(a),1.8,3.2,1.73,granite,n,.09)
   }
 }
 for(let i=0;i<S(0,15,62,275);i++)rock(33*sin(i*2.4),-25+5*cos(i*3),13+6*sin(i*5),5,8.7,5,i%2?granite:ash,S(4,4,5,10))


}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

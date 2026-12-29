// Opium War Museum — Square museum block facing the Humen memorial grounds with a broad central porch, red entrance piers and stepped stone base.
export const site = {
  "id": "opium_war_museum_humen",
  "title": "Opium War Museum",
  "anchor": [
    113.65455991,
    22.82814411
  ],
  "heading": -38,
  "description": "Square museum block facing the Humen memorial grounds with a broad central porch, red entrance piers and stepped stone base.",
  "footprint": [
    31,
    31
  ],
  "estimates": [
    "Use three floors in the mapped envelope, centered steps, a recessed entrance and equal facade bays. Cream and granite tones are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/opium-war-museum-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "The Opium War Museum in Humen Town, Guangdong, memorializes Lin Zexu's destruction of confiscated opium in 1839 and the First Opium War that followed — housed beside the actual Smoke Pond site where the opium was dissolved, a national relic. The memorial museum has about 2,400 square metres of floor area."
    },
    {
      "url": "https://www.openstreetmap.org/way/856669491",
      "license": "ODbL 1.0 © OpenStreetMap contributors. Protomaps Qualla archive z15, sequence 123645, 2026-10-21. Element revisions unavailable.",
      "facts": "The mapped 31 × 30 m rectangle is 14 m high. The southeast entrance faces the memorial statue and park."
    }
  ],
  "camera": [
    0.55,
    0.41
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


 const wall='b7a996',slab='a99679',dark='354548',red='967d67'
 box(0,-.8,0,30.7,2.13,30.43,slab)
 box(0,1.32,-.87,30.07,11.91,28.04,wall)
 box(0,13.16,-.83,30.8,.77,28.8,slab)
 box(0,13.86,-.83,31.6,.21,29.7,wall)
 box(0,1.29,13.21,12,9.1,.34,dark)
 box(0,9.9,14.42,15,1.6,3.59,wall)
 for(let k of [-1,1]){
 for(let i of [3.9,6.26])box(k*i,1.26,15.27,.83,9.03,.93,red)
 for(let i=0;i<3;i++){
 const y=2.08+i*3.81
 box(15.04*k,y,-.5,.11,1.85,23,dark)
 box(k*10.98,y,13.17,5.93,1.85,.12,dark)
 box(k*7.31,y,-14.91,12,1.85,.12,dark)
 }
 if(L){
 for(let i=-6;i<=6;i++)box(k*15.13,1.33,i*1.94-.45,.31,11.72,.34,wall)
 for(let i=0;i<4;i++)box(k*(8.04+i*1.98),1.28,13.27,.31,11.81,.28,wall)
 for(let j=0;j<3;j++)box(k*2.1,2+j*2.8,13.47,4.21,.14,.13,slab)
 }
 }
 for(let i=0;i<7;i++)box(0,-.19,17.6-.42*i,10,.39+.179*i,.48,'b09e83')
 if(L)for(let i=-3;i<=3;i++)box(i*1.23,10.31,16.25,.73,.82,.17,'bb9448')
 if(L>1){
 for(let i=-6;i<=6;i++)box(i*.82,1.34,13.5,.084,8.54,.11,'bcab80')
 for(let i=-12;i<=12;i++)box(i*1.09,1.37,-15,.19,11.66,.16,wall)
 for(let i=-9;i<10;i++)box(i*1.53,14.03,-1,.089,.12,27,'99816b')
 }


  box(0,13.936,-.8,19.29,4.934,15.812,wall);box(0,18.771,-.8,19.89,.316,16.233,slab);for(let j=0;j<4;j++)box(-6.48+j*4.32,15.253,7.109,1.804,1.78,.12,dark);if(L)for(let k=-6;k<=6;k++)box(2.29*k,13.934,13.231,1.64,1.21,1.97,wall)
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

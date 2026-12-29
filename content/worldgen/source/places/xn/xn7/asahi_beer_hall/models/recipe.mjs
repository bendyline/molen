import { abox, quad4, fan, rgb, facade, fbox } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "asahi_beer_hall",
  "title": "Asahi Beer Hall",
  "anchor": [
    139.8003202,
    35.7098314
  ],
  "heading": 34,
  "footprint": [
    44,
    88
  ],
  "description": "The black inverted plinth of Asahi Beer Hall carries a swept gold flame. Behind it the clipped-corner headquarters has amber glass bands and a pale upper crown.",
  "estimates": [
    "Mapped hall height is taken as including the sculpture. Flame curvature and direction, facade spacing, stone taper and roof equipment are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/asahi-beer-hall/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Black granite inverted trapezoid, 44 m horizontal golden flame and adjacent golden glazed office tower with light upper levels."
    },
    {
      "url": "https://www.openstreetmap.org/way/155874922",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Approximate 24 by 37 m plan. Local short axis follows 34 degrees clockwise from east. Mapped height 44.1 m. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/way/155874930",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Tower northeast of the beer hall, about 95 m high with clipped southeast corner. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    }
  ]
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "stone_granite",
    "roughness": 0.83,
    "metallic": 0
  },
  "roof": {
    "slot": "roof",
    "graph": "metal_painted",
    "roughness": 0.49,
    "metallic": 0.36
  },
  "window": {
    "slot": "window",
    "graph": "window_grid",
    "roughness": 0.26,
    "metallic": 0
  },
  "trim": {
    "slot": "trim",
    "graph": "metal_painted",
    "roughness": 0.49,
    "metallic": 0.36
  },
  "foundation": {
    "slot": "foundation",
    "graph": "stone_limestone",
    "roughness": 0.83,
    "metallic": 0
  }
};


export function build(out,d){
  const charcoal=rgb('211f22'),gold=rgb('f3b82b'),amber=rgb('c19641'),pale=rgb('cfcdc3'),dark=rgb('29313b');
  const box=(s,x,z,w,b,y,h,c)=>abox(out,s,[x-w,y,z-b],[x+w,h,z+b],c);
  const band=(s,F,u,w,y,h,c,v=.12,t=-.06)=>fbox(out,s,F,u-w,u+w,y,h,t,v,c,{bottom:true});
// Closed positive-order plan, optional inset crown.
  function plan(s,p,y,h,c,upper=p){
    const lo=p.map(([x,z])=>[x,y,z]),hi=upper.map(([x,z])=>[x,h,z]);
    fan(out,s,lo,c);
    for(let i=0;i<p.length;i++){
      const j=(i+1)%p.length;
      quad4(out,s,lo[i],hi[i],hi[j],lo[j],c);
    }
    fan(out,s,hi.reverse(),c);
  }

  const base=(x,z)=>[[-x,-z],[x,-z],[x,z],[-x,z]];
  plan('foundation',base(9.12,15.41),0,3.7,pale);
  plan('wall',base(8.92,15.17),3.52,29.74,charcoal,base(12.13,18.53));
  plan('trim',base(12.27,18.71),29.45,30.21,charcoal);
  // Axial sections follow the flame's swollen root and the sharp upward sweep at its tip.
  const sections=[[-20.5,36,.1],[-19.6,36.4,3.12],[-17.28,36.73,5.55],[-13,37.04,7.06],[-8,36.89,7.17],[-4,36.41,6.63],[1,35.67,5.49],[6,34.93,4.59],[10,34.34,3.36],[14.41,34.4,2.31],[17.79,35.32,1.48],[21.04,36.76,.77],[23.5,39.81,.068]];
  const n=[8,17,32,62][d],outline=sections.map(([z,y,r])=>Array.from({length:n},(_,i)=>{
    const t=i*2*Math.PI/n;return [Math.cos(t)*r*1.06,y+Math.sin(t)*r,z];
  }));
  fan(out,'roof',[...outline[0]].reverse(),gold);
  for(let i=1;i<outline.length;i++)for(let j=0;j<n;j++){
    const a=outline[i-1],b=outline[i],k=(j+1)%n;
    quad4(out,'roof',a[j],a[k],b[k],b[j],gold);
  }
  fan(out,'roof',outline.at(-1),gold);
  const tower=[[-7.86,-64.76],[30.74,-64.76],[30.74,-37],[19.7,-25.87],[-7.86,-25.87]];
  plan('trim',tower,0,80.4,amber);
  plan('foundation',tower,80.4,95.1,pale);

  if(!d)return;
  for(let i=0;i<tower.length;i++){
    const [x,z]=tower[i],[a,b]=tower[(i+1)%tower.length],w=Math.hypot(a-x,b-z);
    const F=facade([(a+x)/2,(b+z)/2],[(x-a)/w,(z-b)/w]);
    if(d>1)for(let i=0;i<Math.floor(w/1.631);i++)band('trim',F,w*((i+.5)/Math.floor(w/1.631)-.5),.127,80.337,94.962,dark,.316);
    for(let j=0;j<23;j++)band('trim',F,0,w/2,3.96*j+1.06,3.96*j+1.61,j>=20?dark:gold,.23);
    if(d>=2)for(let j=0;j<Math.floor(w/2.55);j++)
      band('trim',F,w*((j+.5)/Math.floor(w/2.55)-.5),.096,0,80.37,gold,.27);
  }
  for(const s of [-1,1]){
    const F=facade([s*9.12,0],[0,-s]);
    band('window',F,0,13.97,.1,3.39,dark,.08);
    for(let j=-6;j<=6;j++)band('trim',F,j*2.17,.11,0,3.51,gold,.21);
    if(d>=2)for(let j=0;j<9;j++){
      const h=6.94+j*2.52,x=8.92+(h-3.52)*3.21/26.22;
      for(let k=-4;k<=4;k++){
        const P=facade([s*x,k*3.11],[0,-s]);
        band('trim',P,0,.17,h,h+.34,gold,.16);
      }
    }
  }
  if(d>=2)for(let j=0;j<3;j++)box('trim',6+j*6.07,-52,2.65,8.46,94.87,96.47,pale);
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

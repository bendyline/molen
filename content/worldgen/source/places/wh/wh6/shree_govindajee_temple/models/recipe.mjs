import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "shree_govindajee_temple",
  "title": "Shree Govindajee Temple",
  "anchor": [
    93.9485495,
    24.7977551
  ],
  "heading": 12,
  "footprint": [
    79,
    50
  ],
  "description": "Twin gilded domes rise above a white arcaded sanctuary facing a broad two-level mandapa across a paved court.",
  "estimates": [
    "The separate western structure is treated as the sanctuary and eastern pavilion as the congregation hall. Roof subdivision, gilded caps, flags, columns and pavilion heights estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/shree-govindajee-temple/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Raised temple, twin gilded domes with discs, finials and white flags. Double-storey pavilion to east."
    },
    {
      "url": "https://imphaleast.nic.in/places-of-interest/",
      "license": "Published facts only. No images or text reproduced.",
      "facts": "District description gives a 16.95 by 18.63 m sanctuary and 1.34 m plinth."
    },
    {
      "url": "https://www.openstreetmap.org/way/665563322",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Detached western building about 17 m wide on an east-west axis rotated 12 degrees south. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/way/665563321",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Eastern building about 48 by 49 m, stepping toward its western approach. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    }
  ]
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "plaster_lime",
    "roughness": 0.83,
    "metallic": 0
  },
  "roof": {
    "slot": "roof",
    "graph": "metal_painted",
    "roughness": 0.49,
    "metallic": 0.36
  },
  "trim": {
    "slot": "trim",
    "graph": "plaster_lime",
    "roughness": 0.83,
    "metallic": 0
  },
  "window": {
    "slot": "window",
    "graph": "window_grid",
    "roughness": 0.26,
    "metallic": 0
  },
  "foundation": {
    "slot": "foundation",
    "graph": "stone_limestone",
    "roughness": 0.83,
    "metallic": 0
  },
  "door": {
    "slot": "door",
    "graph": "wood_vertical",
    "roughness": 0.83,
    "metallic": 0
  }
};

// Short vertical fascia beneath a four-sided sloping roof. Half spans in metres.
function hip(out, slot, x, z, y, h, w, b, a, c, color, lip = .13) {
  const ring = (Y, X, Z) => [[x-X,Y,z-Z],[x+X,Y,z-Z],[x+X,Y,z+Z],[x-X,Y,z+Z]];
  const low=ring(y-lip,w,b), mid=ring(y,w,b), high=ring(y+h,a,c);
  quad4(out,slot,...low,color);
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    quad4(out,slot,low[i],mid[i],mid[j],low[j],color);
    quad4(out,slot,mid[i],high[i],high[j],mid[j],color);
  }
  quad4(out,slot,...high.reverse(),color);
}

function walls(x,z,w,b) {
  return [ [facade([x,z+b],[1,0]),w], [facade([x,z-b],[-1,0]),w],
    [facade([x+w,z],[0,-1]),b], [facade([x-w,z],[0,1]),b] ];
}

export function build(out,d){
  const box=(s,x,z,w,b,y,h,c)=>abox(out,s,[x-w,y,z-b],[x+w,h,z+b],c);
  const band=(s,F,u,w,y,h,c,v=.12,t=-.06)=>fbox(out,s,F,u-w,u+w,y,h,t,v,c,{bottom:true});
  const cyl=(slot,x,z,y,h,r,c,n=10,R=r)=>lathe(out,slot,[x,z],[[y,r,r],[h,R,R]],n,c,{capBottom:true});
  // Solid relief aperture. Both caps and each jamb are wound for one-sided rendering.
  function arch(F,u,y,w,h,c,slot='window',offset=.13,rise=Math.min(w,h*.45)){
    const loop=[[u-w,y],[u+w,y]],n=[3,4,6,10][d];
    for(let j=0;j<=n;j++){
      const a=j*Math.PI/n;
      loop.push([u+Math.cos(a)*w,y+h-rise+rise*Math.sin(a)]);
    }
    const ring=z=>loop.map(([x,b])=>F.P(x,b,z)),a=ring(offset),b=ring(-.12);
    fan(out,slot,a,c);
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      quad4(out,slot,a[i],b[i],b[j],a[j],c);
    }
    fan(out,slot,b.reverse(),c);
  }
  function sash(F,u,y,w,h,style=0){
    if(style)arch(F,u,y,w,h,glass);
    else band('window',F,u,w,y,y+h,glass);
    if(d>=2){
      band('trim',F,u,w+.14,y-.14,y+.03,frame,.25);
      band('trim',F,u,.043,y,y+h-.07,frame,.19);
      if(d===3)band('trim',F,u,w+.03,y+h*.52,y+h*.52+.083,frame,.21);
    }
  }

  const frame=rgb('f8efdc'),stone=rgb('e8d3b7'),gold=rgb('e8ae33'),glass=rgb('674334'),tile=rgb('ad6340');
  const X=-44.52,Z=1.44,n=[8,12,20,28][d];
  box('foundation',X,Z,8.91,11.46,0,1.34,stone);
  box('wall',X,Z,8.475,9.315,1.27,8.74,frame);
  box('trim',X,Z,8.89,9.68,8.21,9.22,stone);
  box('foundation',-30,1.34,6.25,11.37,0,.24,frame);
  for(const s of [-1,1]){
    const z=Z+s*4.68;
    cyl('wall',X,z,9.08,10.14,4.64,frame,n);
    lathe(out,'roof',[X,z],[[10,4.6,4.6],[12.46,4.79,4.79],[14.43,3.52,3.52],[16.24,1.89,1.89],[17.61,.44,.44]],n,gold,{capBottom:true});
    cyl('trim',X,z,17.34,17.91,1.28,frame,n);
    cyl('roof',X,z,17.78,19.26,.73,gold,n,.09);
    box('trim',X,z,.052,.052,18.75,20.86,frame);
    box('trim',X+.94,z,.94,.041,20.02,20.83,frame);
  }

  for(const [x,z,w,b,h]of [[5,0,18.98,22.58,9.98],[-17,1.5,6.87,16.4,8.27]]){
    box('foundation',x,z,w,b,0,1.03,stone);
    box('wall',x,z,w-2.46,b-2.49,.87,h,stone);
    box('trim',x,z,w+.28,b+.36,h-.82,h,frame);
    box('trim',x,z,w-.12,b-.12,4.58,4.91,frame);
    hip(out,'roof',x,z,h-.05,5.68,w+.96,b+.93,.44,b-4.33,tile);
    if(!d)continue;
    for(const [F,a]of walls(x,z,w-.51,b-.51)){
      const n=Math.floor(a*.51);
      for(let j=0;j<n;j++){
        const u=a*(2*(j+.5)/n-1);
        band('trim',F,u,.31,.96,h-.43,frame,.24,-.38);
        if(d>=2){
          band('trim',F,u,.61,h-1.42,h-.73,stone,.64,-.73);
          if(j<n-1)for(const y of [1.1,5.03])band('window',F,u+a/n,1.07,y,y+2.87,glass,-1.64,-2.21);
        }
      }
    }
  }
  if(!d)return;
  for(const [F] of walls(X,Z,8.475,9.315))for(let i=-2;i<=2;i++){
    arch(F,i*3.12,1.42,1.14,5.61,glass,'door');
    if(d>=2)band('trim',F,i*3.12-1.43,.21,1.38,8.32,stone,.34);
  }
  for(let j=0;j<7;j++)box('foundation',X+9+j*.36,Z,.19,6.87,.1,1.29-j*.155,stone);


if(d)for(let j=-3;j<=3;j++){
    cyl('trim',X+8.694,Z+j*2.78,1.233,8.863,.213,frame,n);
    box('trim',X+8.694,Z+j*2.78,.393,.401,8.443,8.936,frame);
  }
  if(d>=2)for(let j=-13;j<=13;j++)box('trim',X+8.177,Z+j*.62,.193,.144,9.451,10.131,frame);
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

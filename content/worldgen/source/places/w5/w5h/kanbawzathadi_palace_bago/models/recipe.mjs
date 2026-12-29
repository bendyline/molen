import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "kanbawzathadi_palace_bago",
  "title": "Kanbawzathadi Palace",
  "anchor": [
    96.4930947,
    17.3302616
  ],
  "heading": 0,
  "footprint": [
    76,
    60
  ],
  "description": "The reconstructed golden palace at Bago. Two long ceremonial ranges open around an eastern court, with projecting halls, deep layered eaves and a seven-tiered royal roof.",
  "estimates": [
    "Main palace only. Approximate stepped roofs, column grid, roof finials and central spire derived from the ceremonial building type. The lost walled city and separate museum are excluded."
  ],
  "sources": [
    {
      "url": "https://qualla.com/kanbawzathadi-palace/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Gilded Audience Hall, massive teak columns, roofs over false storeys, a seven-tiered pyatthat and modern reconstruction."
    },
    {
      "url": "https://www.openstreetmap.org/way/410092153",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Named main palace with 76 m east-west span, 60 m north-south span and eastern court. East galleries sit within a degree of the cardinal axes. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    }
  ]
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "wood_vertical",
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

  const gold=rgb('8b6635'),frame=rgb('c59a4b'),shade=rgb('99501e'),red=rgb('883521'),glass=rgb('593d2b');
  for(const [x,z,w,b,h,levels]of [[-18.7,-1.24,17.89,17.51,10.48,3],[2,-19.66,28.91,10.82,8.76,3],[1.59,17.65,28.26,10.86,8.39,3],[28.74,-18.71,7.81,6.23,7.76,2],[28.71,19.11,7.89,6.42,7.67,2]]){
    box('foundation',x,z,w,b,0,1.27,shade);
    box('wall',x,z,w-2.46,b-2.31,1.21,h,red);
    for(let i=0;i<levels;i++){
      const y=h+i*2.61,a=w+1.04-i*2.43,c=b+1.18-i*2.31;
      const dx=i===levels-1?Math.max(.11,a-c):a-3.11,dz=i===levels-1?.11:c-3.14;
      hip(out,'roof',x,z,y,i===levels-1?5.37:2.84,a,c,dx,dz,gold);
      if(d){
        box('trim',x,z,a+.09,c+.09,y-.43,y-.11,frame);
        if(d>=2)for(const s of [-1,1])for(const t of [-1,1])
          cyl('trim',x+s*a,z+t*c,y-.27,y+1.88,.24,gold,6,.03);
      }
    }

    if(!d)continue;
    for(const [k,[F,a]]of walls(x,z,w-.57,b-.57).entries()){
      if(k>1&&d===1)continue;
      const n=Math.ceil(a/2.46);
      for(let j=0;j<n;j++){
        const u=a*((j+.5)*2/n-1);
        band('trim',F,u,.23,1.09,h-.16,gold,.23,-.24);
        if(d>=2){
          band('trim',F,u,.52,h-1.58,h-.25,frame,.44,-.46);
          const [px,,pz]=F.P(u,0,k>1?-1.89:-1.74);
          arch(facade([px,pz],[[1,0],[-1,0],[0,-1],[0,1]][k]),0,1.43,1.07,4.56,glass,'door',.18);
        }
      }
    }
  }
  for(let j=0;j<7;j++){
    const y=18.16+j*2.84,r=8.61-j*1.16;
    box('wall',-18.7,-1.24,r-.84,r-.84,y-1.16,y+.48,shade);
    hip(out,'roof',-18.7,-1.24,y,2.43,r,r,r-.93,r-.93,gold);
    if(d>1)for(let s of [-1,1])for(let v of [-1,1])cyl('trim',-18.7+s*r,-1.24+v*r,y-.17,y+1.52,.12,frame,6,.028);
    if(d)box('trim',-18.7,-1.24,r+.21,r+.21,y-.32,y+.08,frame);
  }
  cyl('trim',-18.7,-1.24,37.43,43.61,1.12,gold,8,.03);
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

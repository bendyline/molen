import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "cm_russell_museum_complex",
  "title": "C. M. Russell Museum Complex",
  "anchor": [
    -111.2861113,
    47.510228
  ],
  "heading": 0,
  "footprint": [
    85,
    91
  ],
  "description": "Great Falls art museum, shingled house and log studio around the garden. The low gallery wings step back behind a gabled studio with north skylight.",
  "estimates": [
    "House and studio assigned to the two detached garden buildings based on the house's location nearest 13th Street. Eaves, entrance, material choices and gallery heights are approximate."
  ],
  "sources": [
    {
      "url": "https://qualla.com/c-m-russell-museum-complex/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Two-story clapboard house, one-room log studio, gabled roof with north skylight and museum."
    },
    {
      "url": "https://www.openstreetmap.org/way/459817759",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Cardinal gallery walls enclosing a roughly 77 by 90 m stepped envelope. Museum center about 61 m north of story marker. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/way/459817760",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Smaller stepped footprint approximately 15 m across. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/way/459817761",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "12 by 17 m east garden building. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    }
  ]
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "brick",
    "roughness": 0.83,
    "metallic": 0
  },
  "roof": {
    "slot": "roof",
    "graph": "metal_standing_seam",
    "roughness": 0.49,
    "metallic": 0.36
  },
  "trim": {
    "slot": "trim",
    "graph": "wood_plain",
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

  const frame=rgb('ebd9bd'),stone=rgb('b4a794'),brick=rgb('a26d4e'),glass=rgb('35505a'),green=rgb('4f6861'),wood=rgb('74503c');
  for(const [x,z,w,b,h,i] of [[-.49,-5,37.57,18.34,8.55,1],[-23,27.54,14.97,16.97,7.65,3],[7,-23,10.59,7.67,10.36,1],[3,12.58,16.77,5.71,9.64,0]]){
    box('wall',x,z,w,b,0,h,brick);
    box('roof',x,z,w+.33,b+.34,h-.21,h+.13,green);
    if(!d)continue;
    const [F,a]=walls(x,z,w,b)[i];
    band('trim',F,0,a,1.02,1.59,stone);
    const n=Math.ceil(a/3);
    for(let j=0;j<n;j++)sash(F,a*((j+.5)*2/n-1),2.14,1.27,h-3.12);
  }
  box('window',14,-33.26,2.94,8.38,0,12.41,glass);
  hip(out,'roof',14,-33.26,12.38,2.42,3.13,8.76,.11,8.65,green);
  // House and porch
  box('trim',40.86,27.58,5.69,8.36,0,7.11,frame);
  hip(out,'roof',40.86,27.58,7.05,3.76,6.19,8.81,.07,8.74,green);
  box('roof',40.86,36.72,5.89,1.26,3.26,3.63,green);
  for(const x of [35.48,39.13,42.71,46.16])box('trim',x,37.56,.11,.11,0,3.44,frame);
  // Log studio
  box('door',7.44,33.53,7.41,5.41,0,4.37,wood);
  hip(out,'roof',7.44,33.53,4.33,3.11,7.84,5.81,7.72,.09,rgb('5b4942'));
  box('window',7.44,31.04,3.61,1.66,5.15,7.1,glass);
  if(!d)return;
  for(const [F,a]of walls(40.86,27.58,5.69,8.36))for(let i=-1;i<=1;i++)for(const y of [1.24,4.32])sash(F,a*i*.64,y,.76,1.82);
  const front=facade([7.44,38.94],[1,0]);
  band('door',front,0,1.04,.15,3.36,rgb('452e23'));
  for(const u of [-4.4,4.4])sash(front,u,1.34,1.47,1.67);
  if(d>=2)for(let i=0;i<14;i++)for(const s of [-1,1])box('door',7.44,33.53+s*5.42,7.55,.07,.25+i*.28,.33+i*.28,rgb('583924'));
  if(d){box('roof',7.44,40.19,7.749,1.533,3.621,3.878,wood);for(let j=-2;j<=2;j++)box('door',7.44+j*3.44,41.393,.132,.128,0,3.729,wood);if(d>1)for(let k=0;k<14;k++)for(let s of [-1,1])box('door',7.44+s*7.409,33.53,.128,5.615,.317*k,.317*k+.287,k%2?wood:rgb('593d34'))}
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

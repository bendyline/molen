import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "scott_vrooman_house",
  "title": "Scott–Vrooman House",
  "anchor": [
    -88.9854415,
    40.4760178
  ],
  "heading": -2,
  "footprint": [
    19,
    27
  ],
  "description": "Italianate brick mansion with a broad arcaded north porch, pale stone columns, two side bays, deep bracketed cornices and a hipped slate roof.",
  "estimates": [
    "The named mansion on East Taylor Street is southeast of the street intersection and southwest of the story coordinate. Porches, bays, roof angles, timber details and brick hues are interpretive."
  ],
  "sources": [
    {
      "url": "https://qualla.com/scott-vrooman-house/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Built in 1869, then expanded by Arthur Pillsbury in 1900–1901."
    },
    {
      "url": "https://www.openstreetmap.org/way/996091083",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Named Vrooman Mansion footprint about 155 m west and 165 m south of the story point. The frontage on East Taylor Street runs slightly north of east. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://en.wikipedia.org/wiki/Scott%E2%80%93Vrooman_House",
      "license": "Published facts only. No images or text reproduced.",
      "facts": "North-facing porch and the expanded interior of the historic Illinois mansion."
    },
    {
      "url": "https://classicbnb.com/stays/vrooman-mansion/",
      "license": "Published facts only. No images or text reproduced.",
      "facts": "Architectural description of the round porches, sandstone columns and red and buff brickwork."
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
    "graph": "slate",
    "roughness": 0.83,
    "metallic": 0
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


export function build(out,d) {
  const buff=rgb('c19a77'),terra=rgb('9a4a37'),frame=rgb('f1dbc0'),glass=rgb('42565d'),slate=rgb('4c545b');
  const box=(s,x,z,w,b,y,h,c)=>abox(out,s,[x-w,y,z-b],[x+w,h,z+b],c);
  const band=(s,F,u,w,y,h,c,v=.12,t=-.06)=>fbox(out,s,F,u-w,u+w,y,h,t,v,c,{bottom:true});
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
  const cyl=(slot,x,z,y,h,r,c,n=10,R=r)=>lathe(out,slot,[x,z],[[y,r,r],[h,R,R]],n,c,{capBottom:true});

  box('foundation',-.88,1.59,7.64,11.99,0,.92,frame);
  box('wall',-.88,1.59,7.47,11.91,.72,8.31,buff);
  box('trim',-.88,1.59,7.83,12.25,8.04,8.44,frame);
  hip(out,'roof',-.88,1.59,8.36,4.16,8.19,12.61,.34,6.04,slate);
  box('wall',5.34,7.8,4.76,5.51,0,8.07,terra);
  hip(out,'roof',5.34,7.8,8.02,3.82,5.11,5.88,.24,1.15,slate);
  for(const x of [-6,3.44]){
    box('wall',x,5,.53,.78,8.1,12.32,terra);
    box('foundation',x,5,.66,.92,12.21,12.59,frame);
  }
  box('foundation',-1,-11.79,7.98,1.96,0,.85,frame);
  box('wall',-1,-11.81,7.96,1.91,4.41,5.44,terra);
  box('trim',-1,-11.82,8.14,2.05,5.32,5.61,frame);
  for(let j=-2;j<=2;j++){
    const x=-1+j*3.82;
    cyl('foundation',x,-13.21,.68,3.89,.29,frame,8);
    box('wall',x,-13.21,.41,.42,3.28,4.44,terra);
    if(d)box('trim',x,-13.21,.53,.51,3.12,3.44,frame);
    if(j===2)continue;
    const count=[3,7,17,39][d];
    for(let i=0;i<count;i++){
      const u=3.82*((i+.5)/count-.5), y=3.14+1.13*Math.sqrt(Math.max(0,1-u*u/3));
      box('wall',x+1.91+u,-13.21,1.91/count,.4,y,4.63,terra);
    }
  }
  box('door',-.93,-10.41,1.12,.24,.81,3.91,rgb('593423'));
  cyl('wall',-8.1,4.75,.03,7.72,2.2,buff,8);
  cyl('roof',-8.1,4.75,7.64,10.52,2.53,slate,8,.13);
  if(!d)return;
  for(const [F,a] of walls(-.88,1.59,7.47,11.91)){
    const n=a<8?4:6;
    for(let j=0;j<n;j++){
      const u=a*(2*(j+.5)/n-1);
      sash(F,u,1.52,.72,2.31,1);
      sash(F,u,5.7,.7,1.95,1);
      if(d>=2)for(const s of [-1,1])band('trim',F,u+s*.96,.14,7.68,8.22,frame,.53);
    }
  }
  for(let j=0;j<6;j++)box('foundation',-1,-13.93-j*.33,1.97,.17,0,.78-j*.127,frame);
  if(d===3)for(let j=0;j<39;j++)box('trim',-8.6+j*.395,-13.43,.063,.065,5.56,6.28,frame);
  if(d){box('trim',-1,-13.376,7.747,.188,6.385,6.533,terra);for(let j=-13;j<=13;j++)box('trim',-1+.592*j,-13.376,.093,.12,5.522,6.481,frame)}
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

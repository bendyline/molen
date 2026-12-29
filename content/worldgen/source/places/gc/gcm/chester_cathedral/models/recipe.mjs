import { abox, facade, fbox, rgb, quad4, opening } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "chester_cathedral",
  "title": "Chester Cathedral",
  "anchor": [
    -2.8904498,
    53.1918624
  ],
  "heading": -9,
  "footprint": [
    109,
    99
  ],
  "description": "Red sandstone cathedral framed by the long south transept, a pinnacled central tower, a lower eastern chapel and a square northern cloister.",
  "estimates": [
    "The cathedral lies northwest of the story point. Pinnacles, window patterns, colors and buttress intervals are stylized. Excludes detached bell tower and adjacent city blocks."
  ],
  "sources": [
    {
      "url": "https://qualla.com/chester-cathedral/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Red sandstone, contrasting transepts and cloister, Gothic windows."
    },
    {
      "url": "https://www.openstreetmap.org/way/294887206",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Church proper spans 109 m on an axis about nine degrees counterclockwise from east. Anchor at crossing near 30 m west and 96 m north of story. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/way/933617608",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "35 m crossing tower with 39 m corner projections on 933617606 and 933617607. Transept and nave parts 933617619 and 933617620 indicate 24 m roofline. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/way/933617612",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Five-metre cloister walk, flanked by the northern range 583359811. Eastern chapel on 933617615. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    }
  ]
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "stone_sandstone",
    "roughness": 0.83,
    "metallic": 0
  },
  "trim": {
    "slot": "trim",
    "graph": "stone_limestone",
    "roughness": 0.83,
    "metallic": 0
  },
  "roof": {
    "slot": "roof",
    "graph": "slate",
    "roughness": 0.83,
    "metallic": 0
  },
  "window": {
    "slot": "window",
    "graph": "window_grid",
    "roughness": 0.26,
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
  const stone=rgb('85493c'),pale=rgb('c38769'),glass=rgb('343e46'),slate=rgb('52616e');
  const box=(s,x,z,w,b,y,h,c)=>abox(out,s,[x-w,y,z-b],[x+w,h,z+b],c);
  const band=(s,F,u,w,y,h,c,v=.12,t=-.06)=>fbox(out,s,F,u-w,u+w,y,h,t,v,c,{bottom:true});
  const lancet=(F,u,y,w,h,n=1,head='pointed')=>opening(out,F,u,y,w,h,{
    head,glassSlot:'window',frameSlot:'trim',glass:glass,frame:pale,
    d:.116,frameWidth:d>=2?.24:0,frameDepth:.34,sill:d>=2,mullions:d>=2?n:0,transoms:d===3?1:0
  });
  function range(x,z,w,b,eave,rise,c,across=false){
    box('wall',x,z,w,b,0,eave,stone);
    const a=across?.14:w+.46, k=across?b+.46:.14;
    hip(out,'roof',x,z,eave-.06,rise,w+.46,b+.46,a,k,c,.24);
    if(across)box('trim',x,z,.19,k+.11,eave+rise-.21,eave+rise+.12,pale);
    else box('trim',x,z,a+.11,.19,eave+rise-.21,eave+rise+.12,pale);
  }

  range(-9.5,-.6,44.32,6.34,18.83,5.09,slate);
  range(-1.12,8,6.33,29.61,18.75,5.19,slate,true);
  range(-10,-.91,43.19,11.81,10.56,3.51,slate);
  range(-1.19,21.7,12.91,14.61,10.51,3.44,slate,true);
  range(44.4,-.86,9.53,4.73,12.12,3.93,slate);
  range(-21.9,-54.34,15,6.14,11.72,4.23,slate);
  range(-1.68,-35.16,5.82,13.41,9.84,3.12,slate,true);
  // Four roofed walks leave the cloister garden open.
  for(const s of [-1,1]){
    range(-25+s*15,-31,2.02,16.9,3.68,1.41,slate,true);
    range(-25,-31+s*14.5,13.15,2.49,3.82,1.38,slate);
    box('wall',-49,.94+s*9.5,4.75,5.21,0,11.61,stone);
    box('trim',-49,.94+s*9.5,4.87,5.33,11.51,12.21,pale);
  }
  box('wall',-1,-1,6.07,6.07,14,34.86,stone);
  for(const y of [23.9,32.68,34.42])box('trim',-1,-1,6.34,6.34,y,y+.42,pale);
  for(const x of [-6.72,4.72])for(const z of [-6.72,4.72]){
    box('wall',x,z,.84,.84,13.68,36.42,stone);
    hip(out,'trim',x,z,36.21,2.83,.94,.94,.085,.085,pale);
  }
  const west=facade([-53.82,-.6],[0,1]);
  band('door',west,0,2.08,.05,5.77,rgb('463327'),.18);
  lancet(west,0,7.19,7.58,11.11,4);
  lancet(facade([-1.12,37.61],[1,0]),0,4.85,7.02,12.36,3);
  if(!d)return;
  for(const [F] of walls(-1,-1,6.07,6.07)){
    for(const i of [-1,1])lancet(F,i*2.37,25.04,3.37,6.88,1);
    for(let j=-2;j<=2;j++)band('wall',F,j*2.32,.73,34.61,35.86,stone,.16,-.85);
  }
  for(const s of [-1,1]){
    const F=facade([-10,-.91+s*11.81],[s,0]);
    const U=facade([-9.5,-.6+s*6.34],[s,0]);
    for(let i=-7;i<=7;i++){
      const u=i*5.25;
      if(Math.abs(-10+s*u+1)<12)continue;
      lancet(F,u,2.15,2.86,6.69);
      lancet(U,u,14.53,2.4,3.68);
      band('wall',F,u+2.34,.49,0,10.21,stone,1.1);
      if(d===3)band('trim',F,u+2.34,.57,9.66,10.34,pale,1.21);
    }
    const transept=facade([-1.19+s*12.91,21.7],[0,-s]);
    for(let j=-2;j<=2;j++)lancet(transept,5.34*j,2.38,3.48,7.43,3);
    if(d>=2){
      const F=facade([-25+s*12.98,-31],[0,s]);
      for(let j=-4;j<=4;j++)lancet(F,j*2.61,.15,1.66,3,0,'round');
    }
  }


if(d>=2)for(let s of [-1,1])for(let j=-4;j<4;j++){
    const x=-10+4.681*(j+.5);
    box('trim',x,-.91+s*12.717,.31,.521,.292,10.371,stone);
    for(let y of [3.041,7.262,9.411])box('trim',x,-.91+s*12.717,.426,.619,y,y+.173,pale);
  }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

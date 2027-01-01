import { abox, facade, fbox, rgb, quad4, opening } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "stavanger_cathedral",
  "title": "Stavanger Cathedral",
  "anchor": [
    5.7333885,
    58.9695984
  ],
  "heading": 25,
  "footprint": [
    65,
    22
  ],
  "description": "Pale masonry basilica with a low Romanesque nave, a narrowed Gothic choir and two tall copper-roofed towers flanking the great east window.",
  "estimates": [
    "The tower and nave envelopes follow mapped heights. Roof pitches and patina, buttress spacing and stylized tracery are estimates."
  ],
  "sources": [
    {
      "url": "https://qualla.com/stavanger-cathedral/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "West vestibule, narrow eastern choir, twin eastern corner towers and a large Gothic window."
    },
    {
      "url": "https://www.openstreetmap.org/way/31763779",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Main footprint 65 m long with its axis 25 degrees clockwise from east. Recentered 13 m east and 21 m south from the story point. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/way/914603781",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "19 m tall nave and chancel spine, flanked by the 10 m high aisles on 914603778 and the 26 m towers on ways 914603786 and 914603787. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    }
  ]
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "stone_ashlar",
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
    "graph": "metal_standing_seam",
    "roughness": 0.49,
    "metallic": 0.36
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


export function build(out,d){
  const stone=rgb('d2cbbf'),pale=rgb('d4cbb4'),glass=rgb('34444e'),copper=rgb('5c766d'),slate=rgb('5d605b');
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

  range(-6.55,-.3,15.42,10.48,7.04,3.01,slate);
  range(-.49,0,31.4,5.93,12.45,6.47,slate);
  box('door',-31.99,0,.19,1.73,.02,4.1,rgb('543d2c'));
  for(const s of [-1,1]){
    const z=s*7.38;
    box('wall',29.51,z,3.57,3.47,0,20.15,stone);
    box('trim',29.51,z,3.72,3.62,19.37,20.34,pale);
    hip(out,'roof',29.51,z,20.22,4.67,4.01,3.99,.22,.22,copper);
    box('trim',29.51,z,.085,.085,24.74,26.3,pale);
    box('trim',29.51,z,.106,.53,25.69,25.83,pale);
    if(!d)continue;
    for(const [F] of walls(29.51,z,3.57,3.47)){
      for(const u of [-1.19,1.19])lancet(F,u,14.62,1.29,3.93,0);
      lancet(F,0,7.15,1.81,5.27);
      band('trim',F,0,3.53,13.12,13.38,pale,.26);
    }
    const side=facade([-6.55,s*10.48-.3],[s,0]);
    const upper=facade([-6.55,s*5.93],[s,0]);
    for(let j=-3;j<=3;j++){
      const u=j*4.23;
      lancet(side,u,1.9,1.42,3.88,0,'round');
      lancet(upper,u,10.15,1.25,1.94,0,'round');
      band('wall',side,u+1.88,.44,0,6.58,stone,.68);
    }
    for(let i=0;i<4;i++){
      const F=facade([17.31,s*5.93],[s,0]),u=(i-1.5)*4.12;
      lancet(F,u,3.52,2.31,7.33);
      band('trim',F,u+1.94,.41,0,10.31,pale,.78);
    }
  }
  const front=facade([30.91,0],[0,-1]),west=facade([-31.89,0],[0,1]);
  lancet(front,0,2.97,5.81,9.32,3);
    if(d)for(let j=-1;j<=1;j++){
      const F=facade([30.91,0],[0,-1]);
      band('trim',F,j*1.491,.129,2.906,11.58-1.88*Math.abs(j),pale,.469);
      if(d>=2)for(let k of [-1,1])lancet(F,j*1.51+.314*k,10.441-1.717*Math.abs(j),.386,1.047,0,'round');
    }
    if(d)for(let s of [-1,1]){
      const F=facade([33.08,s*7.38],[0,-1]);
      for(let k of [-1,1])band('trim',F,k*2.811,.238,.082,17.53,pale,.341);
      band('trim',F,0,3.689,5.351,5.769,pale,.452);
    }
  if(d){
    lancet(west,0,5.5,3.81,5.76,2,'round');
    for(let j=-2;j<=2;j++)band('trim',front,j*1.13,.076,3.19,8.02,pale,.41);
  }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

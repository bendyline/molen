import { abox, facade, fbox, lathe, rgb, quad4, opening } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "teruel_cathedral",
  "title": "Teruel Cathedral",
  "anchor": [
    -1.1072554,
    40.3438641
  ],
  "heading": -31,
  "footprint": [
    70,
    41
  ],
  "description": "Mudéjar cathedral in Teruel, with a glazed brick bell tower above a through-passage, a second octagonal lantern over the crossing and a layered south portal.",
  "estimates": [
    "The map outline combines the church with adjoining ranges. Roof pitches, crossing height, tiled motifs, aperture positions and arc profile are stylized. The quoted tower height is used for the complete silhouette."
  ],
  "sources": [
    {
      "url": "https://qualla.com/teruel-cathedral/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "The story describes three naves, glazed ceramic decoration, a barrel-vaulted passage, two octagonal lanterns and a semicircular southern portal."
    },
    {
      "url": "https://www.openstreetmap.org/way/228371109",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Cathedral and associated buildings span about 70 by 41 m on an axis 31 degrees counterclockwise from east. Western projection gives the tower end. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.hitocultural.com/en/catedral-de-teruel/",
      "license": "Published facts only. No images or text reproduced.",
      "facts": "Published height of the western brick tower is 32 m."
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
  "roof": {
    "slot": "roof",
    "graph": "tile_ceramic",
    "roughness": 0.83,
    "metallic": 0
  },
  "trim": {
    "slot": "trim",
    "graph": "tile_ceramic",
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


export function build(out,d){
  const stone=rgb('cc955c'),pale=rgb('e3c58d'),glass=rgb('354048'),tile=rgb('9d4e36'),green=rgb('96855b');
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

  range(-1,1.5,27.53,6.45,16.25,4.54,tile);
  range(-1,1.5,27.31,13.35,10.17,3.84,tile);
  range(11.24,1.5,6.62,18.13,15.21,4.22,tile,true);
  range(-1,-13.22,27.84,4.32,8.24,2.72,tile);
  range(2.38,18,24.02,4.18,8.61,2.3,tile);
  const tx=-32.6,tz=1.52;
  for(const s of [-1,1]){
    box('wall',tx+3.2*s,tz,1.06,4.18,0,6.57,stone);
    for(let j=0;j<5;j++){
      const u=.23+j*.43,h=6.09-2.1*(1-Math.sqrt(1-(u/2.21)**2));
      box('wall',tx+s*u,tz,.224,4.16,h,6.77,stone);
    }
  }
  box('wall',tx,tz,4.24,4.17,6.49,24.64,stone);
  for(const y of [7.34,14.32,18.91,23.71])
    box('trim',tx,tz,4.44,4.36,y,y+.47,pale);
  for(const [x,z,r,y,h] of [[tx,tz,3.65,24.55,28.58],[11.24,1.5,7.12,15.09,26.37]]){
    lathe(out,'wall',[x,z],[[y,r,r],[h,r,r]],8,stone,{rotation:Math.PI/8});
    lathe(out,'trim',[x,z],[[h-.72,r+.29,r+.29],[h-.23,r+.29,r+.29]],8,pale,{capBottom:true,rotation:Math.PI/8});
    lathe(out,'roof',[x,z],[[h-.13,r+.5,r+.5],[h+r*.94,.11,.11]],8,tile,{capBottom:true,rotation:Math.PI/8});
    if(d)for(let i=0;i<8;i++){
      const a=i*Math.PI/4,X=Math.cos(a),Z=Math.sin(a);
      const F=facade([x+r*.92388*X,z+r*.92388*Z],[Z,-X]);
      lancet(F,0,h-r*.74,r*.38,r*.57,1,'round');
      band('trim',F,0,r*.36,h-r*.84,h-r*.78,green,.16);
    }
  }
  const porch=facade([-4,22.21],[1,0]);
  box('wall',-4,22,5.54,.84,0,10.61,stone);
  hip(out,'roof',-4,22,10.54,3.98,5.92,1.14,.16,1.14,tile);
  opening(out,facade([-4,22.86],[1,0]),0,0,5.3,8.37,{head:'round',glassSlot:'door',glass:rgb('593723'),frame:pale,frameWidth:d?.63:0,frameDepth:.61,d:.12});
  if(!d)return;
  for(const [F,a] of walls(tx,tz,4.24,4.17)){
    for(const u of [-1.859,0,1.859])lancet(F,u,19.72,1.328,3.121,0,'round');
    for(const y of [8.24,12.08,15.24,17.89,23.23])band('trim',F,0,a-.18,y,y+.34,green,.19);
    if(d>=2)for(let j=-4;j<=4;j++)for(let k=0;k<4;k++){
      const x=j*.78,y=9.21+k*.73+(Math.abs(j)%2)*.33;
      band('trim',F,x,.218,y,y+.39,(j+k)%2?green:pale,.196);
      if(d===3)band('trim',F,x,.119,y+.09,y+.3,(j+k)%2?pale:green,.26);
    }
  }
  for(const s of [-1,1]){
    band('trim',porch,4.48*s,.42,.12,10.5,pale,1.23,.44);
    for(let j=-3;j<=3;j++){
      lancet(facade([-1,1.5+s*6.45],[s,0]),j*6.96,13.25,1.75,2.64,0,'round');
      lancet(facade([2.38,18+s*4.18],[s,0]),j*6.69,2.17,2.11,4.25,1,'round');
    }
  }


if(d>=2)for(let [F,u] of walls(tx,tz,4.24,4.17)){
      for(let i=-5;i<=5;i++)for(let j of [15.737,17.121,22.96])band('trim',F,i*.666,.197,j,j+.418,(i%2)?pale:tile,.319);
    }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

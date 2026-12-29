import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "parsurameswara_temple",
  "title": "Parsurameswara Temple",
  "anchor": [
    85.8391032,
    20.2431527
  ],
  "heading": 90,
  "footprint": [
    8,
    17
  ],
  "description": "Parsurameswara Temple — Kalingan shrine with curving ribbed sanctum and two-step jagamohana roof.",
  "estimates": [
    "Facade details, minor projections, roof pitches and unsurveyed heights are interpretive. Point-based placement. Plan size and heading are estimates unless described above."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/parsurameswara-temple-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Kalingan shrine with a two-tier jagamohana and a 40.25-foot sanctum."
    },
    {
      "url": "https://www.openstreetmap.org/node/7403431290",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Parsurameswara Temple attraction node in the Qualla Protomaps z15 archive, sequence 123645, dated 2026-10-21, individual revision unavailable. The rounded story location is about 1.6 km away."
    }
  ],
  "wikidata": "Q7140073"
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "stone_ashlar",
    "roughness": 0.83,
    "metallic": 0
  },
  "window": {
    "slot": "window",
    "graph": "window_grid",
    "roughness": 0.26,
    "metallic": 0
  },
  "roof": {
    "slot": "roof",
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
  "door": {
    "slot": "door",
    "graph": "wood_vertical",
    "roughness": 0.83,
    "metallic": 0
  },
  "foundation": {
    "slot": "foundation",
    "graph": "stone_granite",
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
  function roundel(F,u,y,r,depth,c,slot='trim'){
    const n=[8,12,20,28][d],ring=v=>Array.from({length:n},(_,i)=>{
      const a=i*2*Math.PI/n;
      return F.P(u+r*Math.cos(a),y+r*Math.sin(a),v);
    });
    const front=ring(depth),back=ring(-.04);
    fan(out,slot,front,c);
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      quad4(out,slot,front[i],back[i],back[j],front[j],c);
    }
    fan(out,slot,back.reverse(),c);
  }
  const shade=rgb('363434'),light=rgb('ebd9b4'),gold=rgb('e3ad45'),stone=rgb('8b715a'),glass=rgb('3c5362'),slate=rgb('464e59'),tile=rgb('ad573c'),wood=rgb('63432d'),ivory=rgb('eee4d2');
  const n=[6,10,16,24][d];
  function column(x,z,y,h,r,c=stone){
    cyl('wall',x,z,y,h,r,c,n,r*.86);
    if(d){
      cyl('trim',x,z,y,y+r*.56,r*1.22,c,n);
      cyl('trim',x,z,h-r*.76,h+.15*r,r*1.31,c,n);
    }
  }
  function cap(x,z,y,r,h,c){
    lathe(out,'roof',[x,z],[[y,r,r],[y+.5*h,r*.88,r*.88],[y+.82*h,r*.59,r*.59],[y+h,.07,.07]],n,c,{capBottom:true});
  }
  function windowBay(F,u,y,w,h,arched=true,c=light){
    if(arched)arch(F,u,y,w,h,glass);
    else band('window',F,u,w,y,y+h,glass);
    if(d>=2){
      band('trim',F,u,w+.11,y-.15,y+.03,c,.23);
      band('trim',F,u,.055,y,y+h-.11,c,.19);
      if(d===3)band('trim',F,u,w+.02,y+h*.45,y+h*.45+.086,c,.21);
    }
  }
  const radial=(x,z,r,a)=>facade([x+r*Math.sin(a),z+r*Math.cos(a)],[Math.cos(a),-Math.sin(a)]);

  const w=4, b=8.5;
const c=rgb("745c4c");box('wall',0,3.2,3.81,5.08,0,3.18,c);for(let i=0;i<2;i++)hip(out,'roof',0,3.2,3.15+i*.94,.84,4-i*.83,5.34-i*.81,2.89-i*.83,4.39-i*.82,c);
for(let j=0;j<10;j++){let x=3.05-Math.pow(j/9,2)*1.86;box('wall',0,-4.73,x,x,1.07*j,1.07*j+1.11,c);if(d)box('trim',0,-4.73,x+.12,x+.12,j*1.07+.16,j*1.07+.31,stone)}
cyl('trim',0,-4.73,10.6,11.66,1.73,stone,n);cap(0,-4.73,11.61,.7,.76,c);if(d)for(let [F,u] of walls(0,3.2,3.81,5.08))for(let j=-2;j<=2;j++)band('trim',F,j*u*.38,.19,.2,3.21,stone,.17);if(d)arch(walls(0,3.2,3.81,5.08)[0][0],0,.12,.78,2.51,shade,'door',.26);


if(d>=2)for(let j=0;j<10;j++){
    let x=3.05-Math.pow(j/9,2)*1.86;
    for(let [F]of walls(0,-4.73,x,x))for(let s of [-1,0,1]){
      band('wall',F,s*x*.687,x*.137,1.07*j+.311,1.07*j+1.047,c,.24);
      band('trim',F,s*x*.687,x*.151,1.07*j+.496,1.07*j+.588,stone,.273);
    }
  }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

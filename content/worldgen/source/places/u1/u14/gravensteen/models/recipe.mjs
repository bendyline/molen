import { abox, quad4, facade, wallFace, fbox, lathe, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "gravensteen",
  "title": "Gravensteen",
  "anchor": [
    3.7206703,
    51.057213
  ],
  "heading": 9,
  "footprint": [
    94,
    80
  ],
  "description": "Ghent’s stone castle, with a high rectangular keep, adjoining slate-roofed halls, projecting round turrets and an eastern gate passage inside a curved crenellated curtain.",
  "estimates": [
    "Enclosure approximated from the park and moat edges. Turret spacing and roof pitches are illustrative. The adjoining waterways remain part of the map."
  ],
  "sources": [
    {
      "url": "https://qualla.com/gravensteen/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "The Gravensteen story focuses on the restored medieval castle and its battlements."
    },
    {
      "url": "https://www.openstreetmap.org/way/902368025",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Long 30 m high keep, turned approximately nine degrees clockwise from north. Flanking ranges and corner turrets on ways 902368024 and 902368021 through 902368023. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/way/493778671",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Gate complex near the southeastern end of the enclosure. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/way/132792181",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Inner lawn and the park boundary on 411098360 help constrain the curving curtain near the channel. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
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
    "graph": "slate",
    "roughness": 0.83,
    "metallic": 0
  },
  "window": {
    "slot": "window",
    "graph": "window_punched",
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
  const stone=rgb('a8997f'),cap=rgb('c9b99b'),dark=rgb('342e27'),slate=rgb('494f58');
  const box=(s,x,z,w,b,y,h,c)=>abox(out,s,[x-w,y,z-b],[x+w,h,z+b],c);
  const band=(s,F,u,w,y,h,c,v=.12,t=-.06)=>fbox(out,s,F,u-w,u+w,y,h,t,v,c,{bottom:true});
  const arc=(F,u,y,w,h,c)=>fbox(out,'window',F,u-w,u+w,y,y+h,-.13,.13,c,{bottom:true});
  function curtain(path,H,t,step=2.46){
    for(let j=0;j<path.length;j++){
      const F=wallFace(path[(j+1)%path.length],path[j]),L=F.length;
      const rail=(slot,a,b,y,h,c,v)=>fbox(out,slot,F,a,b,y,h,-v,v,c,{bottom:true});
      rail('wall',-.68,L+.68,0,H,stone,t);
      if(!d)continue;
      rail('trim',-.48,L+.48,H-.56,H-.17,cap,t+.16);
      const n=Math.max(1,Math.round(L/(step*(d===1?1.68:1))));
      for(let i=0;i<n;i++){
        const u=L*(i+.5)/n,r=L*.25/n;
        rail('wall',u-r,u+r,H-.12,H+1.07,i%5===1?cap:stone,t-.064);
        if(d>=2 && i%3===1)fbox(out,'window',F,u-.16,u+.16,H-2.31,H-1.26,t-.18,t+.08,dark,{bottom:true});
      }
    }
  }
  function square(x,z,w,b,h){
    box('wall',x,z,w,b,0,h,stone);
    box('trim',x,z,w+.21,b+.21,h-.6,h-.18,cap);
    if(!d)return;
    for(const [F,a] of walls(x,z,w,b)){
      arc(F,0,h-3.39,.26,1.4,dark);
      const n=d===1?2:4;
      for(let i=0;i<n;i++){
        const u=((i+.5)*2/n-1)*a;
        band('wall',F,u,a*.63/n,h-.13,h+1.27,stone,.068,-.87);
        if(d>=3)band('trim',F,u,a*.69/n,h+1.18,h+1.36,cap,.147,-.95);
      }
    }
  }

  const ring=[[-39,-9],[-31,-22],[-16,-30],[4,-33],[19,-29],[30,-18],[35,-3],[35,15],[30,26],[12,32],[-8,36],[-23,34],[-35,24],[-40,9]];
  curtain(ring,9.34,1.14,2.23);
  for(const [j,[x,z]] of ring.entries()){
    const n=d===0?7:10+2*d,r=3.26;
    lathe(out,'wall',[x,z],[[0,2.74,2.74],[7.38,r,r],[11.6,r,r]],n,stone);
    if(d)lathe(out,'trim',[x,z],[[10.71,3.44,3.44],[11.16,3.44,3.44]],n,cap,{capBottom:true});
    if(d>=2)for(let i=0;i<9;i++){
      const a=i*Math.PI*2/9,X=Math.cos(a),Z=Math.sin(a);
      const F=facade([x+r*X,z+r*Z],[Z,-X]);
      band('wall',F,0,.63,11.47,12.61,stone,.09,-.74);
      if((i+j)%2===0)arc(F,0,7.81,.19,1.49,dark);
    }
  }
  square(3.62,6.56,7.25,15.72,29.54);
  box('wall',-11.94,1.5,8.42,10.61,0,14.75,stone);
  hip(out,'roof',-11.94,1.5,14.64,6.03,8.83,11.1,.19,11.1,slate);
  box('wall',12.6,-1,3.69,8.8,0,15.42,stone);
  hip(out,'roof',12.6,-1,15.34,4.66,4.1,9.22,.14,9.22,slate);
  for(const [x,z,h] of [[16.8,-8,23.6],[17.64,6.4,23.6],[-12,36,19.4]]){
    lathe(out,'wall',[x,z],[[0,2.25,2.25],[h,2.25,2.25]],8,stone);
    lathe(out,'roof',[x,z],[[h-.09,2.76,2.76],[h+4.4,.12,.12]],8,slate,{capBottom:true});
  }
  square(35,21,7.72,5.08,18.9);
  hip(out,'roof',35,21,18.81,5.22,7.22,4.59,5.08,.14,slate);
  box('wall',46,22,4,3.44,0,12.06,stone);
  box('door',50,22,.18,1.77,.04,6.61,rgb('a8a383'));
  if(d>=2)for(const [F,a] of walls(3.62,6.56,7.25,15.72)){
    for(let y of [13.13,18.22,23.14]){
      band('trim',F,0,a,y-.4,y-.14,cap,.27);
      for(let u=-a+1.91;u<a-1;u+=3.87) {
        arc(F,u,y,.74,2.54,dark);
        band('trim',F,u,.094,y,y+2.56,cap,.22);
        if(d===3)band('trim',F,u,.88,y+2.46,y+2.86,cap,.23);
      }
    }
  }
  if(d>1)for(let j=0;j<3;j++){const y=.29+j*2.017;box('door',50.231,22,.069,1.689,y,y+.111,dark);for(let s of [-1,1])for(let k=-14;k<=14;k++){box('door',50.244+s*.021,22+s*k*.091,.048,.053,y+.967+k*.051,y+1.11+k*.051,dark);if(k%4===0)box('door',50.308,22+s*k*.091,.064,.071,y+.99+k*.051,y+1.107+k*.051,rgb('6e6152'))}}
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "dieng_temples",
  "title": "Dieng Temples",
  "anchor": [
    109.9068732,
    -7.2052487
  ],
  "heading": 90,
  "footprint": [
    62,
    17
  ],
  "description": "Dieng Temples — the five mapped Arjuna-group sanctuaries with stepped stone towers and lower Semar hall.",
  "estimates": [
    "Five shrines in the Arjuna group of the eight surviving temples. Relative spacing and opposing alignment derive from OSM. Wall setbacks, stepped crowns and heights are illustrative. Point-based placement. Plan size and heading are estimates unless described above."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/dieng-temples-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Eight surviving Hindu temples from the 7th-8th century stand on a misty volcanic plateau in Central Java - the oldest stone structures in the region, named by local villagers after Mahabharata characters because no one remembered who actually built them."
    },
    {
      "url": "https://www.openstreetmap.org/way/637573002",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Candi Arjuna archaeological site. Qualla Protomaps z15 archive sequence 123645 on 2026-10-21. East/south -9, 114 m relative to 109.907 E, 7.204 S. Individual revision unavailable."
    },
    {
      "url": "https://www.openstreetmap.org/way/637573003",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Candi Semar archaeological site. Qualla Protomaps z15 archive sequence 123645 on 2026-10-21. East/south -19, 113 m relative to 109.907 E, 7.204 S. Individual revision unavailable."
    },
    {
      "url": "https://www.openstreetmap.org/way/637573006",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Candi Srikandi archaeological site. Qualla Protomaps z15 archive sequence 123645 on 2026-10-21. East/south -13, 141 m relative to 109.907 E, 7.204 S. Individual revision unavailable."
    },
    {
      "url": "https://www.openstreetmap.org/way/637573004",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Candi Puntadewa archaeological site. Qualla Protomaps z15 archive sequence 123645 on 2026-10-21. East/south -13, 152 m relative to 109.907 E, 7.204 S. Individual revision unavailable."
    },
    {
      "url": "https://www.openstreetmap.org/way/637573007",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Candi Sembadra archaeological site. Qualla Protomaps z15 archive sequence 123645 on 2026-10-21. East/south -13, 166 m relative to 109.907 E, 7.204 S. Individual revision unavailable."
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
  "window": {
    "slot": "window",
    "graph": "window_grid",
    "roughness": 0.26,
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
  const shade=rgb('363434'),light=rgb('ebd9b4'),gold=rgb('e3ad45'),stone=rgb('baa487'),glass=rgb('3c5362'),slate=rgb('464e59'),tile=rgb('ad573c'),wood=rgb('63432d'),ivory=rgb('eee4d2');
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

  const w=31, b=8.5;
const c=rgb('716c60');
for(let [x,z,count,height] of [[-25,-5,4,4.41],[2,-1,3,4.11],[13,-1,4,4.98],[27,-1,3,4.73]]){
 box('wall',x,z,3.22,3.36,0,height,c);
      for(let y of [.29,height-.84,height-.403])box('trim',x,z,3.411,3.532,y,y+.281,c);
      if(d)for(let s of [-1,1]){
         box('wall',x+s*1.223,z+3.543,.251,.416,1.099,3.843,c);
         box('trim',x+s*1.223,z+3.606,.333,.451,3.647,4.061,c);
      }
      if(d>1)for(let j=0;j<8;j++)box('trim',x,z,3.291,3.421,.444+j*.379,.798+j*.379,rgb(j%2?'858175':'7e7a71'));
 for(let j=0;j<count;j++){
   let r=3.71-j*.71;
   hip(out,'wall',x,z,height+.04+1.25*j,1.3,r,r,r-.87,r-.87,c);
   box('trim',x,z,r+.11,r+.12,height-.02+1.25*j,height+.28+1.25*j,stone);
 }
 if(d)for(let j=0;j<6;j++)box('foundation',x,z+5.83-.46*j,1.28,.31,0,.26+j*.24,stone);
 if(d)arch(walls(x,z,3.22,3.36)[0][0],0,1.4,.81,2.64,shade);
}
box('wall',-26,5,4.1,2.31,0,3.22,c);
hip(out,'wall',-26,5,3.26,2,4.38,2.57,3.4,.19,c);
if(d)arch(walls(-26,5,4.1,2.31)[1][0],0,.15,.81,2.64,shade);
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

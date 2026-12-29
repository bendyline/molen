import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "christ_the_king_almada",
  "title": "Christ the King (Almada)",
  "anchor": [
    -9.1713314,
    38.6785482
  ],
  "heading": 180,
  "footprint": [
    31,
    25
  ],
  "description": "Christ the King (Almada) — trapezoidal concrete pedestal with four tall arch openings and the outstretched robed figure above.",
  "estimates": [
    "Robe, outstretched arms and head are a simplified distant silhouette. The four compass-point arches are stepped to maintain solid profiles. Point-based placement. Plan size and heading are estimates unless described above."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/christ-the-king-almada-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "The 82 m trapezoidal pedestal opens through four arches. With the statue the height reaches about 110 m."
    },
    {
      "url": "https://www.openstreetmap.org/way/87891338",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Site control, projected east/south limits 5, 7, 5, 7 m from story point. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    },
    {
      "url": "https://www.openstreetmap.org/node/2455565916",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "place_of_worship control at east/south bounds 5, 11, 5, 11 m. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    }
  ],
  "wikidata": "Q805446"
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "concrete_plain",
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

  const w=15.5, b=12.5;
const c=rgb('a29d89');
for(let s of [-1,1])for(let t of [-1,1])hip(out,'wall',s*7.4,t*7.4,.17,76,5.3,5.3,3.22,3.22,c,.17);
for(let i=0;i<4;i++){let a=i*Math.PI/2,F=radial(0,0,7.55,a);const m=[6,17,35,72][d];
     for(let j=0;j<m;j++)for(let s of [-1,1]){
       const u=(j+.5)/m;
       band('wall',F,s*u*4.463,2.257/m,68.284+4.289*Math.sqrt(1-u*u),77,c,3.04,-2.98);
     }}
box('wall',0,0,10.73,10.73,75.81,81,c);box('trim',0,0,11.4,11.4,80.9,82,c);
lathe(out,'wall',[0,0],[[82,4.62,3.1],[90,3.4,2.84],[99,4.2,2.72],[103,4.5,2.23],[104,1.9,1.8]],n,ivory,{capBottom:true});
cyl('wall',0,.1,103.88,106,1.58,ivory,n);lathe(out,'wall',[0,.44],[[105,1.15,1.22],[107,1.87,1.86],[109.4,1.55,1.72],[110,.81,.78]],n,ivory,{capBottom:true});
for(let s of [-1,1]){hip(out,'wall',7.8*s,0,98.2,4.49,3.65,1.12,5.1,1.82,ivory);box('wall',s*12.81,.27,2.2,.94,100.4,102.63,ivory)}
if(d)for(let i=0;i<12;i++)band('wall',radial(0,0,3,i*Math.PI/6),0,.08,82,90,ivory,.3,-.91);
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

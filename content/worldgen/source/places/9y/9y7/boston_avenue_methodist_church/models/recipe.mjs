import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "boston_avenue_methodist_church",
  "title": "Boston Avenue Methodist Church",
  "anchor": [
    -95.9843661,
    36.1438621
  ],
  "heading": -2,
  "footprint": [
    110,
    58
  ],
  "description": "Boston Avenue Methodist Church — Art Deco tower between the rounded sanctuary and the stepped classroom block.",
  "estimates": [
    "Facade details, minor projections, roof pitches and unsurveyed heights are interpretive. Approximate plan and orientation informed by the mapped outline."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/boston-avenue-methodist-church-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Tulsa's Boston Avenue Methodist Church, a 1929 Art Deco masterpiece crowned with praying hands, is still the subject of a friendly dispute between an art teacher and the star pupil who became a famous architect."
    },
    {
      "url": "https://www.openstreetmap.org/way/60965504",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Building control, projected east/south limits -48, -25, 62, 32 m from story point. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    }
  ],
  "wikidata": "Q4947741"
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "stone_limestone",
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
  const shade=rgb('363434'),light=rgb('bdb5a8'),gold=rgb('e3ad45'),stone=rgb('baa487'),glass=rgb('36424a'),slate=rgb('464e59'),tile=rgb('ad573c'),wood=rgb('63432d'),ivory=rgb('eee4d2');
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

  const w=55, b=29;
  cyl('wall',-26,0,0,22,27,light,n*2);
  cyl('roof',-26,0,21.95,27,27.51,slate,n*2,18.8);
  box('wall',27,-4,25,16,0,17,stone);
  box('wall',11,2,16,14,0,23,light);
  for(let j=0;j<4;j++)box('wall',4,9,10-j*1.287,10-j*1.287,20+j*11,33+j*11,light);
  for(let j=-2;j<=2;j++){
    let h=68.58-2*Math.abs(j);
    box('trim',4+j*2.4,14,.64,1.1,30,h,ivory);
  }
  if(d){
    for(let j=0;j<22;j++){
      let F=radial(-26,0,26.91,j*Math.PI/11);
      band('window',F,0,1.53,5.6,20.8,glass,.31);
      if(d>1)band('trim',F,0,.16,4,22,light,.48);
    }
    for(let j=0;j<3;j++)for(let i=0;i<10;i++)windowBay(walls(27,-4,25,16)[1][0],(i-4.5)*4.6,j*5+1,1.34,3.43,false);
    for(let j=0;j<3;j++)for(let [F] of walls(4,9,10-j*1.65,10-j*1.65))for(let i=-2;i<=2;i++)band('window',F,i*2,.71,23+j*11,31.6+j*11,glass);
  }


if(d)for(let j=0;j<4;j++){
      const R=10-j*1.287;
      for(let [F]of walls(4,9,R,R)){
        for(let s of [-1,1]){
          band('window',F,s*3.59,1.117,21+j*11,32.893+j*11,glass,.174);
          band('trim',F,s*5.091,.323,20.311+j*11,33.067+j*11,ivory,.392);
          if(d>1)for(let k=-1;k<=1;k++)band('trim',F,s*3.59+k*.691,.065,21.031+j*11,33.128+j*11,light,.274);
        }
      }
    }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

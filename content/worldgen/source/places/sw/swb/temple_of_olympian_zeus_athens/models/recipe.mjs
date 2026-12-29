import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "temple_of_olympian_zeus_athens",
  "title": "Temple of Olympian Zeus, Athens",
  "anchor": [
    23.733112,
    37.9693992
  ],
  "heading": -9,
  "footprint": [
    108,
    41
  ],
  "description": "Temple of Olympian Zeus, Athens — ruins with fifteen surviving Corinthian columns, fallen drums and a broken entablature.",
  "estimates": [
    "Facade details, minor projections, roof pitches and unsurveyed heights are interpretive. Point-based placement. Plan size and heading are estimates unless described above."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/temple-of-olympian-zeus-athens-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "The colossal temple in the heart of Athens that took 638 years to build, was the largest in Greece, and now stands as 16 surviving columns from the original 104."
    },
    {
      "url": "https://www.openstreetmap.org/way/63774123",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Site control, projected east/south limits 3, -3, 3, -3 m from story point. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    }
  ],
  "wikidata": "Q1123019"
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "stone_marble",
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
  const shade=rgb('363434'),light=rgb('ddc9ab'),gold=rgb('e3ad45'),stone=rgb('baa487'),glass=rgb('3c5362'),slate=rgb('464e59'),tile=rgb('ad573c'),wood=rgb('63432d'),ivory=rgb('bda689');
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

  const w=54, b=20.5;
  box('foundation',0,0,w,b,0,.63,stone);
  box('wall',0,0,w-.76,b-.76,.58,1,light);
  for(let [x,z] of [[49,17],[49,12],[49,7],[49,2],[49,-3],[49,-8],[44,17],[44,12],[44,7],[44,2],[39,17],[39,12],[34,17],[-14,17],[-19,17]]){
    column(x,z,1,18,1,ivory);
    if(d>=2){
      const count=d===2?9:16;
      for(let k=0;k<count;k++){
        const a=k*2*Math.PI/count;
        const F=radial(x,z,.885,a);
        band('trim',F,0,.088,1.663,16.842,ivory,.131,-.134);
        cyl('trim',x+.954*Math.sin(a),z+.954*Math.cos(a),16.255,17.867,.074,light,6,.177);
      }
    }
    if(d)box('trim',x,z,1.48,1.48,17.92,18.37,light);
  }
  box('trim',49,4.5,1.39,13.9,17.97,20.4,ivory);
  box('trim',40.7,17,8,1.37,18,20.37,light);
  for(let j=0;j<14;j++){
    let r=.93-.011*j;
    box('wall',-23+j*.23,15-1.09*j,r,.49,1,1+r*1.83,light);
  }


if(d){
    box('trim',49,4.5,1.55,13.935,19.813,20.062,light);
    box('trim',40.7,17,8.063,1.519,19.813,20.062,ivory);
  }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

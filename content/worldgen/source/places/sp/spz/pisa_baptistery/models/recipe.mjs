import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "pisa_baptistery",
  "title": "Pisa Baptistery",
  "anchor": [
    10.3942,
    43.723252
  ],
  "heading": 0,
  "footprint": [
    34.13,
    34.13
  ],
  "description": "Pisa Baptistery — marble drum, two tiers of arcades and a rounded dome with a conical crown.",
  "estimates": [
    "Facade details, minor projections, roof pitches and unsurveyed heights are interpretive. Point-based placement. Plan size and heading are estimates unless described above."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/pisa-baptistery-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "The largest baptistery in Italy took over 200 years to build, transitioning from Romanesque to Gothic, and houses the pulpit that many scholars consider the starting point of Renaissance sculpture."
    },
    {
      "url": "https://www.openstreetmap.org/way/22945162",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Site control, projected east/south limits 0, 2, 0, 2 m from story point. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    }
  ],
  "wikidata": "Q1278477"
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
    "graph": "tile_ceramic",
    "roughness": 0.83,
    "metallic": 0
  },
  "trim": {
    "slot": "trim",
    "graph": "stone_marble",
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
  const shade=rgb('363434'),light=rgb('e8e3d9'),gold=rgb('e3ad45'),stone=rgb('baa487'),glass=rgb('3c5362'),slate=rgb('464e59'),tile=rgb('555452'),wood=rgb('63432d'),ivory=rgb('eee4d2');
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

  const w=17.065, b=17.065;
  const N=2*n;
  cyl('wall',0,0,0,31,16.44,ivory,N);
  for(let y of [12.1,22,30])cyl('trim',0,0,y,y+.79,17.1,light,N);
  lathe(out,'roof',[0,0],[[30.71,16.52,16.52],[37,15.4,15.4],[42,12.4,12.4],[46,8.42,8.42],[47.9,4.84,4.84],[52.8,2.565,2.565]],N,tile,{capBottom:true});
  cyl('trim',0,0,52.6,54.86,.96,light,n,.22);
  if(d)for(let j=0;j<24;j++){
    const a=j*Math.PI/12,F=radial(0,0,16.34,a);
    arch(F,0,13.4,1.48,8.12,shade,'door',.22);
    if(j%2===0)arch(F,0,.33,2.76,10.8,j%6===0?wood:stone,'door',.24);
    if(d>1){
      const x=16.62*Math.sin(a),z=16.62*Math.cos(a);
      cyl('trim',x,z,21.87,29.5,.6,ivory,n,.13);
      arch(F,0,24,.97,4.41,glass,'window',.24);
      for(let s of [-1,1])band('trim',F,s*1.53,.21,12.8,19.2,light,.44);
    }
  }


if(d){
      cyl('trim',0,0,47.517,47.964,5.021,ivory,N);
      for(let j=0;j<12;j++){
        const a=Math.PI*j/6;
        const stages=[[31.016,16.47],[37,15.5],[42,12.5],[46,8.529],[47.994,4.943],[52.757,2.714]];
        for(let k=0;k+1<stages.length;k++){
          const [y1,r1]=stages[k],[y2,r2]=stages[k+1],m=d===1?1:d===2?7:19;
          for(let i=0;i<m;i++){
            const R=r1+(r2-r1)*(i+.5)/m;
            box('trim',R*Math.sin(a),R*Math.cos(a),.173,.172,y1+i*(y2-y1)/m,y1+(i+1.037)*(y2-y1)/m,ivory);
          }
        }
      }
      if(d>1)for(let j=0;j<24;j++){
         const a=Math.PI*(j+.5)/12;
         cyl('trim',16.47*Math.sin(a),16.47*Math.cos(a),21.372,28.411,.392,ivory,8,.054);
      }
    }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

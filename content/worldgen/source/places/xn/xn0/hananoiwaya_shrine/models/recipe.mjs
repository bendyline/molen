import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "hananoiwaya_shrine",
  "title": "Hananoiwaya Shrine",
  "anchor": [
    136.0933836,
    33.8798293
  ],
  "heading": 317,
  "footprint": [
    80,
    37
  ],
  "description": "Hananoiwaya Shrine — 45 m sacred rock face with a recessed dark opening at its foot.",
  "estimates": [
    "Facade details, minor projections, roof pitches and unsurveyed heights are interpretive. Point-based placement. Plan size and heading are estimates unless described above."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/hananoiwaya-shrine-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "The shrine is a natural 45 by 80 m cliff. Its opening is approximately 6 m tall and 2.5 m wide."
    },
    {
      "url": "https://www.openstreetmap.org/node/3504996107",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Site control, projected east/south limits -20, 19, -20, 19 m from story point. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    }
  ]
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "stone_granite",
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

  const w=40, b=18.5;
const rock=rgb("aba69a");for(let i=0;i<10;i++){let x=i*7.4-33.3,z=Math.sin(i*.77)*2.81,h=44.53-Math.abs(i-5)*2.86+1.781*Math.sin(1.62*i);hip(out,'wall',x,z,.19,h,7.3,16,3.61,9,rock,.19);if(d)for(let j=0;j<4;j++){let y=.21+j*6.73;hip(out,'wall',x+Math.cos(i+j),z+9-j,y,12.7,4.67,7.47,2.7,2.3,rgb(j%2?'a39e92':'bcb5a8'))}}
hip(out,'wall',0,13.4,.12,7.32,4.86,4.98,2.81,4.42,rock,.12);
arch(facade([0,17.57],[1,0]),0,.1,1.26,6,shade,'door',1.35);


if(d){
      for(let i=0;i<23;i++){
        const x=3.18*i-34.98,H=34.936-.41*Math.abs(x)+4.779*Math.sin(i*2.611),z=6.36+Math.sin(i*.44)*2.17;
        lathe(out,'wall',[x,z],[[.04,4.331,8.671],[H*.57,4.087,7.73],[H*.924,3.41,6.762],[H,2.121,4.332]],d>1?12:6,rgb(i%3===1?'a19d92':'b2ac9d'),{capBottom:true,capTop:true});
        if(d>1)for(let j=0;j<6;j++){
          const y=2.441+j*H*.14;
          hip(out,'wall',x+.542*Math.cos(j),z+5.782,y,4.118,1.654,2.463,1.091,1.987,j%2?rock:rgb('aaa393'));
        }
      }
    }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

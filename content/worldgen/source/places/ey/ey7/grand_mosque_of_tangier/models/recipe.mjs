import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "grand_mosque_of_tangier",
  "title": "Grand Mosque of Tangier",
  "anchor": [
    -5.80944,
    35.78556
  ],
  "heading": 29,
  "footprint": [
    38,
    43
  ],
  "description": "Grand Mosque of Tangier — historic medina mosque with a green square minaret, courtyard and pitched tile aisles.",
  "estimates": [
    "Facade details, minor projections, roof pitches and unsurveyed heights are interpretive. Point-based placement. Plan size and heading are estimates unless described above."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/grand-mosque-of-tangier-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Built on a site that has held a Roman temple to Hercules, a 5th-century church, a medieval mosque, and a Portuguese cathedral, the Grand Mosque of Tangier is a palimpsest of every civilization that has claimed this strategic city."
    },
    {
      "url": "https://en.wikipedia.org/wiki/Grand_Mosque_of_Tangier",
      "license": "CC BY-SA 4.0, coordinates only",
      "facts": "Historic medina site. Qualla marker appears to locate a different mosque."
    }
  ]
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "plaster_lime",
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
    "graph": "tile_glazed",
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

  const w=19, b=21.5;
  const green=rgb('2f6255');
  for(let s of [-1,1])for(let j=0;j<2;j++){
    let x=s*(9.7+j*6.13);
    box('wall',x,0,3.11,b,0,8,ivory);
    hip(out,'roof',x,0,8,2.64,3.23,b+.15,.12,b-.22,green);
    if(j===0)box('wall',0,s*15,6.81,6.54,0,7.85,ivory);
    if(j===0)hip(out,'roof',0,s*15,7.85,2.5,7.1,6.77,1.4,.12,green);
  }
  const x=-15,z=17;
  box('wall',x,z,3.6,3.6,0,31,ivory);box('wall',x,z,1.92,1.92,30.8,36,light);
  hip(out,'roof',x,z,36,2.5,2.15,2.15,.1,.1,green);
  cyl('trim',x,z,38.2,40,.14,gold,8);
  if(d)for(let [F] of walls(x,z,3.6,3.6)){
    band('roof',F,0,2.97,12,29.9,green);
    for(let j of [-1,0,1])for(let i of [13,21]){
      arch(F,j*1.75,i,.72,6.4,ivory,'trim',.22);
      if(d>1)arch(F,j*1.75,i+.3,.5,5.65,green,'roof',.33);
    }
  }


if(d){
    for(let y of [11.79,20.16,30.731])box('trim',x,z,3.79,3.79,y,y+.354,ivory);
    for(const [F]of walls(x,z,1.92,1.92))arch(F,0,31.793,.465,2.948,shade,'window',.291);
    if(d>1)for(const [F]of walls(x,z,3.6,3.6))for(let s of [-1,1])for(let j=0;j<9;j++)band('trim',F,2.82*s,.104,12.704+1.874*j,13.333+1.874*j,ivory,.218);
  }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

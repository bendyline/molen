import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "kisimul_castle",
  "title": "Kisimul Castle",
  "anchor": [
    -7.4874612,
    56.9521617
  ],
  "heading": 16,
  "footprint": [
    38,
    39
  ],
  "description": "Kisimul Castle — compact island curtain with a tall square tower house, low hall and enclosing wall walk.",
  "estimates": [
    "Facade details, minor projections, roof pitches and unsurveyed heights are interpretive. Point-based placement. Plan size and heading are estimates unless described above."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/kisimul-castle-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "The island stronghold of Clan MacNeil sits on a rocky islet in Castlebay, Barra -- leased to Historic Scotland for 1,000 years at the annual rent of one pound and a bottle of whisky."
    },
    {
      "url": "https://www.openstreetmap.org/relation/12093686",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Site control, projected east/south limits -28, -18, -28, -18 m from story point. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    },
    {
      "url": "https://www.openstreetmap.org/way/888484359",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "building control at east/south bounds -28, -13, -19, -3 m. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    },
    {
      "url": "https://www.openstreetmap.org/way/888484361",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "building control at east/south bounds -22, -23, -12, -15 m. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    },
    {
      "url": "https://www.openstreetmap.org/way/888484358",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "building control at east/south bounds -23, -32, -10, -19 m. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    },
    {
      "url": "https://www.openstreetmap.org/way/888484360",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "building control at east/south bounds -38, -12, -28, -4 m. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    }
  ],
  "wikidata": "Q79160"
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
    "graph": "tile_ceramic",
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
  const mesh=out;
  let faces=0;
  const stockLimit=[1000,4000,16000,64000][d];
  const emit=name=>(slot,ref,p,...rest)=>{faces+=p.length-2;return mesh[name](slot,ref,p,...rest)};
  out={addTriangle:emit('addTriangle'),addQuad:emit('addQuad'),addConvexPolygon:emit('addConvexPolygon')};
  const room=cost=>faces+cost<=stockLimit;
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

  const bodyHue=rgb("77766f"),edgeHue=rgb("a6a294");
  function blocks(spacing,rows){
    if(!d)return;
    for(let {F,L,t,H} of sections){
      const lanes=d===1?2:d===2?rows:rows*2;
      const count=Math.max(1,Math.floor(L/(spacing*(d===1?2.7:d===2?1:.71))));
      for(let j=0;j<lanes;j++)for(let i=0;i<count&&room(12);i++){
        const q=Math.sin(4.71*i+8.11*j+L),y=(j+.07)*H/lanes;
        const tint=bodyHue.map(a=>Math.min(1,a*(1+q*.14)));
        band('wall',F,L*((i+.5+.08*q)/count-.5),.448*L/count,y,y+.89*H/lanes,tint,t+.065+.034*q,t-.093);
      }
    }
  }

  const w=19,b=19.5,c=bodyHue;
  const sections=[];
  function section(x,z,X,Z,t,H,scar=0,portal=false){
    const L=Math.hypot(X-x,Z-z),F=facade([(X+x)/2,(Z+z)/2],[(X-x)/L,(Z-z)/L]);
    let k=scar?Math.min(9,Math.max(2,Math.ceil(L/4))):1;
    for(let j=0;j<k;j++){
      let u=L*((j+.5)/k-.5),h=H*(1-scar*(.46+.46*Math.sin(j*2.8+x*.41+Z*.15)));
      sections.push({F:facade([F.P(u,0,0)[0],F.P(u,0,0)[2]],[(X-x)/L,(Z-z)/L]),L:L/k,t,H:h});
      band('wall',F,u,L/(2*k),0,h,c,t,-t);
      if(d&&scar)band('trim',F,u+.02,L*.44/k,h-.08,h+.16+Math.abs(Math.sin(j))*.21,c,t*.89,-t*.86);
      if(d>1&&scar)for(let v of [-1,1])band('trim',F,u+v*.22*L/k,L*.14/k,h+.11,h+.37+(j%3)*.11,stone,t*.62,-t*.64);
    }
    if(!scar&&d){
      band('trim',F,0,L/2,H-.36,H+.08,c,t+.14,-t-.14);
      if(portal)arch(F,0,.16,Math.min(2.26,L*.18),3.14,shade,'door',t+.16);
      const count=Math.ceil(L/5);
      for(let j=0;j<count;j++){
        const u=(j*2+1-count)*L/(2*count);
        if(portal&&Math.abs(u)<3)continue;
        band('door',F,u,.23,H*.47,H*.71,shade,t+.08,t-.11);
        if(d>1)band('trim',F,u,.38,H*.44,H*.47,light,t+.13,t-.1);
      }
    }
  }
  function ring(points,t,h,scar=.54,start=0){
    for(let j=start;j<points.length;j++)section(...points[j],...points[(j+1)%points.length],t,h*(1+.063*Math.sin(j*4.6)),scar);
  }
  function round(X,Z,r,n=12,phase=0){
    return Array.from({length:n},(_,j)=>[X+r*Math.sin(j*2*Math.PI/n+phase),Z+r*Math.cos(j*2*Math.PI/n+phase)]);
  }
  function keep(x,z,X,Z,H,sc=.17){
    ring([[x-X,z+Z],[x+X,z+Z],[x+X,z-Z],[x-X,z-Z]],.78,H,sc,1);
    section(x-X-.15,z+Z,x+X+.15,z+Z,.89,H,0,true);
  }
  function range(x,z,X,Z,h,p,rc=tile){
    box('wall',x,z,X,Z,0,h,c);
    hip(out,'roof',x,z,h+.03,p,X+.28,Z+.28,Math.max(.14,X-Z*.78),Math.max(.12,Z-X*.78),rc);
    if(d)for(let [F,u] of walls(x,z,X,Z)){
      const nBay=Math.max(1,Math.ceil(u/2.4));
      for(let j=0;j<nBay;j++)windowBay(F,u*(2*j+1-nBay)/nBay,h*.19,Math.min(.72,u*.48/nBay),h*.56,false);
    }
  }
  function rubble(x,z,X,Z,h){
    if(!d)return;
    for(let j=0;j<(d===3?26:12);j++){
      const xx=x+X*Math.sin(j*2.614),zz=z+Z*Math.cos(j*1.57+.8);
      hip(out,'foundation',xx,zz,.21,h*(.23+.66*Math.abs(Math.sin(j*.317))),.47+j%4*.24,.68+j%3*.28,.28,.34,stone,.21);
    }
  }
  ring([[-16,-9],[1,-18],[15,-12],[18,8],[4,17],[-13,16]],1.4,7.1,0);keep(-7,8,5,5.8,15);range(8,-5,4,8,7.2,3.1,slate);range(-8,-8,4.3,4,5,2.7,slate)
  {
  if(d)for(let [F]of walls(-7,8,5,5.8)){
    for(let j of [-2,2])for(let y of [5.54,10.21])if(room(12))band('door',F,j,.21,y,y+1.31,shade,.99,.51);
    if(room(12))band('wall',F,3.63,.65,11,16.61,c,.96,-.57);
  }blocks(1.43,11);
  }

}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

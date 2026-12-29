import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "palace_of_tranquil_longevity",
  "title": "Palace of Tranquil Longevity",
  "anchor": [
    116.3941117,
    39.91887
  ],
  "heading": -1,
  "footprint": [
    49,
    18
  ],
  "description": "Palace of Tranquil Longevity — imperial hall with yellow glazed eaves, deep red posts and a stone terrace.",
  "estimates": [
    "Facade details, minor projections, roof pitches and unsurveyed heights are interpretive. Approximate plan and orientation informed by the mapped outline."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/palace-of-tranquil-longevity-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "The Qianlong Emperor built a lavish retirement palace he never spent a single night in -- a political gesture wrapped in some of the finest interior design of the 18th century."
    },
    {
      "url": "https://www.openstreetmap.org/way/40592356",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Building control, projected east/south limits -23, -9, 26, 10 m from story point. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    }
  ],
  "wikidata": "Q7126256"
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "wood_vertical",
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

  const bodyHue=rgb("a04532"),edgeHue=rgb("eadabc");

  const w=24.5,b=9,H=8.6,h=7.4,levels=1,timber=bodyHue,tiles=gold,step=0.78;
  box('foundation',0,0,w,b,0,.96,stone);
  for(let i=0;i<levels;i++){
    const X=w*(step**i),Z=b*(step**i),x=X*.75,z=Z*.74,y=i*(H+h*.56)+.91,e=y+H;
    box('wall',0,0,x,z,y-.24,e,timber);
    hip(out,'roof',0,0,e+.03,h*.36,X,Z,X*.74,Z*.72,tiles,.22);
    hip(out,'roof',0,0,e+h*.36,h*.64,X*.74,Z*.72,Math.max(.13,(X-Z)*.69),.17,tiles);
    if(d){
      box('trim',0,0,X*.98,Z*.98,e-.45,e-.18,timber);
      const bays=Math.min(11,Math.max(3,Math.round(X/1.8))|1);
      for(let j=0;j<=bays;j++){
        const pos=(j*2/bays-1)*X*.9,size=Math.min(.36,X*.033);
        for(let s of [-1,1]){
          box('wall',pos,s*Z*.85,size,size,y-.12,e-.32,timber);
          if(d>1){
            box('trim',pos,s*Z*.85,size*1.74,size*1.74,e-.82,e-.55,gold);
            box('trim',pos,s*Z*.85,size*1.28,size*1.28,y-.15,y+.32,stone);
          }
        }
      }
      for(let [side,[F,u]] of walls(0,0,x,z).entries()){
        if(side>1&&d<2)continue;
        const count=side<2?bays:3;
        for(let j=0;j<count;j++){
          let center=(2*j+1-count)*u/count;
          band('door',F,center,u*.78/count,y+.23,e-.87,j===count>>1?wood:shade);
          if(d>1)for(let v of [-.4,0,.4])band('trim',F,center+u*v/count,.05,y+.18,e-.71,timber,.19);
        }
      }
    }
  }
  if(d)for(let j=0;j<5;j++)box('foundation',0,b+.29*j,w*.32,1.3,0,.91-.16*j,stone);
box('roof',0,0,10.4,.3,16.8,17.52,gold);
  function exteriorDetails(){
  if(room(20))hip(out,'roof',0,0,6.36,1.93,23.44,8.81,19.31,5.26,tile);
  if(d)for(let s of [-1,1])for(let i=0;i<15&&room(24);i++){
    box('trim',s*(5+i*1.21),8.74,.12,.11,.86,2.16,edgeHue);
    box('trim',s*(5+i*1.21),8.74,.63,.12,2.04,2.21,edgeHue);
  }
  }
  exteriorDetails();

}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

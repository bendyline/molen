import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "byodo_in_hawaii",
  "title": "Byodo-In Temple",
  "anchor": [
    -157.8322521,
    21.4307013
  ],
  "heading": 210,
  "footprint": [
    54,
    34
  ],
  "description": "Byodo-In Temple — red Phoenix Hall replica with long galleries, raised end pavilions and paired ridge ornaments.",
  "estimates": [
    "Facade details, minor projections, roof pitches and unsurveyed heights are interpretive. Approximate plan and orientation informed by the mapped outline."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/byodo-in-hawaii-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "A concrete replica of a 900-year-old Japanese temple, built in a Hawaiian valley in 1968 to honor a century of Japanese immigration."
    },
    {
      "url": "https://www.openstreetmap.org/way/41841596",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Building control, projected east/south limits -69, 0, -18, 46 m from story point. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    },
    {
      "url": "https://www.openstreetmap.org/node/14132283175",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "information control at east/south bounds -4, 8, -4, 8 m. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    }
  ]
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

  const w=11,b=9,H=4.8,h=3.75,levels=2,timber=rgb('a13d30'),tiles=rgb('4e4a51'),accent=rgb('f7e3c8'),step=0.78;
  box('foundation',0,0,w,b,0,.96,stone);
  for(let i=0;i<levels;i++){
    const X=w*(step**i),Z=b*(step**i),x=X*.75,z=Z*.74,y=i*(H+h*.56)+.91,e=y+H;
    if(i>0)box('trim',0,0,X*.955,Z*.932,y-.54,y+.06,timber);
    box('wall',0,0,x,z,y-.24,e,timber);
    {
    const count=[3,6,14,28][d],q=[[1,1],[-1,1],[-1,-1],[1,-1]];
    for(let i=0;i<4;i++){
      const [xx,zz]=q[i],[xx1,zz1]=q[(i+1)%4];
      const P=(u,j,k)=>[(xx+(xx1-xx)*u)*X*(1-.26*j),e+.03+h*(.36*j+0.14*(1-j)*(2*u-1)**4)-k,(zz+(zz1-zz)*u)*Z*(1-.28*j)];
      for(let j=0;j<count;j++){
        const t=j/count,v=(j+1)/count;
        const A=P(t,0,0),B=P(v,0,0),C=P(t,1,0),D=P(v,1,0),a=P(t,0,.218),b=P(v,0,.218),c=P(t,1,.218),dd=P(v,1,.218);
        quad4(out,'roof',A,C,D,B,tiles);quad4(out,'trim',a,A,B,b,accent);
        quad4(out,'trim',a,b,dd,c,timber);quad4(out,'trim',c,dd,D,C,timber);
      }
    }
  }
    hip(out,'roof',0,0,e+h*.36,h*.64,X*.74,Z*.72,Math.max(X*.331,(X-Z)*.69),.17,tiles);
    box('trim',0,0,Math.max(X*.345,(X-Z)*.705),.22,e+h-.076,e+h+.211,tiles);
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
for(let s of [-1,1]){box('wall',s*16,0,8.43,3.14,0,4.2,timber);hip(out,'roof',s*16,0,4.22,2.91,9,4,7,.11,tiles);box('wall',s*23,0,3.51,3.62,0,6,timber);hip(out,'roof',s*23,0,6,4,4.56,4.5,.12,.12,tiles);cyl('trim',3*s,0,13,15.71,.22,gold,6,.07)}

box('foundation',0,b+8.93,2.551,8.147,0,.426,wood);
    for(let s of [-1,1]){
      for(let i=0;i<9;i++)box('trim',s*2.44,b+1.11+i*1.962,.112,.113,.239,1.912,timber);
      for(let y of [.661,1.501])box('trim',s*2.44,b+8.93,.114,8.119,y,y+.154,timber);
    }
if(d>=2)for(let j=0;j<levels;j++){
    const X=w*step**j,Z=b*step**j,y=.91+j*(H+.56*h)+H;
    const m=Math.round(X*(d===3?1.3:.68));
    for(let s of [-1,1]){
      box('trim',0,s*Z*.917,X*.917,.167,y-1.097,y-.728,accent);
      for(let i=-m;i<=m;i++){
        const p=X*.897*i/m;
        box('trim',p,s*Z*.876,.107,.11*Z,y-.618,y-.421,accent);
        box('trim',p,s*Z*.898,.223,.126,y-.783,y-.557,timber);
      }
    }
    for(let j=-4;j<=4;j++)if(j){
      box('trim',j*X*.156,Z*.741+.198,X*.068,.087,y-H*.427,y-H*.26,accent);
    }
  }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

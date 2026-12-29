import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "malmesbury_abbey",
  "title": "Malmesbury Abbey",
  "anchor": [
    -2.0984667,
    51.5846731
  ],
  "heading": 90,
  "footprint": [
    28,
    47
  ],
  "description": "Malmesbury Abbey — surviving nave and aisle roofs with a projecting porch and fragmentary east end.",
  "estimates": [
    "Facade details, minor projections, roof pitches and unsurveyed heights are interpretive. Approximate plan and orientation informed by the mapped outline."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/malmesbury-abbey-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "One of England's oldest religious houses -- founded by an Irish hermit, home to a flying monk, burial place of a woman killed by a tiger, and possibly the scriptorium where Beowulf was copied down."
    },
    {
      "url": "https://www.openstreetmap.org/way/171766213",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Building control, projected east/south limits -30, -14, 18, 21 m from story point. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    },
    {
      "url": "https://www.openstreetmap.org/way/171766213",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "place_of_worship control at east/south bounds -6, 7, -6, 7 m. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    }
  ],
  "wikidata": "Q550064"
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
  const shade=rgb('363434'),light=rgb('e5d8b5'),gold=rgb('e3ad45'),stone=rgb('baa487'),glass=rgb('3c5362'),slate=rgb('464e59'),tile=rgb('ad573c'),wood=rgb('63432d'),ivory=rgb('eee4d2');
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

  const w=14, b=23.5, H=17.8,pitch=5.7,style="aisle",bays=6, T=0, tw=0, domes=0, masonry=rgb('bcb299'),topColor=rgb('706e63');
  const has=s=>style.includes(s), crossed=has('cross'), aisle=has('aisle');
  const a=crossed?w*(has('broad')?.73:.53):w, c=aisle?a*.52:a, e=aisle?H*.6:H, xz=-b*.34;
  const edge=has('timber')?wood:masonry;
  box('wall',0,0,a,b,0,e,masonry);
  hip(out,'roof',0,0,e+.04,aisle?pitch*.69:pitch,a+.36,b+.36,.12,b+.26,topColor);
  if(aisle){
    box('wall',0,0,c,b-.39,0,H,masonry);
    hip(out,'roof',0,0,H+.03,pitch,c+.48,b+.03,.12,b-.1,topColor);
  }
  if(crossed){
    const depth=Math.min(.31*b,w*.4);
    box('wall',0,xz,w,depth,0,H-.47,masonry);
    hip(out,'roof',0,xz,H-.39,pitch*.92,w+.32,depth+.36,w+.2,.12,topColor);
    if(d)for(const [F] of walls(0,xz,w,depth).slice(2))for(const s of [-1,1])windowBay(F,s*depth*.36,H*.23,depth*.22,H*.54);
  }
  const front=walls(0,0,a,b)[0][0],door=Math.min(a*.34,H*.18);
  if(d){
    box('foundation',0,0,a+.17,b+.22,0,.51,stone);
    for(const [side,[F]] of walls(0,0,a,b).slice(2).entries()){
      for(let i=0;i<bays;i++){
        let u=b*((2*i+1)/bays-1),bw=Math.min(.27*e,b*.42/bays);
        windowBay(F,u,e*.28,bw,e*.52,!has('square'));
        if(d>1){
          if(i)band('trim',F,u-b/bays,Math.min(.35,bw*.47),.22,e*.91,edge,.54);
          if(aisle)windowBay(walls(0,0,c,b-.39)[side+2][0],u,H*.74,bw*.8,.18*H);
        }
      }
    }
    if(!has('west')){
      arch(front,0,.22,door,Math.min(H*.45,e*.57),wood,'door',.32);
      if(has('rose')){
        const y=e*.79,r=Math.min(a*.29,e*.155);
        roundel(front,0,y,r,.21,light);
        roundel(front,0,y,r*.83,.26,glass,'window');
        if(d>1)for(let i=0;i<8;i++)roundel(front,r*.6*Math.cos(i*.7854),y+r*.6*Math.sin(i*.7854),r*.12,.31,light);
      }
    }
    if(has('stripe'))for(let j=1;j<=6;j++)box('trim',0,0,a+.06,b+.06,e*j/7,e*j/7+.3,light);
  }
  const belfries=[];
  function bell(x,z,h,t){
    const tower=has('spire')?h*.65:has('peak')?h*.75:h*.94,oct=has('oct');
    belfries.push({x,z,h,t,tower});
    if(oct)cyl('wall',x,z,0,tower,t*1.02,masonry,8);
    else box('wall',x,z,t,t,0,tower,masonry);
    if(d){
      for(let [F] of walls(x,z,t,t)){
        arch(F,0,tower*.73,t*.38,tower*.21,shade,'door',.24);
        if(d>1){
          band('trim',F,0,.083,tower*.73,tower*.9,edge,.31);
          for(let j=0;j<6;j++)band('trim',F,0,t*.31,tower*(.74+j*.021),tower*(.746+j*.021),stone,.28);
        }
      }
      if(has('west'))arch(walls(x,z,t,t)[0][0],0,.4,t*.47,Math.min(tower*.32,2.4*t),wood,'door',.36);
      for(let p of [.68,.98])box('trim',x,z,t+.17,t+.17,p*tower,p*tower+.23,light);
    }
    if(has('flat')){
      box('trim',x,z,t+.22,t+.22,tower-.08,h,edge);
      for(let s of [-1,1])for(let v of [-1,1])box('wall',x+t*s,z+t*v,.13*t,.13*t,h-.12,h+t*.8,masonry);
    }else if(has('cupola'))cap(x,z,tower-.07,t*1.14,t*1.22,topColor);
    else hip(out,'roof',x,z,tower+.03,h-tower,t+.33,t+.33,.09,.09,topColor);
  }
  if(has('west'))bell(0,b-tw*.65,T,tw);
  if(has('side'))bell(a-tw*.15,b-tw*.8,T,tw);
  if(has('middle'))bell(0,xz,T,tw);
  if(has('twin')||has('four'))for(const s of [-1,1]){
    bell(s*(a-.64*tw),b-.81*tw,T,tw);
    if(has('four'))bell(s*(a-.67*tw),-b+tw*.96,T*.98,tw);
  }
  function lantern(x,z,y,r,s){
    const high=y+r*(has('drum')?1.61:.92);
    cyl('wall',x,z,Math.max(.11,y-pitch-1),high,r,masonry,n);
    if(d>1){
      cyl('trim',x,z,high-.26,high+.05,r+.26,light,n);
      for(let j=0;j<8;j++)arch(radial(x,z,r,Math.PI*j/4),0,y+.04,r*.17,r*.64,shade,'door',.16);
    }
    const domeColor=has('gilt')?gold:topColor;
    if(has('onion')){
      lathe(out,'roof',[x,z],[[high,r*.93,r*.93],[high+s*.38,r*1.18,r*1.18],[high+s*.65,r*.86,r*.86],[high+s,.08,.08 ]],n,domeColor,{capBottom:true});
    }else cap(x,z,high,r*1.09,s,domeColor);
    if(d){
      box('trim',x,z,.09,.09,high+s-.2,high+s+1.66,gold);
      box('trim',x,z,.53,.1,high+s+.95,high+s+1.15,gold);
    }
  }
  if(domes){
    const r=Math.min(c*(has('great')?1.12:.85),b*.34),h=H+pitch*.81;
    if(has('row'))for(let i=0;i<domes;i++)lantern(0,b*((2*i+1)/domes-1),h,Math.min(r,.8*b/domes),r*.86);
    else{
      lantern(0,-b*.34,h,r,r*(has('onion')?1.68:1));
      if(domes>=3)for(let x of [-1,1])lantern(x*.57*a,.64*b,e+pitch*.65,r*.48,r*.74);
      if(domes>=5)for(let x of [-1,1])lantern(x*.67*a,-b*.62,e+pitch*.55,r*.41,r*.75);
      if(domes>=7)for(let x of [-1,1])lantern(x*.81*a,0,e+pitch*.45,r*.39,r*.68);
    }
  }
box('wall',-14,12,3.88,4.85,0,8,stone);hip(out,'roof',-14,12,8,3.4,4,5,3.9,.12,slate);for(let s of [-1,1])box('wall',s*10,-23.5,1.82,2.2,0,17+s*3.8,stone);if(d)arch(walls(-14,12,3.88,4.85)[3][0],0,.07,2.3,6.6,shade,'door',.19)

const room=()=>true;
if(d)for(let [F]of walls(0,0,a,b).slice(2)){
     for(let i=0;i<=bays;i++)if(room(97)){
       const u=b*(2*i/bays-1),W=Math.min(.59,b*.185/bays);
       band('wall',F,u,W,.131,e*.989,masonry,1.816);
       band('trim',F,u,W*1.21,e*.158,e*.187,light,1.967);
       if(d>1){
         band('trim',F,u,W*1.126,e*.724,e*.755,light,1.935);
         band('wall',F,u,W*1.127,.116,e*.155,masonry,2.049);
       }
     }
   }
if(d){
     const F=walls(-14,12,3.88,4.85)[3][0];
     const W=1.844,Y=5.631;
     const count=d===1?1:d===2?3:5;
     for(let i=0;i<count;i++)if(room(148)){
       const w=W*(1.461-i*.429/count),t=.437+.092*i;
       arch(F,0,.012+i*.037,w,Y+w-W,i%2?masonry:light,'trim',t);
     }
     arch(F,0,.24,W*.992,Y-.208,shade,'door',.954);
     for(let j of [-1,1]){
       band('trim',F,j*W*1.612,W*.109,.036,Y*.885,light,.766);
       band('trim',F,j*W*1.612,W*.163,Y*.834,Y*.913,light,.829);
     }
   }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "cadiz_cathedral",
  "title": "Cádiz Cathedral",
  "anchor": [
    -6.295323,
    36.5289371
  ],
  "heading": 199,
  "footprint": [
    58,
    90
  ],
  "description": "Cádiz Cathedral — coastal cathedral with twin clock turrets and a gold crossing dome over a stone arcade.",
  "estimates": [
    "Facade details, minor projections, roof pitches and unsurveyed heights are interpretive. Approximate plan and orientation informed by the mapped outline."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/cadiz-cathedral-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Built over 116 years with wealth from the Americas trade, the Cathedral of the Holy Cross over the Waters began as baroque, absorbed rococo flourishes, and was finally completed in the neoclassical style -- a building that documents an entire century of changing taste."
    },
    {
      "url": "https://www.openstreetmap.org/way/66648047",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Building control, projected east/south limits -48, -46, 33, 56 m from story point. Mapped height 20 m. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    },
    {
      "url": "https://www.openstreetmap.org/way/1253014626",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "building control at east/south bounds 19, -31, 33, -16 m, height 54 m. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    }
  ]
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
let cost=0
const baseMesh=out
out={addConvexPolygon(...p){cost+=p[2].length-2;baseMesh.addConvexPolygon(...p)},addQuad(...p){cost+=2;baseMesh.addQuad(...p)},addTriangle(...p){cost++;baseMesh.addTriangle(...p)}}
const room=(n=12)=>cost+n<=[1000,4000,16000,64000][d]

  const box=(s,x,z,w,b,y,h,c)=>abox(out,s,[x-w,y,z-b],[x+w,h,z+b],c);
  const band=(s,F,u,w,y,h,c,v=.12,t=-.06)=>fbox(out,s,F,u-w,u+w,y,h,t,v,c,{bottom:true});
  const cyl=(slot,x,z,y,h,r,c,n=10,R=r)=>lathe(out,slot,[x,z],[[y,r,r],[h,R,R]],n,c,{capBottom:true});
  // Solid relief aperture. Both caps and each jamb are wound for one-sided rendering.
  function arch(F,u,y,w,h,c,slot='window',offset=.13,rise=Math.min(w,h*.45)){
    const loop=[[u-w,y],[u+w,y]],n=[3,4,8,19][d];
    for(let j=0;j<=n;j++){
      const a=j*Math.PI/n;
      loop.push([u+Math.cos(a)*w,y+h-rise+rise*Math.sin(a)]);
    }
    const ring=z=>loop.map(([x,b])=>F.P(x,b,z)),a=ring(offset),b=ring(-.139-offset*.907);
    fan(out,slot,a,c);
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      quad4(out,slot,a[i],b[i],b[j],a[j],c);
    }
    fan(out,slot,b.reverse(),c);
  }
  function roundel(F,u,y,r,depth,c,slot='trim'){
    const n=[8,12,28,72][d],ring=v=>Array.from({length:n},(_,i)=>{
      const a=i*2*Math.PI/n;
      return F.P(u+r*Math.cos(a),y+r*Math.sin(a),v);
    });
    const front=ring(depth),back=ring(-.044-depth*.913);
    fan(out,slot,front,c);
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      quad4(out,slot,front[i],back[i],back[j],front[j],c);
    }
    fan(out,slot,back.reverse(),c);
  }
  const shade=rgb('363434'),light=rgb('ebd9b4'),gold=rgb('e3ad45'),stone=rgb('baa487'),glass=rgb('3c5362'),slate=rgb('464e59'),tile=rgb('ad573c'),wood=rgb('63432d'),ivory=rgb('eee4d2');
  const n=[9,16,32,80][d];
  function column(x,z,y,h,r,c=stone){
    cyl('wall',x,z,y,h,r,c,n,r*.86);
    if(d){
      cyl('trim',x,z,y,y+r*.56,r*1.22,c,n);
      cyl('trim',x,z,h-r*.76,h+.15*r,r*1.31,c,n);
    }
  }
  function cap(x,z,y,r,h,c){
    lathe(out,'roof',[x,z],Array.from({length:[4,6,10,29][d]},(_,i)=>{const t=i/[3,5,9,28][d]*1.563;return [y+h*Math.sin(t),r*Math.cos(t),r*Math.cos(t)]}),n,c,{capBottom:true});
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

  const w=29, b=45, H=24,pitch=4.6,style="aisle twin rose stripe great gilt",bays=10, T=54, tw=6.55, domes=1, masonry=rgb("c7b499"),topColor=rgb("a99885");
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
  function bell(x,z,h,t){
    const tower=has('spire')?h*.65:has('peak')?h*.75:h*.94,oct=has('oct');
    if(oct)cyl('wall',x,z,0,tower,t*1.02,masonry,8);
    else{
      box('wall',x,z,t,t,0,tower*.711,masonry);
      cyl('wall',x,z,tower*.706,tower,t*1.036,masonry,8);
      if(d)for(let j=0;j<8;j++){
        const a=(j+.5)*Math.PI/4;
        arch(radial(x,z,t*.973,a),0,tower*.742,t*.263,tower*.191,shade,'door',.256);
        cyl('wall',x+t*1.012*Math.sin(j*Math.PI/4),z+t*1.012*Math.cos(j*Math.PI/4),tower*.708,tower*.987,.406,light,8);
      }
    }
    if(d){
      for(let [F] of walls(x,z,t,t)){
        if(d>1)band('trim',F,0,t+.291,tower*.687,tower*.706,light,.328);
      }
      if(has('west'))arch(walls(x,z,t,t)[0][0],0,.4,t*.47,Math.min(tower*.32,2.4*t),wood,'door',.36);
      for(let p of [.707,.975,.993])cyl('trim',x,z,p*tower,p*tower+.622,t*1.133,light,8);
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
if(d)for(let s of [-1,1]){let F=walls(s*(a-.64*tw),b-.81*tw,tw,tw)[0][0];roundel(F,0,31,2.35,.32,light);roundel(F,0,31,2.05,.38,ivory);band('trim',F,.01,.07,31,32.6,shade,.45);band('trim',F,.43,.48,30.94,31.12,shade,.49)}


// Courses follow individual wall faces. The reveals and bell openings stay clear.
for(let s of [-1,1]){
 const x=s*(a-.64*tw),z=b-.81*tw,Y=T*.68
 cyl('trim',x,z,Y-.33,Y+.17,tw*1.341,light,8)
 cyl('trim',x,z,T*.973,T*.984,tw*1.214,light,8)
 if(d)for(let j=0;j<8;j++){
  const t=Math.PI*j/4
  if(room(44))cyl('wall',x+tw*1.116*Math.cos(t),z+tw*1.116*Math.sin(t),Y+.08,Y+1.22,.24,light,9)
 }
}
const main=walls(0,0,a,b)[0][0];
   if(d&&room(1931)){
     box('wall',0,b-.57,8.651,1.391,15.617,31.544,masonry);
     hip(out,'wall',0,b-.55,31.45,4.694,8.971,1.513,.173,1.511,light);
     arch(main,0,20.731,5.918,9.287,stone,'trim',1.147);
     arch(main,0,21.284,5.426,8.313,shade,'window',1.249);
     for(let i=-3;i<=3;i++){
       const x=i*1.277,y=29.475-2.479*(i/3)**2;
       band('trim',main,x,.121,21.29,y,light,1.374);
     }
     for(let s of [-1,1]){
       const x=s*13.993;
       arch(main,x,.094,2.968,8.47,light,'trim',1.249);
       arch(main,x,.124,2.447,7.739,wood,'door',1.393);
       roundel(main,x,13.621,2.078,1.147,light);
       roundel(main,x,13.621,1.677,1.218,shade);
     }
     for(let i=0;i<4;i++){
       arch(main,0,.04+i*.028,5.241-i*.546,14.762-i*.751,i===3?wood:i%2?stone:light,'door',1.247+.132*i);
     }
     if(d>=2)for(let j=-27;j<=27&&room(24);j++){
       let x=j*.572,y=17.032+2.872*Math.cos(x*.391);
       band('trim',main,x,.291,y-.453,y+.132,stone,1.472);
       band('trim',main,x,.296,y+.067,y+.452,light,1.653);
     }
   }
for(let s of [-1,1])for(let j=0;j<3;j++){
 const x=(5.3+j*3.53)*s
 if(room(48)){
 band('trim',main,x,.61,.29,16.3,light,.76)
 band('trim',main,x,.87,.21,1.45,stone,1.04)
 band('trim',main,x,.91,15.4,16.34,light,1.02)
 band('trim',main,x,.71,16.5,17.31,stone,.94)
 }
}
if(d>1)for(let k=0;k<43;k++){
 const x=(k-21)*.73
 if(room(36)){
 band('trim',main,x,.19,21.3,23.17,light,.34)
 band('trim',main,x,.35,23.15,23.51,stone,.46)
 band('trim',main,x,.36,21.18,21.48,light,.5)
 }
}
const courses=[0,3,10,44][d]
for(let k=0;k<courses;k++)for(const sign of [-1,1]){
 const X=sign*(a-.64*tw),Z=b-.81*tw,base=54*.666
 for(const [F] of walls(X,Z,tw,tw)){
 const y=base*(k+.5)/courses
 if(k===0){
 for(const ratio of [-.9,-.57,.57,.9])if(room()){
 band('trim',F,tw*ratio,.26,.1,base-.31,light,.37)
 }
 for(const ratio of [.1,.49,.66,.7,.94,.995])if(room()){
 band('trim',F,0,tw+.42,base*ratio-.19,base*ratio+.18,light,.52)
 }
 }
 const m=[1,1,4,12][d]
 for(let i=0;i<m&&room();i++){
 const x=tw*((i+.5)*2/m-1)
 if(y>29&&Math.abs(x)<tw*.46)continue
 const tone=(i+3*k)%7
 band('wall',F,x,tw*.975/m,y-.48*base/courses,y+.48*base/courses,tone===0?rgb('c3b297'):tone===1?rgb('ccb99e'):masonry,.047,-.035)
 }
 }
}
const rows=[0,1,5,33][d],pieces=[0,6,18,46][d]
for(let i=0;i<rows;i++)for(let j=0;j<pieces;j++)for(let s of [-1,1]){
 const z=(j+.5)*b*2/pieces-b,y=(i+.5)*e/rows,face=walls(0,0,a,b)[s<0?2:3][0]
 if(room())band('wall',face,z,.985*b/pieces,y-.47*e/rows,y+.47*e/rows,(i+j)%3?masonry:rgb('bfae96'),.029,-.015)
}

}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

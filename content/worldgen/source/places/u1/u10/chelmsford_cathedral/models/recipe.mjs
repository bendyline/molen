import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "chelmsford_cathedral",
  "title": "Chelmsford Cathedral",
  "anchor": [
    0.4723435,
    51.735182
  ],
  "heading": 98,
  "footprint": [
    28,
    45
  ],
  "description": "Chelmsford Cathedral — low nave and aisles ending at a western flint tower and octagonal steeple.",
  "estimates": [
    "Facade details, minor projections, roof pitches and unsurveyed heights are interpretive. Approximate plan and orientation informed by the mapped outline."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/chelmsford-cathedral-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "A medieval Essex parish church promoted to cathedral status in 1914, whose town lecturer once fled to America and helped found Connecticut."
    },
    {
      "url": "https://www.openstreetmap.org/way/312681119",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Building control, projected east/south limits -4, -4, 10, 7 m from story point. Mapped height 12.5 m. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    },
    {
      "url": "https://www.openstreetmap.org/way/312683210",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "building_part control at east/south bounds -17, -2, -14, 1 m, height 28 m. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    },
    {
      "url": "https://www.openstreetmap.org/way/368304743",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "building_part control at east/south bounds -17, -2, -15, 1 m, height 40 m. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    }
  ],
  "wikidata": "Q1132704"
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

export function build(target,d){
  // Track the exact tier allowance while constructing the structural masses.
  const budget=[1000,4000,16000,64000][d],planes=[],arches=[];
  let faces=0,collect=true;
  const forward=method=>(slot,ref,p,n,...rest)=>{
    faces+=p.length-2;
    if(collect&&method==='addQuad'&&['roof','wall','window','foundation'].includes(slot)){
      const i=p.findIndex((v,i)=>Math.abs(v[1]-p[(i+1)%4][1])<.001&&p[(i+2)%4][1]>v[1]+.12);
      if(i!==-1){
        const [A,B,C,D]=[0,1,2,3].map(k=>p[(i+k)%4]);
        const L=(a,b)=>Math.hypot(...a.map((v,j)=>v-b[j])),w=L(A,B),u=L(C,D),h=(L(A,D)+L(B,C))*.5;
        if(w>.18&&h>.21&&u>.02&&w*h>.21&&n[1]>-.1)
          planes.push({A,B,C,D,n,w,u,h,slot,color:rest[1],area:h*(w+u)/2});
      }
    }
    target[method](slot,ref,p,n,...rest);
  };
  const out={addQuad:forward('addQuad'),addTriangle:forward('addTriangle'),addConvexPolygon:forward('addConvexPolygon')};
  const box=(s,x,z,w,b,y,h,c)=>abox(out,s,[x-w,y,z-b],[x+w,h,z+b],c);
  const band=(s,F,u,w,y,h,c,v=.12,t=-.06)=>fbox(out,s,F,u-w,u+w,y,h,t,v,c,{bottom:true});
  const cyl=(slot,x,z,y,h,r,c,n=10,R=r)=>lathe(out,slot,[x,z],[[y,r,r],[h,R,R]],n,c,{capBottom:true});
  // Two circular arcs meet at a ridge above the spring line.
  const lancet=t=>Math.sqrt(Math.max(0,1-(.48+.52*Math.abs(Math.cos(t)))**2)/.7696);
  // Solid relief aperture. Both caps and each jamb are wound for one-sided rendering.
  function arch(F,u,y,w,h,c,slot='window',offset=.13,rise=Math.min(w*1.42,h*.55)){
    if(collect&&w>.16&&h>.5)arches.push({F,u,y,w,h,c,slot,offset,rise});
    const loop=[[u-w,y],[u+w,y]],n=[3,4,6,10][d];
    for(let j=0;j<=n;j++){
      const a=j*Math.PI/n;
      loop.push([u+Math.cos(a)*w,y+h-rise+rise*lancet(a)]);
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
  const shade=rgb('363434'),light=rgb('ddd2b7'),gold=rgb('e3ad45'),stone=rgb('baa487'),glass=rgb('3c5362'),slate=rgb('464e59'),tile=rgb('ad573c'),wood=rgb('63432d'),ivory=rgb('eee4d2');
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

  const w=14, b=22.5, H=13,pitch=3.69,style="aisle west peak steeple gothic",bays=6, T=40, tw=4.31, domes=0, masonry=rgb("968972"),topColor=rgb("5a8076");
  const has=s=>style.includes(s), crossed=has('cross'), aisle=has('aisle');
  const a=crossed?w*(has('broad')?.73:.53):w, c=aisle?a*.52:a, e=aisle?H*.6:H, xz=has('center')?0:has('early')?.16*b:-b*.29;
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
        if(d&&has('gothic')&&i){
          const v=u-b/bays,r=Math.min(.81,bw*.78);
          band('wall',F,v,r,.12,e*.96,masonry,1.6,-.34);
          if(d>=2){
            band('trim',F,v,r*.62,e*.95,e*1.11,edge,1.21,-.18);
            band('trim',F,v,r+.08,e*.73,e*.76,light,1.71,-.24);
          }
        }else if(d>1){
          if(i)band('trim',F,u-b/bays,Math.min(.35,bw*.47),.22,e*.91,edge,.54);
          if(aisle)windowBay(walls(0,0,c,b-.39)[side+2][0],u,H*.74,bw*.8,.18*H);
        }
      }
    }
    if(!has('west')&&!has('porch')){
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
    if(has('steeple')){
      cyl('roof',x,z,tower-.04,h,t*.48,topColor,8,.065);
    }else if(has('flat')){
      box('trim',x,z,t+.22,t+.22,tower-.08,h,edge);
      for(let s of [-1,1])for(let v of [-1,1])box('wall',x+t*s,z+t*v,.13*t,.13*t,h-.12,h+t*.8,masonry);
    }else if(has('cupola'))cap(x,z,tower-.07,t*1.14,t*1.22,topColor);
    else hip(out,'roof',x,z,tower+.03,h-tower,t+.33,t+.33,.09,.09,topColor);
  }
  if(has('apse')){
    const r=c*.86;
    cyl('wall',0,-b,0,e*.95,r,masonry,n);
    cyl('roof',0,-b,e*.94,e*.95+pitch*.7,r+.35,topColor,n,.1);
    if(d>1)for(let j=-1;j<=1;j++)windowBay(radial(0,-b,r,Math.PI+j*.8),0,e*.29,Math.min(.92,r*.22),e*.37);
  }
  if(has('porch')){
    const W=Math.min(a*.64,door*1.54), B=.89*W;
    box('wall',0,b+B*.5,W,B*.58,0,e*.59,masonry);
    hip(out,'roof',0,b+.46*B,e*.6-.01,pitch*.63,W+.29,B*.84,.06,B*.81,topColor,.061+e*.01);
    arch(walls(0,b+B*.5,W,B*.58)[0][0],0,.07,W*.54,.46*e,wood,'door',.23);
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
    cyl('wall',x,z,Math.max(.11,y-pitch-2.04),high,r,masonry,n);
    if(d>1){
      cyl('trim',x,z,high-.26,high+.05,r+.26,light,n);
      for(let j=0;j<8;j++)arch(radial(x,z,r,Math.PI*j/4),0,y+.04,r*.17,r*.64,shade,'door',.16);
    }
    const domeColor=has('gilt')?gold:topColor;
    if(has('onion')){
      lathe(out,'roof',[x,z],[[high,r*.93,r*.93],[high+s*.38,r*1.18,r*1.18],[high+s*.65,r*.86,r*.86],[high+s,.08,.08 ]],n,domeColor,{capBottom:true});
    }else cap(x,z,high,r*1.09,s,domeColor);
    if(d&&!has('plain')){
      box('trim',x,z,.09,.09,high+s-.2,high+s+1.66,gold);
      box('trim',x,z,.53,.1,high+s+.95,high+s+1.15,gold);
    }
  }
  if(domes){
    const r=Math.min(c*(has('great')?1.12:.85),b*.34),h=H+pitch*.81;
    if(has('row'))for(let i=0;i<domes;i++)lantern(0,b*((2*i+1)/domes-1),h,Math.min(r,.8*b/domes),r*.86);
    else{
      lantern(0,xz,h,r,r*(has('onion')?1.68:1));
      if(domes>=3)for(let x of [-1,1])lantern(x*.57*a,.64*b,e+pitch*.65,r*.48,r*.74);
      if(domes>=5)for(let x of [-1,1])lantern(x*.67*a,-b*.62,e+pitch*.55,r*.41,r*.75);
      if(domes>=7)for(let x of [-1,1])lantern(x*.81*a,0,e+pitch*.45,r*.39,r*.68);
    }
  }


  // Work in each facade or roof plane. Profiles have front and back faces and four returns.
  collect=false;
  const vary=(c,f)=>c.map(v=>Math.min(1,v*f));
  const mix=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t);
  function relief(s,front,rear,color){
    quad4(out,s,...front,color);
    for(let i=0;i<4;i++){
      let j=(i+1)%4;
      quad4(out,s,front[i],rear[i],rear[j],front[j],color);
    }
    quad4(out,s,...rear.reverse(),color);
  }
  function panel(p,x,X,y,Y,t,c){
    const {A,B,C,D,n,slot}=p;
    const P=(u,v,z)=>mix(mix(A,D,v),mix(B,C,v),u).map((a,k)=>a+z*n[k]);
    const edge=z=>[P(x,y,z),P(X,y,z),P(X,Y,z),P(x,Y,z)];
    relief(slot,edge(t),edge(-Math.min(.03,t)),c);
  }
  planes.sort((a,b)=>b.area-a.area);
  const roofs=planes.filter(p=>p.slot==='roof'&&p.n[1]>.02&&p.area>.7);
  const fronts=planes.filter(p=>p.slot==='wall'||p.slot==='foundation');
  const frames=planes.filter(p=>p.slot==='window');
  const room=cost=>faces+cost<=budget;

  function tracery(F,u,y,w0,h,count){
    if(!room(365))return;
    arch(F,u,y-.093,w0*1.106,h+.31,light,'trim',.445);
    arch(F,u,y,w0,h,glass,'window',.508);
    const rise=Math.min(w0*1.42,h*.55);
    for(let j=1;j<count;j++){
      const m=2*j/count-1,H0=h-rise+rise*lancet(Math.acos(m));
      band('trim',F,u+w0*m,Math.max(.047,w0*.021),y,y+H0,light,.589,.396);
    }
    if(d>1&&room(98)){
      for(let j=1;j<=3;j++)band('trim',F,u,w0,y+(h-rise)*j/3,y+(h-rise)*j/3+.062,light,.563,.396);
      band('trim',F,u,w0*1.144,y-.19,y+.036,light,.723,.224);
    }
  }

  for(const {x,z,t,tower,h} of belfries)if(d&&room(164)){
    const y=has('flat')?h+t*.78:tower;
    for(const i of [-1,1])for(const j of [-1,1]){
      const X=x+i*t*.933,Z=z+j*t*.933;
      box('trim',X,Z,t*.125,t*.125,y-t*.17,y+t*.19,light);
      cyl('roof',X,Z,y+t*.16,y+t*1.13,t*.184,masonry,6,.039);
    }
  }

  for(const {x,z,t,tower,h} of belfries)if(d&&room(430)){
    const top=has('flat')?h:tower;
    for(const [F] of walls(x,z,t,t)){
      band('trim',F,0,t+.15,top-.07,top+.39,light,.25,-.31);
      for(let j=-3;j<=3;j++)band('wall',F,j*t*.234,t*.073,top+.32,top+t*.245,masonry,.19,-.25);
    }
  }

  if(d){
    const F=has('west')?walls(0,0,a,b)[1][0]:front;
    tracery(F,0,e*.175,a*.29,H*.84,7);
  }

  if(d)for(const [F] of walls(0,0,a,b).slice(2)){
    for(let i=0;i<=bays;i++)if(room(120)){
      const u=b*(2*i/bays-1),w0=Math.min(.72,b/bays*.169);
      const depth=has('gothic')?1.63:.64;
      band('wall',F,u,w0*1.19,.13,e*.314,masonry,depth+.38,-.13);
      band('trim',F,u,w0*1.246,e*.307,e*.339,light,depth+.42);
      band('wall',F,u,w0,e*.329,e*.716,masonry,depth+.13);
      band('trim',F,u,w0*1.038,e*.697,e*.729,light,depth+.188);
      if(d>1){
        band('wall',F,u,w0*.85,e*.725,e*.949,masonry,depth+.04);
        
      }
    }
  }
  // Profiles around openings. Keep the reveals as a complete group at each distance.
  arches.sort((a,b)=>b.w*b.h-a.w*a.h);
  const wedges=[3,6,10,16][d];
  for(const {F,u,y,w,h,rise,offset,slot,c} of arches){
    if(!room((wedges+2)*12)||faces>budget*.54)break;
    const spring=y+h-rise,frame=Math.min(.09+h*.032,w*.32,.46),tone=surfaces.wall.graph==='wood_vertical'?wood:light;
    for(let sign of [-1,1])band('trim',F,u+sign*(w+frame*.42),frame*.5,y,spring+.01,tone,offset+.08,offset-.065);
    for(let j=0;j<wedges;j++){
      const a=(j+.01)*Math.PI/wedges,b=(j+.99)*Math.PI/wedges;
      const key=j===Math.floor(wedges/2),q=key?1.32:1;
      const P=(t,r,z)=>F.P(u+(w+frame*r)*Math.cos(t),spring+(rise+frame*r)*lancet(t),z);
      const edge=z=>[P(a,-.08,z),P(a,q,z),P(b,q,z),P(b,-.08,z)];
      relief('trim',edge(offset+(key?.124:.085)),edge(offset-.066),vary(tone,j%2?.92:1));
    }
    if(d>=2&&room(72)&&slot==='window'&&w>.28){
      for(let sign of [-1,1])band('trim',F,u+sign*w*.52,Math.min(.046,w*.068),y,spring+rise*.77,tone,offset+.087,offset-.03);
      for(let j=1;j<=3;j++)band('trim',F,u,.97*w,y+(spring-y)*j/4,y+(spring-y)*j/4+.041,tone,offset+.063,offset-.02);
      band('trim',F,u,w,spring-.042,spring+.041,tone,offset+.077,offset-.02);
    }else if(d>=2&&room(60)&&slot==='door'&&y<1&&h>1.25){
      for(let i=0;i<5;i++)band('door',F,u+w*((2*i+1)/5-1),.189*w,y,spring,vary(c,i%2?.96:1.2),offset+.031,offset-.05);
    }
  }
  // Dress eaves, window casings and cap stones before allocating small-scale surface relief.
  for(let p of roofs){
    if(!room(12)||faces>budget*.76)break;
    panel(p,.001,.999,.001,Math.min(.35,.16/p.h),.065,vary(p.color,.82));
  }
  if(d>0)for(let p of frames){
    if(!room(48)||faces>budget*.72)break;
    let m=Math.min(.13,.055/p.w),v=Math.min(.15,.06/p.h);
    for(let x of [0,1-m])panel(p,x,x+m,.001,.999,.052,stone);
    for(let y of [0,1-v])panel(p,m,1-m,y,y+v,.049,stone);
  }
  for(let p of fronts){
    if(!room(12)||faces>budget*.78)break;
    if(p.h<1||p.w<.7)continue;
    panel(p,.002,.998,1-Math.min(.12,.22/p.h),.998,.085,vary(p.color,1.16));
  }

  function finish(planes,roof){
    const boards=!roof&&surfaces.wall.graph==='wood_vertical';
    const seams=roof&&surfaces.roof.graph==='metal_painted';
    if(!roof&&surfaces.wall.graph==='plaster_lime')return;
    const s=d===2?2.68:1;
    for(const p of planes){
      if(p.w<.44||p.h<.51||p.area<1.78||p.u<.13)continue;
      const h=roof?.47:surfaces.wall.graph==='brick'?.33:.49;
      const w0=boards?.227:seams?.592:roof?.64:.968;
      const rows=boards||seams?1:Math.ceil(p.h/(s*h));
      const count=Math.max(2,Math.ceil((p.w+p.u)*.5/(s*w0)));
      if(!room(12*rows*(count+1)))continue;
      for(let j=0;j<rows;j++){
        const shift=j%2*.5;
        for(let i=0;i<count+shift;i++){
          const start=(Math.max(0,i-shift)+.015)/count;
          const end=(Math.min(count,i+1-shift)-.015)/count;
          const shade=1+.052*Math.sin(2.81*i+4.09*j+p.A[2]);
          panel(p,start,seams?start+.081/count:end,(j+.017)/rows,(j+.98)/rows,
            (seams?.045:roof?.032:.023)*shade,vary(p.color,seams?.82:shade));
        }
      }
    }
  }
  if(d>=2){finish(roofs,true);finish(fronts,false);}


}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "corn_palace_mitchell",
  "title": "The Corn Palace",
  "anchor": [
    -98.0248799,
    43.7147755
  ],
  "heading": 89,
  "footprint": [
    46,
    94
  ],
  "description": "The Corn Palace — Mitchell arena behind a Moorish frontispiece, onion domes, finials and alternating maize-colored mural panels.",
  "estimates": [
    "Story coordinates are 700 m from the mapped arena. Domes and ornamental bands interpreted, no annual mural art reproduced. Approximate plan and orientation informed by the mapped outline."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/corn-palace-mitchell-wk",
      "license": "Qualla story overlay, factual reference only",
      "facts": "The South Dakota arena decorated entirely with corn murals that are redesigned every year - 275,000 ears of corn transformed into artwork celebrating agriculture, used for basketball games, concerts, and the annual Corn Palace Festival since 1892."
    },
    {
      "url": "https://www.openstreetmap.org/way/73851137",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Building control, projected east/south limits 365, -588, 459, -542 m from story point. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    },
    {
      "url": "https://www.openstreetmap.org/way/73851137",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "attraction control at east/south bounds 412, -562, 412, -562 m. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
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
  // Solid relief aperture. Both caps and each jamb are wound for one-sided rendering.
  function arch(F,u,y,w,h,c,slot='window',offset=.13,rise=Math.min(w,h*.45)){
    if(collect&&w>.16&&h>.5)arches.push({F,u,y,w,h,c,slot,offset,rise});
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

  const w=23, b=47, stoneColor=rgb("af8041"),clad=rgb("356463");
  function range(x,z,X,Z,H,p,bays=4,rows=2,gate=false){
    box('wall',x,z,X,Z,0,H,stoneColor);
    if(p)hip(out,'roof',x,z,H+.03,p,X+.35,Z+.35,Math.max(.12,X-Z*.76),Math.max(.13,Z-X*.76),clad);
    const roofType='corn';
    if(roofType==='stack'&&p>2&&X>4&&faces<budget*.52){
      for(let sign of [-1,1]){
        const q=x+sign*X*.57,t=H+p+.92;
        box('wall',q,z,.51,.81,H-.24,t,stoneColor);
        if(d)box('trim',q,z,.597,.897,t-.27,t+.05,light);
        if(d>1)for(let k of [-1,1])box('trim',q,z+k*.352,.161,.184,t,t+.393,stoneColor);
      }
    }
    if(d&&faces<budget*.51){
      if(roofType==='court'||roofType==='timber'||roofType==='stacks'){
        for(let j=1;j<rows;j++)box('trim',x,z,X+.185,Z+.185,H*j/rows-.195,H*j/rows+.119,ivory);
        box('trim',x,z,X+.362,Z+.362,H-.23,H+.06,ivory);
      }
      if(d>=2&&p>2&&X>6&&(roofType==='court'||roofType==='stack')){
        const count=Math.max(1,Math.min(9,Math.floor(X/3.4)));
        for(let j=0;j<count&&faces<budget*.4;j++){
          const q=x+X*.65*((2*j+1)/count-1),v=z+Z*.69,t=H+p*.36;
          box('wall',q,v,.745,Z*.22,H+.19,t+1.35,stoneColor);
          box('window',q,v+Z*.22,.432,.085,t+.095,t+1.154,glass);
          hip(out,'roof',q,v,t+1.26,1,.917,Z*.245,.072,Z*.205,clad);
          if(d===3)box('trim',q,v+Z*.221,.045,.097,t+.056,t+1.27,light);
        }
      }
      if(d>1&&roofType==='ruin'&&!p){
        for(let sign of [-1,1])for(let k=1;k<=9;k++)
          box('trim',x+sign*(X-.25),z+Z,.327,.155,k*H/10-.17,k*H/10+.17,stoneColor);
      }
    }

    if(!d)return;
    box('trim',x,z,X+.21,Z+.21,H-.57,H-.11,stoneColor);
    for(let [idx,[F,u]] of walls(x,z,X,Z).entries()){
      const nBay=d===1?Math.min(3,bays):idx<2?bays:Math.min(6,Math.max(1,Math.round(Z/2.2)));
      if(!p&&d>1)for(let j=0;j<Math.min(18,2*nBay+1);j++){
        let step=2*u/Math.min(18,2*nBay+1);
        band('trim',F,-u+(j+.5)*step,step*.29,H-.18,H+.94,stoneColor,.07,-.68);
      }
      if(gate&&idx===0)arch(F,0,.1,Math.min(X*.42,2.42),Math.min(6,H*.68),shade,'door',.38);
      for(let row=0;row<rows;row++)for(let j=0;j<nBay;j++){
        const pos=u*((2*j+1)/nBay-1),y=H*(row+.23)/rows,r=Math.min(.7,u*.42/nBay),h=H*.47/rows;
        if(gate&&idx===0&&y<6&&Math.abs(pos)<3)continue;
        band('window',F,pos,r,y,y+h,glass,.13);
          if(d===3&&faces<budget*.37){
            for(let sign of [-1,1])band('trim',F,pos+sign*(r+.063),.072,y-.09,y+h+.14,light,.225);
            band('trim',F,pos,r+.187,y+h+.003,y+h+.191,light,.273);
          }
        if(d>1){
          band('trim',F,pos,r+.13,y-.17,y+.05,light,.23);
          band('trim',F,pos,.057,y,y+h,light,.21);
          if(d===3)band('trim',F,pos,r+.03,y+h*.54,y+h*.54+.1,light,.22);
        }
      }
    }
  }
  function turret(x,z,r,h,p,sides=n){
    cyl('wall',x,z,0,h,r,stoneColor,sides);
    if(p)cyl('roof',x,z,h-.13,h+p,r+.47,clad,sides,.11);
    if(!d)return;
    cyl('trim',x,z,h-.75,h-.24,r+.28,stoneColor,sides);
    for(let j=0;j<8;j++){
      const F=radial(x,z,r,j*Math.PI/4);
        if(d>1&&faces<budget*.44)for(let m of [-1,1])band('trim',F,r*m*.173,.13,h-1.24,h-.38,stoneColor,.264,-.28);
      if(!p)band('trim',F,0,r*.18,h-.32,h+.88,stoneColor,.02,-.53);
      if(d>1||j%2===0){
        arch(F,0,h*.69,r*.124,h*.18,shade,'door',.12);
        if(d>=2)band('window',F,0,r*.09,h*.32,h*.41,glass);
      }
    }
  }
  function court(R,H,p,open=false){
    range(0,-b+R,w,R,H,p,Math.min(11,Math.round(w/2.42)),2);
    if(!open)range(0,b-R,w,R,H-.32,p,Math.min(11,Math.round(w/2.42)),2,true);
    for(let s of [-1,1])range(s*(w-R),open?R:0,R,b-(open?1:2)*R+.38,H-.62+s*.12,p*.93,2,2);
  }
  range(0,-7,22.4,39.27,14.26,3.61,12,2);range(0,38,22.92,8.87,10.71,1.47,9,2,true);for(let i=-2;i<=2;i++){const x=9.67*i,r=i===0?4.51:Math.abs(i)===1?1.87:3.12,y=i===0?19:Math.abs(i)===1?15:17.4;
cyl('wall',x,43,9,y,r*.84,stoneColor,n);lathe(out,'roof',[x,43],[[y-.11,r,r],[y+r*.61,r*1.23,r*1.23],[y+r*1.22,r*.74,r*.74],[y+r*1.67,.08,.08]],n,i===0?clad:rgb("447b78"),{capBottom:true});cyl('trim',x,43,y+r*1.6,y+r*1.7+1,.13,wood,n)}
if(d)for(let s of [-1,1])for(let j=0;j<10;j++){const F=walls(0,-7,22.4,39.27)[s<0?2:3][0],v=(j-4.5)*7.75;band('wall',F,v,3.63,3.13,11.79,j%2?gold:tile,.34);roundel(F,v,7.47,2.57,.44,j%2?tile:light);if(d>1)for(let m=-4;m<=4;m++)band('trim',F,v+m*.37,.127,5.74,7.91+Math.cos(m*.63)*2.16,wood,.52)}
  box('trim',0,47.45,12.43,.42,8.61,11.86,rgb('573664'));box('trim',0,47.9,12.03,.083,8.91,11.51,rgb('efd690'));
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
  // Profiles around openings. Keep the reveals as a complete group at each distance.
  arches.sort((a,b)=>b.w*b.h-a.w*a.h);
  const wedges=[3,5,9,15][d];
  for(const {F,u,y,w,h,rise,offset,slot,c} of arches){
    if(!room((wedges+2)*12)||faces>budget*.54)break;
    const spring=y+h-rise,frame=Math.min(.09+h*.032,w*.32,.46),tone=surfaces.wall.graph==='wood_vertical'?wood:light;
    for(let sign of [-1,1])band('trim',F,u+sign*(w+frame*.42),frame*.5,y,spring+.01,tone,offset+.08,offset-.065);
    for(let j=0;j<wedges;j++){
      const a=(j+.01)*Math.PI/wedges,b=(j+.99)*Math.PI/wedges;
      const key=j===Math.floor(wedges/2),q=key?1.32:1;
      const P=(t,r,z)=>F.P(u+(w+frame*r)*Math.cos(t),spring+(rise+frame*r)*Math.sin(t),z);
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
  const wall=surfaces.wall.graph,woodwork=wall==='wood_vertical',plaster=wall==='plaster_lime';
  // Stagger the joints of ashlar and brick courses, and align timber boards, roof tiles and seams to their host faces.
  function courses(items,limit,roof){
    const sum=items.reduce((s,p)=>s+p.area,0);
    const size=Math.sqrt(Math.max(.01,sum*12/Math.max(12,limit-faces)));
    for(let p of items){
      if(!room(12)||faces>=limit)break;
      const boards=!roof&&woodwork&&p.slot==='wall',ribs=roof&&surfaces.roof.graph==='metal_painted';
      const sy=Math.max(.13,size*(roof?.85:.69));
      const rows=boards||ribs?1:Math.max(1,Math.ceil(p.h/sy-.24));
      if((boards||ribs)&&p.w<.35)continue;
      for(let j=0;j<rows;j++){
        let v0=j/rows,v1=(j+1)/rows,span=p.w+(p.u-p.w)*(v0+v1)*.5;
        const count=boards||ribs?Math.min(Math.ceil(span/.105),Math.max(2,Math.round(p.area/(size*size)))):Math.max(1,Math.round(span/size*(roof?.84:.71)));
        const stagger=(j%2&&count>1)?.5:0;
        const depth=roof?.028:plaster?.019:.037;
        const margin=Math.min(.04,.011*count/span);
        if(rows===1&&count===1)continue;
        for(let i=0;i<count+stagger;i++){
          if(!room(12)||faces>=limit)return;
          const x=(Math.max(0,i-stagger)+margin)/count,X=(Math.min(count,i+1-stagger)-margin)/count;
          const q=Math.sin(i*5.29+j*2.77+p.A[0]*4.32+p.C[2]*1.51);
          const tint=1+q*(plaster?.04:boards?.14:.1);
          panel(p,x,ribs?x+(X-x)*.09:X,v0+.018/rows,v1-.018/rows,depth*(1.09+.24*q),vary(p.color,tint));
        }
      }
    }
  }
  const share=roofs.length&&fronts.length?.4:1;
  courses(roofs,faces+(budget-faces)*share,true);
  courses(fronts,budget,false);

}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;

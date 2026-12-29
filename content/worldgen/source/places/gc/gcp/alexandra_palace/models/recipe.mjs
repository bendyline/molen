import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "alexandra_palace",
  "title": "Alexandra Palace",
  "anchor": [
    -0.1308189,
    51.5942475
  ],
  "heading": 317,
  "footprint": [
    272,
    124
  ],
  "description": "Alexandra Palace — Alexandra Palace with arched Great Hall, rose window, pavilion roofs, long brick galleries and the eastern transmission mast.",
  "estimates": [
    "Facade details, minor projections, roof pitches and unsurveyed heights are interpretive. Approximate plan and orientation informed by the mapped outline."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/alexandra-palace-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Ally Pally has burned twice, served as an internment camp, broadcast the world's first regular television service, hosted Led Zeppelin and the PDC World Darts Championship — and has somehow remained, as promised, the People's Palace."
    },
    {
      "url": "https://www.openstreetmap.org/way/4768526",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Building control, projected east/south limits -126, -132, 120, 110 m from story point. Mapped height 14 m. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    }
  ],
  "wikidata": "Q254650"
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

  const room=cost=>faces+cost<=budget;
  const bodyHue=rgb("a27a52"),edgeHue=rgb("c69659");

  const w=136, b=62, stoneColor=bodyHue,clad=rgb("657166");
  function range(x,z,X,Z,H,p,bays=4,rows=2,gate=false){
    box('wall',x,z,X,Z,0,H,stoneColor);
    if(p)hip(out,'roof',x,z,H+.03,p,X+.35,Z+.35,Math.max(.12,X-Z*.76),Math.max(.13,Z-X*.76),clad);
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
        if(d===3){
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
  range(0,34,132.41,13.46,14.2,4.41,42,2);range(0,-42,129,12.11,13.64,5.12,36,2);
for(let s of [-1,1]){range(102*s,-2,20,51.82,17.45,5.66,8,2);range(67*s,-4,11,36.42,16.3,5.23);range(123*s,43,10.14,10.79,22.4,6.73,4,3)}
box('wall',0,-2,33.42,58,0,17.31,stoneColor);
for(let j=-4;j<=4;j++){let h=17.4+12.72*Math.sqrt(1-(j/4.58)**2);box('roof',7.36*j,-2,3.68,58.37,17.21,h,clad)}
const F=walls(0,-2,33.42,58)[0][0];
roundel(F,0,17.6,8.71,.63,light);roundel(F,0,17.6,7.93,.71,glass,'window');
if(d)for(let j=-5;j<=5;j++)arch(F,j*5.33,.36,2.17,7.72,glass);
for(let x of [117.9,128.1])for(let z of [38,48])box('trim',x,z,.37,.37,21,55,shade);
for(let j=0;j<6;j++)box('trim',123,43,5.62,5.52,29+j*5,29.67+j*5,slate);
cyl('trim',123,43,54,74,2.12,shade,8,.21);

  function exteriorDetails(){
  if(room(12*n)){
    cyl('wall',107,23,14.53,20,14.74,bodyHue,n);
    cap(107,23,19.77,15.37,14.92,rgb('5d8289'));
  }
  if(d)for(let [y,r]of [[20,15.46],[25,14.32],[29.87,11.03]])if(room(n*4))cyl('trim',107,23,y,y+.24,r,edgeHue,n);
  }
  exteriorDetails();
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

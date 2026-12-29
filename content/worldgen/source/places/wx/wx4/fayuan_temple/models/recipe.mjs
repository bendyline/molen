import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "fayuan_temple",
  "title": "Fayuan Temple",
  "anchor": [
    116.3637048,
    39.8834411
  ],
  "heading": 2,
  "footprint": [
    27,
    20
  ],
  "description": "Fayuan Temple — Fayuan’s timber hall and axial gateway with matched bell and drum pavilions.",
  "estimates": [
    "Facade details, minor projections, roof pitches and unsurveyed heights are interpretive. Approximate plan and orientation informed by the mapped outline."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/fayuan-temple-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "One of Beijing's oldest Buddhist temples, founded in 645 by Emperor Taizong of Tang to honor soldiers killed in his campaign against Goguryeo, shelters priceless statues spanning fourteen centuries."
    },
    {
      "url": "https://www.openstreetmap.org/way/646701424",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Building control, projected east/south limits 1, -16, 15, -7 m from story point. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    },
    {
      "url": "https://www.openstreetmap.org/way/646701867",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "building control at east/south bounds -13, 17, -6, 24 m. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    },
    {
      "url": "https://www.openstreetmap.org/way/30834367",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "place_of_worship control at east/south bounds 17, -20, 17, -20 m. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    },
    {
      "url": "https://www.openstreetmap.org/way/646701758",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "building control at east/south bounds 22, 15, 28, 22 m. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    },
    {
      "url": "https://www.openstreetmap.org/way/646701449",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "building control at east/south bounds -8, 38, 21, 45 m. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    }
  ],
  "wikidata": "Q1399104"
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

  const w=13.5,b=10,H=4.46,h=3.92,levels=1,timber=rgb('913c38'),tiles=rgb('474345'),accent=rgb('26475a'),step=0.78;
  box('foundation',0,0,w,b,0,.96,stone);

  function sweptEave(X,Z,y,h0){
    const m=[2,6,12,24][d],rise=h0*.21,rim=Math.min(.259,h0*.051);
    const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
    for(let i=0;i<4;i++){
      const [a,b]=corners[i],[c,e]=corners[(i+1)%4];
      const point=(q,f,l)=>[(a+(c-a)*q)*X*(1-.26*f),y+h0*.36*f+rise*(1-f)*Math.pow(2*q-1,4)-l,(b+(e-b)*q)*Z*(1-.28*f)];
      for(let j=0;j<m;j++){
        const p=j/m,q=(j+1)/m,A=point(p,0,0),B=point(q,0,0),C=point(p,1,0),D=point(q,1,0);
        const E=point(p,0,rim),F=point(q,0,rim),G=point(p,1,rim),J=point(q,1,rim);
        quad4(out,'roof',A,C,D,B,tiles);
        quad4(out,'trim',E,A,B,F,accent);
        quad4(out,'trim',E,F,J,G,timber);
        quad4(out,'trim',G,J,D,C,timber);
      }
    }
  }
  for(let i=0;i<levels;i++){
    const X=w*(step**i),Z=b*(step**i),x=X*.75,z=Z*.74,y=i*(H+h*.56)+.91,e=y+H;
    if(i)box('trim',0,0,X*.96,Z*.96,y-h*.47,y+.02,timber);
    box('wall',0,0,x,z,y-.24,e,timber);
    sweptEave(X,Z,e+.03,h);
    hip(out,'roof',0,0,e+h*.36,h*.64,X*.74,Z*.72,Math.max(X*.302,(X-Z)*.69),.17,tiles);
    box('trim',0,0,Math.max(X*.32,(X-Z)*.71),.207,e+h-.071,e+h+.183,tiles);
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
  // Cantilevered interlocking bracket arms and closely spaced purlin ends.
  if(d>=2)for(let j=0;j<levels;j++){
    const X=w*(step**j),Z=b*(step**j),y=.91+j*(H+.56*h)+H;
    const bays=Math.min(11,Math.max(3,Math.round(X/1.8))|1);
    for(let i=0;i<=bays;i++)for(let s of [-1,1]){
      const x=(i*2/bays-1)*X*.9;
      box('trim',x,s*Z*.85,.16,.147*Z,y-.65,y-.4,timber);
      box('trim',x,s*Z*.9,Math.min(.72,X*.84/bays),.15,y-.56,y-.33,tiles);
      if(d===3){
        box('trim',x,s*Z*.93,.13,.085*Z,y-.54,y-.29,timber);
        for(let a of [-1,1])box('trim',x+a*Math.min(.49,X*.6/bays),s*Z*.94,.09,.066*Z,y-.48,y-.25,gold);
      }
    }
    if(d===3)for(let [F,u]of walls(0,0,X,Z)){
      const count=Math.ceil(u/.15);
      for(let k=0;k<count;k++)band('trim',F,u*((2*k+1)/count-1),.062,y-.32,y-.17,timber,.098,-.64);
    }
  }
for(let x of [-16,16]){box('wall',x,24,3.51,3.46,0,6.71,timber);hip(out,'roof',x,24,6.77,4.28,4.64,4.64,.18,.17,tiles)}
box('wall',0,49,13.33,3.26,0,4.41,timber);hip(out,'roof',0,49,4.47,3.63,14.53,4.63,8.71,.18,tiles);arch(walls(0,49,13.33,3.26)[0][0],0,.03,1.81,3.84,shade,'door');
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
if(d)for(let i=0;i<levels;i++){
      const X=w*step**i,Z=b*step**i,y=.91+i*(H+.56*h),e=y+H;
      
      if(i===levels-1){
        box('trim',0,Z*.977,X*.089,.123,e-H*.511,e-H*.063,gold);
        box('door',0,Z*.985+.14,X*.079,.071,e-H*.486,e-H*.089,accent);
      }

      for(let s of [-1,1]){
        box('trim',0,s*Z*.889,X*.932,.155,e-.987,e-.546,accent);
        if(d>1&&room(351)){
          for(let j=-12;j<=12;j++)box('trim',j*X*.071,s*Z*.91,X*.019,.115,e-.958,e-.627,j%2?gold:timber);
        }
      }
    }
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

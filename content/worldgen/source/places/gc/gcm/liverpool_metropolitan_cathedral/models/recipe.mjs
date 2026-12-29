import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "liverpool_metropolitan_cathedral",
  "title": "Liverpool Metropolitan Cathedral",
  "anchor": [
    -2.9687383,
    53.404713
  ],
  "heading": 16,
  "footprint": [
    74,
    74
  ],
  "description": "Liverpool Metropolitan Cathedral — circular altar hall in a concrete cone with radial buttresses and a colored glass lantern inside a crown of sixteen pinnacles.",
  "estimates": [
    "Facade details, minor projections, roof pitches and unsurveyed heights are interpretive. Approximate plan and orientation informed by the mapped outline."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/liverpool-metropolitan-cathedral-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Three cathedrals were designed for this Liverpool hilltop before one was actually built -- the one locals call 'Paddy's Wigwam,' a concrete crown of glass inspired by Dante's vision of the Holy Trinity."
    },
    {
      "url": "https://www.openstreetmap.org/way/230129487",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Building control, projected east/south limits -26, -40, 48, 39 m from story point. Mapped height 18 m. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    },
    {
      "url": "https://www.openstreetmap.org/way/230129486",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "building_part control at east/south bounds -1, -11, 21, 10 m, height 60 m. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    },
    {
      "url": "https://www.openstreetmap.org/way/371020470",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "building_part control at east/south bounds 0, -2, 1, -1 m, height 84.9 m. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    },
    {
      "url": "https://www.openstreetmap.org/way/230129489",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "building_part control at east/south bounds -21, -31, 40, 30 m, height 49 m. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    }
  ],
  "wikidata": "Q1470975"
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "concrete_plain",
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
    "graph": "metal_painted",
    "roughness": 0.49,
    "metallic": 0.36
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
  const shade=rgb('363434'),light=rgb('ebd9b4'),gold=rgb('e3ad45'),stone=rgb('baa487'),glass=rgb('3c5362'),slate=rgb('4a4551'),tile=rgb('ad573c'),wood=rgb('63432d'),ivory=rgb('aaa293');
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

  const w=37, b=37;
cyl('wall',0,0,0,17.91,36,ivory,32);
cyl('roof',0,0,17.8,48.2,31.2,slate,32,10.4);
cyl('window',0,0,48,60,10.33,rgb("7b6645"),32);
cyl('trim',0,0,59.8,60.92,11.2,ivory,16);
for(let i=0;i<16;i++){
 const a=2*Math.PI*i/16,F=radial(0,0,0,a),s=Math.sin(a),c=Math.cos(a);
 cyl('wall',s*10.61,c*10.61,47.71,84.9,.77,ivory,d?10:4,.16);
 if(d){
  band('window',F,0,5.86,2.14,16.25,glass,36.1,34.5);
  for(let j=0;j<(d===1?3:12);j++){let count=d===1?3:12;band('trim',F,0,.81,16+30*j/count,16.3+30*(j+1)/count,ivory,34.64-21*j/count,26-21*j/count)}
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
if(d){
      for(let y of [48.17,53.76,59.161,66.357,73.442])if(room(195)){
        for(let j=0;j<16;j++)band('trim',radial(0,0,10.49,(j+.5)*Math.PI/8),0,2.16,y,y+.174,rgb('776e60'),.153,-.121);
      }
      if(d>1)for(let i=0;i<64;i++){
        const t=i*Math.PI/32;
        cyl('trim',Math.sin(t)*10.411,Math.cos(t)*10.411,48.14,60,.068,gold,6);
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

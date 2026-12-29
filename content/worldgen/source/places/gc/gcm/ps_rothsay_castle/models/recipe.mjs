import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "ps_rothsay_castle",
  "title": "PS Rothsay Castle",
  "anchor": [
    -4.01688,
    53.31562
  ],
  "heading": 109,
  "footprint": [
    9,
    34
  ],
  "description": "PS Rothsay Castle — Historical interpretation of the paddle steamer before the loss in 1831, with side wheels, deckhouse, mast and funnel.",
  "estimates": [
    "Reconstruction of a period coastal paddle steamer at the approximate wreck location. Vessel dimensions, heading and fittings estimated. Point-based placement. Plan size and heading are estimates unless described above."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/ps-rothsay-castle-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "A summer day-trip from Liverpool to Beaumaris ended on the Lavan Sands on 18 August 1831 with the loss of 130 of the 150 souls aboard, in a disaster that founded two lifeboat stations and a lighthouse."
    }
  ],
  "wikidata": "Q7370505",
  "historical": true,
  "appearance": {
    "kind": "historical",
    "currentWorldEligible": false,
    "representedDate": "1831-07-01",
    "validFrom": "1831-01-01",
    "validUntil": "1831-12-31"
  },
  "elevation": 0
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
    "graph": "wood_vertical",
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

  const w=4.5, b=17;
lathe(out,'wall',[0,0],[[0,2.41,14.62],[1.23,3.01,16.3],[2.38,3.26,17.04]],n*2,shade,{capTop:true,capBottom:true});
lathe(out,'roof',[0,0],[[2.28,3.33,17.15],[2.51,3.32,17.14]],n*2,wood,{capTop:true,capBottom:true});
box('wall',0,0,2.23,5.07,2.41,4.37,ivory);box('trim',0,0,2.39,5.23,4.14,4.5,wood);
cyl('wall',0,-1,4.35,10.09,.68,rgb("aa7032"),n,.59);cyl('trim',0,-1,9.34,10.12,.65,shade,n);cyl('wall',0,10,2.34,13,.21,wood,n,.086);
for(let s of [-1,1]){let x=s*3.34;box('wall',x,0,.99,2.37,.89,3.34,shade);
 for(let i=0;i<(d?19:7);i++){let theta=Math.PI*i/(d?18:6);let z=2.45*Math.cos(theta);let y=2.05+2.47*Math.sin(theta);box('trim',x,z,1.13,d?.24:.62,2.01,y,ivory);if(d)box('wall',x+s*1.14,z,.065,.078,2.02,y-.01,wood)}
 if(d)for(let j=0;j<7;j++)box('window',2.23*s,1.33*(j-3),.07,.47,2.93,3.84,glass);
}
// Dark rubbing strakes around the hull, rail stanchions and upper/lower rails.
if(d>=2){
 const pts=d===2?52:148;
 const edge=(i)=>[3.24*Math.sin(2*Math.PI*i/pts),16.91*Math.cos(2*Math.PI*i/pts)];
 for(let i=0;i<pts;i++){
   let [x,z]=edge(i),[X,Z]=edge(i+1),L=Math.hypot(X-x,Z-z);
   let F=facade([x,z],[(X-x)/L,(Z-z)/L]);
   band('trim',F,L*.5,L*.53,2.19,2.31,ivory,.16,-.13);
   if(Math.abs(z)>2.94&&Math.abs(Z)>2.94){
    cyl('trim',x,z,2.42,3.54,.047,wood,d===2?6:12);
    for(let y of [2.91,3.46])band('trim',F,L*.5,L*.58,y,y+.081,y===2.91?shade:wood,.061,-.061);
   }
 }
 if(d>=2){
  for(let z of [-12,-7,7,12]){
    box('wall',0,z,.97,1.21,2.46,2.87,wood);
    if(d===3)for(let j=-7;j<=7;j++)box('trim',0,z+j*.15,.94,.061,2.84,2.96,light);
  }
  if(d===3)for(let j=-19;j<=19;j++){
   let x=.11*j,b0=16.69*Math.sqrt(1-(x/3.32)**2);
   box('trim',x,0,.049,b0,2.49,2.557,wood);
  }
  for(let s of [-1,1]){
   box('trim',s*2.3,0,.05,5.06,3.92,4.03,wood);
   if(d===3)for(let j=-3;j<=3;j++)for(let k=-2;k<=2;k++)box('trim',s*2.33,1.33*j+.22*k,.043,.024,2.92,3.88,wood);
  }
  if(d===3)for(let t=0;t<8;t++)cyl('trim',0,-1,4.74+.67*t,4.845+.67*t,.706-.009*t,shade,n);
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

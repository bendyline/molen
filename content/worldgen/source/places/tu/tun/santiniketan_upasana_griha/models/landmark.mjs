import { facade, fbox, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../mandir-plan.json' with { type: 'json' };

export const surfaces = {
  marble: { slot: 'foundation', graph: 'stone_marble', roughness: .84 },
  brick: { slot: 'foundation', graph: 'brick_flemish', roughness: .93 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: .84 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: .91 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: .92 },
  ridge: { slot: 'roof', graph: 'clay_fired', roughness: .94 },
  glass: { slot: 'window', localRef: 'upasana-tinted-prayer-hall-glass', roughness: .29,
    alphaMode: 'BLEND', doubleSided: true, baseColorFactor: [1, 1, 1, .61] },
};
const marble=rgb('ddd1b7'), worn=rgb('c5a889'), terracotta=rgb('985f47'), blackwood=rgb('645642');
const ivory=rgb('dcc6a0'), light=rgb('e2d0b0'), cream=rgb('eee2c8'), wood=rgb('b79b70');
const tile=rgb('665549'), red=rgb('b67550'), green=rgb('657360'), amber=rgb('a68b54');
const clear=rgb('8f9989'), teal=rgb('6d7a6d'), ruby=rgb('aa4c36'), straw=rgb('ccb169');
const palette=[clear,teal,clear,green,clear,amber,clear,straw,teal,clear];
const {frame:{origin,along,across},rimGrade}=plan;
const x0=1.07,x1=15.51,z0=-8.77,z1=-1.04,midX=(x0+x1)/2,midZ=(z0+z1)/2;
const floor=.73,eave=4.58,top=6.68;
const ground=(u,z)=>origin.map((v,i)=>v+along[i]*u+across[i]*z);
const P=(u,z,y)=>{const [x,v]=ground(u,z);return[x,y,v];};
const line=(u,z,dx,dz)=>facade(ground(u,z),along.map((v,i)=>v*dx+across[i]*dz));
const axis=line(0,0,1,0);
const mix=(a,b,t)=>a+(b-a)*t;
const tint=(c,s)=>c.map(v=>v*s);
const original=(i,j)=>((i*63+j*97+(i%9)*31+19)%151)/151;
const box=(o,s,x,X,z,Z,y,Y,c,bottom=false)=>fbox(o,s,axis,x,X,y,Y,z,Z,c,{bottom});

function segment(out,slot,F,a,b,s,d,color,double=false){
  const dx=b[0]-a[0],dy=b[1]-a[1],mag=Math.hypot(dx,dy);
  if(mag<1e-8)return;
  const u=-dy*s/(2*mag),y=dx*s/(2*mag);
  const A=F.P(a[0]+u,a[1]+y,d),B=F.P(a[0]-u,a[1]-y,d),C=F.P(b[0]-u,b[1]-y,d),D=F.P(b[0]+u,b[1]+y,d);
  quad4(out,slot,A,B,C,D,color);
  if(double)quad4(out,slot,D,C,B,A,color);
}

function path(out,slot,F,points,s,d,c,double=false){
  for(let i=1;i<points.length;i++)segment(out,slot,F,points[i-1],points[i],s,d,c,double);
}
const arc=(u,y,w,h,steps,a=0,b=Math.PI)=>Array.from({length:steps+1},(_,i)=>{
  const t=mix(a,b,i/steps);
  return [u+w*Math.cos(t),y+h*Math.sin(t)];
});
const span=(p,c,q,n)=>Array.from({length:n+1},(_,i)=>{
  const t=i/n,k=1-t;
  return p.map((v,j)=>k*k*v+2*k*t*c[j]+t*t*q[j]);
});

function pane(out,F,slot,a,b,y,h,d,c){
  quad4(out,slot,F.P(a,y,d),F.P(b,y,d),F.P(b,h,d),F.P(a,h,d),c);
}

function terrace(out,detail){
  const earth=Math.min(...rimGrade)-.14;
  box(out,'brick',.33,16.22,-9.55,-.34,earth,.527,terracotta);
  box(out,'marble',.44,16.11,-9.42,-.46,.513,.649,worn);
  box(out,'marble',x0-.22,x1+.22,z0-.23,z1+.23,.633,floor,marble);
  if(detail===0)return;
  const stairs=[
    [line(midX,-.43,1,0),2.74,.25], [line(midX,-9.50,-1,0),2.74,-.21],
    [line(.49,midZ,0,1),2.77,-.06], [line(16.09,midZ,0,-1),2.75,.02],
  ];
  for(const [i,[F,w,level]] of stairs.entries()){
    const n=detail===1?2:4;
    for(let j=0;j<n;j++){
      const d=.31-(j+1)*.72/n, height=mix(level,.646,(j+1)/n);
      const span=w-(j/n)*.19;
      fbox(out,'marble',F,-span,span,level-.19,height,d,d+.745/n,tint(worn,.99+original(i,j)*.13));
      if(detail>1)fbox(out,'marble',F,-span-.015,span+.015,height-.036,height+.007,d+.55/n,d+.804/n,marble);
    }
    if(detail===3){
      fbox(out,'brick',F,-w-.22,-w-.04,level-.09,.653,-.48,.318,terracotta);
      fbox(out,'brick',F,w+.04,w+.22,level-.09,.653,-.48,.318,terracotta);
    }
  }
}

function roof(out,detail){
  const a=[.045,-.06],b=[16.53,-.06],c=[16.53,-9.79],d=[.045,-9.79];
  const f=[10.85,midZ],g=[5.75,midZ];
  const patches=[[a,b,f,g],[c,d,g,f],[b,c,f,f],[d,a,g,g]];
  const pitch=(a,b,c,d,expand=.0)=>{
    const A=P(...a,eave+expand),B=P(...b,eave+expand),C=P(...c,top+expand),D=P(...d,top+expand);
    if(c===d)tri(out,'roof',A,B,C,tile);
    else quad4(out,'roof',A,B,C,D,tile);
  };
  for(const [i,[a,b,c,d]] of patches.entries()){
    pitch(a,b,c,d);
    const F=line(...a,b[0]-a[0],b[1]-a[1]);
    const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
    fbox(out,'wood',F,0,len,eave-.172,eave+.008,-.150,0,wood,{bottom:true});
    const soffit=eave-.145;
    quad4(out,'wood',F.P(0,soffit,-.08),F.P(1.12,soffit+.014,-1.22),
      F.P(len-1.12,soffit+.014,-1.22),F.P(len,soffit,-.08),tint(wood,.96));
    if(detail===0)continue;
    fbox(out,'ridge',F,.025,len-.025,eave+.006,eave+.074,-.116,.010,red,{bottom:true});
    fbox(out,'wood',F,.04,len-.04,eave-.176,eave-.129,-.19,.024,ivory,{bottom:true});
    if(detail>1){
      for(let u=.12;u<len-.09;u+=detail===3?.238:.47){
        fbox(out,'wood',F,u-.042,u+.042,eave-.232,eave-.124,-.30,-.024,tint(wood,.94+original(Math.round(u*10),i)*.16));
      }
      const rows=detail===3?16:9;
      for(let j=1;j<rows;j++){
        const t=j/rows;
        const h=mix(eave,top,t)+.0055,dY=.035/rows;
        const l=a.map((v,k)=>mix(v,d[k],t)),r=b.map((v,k)=>mix(v,c[k],t));
        const L=a.map((v,k)=>mix(v,d[k],t+1/rows*.13)),R=b.map((v,k)=>mix(v,c[k],t+1/rows*.13));
        const segments=detail===3?Math.ceil(len*(1-t)/1.14):2;
        for(let k=0;k<segments;k++){
          const j0=k/segments,j1=(k+1)/segments;
          const p=(a,b,t,h)=>P(...a.map((v,k)=>mix(v,b[k],t)),h);
          quad4(out,'roof',p(l,r,j0,h),p(l,r,j1,h),p(L,R,j1,h+dY),p(L,R,j0,h+dY),tint(tile,.95+.27*original(j,k+i*3)));
        }
      }
    }
  }
  const sections=detail===2?6:detail===1?4:2;
  const runs=[[g,f],[g,a],[g,d],[f,b],[f,c]];
  for(const [i,[p,q]] of runs.entries()){
    const F=line(...p,q[0]-p[0],q[1]-p[1]);
    const l=Math.hypot(q[0]-p[0],q[1]-p[1]);
    const drops=i>0;
    for(let j=0;j<(detail===3?Math.ceil(l/.30):sections);j++){
      const count=detail===3?Math.ceil(l/.30):sections;
      const a=l*j/count,b=Math.min(l*(j+1)/count,l-(drops?.13:0));
      const y=x=>drops?mix(top,eave,x/l):top;
      const c=tint(red,.9+.24*original(i,j));
      const ring=(u)=>[[-.119,.008],[-.086,.089],[0,.132],[.086,.089],[.119,.008]].map(([d,h])=>F.P(u,y(u)+h,d));
      const A=ring(a),B=ring(b);
      for(let i=0;i<A.length-1;i++)quad4(out,'ridge',A[i],A[i+1],B[i+1],B[i],c);
    }
  }
  const F=line(midX,midZ,1,0);
  fbox(out,'ridge',F,-.103,.103,top+.061,top+.249,-.082,.082,red);
  const A=P(midX,midZ,top+.50);
  for(const [a,b] of [[[-.043,-.047],[.043,-.047]],[[.043,-.047],[.043,.048]],[[.043,.048],[-.043,.048]],[[-.043,.048],[-.043,-.047]]]){
    tri(out,'frame',P(midX+a[0],midZ+a[1],top+.21),A,P(midX+b[0],midZ+b[1],top+.21),blackwood);
  }
}

function lattice(out,F,center,w,y,high,n,detail){
  const left=center-w*.50,right=center+w*.50,m=(y+high)*.5,r=(high-y)*.47;
  if(detail===0)return;
  for(let i=0;i<n;i++){
    const u=mix(left,right,(i+.50)/n),h=(right-left)/n;
    if(detail<3){
      path(out,'frame',F,[[u-h*.49,m],[u,high-.008],[u+h*.49,m],[u,y+.008],[u-h*.49,m]],.027,.027,light);
      if(detail<2)continue;
    }
    if(detail===3)path(out,'frame',F,arc(u,m,h*.43,r,10,0,Math.PI*2),.025,.027,light);
    if(detail===3||i%2===0){
      path(out,'frame',F,[[u-h*.28,m],[u,m+r*.58],[u+h*.28,m],[u,m-r*.58],[u-h*.28,m]],.018,.036,ivory);
    }
  }
}

function lowerLattice(out,F,c,w,low,upper,detail,row){
  const jamb=w*.129,m=w*.37;
  const paneCount=detail===0?1:detail===1?2:4;
  const floor=low;
  for(let j=0;j<paneCount;j++)for(let i=0;i<paneCount;i++){
    const a=mix(c-m,c+m,i/paneCount),b=mix(c-m,c+m,(i+1)/paneCount);
    const y=mix(floor,upper,j/paneCount),h=mix(floor,upper,(j+1)/paneCount);
    const color=palette[(row+i*7+j*3)%palette.length];
    pane(out,F,'glass',a+.006,b-.006,y+.006,h-.006,-.026,tint(color,1.16));
  }
  for(let i=0;i<=paneCount;i++){
    const u=mix(c-m,c+m,i/paneCount);
    segment(out,'frame',F,[u,floor],[u,upper],i===0||i===paneCount?.065:.038,.025,cream);
    if(i<paneCount){
      const y=mix(floor,upper,i/paneCount);
      segment(out,'frame',F,[c-m,y],[c+m,y],i===0?.065:.035,.03,light);
    }
  }
  for(const sign of [-1,1]){
    const u=c+sign*(m+jamb*.47);
    if(detail===0)continue;
    const n=detail===1?2:5;
    for(let j=0;j<n;j++){
      const a=mix(floor,upper,j/n),b=mix(floor,upper,(j+1)/n),mid=(a+b)*.5;
      const red=j===1||j===3 && detail>1;
      pane(out,F,'glass',u-jamb*.38,u+jamb*.38,a+.027,b-.021,-.022,red?ruby:j%2?teal:straw);
      if(detail<2)continue;
      const sw=jamb*.40;
      path(out,'frame',F,[[u-sw,mid],[u,b-.031],[u+sw,mid],[u,a+.031],[u-sw,mid]],.024,.028,ivory);
      if(detail===3)path(out,'frame',F,arc(u,mid,sw*.54,sw*.52,7,0,2*Math.PI),.017,.034,cream);
    }
  }
}

function fan(out,F,c,w,y,h,detail){
  const S=Math.PI,n=detail===0?5:detail===1?8:detail===2?12:17;
  const a=arc(c,y,w,h,n);
  const glass=rgb('7b856f');
  for(let i=1;i<a.length;i++){
    const C=i%2===0?glass:tint(teal,1.13);
    tri(out,'glass',F.P(c,y,-.023),F.P(...a[i-1],-.023),F.P(...a[i],-.023),C);
  }
  if(detail===0)return;
  path(out,'frame',F,a,.034,.034,cream,detail>1);
  if(detail>1)path(out,'frame',F,arc(c,y,w*.13,h*.14,detail===3?8:5),.026,.041,cream,true);
  const leafCount=detail===1?5:7;
  for(let i=0;i<leafCount;i++){
    const angle=.15+(i+.46)*(S-.30)/leafCount;
    const end=[c+w*.927*Math.cos(angle),y+h*.927*Math.sin(angle)];
    const low=[c+w*.087*Math.cos(angle),y+h*.115*Math.sin(angle)];
    const u=end[0]-low[0],v=end[1]-low[1],n=Math.hypot(u,v);
    const petal=(detail>1?.175:.132)*w;
    const p=[mix(low[0],end[0],.62),mix(low[1],end[1],.62)];
    const curves=detail===3?7:detail===2?5:2;
    for(const sign of [-1,1]){
      const C=[p[0]-v/n*petal*sign,p[1]+u/n*petal*sign];
      path(out,'frame',F,span(low,C,end,curves),.024,.035,cream,detail>1);
    }
  }
  if(detail>1){
    for(const sign of [-1,1]){
      const from=[c+w*sign*.91,y+h*.84],bulge=[c+w*sign*.50,y+h*.97];
      const end=[c+w*sign*.78,y+h*.58];
      path(out,'frame',F,span(from,bulge,end,detail===3?6:4),.023,.037,ivory,true);
    }
  }
}

function elevation(out,F,len,n,detail){
  const cell=len/n;
  const bars=[floor,.88,2.50,2.771,3.97,4.48];
  for(const [i,y] of bars.entries()){
    if(detail===0&&![0,3,5].includes(i))continue;
    const d=i===0?.062:i===4?.037:.032;
    fbox(out,'frame',F,-.045,len+.045,y-.037,y+.036,-d,d,light);
  }
  for(let i=0;i<=n;i++){
    const x=i*cell;
    fbox(out,'frame',F,x-.049,x+.049,floor,4.49,-.045,.057,ivory);
    if(detail>0){
      fbox(out,'wood',F,x-.095,x+.095,floor,floor+.133,-.048,.096,wood);
      fbox(out,'wood',F,x-.085,x+.085,3.91,4.056,-.045,.089,light);
    }
  }
  for(let i=0;i<n;i++){
    const center=(i+.50)*cell,w=cell-.13;
    if(detail===0)pane(out,F,'glass',center-w*.46,center+w*.46,.89,2.762,-.026,clear);
    else lowerLattice(out,F,center,w,.887,2.48,detail,i*2);
    fan(out,F,center,w*.471,2.788,1.125,detail);
    if(detail>0)pane(out,F,'glass',center-w*.49,center+w*.49,2.517,2.738,-.025,tint(amber,1.12));
    pane(out,F,'glass',center-w*.49,center+w*.49,3.988,4.458,-.025,tint(amber,1.12));
    lattice(out,F,center,w*.93,2.526,2.728,detail===3?9:detail===2?5:3,detail);
    lattice(out,F,center,w*.93,4.011,4.419,detail===3?6:detail===2?4:2,detail);
    if(detail>1){
      for(const s of [-1,1]){
        const u=center+s*w*.45;
        const a=[u,(s>0?3.72:3.77)],b=[u+s*.21,4.43];
        path(out,'wood',F,span(a,[u+s*.015,4.31],b,5),.05,.043,ivory,true);
      }
    }
  }
}

function interior(out,detail){
  // The shaded ceiling and floor remain visible through the frosted, tinted panes.
  box(out,'wood',x0+.04,x1-.04,z0+.04,z1-.04,4.419,4.487,tint(wood,.78),true);
  if(detail===0)return;
  for(let i=0;i<7;i++){
    const u=mix(x0,x1,i/6),t=detail===3?.071:.051;
    box(out,'wood',u-t,u+t,z0+.042,z1-.042,4.358,4.458,tint(blackwood,.98),true);
  }
  if(detail<2)return;
  for(const s of [-1,1]){
    const z=midZ+s*2.47;
    box(out,'wood',x0+.053,x1-.053,z-.061,z+.061,4.356,4.464,wood,true);
  }
  if(detail===3){
    for(let j=1;j<12;j++){
      const u=mix(x0,x1,j/12);
      quad4(out,'marble',P(u,z1-.067,floor+.007),P(u+.023,z1-.067,floor+.007),
        P(u+.023,z0+.066,floor+.007),P(u,z0+.066,floor+.007),tint(marble,.84));
    }
  }
}

function build(out,detail){
  terrace(out,detail);
  roof(out,detail);
  const X=x1-x0,Z=z1-z0;
  elevation(out,line(x0,z1,1,0),X,6,detail);
  elevation(out,line(x1,z0,-1,0),X,6,detail);
  elevation(out,line(x1,z1,0,-1),Z,3,detail);
  elevation(out,line(x0,z0,0,1),Z,3,detail);
  interior(out,detail);
}
export function buildSkyline(out){build(out,0);}
export function buildDistrict(out){build(out,1);}
export function buildStreet(out){build(out,2);}
export function buildCloseup(out){build(out,3);}
export function buildMaster(out){buildCloseup(out);}

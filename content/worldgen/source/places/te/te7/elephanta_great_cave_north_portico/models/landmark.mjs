import { createRequire } from 'node:module';
import { facade, fbox, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../cave-plan.json' with { type: 'json' };

export const surfaces = {
  rock: { slot: 'wall', graph: 'stone_basalt_raw', roughness: .97 },
  cover: { slot: 'roof', graph: 'earth_rammed', roughness: .97 },
  slab: { slot: 'foundation', graph: 'stone_ashlar', roughness: .91 },
  stone: { slot: 'wall', graph: 'stone_granite', roughness: .98 },
  carve: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: .95 },
  relief: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: .96 },
  rope: { slot: 'trim', localRef: 'palette:#ffffff', roughness: .84 },
};
const require=createRequire(new URL('../../../../../../../../packages/worldgen/package.json',import.meta.url));
const earcut=require('earcut').default??require('earcut');

const basalt = rgb('625b51');
const stepStone = rgb('89837a');
const sculpture = rgb('817468');
const pale = rgb('b2a38e');
const caveDark = rgb('3a342c');
const moss = rgb('7b8054');
const earth = rgb('887f65');
const { xs, zs, grade, frame: { origin, along, across } } = plan;
const front = zs[4], rear = 15.1, side = 10.5;
const mix = (a,b,t) => a + (b-a)*t;
const clamp = t => Math.min(1,Math.max(0,t));
const smooth = t => { const w=clamp(t); return w*w*(3-2*w); };
const noise = i => ((37 * i + 52 * (i % 13) + 44) % 163) / 163;
const tint = (c,k) => c.map(v=>v*k);
const ground = (u,z) => origin.map((v,i)=>v+along[i]*u+across[i]*z);
const P = (u,z,y) => {const [x,v]=ground(u,z);return [x,y,v];};
const line = (u,z,dx,dz)=>facade(ground(u,z),along.map((v,i)=>v*dx+across[i]*dz));
const F = line(0,0,1,0);
const box = (out,slot,u,v,z,q,y,h,c,bottom=false)=> fbox(out,slot,F,u,v,y,h,z,q,c,{bottom});

function top(out,slot,a,b,c,d,color){
  tri(out,slot,a,c,b,color);
  tri(out,slot,a,d,c,color);
}

// The sampled perimeter never moves. The lower landing and rock brow only change inside it.
function finishHeight(u,z,original,back){
  const outer=(1-smooth((Math.abs(u)-10.3)/6.0));
  if (!back) {
    const blend=smooth((z-zs[0])/3.55)*outer;
    return mix(original,-.82-.14*(1-smooth((z+4.4)/3.62))+.051*Math.abs(u)/10,blend);
  }
  const blend=outer*(1-smooth((z-13.3)/(zs.at(-1)-13.3)));
  const rise=6.28+.41*Math.sin(.28*u+.6)+.19*Math.cos(.55*z)+.059*z;
  return original+blend*Math.max(0,rise-original);
}

function grid(out,detail,back){
  const selected=arr=>arr.map((_,i)=>i).filter(i=>detail>1||i%2===0||i===arr.length-1);
  const U=selected(xs);
  const Z=selected(zs).filter(i=>back?i>=4:i<=4);
  const pt=(i,j)=>P(xs[i],zs[j],finishHeight(xs[i],zs[j],grade[j][i],back));
  for(let row=0;row<Z.length-1;row++) for(let col=0;col<U.length-1;col++){
    const [i,k]=U.slice(col,col+2),[j,q]=Z.slice(row,row+2);
    const a=pt(i,j),b=pt(k,j),c=pt(k,q),d=pt(i,q);
    const v=noise(i*9+j*11), x=(xs[i]+xs[k])*.5, z=(zs[j]+zs[q])*.5;
    const streak=.47+.23*Math.sin(x*.26+z*.43)+.12*Math.cos(x*.49-z*.33)+.06*v;
    const boundary=Math.min(x-xs[0],xs.at(-1)-x,z-zs[0],zs.at(-1)-z);
    const cover=back&&streak>.40 || !back&&Math.abs(x)>12.0;
    const native=smooth((boundary-.9)/4.2);
    const detailTint=tint(cover?moss:back?basalt:earth,.94+.13*streak);
    const shade=earth.map((v,i)=>mix(v,detailTint[i],native));
    top(out,cover||native<.24?'cover':'rock',a,b,c,d,shade);
  }
  // Small buried skirt on the perimeter covers the difference between host terrain resolutions.
  const pairs = [[U.map(i=>[i,Z[0]]),!back],[U.map(i=>[i,Z.at(-1)]).reverse(),back],
    [Z.map(j=>[U.at(-1),j]),true],[Z.map(j=>[U[0],j]).reverse(),true]];
  for(const [edge,perimeter] of pairs){
    if(!perimeter)continue;
    for(let i=0;i<edge.length-1;i++){
      const a=pt(...edge[i]),b=pt(...edge[i+1]),drop=p=>[p[0],p[1]-1.12,p[2]];
      quad4(out,'rock',a,b,drop(b),drop(a),tint(basalt,.87));
    }
  }
}

function section(out,detail){
  const half = side+.85;
  const cutPoint=(u,y)=>P(u,front,y);
  const indices=xs.map((_,i)=>i).filter(i=>detail>1||i%2===0||i===xs.length-1);
  for(let j=0;j+1<indices.length;j++){
    const i=indices[j],k=indices[j+1];
    const u=xs[i],v=xs[k];
    const U=finishHeight(u,front,grade[4][i],true),V=finishHeight(v,front,grade[4][k],true);
    const low=(u,j)=>Math.abs(u)<9.55?4.70:finishHeight(u,front,grade[4][j],false)-.16;
    const a=Math.min(U-.014,low(u,i)),b=Math.min(V-.014,low(v,k));
    const n=noise(j+1);
    quad4(out,'rock',cutPoint(v,b),cutPoint(u,a),cutPoint(u,U),cutPoint(v,V),tint(basalt,.86+.25*n));
    if(detail<2||Math.abs((u+v)*.5)>14.8)continue;
    for(let level=0;level<(detail===3?3:2);level++){
      const m=noise(j*11+level),w=noise(j*13+level*3);
      if(m<.43)continue;
      const offset=.16+level*.23+.18*m;
      const ay=mix(a,U,offset),by=mix(b,V,offset+.09*(w-.5));
      const depth=.022+.049*m,x=u+.02+(v-u)*.082*w,y=v-.02-(v-u)*.105*m;
      const p=(x,h,d)=>P(x,front-d,h);
      quad4(out,'rock',p(y,by-.041,.004),p(x,ay-.048,.005),
        p(x,ay+.059,depth),p(y,by+.051,depth*.83),tint(basalt,.91+.15*m));
    }
  }
  for(const sign of [-1,1]){
    const inner=sign*side;
    const [a,b]=sign<0?[inner-.54,inner]:[inner,inner+.54];
    box(out,'rock',a,b,front+.071,rear-.11,-1.21,4.82,tint(basalt,.94),false);
  }
  box(out,'rock',-side-.60,side+.60,front,front+.24,4.60,4.88,tint(basalt,.88),true);
  box(out,'rock',-half,half,front+.18,rear,4.67,4.83,tint(caveDark,1.14),true);
  box(out,'rock',-side,side,rear-.34,rear+.9,-.18,4.84,caveDark,false);
}

function passage(out,detail){
  box(out,'slab',-side,side,.025,rear,-.21,.021,stepStone,false);
  for(const s of [-1,1]){
    const [a,b]=s<0?[-side,-3.11]:[3.11,side];
    for(const [j,[z,w]] of [[-1.12,-.61],[-.64,-.12],[-.15,.043]].entries()){
      box(out,'slab',a,b,z,w,-.91,-.51+j*.254,tint(stepStone,.93+j*.025));
    }
  }
  const steps=detail===0?2:4;
  for(let j=0;j<steps;j++){
    const start=mix(-3.13,.03,j/steps),end=mix(-3.13,.03,(j+1)/steps);
    const half=2.76-(.075*j/(steps-1));
    const h=mix(-.82,.01,(j+1)/steps);
    box(out,'slab',-half,half,start,end+.021,-.92,h,tint(stepStone,.84+.24*noise(j*13)));
    if(detail>1){
      box(out,'carve',-half,half,start-.03,start+.095,h-.073,h+.009,tint(stepStone,.91));
      for(const sx of [-1,1])box(out,'stone',sx*(half+.21)-.21,sx*(half+.21)+.21,
        start-.035,end+.04,-.93,h+.085,tint(basalt,.92+.12*noise(j+43)));
    }
  }
  if(detail<2)return;
  for(const s of [-1,1]){
    for(const z of [-3.67,-1.86]){
      const u=s*(3.31+.05*noise(Math.abs(z)*10));
      box(out,'rope',u-.029,u+.029,z-.030,z+.03,-.78,-.165,rgb('6b8f7a'));
      box(out,'rope',u-.045,u+.045,z-.046,z+.046,-.21,-.15,pale);
    }
    const u=s*3.31;
    for(const [a,b,c] of [[-3.66,-2.76,-.27],[-2.76,-1.87,-.19]]){
      const origin=ground(u,a+1e-5),d=ground(u,b),C=facade(origin,d.map((v,i)=>v-origin[i]));
      const len=b-a;
      fbox(out,'rope',C,.003,len-.002,c-.013,c+.013,-.019,.019,pale);
    }
  }
  if(detail===3){
    for(let j=1;j<11;j++)for(let k=1;k<7;k++){
      const u=(j-5.5)*1.65-.24+.35*noise(j*11+k);
      const z=k*1.93-.17;
      top(out,'stone',P(u,z,.024),P(u+.055,z,.024),P(u+.01,z+1.19,.024),P(u-.024,z+1.01,.024),tint(basalt,.90));
    }
  }
}

function lathe(out,slot,u,z,layers,sides,color,grooved=false){
  const rings=layers.map(([y,w,d,shift=0])=>Array.from({length:sides},(_,i)=>{
    const a=(i+.5)*Math.PI*2/sides,m=grooved&&i%2?.96:1;
    return P(u+w*m*Math.cos(a),z+shift+d*m*Math.sin(a),y);
  }));
  for(let j=0;j<rings.length-1;j++)for(let i=0;i<sides;i++){
    const k=(i+1)%sides,[a,b]=[rings[j][i],rings[j][k]],[c,d]=[rings[j+1][k],rings[j+1][i]];
    const shade=tint(color,.91+.18*noise(i+j*7));
    if(layers[j+1][1]===0)tri(out,slot,a,d,b,shade);
    else quad4(out,slot,a,d,c,b,shade);
  }
}

function column(out,u,z,wide,near,detail){
  const s=wide?1:.88,c=near?stepStone:tint(stepStone,.72);
  box(out,'stone',u-.83*s,u+.83*s,z-.76*s,z+.76*s,.026,.18,tint(c,.91));
  box(out,'stone',u-.68*s,u+.68*s,z-.63*s,z+.63*s,.171,2.22,c);
  const n=detail===0?6:detail===1?8:detail===2?12:24;
  if(detail===0){
    lathe(out,'carve',u,z,[[2.10,.70*s,.66*s],[3.75,.62*s,.58*s],[4.31,.82*s,.81*s],[4.48,.62*s,.58*s]],n,c);
  }else{
    lathe(out,'carve',u,z,[[2.14,.73*s,.69*s],[2.34,.64*s,.61*s],[3.53,.58*s,.55*s],[3.73,.67*s,.63*s]],
      n,c,detail>1);
    lathe(out,'carve',u,z,[[3.68,.62*s,.59*s],[3.84,.69*s,.66*s],[3.98,.89*s,.82*s],[4.16,.94*s,.86*s],
      [4.36,.84*s,.78*s],[4.49,.62*s,.61*s]],n,tint(c,1.08),detail>1);
    if(detail>1){
      for(const y of [2.31,3.56,3.64,3.744]){
        const r=y<2.5?.68:.65;
        lathe(out,'relief',u,z,[[y-.028,r*s,r*.96*s],[y+.025,(r+.072)*s,(r+.032)*s],[y+.062,r*s,r*.96*s]],
          detail===3?16:8,tint(c,.91));
      }
      const F=line(u,z-.635*s,-1,0);
      fbox(out,'relief',F,-.655*s,.655*s,.95,.974,.009,.014,tint(c,.73));
    }
  }
  box(out,'stone',u-.75*s,u+.75*s,z-.69*s,z+.69*s,4.43,4.63,tint(c,1.03));
  if(detail>0)box(out,'carve',u-.96*s,u+.96*s,z-.81*s,z+.81*s,4.56,4.69,tint(c,1.07),true);
}

function colonnade(out,detail){
  const rows=[.20,4.70,9.17,13.12],outer=detail===0?[-6.89,0,6.89]:[-8.11,-4.71,-1.56,1.56,4.71,8.11];
  for(const [i,z] of rows.entries()){
    if(detail===0&&i>1)break;
    const columns=i===0?[-7.81,-3.14,3.14,7.81]:outer;
    for(const u of columns){
      if(detail===1&&i>=2&&Math.abs(u)>7)continue;
      column(out,u,z,i===0?(Math.abs(u)<4):Math.abs(u)<2,i===0,detail);
    }
    box(out,'rock',-side,side,z-.51,z+.71,4.46,4.68,tint(i===0?basalt:caveDark,i===0?1.14:1.10),true);
  }
  if(detail===0)return;
  for(const u of [-8.12,-3.14,3.16,8.11])
    box(out,'rock',u-.13,u+.17,.10,rear-.35,4.51,4.67,tint(caveDark,1.03),true);
}

// Raised carved outlines are built as inset stone volumes inside the two visible entrance panels.
function reliefShape(out,F,points,offset,deep,color){
  const front=earcut(points.flat());
  for(let j=0;j<front.length;j+=3){
    const [a,b,c]=front.slice(j,j+3).map(i=>F.P(...points[i],offset+deep));
    tri(out,'relief',a,b,c,color);
  }
  for(const [j,[a,b]] of points.entries()){
    const [u,y]=points[(j+1)%points.length];
    const lo=F.P(a,b,offset),hi=F.P(u,y,offset);
    quad4(out,'relief',hi,lo,F.P(a,b,offset+deep),F.P(u,y,offset+deep),tint(color,.84));
  }
}

function stoneOval(out,F,u,y,w,h,base,depth,detail,color){
  const n=detail===3?12:7;
  const ring=(r,d)=>Array.from({length:n},(_,i)=>{
    const a=2*Math.PI*i/n;
    return F.P(u+w*r*Math.cos(a),y+h*r*Math.sin(a),base+d);
  });
  const large=ring(1,.021),small=ring(.59,depth*.81),tip=F.P(u+.03*w,y+.08*h,base+depth);
  for(let k=0;k<n;k++){
    const j=(k+1)%n;
    quad4(out,'relief',large[k],large[j],small[j],small[k],tint(color,.89+.23*noise(k)));
    tri(out,'relief',small[k],small[j],tip,color);
  }
}

function carving(out,F,u,balanced,detail){
  const c=tint(sculpture,.89);
  const o=(x,y)=>[u+x,y];
  fbox(out,'rock',F,u-1.38,u+1.38,.21,3.94,-.17,.008,tint(basalt,.83));
  fbox(out,'stone',F,u-1.42,u+1.42,.20,.39,.007,.15,stepStone);
  fbox(out,'stone',F,u-1.44,u+1.44,3.73,3.96,.003,.105,tint(stepStone,.86));
  stoneOval(out,F,u,2.99,.51,.61,.024,.12,detail,tint(c,.85));
  stoneOval(out,F,u,2.96,.32,.40,.11,.195,detail,tint(c,1.05));
  stoneOval(out,F,u,3.3,.31,.22,.102,.18,detail,tint(c,.92));
  reliefShape(out,F,[o(-.38,2.62),o(-.55,2.29),o(-.29,1.7),o(.34,1.66),o(.60,2.30),o(.27,2.62)],.03,.13,c);
  if(balanced){
    stoneOval(out,F,u-.51,1.24,.67,.26,.049,.194,detail,c);
    stoneOval(out,F,u+.54,1.22,.69,.29,.052,.19,detail,c);
    reliefShape(out,F,[o(-.57,2.20),o(-.72,1.72),o(-.54,1.65),o(-.17,2.02),o(-.26,2.2)],.039,.128,c);
    reliefShape(out,F,[o(.57,2.2),o(.29,1.93),o(.67,1.53),o(.79,1.67),o(.67,2.29)],.039,.119,c);
  }else{
    for(const p of [
      [o(-.36,2.62),o(-.96,2.52),o(-1.02,2.83),o(-1.14,2.86),o(-1.17,2.19),o(-.72,2.19),o(-.31,2.32)],
      [o(.30,2.64),o(.95,2.79),o(1.16,3.21),o(1.04,3.27),o(.84,2.94),o(.32,2.85)],
      [o(-.30,1.81),o(-.62,1.38),o(-.67,.86),o(-.46,.81),o(-.41,1.26),o(.09,1.74)],
      [o(.06,1.84),o(.79,1.45),o(.99,1.88),o(1.11,1.90),o(1.02,1.42),o(.71,1.17),o(.08,1.47)],
    ])reliefShape(out,F,p,.036,.12,c);
  }
  if(detail===3){
    for(const s of [-1,1]){
      stoneOval(out,F,u+s*.79,.75,.22,.32,.018,.12,detail,tint(c,.86));
      for(let j=0;j<3;j++)stoneOval(out,F,u+s*(.23+j*.07),2.25-j*.13,.07,.058,.156,.025,detail,tint(c,1.07));
    }
  }
}

function walls(out,detail){
  for(const s of [-1,1]){
    const Pn=line(s*side,4.90,0,s);
    fbox(out,'rock',Pn,-5.29,9.98,.08,4.69,-.27,-.011,tint(basalt,.81),false);
    fbox(out,'stone',Pn,-4.73,9.52,.11,.25,-.016,.089,tint(stepStone,.85),false);
    if(detail<2)continue;
    carving(out,Pn,-s*3.31,s<0,detail);
    if(detail===3)carving(out,Pn,s*3.4,s>0,detail);
  }
  if(detail===0)return;
  const back=line(0,rear-.34,-1,0);
  fbox(out,'stone',back,-6.8,6.8,.10,4.55,-.126,.06,tint(basalt,.71));
  for(const u of [-6.45,-3.81,3.81,6.45]){
    fbox(out,'stone',back,u-.12,u+.12,.15,4.60,.070,.28,tint(stepStone,.71));
  }
}

function build(out,detail){
  grid(out,detail,false);
  grid(out,detail,true);
  section(out,detail);
  passage(out,detail);
  colonnade(out,detail);
  walls(out,detail);
}

export function buildSkyline(out){ build(out,0); }
export function buildDistrict(out){ build(out,1); }
export function buildStreet(out){ build(out,2); }
export function buildCloseup(out){ build(out,3); }
export function buildMaster(out){ buildCloseup(out); }

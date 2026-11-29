import { facade, fbox, quad4, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../mausoleum-plan.json' with { type:'json' };

export const surfaces = {
  ashlar:{slot:'wall',graph:'stone_sandstone_raw',roughness:.96},
  limestone:{slot:'trim',graph:'stone_limestone_weathered',roughness:.98},
  core:{slot:'wall',graph:'stone_drywall',roughness:.99},
  apron:{slot:'foundation',graph:'gravel',roughness:1},
};
const [cx,cz]=site.center;
const grade=site.baseLevel, tau=Math.PI*2;
const sandstone=[.545,.349,.200], darkSandstone=[.419,.263,.144];
const cutStone=[.622,.459,.303], rock=[.411,.295,.199];
const recess=[.201,.139,.075], grit=[.384,.323,.248];
const scaled=(color,amount)=>color.map(v=>v*amount);
const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
const lerp=(a,b,t)=>a+(b-a)*t;
function random(seed){
  let value=Math.imul(seed+19317,0x6eed0e9d);
  value=Math.imul(value^(value>>>13),0x3b9aca07);
  return ((value^(value>>>15))>>>0)/4294967295;
}
const around=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const smooth=(p)=>{const s=clamp(p,0,1);return s*s*(3-2*s);};
function exposed(theta){
  const southEast=smooth((1.24-Math.abs(around(theta,1.19)))/.63);
  const oldLoss=.47*smooth((.72-Math.abs(around(theta,3.76)))/.57);
  return clamp(southEast+oldLoss,0,1);
}
const p=(radius,theta,y)=>[cx+radius*Math.cos(theta),grade+y,cz+radius*Math.sin(theta)];
const angle=(i,n)=>i*tau/n;
function panel(out,slot,a,b,c,d,color){
  tri(out,slot,a,b,c,color);
  tri(out,slot,a,c,d,color);
}
function wall(out,slot,a,b,r0,r1,y0,y1,color){
  panel(out,slot,p(r0,b,y0),p(r0,a,y0),p(r1,a,y1),p(r1,b,y1),color);
}
function lip(out,slot,a,b,r0,r1,y0,y1,color){
  panel(out,slot,p(r0,a,y0),p(r1,a,y1),p(r1,b,y1),p(r0,b,y0),color);
}

function apron(out,stage) {
  const slices=[30,30,36,60][stage], sample=(n)=>{
    const q=n/slices*60,i=Math.floor(q),f=q-i;
    return lerp(site.apronGrades[i%60],site.apronGrades[(i+1)%60],f)-grade-.015;
  };
  for(let i=0;i<slices;i++){
    const a=angle(i,slices),b=angle(i+1,slices);
    tri(out,'apron',p(0,0,-.072),p(32.13,b,-.064),p(32.13,a,-.064),grit);
    panel(out,'apron',p(site.apronRadius,a,sample(i)),p(32.12,a,-.066),
      p(32.12,b,-.066),p(site.apronRadius,b,sample(i+1)),scaled(grit,.957+.076*random(i*412)));
  }
}
function foundation(out,stage) {
  const n=[16,30,54,84][stage], layers=stage===0?3:4;
  const bandRows=[-.25,.39,.82,1.25,1.74];
  for(let i=0;i<layers;i++){
    const y0=bandRows[i],y1=bandRows[i+1],r=32.12-.50*i;
    for(let j=0;j<n;j++){
      const a=angle(j,n),b=angle(j+1,n),c=scaled(cutStone,.81+.22*random(i*811+j*273));
      const jigsaw=stage>=2?.064*(random(j*83+i*41)-.40):0;
      wall(out,'limestone',a,b,r+jigsaw,r+jigsaw,y0,y1,c);
      lip(out,'limestone',a,b,r+jigsaw,r-.50,y1,y1,scaled(c,1.07));
    }
  }
}
function body(out,stage){
  const sectors=[24,40,60,90][stage];
  const base=stage===0?1.23:1.74, y1=11.97;
  for(let i=0;i<sectors;i++){
    const a=angle(i,sectors),b=angle(i+1,sectors),t=(a+b)*.5;
    const ruin=exposed(t);
    const key=i*273+17;
    const façade=11.70-ruin*(4.65+.52*random(key));
    const intactR=29.95-.045*ruin,seamR=29.78-ruin*2.59;
    wall(out,'ashlar',a,b,intactR,intactR,base,façade,scaled(sandstone,.87+.24*random(key+39)));
    if(ruin>.002){
      lip(out,'limestone',a,b,intactR,seamR,façade,façade,scaled(cutStone,.79+.19*random(key+58)));
      wall(out,'core',a,b,seamR,30.10-ruin*2.31,façade-.035,y1+.10,scaled(darkSandstone,.83+.28*random(key+61)));
    }else{
      wall(out,'ashlar',a,b,intactR,30.12,façade,y1+.08,scaled(cutStone,.88+.19*random(key+53)));
    }
    if(stage===0)continue;
    const count=stage===1?4:stage===2?8:13;
    for(let j=0;j<count;j++){
      const y0=lerp(base,façade,j/count), y=lerp(base,façade,(j+1)/count);
      const blocks=stage===1?1:2;
      for(let k=0;k<blocks;k++){
        const seed=key+j*385+k*461;
        const start=lerp(a,b,(k+.026+.026*random(seed))/blocks),end=lerp(a,b,(k+.971)/blocks);
        const d=intactR+.023+(stage>=2?.085*random(seed+73):0);
        const color=scaled(sandstone,.70+.50*random(seed));
        const lower=y0+.028+.037*random(seed+83), upper=y-.024-.037*random(seed+39);
        wall(out,'ashlar',start,end,d,d,lower,upper,color);
        if(stage>=3){
          const m=(start+end)*.5;
          const e=d+.044+random(seed+23)*.057;
          const A=p(d,start,lower),B=p(d,end,lower),C=p(d,end,upper),D=p(d,start,upper);
          const peak=p(e,m,lerp(lower,upper,.42+.17*random(seed+89)));
          if(random(seed+761)<.26){
            tri(out,'ashlar',B,A,peak,color);
            tri(out,'ashlar',A,D,peak,scaled(color,.94));
            tri(out,'ashlar',D,C,peak,scaled(color,1.1));
            tri(out,'ashlar',C,B,peak,scaled(color,.96));
          }
        }
      }
    }
    if(ruin>.10&&stage>=2){
      const rows=stage===2?5:10;
      for(let j=0;j<rows;j++){
        const key2=key+j*677, t0=(j+.022)/rows,t1=(j+.92)/rows;
        const d=lerp(seamR,30.10-ruin*2.31,t0)+.06+random(key2+11)*.21;
        const a0=lerp(a,b,.06+.10*random(key2+49)),b0=lerp(a,b,.89-.13*random(key2+26));
        wall(out,'core',a0,b0,d,d,lerp(façade,y1,t0),lerp(façade,y1,t1),scaled(rock,.79+.32*random(key2+17)));
      }
    }
    if(ruin<.39&&stage>=1){
      const y=façade-.48;
      wall(out,'limestone',a,b,30.15,30.27,y,y+.36,cutStone);
      wall(out,'limestone',a,b,30.27,30.21,y+.36,y+.72,scaled(cutStone,1.06));
    }
  }
}
function roof(out,stage){
  const steps=[6,14,33,33][stage],div=[12,23,44,84][stage];
  const start=12.14, top=32.4;
  for(let i=0;i<div;i++){
    const t0=angle(i,div),t1=angle(i+1,div);
    const r0=29.48-exposed(t0)*2.12,r1=29.48-exposed(t1)*2.12;
    const color=scaled(darkSandstone,.90+.14*random(i*449));
    panel(out,'core',p(r1,t1,1.18),p(r0,t0,1.18),p(r0,t0,12.51),p(r1,t1,12.51),color);
  }
  const ring=(theta,f,seed)=>{
    const damage=exposed(theta);
    const w=lerp(29.77,5.83,f)-damage*(2.11*(1-f))+(f>.60?.84*(f-.6)*Math.sin(theta*5+f*8):0);
    const t=.12*Math.sin(theta*12+f*7)+ (f>.70?.42*Math.sin(theta*5+f*7):0);
    return [w+(stage>=2?.08*(random(seed)-.50):0),lerp(start,top,f)+t];
  };
  for(let i=0;i<steps;i++){
    const f=i/steps,f1=(i+1)/steps;
    for(let j=0;j<div;j++){
      const t0=angle(j,div),t1=angle(j+1,div),k=i*703+j*889,t=(t0+t1)*.5;
      const a=ring(t0,f,i*719+j*31),b=ring(t1,f,i*719+((j+1)%div)*31);
      const c=ring(t1,f1,(i+1)*719+((j+1)%div)*31),d=ring(t0,f1,(i+1)*719+j*31);
      const brickShade=scaled(rock,.78+.35*random(k+70));
      const makeShelf=stage>0||i%2===0;
      if(makeShelf){
        panel(out,'core',p(b[0],t1,b[1]),p(a[0],t0,a[1]),p(a[0],t0,d[1]),p(b[0],t1,c[1]),brickShade);
        panel(out,'limestone',p(a[0],t0,d[1]),p(d[0],t0,d[1]),p(c[0],t1,c[1]),p(b[0],t1,c[1]),scaled(brickShade,1.09));
      }else panel(out,'core',p(b[0],t1,b[1]),p(a[0],t0,a[1]),p(d[0],t0,d[1]),p(c[0],t1,c[1]),brickShade);
      if(stage>=2 && (stage===3||random(k+95)<.33)){
        const a1=lerp(t0,t1,.055+.046*random(k+91)),b1=lerp(t0,t1,.954-.060*random(k+200));
        const lower=lerp(a[1]+.025,b[1]+.035,.5), upper=lerp(c[1]-.034,d[1]-.025,.5);
        const rad=lerp(a[0],b[0],.5)+.026+.21*random(k+163);
        wall(out,'core',a1,b1,rad,rad-.045,lower,upper,scaled(rock,.73+.47*random(k+211)));
      }
      if(i===steps-1){
        const h=top-.19;
        tri(out,'limestone',p(0,0,h),p(c[0],t1,c[1]),p(d[0],t0,d[1]),scaled(rock,1.015));
      }
    }
  }
}
function column(out,theta,stage,key){
  const ruin=exposed(theta);
  const cap=10.90-ruin*(4.95+.69*random(key+37));
  const base=2.01;
  const f=facade(site.center,[Math.sin(theta),-Math.cos(theta)]);
  const y0=grade+base,y1=grade+cap;
  if(stage<2){
    fbox(out,'limestone',f,-.31,.31,y0,y1,29.80,30.58,scaled(cutStone,.86+.14*random(key)));
    if(stage===1){
      fbox(out,'limestone',f,-.51,.51,y1-.07,y1+.21,29.70,30.67,scaled(cutStone,.95));
    }
    return;
  }
  const sides=stage===2?6:10;
  const shape=[[base,.459],[base+.22,.424],[base+.39,.384],[cap-.44,.345],[cap-.14,.401],[cap+.085,.429]];
  for(let h=0;h<shape.length-1;h++){
    const [ay,ar]=shape[h],[by,br]=shape[h+1];
    const at=(u,r,y)=>f.P(r*Math.sin(u),grade+y,30.033+r*Math.cos(u));
    for(let j=0;j<sides;j++){
      const a=lerp(-Math.PI*.61,Math.PI*.61,j/sides),b=lerp(-Math.PI*.61,Math.PI*.61,(j+1)/sides);
      const color=scaled(cutStone,.88+.20*random(key+h*101+j*71));
      quad4(out,'limestone',at(a,ar,ay),at(b,ar,ay),at(b,br,by),at(a,br,by),color);
    }
  }
  fbox(out,'limestone',f,-.54,.54,y0-.28,y0+.055,29.53,30.67,scaled(cutStone,.91));
  if(ruin<.33){
    fbox(out,'limestone',f,-.58,.58,y1-.04,y1+.28,29.70,30.59,cutStone);
    if(stage>=3){
      // Short recessed arcs suggest what remains of the weathered Ionic capitals.
      for(const side of [-1,1]){
        const at=(j,r)=>{
          const a=j*Math.PI/5;
          return f.P(side*.34+r*Math.cos(a),y1+.104+r*Math.sin(a),30.623);
        };
        for(let j=0;j<10;j++)quad4(out,'ashlar',at(j,.117),at(j+1,.117),at(j+1,.15),at(j,.15),scaled(darkSandstone,.95));
      }
    }
  }else{
    fbox(out,'core',f,-.29,.27,y1-.08,y1+.073,29.78,30.46,scaled(rock,1.04));
  }
}
function portal(out,t,stage,identity){
  const ruin=exposed(t),f=facade(site.center,[Math.sin(t),-Math.cos(t)]);
  const y0=grade+1.80,h=clamp(8.75-ruin*3.81,4.7,8.75);
  const a=29.85,b=30.39;
  fbox(out,'limestone',f,-1.38,1.38,y0+.10,y0+h+.27,a,b,scaled(cutStone,.91));
  if(stage===0) return;
  const left=-1.19,right=1.19,lo=y0+.13,hi=y0+h-.14;
  const frame=(u0,u1,p0,p1,thin)=>fbox(out,'limestone',f,u0,u1,p0,p1,b-.06,b+thin,cutStone);
  frame(left-.19,left,lo,hi,.145);frame(right,right+.19,lo,hi,.145);
  frame(left-.22,right+.22,hi,hi+.24,.172);frame(left-.25,right+.25,lo-.20,lo,.133);
  fbox(out,'ashlar',f,left+.028,right-.029,lo+.056,hi-.057,b-.039,b+.003,scaled(sandstone,.91));
  if(stage>=2){
    frame(-.115,.13,lo+.08,hi-.03,.071);
    frame(left+.06,right-.06,lo+h*.59,lo+h*.59+.20,.072);
    if(identity===0){
      fbox(out,'core',f,-.49,.49,grade+.065,grade+1.12,31.30,31.64,recess);
      frame(-.63,-.49,grade+.06,grade+1.31,1.34);
      frame(.49,.63,grade+.06,grade+1.31,1.34);
    }
  }
}
function build(out,stage){
  apron(out,stage);
  foundation(out,stage);
  body(out,stage);
  roof(out,stage);
  for(let i=0;i<60;i++){
    if(stage===0&&i%3!==0)continue;
    const t=(i+.5)*tau/60;
    column(out,t,stage,i*167+31);
  }
  for(let i=0;i<4;i++)portal(out,i*Math.PI*.5,stage,i);
}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
export const buildMaster=buildCloseup;

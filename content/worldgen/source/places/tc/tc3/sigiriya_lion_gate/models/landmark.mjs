import { facade, fbox, quad4, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../lion-plan.json' with { type:'json' };

export const surfaces={
  brick:{slot:'wall',graph:'brick_longformat',roughness:.97},
  stone:{slot:'foundation',graph:'stone_ashlar',roughness:.96},
  paw:{slot:'trim',graph:'stone_basalt_raw',roughness:.96},
  rock:{slot:'wall',graph:'stone_granite',roughness:.97},
  steel:{slot:'trim',graph:'metal_painted',roughness:.78,metallic:.08},
};

const clay=[.354,.213,.144], clayDark=[.287,.205,.163], mortar=[.405,.352,.293], stone=[.414,.398,.361];
const easternPaw=[.263,.291,.260], westernPaw=[.221,.239,.21], claw=[.137,.153,.126];
const moss=[.215,.268,.157], granite=[.462,.442,.389], rail=[.40,.247,.194];
const {across,stairAxis:into,floor,nativeRun,lowerThreshold,ascentTop}=plan;
const X=(u,d)=>across.map((v,i)=>u*v+d*into[i]);
const P=(u,d,y)=>{const [x,z]=X(u,d);return [x,floor+y,z];};
const face=(d)=>facade(X(0,d),across.map(a=>-a));
const box=(out,slot,u0,u1,d0,d1,y0,y1,c)=>fbox(out,slot,face(0),-u1,-u0,floor+y0,floor+y1,d0,d1,c);
const mix=(a,b,t)=>a+(b-a)*t;
const shade=(c,v)=>c.map(t=>t*v);
const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const rand=i=>((i*47+83*(i%19)+23)%139)/138;

function skin(out,slot,a,b,c,d,color,reverse=false) {
  if(reverse){
    tri(out,slot,a,c,b,color);
    tri(out,slot,a,d,c,color);
  }else{
    tri(out,slot,a,b,c,color);
    tri(out,slot,a,c,d,color);
  }
}

function stair(out,detail) {
  const [lowerN,upperN]=[[4,5],[6,10],[7,16],[7,16]][detail];
  const draw=(n,from,to,y0,y1,width,finish)=>{
    for(let i=0;i<n;i++){
      const front=mix(from,to,i/n), back=mix(from,to,(i+1)/n), y=mix(y0,y1,(i+1)/n);
      box(out,'stone',-width,width,front,back,-.29,y,shade(finish,.88+.217*rand(i)));
      if(detail>1)box(out,'stone',-width-.021,width+.021,front-.032,front+.074,y-.050,y+.008,shade(finish,1.12));
    }
  };
  draw(lowerN,lowerThreshold,-.14,.04,.97,1.18,mortar);
  draw(upperN,.03,nativeRun,.97,ascentTop,1.115,stone);
  box(out,'stone',-1.26,1.26,-.15,.102,-.23,.97,mortar);
  box(out,'brick',-1.20,1.20,nativeRun-.16,nativeRun+.52,ascentTop-.41,ascentTop,clayDark);
  if(detail>0){
    for(const s of [-1,1]){
      const a=s===1?1.11:-1.435,b=s===1?1.435:-1.11;
      for(let i=0;i<lowerN;i++){
        const d=mix(lowerThreshold,-.145,i/lowerN),e=mix(lowerThreshold,-.145,(i+1)/lowerN);
        box(out,'stone',a,b,d,e,-.26,mix(.31,1.16,(i+1)/lowerN),shade(mortar,1.06));
      }
    }
  }
}

const wingProfile = [
  {u:1.22, toe:-.31, brow:.00, back:5.19, height:4.77},
  {u:1.53, toe:-.41, brow:.02, back:5.54, height:4.80},
  {u:2.08, toe:-.25, brow:.13, back:5.60, height:4.69},
  {u:2.87, toe:.05, brow:.51, back:5.83, height:4.58},
  {u:4.09, toe:.35, brow:.86, back:5.86, height:4.26},
  {u:5.41, toe:.28, brow:1.42, back:5.77, height:3.78},
  {u:6.75, toe:-.43, brow:1.82, back:5.21, height:3.06},
  {u:8.02, toe:-.87, brow:1.91, back:4.82, height:2.41},
  {u:9.20, toe:-.94, brow:1.80, back:4.35, height:1.78},
  {u:10.35,toe:-.68, brow:1.70, back:3.76, height:1.09},
];

function wings(out,detail) {
  const records=detail===0?wingProfile.filter((p,i)=>[0,2,5,7,9].includes(i)):wingProfile;
  for(const s of [-1,1]){
    const offset=s===1?.15:0;
    const support=plan.support.filter(p=>Math.sign(p.u)===s);
    const groundU=u=>{
      const p=support.reduce((a,b)=>Math.abs(b.u-u)<Math.abs(a.u-u)?b:a);
      return Math.min(-.22,p.front-floor-.41,p.rear-floor-.31);
    };
    const step=detail>1?[0,.32,.57,.81,1]:[0,.52,1];
    const at=(profile,t,back=false)=>{
      const u=profile.u*s, ground=groundU(u), rise=profile.height-offset;
      const d=back?profile.back:mix(profile.toe,profile.brow,t);
      return P(u,d,mix(ground,rise,t));
    };
    for(let i=0;i<records.length-1;i++){
      const a=records[i],b=records[i+1];
      for(let j=0;j<step.length-1;j++){
        const p=step[j],q=step[j+1];
        const c=shade(clay,.91+.155*rand(i*3+j+(s+1)*7));
        skin(out,'brick',at(a,p),at(b,p),at(b,q),at(a,q),c,s===-1);
        skin(out,'brick',at(a,p,true),at(b,p,true),at(b,q,true),at(a,q,true),shade(clayDark,1.09),s===1);
      }
      skin(out,'brick',at(a,1),at(b,1),at(b,1,true),at(a,1,true),shade(clayDark,.91+.21*rand(i*7)),s===-1);
      if(detail>1 && i<8){
        const c=shade(clayDark,.92+rand(i+3)*.14);
        const y0=a.height-offset-.20,y1=b.height-offset-.20;
        skin(out,'brick',P(s*a.u,a.brow-.032,y0),P(s*b.u,b.brow-.034,y1),P(s*b.u,b.brow-.021,y1+.065),P(s*a.u,a.brow-.018,y0+.061),c,s===-1);
      }
    }
    for(const [i,sw] of [[0,s===1],[records.length-1,s===-1]]){
      const r=records[i];
      skin(out,'brick',at(r,0),at(r,0,true),at(r,1,true),at(r,1),clayDark,sw);
    }
    // Only a stub of the exposed rock abutment is part of the masonry contact.
    if(detail>0){
      const ledges=[[2.82,5.1,4.29],[4.48,5.28,4.91],[6.35,5.24,4.22],[8.36,4.82,2.93]];
      for(let i=0;i<ledges.length-1;i++){
        const [u,d,y]=ledges[i],[v,e,w]=ledges[i+1];
        const l=P(s*u,d-.61,y-1.38),r=P(s*v,e-.63,w-1.36),c=P(s*v,e+.19,w),a=P(s*u,d+.42,y);
        const floorA=groundU(s*u),floorB=groundU(s*v);
        skin(out,'rock',P(s*u,d-.57,floorA),P(s*v,e-.62,floorB),r,l,shade(granite,.81+.17*rand(i+14)),s===-1);
        skin(out,'rock',l,r,c,a,shade(granite,.85+.23*rand(i+s*2+8)),s===-1);
        skin(out,'rock',a,c,P(s*v,e+.58,w-.13),P(s*u,d+.58,y-.18),shade(granite,.79+.17*rand(i+3)),s===-1);
        skin(out,'rock',P(s*u,d+.58,floorA),P(s*v,e+.58,floorB),P(s*v,e+.58,w-.13),P(s*u,d+.58,y-.18),shade(granite,.77),s===1);
      }
      for(const [index,reversed] of [[0,s===1],[ledges.length-1,s===-1]]){
        const [u,d,y]=ledges[index], low=groundU(s*u);
        skin(out,'rock',P(s*u,d-.62,low),P(s*u,d+.58,low),P(s*u,d+.58,y-.18),P(s*u,d-.62,y-1.37),granite,reversed);
      }
    }
  }
}

const toes=[[-1,-2.72],[-.85,-3.15],[-.67,-4.36],[-.57,-4.69],[-.42,-4.15],[-.32,-3.05],
  [-.20,-4.17],[-.032,-4.81],[.134,-4.42],[.27,-3.16],[.40,-4.14],[.553,-4.66],
  [.701,-4.06],[.835,-3.23],[1,-2.76]];
const levels=[[0,.028],[.10,.61],[.22,1.21],[.39,1.76],[.62,2.66],[.81,3.28],[.91,3.49],[1,3.16]];

function interpolate(profiles,x) {
  const j=profiles.findIndex(([limit])=>x<=limit);
  if(j<1)return profiles[j===0?0:profiles.length-1][1];
  const [a,b]=profiles[j-1],[c,d]=profiles[j];
  const t=(x-a)/(c-a);
  return mix(b,d,t);
}

function pawShape(s,x,t) {
  const v0=interpolate(toes,x)+s*x*.129;
  const d=mix(v0,3.49+(1-Math.abs(x))*.43,t);
  const shift=s*(4.24+.14*t)-.18*t*t;
  const xScale=(s===-1?2.23:2.13)*(1+.13*Math.sin(t*Math.PI)-.12*t);
  const width=Math.max(0,1-Math.pow(Math.abs(x),2.95));
  const arch=Math.pow(width,.59);
  const crease=(Math.exp(-Math.pow((x+.32)*13.4,2))+Math.exp(-Math.pow((x-.27)*14.1,2)))*.54;
  const groove=interpolate([[0,0],[.14,.99],[.31,.64],[.58,.06],[1,0]],t)*crease;
  const tipHeight=Math.max(.019,interpolate(levels,t)*arch-groove);
  const oblique=s===1?.923:1, dorsal=oblique*tipHeight*(1-.11*x*(t+.15));
  return [shift+x*xScale,d,.23+dorsal];
}

function sculpt(out,s,detail) {
  const w=[10,20,42,64][detail],n=[6,13,26,42][detail];
  const u=x=>mix(-1,1,x/w),v=y=>y/n;
  const base=s===-1?easternPaw:westernPaw;
  const point=(x,y)=>P(...pawShape(s,u(x),v(y)));
  for(let j=0;j<n;j++)for(let i=0;i<w;i++){
    const t=(j+.5)/n,x=u(i+.5),r=rand((i+5)*23+(j+3)*9+(s+1)*53);
    const stripNear=Math.min(Math.abs(x+.32),Math.abs(x-.27));
    const runGroove=1-.16*Math.exp(-Math.pow(stripNear*15,2))*Math.max(0,1-t/.71);
    const color=shade(base,runGroove*(.91+.127*r));
    const colored=detail>1&&r>.87&&t>.21?tintMoss(color,(r-.87)*.69):color;
    skin(out,'paw',point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),colored,false);
  }
  for(const [edges,count,invert] of [[[0,0],[w,0],false],[[w,0],[w,n],false],[[w,n],[0,n],false],[[0,n],[0,0],false]]
    .map(([a,b,c])=>[[a,b],Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]),c])){
    const [a,b]=edges;
    for(let i=0;i<count;i++){
      const p=pawShape(s,u(mix(a[0],b[0],i/count)),v(mix(a[1],b[1],i/count)));
      const q=pawShape(s,u(mix(a[0],b[0],(i+1)/count)),v(mix(a[1],b[1],(i+1)/count)));
      skin(out,'paw',P(p[0],p[1],-.13),P(q[0],q[1],-.13),P(...q),P(...p),shade(base,.88),invert);
    }
  }
  if(detail===0)return;
  for(const [center,width] of [[-.586,.222],[-.028,.239],[.556,.213]]){
    const n=detail===3?16:detail===2?10:6;
    for(let i=0;i<n;i++){
      const a=-1+2*i/n,b=-1+2*(i+1)/n;
      const key=(t,offset,raised)=>{
        const d=.106+.176*Math.sqrt(Math.max(0,1-t*t))+offset;
        const p=pawShape(s,center+t*width,d);
        return P(p[0],p[1]-.012,p[2]+raised);
      };
      const pos=(t,offset)=>key(t,offset,.051);
      skin(out,'paw',pos(a,-.010),pos(b,-.010),pos(b,.006),pos(a,.006),claw);
      if(detail>1)skin(out,'paw',pos(a,.018),pos(b,.018),pos(b,.03),pos(a,.03),shade(base,.71));
    }
  }
}

function tintMoss(color,mixAmount){
  return blend(color,moss,mixAmount);
}

function plinthAndRail(out,s,detail) {
  const c=s===-1?-4.32:4.32;
  const footing=plan.support.filter(p=>Math.sign(p.u)===s&&Math.abs(p.u)>2&&Math.abs(p.u)<8.5);
  const bottom=Math.min(-.37,...footing.map(p=>p.front-floor-.23));
  box(out,'stone',c-2.43,c+2.43,-4.91,-1.35,bottom,.231,shade(stone,.87));
  box(out,'stone',c-2.52,c+2.52,-5.00,-4.84,.14,.265,shade(mortar,.9));
  if(detail<1)return;
  const left=c-2.55,right=c+2.55,front=-5.06;
  box(out,'steel',left,right,front-.024,front+.024,.729,.765,rail);
  for(const u of [left,c,right]){
    box(out,'steel',u-.035,u+.035,front-.038,front+.038,bottom,.753,rail);
    if(detail===3)box(out,'steel',u-.106,u+.106,front-.093,front+.093,.25,.278,shade(rail,.72));
  }
}

function build(out,detail) {
  wings(out,detail);
  stair(out,detail);
  for(const s of [-1,1]){
    plinthAndRail(out,s,detail);
    sculpt(out,s,detail);
  }
}

export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
export const buildMaster=buildCloseup;

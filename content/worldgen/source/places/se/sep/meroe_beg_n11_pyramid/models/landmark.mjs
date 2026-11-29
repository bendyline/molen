import { facade, fbox, quad4, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../pyramid-plan.json' with { type: 'json' };

export const surfaces = {
  ancient: { slot:'wall', graph:'stone_sandstone_raw', roughness:.98 },
  fracture: { slot:'wall', graph:'stone_limestone_weathered', roughness:1 },
  conserved: { slot:'wall', graph:'plaster_lime', roughness:.96 },
  timber: { slot:'trim', graph:'wood_vertical', roughness:.96 },
};

const F = facade([0,0],site.along), P=F.P, half=site.surveySideLength*.50;
const rust=[.393,.224,.104], ashlar=[.528,.351,.184], faded=[.671,.449,.220];
const core=[.502,.326,.163], mortar=[.352,.223,.119], polished=[.699,.477,.249];
const basrelief=[.501,.326,.173], wood=[.318,.255,.185];
const tint=(rgb,s)=>rgb.map(x=>x*s);

function rng(seed){
  let value=Math.imul(seed+19217,0x6eed0e9d);
  value=Math.imul(value^(value>>>13),0x3b9aca07);
  return ((value^(value>>>15))>>>0)/4294967295;
}
const span=(a,b,t)=>a+(b-a)*t;
const between=(a,b,t)=>a.map((x,i)=>span(x,b[i],t));
const average=pts=>pts[0].map((_,i)=>pts.reduce((sum,p)=>sum+p[i]/pts.length,0));
const lower=-2.26;
const apexCorners=[11.79,8.97,8.62,10.61];
const offsets=[[.53,-.47],[-.36,-.41],[-.62,.61],[.57,.71]];
const corners=[[-1,1],[1,1],[1,-1],[-1,-1]];

function face(out,slot,a,b,c,d,color){
  tri(out,slot,a,b,c,color);
  tri(out,slot,a,c,d,color);
}

function crownBand(halfWidth,t){
  return corners.map(([u,d],i)=>{
    const swell=(Math.sin(t*11+i*1.79)*.17+Math.sin(t*23+i*2.38)*.073)*t;
    return P(u*(halfWidth+swell)+offsets[i][0]*t,span(lower,apexCorners[i],t),d*(halfWidth+swell)+offsets[i][1]*t);
  });
}
function chippedFace(out,slot,panel,color,seed,outward,closeup){
  const [a,b,c,d]=panel;
  const cuts=[.035,.052,.074,.04].map((d,i)=>d*(.63+.82*rng(seed+i*37)));
  const pts=[between(a,b,cuts[0]),between(a,b,1-cuts[1]),between(b,c,cuts[2]),between(b,c,1-cuts[0]),
    between(c,d,cuts[1]),between(c,d,1-cuts[3]),between(d,a,cuts[3]),between(d,a,1-cuts[2])];
  const center=average(pts), p=(.022+.026*rng(seed));
  center[0]+=p*outward[0];center[2]+=p*outward[1];
  if(closeup){
    for(let i=0;i<pts.length;i++)tri(out,slot,center,pts[i],pts[(i+1)%pts.length],tint(color,.91+.14*rng(seed+i*59)));
  }else face(out,slot,a,b,c,d,color);
}
function pyramid(out,stage){
  const levels=[8,13,24,32][stage];
  const toe=[...crownBand(half+.11,0)];
  const apexWidth=5.68;
  const cardinals=[site.front,site.along,site.front.map(x=>-x),site.along.map(x=>-x)];
  const courses = Array.from({length:levels+1},(_,i)=>{
    const t=i/levels;
    const exposed=t>.54? .17*(rng(i*97+39)-.49) : 0;
    const width=span(half,apexWidth,t)+exposed;
    return crownBand(width,t);
  });
  for(let i=0;i<levels;i++){
    const t0=i/levels,t1=(i+1)/levels;
    const floor=courses[i], rim=courses[i+1];
    const broken=Array.from({ length:4 },(_,k)=>(k===0||k===3) && i>levels*(k===0?.51:.70));
    for(let k=0;k<4;k++){
      const j=(k+1)%4;
      const outward=cardinals[k];
      const l=floor[k], r=floor[j];
      const bevel=stage===0?.04:.08;
      const stepBack=[outward[0]*bevel,0,outward[1]*bevel];
      const edgeL=rim[k].map((v,d)=>v+stepBack[d]),edgeR=rim[j].map((v,d)=>v+stepBack[d]);
      const material=broken[k]?'fracture':'ancient';
      const tone=broken[k]?core:rust;
      const shade=.90+.26*rng(i*127+k*61);
      face(out,material,l,r,edgeR,edgeL,tint(tone,shade));
      face(out,material,edgeL,edgeR,rim[j],rim[k],tint(tone,shade*1.10));
      if(stage===0)continue;
      const length=Math.hypot(r[0]-l[0],r[2]-l[2]);
      const n=Math.ceil(length/[99,2.11,1.27,.91][stage]);
      for(let p=0;p<n;p++){
        const key=137*i+417*k+199*p;
        const seam=(p+.5)/n;
        const stripped=(k===0||k===3) && t0>.26+Math.abs(seam-(k===0?.60:.74))*.61
          && seam>.17 && seam<.92;
        if((stripped||broken[k])&&rng(key+43)<.11)continue;
        const left=(p+(p?.14*rng(key+40):.02))/n;
        const right=(p+.972-(p===n-1?0:.11*rng(key+80)))/n;
        const depth=stripped?.080+.17*rng(key+7):.023+.04*rng(key+11);
        const offset=[depth*outward[0],0,depth*outward[1]];
        const inset=(a,b,t)=>between(a,b,t).map((x,d)=>x+offset[d]);
        const a=between(inset(l,r,left),inset(edgeL,edgeR,left),.025);
        const b=between(inset(l,r,right),inset(edgeL,edgeR,right),.034);
        const c=between(inset(l,r,right),inset(edgeL,edgeR,right),.936);
        const d=between(inset(l,r,left),inset(edgeL,edgeR,left),.954);
        const block=tint(stripped?core:ashlar,.77+.31*rng(key+44)+.06*t0);
        if(stripped && stage>=2){
          const diagonal = rng(key+37);
          const rock=[between(a,b,.08+.25*diagonal),between(b,c,.13),between(c,d,.03+.25*diagonal),between(d,a,.18)];
          const center=average(rock);
          center[0]+=.047*outward[0];center[2]+=.047*outward[1];
          for(let q=0;q<4;q++)tri(out,'fracture',center,rock[q],rock[(q+1)%4],tint(block,.91+.16*rng(key+q*77)));
        }else chippedFace(out,'ancient',[a,b,c,d],block,key,outward,stage>=3);
      }
    }
  }
  const tip=courses.at(-1), roof=average(tip);
  roof[1]-=.49;
  for(let i=0;i<4;i++)tri(out,'fracture',tip[i],tip[(i+1)%4],roof,tint(core,.91+.16*rng(i*135)));
  if(stage>=2){
    const roofTriangles=tip.map((v,i)=>[v,tip[(i+1)%4],roof]);
    const grade=(u,d)=>{
      const p=P(u,0,d);
      for(const [a,b,c] of roofTriangles){
        const area=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]);
        const wa=((b[2]-c[2])*(p[0]-c[0])+(c[0]-b[0])*(p[2]-c[2]))/area;
        const wb=((c[2]-a[2])*(p[0]-c[0])+(a[0]-c[0])*(p[2]-c[2]))/area;
        const wc=1-wa-wb;
        if(wa>=-.000001&&wb>=-.000001&&wc>=-.000001)return wa*a[1]+wb*b[1]+wc*c[1];
      }
      return roof[1];
    };
    const complexity=stage===2?74:270;
    for(let i=0;i<complexity;i++){
      const key=i*993+67;
      const u=(rng(key+8)-.5)*9.25,d=(rng(key+71)-.5)*9.3;
      const size=.11+.32*rng(key+131),count=stage===2?4:6;
      const rock=Array.from({length:count},(_,j)=>{
        const turn=2*Math.PI*j/count;
        const r=size*(.81+.31*rng(key+13*j));
        const x=u+r*Math.cos(turn),z=d-r*.79*Math.sin(turn);
        return P(x,grade(x,z)+.020*(1+rng(key+17*j)),z);
      });
      const top=P(u,grade(u,d)+.08+.35*rng(key+171),d);
      const c=tint(core,.75+.42*rng(key+11));
      for(let j=0;j<count;j++)tri(out,'fracture',top,rock[j],rock[(j+1)%count],tint(c,.88+.19*rng(key+j*71)));
    }
  }
  // The dark sandstone footing continues below the sampled dune surface.
  for(let i=0;i<4;i++) {
    const j=(i+1)%4;
    face(out,'ancient',toe[i],toe[j],courses[0][j],courses[0][i],mortar);
  }
}

function graded(d){
  const points=site.chapelGradeDistances, step=Math.max(points[0],Math.min(points.at(-1),d));
  const i=Math.min(points.length-2,Math.floor(step)-points[0]);
  return span(site.chapelGrades[i],site.chapelGrades[i+1],step-points[i]);
}
function wallPrism(out,slot,f,u0,u1,y0,y1,d0,d1,c,b=.0){
  const low=[f.P(u0,y0,d1),f.P(u1,y0,d1),f.P(u1,y0,d0),f.P(u0,y0,d0)];
  const top=[f.P(u0+b,y1,d1-b),f.P(u1-b,y1,d1-b),f.P(u1-b,y1,d0+b),f.P(u0+b,y1,d0+b)];
  for(let i=0;i<4;i++)face(out,slot,low[i],low[(i+1)%4],top[(i+1)%4],top[i],c);
  quad4(out,slot,...top,c);
}
function crown(out,u0,u1,y,d0,d1,c){
  fbox(out,'ancient',F,u0-.117,u1+.117,y-.21,y-.073,d0-.120,d1+.120,tint(c,.92));
  wallPrism(out,'ancient',F,u0-.271,u1+.271,y-.075,y+.195,d0-.235,d1+.256,c,.03);
  fbox(out,'fracture',F,u0-.260,u1+.242,y+.18,y+.24,d0-.214,d1+.236,tint(c,.95));
}
function pylon(out,d,halfSpan,height,stage){
  const y=graded(d), gap=halfSpan>3.5?.82:.68, depth=halfSpan>3.5?1.66:1.38;
  for(const side of [-1,1]){
    const u0=side<0?-halfSpan:gap,u1=side<0?-gap:halfSpan, mix=side===1;
    const top=height*(mix?.96:1);
    const shade=mix?polished:ashlar;
    wallPrism(out,mix?'conserved':'ancient',F,u0,u1,y-.60,y+top,d-depth,d,shade,.28);
    crown(out,u0+.27,u1-.27,y+top,d-depth+.26,d-.24,shade);
    fbox(out,'fracture',F,u0-.055,u1+.055,y-.18,y+.17,d-depth-.018,d+.062,mortar);
    const strips=stage===0?1:Math.ceil(top/[1.4,.74,.55,.40][stage]);
    for(let j=0;j<strips;j++){
      const h0=j*top/strips,h1=(j+1)*top/strips,t=h0/(top+.10);
      const start=u0+t*.286+.031,end=u1-t*.286-.038;
      const count=stage>=2?Math.max(2,Math.ceil((end-start)/.80)):2;
      for(let i=0;i<count;i++){
        const key=(side+2)*713+i*229+j*389;
        if(mix&&rng(key+27)>.23)continue;
        const left=span(start,end,(i+.04+.09*rng(key))/count);
        const right=span(start,end,(i+.94-.09*rng(key+5))/count);
        const faceDepth=d-t*.28+.045; 
        const tone=tint(ashlar,(mix?.78:.68)+.26*rng(key+71));
        chippedFace(out,'ancient',[P(left,y+h0+.038,faceDepth),P(right,y+h0+.023,faceDepth),
          P(right,y+h1-.039,faceDepth-.28/strips),P(left,y+h1-.029,faceDepth-.28/strips)],tone,key,site.front,stage>=2);
      }
    }
    // The surviving border molding wraps the undressed stone on the opposing pylon.
    if(mix && stage>=1){
      const a=u0+.26,b=u1-.25, h=y+top-.91;
      fbox(out,'ancient',F,a,b,h-.065,h+.017,d-.30,d-.197,tint(shade,.92));
      wallPrism(out,'ancient',F,a,a+.046,y+.15,h,d-.123,d-.057,shade,.008);
      wallPrism(out,'ancient',F,b-.049,b,y+.15,h,d-.116,d-.055,shade,.008);
    }
  }
  const lintel=y+height*.58;
  fbox(out,'conserved',F,-gap-.11,gap+.11,lintel-.61,lintel+.15,d-depth+.16,d+.002,polished);
  fbox(out,'ancient',F,-gap-.185,gap+.185,lintel+.15,lintel+.277,d-depth+.06,d+.18,faded);
  fbox(out,'fracture',F,-gap-.052,gap+.052,lintel-.665,lintel-.614,d-depth+.12,d+.069,ashlar);
  if(halfSpan>3.5){
    const count=stage===0?3:10;
    for(let i=0;i<count;i++){
      const u0=-gap+.052+i*(gap*2-.061)/count,width=(gap*2-.061)/count;
      const top=lintel-.69, start=i===count-3||i===count-2?y+.88:y-.02;
      fbox(out,'timber',F,u0,u0+width-.009,start,top,d-.302,d-.261,tint(wood,.87+.20*rng(i*119+191)));
    }
    if(stage>=2){
      fbox(out,'timber',F,-gap+.103,gap-.052,y+1.54,y+1.623,d-.24,d-.21,tint(wood,.90));
      for(let i=0;i<7;i++){
        const width=.045+.022*rng(i*911), s=-gap+.062+i*.121;
        fbox(out,'timber',F,s,s+width,y+.05,y+1.46,d-.257,d-.252,tint(wood,.78+.30*rng(i*59)));
      }
    }
  }
}

function relief(out,frame,u,y,d,size,flip){
  const v=(x,z)=>frame.P(u+size*x,y+size*z,d);
  const forms=[
    [[-.10,1.15],[.17,1.15],[.16,1.34],[-.087,1.33]],
    [[-.12,.57],[.19,.54],[.14,1.12],[-.10,1.14]],
    [[-.10,.56],[.27,.52],[.31,.22],[-.19,.21]],
    [[-.09,.22],[.015,.22],[-.036,.013],[-.162,.013]],
    [[.15,.23],[.251,.23],[.34,.017],[.208,.020]],
    [[.13,.99],[.22,.97],[.34,.70],[.28,.64],[.15,.79]],
    [[-.12,.98],[-.24,.84],[-.34,.61],[-.25,.59],[-.121,.77]],
  ];
  for(const fig of forms){
    const p=fig.map(([x,y])=>v(x,y));
    const center=average(p);
    for(let i=0;i<p.length;i++){
      const a=p[i],b=p[(i+1)%p.length];
      tri(out,'ancient',center,flip?b:a,flip?a:b,basrelief);
    }
  }
}
function courtyard(out,stage){
  const wing=3.37,d0=9.34,d1=24.37;
  for(const side of [-1,1]){
    const geo=(d,y,z)=>P(side*wing+z,y,d);
    const along=side===-1?site.front:site.front.map(x=>-x);
    const f=facade([geo(d0,0,0)[0],geo(d0,0,0)[2]],along);
    const base=(start,stop,y0,y1,u0,u1)=>{
      const p=(dist,y,u)=>P(u,graded(dist)+y,dist);
      const a=p(start,y0,u0),b=p(stop,y0,u0),c=p(start,y1,u0),d=p(stop,y1,u0);
      const e=p(start,y0,u1),g=p(stop,y0,u1),h=p(start,y1,u1),j=p(stop,y1,u1);
      face(out,'ancient',a,b,d,c,mortar);
      face(out,'ancient',g,e,h,j,ashlar);
      face(out,'ancient',c,d,j,h,faded);
    };
    for(let j=0;j<6;j++){
      const start=span(d0,d1,j/6),stop=span(d0,d1,(j+1)/6);
      const crownY=(side<0?2.66:2.43)+.14*(rng(j*31+27)-.50);
      const min=side<0?-wing-.43:wing-.43,max=min+.86;
      base(start,stop,-.66,crownY,min,max);
      base(start+.035,stop-.03,crownY-.06,crownY+.13,min-.05,max+.05);
      if(stage>=1){
        const count=stage===1?2:stage===2?3:4;
        for(let i=0;i<count;i++){
          const k=j*311+i*66;
          const x=span(start+.073,stop-.059,i/count),q=span(start+.073,stop-.059,(i+.958)/count);
          const rowHeight=stage===1?.56:.41;
          for(let row=0;row<Math.floor(crownY/rowHeight);row++){
            const outer=side*(wing+.447),inner=side*(wing-.446);
            const y0=row*rowHeight-.073,y1=y0+rowHeight-.023;
            const c=tint(ashlar,.72+.37*rng(k+row*193));
            let p=[P(outer,graded(x)+y0,x),P(outer,graded(q)+y0,q),P(outer,graded(q)+y1,q),P(outer,graded(x)+y1,x)];
            let h=p.map((p,i)=>P(inner,p[1],i===0||i===3?x:q));
            if(side>0)p=p.toReversed();else h=h.toReversed();
            face(out,'ancient',...p,c);
            face(out,'ancient',...h,tint(c,1.06));
          }
        }
      }
    }
    if(stage>=2){
      const pillars=stage===2?5:9, depth=-.468;
      for(let i=0;i<pillars;i++){
        const t=span(12.03,21.55,(i+.37+.28*rng(i*77))/pillars), local=(side===-1?1:-1)*(t-d0);
        const size=(stage===2?.72:.81)*(.64+.38*rng(i*17+83));
        relief(out,f,local,graded(t)+.69,depth,size,true);
        const g=graded(t), text=tint(basrelief,.90+.14*rng(i*37));
        const a=f.P(local-.43,g+1.75,depth),b=f.P(local+.42,g+1.75,depth);
        const c=f.P(local+.42,g+1.814,depth),d=f.P(local-.43,g+1.814,depth);
        face(out,'ancient',b,a,d,c,text);
      
      }
    }
  }
  pylon(out,14.19,2.87,4.13,stage);
  pylon(out,25.61,3.82,5.84,stage);
  const base=graded(27.05);
  for(let i=0;i<3;i++){
    const d=25.59+i*.57;
    fbox(out,'ancient',F,-3.52+i*.074,3.48-i*.081,base-.41,base+.21-i*.076,d,d+.56,tint(faded,1.02-.09*i));
  }
}
function build(out,stage){
  pyramid(out,stage);
  courtyard(out,stage);
}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
export const buildMaster=buildCloseup;

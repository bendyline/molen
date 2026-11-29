import {createRequire} from 'node:module';
import {abox, fbox, outwardRing, quad4, roundArch, tri, wallFace} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../castle-plan.json' with {type:'json'};

const earcut=createRequire(new URL('../../../../../../../../packages/worldgen/package.json',import.meta.url))('earcut').default;
export const surfaces={
  rubble:{slot:'wall',graph:'stone_drywall',roughness:.99},
  ashlar:{slot:'wall',graph:'stone_ashlar',roughness:.97},
  weathered:{slot:'trim',graph:'stone_limestone_weathered',roughness:.99},
  restored:{slot:'wall',graph:'stone_limestone',roughness:.92},
  court:{slot:'foundation',graph:'gravel',roughness:1},
};

const mortar=[.374,.323,.254], ashlar=[.583,.513,.409], old=[.480,.410,.303], restored=[.674,.611,.512];
const deck=[.524,.478,.370], warm=[.533,.470,.369];
const base=-5.53, curtain=5.28, ground=.41;
const shade=(color,a)=>color.map(v=>v*a);
const lerp=(a,b,t)=>a+(b-a)*t;
function noise(seed) {
  let x=Math.imul(seed+146551,0x6eed0e9d);
  x=Math.imul(x^(x>>>13),0x3b9aca07);
  return ((x^(x>>>15))>>>0)/4294967295;
}
const tint=(color,key,low=.84,high=1.12)=>shade(color,lerp(low,high,noise(key)));
const frames=ring=>ring.map((p,i)=>wallFace(p,ring[(i+1)%ring.length]));
const point=([x,z],y)=>[x,y,z];

function cap(out,slot,rings,y,color,reverse=false) {
  const vertices=rings.flat(), holes=rings.slice(1).map((_,i)=>rings.slice(0,i+1).reduce((s,r)=>s+r.length,0));
  const ids=earcut(vertices.flat(),holes,2);
  for(let i=0;i<ids.length;i+=3){
    const [a,b,c]=ids.slice(i,i+3).map(i=>point(vertices[i],y));
    const yFacing=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);
    if(Math.abs(yFacing)<1e-7)continue;
    if((yFacing>0)!==reverse)tri(out,slot,a,b,c,color);else tri(out,slot,a,c,b,color);
  }
}

function wall(out,slot,W,a,b,lo,hi,d,color) {
  quad4(out,slot,W.P(a,lo,d),W.P(b,lo,d),W.P(b,hi,d),W.P(a,hi,d),color);
}

function masonry(out,W,a,b,bottom,top,stage,seed,color=old,slot='ashlar',scale=1){
  if(stage<2)return;
  const n=Math.max(1,Math.round((top-bottom)/(stage===2?.91:.57)/scale));
  const step=stage===2?1.59:1.09;
  for(let j=0;j<n;j++){
    const lo=lerp(bottom,top,j/n), hi=lerp(bottom,top,(j+1)/n);
    for(let u=a,i=0;u<b-.055;i++){
      const key=seed+j*659+i*137;
      const v=Math.min(b,u+step*scale*(i===0&&j%2?.23+noise(key)*.38:.68+noise(key)*.66));
      if(v-u>.14){
        const inset=.012+.017*noise(key+21), y=lo+inset, h=hi-inset;
        const d=.023+(stage===3?.083:.050)*noise(key+13), l=u+.022,r=v-.022;
        const c=tint(color,key,.77,1.19);
        if(stage===3&&noise(key+86)>(slot==='restored'?.94:.81)){
          const A=W.P(l,y,d), B=W.P(r,y,d), C=W.P(r,h,d), D=W.P(l,h,d);
          const p=W.P(lerp(l,r,.40+noise(key+11)*.20),lerp(y,h,.40+noise(key+76)*.15),d+.04+noise(key+33)*.11);
          tri(out,slot,A,B,p,shade(c,.93));tri(out,slot,B,C,p,c);
          tri(out,slot,C,D,p,shade(c,1.08));tri(out,slot,D,A,p,shade(c,1.025));
        }else wall(out,slot,W,l,r,y,h,d,c);
      }
      u=v;
    }
  }
}

function mass(out,ring,lo,hi,slot,color,stage,seed,options={}){
  const outer=outwardRing(ring), holes=options.holes??[];
  const rings=[outer,...holes.map(h=>outwardRing(h).reverse())];
  for(const [j,r] of rings.entries())for(const [i,W] of frames(r).entries()){
    const key=seed+i*487+j*531;
    wall(out,slot,W,0,W.length,lo,hi,0,tint(color,key));
    if(options.masonry!==false)masonry(out,W,.03,W.length-.03,lo+.012,hi-.062,stage,key,color,slot,options.blockSize??1);
  }
  if(options.cap!==false)cap(out,options.topSlot??slot,[outer,...holes],hi,options.topColor??shade(color,1.09));
}

function curtainWalls(out,stage){
  mass(out,plan.outer,base,curtain,'rubble',old,stage,777,{holes:[plan.courtyard],topSlot:'weathered',topColor:ashlar,blockSize:1.30});
  cap(out,'court',[plan.courtyard,plan.keep],ground,deck);
  if(stage===0)return;
  for(const [i,W] of frames(outwardRing(plan.outer)).entries()){
    if(W.normal[0]>-.90||W.length<18)continue;
    for(let u=.12,j=0;u<W.length-.09;j++){
      const v=Math.min(W.length-.07,u+1.38+1.25*noise(i*797+j*683));
      const h=.19+.33*noise(i*93+j*197);
      fbox(out,'rubble',W,u,v-.026,curtain-.11,curtain+h,-.43,.034,tint(old,i*797+j*683));
      u=v;
    }
  }
  const boundary=outwardRing(plan.courtyard).reverse();
  // Low parapets on the three surviving plain curtains. The roofed north range joins separately.
  for(const [i,W] of frames(boundary).entries()){
    if(i===0||W.length<8)continue;
    fbox(out,'weathered',W,0,W.length,curtain-.10,curtain+.42+noise(i*61)*.37,-.42,.015,tint(ashlar,i*61));
  }
}

function bastions(out,stage){
  const ringIds=['northwest','southwest','southeast','northeast'], heights=[11.92,12.48,8.68,10.62];
  for(const [i,name] of ringIds.entries()){
    const ring=plan.bastions[name], top=heights[i], outer=outwardRing(ring);
    const slot=i===1?'restored':'ashlar', c=i===1?restored:old;
    mass(out,ring,curtain-.025,top,slot,c,stage,335+i*787,{topSlot:'weathered',topColor:ashlar,blockSize:1.04});
    if(stage>1){
      for(const [j,W] of frames(outer).entries()){
        masonry(out,W,.04,W.length-.04,base+.57,curtain-.01,stage,845+i*931+j*1049,c,slot,1.10);
      }
    }
    for(const [j,W] of frames(outer).entries()){
      if(W.length<2.40||(i>1&&j%2===1))continue;
      const n=Math.max(2,Math.round(W.length/(stage===0?3.15:1.56)));
      for(let k=0;k<n;k++){
        const step=W.length/n, a=.09+k*step, w=step*(.47+.13*noise(i*81+j*69+k*27));
        const h=.43+(stage===0?.31:noise(i*67+j*157+k*27)*.58);
        fbox(out,slot,W,a,Math.min(W.length-.04,a+w),top-.045,top+h,-.47,.046,tint(c,i*791+j*91+k*37));
      }
    }
  }
}

function openingWall(out,W,lo,hi,door,stage,seed,color=ashlar,slot='ashlar',thickness=1.25) {
  const {at,half,floor,head,trim=true}=door;
  const a=at-half,b=at+half,w=W.length;
  const steps=stage===0?3:stage===1?5:stage===2?7:12;
  if(floor>lo+.07)fbox(out,slot,W,a,b,lo,floor,-thickness,0,tint(color,seed+6));
  fbox(out,slot,W,0,a,lo,hi,-thickness,0,tint(color,seed));
  fbox(out,slot,W,b,w,lo,hi,-thickness,0,tint(color,seed+14));
  masonry(out,W,.024,a-.02,lo,hi,stage,seed+921,color,slot,1.12);
  masonry(out,W,b+.02,w-.024,lo,hi,stage,seed+322,color,slot,1.12);
  const spring=head-half;
  const arc=roundArch(half,steps);
  for(let i=0;i+1<arc.length;i++){
    const [l,y]=arc[i],[r,z]=arc[i+1],L=at+l,R=at+r;
    const A=W.P(L,spring+y,0), B=W.P(R,spring+z,0);
    const C=W.P(R,spring+z,-thickness), D=W.P(L,spring+y,-thickness);
    const c=tint(color,seed+i*271);
    quad4(out,slot,A,B,W.P(R,hi,0),W.P(L,hi,0),c);
    quad4(out,slot,C,D,W.P(L,hi,-thickness),W.P(R,hi,-thickness),shade(c,.91));
    quad4(out,'weathered',B,A,D,C,shade(c,.86));
    quad4(out,slot,W.P(L,hi,0),W.P(R,hi,0),W.P(R,hi,-thickness),W.P(L,hi,-thickness),shade(c,1.09));
    if(stage>0&&trim){
      const k=1+.40/half;
      quad4(out,'restored',W.P(L,spring+y,.09),W.P(R,spring+z,.09),
        W.P(at+r*k,spring+z*k,.09),W.P(at+l*k,spring+y*k,.09),tint(restored,seed+i*125));
    }
  }
  if(stage===0||!trim)return;
  for(const [side,n] of [[a,-1],[b,1]]){
    const u=side+.28*n;
    fbox(out,'restored',W,Math.min(side,u),Math.max(side,u),floor,spring,-.04,.098,tint(restored,seed+n*7));
  }
}

function northRange(out,stage){
  const footprint=plan.northRange, outside=outwardRing(footprint);
  const e=frames(outside), marks=[-13.7,-25.82];
  const z= e.findIndex((W)=>Math.hypot(W.origin[0]-marks[0],W.origin[1]-marks[1])<2.4);
  const roof=12.67;
  for(const [i,W] of e.entries()){
    if(W.normal[0]>.95&&W.length>9){
      openingWall(out,W,curtain,roof,{at:W.length*.55,half:2.31,floor:curtain+1.35,head:roof-.62},stage,3112,old,'ashlar',2.41);
    }else if(i===z&&W.length>4.15){
      openingWall(out,W,curtain,roof,{at:W.length*.56,half:1.3,floor:curtain+.03,head:curtain+3.95},stage,7142);
    }else{
      wall(out,'ashlar',W,0,W.length,curtain,roof,0,tint(ashlar,i*411));
      masonry(out,W,.033,W.length-.033,curtain+.01,roof-.025,stage,173+i*691,warm,'ashlar',1.10);
    }
  }
  cap(out,'weathered',[footprint],roof,shade(deck,1.11));
  for(const [i,W] of e.entries()){
    if(W.length<3.2||i%3===0)continue;
    fbox(out,'weathered',W,.038,W.length-.038,roof-.035,roof+.22+noise(i*71)*.42,-.42,.034,tint(ashlar,i*71));
  }
}

function keep(out,stage){
  const r=outwardRing(plan.keep), v=frames(r);
  const lower=8.65, terrace=14.05, top=21.92;
  mass(out,r,ground-.055,lower,'ashlar',ashlar,stage,474,{cap:false,masonry:false});
  mass(out,r,lower-.008,terrace,'ashlar',ashlar,0,767,{topSlot:'weathered'});
  for(const [i,W] of v.entries()){
    const outward=W.normal;
    const u=W.length*.5;
    if(outward[0]<-.77){
      openingWall(out,W,terrace,top,{at:u+.24,half:1.55,floor:terrace+.09,head:terrace+5.10},stage,4889,old,'ashlar',1.64);
      // The west wall has a second ragged opening above the principal arch.
      const y=22.02;
      fbox(out,'ashlar',W,.015,u-1.53,top-.08,y+.57,-1.62,0,tint(ashlar,11));
      fbox(out,'ashlar',W,u+1.19,W.length-.014,top-.08,y+.88,-1.62,0,tint(ashlar,29));
    }else if(outward[0]>.77){
      openingWall(out,W,terrace,top+.34,{at:u-.68,half:4.30,floor:terrace+.62,head:top-.59},stage,5714,ashlar,'ashlar',3.87);
    }else{
      const h=top+.31*noise(i*77);
      fbox(out,'ashlar',W,0,W.length,terrace,h,-1.55,0,tint(ashlar,234+i*917));
      masonry(out,W,.06,W.length-.045,terrace+.04,h-.012,stage,5368+i*451,ashlar,'ashlar',1.08);
    }
    masonry(out,W,.055,W.length-.05,ground+.022,lower-.016,stage,845+i*471,warm,'ashlar',.95);
    masonry(out,W,.055,W.length-.05,lower-.012,terrace-.020,stage,278+i*674,ashlar,'ashlar',1.08);
    if(stage>0)wall(out,'weathered',W,.024,W.length-.024,lower-.14,lower+.035,.016,tint(old,i*874));
    if(stage>1){
      for(let j=1;j<4;j++){
        const q=j*W.length/4, y=6.4+(i%2)*2.0+noise(i*581+j*89)*1.2;
        if(noise(i*129+j*76)>.28)
          fbox(out,'weathered',W,q-.17,q+.17,y,y+.67,.01,.04,shade(mortar,.46));
      }
    }
  }
  // The exposed upper room sits below the original flat roof level. The fallen east-facing chamber stays open.
  const roofRemnant=[r[0],r[1],r[1].map((x,i)=>lerp(x,r[2][i],.19)),r[0].map((x,i)=>lerp(x,r[3][i],.19))];
  const deckY=top+.11;
  cap(out,'weathered',[roofRemnant],deckY,shade(deck,1.09));
  cap(out,'weathered',[roofRemnant],deckY-.34,shade(old,.87),true);
  if(stage>=2){
    for(const [i,W] of frames(roofRemnant).entries()){
      if(W.length<3||i===2)continue;
      fbox(out,'weathered',W,0,W.length,deckY-.39,deckY+.23,-.19,.019,tint(ashlar,i*817));
      const n=Math.round(W.length/2.1);
      for(let j=0;j<=n;j++){
        const u=lerp(.034,W.length-.045,j/n);
        fbox(out,'weathered',W,u-.019,u+.019,deckY+.18,deckY+.86,-.18,-.14,shade(ashlar,.51));
      }
      fbox(out,'weathered',W,.013,W.length-.013,deckY+.81,deckY+.86,-.18,-.14,shade(ashlar,.58));
    }
  }
}

function courtyardDetails(out,stage){
  if(stage===0)return;
  const steps=stage===1?4:8, w=wallFace([9.42,10.32],[-8.26,10.64]);
  const d=3.16;
  for(let i=0;i<steps;i++){
    const y=ground+(i+1)*.18, a=d-i*d/steps, b=d-(i+1)*d/steps;
    fbox(out,'weathered',w,.61,w.length-.7,ground-.04,y,b,a,tint(warm,i*79));
  }
  if(stage<2)return;
  for(let i=0;i<32;i++){
    const key=i*761, x=-17.6+noise(key+67)*4.72, z=-7.7+noise(key+19)*20.2;
    const d=.29+.52*noise(key+54), h=.10+.21*noise(key+53);
    abox(out,'weathered',[x,ground-.02,z],[x+d,ground+h,z+d*(.73+.22*noise(key))],tint(warm,key));
  }
}

function build(out,stage){
  curtainWalls(out,stage);
  bastions(out,stage);
  northRange(out,stage);
  keep(out,stage);
  courtyardDetails(out,stage);
}

export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
export const buildMaster=buildCloseup;

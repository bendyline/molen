import {beamPath} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {withFootprintCaps} from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {facade,fbox,outwardRing,quad4,rgb,wallFace} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {letterAt} from '../../../../../../../../packages/worldgen/scripts/stadium-lettering.mjs';
import {buildBays} from './bays.mjs';
import fit from '../native-map.json' with {type:'json'};

export const surfaces={
  wall:{slot:'wall',graph:'plaster_lime',roughness:.92},
  dressings:{slot:'trim',graph:'stone_ashlar',roughness:.87},
  roof:{slot:'roof',graph:'tile_ceramic',roughness:.92},
  iron:{slot:'trim',graph:'metal_painted',roughness:.80},
  timber:{slot:'trim',graph:'wood_plain',roughness:.81},
  glazing:{slot:'window',localRef:'palette:#ffffff',roughness:.60},
};
const shade={body:rgb('d4c7a9'),trim:rgb('eeead7'),roof:rgb('a04e3b'),ridge:rgb('87412f'),
  glass:rgb('4b555e'),paint:rgb('5c6869'),dark:rgb('465255'),amber:rgb('afa15e'),
  timber:rgb('906a4b'),steps:rgb('908a83'),stoneLow:rgb('8c8272')};
const {across,front}=fit;
const xz=([u,v])=>[u*across[0]+v*front[0],u*across[1]+v*front[1]];
const uv=([x,z])=>[x*across[0]+z*across[1],x*front[0]+z*front[1]];
const p=([u,y,v])=>{const [x,z]=xz([u,v]);return [x,y,z];};
const draw=(out,slot,pts,color)=>quad4(out,slot,...pts.map(p),color);
const beam=(out,slot,pts,w,d,color)=>beamPath(out,slot,pts.map(p),w,d,color);
const REF='palette:#ffffff';
const extraGlyphs={
  Z:[[0,1],[1,1],[0,0],[1,0]],
  Y:[[0,1],[.5,.48],[1,1],[.5,.48],[.5,0]],
  O:[[.23,0],[.77,0],[1,.23],[1,.77],[.77,1],[.23,1],[0,.77],[0,.23],[.23,0]],
  W:[[0,1],[.18,0],[.50,.63],[.82,0],[1,1]],
};

function inscriptionAt(text,u,v){
  const index=Math.floor(u),glyph=extraGlyphs[text[index]];
  if(!glyph)return letterAt(text,u,v,.12);
  const x=(u-index)/.75;
  if(x>1)return false;
  return glyph.slice(1).some(([b,c],i)=>{
    const [a,d]=glyph[i],du=b-a,dv=c-d;
    const t=Math.max(0,Math.min(1,((x-a)*du+(v-d)*dv)/(du*du+dv*dv)));
    return Math.hypot(x-a-t*du,v-d-t*dv)<.12;
  });
}

function box(out,slot,[x,y,z],[X,Y,Z],color){
  const a=[x,y,z],b=[X,y,z],c=[X,y,Z],d=[x,y,Z];
  const A=[x,Y,z],B=[X,Y,z],C=[X,Y,Z],D=[x,Y,Z];
  for(const q of [[d,c,C,D],[b,a,A,B],[a,d,D,A],[c,b,B,C],[D,C,B,A],[a,b,c,d]])draw(out,slot,q,color);
}

function outlineRoofHeight(k,u,v){
  return k===1?8.64+Math.max(0,3.74*(1-Math.abs(u)/5.62)):
    5.15+Math.max(0,3.10*(1-Math.abs(v-fit.roofMid)/6.56));
}
const rectangle=(out,slot,F,l,r,lo,hi,d,color)=>quad4(out,slot,F.P(l,lo,d),F.P(r,lo,d),F.P(r,hi,d),F.P(l,hi,d),color);

function wallsAndRoof(out,k,lod){
  const caps=withFootprintCaps(out),shape=fit.ranges[k],ring=outwardRing(shape.map(xz));
  const middle=k===1,eave=middle?8.64:5.15;
  for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length],F=wallFace(a,b),l=uv(a),r=uv(b);
    if(F.length<.018)continue;
    const outward=uv(F.normal),frontFace=outward[1]>.92;
    const inside=Math.abs(l[0]-r[0])<.011&&Math.abs(Math.abs(l[0])-5.62)<.012;
    const windows=[];
    if(!inside&&lod>0){
      const count=F.length>=2.6?Math.max(1,Math.round(F.length/(middle&&frontFace?3.65:3.27))):0;
      for(let j=0;j<count;j++){
        const center=F.length*(j+.5)/count;
        const door=fit.entries.some(({uv:v})=>Math.hypot(v[0]-(l[0]+(r[0]-l[0])*center/F.length),v[1]-(l[1]+(r[1]-l[1])*center/F.length))<1.06);
        if(count===0||center<.67||center>F.length-.67)continue;
        const low=door?-.35:.95;
        windows.push({center,width:door?1.29:1.13,low,high:door?3.10:3.46,door});
        if(middle&&frontFace)windows.push({center,width:1.07,low:5.90,high:7.57});
      }
    }
    if(middle&&frontFace&&F.length>9){
      const windowsAt=[.5,.5-3.45/F.length,.5+3.45/F.length];
      windows.splice(0,windows.length,...windowsAt.map((q,j)=>({center:q*F.length,width:j===0?1.63:1.19,
        low:j===0?.54:.86,high:3.94,door:j===0})),...windowsAt.map(q=>({center:q*F.length,width:1.24,low:5.92,high:7.67})),
        {center:F.length*.5,width:1.62,low:8.91,high:9.94});
    }
    buildBays(out,F,windows.filter(w=>w.low<eave&&(!w.door||(middle&&frontFace))),lod,-2.35,eave,shade);
    const roofA=outlineRoofHeight(k,...l),roofB=outlineRoofHeight(k,...r);
    const slopeBreak=middle&&l[0]*r[0]<0?(0-l[0])/(r[0]-l[0]):!middle&&(l[1]-fit.roofMid)*(r[1]-fit.roofMid)<0?
      (fit.roofMid-l[1])/(r[1]-l[1]):-1;
    const faceSplit=slopeBreak>1e-4&&slopeBreak<.9999?[[0,roofA],[F.length*slopeBreak,middle?12.38:8.25],[F.length,roofB]]:
      [[0,roofA],[F.length,roofB]];
    for(let j=0;j+1<faceSplit.length;j++){
      const [x,h]=faceSplit[j],[X,H]=faceSplit[j+1];
      if(Math.max(h,H)>eave+.02)
        quad4(out,'wall',F.P(x,eave-.005),F.P(X,eave-.005),F.P(X,Math.max(eave,H)),F.P(x,Math.max(eave,h)),shade.body);
      if(lod>0&&frontFace&&middle&&Math.max(h,H)>eave+.03)
        quad4(out,'dressings',F.P(x,h-.36,.047),F.P(X,H-.36,.047),F.P(X,H+.022,.047),F.P(x,h+.022,.047),shade.trim);
    }
    if(!inside&&F.length>.25&&lod>0){
      fbox(out,'dressings',F,0,F.length,-.54,.39,.01,.135,shade.stoneLow);
      if(!middle)for(const [lo,hi,d] of [[eave-.38,eave-.14,.125],[eave-.14,eave+.03,.21]])fbox(out,'dressings',F,0,F.length,lo,hi,0,d,shade.trim);
    }
    if(middle&&frontFace&&F.length>9&&lod>0){
      const small=windows.at(-1); if(small?.low>eave)buildBays(out,F,[small],lod,small.low,small.high,shade,{overlay:true});
      sign(out,F,lod);
    }
  }
  for(const facet of fit.roofFacets[k]){
    caps.addCap('roof',REF,facet.map(xz),[],q=>outlineRoofHeight(k,...uv(q)),[0,1,0],q=>q,shade.roof);
  }
  if(lod>0){
    const l=Math.min(...shape.map(q=>q[0])),r=Math.max(...shape.map(q=>q[0]));
    const a=Math.min(...shape.map(q=>q[1])),b=Math.max(...shape.map(q=>q[1]));
    if(middle)beam(out,'roof',[[0,12.43,a+.12],[0,12.43,b-.04]],.16,.16,shade.ridge);
    else beam(out,'roof',[[l+.18,8.30,fit.roofMid],[r-.14,8.30,fit.roofMid]],.15,.16,shade.ridge);
  }
}

function sign(out,F,lod){
  const m=F.length*.5;
  fbox(out,'dressings',F,m-3.86,m+3.86,7.91,8.58,.035,.15,shade.trim);
  const count=lod===1?11:27;
  const innerCornice=Array.from({length:count},(_,i)=>{
    const t=i/(count-1),a=2*t-1;
    const y=8.32+3.37*Math.pow(Math.max(0,1-a*a),.80);
    return [m+a*4.96,Math.min(y,outlineRoofHeight(1,a*4.96,0)-.43)];
  });
  for(let i=0;i+1<innerCornice.length;i++){
    const [a,b]=innerCornice[i],[x,y]=innerCornice[i+1];
    quad4(out,'dressings',F.P(a,b,.044),F.P(x,y,.044),F.P(x,y+.13,.044),F.P(a,b+.13,.044),shade.trim);
  }
  if(lod<2)return;
  const text='SZYB DANILOWICZA',w=5.55,across=lod===2?95:124,rows=lod===2?7:9;
  for(let j=0;j<rows;j++){
    let start=-1;
    for(let i=0;i<=across;i++){
      const lit=i<across&&inscriptionAt(text,(i+.5)/across*text.length,(j+.5)/rows);
      if(lit&&start<0)start=i;
      if(!lit&&start>=0){
        const a=m-w/2+start*w/across,b=m-w/2+i*w/across,y=8.05+j*.38/rows;
        rectangle(out,'iron',F,a,b,y,y+.38/rows,.157,shade.dark);
        start=-1;
      }
    }
  }
  const cross=m-w/2+w*9.34/text.length;
  if(lod===3)quad4(out,'iron',F.P(cross-.11,8.17,.159),F.P(cross+.09,8.25,.159),
    F.P(cross+.09,8.29,.159),F.P(cross-.11,8.21,.159),shade.dark);
  for(const k of [m-3.31,m+3.30]){
    for(const sign of [-1,1]){
      beamPath(out,'iron',[F.P(k-sign*.16,8.01,.164),F.P(k+sign*.135,8.43,.164)],.065,.049,shade.dark);
      beamPath(out,'iron',[F.P(k+sign*.048,8.44,.167),F.P(k+sign*.207,8.32,.167)],.093,.062,shade.dark);
    }
  }
}

function secondaryDoors(out,lod){
  if(lod===0)return;
  for(const [i,e] of fit.entries.entries()){
    const along=i===0?front:across.map(x=>-x);
    const y=fit.terrain.heights[i+1].elevation-fit.terrain.datum+.20;
    const F=facade(xz(e.uv),along);
    fbox(out,'dressings',F,-.79,.79,y,y+2.89,-.035,.089,shade.trim);
    fbox(out,'timber',F,-.62,.62,y+.11,y+2.66,.09,.130,shade.timber);
    if(lod>1)for(const z of [-.35,.35]){
      rectangle(out,'iron',F,z-.13,z+.13,y+1.68,y+2.45,.132,shade.glass);
    }
    fbox(out,'dressings',F,-.89,.89,y-.18,y+.065,0,.45,shade.steps);
  }
}

function entrance(out,lod){
  const front=6.83;
  const count=lod===0?3:6;
  for(let i=0;i<count;i++){
    const landing=.51*(1-i/count),depth=front+(i+1)/count*2.33;
    box(out,'dressings',[-4.62,-.29,front-.21],[4.62,landing,depth],shade.steps);
  }
  const canopy=[[-5.78,5.0,front+2.38],[5.78,5.0,front+2.38],[5.78,5.43,front-.31],[-5.78,5.43,front-.31]];
  draw(out,'iron',canopy,shade.paint);draw(out,'timber',canopy.toReversed(),shade.timber);
  beam(out,'iron',[canopy[0],canopy[1]],.15,.14,shade.dark);
  if(lod===0)return;
  for(const u of [-5.18,-2.48,2.48,5.18]){
    beam(out,'iron',[[u,4.1,front],[u,4.95,front+1.63],[u,5.26,front]],.063,.063,shade.dark);
    if(lod>1){
      const brace=[];
      for(let i=0;i<=13;i++){
        const a=i/13*Math.PI*1.46;
        brace.push([u,4.57+.28*Math.sin(a),front+.70-.29*Math.cos(a)]);
      }
      beam(out,'iron',brace,.036,.036,shade.dark);
    }
  }
  for(const u of [-4.42,4.42]){
    beam(out,'iron',[[u,1.56,front+.22],[u,1.02,front+2.29]],.051,.052,shade.dark);
    for(let i=0;i<(lod===1?4:7);i++){
      const t=i/(lod===1?3:6);
      beam(out,'iron',[[u,.54*(1-t),front+.23+t*2.05],[u,1.55-.52*t,front+.23+t*2.05]],.032,.032,shade.dark);
    }
  }
  if(lod>1){
    for(const u of [-2.93,0,2.93]){
      beam(out,'iron',[[u,4.91,front+.48],[u,4.11,front+.48]],.043,.044,shade.dark);
      box(out,'iron',[u-.21,4.10,front+.28],[u+.21,4.19,front+.67],shade.dark);
      box(out,'iron',[u-.15,3.73,front+.33],[u+.15,4.09,front+.61],shade.amber);
      box(out,'iron',[u-.18,3.69,front+.29],[u+.18,3.74,front+.65],shade.dark);
    }
  }
}

function headframe(out,lod){
  const L=-2.17,R=2.19,N=-3.88,S=-.06,lo=10.82,deck=19.36,top=23.50;
  box(out,'iron',[L+.18,lo,N+.18],[R-.19,17.12,S-.19],shade.paint);
  for(const u of [L,R])for(const v of [N,S])
    beam(out,'iron',[[u,lo,v],[u,top-.23,v]],.184,.176,shade.dark);
  for(const u of [L,R]){
    beam(out,'iron',[[u,7.64,N-1.96],[u,deck-.24,N]],.27,.23,shade.dark);
    beam(out,'iron',[[u,18.14,S],[u,deck,N]],.15,.14,shade.paint);
    if(lod>0){
      for(const y of [12.88,16.83,18.11,19.40,22.56])beam(out,'iron',[[u,y,N],[u,y,S]],.135,.11,shade.dark);
      beam(out,'iron',[[u,17.22,N],[u,19.31,S]],.119,.113,shade.dark);
    }
  }
  box(out,'iron',[L-.41,deck-.17,N-.37],[R+.33,deck+.08,S+.50],shade.paint);
  box(out,'iron',[L-.46,top-.20,N-.45],[R+.40,top+.02,S+.55],shade.dark);
  for(const v of [N-.28,S+.40]){
    beam(out,'iron',[[L-.32,deck+1.12,v],[R+.21,deck+1.12,v]],.061,.061,shade.amber);
    for(let i=0;i<=(lod===0?2:5);i++){
      const j=lod===0?2:5,u=L-.31+(R-L+.52)*i/j;
      beam(out,'iron',[[u,deck+.05,v],[u,deck+1.15,v]],.048,.048,shade.amber);
    }
  }
  beam(out,'iron',[[R-.11,top,S-.18],[R-.11,26.66,S-.18]],.041,.044,shade.paint);
  if(lod<2)return;
  for(const [lo,hi] of [[16.98,19.36],[19.36,21.10]]){
    const steps=lo<18?13:10;
    const step=(hi-lo)/steps;
    for(let i=0;i<steps;i++){
      const v=N+(3.79/steps)*i,y=lo+i*step;
      box(out,'iron',[R+.08,y,v],[R+.92,y+.039,v+3.79/steps+.028],shade.paint);
    }
    for(const u of [R+.08,R+.92]){
      beam(out,'iron',[[u,lo,N],[u,hi,S]],.098,.105,shade.paint);
      beam(out,'iron',[[u,lo+.87,N],[u,hi+.87,S]],.051,.052,shade.amber);
    }
  }
  if(lod===3){
    for(let i=1;i<19;i++){
      const u=L+.20+(R-L-.38)*i/19;
      beam(out,'iron',[[u,lo,S-.16],[u,17.105,S-.16]],.035,.042,shade.dark);
    }
  }
}

function build(out,lod){
  wallsAndRoof(out,0,lod);wallsAndRoof(out,1,lod);wallsAndRoof(out,2,lod);
  for(const [u,v,y] of [[-22.05,-.71,8.36],[11.44,-.97,8.19],[23.67,-.31,8.39]]){
    box(out,'wall',[u-.32,y-.72,v-.30],[u+.32,y+.46,v+.30],shade.trim);
    if(lod>0)box(out,'dressings',[u-.37,y+.43,v-.35],[u+.37,y+.53,v+.35],shade.stoneLow);
  }
  secondaryDoors(out,lod);entrance(out,lod);headframe(out,lod);
}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
export const buildMaster=buildCloseup;

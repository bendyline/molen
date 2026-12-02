/** Original exterior of the Cologne Central Mosque and its surrounding cultural centre. */
import {facade,fbox,lathe,quad4,rgb,tri,wallFace} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {beam} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {shell,towers,wings,venloer,kanal,domeCenter,maxDomeRadial,plazaTop} from './site-outline.mjs';

export const surfaces={
  concrete:{slot:'wall',graph:'concrete_boardformed',roughness:.91},
  footing:{slot:'foundation',graph:'stone_granite',roughness:.94},
  paved:{slot:'foundation',graph:'stone_limestone',roughness:.93},
  oak:{slot:'trim',graph:'wood_vertical',roughness:.87},
  copper:{slot:'trim',graph:'metal_painted',metallic:.06,roughness:.73},
  glass:{slot:'window',localRef:'palette:#ffffff',metallic:.16,roughness:.47},
};
const wall=rgb('bfbbb0');
const pale=rgb('d1cbbe');
const shade=rgb('aba79f');
const paving=rgb('b8b3a8');
const wood=rgb('8b7770');
const bronze=rgb('82776e');
const stone=rgb('a9a59b');
const paleShell=['d3cdbf','cdc5b7','cbc8bb','d0c9b9','c8c2b5','d4cdc0'].map(rgb);
const glazing=['789096','84989d','7a9298','6c858e','8a9c9c'].map(rgb);
const glassTint=rgb('566a70');
const PI=Math.PI;
const P=([x,z],y)=>[x,y,z];
const coords=({x,z},y)=>[x,y,z];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);

function cap(out,piece,y,slot,tone,reverse=false){
  for(let i=0;i<piece.triangles.length;i+=3){
    const [a,b,c]=piece.triangles.slice(i,i+3).map(index=>P(piece.outline[index],y));
    tri(out,slot,a,reverse?b:c,reverse?c:b,tone);
  }
}
function stripe(out,F,u0,u1,y0,y1,d,slot,tone){
  quad4(out,slot,F.P(u0,y0,d),F.P(u1,y0,d),F.P(u1,y1,d),F.P(u0,y1,d),tone);
}
function wallRing(out,ring,baseY,peak,slot,tone){
  for(const [i,a] of ring.entries()){
    const b=ring[(i+1)%ring.length];
    quad4(out,slot,P(a,baseY),P(a,peak),P(b,peak),P(b,baseY),tone);
  }
}
function podium(out,tier){
  const ring=tier<2?shell.base.filter(p=>p.edge):shell.base;
  for(const [i,a] of ring.entries()){
    const b=ring[(i+1)%ring.length];
    const aTop=coords(a,a.y+.47),bTop=coords(b,b.y+.47);
    quad4(out,'footing',coords(a,a.y-.68),aTop,bTop,coords(b,b.y-.68),stone);
    quad4(out,'concrete',aTop,coords(a,plazaTop),coords(b,plazaTop),bTop,shade);
  }
  cap(out,shell,plazaTop,'paved',paving);
  if(tier===0)return;
  for(const [i,a] of shell.outline.entries()){
    const b=shell.outline[(i+1)%shell.outline.length],F=wallFace(b,a);
    const width=F.length;
    if(width<3.1)continue;
    stripe(out,F,0,width,5.47,5.77,.037,'concrete',pale);
    if(F.normal[1]<-.73)continue;
    const cells=Math.max(1,Math.floor(width/(tier>=2?4.18:6.9)));
    for(let n=0;n<cells;n++){
      const w=width/cells,u=n*w;
      stripe(out,F,u+w*.13,u+w*.87,2.60,5.29,.027,'glass',glazing[n%glazing.length]);
      if(tier>=2)stripe(out,F,u+w*.48,u+w*.52,2.59,5.30,.041,'oak',wood);
    }
  }
  const garage=facade([-27.349,-27.52],[0,1]);
  fbox(out,'concrete',garage,-2.72,2.72,-.44,2.92,.005,.245,wall);
  stripe(out,garage,-2.57,2.57,-.28,2.68,.252,'glass',glassTint);
  if(tier>=2)
    for(let i=0;i<7;i++)
      stripe(out,garage,-2.52,2.52,.04+i*.36,.065+i*.36,.266,'copper',bronze);
}
function officeWings(out,tier){
  for(const wing of wings){
    wallRing(out,wing.outline,plazaTop-.03,wing.top,'concrete',wall);
    cap(out,wing,wing.top,'concrete',shade);
    if(tier===0)continue;
    for(const [i,a] of wing.outline.entries()){
      const b=wing.outline[(i+1)%wing.outline.length],F=wallFace(b,a);
      const width=F.length;
      if(width<4.25)continue;
      const cells=Math.ceil(width/(tier===1?4.9:3.10));
      const spacing=width/cells;
      const stories=wing.top>16?3:2;
      for(let story=0;story<stories;story++){
        const lower=plazaTop+story*3.42+.48;
        const upper=Math.min(wing.top-.57,lower+2.71);
        stripe(out,F,.17,width-.17,lower,upper,.032,'glass',glazing[i%glazing.length]);
        stripe(out,F,.17,width-.17,lower-.22,lower-.065,.083,'oak',wood);
        for(let j=0;j<=cells;j++){
          const u=Math.max(.21,Math.min(width-.21,j*spacing));
          if(tier===1){
            stripe(out,F,u-.053,u+.053,lower,upper,.074,'oak',wood);
          }else{
            fbox(out,'oak',F,u-.073,u+.073,lower-.05,upper+.08,.033,.166,wood);
            if(tier===3&&j<cells){
              stripe(out,F,u+spacing*.43,u+spacing*.44,lower,upper,.048,'oak',wood);
              stripe(out,F,u+spacing*.78,u+spacing*.81,lower,upper,.054,'oak',wood);
            }
          }
        }
        if(tier>=2)
          stripe(out,F,0,width,lower-.46,lower-.20,.078,'concrete',pale);
      }
      stripe(out,F,0,width,wing.top-.42,wing.top-.14,.08,'concrete',pale);
    }
  }
}
function walkStair(out,data,tier){
  const controls=data.controls;
  const lengths=controls.slice(1).map((b,i)=>Math.hypot(...b.center.map((v,k)=>v-controls[i].center[k])));
  const total=lengths.reduce((s,v)=>s+v,0);
  const first=data.approachHeight+.028;
  const count=tier===0?5:tier===1?15:Math.round((data.top-first)/.168);
  function run(t){
    const dist=t*total;
    let i=0,origin=0;
    while(i<lengths.length-1&&dist>origin+lengths[i])origin+=lengths[i++];
    const q=Math.min(1,(dist-origin)/lengths[i]);
    const a=controls[i],b=controls[i+1];
    return {left:mix(a.left,b.left,q),right:mix(a.right,b.right,q),
      leftGrade:a.leftGrade+(b.leftGrade-a.leftGrade)*q,rightGrade:a.rightGrade+(b.rightGrade-a.rightGrade)*q};
  }
  for(let i=0;i<count+(data.landing?1:0);i++){
    const a=run(i/count);
    const b=i<count?run((i+1)/count):{...a,...data.landing};
    const top=first+(data.top-first)*Math.min(1,i/(count-1));
    const loA=Math.min(a.leftGrade-.54,top-.06),loB=Math.min(a.rightGrade-.54,top-.06);
    const loC=Math.min(b.leftGrade-.54,top-.06),loD=Math.min(b.rightGrade-.54,top-.06);
    const al=P(a.left,top),ar=P(a.right,top),bl=P(b.left,top),br=P(b.right,top);
    quad4(out,'paved',al,bl,br,ar,i%2?paving:stone);
    quad4(out,'footing',P(a.left,loA),al,ar,P(a.right,loB),shade);
    quad4(out,'concrete',P(a.left,loA),P(b.left,loC),bl,al,wall);
    quad4(out,'concrete',P(b.right,loD),P(a.right,loB),ar,br,wall);
    if(tier>=2){
      const aU=[a.left,a.right].map(([x,z])=>[x,top+.165,z]);
      const bU=[b.left,b.right].map(([x,z])=>[x,top+.165,z]);
      // A narrow curb keeps the authored steps visually distinct from the retained footway.
      for(let side=0;side<2;side++)
        beam(out,'concrete',aU[side],bU[side],.156,.170,pale);
    }
  }
}

const petalAngles=[-2.57,-1.61,-.55,.46,1.49,2.51];
const crest=[32.98,34.5,33.72,31.68,34.10,32.86];
const footWidths=[.380,.453,.442,.440,.444,.365];
const offsets=[.017,-.020,.041,-.052,.018,-.037];
const profile=[
  [0,1,1],[.16,.994,1.025],[.31,.987,1.0],[.44,.951,.99],
  [.55,.902,.94],[.66,.825,.85],[.77,.722,.76],[.87,.581,.635],[.945,.428,.55],[1,.245,.40],
];
const normalizeDegree=a=>((a*180/PI)%360+360)%360;
function radius(a){
  const d=normalizeDegree(a),i=Math.floor(d);
  const t=d-i;
  return maxDomeRadial[i]*(1-t)+maxDomeRadial[(i+1)%360]*t;
}
function petalPoint(i,layer,u,depth=0){
  const [t,rFactor,width]=layer;
  const a=petalAngles[i]+offsets[i]*t+(u*2-1)*footWidths[i]*width;
  const r=radius(a)*rFactor-depth;
  const ridge=Math.sin(PI*u)*1.32*t;
  const y=plazaTop+(crest[i]-1.32-plazaTop)*t+ridge;
  const heightFraction=(y-plazaTop)/(36.50-plazaTop);
  return [
    domeCenter[0]+Math.cos(a)*r+.54*heightFraction,
    y,
    domeCenter[1]+Math.sin(a)*r-1.12*heightFraction,
  ];
}
function shells(out,tier){
  const steps=[4,7,11,14][tier];
  const rows=tier===0?profile.filter((_,i)=>[0,2,4,6,8,9].includes(i)):
    tier===1?profile.filter((_,i)=>i!==1&&i!==7):profile;
  for(const [i,tone] of paleShell.entries()){
    for(let j=1;j<rows.length;j++){
      const lower=rows[j-1],higher=rows[j];
      for(let k=0;k<steps;k++){
        const u=k/steps,v=(k+1)/steps;
        const a=petalPoint(i,lower,u),b=petalPoint(i,lower,v);
        const c=petalPoint(i,higher,v),d=petalPoint(i,higher,u);
        quad4(out,'concrete',a,d,c,b,tone);
        if(tier>=2&&j===rows.length-1){
          quad4(out,'concrete',d,petalPoint(i,higher,u,1.01),petalPoint(i,higher,v,1.01),c,shade);
        }
      }
      for(const u of [0,1]){
        const a=petalPoint(i,lower,u),b=petalPoint(i,higher,u);
        const c=petalPoint(i,higher,u,1.01),d=petalPoint(i,lower,u,1.01);
        if(u===0)quad4(out,'concrete',a,d,c,b,shade);
        else quad4(out,'concrete',a,b,c,d,shade);
      }
    }
  }
}

// The continuous glass skin sits inside the conservative envelope of all shell ribs.
// Its narrow crown remains visible over the higher shell leaves.
const glassProfile=[
  [5.82,1],[9.79,.997],[13.7,.985],[17.8,.961],[21.6,.889],[25.35,.801],
  [28.72,.692],[31.46,.552],[33.74,.392],[35.14,.248],[36.50,.078],[36.5,0],
];
function glassLimit(y){
  const shortestInnerCrest=Math.min(...crest)-1.32;
  const t=Math.max(0,Math.min(1,(y-plazaTop)/(shortestInnerCrest-plazaTop)));
  const index=Math.max(1,profile.findIndex(([height])=>height>=t));
  const [a,r0]=profile[index-1],[b,r1]=profile[index];
  return r0+(r1-r0)*(t-a)/(b-a);
}
function glassPoint([y,size],a){
  const t=(y-plazaTop)/(36.5-plazaTop);
  const m=Math.max(0,radius(a)*Math.min(size,glassLimit(y))-.69);
  return [domeCenter[0]+m*Math.cos(a)+.54*t,y,domeCenter[1]+m*Math.sin(a)-1.12*t];
}
function glazedVault(out,tier){
  const n=[17,25,39,53][tier];
  const rows=tier===0?glassProfile.filter((_,i)=>[0,2,4,6,8,11].includes(i)):
    tier===1?glassProfile.filter((_,i)=>i%2===0||i===11):glassProfile;
  for(let j=1;j<rows.length;j++){
    const a0=rows[j-1],a1=rows[j];
    for(let k=0;k<n;k++){
      const a=k/n*2*PI,b=(k+1)/n*2*PI;
      const p=glassPoint(a0,a),q=glassPoint(a0,b),s=glassPoint(a1,a),t=glassPoint(a1,b);
      const tint=glazing[(k*3+j)%glazing.length];
      if(a1[1]<.005)tri(out,'glass',p,s,q,tint);
      else quad4(out,'glass',p,s,t,q,tint);
      if(tier>=2&&j<rows.length-1){
        const x=(k%2===0||tier===3)?.09:.062;
        if(k%2===0||tier===3)beam(out,'copper',p,s,x,x,bronze);
        if(j%2===1)beam(out,'copper',p,q,.072,.062,bronze);
      }
    }
  }
  if(tier<2)return;
  const F=facade([-5.69,17.55],[0,1]);
  fbox(out,'concrete',F,-3.55,3.55,plazaTop,12.47,-.15,.16,shade);
  stripe(out,F,-3.07,3.07,plazaTop+.09,11.9,.175,'glass',glassTint);
  for(const u of [-3.02,-1.52,0,1.52,3.02])
    fbox(out,'oak',F,u-.054,u+.054,plazaTop,12.2,.18,.239,wood);
  for(const y of [8.85,11.25])stripe(out,F,-3.02,3.02,y-.046,y+.046,.245,'oak',wood);
}
function minarets(out,tier){
  for(const [i,part] of towers.entries()){
    const center=part.centroid;
    const y=part.ground;
    const sides=[7,9,13,18][tier];
    const bottom=Math.min(...part.base.map(p=>p.y))-.68;
    wallRing(out,part.outline,bottom,y+1.09,'footing',stone);
    cap(out,part,y+1.09,'footing',stone);
    const body=[
      [y+.87,1.09,1.09],[y+2.40,1.03,1.03],[18.41,.94,.94],
      [32.6,.85,.85],[44.51,.77,.77],[51.91,.58,.58],[54.26,.34,.34],[54.75,.177,.177],
    ];
    lathe(out,'concrete',center,body,sides,pale);
    for(const [h,r] of [[19.25,1.102],[31.18,1.045],[43.6,.95],[49.20,.78]]){
      if(tier===0&&h===19.25)continue;
      lathe(out,'copper',center,[[h-.126,r-.05,r-.05],[h,r,r],[h+.202,r,r]],
        sides,i===0?bronze:wood);
    }
    lathe(out,'copper',center,[[54.61,.245,.245],[54.86,.16,.16],[55,0,0]],sides,bronze);
    if(tier>=2){
      const F=facade([center[0]+.98,center[1]],[0,-1]);
      stripe(out,F,-.10,.10,y+2.85,43.1,.033,'glass',glassTint);
    }
  }
}
function libraryCourt(out,tier){
  if(tier<2)return;
  const F=facade([-9.55,-12.4],[1,0]);
  fbox(out,'paved',F,-5,5,5.81,6.03,-2.35,2.35,shade);
  fbox(out,'glass',F,-4.8,4.8,6.02,6.10,-2.18,2.18,glazing[3]);
  fbox(out,'concrete',F,-.16,.16,6.04,6.48,-.09,.09,pale);
  fbox(out,'oak',F,-3.73,-1.42,5.83,6.26,3.07,3.50,wood);
}
function build(out,tier){
  podium(out,tier);
  officeWings(out,tier);
  walkStair(out,venloer,tier);
  walkStair(out,kanal,tier);
  glazedVault(out,tier);
  shells(out,tier);
  minarets(out,tier);
  libraryCourt(out,tier);
}
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildMaster=out=>build(out,3);
export function buildSkyline(out){
  podium(out,0);
  officeWings(out,0);
  const rows=[[5.82,17.3,20.7],[19.1,16.25,18.9],[28.7,11.42,13.05],[34.44,5.45,7.2],[36.5,0,0]];
  lathe(out,'concrete',domeCenter,rows,14,pale);
  minarets(out,0);
  walkStair(out,venloer,0);
  walkStair(out,kanal,0);
}

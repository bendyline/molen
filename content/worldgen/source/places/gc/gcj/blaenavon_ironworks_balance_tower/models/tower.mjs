import {beamPath} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {quad4,rgb,tri} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../native-map.json' with {type:'json'};

export const surfaces={
  wall:{slot:'wall',graph:'stone_sandstone_raw',roughness:.98},
  dressings:{slot:'trim',graph:'stone_ashlar',roughness:.93},
  iron:{slot:'trim',graph:'metal_painted',roughness:.78},
  bank:{slot:'wall',graph:'earth_rammed',roughness:.99},
};
const wall=rgb('8b8980'),inner=rgb('585a54'),trim=rgb('a6a193'),dark=rgb('3d4849');
const coping=rgb('7c8278'),rust=rgb('685a4e'),grass=rgb('718056');
const {across,front}=site;
const point=(u,y,v)=>[u*across[0]+v*front[0],y,u*across[1]+v*front[1]];
const height=19.7,deck=18.95;
const wallWidth=y=>6.56+1.76*Math.pow(Math.max(0,1-y/height),1.74);
const faceDepth=y=>3.27+1.40*Math.pow(Math.max(0,1-y/height),1.38);
const rear=-4.68;
const shaft=[-2.04,2.04,-2.49,1.05];
const draw=(out,slot,points,color)=>quad4(out,slot,...points.map(p=>point(...p)),color);
const beam=(out,slot,section,width,depth,color)=>beamPath(out,slot,section.map(p=>point(...p)),width,depth,color);

function box(out,slot,[x,y,z],[X,Y,Z],color){
  const a=[x,y,z],b=[X,y,z],c=[X,y,Z],d=[x,y,Z];
  const A=[x,Y,z],B=[X,Y,z],C=[X,Y,Z],D=[x,Y,Z];
  for(const face of [[d,c,C,D],[b,a,A,B],[a,d,D,A],[c,b,B,C],[D,C,B,A],[a,b,c,d]])
    draw(out,slot,face,color);
}

function archProfile({base,top,half,bowl,head},steps){
  const bottom=Array.from({length:steps+1},(_,i)=>{
    const angle=Math.PI*i/(2*steps);
    return [base+bowl*(1-Math.cos(angle)),half*Math.sin(angle)];
  });
  const crown=Array.from({length:steps+1},(_,i)=>{
    const angle=Math.PI*i/(2*steps);
    return [top-head+head*Math.sin(angle),half*Math.cos(angle)];
  });
  return bowl===0?[[base,half],...crown]:[...bottom,...crown];
}

const mouths=[
  {base:-.38,top:4.79,half:1.77,bowl:0,head:1.14},
  {base:6.08,top:12.5,half:1.73,bowl:.70,head:1.01},
  {base:13.54,top:18.92,half:1.78,bowl:.74,head:1.11},
];

function frontWall(out,lod){
  const F=(u,y,d=0)=>[u,y,faceDepth(y)+d];
  const panel=(a,b,lo,hi,c,d)=>draw(out,'wall',[F(a,lo),F(b,lo),F(d,hi),F(c,hi)],wall);
  const belt=(lo,hi)=>panel(-wallWidth(lo),wallWidth(lo),lo,hi,-wallWidth(hi),wallWidth(hi));
  const shades=[rgb('8f8e84'),rgb('a19a88'),rgb('9e9d91'),rgb('8d8d83')];
  let previous=-.96;
  for(const [number,mouth] of mouths.entries()){
    belt(previous,mouth.base);
    const profile=archProfile(mouth,[4,7,11,19][lod]);
    for(let j=0;j+1<profile.length;j++){
      const [lo,a]=profile[j],[hi,b]=profile[j+1];
      panel(-wallWidth(lo),-a,lo,hi,-wallWidth(hi),-b);
      panel(a,wallWidth(lo),lo,hi,b,wallWidth(hi));
      for(const sign of [-1,1]){
        const front=[F(sign*a,lo),F(sign*b,hi),[sign*b,hi,1.02],[sign*a,lo,1.02]];
        draw(out,'dressings',sign>0?front:front.toReversed(),j%3===0?trim:inner);
        const width=.30+(lod===3?.032*((j+number)%3):0);
        const left=F(sign*a,lo,.028),right=F(sign*b,hi,.028);
        const edgeA=F(sign*(a+width),lo,.039),edgeB=F(sign*(b+width),hi,.039);
        if(lod>0){
          const stones=[left,edgeA,edgeB,right];
          draw(out,'dressings',sign>0?stones:stones.toReversed(),shades[(j+number)%shades.length]);
        }
      }
    }
    const [firstY,firstW]=profile[0];
    if(firstW>.1)draw(out,'dressings',[F(-firstW,firstY),F(firstW,firstY),[firstW,firstY,1.01],[-firstW,firstY,1.01]],inner);
    previous=mouth.top;
  }
  belt(previous,height);
  // Thin threshold lintel visible between the tram doorway and the upper half of the lowest opening.
  box(out,'dressings',[-1.72,2.01,1.05],[1.72,2.29,faceDepth(2.01)+.066],inner);
  for(const side of [-1,1]){
    const lo=side*4.37-.75,hi=side*4.37+.75;
    for(const [base,top,p] of [[.10,7.10,.26],[7.04,7.35,.42],[7.34,7.53,.52]]){
      draw(out,'dressings',[F(lo,base,p),F(hi,base,p),F(hi,top,p),F(lo,top,p)],trim);
      draw(out,'dressings',[F(hi,base,p),F(hi,base),F(hi,top),F(hi,top,p)],inner);
      draw(out,'dressings',[F(lo,base),F(lo,base,p),F(lo,top,p),F(lo,top)],wall);
    }
    if(lod>1){
      for(let r=0;r<21;r++){
        const y=.32+r*.318,off=r%2===0?.58:.73;
        draw(out,'dressings',[F(side*4.37-off,y,.278),F(side*4.37+off,y,.278),
          F(side*4.37+off,y+.23,.278),F(side*4.37-off,y+.23,.278)],shades[(r+1)%4]);
      }
    }
  }
  if(lod>0){
    for(const side of [-1,1]){
      const rows=[0,0,29,47][lod];
      for(let i=0;i<rows;i++){
        const y=.28+i*(height-.83)/rows,h=(height-.83)/rows*.87;
        const u1=side*(wallWidth(y)-.065),u2=side*(wallWidth(y)-(.33+.15*(i%2)));
        const v1=side*(wallWidth(y+h)-.065),v2=side*(wallWidth(y+h)-(.33+.15*(i%2)));
        const p=[F(u1,y,.025),F(u2,y,.025),F(v2,y+h,.027),F(v1,y+h,.027)];
        draw(out,'dressings',side===1?p.toReversed():p,shades[(i+1)%4]);
      }
    }
  }
}

function cornerRuin(out,lod){
  const center=-6.28,half=1.20,face=5.08,back=4.12,spring=1.34,top=3.18;
  const o=[center-half,center+half];
  for(const [l,r] of [[o[0]-.63,o[0]],[o[1],o[1]+.70]])box(out,'wall',[l,-.56,back],[r,spring,face],wall);
  const steps=[5,9,14,19][lod];
  const stone=[rgb('85837a'),rgb('9e9d92'),rgb('908b81')];
  for(let i=0;i<steps;i++){
    const a=Math.PI*i/steps,b=Math.PI*(i+1)/steps;
    const x=center-half*Math.cos(a),X=center-half*Math.cos(b);
    const y=spring+.97*Math.sin(a),Y=spring+.97*Math.sin(b);
    draw(out,'wall',[[x,y,face],[X,Y,face],[X,top-.19*(i/steps),face],[x,top-.19*(i/steps),face]],stone[i%3]);
    draw(out,'dressings',[[x,y,back],[X,Y,back],[X,Y,face],[x,y,face]],inner);
  }
}

function shell(out,lod){
  const levels=lod===0?[-.96,7.4,14.2,height]:[-.96,2,6,10,13.3,16.6,height];
  for(let i=0;i+1<levels.length;i++){
    const l=levels[i],h=levels[i+1],a=wallWidth(l),b=wallWidth(h);
    draw(out,'wall',[[a,l,faceDepth(l)],[a,l,rear],[b,h,rear],[b,h,faceDepth(h)]],wall);
    draw(out,'wall',[[-a,l,rear],[-a,l,faceDepth(l)],[-b,h,faceDepth(h)],[-b,h,rear]],inner);
    draw(out,'wall',[[a,l,rear],[-a,l,rear],[-b,h,rear],[b,h,rear]],wall);
  }
  const [l,r,n,s]=shaft, left=-wallWidth(height),right=-left;
  for(const [a,b,c,d] of [[left,l,rear,faceDepth(height)],[r,right,rear,faceDepth(height)],
    [l,r,rear,n],[l,r,s,faceDepth(height)]]){
    box(out,'wall',[a,height-.18,c],[b,height,d],coping);
  }
  box(out,'wall',[-2.04,-.96,n],[2.04,15.50,n+.21],inner);
  box(out,'wall',[-2.17,-.96,n],[-2.04,height-.05,1.15],inner);
  box(out,'wall',[2.04,-.96,n],[2.17,height-.05,1.15],inner);
  box(out,'wall',[-2.04,-1.02,n],[2.04,-.90,1.15],inner);
  box(out,'dressings',[left-.09,height-.32,3.13],[right+.09,height+.11,3.60],coping);
  box(out,'dressings',[left-.09,height-.32,rear-.12],[right+.09,height+.11,rear+.31],coping);
  for(const x of [left,right]){
    box(out,'dressings',[x-.13,height-.32,rear+.30],[x+.13,height+.11,3.26],coping);
  }
}

const crossing={bank:-20.96,tower:-3.76,u:.60,width:4.30,openingStart:-18.34,openingEnd:-5.88};
function stoneArch(out,lod){
  const {bank,tower,u,width,openingStart,openingEnd}=crossing;
  const L=u-width/2,R=u+width/2;
  box(out,'wall',[L,-.64,bank],[R,deck,openingStart],wall);
  box(out,'wall',[L,-.64,openingEnd],[R,deck,tower],wall);
  const segments=[8,13,19,25][lod],cx=(openingStart+openingEnd)/2;
  const profile=Array.from({length:segments+1},(_,i)=>{
    const a=Math.PI*i/segments;
    return [cx-(openingEnd-cx)*Math.cos(a),7.90+7.39*Math.sin(a)];
  });
  for(let i=0;i<segments;i++){
    const [a,h]=profile[i],[b,j]=profile[i+1];
    draw(out,'wall',[[R,h,a],[R,deck,a],[R,deck,b],[R,j,b]],wall);
    draw(out,'wall',[[L,j,b],[L,deck,b],[L,deck,a],[L,h,a]],wall);
    draw(out,'dressings',[[L,h,a],[R,h,a],[R,j,b],[L,j,b]],i%3===0?trim:inner);
    if(lod>0){
      const color=i%4===0?trim:coping;
      const start=a-.31*Math.cos(Math.PI*i/segments),end=b-.31*Math.cos(Math.PI*(i+1)/segments);
      const low=h+.45*Math.sin(Math.PI*i/segments),high=j+.45*Math.sin(Math.PI*(i+1)/segments);
      draw(out,'dressings',[[R+.035,h,a],[R+.035,low,start],[R+.035,high,end],[R+.035,j,b]],color);
      draw(out,'dressings',[[L-.035,j,b],[L-.035,high,end],[L-.035,low,start],[L-.035,h,a]],color);
    }
  }
  box(out,'dressings',[L-.13,deck-.25,bank],[R+.13,deck,tower],coping);
  for(const x of [L+.13,R-.13]){
    beam(out,'iron',[[x,deck+.92,bank],[x,deck+.92,tower]],.049,.045,dark);
    if(lod>0)beam(out,'iron',[[x,deck+.47,bank],[x,deck+.47,tower]],.035,.035,dark);
    const count=[5,9,14,19][lod];
    for(let i=0;i<count;i++){
      const p=bank+(tower-bank)*i/(count-1);
      beam(out,'iron',[[x,deck-.017,p],[x,deck+.95,p]],.059,.051,dark);
    }
  }
}

function ironFrame(out,lod){
  const xa=-2.44,xb=2.45,za=-2.57,zb=1.17,t=21.21;
  for(const x of [xa,xb])for(const z of [za,zb]){
    box(out,'iron',[x-.18,height,z-.17],[x+.18,height+.12,z+.17],rust);
    beam(out,'iron',[[x,height,z],[x,t,z]],.17,.17,dark);
  }
  for(const x of [xa,xb]){
    beam(out,'iron',[[x,t,za],[x,t,zb]],.155,.21,dark);
    if(lod>0)for(const z of [za,zb]){
      const sign=z===za?1:-1;
      beam(out,'iron',[[x,t-.50,z],[x,t-.05,z+sign*.52]],.085,.086,rust);
    }
  }
  for(const z of [za,zb]){
    beam(out,'iron',[[xa-.10,t,z],[xb+.1,t,z]],.18,.225,dark);
    beam(out,'iron',[[xa-.10,t-.445,z],[xb+.1,t-.445,z]],.115,.16,rust);
  }
  if(lod>1){
    for(const x of [-1.49,1.49])
      beam(out,'iron',[[x,.75,.65],[x,20.44,.65]],.075,.078,rust);
  }
}

const sat=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{const v=sat(x);return v*v*(3-2*v);};
function highBank(out,lod){
  const b=site.bank;
  const rings=lod===0?[0,.28,.67,1]:lod===1?[0,.09,.23,.41,.65,.82,1]:Array.from({length:13},(_,j)=>j/12);
  const acrossValues=lod===0?[-1,-.40,-.11,.11,.40,1]:lod===1?[-1,-.75,-.49,-.28,-.12,0,.12,.28,.49,.75,1]:
    [-1,-.87,-.71,-.56,-.43,-.33,-.24,-.16,-.102,0,.102,.16,.24,.33,.43,.56,.71,.87,1];
  function grade(f,g){
    const i=(f+1)*.5*(b.grid-1),j=g*(b.grid-1);
    const x=Math.min(b.grid-2,Math.floor(i)),y=Math.min(b.grid-2,Math.floor(j));
    const u=i-x,v=j-y,at=(dx,dz)=>b.sourceGrade[(y+dz)*b.grid+x+dx];
    return (at(0,0)*(1-u)+at(1,0)*u)*(1-v)+(at(0,1)*(1-u)+at(1,1)*u)*v;
  }
  function bankPoint(f,g){
    const u=.6+f*b.halfWidth;
    const lip=b.near-Math.max(0,Math.abs(u-.6)-2.55)*.17;
    const v=lip+(b.far-lip)*g;
    const fade=smooth((1-Math.abs(f))/.89)*smooth((1-g)/.67);
    const relief=16.13+1.18*Math.sin(f*3.7+g*.9)*smooth(Math.abs(f)*3)+.27*Math.sin(g*22+f*12);
    const h=grade(f,g)-.26+fade*relief;
    return [u,h,v];
  }
  const rows=rings.map(g=>acrossValues.map(f=>bankPoint(f,g)));
  const paleGrass=rgb('778461'),sedge=rgb('697653');
  for(let j=0;j+1<rows.length;j++){
    for(let i=0;i+1<rows[j].length;i++){
      const a=rows[j][i],b=rows[j][i+1],c=rows[j+1][i+1],d=rows[j+1][i];
      const color=j<2&&i%5===1?sedge:i%4===2?paleGrass:grass;
      const p=[a,b,c,d].map(v=>point(...v));
      tri(out,'bank',p[0],p[1],p[2],color);
      tri(out,'bank',p[2],p[3],p[0],color);
    }
  }
  for(let i=0;i+1<rows[0].length;i++){
    const a=rows[0][i],b=rows[0][i+1];
    const foot=(p,index)=>{
      const off=smooth((Math.abs(p[0]-.6)-2.60)/8);
      return [p[0],grade(acrossValues[index],0)-.48-off*.48,p[2]+off*11.8];
    };
    const p=[foot(a,i),foot(b,i+1),b,a].map(v=>point(...v));
    const masonry=Math.abs((a[0]+b[0])*.5-.6)<4.1;
    const slot=masonry?'wall':'bank',color=masonry?wall:i%3===0?sedge:grass;
    tri(out,slot,p[0],p[1],p[2],color);
    tri(out,slot,p[2],p[3],p[0],color);
  }
  if(lod>0){
    box(out,'dressings',[-1.50,18.58,-22.28],[2.69,18.96,-20.83],coping);
    for(const u of [-1.52,2.72])
      box(out,'dressings',[u-.13,18.82,-22.21],[u+.13,19.34,-20.96],wall);
  }
}

function build(out,lod){
  frontWall(out,lod);
  if(lod>0)cornerRuin(out,lod);
  shell(out,lod);
  stoneArch(out,lod);
  ironFrame(out,lod);
  highBank(out,lod);
}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
export const buildMaster=buildCloseup;

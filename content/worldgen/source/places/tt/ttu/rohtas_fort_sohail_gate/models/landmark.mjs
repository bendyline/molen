import {createRequire} from 'node:module';
import {facade, fan, fbox, lathe, opening, outwardRing, quad4, tri} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../gate-plan.json' with {type:'json'};

const require=createRequire(new URL('../../../../../../../../packages/worldgen/package.json',import.meta.url));
const earcut=require('earcut').default??require('earcut');
export const surfaces={
  masonry:{slot:'wall',graph:'stone_drywall',roughness:.98},
  ashlar:{slot:'wall',graph:'stone_ashlar',roughness:.93},
  trim:{slot:'trim',graph:'stone_sandstone',roughness:.94},
  paving:{slot:'foundation',graph:'stone_sandstone_raw',roughness:.98},
};

const ashlar=[.542,.432,.308], moulding=[.654,.548,.403], rubble=[.425,.379,.296], dark=[.247,.220,.166];
const pavers=[.429,.381,.295], sun=[.737,.586,.387], tau=Math.PI*2;
const {axis,across,origin,passageRun,outerRoadGrade,innerRoadGrade}=plan;
const clearHalf=3.72, spring=6.08, archRise=4.31, top=18.64;
const mix=(a,b,t)=>a+(b-a)*t;
const shade=(c,s)=>c.map(v=>v*s);
const sequence=i=>((i*47+31*(i%13)+19)%127)/126;
const X=(u,d)=>origin.map((v,i)=>v+u*across[i]+d*axis[i]);
const P=(u,d,y)=>{const [x,z]=X(u,d);return [x,y,z];};
const face=(d,back=false)=>facade(X(0,d),across.map(v=>back?-v:v));
const box=(out,slot,u,v,d,e,y,z,c)=>fbox(out,slot,face(0),u,v,y,z,-e,-d,c);

function skin(out,s,a,b,c,d,color,reverse=false){
  if(reverse){
    tri(out,s,a,c,b,color);
    tri(out,s,a,d,c,color);
  }else{
    tri(out,s,a,b,c,color);
    tri(out,s,a,c,d,color);
  }
}

function arch(half,at,rise,n){
  const center=half*1.43,r=half+center, cap=Math.sqrt(1-(center/r)*(center/r));
  const left=Array.from({length:n+1},(_,i)=>{
    const u=i===n?0:-half*Math.cos(i*Math.PI/(2*n));
    const q=(u-center)/r;
    return [u,at+rise*Math.sqrt(Math.max(0,1-q*q))/cap];
  });
  return [...left,...left.slice(0,-1).reverse().map(([u,y])=>[-u,y])];
}

function archFill(out,d,bottom,half,head,width,height,color,back){
  for(const [u,v] of [[-width,-half],[half,width]])
    skin(out,'ashlar',P(u,d,bottom),P(v,d,bottom),P(v,d,height),P(u,d,height),color,back);
  for(let i=0;i<head.length-1;i++){
    const [u,y]=head[i],[v,z]=head[i+1];
    skin(out,'ashlar',P(u,d,y),P(v,d,z),P(v,d,height),P(u,d,height),color,back);
  }
}

function archLining(out,d,e,bottomA,bottomB,headA,headB,slot,color){
  const a=[[headA[0][0],bottomA],...headA,[headA.at(-1)[0],bottomA]],
    b=[[headB[0][0],bottomB],...headB,[headB.at(-1)[0],bottomB]];
  for(let i=0;i<a.length-1;i++){
    skin(out,slot,P(a[i][0],d,a[i][1]),P(b[i][0],e,b[i][1]),P(b[i+1][0],e,b[i+1][1]),P(a[i+1][0],d,a[i+1][1]),shade(color,.85+.22*sequence(i)));
  }
}

function archivolt(out,d,bottom,inner,outer,backs,detail){
  const s=backs?1:-1, front=d+s*.148;
  for(let i=0;i<inner.length-1;i++){
    const [u,y]=inner[i],[v,z]=inner[i+1],[a,b]=outer[i],[c,h]=outer[i+1];
    const tone=shade(moulding,.90+.16*sequence(i));
    skin(out,'trim',P(u,front,y),P(v,front,z),P(c,front,h),P(a,front,b),tone,backs);
    skin(out,'trim',P(a,front,b),P(c,front,h),P(c,d,h),P(a,d,b),shade(tone,.81),backs);
    if(detail>1)skin(out,'trim',P(u,d,y),P(v,d,z),P(v,front,z),P(u,front,y),shade(tone,.8),backs);
  }
  const hr=Math.abs(inner[0][0]), or=Math.abs(outer[0][0]);
  for(const b of [-1,1])box(out,'trim',Math.min(hr*b,or*b),Math.max(hr*b,or*b),Math.min(d,front),Math.max(d,front),bottom,inner[0][1],moulding);
}

function rosette(out,F,u,y,size,depth,detail){
  const n=detail===3?18:9;
  const disk=(a,r,d)=>F.P(u+Math.cos(a)*r,y+Math.sin(a)*r,d);
  const ring=Array.from({length:n},(_,i)=>disk(i*tau/n,size,depth));
  fan(out,'trim',ring,shade(moulding,.87));
  for(let i=0;i<n;i++){
    const a=i*tau/n,b=(i+1)*tau/n,t=(a+b)*.5;
    tri(out,'trim',disk(a,size*.91,depth+.021),disk(t,size*.39,depth+.115),disk(b,size*.91,depth+.024),shade(sun,.78+sequence(i)*.21));
  }
}

function chitrim(out,d,back,y0,detail){
  if(detail<1)return;
  const F=face(d,back), horizontal=y0+11.55;
  const width=detail>1?6.13:5.89;
  for(const x of [-width,width])fbox(out,'trim',F,x-.143,x+.143,y0+.5,horizontal-.17,0,.20,moulding);
  fbox(out,'trim',F,-width-.18,width+.18,horizontal-.19,horizontal+.12,0,.253,moulding);
  if(detail>1){
    for(let i=0;i<11;i++){
      const x=mix(-width+.11,width-.11,i/10);
      fbox(out,'trim',F,x-.13,x+.13,horizontal-.42,horizontal-.20,.114,.36,shade(moulding,.92));
    }
    for(const u of [-4.28,4.28])rosette(out,F,u,y0+9.65,.39,.044,detail);
  }
  opening(out,F,0,y0+12.37,1.43,2.42,{head:'pointed',glassSlot:'ashlar',frameSlot:'trim',glass:dark,frame:shade(moulding,.89),frameWidth:.103,frameDepth:.155,d:.052,sill:detail>1});
}

function portal(out,detail){
  const slices=[3,5,10,15][detail];
  const stationA=0,stationB=passageRun;
  const inA=outerRoadGrade-.31,inB=innerRoadGrade-.31;
  const openingA=arch(clearHalf,outerRoadGrade+spring,archRise,slices);
  const openingB=arch(clearHalf,innerRoadGrade+spring,archRise,slices);
  box(out,'masonry',-10.72,-clearHalf,.68,passageRun-.66,Math.min(inA,inB)-.91,top,rubble);
  box(out,'masonry',clearHalf,10.88,.68,passageRun-.66,Math.min(inA,inB)-.91,top,rubble);
  box(out,'masonry',-clearHalf,clearHalf,.67,passageRun-.62,10.9,top,rubble);
  archLining(out,stationA,stationB,inA,inB,openingA,openingB,'ashlar',shade(ashlar,.83));
  const outerHalf=5.98, inset=detail===0?0:.61;
  if(detail>0){
    const entranceRecess=arch(outerHalf,outerRoadGrade+9.9,5.73,slices);
    archFill(out,stationA,inA-1.42,outerHalf,entranceRecess,10.76,top,ashlar,false);
    archLining(out,stationA,stationA+inset,inA,inA,entranceRecess,entranceRecess,'trim',shade(ashlar,.92));
    archivolt(out,stationA,inA,entranceRecess,arch(outerHalf+.42,outerRoadGrade+9.9,6.17,slices),false,detail);
    const recess=arch(outerHalf,innerRoadGrade+9.9,5.61,slices);
    archFill(out,stationB,inB-1.23,outerHalf,recess,10.86,top,ashlar,true);
    archLining(out,stationB-inset,stationB,inB,inB,recess,recess,'trim',shade(ashlar,.92));
    archivolt(out,stationB,inB,recess,arch(outerHalf+.34,innerRoadGrade+9.9,5.97,slices),true,detail);
  }
  archFill(out,stationA+inset,inA-1.42,clearHalf,openingA,detail===0?10.76:outerHalf+.04,top,ashlar,false);
  archivolt(out,stationA+inset,inA,openingA,arch(clearHalf+.65,outerRoadGrade+spring,archRise+.67,slices),false,detail);
  chitrim(out,stationA+inset,false,outerRoadGrade,detail);
  archFill(out,stationB-inset,inB-1.22,clearHalf,openingB,detail===0?10.86:outerHalf+.04,top,shade(ashlar,.96),true);
  archivolt(out,stationB-inset,inB,openingB,arch(clearHalf+.43,innerRoadGrade+spring,archRise+.54,slices),true,detail);
  chitrim(out,stationB-inset,true,innerRoadGrade,detail);

  box(out,'ashlar',-11.04,11.15,-.19,passageRun+.16,18.51,19.07,shade(ashlar,.93));
  box(out,'trim',-11.12,11.22,-.25,passageRun+.23,18.57,18.84,shade(moulding,.91));
  const roadPads=[[-6.4,-3.78],[3.78,6.4]];
  for(const [a,b] of roadPads){
    box(out,'paving',a,b,-.5,.38,inA-.19,outerRoadGrade+.045,pavers);
    box(out,'paving',a,b,passageRun-.18,passageRun+.67,inB-.19,innerRoadGrade+.065,pavers);
  }
}

function merlon(out,F,u,y,w,h,depth,detail,number){
  const steps=[2,3,5,8][detail];
  const archHead=arch(w*.50,0,h*.56,steps);
  const outer=[[u-w*.50,y],[u+w*.50,y],...archHead.toReversed().map(([a,b])=>[u+a,y+h*.41+b])];
  const slits=detail===0?[]:detail===1&&number%3===0?[]:detail===1||number%4===3?
    [[-.17,.17,y+.29,y+h*.61]]:[[-.48,-.28,y+.31,y+h*.52],[.29,.48,y+.29,y+h*.53]];
  const holes=slits.map(([a,b,c,d])=>[[u+a,c],[u+a,d],[u+b,d],[u+b,c]]);
  const points=[...outer,...holes.flat()],offsets=holes.map((_,i)=>outer.length+i*4);
  const ix=earcut(points.flat(),offsets);
  const side=(p,d)=>F.P(p[0],p[1],d);
  const tone=shade(ashlar,.85+.21*sequence(number+61));
  for(let i=0;i<ix.length;i+=3){
    const [a,b,c]=ix.slice(i,i+3).map(j=>points[j]);
    tri(out,'ashlar',side(a,0),side(b,0),side(c,0),tone);
    tri(out,'masonry',side(c,-depth),side(b,-depth),side(a,-depth),shade(rubble,1.12));
  }
  for(const ring of [outer,...holes])for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length];
    quad4(out,'masonry',side(a,-depth),side(b,-depth),side(b,0),side(a,0),shade(tone,.87));
  }
}

function gateParapets(out,detail){
  const front=face(-.236), rear=face(passageRun+.229,true);
  const count=detail===0?5:6;
  for(const F of [front,rear]){
    for(let i=0;i<count;i++){
      const u=mix(-9.26,9.26,i/(count-1)),height=2.39+(i===0?.23:.057*sequence(i));
      merlon(out,F,u,18.9,3.10,height,1.02,detail,i);
    }
  }
  if(detail>1){
    for(let i=0;i<3;i++){
      for(const s of [-1,1]){
        const [x,z]=X(s*10.27,3.63+i*4.20),F=facade([x,z],axis.map(v=>v*s));
        merlon(out,F,0,18.94,2.45,1.54,.71,detail,5+i);
      }
    }
  }
}

function lookout(out,detail){
  const u=7.34,d=4.37;
  const stages=detail===0?[[20.63,1.47],[21.86,1.47],[23.52,0]]:
    [[21.1,1.47],[21.21,1.63],[21.39,1.60],[22.02,1.46],[22.36,1.25],[22.95,.72],[23.33,.32],[23.5,0]];
  const [x,z]=X(u,d);
  if(detail===0){box(out,'ashlar',u-1.01,u+1.01,d-.90,d+.90,18.9,20.7,ashlar);}
  else{
    box(out,'ashlar',u-1.51,u+1.51,d-1.51,d+1.51,18.94,19.27,pavers);
    for(const du of [-1.06,1.06])for(const dd of [-1.015,1.015]){
      const a=u+du,b=d+dd;
      box(out,'trim',a-.119,a+.119,b-.12,b+.12,19.22,21.32,moulding);
      if(detail>1){
        box(out,'trim',a-.23,a+.23,b-.21,b+.21,19.16,19.38,moulding);
        box(out,'trim',a-.204,a+.204,b-.21,b+.21,20.99,21.36,shade(moulding,.86));
      }
    }
    box(out,'trim',u-1.59,u+1.59,d-1.56,d+1.56,21.2,21.43,shade(moulding,.98));
  }
  lathe(out,'trim',[x,z],stages.map(([y,r])=>[y,r,r]),[6,12,16,28][detail],shade(ashlar,.96));
}

function balcony(out,F,u,base,detail){
  const b=(s,a,c,y,z,d,e,color)=>fbox(out,s,F,u+a,u+c,y,z,d,e,color);
  for(const [width,low,high,depth] of [[.93,-.54,-.32,.47],[1.23,-.32,-.12,.66],[1.56,-.12,.10,.89]]){
    b('trim',-width,width,base+low,base+high,-.03,depth,shade(moulding,.91));
  }
  for(const p of [-1,0,1]){
    const v=p*1.03;
    b('trim',v-.12,v+.12,base-.79,base-.06,.028,.48,shade(ashlar,.86));
  }
  b('ashlar',-1.55,1.55,base+.095,base+.57,.71,.91,ashlar);
  for(const u0 of [-1.41,-.48,.48,1.41]){
    b('trim',u0-.091,u0+.091,base+.52,base+2.14,.80,.96,moulding);
  }
  b('trim',-1.66,1.66,base+2.14,base+2.31,.03,1.03,moulding);
  b('trim',-1.57,1.57,base+2.31,base+2.46,.02,.87,shade(ashlar,.91));
  if(detail===3){
    for(const u0 of [-1.04,0,1.04]){
      rosette(out,F,u+u0,base+.324,.16,.931,detail);
      b('ashlar',u0-.225,u0+.225,base+2.42,base+2.79,.53,.85,ashlar);
    }
  }
}

function curtain(out,detail){
  for(const [side,polys] of plan.sides.entries()){
    for(const [j,input] of polys.entries()){
      const ring=outwardRing(input.map(([u,d])=>X(u,d)));
      const y=j>0?11.84:side===0?11.34:11.66;
      const gradeAt=new Map(input.map(([u,d],i)=>[X(u,d).join(),plan.wingGrade[side][j][i]]));
      const walkway=(p,at)=>[p[0],at,p[1]];
      for(let i=0;i<ring.length;i++){
        const a=ring[i],b=ring[(i+1)%ring.length],baseA=gradeAt.get(a.join())-.52,baseB=gradeAt.get(b.join())-.52;
        skin(out,'masonry',walkway(a,baseA),walkway(b,baseB),walkway(b,y),walkway(a,y),shade(rubble,.88+.21*sequence(i+side*19)));
        if(detail>1 && j===0){
          const F=facade(a,b.map((v,k)=>v-a[k])), span=Math.hypot(...b.map((v,k)=>v-a[k]));
          for(const [location,color] of [[y-.37,shade(ashlar,.86)],[y-.96,shade(rubble,1.09)],[3.83,shade(rubble,1.02)]]){
            if(span>.23)fbox(out,'ashlar',F,.045,span-.045,location,location+.141,-.008,.112,color);
          }
          const ac=input.find(point=>X(...point).join()===a.join()),bc=input.find(point=>X(...point).join()===b.join());
          if(ac&&bc&&span>4.0&&Math.abs((ac[0]+bc[0])*.5)>22&&Math.abs((ac[0]+bc[0])*.5)<26&&Math.min(ac[1],bc[1])<-19)
            balcony(out,F,span*.5,6.28,detail);
        }
      }
      const indices=earcut(ring.flat());
      for(let i=0;i<indices.length;i+=3){
        const points=indices.slice(i,i+3).map(index=>walkway(ring[index],y));
        const [a,b,c]=points;
        if((b[2]-a[2])*(c[0]-a[0])<(b[0]-a[0])*(c[2]-a[2]))points.reverse();
        tri(out,'paving',...points,pavers);
      }
      if(j>0)continue;
      for(let i=0;i<input.length-1;i++){
        const A=input[i], B=input[(i+1)%input.length];
        const along=Math.hypot(B[0]-A[0],B[1]-A[1]);
        if(along<1.8||Math.min(A[1],B[1])>1.60||Math.abs(A[0])<12.0||Math.abs(B[0])<12.0)continue;
        if(detail===0 && i%2!==0)continue;
        const q=X(...A),p=X(...B), F=facade(q,p.map((v,n)=>v-q[n]));
        const count=detail===0?1:Math.max(1,Math.floor(along/2.66));
        for(let k=0;k<count;k++)merlon(out,F,(k+.5)*along/count,y,Math.min(along/count*.79,2.24),2.40,.73,detail,k+i);
      }
    }
  }
}

function build(out,detail){
  curtain(out,detail);
  portal(out,detail);
  gateParapets(out,detail);
  lookout(out,detail);
}

export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
export const buildMaster=buildCloseup;

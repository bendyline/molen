import plan from './exterior-fit.json' with {type:'json'};
import {normalFor} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {quad,tube} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces={
  granite:{graph:'stone_granite',slot:'wall',roughness:.81},
  trim:{graph:'stone_limestone',slot:'trim',roughness:.86},
  marble:{graph:'stone_marble',slot:'trim',roughness:.59},
  silver:{graph:'metal_stainless_beadblasted',slot:'roof',roughness:.59},
  frame:{graph:'metal_painted',slot:'trim',roughness:.68},
  glass:{localRef:'palette:#4a6068',name:'cool dark office and lobby glazing',slot:'window',roughness:.36,baseColorFactor:[.48,.57,.60,1]},
  crownGlass:{localRef:'palette:#738289',name:'smoked crown glazing',slot:'window',roughness:.45,baseColorFactor:[.65,.71,.73,1]},
};
const c={
  rose:[.83,.768,.694],roseLight:[.91,.86,.784],stoneShade:[.68,.656,.62],base:[.43,.435,.414],
  metal:[.36,.414,.425],steel:[.83,.866,.857],rail:[.77,.8,.79],crown:[.59,.642,.65],
  pane:[.449,.535,.585],blue:[.445,.570,.64],teal:[.395,.529,.562],bright:[.56,.657,.7],
  marble:[.277,.468,.41],marbleLight:[.427,.556,.473],walk:[.705,.702,.668],
};
const center=[-.47,-.23];
const {base,tiers,doors,crown}=plan;
const baseTop=14.55;
const shaftTop=200;
const mix=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t);
const point=([x,z],y)=>[x,y,z];
const next=(ring,i)=>ring[(i+1)%ring.length];
function face(out,role,points,color,up=false){
  let n=normalFor(...points.slice(0,3));
  if(up&&n[1]<0){
    points=points.toReversed();
    n=normalFor(...points.slice(0,3));
  }
  if(points.length===4)quad(out,role,points,n,color);
  else out.addTriangle(role,'palette:#ffffff',points,n,[[0,0],[1,0],[.5,1]],color);
}
function wall(out,role,a,b,low,high,col){
  face(out,role,[point(b,low),point(a,low),point(a,high),point(b,high)],col);
}
function flatCap(out,role,ring,tri,y,color){
  for(let i=0;i<tri.length;i+=3)
    face(out,role,tri.slice(i,i+3).map(j=>point(ring[j],y)),color,true);
}
function frameAlong(a,b){
  const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const [x,z]=[(b[0]-a[0])/len,(b[1]-a[1])/len];
  return {len,at:(u,y,n=0)=>[a[0]+x*u-z*n,y,a[1]+z*u+x*n]};
}
function block(out,role,x,z,h,w,d,start,color){
  const ring=[[x+w,z+d],[x-w,z+d],[x-w,z-d],[x+w,z-d]];
  for(let i=0;i<4;i++)wall(out,role,ring[i],next(ring,i),start,h,color);
  face(out,role,ring.map(q=>point(q,h)),color,true);
}
function panel(out,role,at,a,b,l,h,col,depth=.052){
  face(out,role,[at(a,l,depth),at(b,l,depth),at(b,h,depth),at(a,h,depth)],col);
}
function doorFace(out,detail,a,b){
  const atZ=(z,n=0)=>[a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+n,z];
  const floor=doors.high,half=doors.width/2,top=9.98;
  const lo=atZ(-half),hi=atZ(half);
  wall(out,'granite',a,lo,base.bottom,baseTop,c.rose);
  wall(out,'granite',hi,b,base.bottom,baseTop,c.rose);
  wall(out,'granite',lo,hi,base.bottom,floor,c.base);
  wall(out,'granite',lo,hi,top,baseTop,c.roseLight);
  const back=[atZ(-half,-1.82),atZ(half,-1.82)];
  wall(out,'granite',lo,back[0],floor,top,c.stoneShade);
  wall(out,'granite',back[1],hi,floor,top,c.stoneShade);
  face(out,'trim',[point(lo,top),point(hi,top),point(back[1],top),point(back[0],top)],c.stoneShade);
  face(out,'trim',[point(lo,floor),point(hi,floor),point(back[1],floor),point(back[0],floor)],c.walk,true);
  const {at,len}=frameAlong(back[1],back[0]);
  panel(out,'frame',at,0,len,floor,top,c.metal,.02);
  for(let i=0;i<6;i++){
    const s=len*i/6,e=len*(i+1)/6;
    panel(out,'glass',at,s+.10,e-.10,floor+.11,top-.18,i%3===0?c.teal:c.pane,.047);
    if(detail>0){
      panel(out,'frame',at,(s+e)/2-.042,(s+e)/2+.042,floor+.08,floor+3.08,c.steel,.096);
      panel(out,'frame',at,s+.10,e-.10,floor+3.08,floor+3.24,c.metal,.071);
      panel(out,'frame',at,s+.10,e-.10,top-1.26,top-1.14,c.metal,.071);
    }
  }
  for(const z of [-6.94,-4.65,-2.32,0,2.32,4.65,6.94]){
    const x=atZ(z,-.34)[0];
    if(detail>0){
      tube(out,'marble',[x,floor,z],[x,top-.08,z],.286,c.marble,detail>2?10:6);
      block(out,'marble',x,z,floor+.13,.325,.325,floor,c.marbleLight);
    }else block(out,'marble',x,z,top,.255,.255,floor,c.marble);
  }
  const marks=doors.toe;
  const count=[2,4,6,7][detail];
  for(let i=1;i<marks.length;i++){
    const [x,z,h]=marks[i-1],[,q,v]=marks[i];
    const a=point(atZ(z),floor),b=point(atZ(q),floor);
    const d=[x,h+.036,z],e=[x,v+.036,q];
    for(let j=0;j<count;j++){
      const t=j/count,u=(j+1)/count;
      const l=mix(a,d,t),r=mix(b,e,t),l2=mix(a,d,u),r2=mix(b,e,u);
      const l0=[l[0],l2[1],z],r0=[r[0],r2[1],q];
      face(out,'trim',[l0,r0,r2,l2],c.walk,true);
      // The podium face already closes the top riser between the jambs.
      if(j>0)face(out,'granite',[l,r,r0,l0],c.stoneShade);
      if(detail>0){
        const skirt=pt=>[pt[0],base.bottom,pt[2]];
        if(i===1)face(out,'granite',[skirt(l0),l0,l2,skirt(l2)],c.stoneShade);
        if(i===marks.length-1)face(out,'granite',[skirt(r2),r2,r0,skirt(r0)],c.stoneShade);
      }
      if(j===count-1)face(out,'granite',[[x,r2[1]-.32,q],[x,l2[1]-.32,z],l2,r2],c.stoneShade);
    }
  }
}
function podium(out,detail){
  const r=base.ring;
  for(const [i,a] of r.entries()){
    const b=next(r,i);
    if(a[0]>23&&b[0]>23){doorFace(out,detail,a,b);continue;}
    wall(out,'granite',a,b,base.bottom,baseTop,c.rose);
    const {at,len}=frameAlong(b,a);
    if(detail===0||len<4)continue;
    const panels=Math.max(3,Math.floor(len/3.6));
    for(let j=0;j<panels;j++){
      const u=(j+.5)*len/panels;
      panel(out,'glass',at,u-.71,u+.71,3.6,7.64,c.pane);
      if(detail>0)panel(out,'glass',at,u-.39,u+.39,9.91,11.27,c.bright,.061);
    }
    if(detail>0){
      panel(out,'trim',at,0,len,12.12,12.34,c.roseLight,.096);
      panel(out,'trim',at,0,len,2.58,2.75,c.stoneShade,.067);
    }
  }
  flatCap(out,'trim',r,base.tri,baseTop,c.roseLight);
}
function shaftPoint(side,u,y,d=0){
  const s=(y-baseTop)/(shaftTop-baseTop);
  const half=23.04-s*.48;
  const crease=1.37+Math.max(0,s-.79)*8.4;
  const radial=half+(1.09-s*.08)*(1-u*u)+d;
  const tangent=u*(half-crease);
  const coords=[[tangent,radial],[radial,-tangent],[-tangent,-radial],[-radial,tangent]][side];
  return [center[0]+coords[0],y,center[1]+coords[1]];
}
function shaft(out,detail){
  const slices=detail===0?6:12;
  const rows=detail===0?[baseTop,shaftTop]:[baseTop,baseTop+(shaftTop-baseTop)*.79,shaftTop];
  for(let side=0;side<4;side++){
    const at=(u,y,d)=>shaftPoint(side,u,y,d);
    for(let k=0;k<slices;k++){
      const a=-1+2*k/slices,b=-1+2*(k+1)/slices;
      for(let i=1;i<rows.length;i++)
        panel(out,'glass',at,a,b,rows[i-1],rows[i],k%5===1?c.teal:k%4===2?c.blue:c.pane,0);
      const m=a+.008,w=.016;
      for(let i=1;i<rows.length;i++){
        const low=rows[i-1],high=rows[i];
        panel(out,'granite',at,m-w,m+w,low,high,c.roseLight,.051);
        if(detail>0){
          const width=.033;
          panel(out,'granite',at,a+width,a+width*2.1,low,high,c.rose,.079);
          if(detail>1)panel(out,'granite',at,b-width*.74,b-width*.36,low,high,c.rose,.063);
        }
      }
    }
    if(detail>0){
      const storyMark=detail===1?6:1;
      for(let story=storyMark;story<49;story+=storyMark){
        const y=baseTop+story*3.752;
        for(let i=0;i<slices;i++){
          const x=-1+2*i/slices,X=-1+2*(i+1)/slices;
          panel(out,'granite',at,x,X,y-.62,y+.36,c.roseLight,.104);
          if(detail>2&&story%5===2)
            panel(out,'glass',at,x+.019,X-.017,y+.12,y+2.98,story%2===0?c.teal:c.blue,.021);
        }
      }
    }
    const nextSide=(side+1)%4;
    for(let i=1;i<rows.length;i++){
      const l=rows[i-1],h=rows[i];
      face(out,'granite',[at(1,l,0),shaftPoint(nextSide,-1,l),shaftPoint(nextSide,-1,h),at(1,h,0)],c.rose);
    }
    for(let k=0;k<slices;k++){
      const a=-1+2*k/slices,b=-1+2*(k+1)/slices,top=[center[0],shaftTop,center[1]];
      face(out,'trim',[at(a,shaftTop,0),at(b,shaftTop,0),top],c.roseLight,true);
      if(k===slices-1)face(out,'trim',[at(b,shaftTop,0),shaftPoint(nextSide,-1,shaftTop),top],c.roseLight,true);
    }
  }
}
function upperTiers(out,detail){
  for(const [i,tier] of tiers.entries()){
    const {ring,start,height,tri}=tier;
    const cold=height>=234;
    const visibleCrown=start>=234;
    const top=height===crown.height?259.9:height;
    const coreTop=visibleCrown?top-1.15:top;
    const col=cold?c.crown:c.rose;
    const coreScale=visibleCrown?.67:1;
    const core=ring.map(p=>mix(center,p,coreScale));
    for(const [k,a] of ring.entries()){
      const b=next(ring,k);
      wall(out,cold?'crownGlass':'granite',core[k],next(core,k),start,coreTop,col);
      const f=frameAlong(b,a);
      const count=detail===0?(cold&&k%3===0&&f.len>.55?1:0):Math.floor(f.len/(detail===1?2.74:visibleCrown?1.49:2.2));
      if(count<1)continue;
      for(let j=0;j<count;j++){
        const u=(j+.5)*f.len/count,width=Math.min(.58,f.len/count*.26);
        if(cold){
          const p=f.at(u,start-.24,.074);
          const h=Math.min(crown.height,top+(i>=6?3.9:2.27)+((j+k)%3)*.42);
          tube(out,'silver',p,f.at(u,h,.074),detail===0?.125:.105, c.steel,detail<2?3:5);
        }else{
          panel(out,'glass',f.at,u-width,u+width,start+.51,top-.59,c.pane,.043);
          if(detail>1)panel(out,'frame',f.at,u-width,u+width,start+(top-start)*.61,start+(top-start)*.61+.14,c.metal,.055);
        }
      }
      if(cold&&detail>1){
        const low=f.at(.03,top-.34,.057),high=f.at(f.len-.03,top-.34,.057);
        if(f.len>.4)tube(out,'silver',low,high,.066,c.rail,4);
      }
    }
    flatCap(out,cold?'silver':'trim',core,tri,coreTop,cold?c.rail:c.roseLight);
  }
  const upper=tiers.at(-1).ring;
  for(const [i,a] of upper.entries()){
    const ht=i%3===0?crown.height:264.58+(i%3)*.28;
    tube(out,'silver',point(a,258.32),point(a,ht),detail===0?.15:.118,c.steel,detail>1?7:4);
    if(detail>1){
      const b=next(upper,i);
      tube(out,'silver',point(a,260.8),point(b,260.8),.054,c.rail,4);
    }
  }
  const cx=upper.reduce((sum,q)=>sum+q[0],0)/upper.length;
  const cz=upper.reduce((sum,q)=>sum+q[1],0)/upper.length;
  tube(out,'silver',[cx,259.8,cz],[cx,265.5,cz],.16,c.steel,detail>0?7:4);
}
function tower(out,detail){
  podium(out,detail);
  shaft(out,detail);
  upperTiers(out,detail);
}
export const buildSkyline=out=>tower(out,0);
export const buildDistrict=out=>tower(out,1);
export const buildStreet=out=>tower(out,2);
export const buildCloseup=out=>tower(out,3);

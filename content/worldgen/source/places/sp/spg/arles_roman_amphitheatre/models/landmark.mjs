import {extrude,fbox,lathe,outwardRing,quad4,rgb,roundArch,tri,wallFace} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../arles-plan.json' with {type:'json'};

export const surfaces={
  limestone:{slot:'wall',graph:'stone_limestone_weathered',roughness:.96},
  ashlar:{slot:'trim',graph:'stone_ashlar',roughness:.91},
  gravel:{slot:'foundation',graph:'gravel',roughness:.95},
  gallery:{slot:'trim',graph:'metal_painted',roughness:.85},
};

const stone=rgb('bcb29d'), bright=rgb('cfc5ad'), aged=rgb('a89b84'), recess=rgb('4b4437');
const sand=rgb('c3ad83'), terrace=rgb('b0a893'), iron=rgb('565854'), red=rgb('74372d');
const tau=Math.PI*2, arenaY=1.54, mid=7.88, top=17.62;
const cross=plan.axis, long=plan.majorAxis, center=plan.center;
const trackLong=plan.arena.majorAxis,trackCross=[-trackLong[1],trackLong[0]];
const outerLength=plan.radii[0]-.64,outerWidth=plan.radii[1]-.65;
const point=(o,u,d,C,D)=>[o[0]+C[0]*u+D[0]*d,o[1]+C[1]*u+D[1]*d];
const rim=(a,inset=0)=>point(center,(outerWidth-inset)*Math.sin(a),(outerLength-inset)*Math.cos(a),cross,long);
const track=(a,inset=0)=>point(plan.arena.center,(plan.arena.radii[1]-inset)*Math.sin(a),(plan.arena.radii[0]-inset)*Math.cos(a),trackCross,trackLong);
const mix=(a,b,t)=>a+(b-a)*t;
const at=(p,y)=>[p[0],y,p[1]];
const color=(c,k,amount=.11)=>c.map(v=>v*(1+amount*((Math.imul(k+31,0x3b9aca07)>>>16)/32767-1)));
const bayPoint=(i,n)=>i*tau/n;
const box=(out,s,F,a,b,y,h,d,e,c)=>fbox(out,s,F,a,b,y,h,d,e,c);

function face(out,slot,P,a,b,y,h,d,c){
  quad4(out,slot,P(a,y,d),P(b,y,d),P(b,h,d),P(a,h,d),c);
}

function band(out,F,u0,u1,y0,y1,d,c){
  face(out,'ashlar',F.P,u0,u1,y0,y1,d,c);
}

function arch(out,F,base,cap,width,depth,stage,key){
  const P=F.P,u=F.length/2,r=width/2,left=u-r,right=u+r;
  const spring=cap-r-.68;
  const n=[2,4,6,12][stage];
  const arc=roundArch(r,n).map(([x,y])=>[u+x,spring+y]);
  const stoneHere=color(stone,key);
  if(depth===0){
    face(out,'limestone',P,0,F.length,base,cap,0,stoneHere);
    face(out,'limestone',P,left,right,base+.025,spring,.022,recess);
    for(let i=1;i+1<arc.length;i++)tri(out,'limestone',P(...arc[0],.022),P(...arc[i+1],.022),P(...arc[i],.022),recess);
    return;
  }
  const jamb=(a,b,cut)=>{
    face(out,'limestone',P,a,b,base,cap,0,stoneHere);
    if(stage>1)face(out,'limestone',P,b,a,base,cap,-depth,aged);
    const x=P(cut,base,0),y=P(cut,base,-depth),z=P(cut,spring,-depth),w=P(cut,spring,0);
    if(cut===left)quad4(out,'limestone',x,y,z,w,aged);
    else quad4(out,'limestone',y,x,w,z,aged);
  };
  jamb(0,left,left);jamb(right,F.length,right);
  for(let i=1;i<arc.length;i++){
    const a=arc[i-1],b=arc[i];
    quad4(out,'limestone',P(...a),P(...b),P(b[0],cap),P(a[0],cap),stoneHere);
    quad4(out,'limestone',P(...b),P(...a),P(...a,-depth),P(...b,-depth),color(aged,key+i*71));
    if(stage>1){
      quad4(out,'limestone',P(...b,-depth),P(...a,-depth),P(a[0],cap,-depth),P(b[0],cap,-depth),aged);
      const edge=([x,y])=>[u+(x-u)*(r+.26)/r,spring+(y-spring)*(r+.26)/r];
      quad4(out,'ashlar',P(...a,.025),P(...b,.025),P(...edge(b),.059),P(...edge(a),.059),color(bright,key+i*251,.21));
    }
  }
}

function arcade(out,stage){
  const n=stage===0?30:60;
  const depth=4.64;
  for(let i=0;i<n;i++){
    const angle=bayPoint(i,n),span=Math.PI/n;
    const F=wallFace(rim(angle+span),rim(angle-span));
    const edge=plan.exteriorGrade[i*(60/n)],base=Math.min(-.36,edge-.14);
    const main=i%(n/2)===0;
    const width=F.length*(main?.81:.72);
    const step=stage===3?[.12,.04,-.16,.06,.12,.07,-.26][i%7]:0;
    const cap=top+step;
    arch(out,F,base,mid-.49,width,stage>1?depth:0,stage,i*477+1);
    arch(out,F,mid+.65,cap-.68,width*.94,stage>0?depth:0,stage,i*419+7);
    band(out,F,0,F.length,mid-.49,mid+.65,.048,color(bright,i*29));
    band(out,F,0,F.length,cap-.68,cap+.036,.070,color(stone,i*83));
    if(stage===0)continue;
    quad4(out,'limestone',F.P(0,cap,0),F.P(F.length,cap,0),F.P(F.length,cap,-depth),F.P(0,cap,-depth),color(aged,i*517));
    if(stage===1)continue;
    box(out,'ashlar',F,0,F.length,mid-.22,mid+.06,.06,.24,bright);
    face(out,'ashlar',F.P,0,F.length,mid+.27,mid+.57,.135,aged);
    const c=F.P(.22,0,.13);
    const sections=stage===3?[[mid+.06,.49],[mid+.29,.49],[mid+.55,.32],[cap-1.24,.27],[cap-.94,.45],[cap-.65,.46]]:
      [[mid+.06,.44],[mid+.55,.32],[cap-1.08,.27],[cap-.65,.43]];
    lathe(out,'ashlar',[c[0],c[2]],sections.map(([y,r])=>[y,r,r]),stage===3?8:4,color(bright,i*74),{capTop:false});
    if(stage===3){
      for(let z=1;z<=4;z++){
        const y=mid+1.48+z*.96;
        band(out,F,.46,Math.max(.81,(F.length-width)/2+.04),y,y+.017,.029,color(aged,i*52+z));
      }
      for(let row=1;row<=7;row++){
        const left=(F.length-width)/2,y=base+.54+row*.78;
        band(out,F,.035,left-.022,y,y+.024,.028,color(aged,i*64+row,.21));
        band(out,F,F.length-left+.02,F.length-.039,y+.17,y+.19,.029,color(aged,i*84+row,.24));
      }
      if(i%6<3)box(out,'ashlar',F,.017,.72,cap-.39,cap+.017,0,.32,color(aged,i*839));
    }
  }
}

function lowerGallery(out,stage){
  if(stage<2)return;
  const n=60;
  for(let i=0;i<n;i++){
    if(i%(n/4)===0)continue;
    const a=bayPoint(i-.5,n),b=bayPoint(i+.5,n);
    const F=wallFace(rim(b,7.65),rim(a,7.65));
    const base=Math.min(-.3,plan.exteriorGrade[i]-.33);
    if(stage===3)arch(out,F,base,mid-.44,F.length*.69,2.1,2,i*803);
    else face(out,'limestone',F.P,0,F.length,base,mid-.44,0,color(aged,i*803));
    quad4(out,'limestone',at(rim(b,4.48),mid-.44),at(rim(a,4.48),mid-.44),
      at(rim(a,7.67),mid-.44),at(rim(b,7.67),mid-.44),aged);
  }
}

function slitWall(out,F,y,cap,index,wall,stage){
  const u=F.length/2;
  if(stage<2||F.length<4){
    face(out,'limestone',F.P,0,F.length,y,cap,0,wall);
    return;
  }
  const count=F.length>6.5?2:1;
  const windows=Array.from({length:count},(_,i)=>u+(i-(count-1)/2)*1.76);
  const height=cap-2.46, w=.23;
  let last=0;
  for(const x of windows){
    face(out,'limestone',F.P,last,x-w,y,cap,0,wall);
    face(out,'limestone',F.P,x-w,x+w,y,height,0,wall);
    face(out,'limestone',F.P,x-w,x+w,height+.69,cap,0,wall);
    box(out,'limestone',F,x-w,x+w,height,height+.69,-.56,-.49,color(recess,index*11));
    last=x+w;
  }
  face(out,'limestone',F.P,last,F.length,y,cap,0,wall);
}

function towers(out,stage){
  for(const [i,t] of plan.towers.entries()){
    const ring=outwardRing(t.corners),y=top-2.3,cap=top+t.heightAboveCornice-.32;
    for(const [j,a] of ring.entries()){
      const F=wallFace(a,ring[(j+1)%ring.length]);
      const wall=color(stone,i*859+j*37,.13);
      slitWall(out,F,y,cap,i*4+j,wall,stage);
      if(stage>1){
        band(out,F,0,F.length,top+.23,top+.53,.067,color(bright,i*317+j));
        band(out,F,0,F.length,cap-.23,cap+.04,.043,color(aged,i*341+j));
      }
      if(stage===3){
        for(let z=0;z<5;z++){
          const ag=F.length*.88,w=(z%2===0?.32:.46)*F.length;
          const a=F.P(.12,y+.45+z*.61,.017),b=F.P(w,y+.45+z*.61,.017),c=F.P(ag,y+.47+z*.61,.018);
          quad4(out,'ashlar',a,b,F.P(w,y+.482+z*.61,.017),F.P(.12,y+.47+z*.61,.017),color(aged,i*421+j*53+z));
          quad4(out,'ashlar',b,c,F.P(ag,y+.507+z*.61,.018),F.P(w,y+.482+z*.61,.017),color(aged,i*467+j*57+z));
        }
      }
    }
    const edge=ring.map(p=>p.map((x,i)=>mix(x,t.center[i],.09)));
    for(let j=0;j<ring.length;j++){
      const k=(j+1)%ring.length;
      quad4(out,'ashlar',at(ring[j],cap),at(ring[k],cap),at(edge[k],cap-.32),at(edge[j],cap-.32),bright);
      tri(out,'limestone',at(t.center,cap-.32),at(edge[j],cap-.32),at(edge[k],cap-.32),aged);
    }
  }
}

function seatEdge(a,u){
  const p=track(a),q=rim(a,5.74);
  return p.map((x,i)=>mix(x,q[i],u));
}

function seatHeight(u){
  return arenaY+1.35+8.19*u+5.04*u*u;
}

function seatBand(out,u,v,sectors,stage,row){
  const y=seatHeight(u),h=seatHeight(v);
  const metal=u>.58;
  for(let i=0;i<sectors;i++){
    const gap=stage>1&&(i%Math.round(sectors/12)===0);
    const a=bayPoint(i,sectors),b=bayPoint(i+1,sectors);
    const A=seatEdge(a,u),B=seatEdge(b,u),C=seatEdge(b,v),D=seatEdge(a,v);
    const c=color(metal&&!gap?iron:terrace,row*319+i*77);
    const t=stage===0?y:h;
    const m=metal&&!gap?'gallery':'limestone';
    quad4(out,m,at(A,t),at(B,t),at(C,h),at(D,h),c);
    if(stage>0)quad4(out,m,at(A,y),at(B,y),at(B,t),at(A,t),color(metal?iron:aged,row*47+i*17));
  }
}

function bowl(out,stage){
  const sectors=[24,36,60,90][stage];
  const center=at(plan.arena.center,arenaY);
  for(let i=0;i<sectors;i++){
    const a=bayPoint(i,sectors),b=bayPoint(i+1,sectors);
    const A=track(a),B=track(b);
    tri(out,'gravel',center,at(B,arenaY),at(A,arenaY),sand);
    quad4(out,'limestone',at(A,arenaY),at(B,arenaY),at(B,seatHeight(0)),at(A,seatHeight(0)),aged);
    if(stage>0){
      const frontA=track(a,.026),frontB=track(b,.026);
      quad4(out,'gallery',at(frontA,arenaY+.14),at(frontB,arenaY+.14),at(frontB,arenaY+.88),at(frontA,arenaY+.88),red);
    }
    if(stage>0){
      const h=seatHeight(1),C=rim(b,4.34),D=rim(a,4.34);
      quad4(out,'limestone',at(seatEdge(a,1),h),at(seatEdge(b,1),h),at(C,h),at(D,h),terrace);
      if(stage===3){
        const F=wallFace(seatEdge(b,.96),seatEdge(a,.96));
        box(out,'gallery',F,0,F.length,h+.22,h+.26,.0,.033,iron);
        box(out,'gallery',F,0,.043,h-.45,h+.27,.0,.033,iron);
      }
    }
  }
  const rows=[2,8,21,43][stage];
  for(let i=0;i<rows;i++)seatBand(out,i/rows,(i+1)/rows,sectors,stage,i);
}

function build(out,stage){
  arcade(out,stage);
  lowerGallery(out,stage);
  bowl(out,stage);
  towers(out,stage);
}

export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
export const buildMaster=buildCloseup;

import { createRequire } from 'node:module';
import { facade, fbox, quad4, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type:'json' };

const require=createRequire(new URL('../../../../../../../../packages/worldgen/package.json',import.meta.url));
const earcut=require('earcut').default??require('earcut');

export const surfaces={
  wood:{slot:'wall',graph:'wood_plain',roughness:.94},
  shingles:{slot:'roof',graph:'shingle_cedar',roughness:.97},
  stone:{slot:'wall',graph:'stone_limestone_weathered',roughness:.98},
  stoneTrim:{slot:'trim',graph:'stone_limestone_raw',roughness:.94},
  metal:{slot:'trim',graph:'metal_painted',roughness:.92},
};
const rosewood=[.136,.108,.080], fog=[.193,.173,.139], black=[.038,.034,.028];
const shingle=[.125,.114,.096], darkTrim=[.109,.088,.065], stoneWarm=[.431,.338,.245];
const plaque=[.663,.627,.494], ink=[.216,.183,.132], weather=[.244,.190,.130];
const {frame:{offset,across,into},width,depth,plan,floor}=site;
const recCenter=depth*.50, plinth=.54, eave=3.41, peak=9.28;
const rnd=(i)=>((29*i+37*(i%17)+71)%163)/162;
const lerp=(a,b,t)=>a+(b-a)*t;
const blend=(a,b,t)=>a.map((x,i)=>lerp(x,b[i],t));
const tint=(c,t)=>c.map(v=>v*t);
const span=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
const xz=(u,v)=>offset.map((x,i)=>x+u*across[i]+v*into[i]);
const P=(u,v,y)=>{const [x,z]=xz(u,v);return [x,floor+y,z];};
const F=(a,b)=>{const p=xz(...a),q=xz(...b);return facade(p,q.map((v,i)=>v-p[i]));};
const Q=(f,[u,y],d)=>f.P(u,floor+y,d);
const rect=(a,b,y,h)=>[[a,y],[b,y],[b,h],[a,h]];
const ends=(ring)=>ring.map((a,i)=>[a,ring[(i+1)%ring.length]]);
const box=(out,slot,f,a,b,lo,hi,d0,d1,color)=>fbox(out,slot,f,a,b,floor+lo,floor+hi,d0,d1,color);

function oriented(out,slot,points,c,down=false){
  const [p,q,r]=points;
  const normal=(q[2]-p[2])*(r[0]-p[0])-(q[0]-p[0])*(r[2]-p[2]);
  const v=(normal>=0)!==down?points:points.toReversed();
  if(v.length===3)tri(out,slot,...v,c);
  else quad4(out,slot,...v,c);
}

function plane(out,slot,f,shape,holes,d,c){
  const pts=[shape,...holes].flat(), indices=[];
  let n=shape.length;
  for(const p of holes){indices.push(n);n+=p.length;}
  const ix=earcut(pts.flat(),indices);
  for(let i=0;i<ix.length;i+=3)tri(out,slot,...ix.slice(i,i+3).map(j=>Q(f,pts[j],d)),c);
}

function strip(out,slot,f,a,b,d,w,c){
  const l=span(a,b),x=(a[1]-b[1])*w/(2*l),y=(b[0]-a[0])*w/(2*l);
  quad4(out,slot,Q(f,[a[0]+x,a[1]+y],d),Q(f,[a[0]-x,a[1]-y],d),Q(f,[b[0]-x,b[1]-y],d),Q(f,[b[0]+x,b[1]+y],d),c);
}

function foundation(out,f,w,stage,key){
  box(out,'stone',f,0,w,-.79,plinth-.08,-.081,.142,tint(stoneWarm,.89));
  box(out,'stoneTrim',f,-.027,w+.027,plinth-.104,plinth,.012,.167,tint(stoneWarm,1.13));
  if(!stage)return;
  for(const [row,[lo,hi]] of [[-.31,.072],[.075,.42]].entries()){
    let start=0, i=0;
    while(start<w-.04){
      const base=.46+rnd(i+key+row*13)*.42, end=Math.min(w,start+base);
      const shift=.029*(rnd(i+key*3)-.5), dog=.022*(rnd(i+4)-.45), step=.153+shift*.24;
      const p=[[start+.009,lo+dog],[end-.018,lo+.014],[end-.014,hi-dog],[start+.015,hi-.01]];
      plane(out,'stone',f,p,[],step,tint(stoneWarm,.76+.28*rnd(i+key*5)));
      if(stage>=2){
        const length=(end-start)*.23;
        if(length>.09)plane(out,'stone',f,[[start+length,lo+.05],[end-.03,lo+.077],[start+length,lo+.15]],
          [],step+.002,tint(stoneWarm,.67+.21*rnd(i+23)));
      }
      start=end;i++;
    }
  }
}

function opening(out,f,x,lo,w,h,stage){
  const a=x-w/2,b=x+w/2;
  const hole=rect(a,b,lo,lo+h),back=stage>=2?-.22:.016;
  plane(out,'wood',f,hole,[],back,black);
  if(stage>=2)for(const [p,q] of ends(hole))
    quad4(out,'wood',Q(f,p,.013),Q(f,q,.013),Q(f,q,back),Q(f,p,back),tint(fog,.77));
  if(stage){
    for(const c of [a-.021,b+.021])
      box(out,'wood',f,c-.048,c+.048,lo-.021,lo+h+.039,-.024,.088,tint(rosewood,.81));
    box(out,'wood',f,a-.085,b+.082,lo+h-.012,lo+h+.135,-.016,.104,tint(rosewood,.87));
  }
}

function woodenWall(out,f,w,top,open,stage,key){
  const holes=open.map(([u,lo,width,height])=>rect(u-width*.5,u+width*.5,lo,lo+height));
  plane(out,'wood',f,rect(0,w,plinth-.026,top),stage>=2?holes:[],0,tint(rosewood,.91+.10*rnd(key)));
  if(stage){
    let start=0,i=0;
    while(start<w-.027){
      const end=Math.min(w,start+.29+rnd(i+key*11)*.17);
      const mid=(start+end)*.5;
      const cut=open.filter(([u,y,w0,h])=>Math.abs(mid-u)<=.51*w0+.13).flatMap(([u,y,w0,h])=>[y,y+h]);
      const parts=[plinth+.006,...cut,top-.018];
      for(let k=0;k+1<parts.length;k+=2){
        const l=parts[k],h=parts[k+1];
        if(h-l<.023)continue;
        plane(out,'wood',f,rect(start+.006,end-.009,l,h),[],.011,tint(rosewood,.77+.42*rnd(i+21*key)));
        if(stage>=2)strip(out,'wood',f,[end-.012,l],[end-.012,h],.013,.016,tint(black,1.60));
        if(stage>=3){
          const lo=l+(h-l)*.11,hi=l+(h-l)*(.24+.31*rnd(i+17));
          strip(out,'wood',f,[mid,lo],[mid+.029,hi],.013,.012,tint(fog,.63+.31*rnd(i+5)));
        }
      }
      if(stage>=2&&i%3!==1)plane(out,'wood',f,[[start+.016,plinth+.013],[end-.015,plinth+.013],
        [end-.014,plinth+.07+rnd(i+13)*.05],[mid,plinth+.053],[start+.020,plinth+.10+rnd(i+8)*.06]],
        [],.016,tint(weather,.58+.15*rnd(i)));
      start=end;i++;
    }
  }
  for(const args of open) opening(out,f,...args,stage);
}

function frontDetails(out,f,stage){
  const center=width*.504, y=1.53;
  box(out,'wood',f,center-.51,center+.51,y-.35,y+.81,.031,.088,darkTrim);
  box(out,'stoneTrim',f,center-.462,center+.462,y-.299,y+.758,.075,.11,plaque);
  if(stage) {
    for(const u of [-.413,.413])for(const h of [-.242,.70])
      box(out,'metal',f,center+u-.019,center+u+.019,y+h-.019,y+h+.019,.104,.131,ink);
    const heights=[.591,.503,.400,.315,.244,.140,.064,-.031,-.123];
    for(const [i,z] of heights.entries()){
      const h=i===2||i===4?.070:.026;
      const s=.45+.21*rnd(i+9);
      const first=center-s/2;
      for(let j=0;j<(stage>=2?12:5);j++){
        const q=(j+.04)/(stage>=2?12:5), step=s/(stage>=2?12:5);
        strip(out,'metal',f,[first+q*s,y+z],[first+q*s+step*(.50+.14*rnd(j+4)),y+z],.118,h,tint(ink,.78+.20*rnd(i+j)));
      }
    }
  }
  const door=width*.82;
  for(let i=0;i<4;i++){
    const w=1.51-i*.11, d=1.02-i*.238;
    box(out,'stoneTrim',f,door-w/2,door+w/2,-.56,.085+i*.145,.021,d,tint(stoneWarm,.92+.07*i));
  }
}

function roofPatch(out,from,to,stage,color,seed){
  const a=[-.27,from[0],from[1]],b=[width+.28,from[0],from[1]];
  const c=[width+.28,to[0],to[1]],d=[-.27,to[0],to[1]];
  const patch=[a,b,c,d];
  oriented(out,'shingles',patch.map(v=>P(...v)),color);
  oriented(out,'wood',patch.map(([u,v,y])=>P(u,v,y-.075)),tint(black,1.7),true);
  for(const [p,q] of ends(patch))
    quad4(out,'wood',P(p[0],p[1],p[2]-.09),P(q[0],q[1],q[2]-.09),P(...q),P(...p),darkTrim);
  if(stage<2)return;
  const rows=Math.max(3,Math.ceil(Math.hypot(to[0]-from[0],to[1]-from[1])*(stage>=3?6.0:4.2)));
  const columns=Math.ceil(width/(stage>=3?.247:.394))+1;
  for(let j=0;j<rows;j++){
    const l=j/rows+.001, h=(j+.83)/rows;
    for(let i=0;i<columns;i++){
      const t0=Math.max(0,(i-(j%2)*.5)/columns),t1=Math.min(1,(i+.93-(j%2)*.5)/columns);
      const u=lerp(a[0],b[0],t0),w=lerp(a[0],b[0],t1),m=(u+w)*.5;
      const v0=lerp(from[0],to[0],l),v1=lerp(from[0],to[0],h);
      const y0=lerp(from[1],to[1],l)+.038,y1=lerp(from[1],to[1],h)+.02;
      if(w-u<.021)continue;
      const c=tint(color,.77+.40*rnd(j*47+i+seed)),base=rnd(i+j*13)*.018;
      const p=[P(u,v0,y0+base),P(w,v0,y0+base),P(w,v1,y1),P(u,v1,y1)];
      oriented(out,'shingles',p,c);
      if(stage>=3&&j%2===0)
        oriented(out,'shingles',[P(u,v0,y0+base),P(m,v0,y0+.019+base),P(w,v0,y0+base+.008)],tint(c,.74));
    }
  }
}

function gable(out,u,reverse,stage){
  const f=reverse?F([u,0],[u,depth]):F([u,depth],[u,0]);
  const coords=v=>reverse?v:depth-v;
  const outline=[[coords(0),eave-.05],[coords(depth),eave-.05],[coords(depth),eave+.294],
    [coords(depth-.315),eave+.701],[coords(recCenter),peak-.050],[coords(.308),eave+.701],[coords(0),eave+.294]];
  plane(out,'shingles',f,outline,[],0,tint(shingle,reverse?.84:.93));
  if(stage>=2){
    const rows=stage>=3?24:14;
    for(let i=0;i<rows;i++){
      const y=lerp(eave+.094,peak-.29,i/rows),h=(peak-eave)/rows*.72;
      const offset=y<=eave+.73?.325*(y-eave)/.73:lerp(.325,recCenter,(y-(eave+.73))/(peak-(eave+.73)));
      const drop=depth-offset*2, n=Math.max(1,Math.round(drop/(stage>=3?.211:.39)));
      for(let j=0;j<n;j++){
        const a=offset+.023+drop*j/n,b=offset+drop*(j+.86)/n;
        plane(out,'shingles',f,rect(a,b,y,y+h),[],.008+.004*rnd(i*17+j),tint(shingle,.74+.34*rnd(i*23+j+9)));
      }
    }
  }
  if(stage)for(const sign of [-1,1]) {
    const a=[recCenter+sign*.64,peak-1.27],b=[recCenter-sign*.305,peak+.57];
    strip(out,'wood',f,a,b,.078,.126,tint(rosewood,1.19));
    if(stage>=2)strip(out,'wood',f,[a[0]+.030,a[1]],[b[0]+.021,b[1]],.085,.021,tint(rosewood,.84));
  }
}

function roof(out,stage){
  for(const [i,x] of [[-.31,.308],[depth+.315,depth-.315]].entries()){
    const shade=tint(shingle,.95+.10*i);
    roofPatch(out,[x[0],eave-.10],[x[1],eave+.733],stage,shade,i*7);
    roofPatch(out,[x[1],eave+.733],[recCenter,peak],stage,shade,9+i*23);
  }
  gable(out,-.035,false,stage);
  gable(out,width+.034,true,stage);
  const cap=F([-.271,recCenter],[width+.279,recCenter]);
  box(out,'wood',cap,.02,width+.521,peak-.207,peak+.044,-.104,.104,darkTrim);
  if(stage){
    const rod=F([width-.194,recCenter],[width-.017,recCenter]);
    box(out,'metal',rod,.082,.100,peak+.04,peak+1.04,-.009,.009,tint(fog,1.44));
  }
}

function build(out,stage){
  const shape=plan.toReversed();
  const rearSplit=[0,depth];
  const cuts=ends(shape).flatMap(([a,b],i)=>i===1?[[a,rearSplit,1],[rearSplit,b,6]]:[[a,b,i]]);
  for(const [a,b,i] of cuts){
    const f=F(a,b),w=span(a,b),front=i===5;
    foundation(out,f,w,stage,i*7);
    const op=front?[[w*.82,plinth+.042,.83,2.10]]:i===4?[[w*.64,.96,.60,1.62]]:i===2?[[w*.61,1.36,.46,.61]]:[];
    const top=[2,3,6].includes(i)?2.81:eave-.02;
    woodenWall(out,f,w,top,op,stage,i*7);
    box(out,'wood',f,0,w,top-.09,top+.029,-.033,.112,tint(rosewood,.88));
    if(i===6)plane(out,'wood',f,[[0,top-.019],[w,top-.019],[w,2.864],[0,3.29]],[],0,tint(rosewood,.86));
    if(i===3)plane(out,'wood',f,[[0,top-.019],[w,top-.019],[w,3.27],[0,2.864]],[],0,tint(rosewood,.87));
    if(front)frontDetails(out,f,stage);
  }
  const spur=[[plan[1][0],plan[1][1],3.28],[0,depth+.13,3.28],
    [plan[3][0]-.15,depth+.13,2.84],[plan[2][0]-.15,plan[2][1]-.103,2.84]];
  oriented(out,'shingles',spur.map(p=>P(...p)),tint(shingle,.84));
  oriented(out,'wood',spur.map(([u,v,y])=>P(u,v,y-.076)),tint(rosewood,.71),true);
  roof(out,stage);
}

export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
export const buildMaster=buildCloseup;


import { createRequire } from 'node:module';
import { facade, fbox, quad4, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type:'json' };
const require=createRequire(new URL('../../../../../../../../packages/worldgen/package.json',import.meta.url));
const earcut=require('earcut').default??require('earcut');
export const surfaces={
  wood:{slot:'wall',graph:'wood_plain',roughness:.91},
  roof:{slot:'roof',graph:'metal_painted',roughness:.87},
  plaster:{slot:'trim',graph:'plaster_lime',roughness:.92},
  stone:{slot:'wall',graph:'stone_limestone_weathered',roughness:.96},
  red:{slot:'trim',graph:'brick',roughness:.92},
  glass:{slot:'window',localRef:'tranofitaratra-etched-glass',roughness:.27,alphaMode:'BLEND',doubleSided:true,baseColorFactor:[1,1,1,.58]},
};
const grey=[.473,.516,.485], pale=[.783,.791,.710], gold=[.742,.575,.325], ox=[.534,.157,.096], red=[.471,.088,.056];
const emerald=[.095,.306,.189], mint=[.238,.501,.347], stone=[.422,.376,.291], dark=[.049,.076,.062];
const {frame:{offset,across,into},width,depth,floor}=site;
const lowX=1.23, hiX=width-1.13, lowZ=1.50, hiZ=depth-.81, deck=3.02, upperEave=5.55;
const rd=(i)=>((43*i+83*(i%13)+31)%149)/148;
const lerp=(a,b,t)=>a+(b-a)*t;
const blend=(a,b,t)=>a.map((x,i)=>lerp(x,b[i],t));
const tint=(c,s)=>c.map(x=>x*s);
const span=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
const xz=(u,v)=>offset.map((x,i)=>x+u*across[i]+v*into[i]);
const P=(u,v,y)=>{const [x,z]=xz(u,v);return [x,floor+y,z];};
const F=(a,b)=>{const p=xz(...a),q=xz(...b);return facade(p,q.map((v,i)=>v-p[i]));};
const Q=(f,[u,y],d)=>f.P(u,floor+y,d);
const rect=(a,b,y,h)=>[[a,y],[b,y],[b,h],[a,h]];
const allEdges=(p)=>p.map((a,i)=>[a,p[(i+1)%p.length]]);
const box=(o,s,f,a,b,y,h,d0,d1,c,bottom=false)=>fbox(o,s,f,a,b,floor+y,floor+h,d0,d1,c,{bottom});

function plane(out,slot,f,outer,holes,d,c){
  const all=[outer,...holes].flat(),ids=[];
  let p=outer.length;
  for(const h of holes){ids.push(p);p+=h.length;}
  const ix=earcut(all.flat(),ids);
  for(let i=0;i<ix.length;i+=3)tri(out,slot,...ix.slice(i,i+3).map(j=>Q(f,all[j],d)),c);
}
function up(out,s,pts,c,down=false){
  const [p,q,r]=pts;
  const positive=(q[2]-p[2])*(r[0]-p[0])-(q[0]-p[0])*(r[2]-p[2])>=0;
  const shape=positive!==down?pts:pts.toReversed();
  if(pts.length===3)tri(out,s,...shape,c);
  else quad4(out,s,...shape,c);
}
function line(out,s,f,a,b,d,w,c){
  const k=span(a,b),x=(a[1]-b[1])*w/(2*k),y=(b[0]-a[0])*w/(2*k);
  quad4(out,s,Q(f,[a[0]+x,a[1]+y],d),Q(f,[a[0]-x,a[1]-y],d),Q(f,[b[0]-x,b[1]-y],d),Q(f,[b[0]+x,b[1]+y],d),c);
}

function railBeam(out,f,a,b,d,w,h,c){
  const k=span(a,b),x=(a[1]-b[1])*w/(2*k),y=(b[0]-a[0])*w/(2*k);
  const profile=[[a[0]+x,a[1]+y],[a[0]-x,a[1]-y],[b[0]-x,b[1]-y],[b[0]+x,b[1]+y]];
  const lower=profile.map(p=>Q(f,p,d-h/2)),upper=profile.map(p=>Q(f,p,d+h/2));
  quad4(out,'wood',...lower.toReversed(),c);
  quad4(out,'wood',...upper,c);
  for(let i=0;i<profile.length;i++){
    const j=(i+1)%profile.length;
    quad4(out,'wood',upper[i],lower[i],lower[j],upper[j],c);
  }
}

function cylinder(out,s,u,v,r,y,h,n,c,top=r){
  const ring=(at,radius)=>Array.from({length:n},(_,i)=>P(u+radius*Math.cos(i*2*Math.PI/n),v+radius*Math.sin(i*2*Math.PI/n),at));
  const lower=ring(y,r),higher=ring(h,top);
  for(let i=0;i<n;i++){
    const j=(i+1)%n;
    quad4(out,s,lower[i],lower[j],higher[j],higher[i],tint(c,.87+.15*rd(i)));
    if(n>5)up(out,s,[P(u,v,h),higher[i],higher[j]],c);
  }
}
function post(out,u,v,stage){
  const y=.015;
  const foot=F([u-.19,v],[u+.19,v]);
  box(out,'stone',foot,0,.38,-1.91,.081,-.19,.19,tint(stone,.91));
  const n=stage>=2?10:stage?6:4;
  cylinder(out,'plaster',u,v,.105,y,deck-.178,n,gold,.084);
  if(!stage)return;
  cylinder(out,'red',u,v,.132,y+.018,y+.112,n,red,.132);
  cylinder(out,'red',u,v,.118,deck-.287,deck-.163,n,red,.134);
  for(const [a,b] of [[1.393,1.449],[1.49,1.532],[deck-.145,deck-.087]])
    cylinder(out,'red',u,v,.107,a,b,n,tint(red,1.08));
}

function woodClad(out,f,w,open,stage){
  const door=open==='door',vent=open==='vent',window=open==='window';
  const p=w*.5,sw=door?.56:.46,low=door?.238:vent?1.85:1.33,high=door?1.83:vent?2.61:2.24;
  const wall=rect(0,w,.13,deck-.084),windowPanel=rect(p-sw,p+sw,low,high);
  const openings=open?[windowPanel]:[];
  plane(out,'wood',f,wall,stage>=2?openings:[],0,grey);
  if(stage)for(let j=1;j<Math.ceil(w*4);j++){
    const u=j*w/Math.ceil(w*4),cuts=open&&Math.abs(u-p)<sw+.047?[.16,low,high,deck-.14]:[.16,deck-.14];
    for(let q=0;q<cuts.length;q+=2)
      line(out,'wood',f,[u,cuts[q]],[u,cuts[q+1]],.005,.024,tint(grey,.72+.21*rd(j)));
  }
  if(!open)return;
  const back=stage>=2?-.12:.012;
  plane(out,'wood',f,windowPanel,[],back,dark);
  if(stage>=2)for(const [a,b] of allEdges(windowPanel))
    quad4(out,'wood',Q(f,a,0),Q(f,b,0),Q(f,b,back),Q(f,a,back),tint(grey,.79));
  if(door){
    for(const sign of [-1,1]){
      const a=p+sign*(sw+.195),c=stage? .162:.133;
      box(out,'wood',f,a-c,a+c,low+.011,high+.047,0,.121,emerald);
      if(stage>=2)for(let j=0;j<12;j++){
        const h=lerp(low+.191,high-.065,j/12);
        line(out,'wood',f,[a-c+.02,h],[a+c-.02,h],.129,.024,tint(mint,.75+.18*rd(j)));
      }
    }
    box(out,'wood',f,p-sw-.067,p+sw+.067,high-.041,high+.041,.007,.109,emerald);
    if(stage){
      const louvers=rect(p-.251,p+.251,1.99,2.614);
      plane(out,'wood',f,louvers,[],.011,tint(grey,.77));
      for(let i=0;i<(stage>=2?12:5);i++){
        const y=2.02+.52*i/(stage>=2?12:5);
        line(out,'wood',f,[p-.229,y],[p+.229,y],.018,.025,tint(grey,.91));
      }
    }
    for(let i=0;i<3;i++)
      box(out,'stone',f,p-.82+.076*i,p+.82-.076*i,-.39,.080+.077*i,-.054,.447-.111*i,tint(stone,1.05+.05*i));
  }else if(stage)for(const [a,b] of allEdges(windowPanel))
    line(out,'wood',f,a,b,.042,.062,window?emerald:grey);
}

function spiral(out,f,x,y,s,d,c,flip){
  const p=[[0,0],[.17,.11],[.235,.28],[.18,.46],[0,.53],[-.11,.42],[-.085,.31],[.051,.29]];
  const at=([u,v])=>[x+u*s*flip,y+v*s];
  for(let i=1;i<p.length;i++)line(out,'wood',f,at(p[i-1]),at(p[i]),d,.014,c);
}
function balustrade(out,f,a,b,stage,y=deck){
  for(const h of [y+.114,y+.87])
    box(out,'wood',f,a,b,h-.033,h+.033,-.062,.038,pale);
  const n=Math.ceil((b-a)/(stage>=2?.184:stage?.268:.50));
  for(let j=0;j<n;j++){
    const x=lerp(a,b,(j+.5)/n);
    if(!stage){
      line(out,'wood',f,[x,y+.114],[x,y+.87],.012,.045,pale);
      continue;
    }
    const h=y+.114,shape=[[x-.028,h],[x+.027,h],[x+.047,h+.14],[x+.022,h+.31],
      [x+.030,h+.49],[x+.015,h+.735],[x-.015,h+.735],[x-.032,h+.51],[x-.023,h+.30],[x-.045,h+.15]];
    plane(out,'wood',f,shape,[],.034,j%3===0?mint:pale);
    if(stage>=2)for(const sign of [-1,1]){
      spiral(out,f,x,h+.16,.19,.044,j%3===0?pale:mint,sign);
      if(stage>=3)spiral(out,f,x,h+.40,.17,.047,j%3===0?pale:mint,sign);
    }
  }
}
function arch(x0,x1,base,cap,rise,detail){
  const n=detail>=2?14:detail?8:5;
  return [[x0,base],[x1,base],...Array.from({length:n+1},(_,i)=>{
    const t=Math.PI*i/n;
    return [lerp(x0,x1,(Math.cos(t)+1)/2),cap+rise*Math.sin(t)];
  })];
}

function etch(out,f,a,b,y,h,d,detail,k){
  const dx=(b-a)*.06,dy=(h-y)*.047;
  const outside=rect(a+dx,b-dx,y+dy,h-dy);
  for(const [p,q] of allEdges(outside))line(out,'wood',f,p,q,d,.013,pale);
  if(detail>=3){
    const cols=12;
    for(let i=0;i<cols;i++){
      const lo=lerp(a+dx,b-dx,(i+.10)/cols),hi=lerp(a+dx,b-dx,(i+.80)/cols);
      for(const sign of [-1,1]){
        const cy=sign>0?h-1.27*dy:y+1.27*dy;
        const motif=[[lo,cy],[lo,cy-sign*.027],[hi,cy-sign*.027],[hi,cy-sign*.053],[lo+.008,cy-sign*.053]];
        for(let z=1;z<motif.length;z++)line(out,'wood',f,motif[z-1],motif[z],d+.005,.009,pale);
      }
    }
  }
  const mx=(a+b)/2,my=(y+h)*.5,w=b-a,r=h-y;
  for(let i=0;i<(detail>=3?8:4);i++){
    const t=i*2*Math.PI/(detail>=3?8:4);
    const point=(u,v)=>[mx+w*(u*Math.cos(t)-v*Math.sin(t))*.32,my+r*(u*Math.sin(t)+v*Math.cos(t))*.27];
    const end=point(.54,0);
    line(out,'wood',f,[mx,my],end,d+.007,.011,tint(pale,.88+.12*rd(k+i)));
    plane(out,'wood',f,[point(.63,0),point(.78,.073),point(.84,0),point(.72,-.051)],[],d+.009,tint(pale,.91));
  }
}

function glazedWall(out,f,w,stage,hasDoor){
  const sill=deck+.446,head=4.786,tall=.44,n=w>4.2?4:3;
  const newWidth=(w-.13)/n;
  box(out,'wood',f,0,w,deck+.012,sill+.025,-.071,0,tint(grey,.92));
  box(out,'wood',f,0,w,5.321,upperEave+.017,-.061,0,tint(grey,.82));
  const arches=[];
  for(let i=0;i<n;i++){
    const a=.065+i*newWidth,b=.065+(i+1)*newWidth,x=(a+b)/2;
    const shape=arch(a+.047,b-.047,sill,head,tall,stage);
    const upper=rect(a+.054,b-.054,4.33,4.498),bottom=rect(a+.054,b-.054,sill+.075,4.25);
    const curved=shape.slice(2);
    const cap=[[a+.047,4.51],[b-.047,4.51],...curved];
    const archTrim=arch(a+.020,b-.020,sill-.005,head+.016,tall+.03,stage);
    arches.push(archTrim);
    if(stage){
      plane(out,'wood',f,archTrim,[rect(a+.073,b-.073,sill+.074,4.25),upper,cap],.004,emerald);
      plane(out,'glass',f,bottom,[],-.015,tint([.585,.671,.647],.92+.092*rd(i)));
      plane(out,'glass',f,upper,[],-.016,tint([.596,.733,.688],.869));
      plane(out,'glass',f,cap,[],-.014,tint([.454,.604,.556],.879));
    }else {
      plane(out,'glass',f,archTrim,[],-.014,tint([.45,.63,.56],.99));
    }
    if(stage)for(const [p,q] of allEdges(shape))line(out,'wood',f,p,q,.025,.047,emerald);
    if(stage){
      for(const y of [4.275,4.507])line(out,'wood',f,[a+.04,y],[b-.04,y],.031,.035,emerald);
      if(stage>=2&&!(hasDoor&&i===1))etch(out,f,a+.057,b-.057,sill+.083,4.233,.019,stage,i+4);
      if(stage>=2)line(out,'wood',f,[a+.037,sill+.019],[b-.04,sill+.019],.033,.039,red);
    }
    if(hasDoor&&i===1){
      box(out,'wood',f,x-.024,x+.024,sill,head+.156,-.029,.033,emerald);
      if(stage)box(out,'red',f,x-.043,x+.043,deck+.167,deck+.236,.017,.048,red);
    }
  }
  plane(out,'wood',f,rect(0,w,sill-.017,5.343),arches,0,tint(grey,.84));
}

function stair(out,stage){
  const face=F([.22,.71],[.22,depth-.12]);
  const run=depth-.97, n=stage>=2?15:stage?10:7;
  const end=deck-.022;
  for(let i=0;i<n;i++){
    const a=(i+.05)*run/n,b=(i+1)*run/n;
    const top=.085+(end-.085)*(i+1)/n;
    box(out,'wood',face,a,b,top-.098,top,0,.88,tint(grey,.78+.17*rd(i)),true);
  }
  for(const d of [.841,.014]){
    const a=[0,.041],b=[run,end-.054];
    railBeam(out,face,a,b,d,.129,.067,tint(grey,.71));
    railBeam(out,face,[0,.879],[run,end+.84],d,.052,.058,pale);
    for(let i=0;i<Math.max(4,n);i++){
      const frac=i/n,x=frac*run,y=lerp(.085,end,frac);
      if(stage>=1)railBeam(out,face,[x,y],[x,y+.81],d,.035,.045,i%4===0?mint:pale);
      else line(out,'wood',face,[x,y],[x,y+.81],d,.039,pale);
    }
  }
  box(out,'wood',face,run-.11,run+.045,deck-.14,deck+.014,.801,.958,tint(grey,.89),true);
}
function roofPatch(out,pts,stage,c,w){
  up(out,'roof',pts.map(p=>P(...p)),c);
  up(out,'wood',pts.map(([u,v,y])=>P(u,v,y-.073)),tint(grey,.77),true);
  for(const [p,q] of allEdges(pts))quad4(out,'wood',P(p[0],p[1],p[2]-.083),P(q[0],q[1],q[2]-.083),P(...q),P(...p),grey);
  if(stage<2||pts.length<4)return;
  const [a,b,e,d]=pts,n=Math.ceil(w*(stage>=3?6.3:4.1));
  for(let i=0;i<n;i++){
    const p=(i+.11)/n,q=(i+.32)/n;
    const part=[blend(a,b,p),blend(a,b,q),blend(d,e,q),blend(d,e,p)];
    up(out,'roof',part.map(([u,v,y])=>P(u,v,y+.013)),tint(c,.79+.19*rd(i+3)));
  }
}
function roof(out,stage){
  const h=upperEave+.027,r=6.758,c=depth/2;
  const a=[-.25,-.23,h],b=[width+.24,-.23,h],d=[-.25,depth+.22,h],e=[width+.24,depth+.22,h],l=[1.54,c,r],m=[width-1.53,c,r];
  roofPatch(out,[a,b,m,l],stage,ox,width);
  roofPatch(out,[e,d,l,m],stage,tint(ox,.874),width);
  roofPatch(out,[d,a,l],stage,tint(ox,.95),depth);
  roofPatch(out,[b,e,m],stage,tint(ox,.915),depth);
  const cap=F([l[0],c],[m[0],c]);
  box(out,'roof',cap,-.084,width-3.00,r-.087,r+.037,-.109,.110,tint(ox,.93));
}
function pavilion(out,stage){
  const plinth=[[lowX,lowZ],[hiX,lowZ],[hiX,hiZ],[lowX,hiZ]];
  for(const [i,[a,b]] of allEdges(plinth).entries()){
    const f=F(a,b),w=span(a,b);
    box(out,'stone',f,0,w,-1.63,.17,-.08,.039,stone);
    woodClad(out,f,w,['door','window','vent','window'][i],stage);
  }
  const room=[[1.09,1.20],[width-.94,1.20],[width-.94,depth-.79],[1.09,depth-.79]];
  for(const [i,[a,b]] of allEdges(room).entries())glazedWall(out,F(a,b),span(a,b),stage,i===3);
  const porch=[[.115,.095],[width-.118,.095],[width-.118,depth-.115],[1.12,depth-.115],[1.12,1.38],[.115,1.38]];
  const ix=earcut(porch.flat());
  for(let i=0;i<ix.length;i+=3){
    const points=ix.slice(i,i+3).map(j=>porch[j]);
    up(out,'wood',points.map(q=>P(...q,deck+.016)),grey);
    up(out,'wood',points.map(q=>P(...q,deck-.165)),tint(grey,.73),true);
  }
  for(const [a,b] of allEdges(porch)){
    const f=F(a,b),w=span(a,b);
    box(out,'wood',f,0,w,deck-.169,deck+.018,-.01,.024,pale);
  }
  const front=F([.135,.087],[width-.145,.087]),side=F([width-.137,.10],[width-.137,depth-.126]);
  const rear=F([width-.145,depth-.127],[1.16,depth-.127]),wBack=width-1.305;
  balustrade(out,front,.04,width-.32,stage);
  balustrade(out,side,.046,depth-.291,stage);
  balustrade(out,rear,.023,wBack-.031,stage);
  const cornerPoints=[[.25,.18],[width-.291,.18],[width-.287,depth-.238],[1.15,depth-.24]];
  for(const [u,v] of cornerPoints){
    post(out,u,v,stage);
    const f=F([u-.045,v],[u+.045,v]);
    box(out,'wood',f,-.015,.102,deck,upperEave-.029,-.058,.059,grey);
    if(stage)box(out,'red',f,-.03,.125,4.43,4.503,-.067,.070,red);
  }
  stair(out,stage);
  roof(out,stage);
}
export const buildSkyline=out=>pavilion(out,0);
export const buildDistrict=out=>pavilion(out,1);
export const buildStreet=out=>pavilion(out,2);
export const buildCloseup=out=>pavilion(out,3);
export const buildMaster=buildCloseup;


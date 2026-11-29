import { createRequire } from 'node:module';
import { facade, fbox, quad4, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type:'json' };

const require=createRequire(new URL('../../../../../../../../packages/worldgen/package.json',import.meta.url));
const earcut=require('earcut').default??require('earcut');
export const surfaces={
  lime:{slot:'wall',graph:'plaster_lime',roughness:.96},
  concrete:{slot:'wall',graph:'stone_limestone_weathered',roughness:.97},
  trim:{slot:'trim',graph:'stone_limestone_raw',roughness:.94},
  brick:{slot:'trim',graph:'brick',roughness:.96},
  wood:{slot:'trim',graph:'wood_plain',roughness:.88},
  metal:{slot:'trim',graph:'metal_painted',roughness:.91},
};
const chalk=[.766,.785,.732], pale=[.826,.816,.738], mist=[.521,.566,.512], teal=[.075,.439,.423];
const earth=[.342,.320,.251], grain=[.321,.343,.285], red=[.395,.102,.073], sand=[.647,.613,.510];
const deep=[.106,.113,.089], bark=[.178,.211,.159], night=[.050,.065,.079], ink=[.112,.154,.246];
const {frame:{offset,across,into}, plan, width, floor}=site;
const yTop=4.31, yCap=4.47, yFloor=-.13;
const xz=(u,v)=>offset.map((a,i)=>a+u*across[i]+v*into[i]);
const P=(u,v,y)=>{const [x,z]=xz(u,v);return [x,floor+y,z];};
const face=(a,b)=>{const p=xz(...a),q=xz(...b);return facade(p,q.map((v,i)=>v-p[i]));};
const at=(f,[u,y],d)=>f.P(u,floor+y,d);
const ring=(p)=>p.map((a,i)=>[a,p[(i+1)%p.length]]);
const rect=(l,r,b,t)=>[[l,b],[r,b],[r,t],[l,t]];
const gap=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
const rand=(i)=>(i*83+41+(i%13)*97)%163/162;
const tint=(c,q)=>c.map(v=>v*q);
const blend=(a,b,q)=>a.map((v,i)=>v+(b[i]-v)*q);
const box=(out,slot,f,u0,u1,lo,hi,d0,d1,c)=>fbox(out,slot,f,u0,u1,floor+lo,floor+hi,d0,d1,c);

function panel(out,slot,f,points,d,c) {
  quad4(out,slot,...points.map(p=>at(f,p,d)),c);
}

function plane(out,slot,f,points,holes,d,c){
  const all=[points,...holes].flat(), starts=[];
  let size=points.length;
  for(const h of holes){starts.push(size);size+=h.length;}
  const idx=earcut(all.flat(),starts);
  for(let i=0;i<idx.length;i+=3)tri(out,slot,...idx.slice(i,i+3).map(j=>at(f,all[j],d)),c);
}

function line(out,slot,f,a,b,d,w,c){
  const s=gap(a,b),x=(a[1]-b[1])*w/(2*s),y=(b[0]-a[0])*w/(2*s);
  panel(out,slot,f,[[a[0]+x,a[1]+y],[a[0]-x,a[1]-y],[b[0]-x,b[1]-y],[b[0]+x,b[1]+y]],d,c);
}

function reveal(out,f,points,c,back=-.122){
  plane(out,'wood',f,points,[],back,night);
  for(const [a,b] of ring(points))
    quad4(out,'trim',at(f,a,.008),at(f,b,.008),at(f,b,back),at(f,a,back),c);
}

function grating(out,f,a,b,y,h,columns,rows,d,detail){
  const w=(b-a)/columns,s=(h-y)/rows;
  if(!detail) {
    for(let i=1;i<columns;i++)line(out,'trim',f,[a+i*w,y],[a+i*w,h],d,.054,pale);
    for(let j=1;j<rows;j++)line(out,'trim',f,[a,y+j*s],[b,y+j*s],d,.050,pale);
    return;
  }
  for(let i=0;i<=columns;i++)line(out,'trim',f,[a+i*w,y],[a+i*w,h],d,.047,pale);
  for(let j=0;j<=rows;j++)line(out,'trim',f,[a,y+j*s],[b,y+j*s],d,.047,pale);
  for(let i=0;i<columns;i++)for(let j=0;j<rows;j++){
    const x=a+w*(i+.5),z=y+s*(j+.5),p=w*.39,q=s*.37;
    const diamond=[[x-p,z],[x,z-q],[x+p,z],[x,z+q]];
    for(const [l,r] of ring(diamond))
      line(out,'trim',f,l,r,d+.014,.062,tint(pale,.88+rand(i+4*j)*.12));
    line(out,'trim',f,[x-p*.95,z],[x+p*.95,z],d+.021,.045,pale);
    line(out,'trim',f,[x,z+q*.96],[x,z-q*.96],d+.026,.045,pale);
    if(detail>=3){
      line(out,'trim',f,[x-p*.73,z-q*.66],[x+p*.73,z+q*.66],d-.011,.035,tint(pale,.92));
      line(out,'trim',f,[x+p*.73,z-q*.66],[x-p*.73,z+q*.66],d-.008,.035,pale);
    }
  }
}

const letters={
 A:[[[0,0],[.46,1],[.54,1],[1,0]],[[.22,.43],[.78,.43]]],
 B:[[[0,0],[0,1],[.67,1],[1,.84],[.89,.64],[.61,.53],[0,.53]],[[.61,.53],[1,.38],[.94,.15],[.68,0],[0,0]]],
 C:[[[1,.84],[.74,1],[.29,1],[0,.7],[0,.28],[.29,0],[.73,0],[1,.16]]],
 D:[[[0,0],[0,1],[.62,1],[1,.72],[1,.28],[.62,0],[0,0]]],
 E:[[[1,1],[0,1],[0,0],[1,0]],[[0,.49],[.79,.49]]],
 I:[[[.12,1],[.88,1]],[[.5,1],[.5,0]],[[.12,0],[.88,0]]],
 L:[[[0,1],[0,0],[1,0]]],
 M:[[[0,0],[0,1],[.5,.53],[1,1],[1,0]]],
 N:[[[0,0],[0,1],[1,0],[1,1]]],
 O:[[[.24,0],[0,.24],[0,.76],[.24,1],[.73,1],[1,.76],[1,.24],[.73,0],[.24,0]]],
 P:[[[0,0],[0,1],[.73,1],[1,.8],[1,.65],[.73,.48],[0,.48]]],
 Q:[[[.24,0],[0,.24],[0,.76],[.24,1],[.73,1],[1,.76],[1,.24],[.73,0],[.24,0]],[[.58,.29],[1,-.1]]],
 R:[[[0,0],[0,1],[.74,1],[1,.81],[1,.65],[.74,.49],[0,.49]],[[.58,.49],[1,0]]],
 S:[[[1,.83],[.77,1],[.24,1],[0,.77],[.11,.59],[.86,.42],[1,.24],[.74,0],[.22,0],[0,.17]]],
 T:[[[0,1],[1,1]],[[.5,1],[.5,0]]],
 U:[[[0,1],[0,.24],[.23,0],[.77,0],[1,.24],[1,1]]],
};
function lettering(out,f,text,x,y,h,d,c){
  const w=h*.65, delta=w*1.30;
  for(const [i,ch] of [...text].entries())for(const chain of letters[ch]??[]){
    for(let j=1;j<chain.length;j++){
      const tr=([u,v])=>[x+(i-(text.length-1)/2)*delta+(u-.5)*w,y+h*v];
      line(out,'metal',f,tr(chain[j-1]),tr(chain[j]),d,Math.max(.017,h*.114),c);
    }
  }
}

function mural(out,f,lo,hi,base,top,idx,detail){
  const w=hi-lo,h=top-base;
  const colors=[teal,[.158,.361,.320],[.601,.267,.103],[.631,.444,.151],[.178,.204,.305],[.489,.194,.153],mist];
  if(!detail) {
    panel(out,'lime',f,rect(lo,hi,base,top),.011,tint(teal,.59));
    return;
  }
  for(let i=0;i<(detail>=2?14:6);i++){
    const center=lo+w*(.10+.81*rand(i+idx*11)), height=base+h*(.13+.73*rand(i+3+idx));
    const rx=w*(.04+.17*rand(i+12)),ry=h*(.09+.16*rand(i+7));
    const l=Math.max(lo,center-rx),r=Math.min(hi,center+rx),a=Math.max(base,height-ry),b=Math.min(top,height+ry);
    const ring=[ [l,height],[center,a],[r,height],[center,b] ];
    plane(out,'lime',f,ring,[],.011+i*.00045,tint(colors[(i+2*idx)%colors.length],.79+.21*rand(i+2)));
  }
}

function surfaceFinish(out,f,w,detail,mark){
  if(!detail) return;
  for(let i=0;i<(detail>=2?13:5);i++){
    const u=w*(.025+.95*rand(i+39*mark)),len=.08+rand(i+33)*Math.min(1.1,w*.19);
    const hi=4.14-.30*rand(i+1),lo=hi-.05-.6*rand(i+63);
    const c=blend(chalk,grain,.10+.18*rand(i+19));
    const q=[[u,hi],[Math.min(w-.015,u+len),hi-.145],[Math.min(w-.016,u+len*.29),lo]];
    plane(out,'lime',f,q,[],.003+i*.00016,c);
  }
  if(detail>=2) for(let i=0;i<5;i++){
    const u=w*(.1+.8*rand(i+8+mark*13)), side=.10+.22*rand(i+52);
    plane(out,'concrete',f,[[u-side,.28],[u+side,.24],[u+.27*side,1.24+rand(i+79)*.5]],[],.006+i*.00017,tint(mist,.73+.17*rand(i+2)));
  }
}

function wallFinish(out,f,w,stage,mark) {
  box(out,'concrete',f,0,w,-1.05,.33,-.02,.036,earth);
  box(out,'brick',f,0,w,.23,.54,-.02,.061,tint(red,.90+.12*rand(mark)));
  box(out,'brick',f,0,w,4.04,yCap,-.01,.074,tint(red,.86+.16*rand(mark)));
  box(out,'trim',f,0,w,4.01,4.074,-.01,.084,tint(pale,.70));
  if(stage) {
    surfaceFinish(out,f,w,stage,mark);
    for(const x of [.095,w-.095])
      box(out,'trim',f,x-.089,x+.089,.29,4.30,-.025,.125,tint(chalk,.89));
  }
  if(stage>=2)for(let i=0;i<Math.round(w*1.7);i++){
    const u=w*(.02+.92*rand(i+43+mark*11)),span=.047+.151*rand(i+8);
    plane(out,'concrete',f,[[u,4.19],[Math.min(w,u+span),4.21+rand(i+1)*.12],
      [Math.min(w,u+.37*span),4.31+rand(i+2)*.085]],[],.079+i*.00012,tint(sand,.74+rand(i+75)*.21));
  }
}

function opening(out,f,p,stage,back=-.112){
  if(stage>=2)reveal(out,f,p,tint(mist,.90),back);
  else plane(out,'wood',f,p,[],.010,deep);
}

function ventWall(out,f,w,stage,mark,wide){
  const x=[w*.29,w*.69];
  const screens=(wide?x:[x[0]]).map(q=>rect(q-.59,q+.59,1.08,2.45));
  const holes=[...screens,...x.map(q=>rect(q-.122,q+.122,3.25,3.51))];
  plane(out,'lime',f,rect(0,w,yFloor,yTop),stage>=2?holes:[],0,tint(chalk,.89+.11*rand(mark)));
  for(const [i,p] of holes.entries()){
    opening(out,f,p,stage);
    if(i<screens.length) {
      const [[a,y],[b],,[,h]]=p;
      grating(out,f,a+.033,b-.033,y+.04,h-.04,2,4,stage>=2?-.014:.024,stage);
    }
  }
  wallFinish(out,f,w,stage,mark);
  if(wide)mural(out,f,w*.09,w*.89,.40,.96,mark,stage);
}

function frontWall(out,f,w,stage){
  const cx=w*.50, dw=2.87, dr=[cx-dw/2,cx+dw/2], door=rect(...dr,.62,2.89);
  const widths=[2.0,1.68,2.05,1.61];
  const centers=[.151,.326,.688,.892].map(x=>x*w);
  const windows=centers.map((x,i)=>rect(x-widths[i]/2,x+widths[i]/2,1.18,2.64));
  const vents=[.081,.161,.239,.319,.395,.612,.693,.776,.855,.933].map(p=>rect(w*p-.119,w*p+.119,3.27,3.51));
  const holes=[door,...windows,...vents];
  plane(out,'lime',f,rect(0,w,yFloor,yTop),stage>=2?holes:[],0,chalk);
  wallFinish(out,f,w,stage,9);
  for(const p of holes) opening(out,f,p,stage,p===door?-.215:-.148);
  for(const [[a,y],[b],,[,h]] of windows)
    grating(out,f,a+.037,b-.038,y+.044,h-.045,3,4,stage>=2?-.014:.026,stage);
  for(const x of [cx-1.79,cx+1.79]) {
    box(out,'trim',f,x-.096,x+.096,.45,4.28,-.012,.15,tint(pale,.91));
    box(out,'trim',f,x-.222,x+.222,3.83,4.29,.03,.189,pale);
  }
  const sign=[cx-1.66,cx+1.66];
  box(out,'trim',f,...sign,3.10,3.87,.022,.169,tint(chalk,1.02));
  if(stage){
    lettering(out,f,'MAISON DES ARTISTES',cx,3.572,.166,.178,red);
    lettering(out,f,'PLASTICIENS DE BASSAM',cx,3.284,.151,.180,ink);
  }
  box(out,'wood',f,...dr,2.68,2.91,-.032,.053,tint(chalk,.9));
  for(const side of [-1,1]){
    const x=cx+side*(dw/2+.275),lo=x-.237,hi=x+.237;
    box(out,'wood',f,lo,hi,.61,2.65,-.029,.119,tint(chalk,.96));
    if(stage)for(const y of [.82,1.65,2.23])
      line(out,'metal',f,[lo+.087,y],[hi-.07,y+.03],.133,.026,mist);
  }
  for(let i=0;i<4;i++){
    const lo=dr[0]-.69+i*.089, hi=dr[1]+.69-i*.089;
    box(out,'concrete',f,lo,hi,-.59,.156+.152*i,-.027,1.15-i*.279,tint(sand,.79+.04*i));
  }
  for(const [i,[a,b]] of [[.06,.398],[.618,.963]].entries()){
    mural(out,f,a*w,b*w,.50,1.17,i+6,stage);
    if(stage>=2)mural(out,f,i===0?b*w-.65:a*w+.35,i===0?b*w-.075:a*w+.87,1.21,2.81,i+4,stage);
  }
}

function flatRoof(out,stage){
  const ix=earcut(plan.flat());
  const y=4.148;
  for(let i=0;i<ix.length;i+=3){
    const p=ix.slice(i,i+3).map(j=>P(...plan[j],y));
    tri(out,'concrete',...p,tint(grain,.91+.10*rand(i+8)));
    tri(out,'concrete',...p.toReversed().map(([x,y,z])=>[x,y-.24,z]),tint(grain,.83));
  }
  for(const [a,b] of ring(plan)){
    const f=face(b,a),w=gap(a,b);
    box(out,'brick',f,0,w,4.115,yCap,-.057,.086,tint(red,.96));
    const c=blend(a,b,.5);
    if(stage>=2&&w>10){
      const lo=[blend(a,c,.12),blend(a,c,.79),blend(a,c,.78).map((r,j)=>r+[-.15,.39][j])];
      const p=lo.map(q=>P(...q,4.156));
      const [p0,p1,p2]=p;
      const up=(p1[2]-p0[2])*(p2[0]-p0[0])-(p1[0]-p0[0])*(p2[2]-p0[2]);
      tri(out,'concrete',...(up>0?p:p.toReversed()),tint(grain,.75));
    }
  }
}

function build(out,stage){
  for(const [i,[a,b]] of ring(plan).entries()){
    const f=face(b,a),w=gap(a,b);
    if(i===1)frontWall(out,f,w,stage);
    else if(i===0||i===3||i===4||i===7)ventWall(out,f,w,stage,i,w>8&&i!==7);
    else {
      plane(out,'lime',f,rect(0,w,yFloor,yTop),[],0,tint(chalk,.84+.17*rand(i)));
      wallFinish(out,f,w,stage,i);
    }
  }
  flatRoof(out,stage);
}

export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
export const buildMaster=buildCloseup;


import fit from './exterior-fit.json' with {type:'json'};
import {facade,fbox,quad4,tri,rgb} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces={
 lime:{slot:'wall',graph:'plaster_lime',roughness:.89},
 cream:{slot:'trim',graph:'stone_limestone',roughness:.86},
 clay:{slot:'roof',graph:'clay_fired',roughness:.88},
 wood:{slot:'door',graph:'wood_vertical',roughness:.84},
 iron:{slot:'trim',graph:'metal_painted',roughness:.77},
 art:{slot:'wall',localRef:'palette:#ffffff',roughness:.89},
};
const c={
 ochre:rgb('ddad42'), darker:rgb('c79536'), light:rgb('e0b24b'), cream:rgb('eee0c5'),
 sill:rgb('d8c5a2'), plinth:rgb('ad946a'), roof:rgb('a8553b'), hip:rgb('a34b36'),
 wood:rgb('4a392c'), frame:rgb('695142'), iron:rgb('2d322c'), bars:rgb('414439'),
 teal:rgb('548582'), blue:rgb('537888'), red:rgb('a9493f'), gold:rgb('dba63d'),
 green:rgb('657754'), sand:rgb('c1b39a'), courtyard:rgb('c2ae8c'),
};
const {outline,court,bottom,eave,height}=fit.shell;
const point=([x,z],y)=>[x,y,z];

function strip(out,material,f,u0,u1,y0,y1,z,colour){
 quad4(out,material,f.P(u0,y0,z),f.P(u1,y0,z),f.P(u1,y1,z),f.P(u0,y1,z),colour);
}
function surround(out,f,x,yTop,yBottom,bay,level,door=false){
 const l=x-bay/2,r=x+bay/2,face=.06;
 strip(out,'wood',f,l,r,yBottom,yTop,face,c.wood);
 const rim=level?.16:.11;
 strip(out,'cream',f,l-rim,l,yBottom,yTop,face+.039,c.cream);
 strip(out,'cream',f,r,r+rim,yBottom,yTop,face+.039,c.cream);
 strip(out,'cream',f,l-rim,r+rim,yTop,yTop+rim,face+.045,c.cream);
 fbox(out,'cream',f,l-rim-.04,r+rim+.04,yBottom-.08,yBottom,.014,.14,c.sill);
 if(level>0){
  fbox(out,'cream',f,l-rim-.06,r+rim+.06,yTop+rim,yTop+rim+.08,.04,.14,c.cream);
  if(door){
   strip(out,'wood',f,x-.04,x+.04,yBottom+.06,yTop-.04,.081,c.frame);
   if(level>1)for(const u of [x-.18,x+.14])strip(out,'iron',f,u,u+.032,yBottom+.81,yBottom+1.18,.094,c.bars);
  }else{
   const count=level>1?6:3;
   for(let i=1;i<=count;i++){
    const u=l+(r-l)*i/(count+1);
    strip(out,'iron',f,u-.015,u+.015,yBottom+.05,yTop-.03,.083,c.iron);
   }
   strip(out,'iron',f,l+.02,r-.02,(yBottom+yTop)/2-.015,(yBottom+yTop)/2+.015,.087,c.bars);
  }
 }
}
function pilaster(out,f,u,low,high,level){
 fbox(out,'cream',f,u-.12,u+.12,low,high,.009,.106,c.cream);
 if(level>1){
  fbox(out,'cream',f,u-.18,u+.18,high-.23,high-.055,.03,.143,c.cream);
  fbox(out,'cream',f,u-.16,u+.16,low,low+.18,.027,.143,c.sill);
 }
}
function mural(out,f,len,level){
 const u0=len*.19,u1=len*.65,y0=.41,y1=2.77;
 strip(out,'art',f,u0,u1,y0,y1,.04,c.sand);
 const hues=[c.teal,c.blue,c.red,c.gold,c.green,c.blue];
 const count=[6,6,9,12][level];
 const y=(n)=>y0+(.71+.19*(n%3));
 for(let i=0;i<count;i++){
  const l=u0+(i+.07)*(u1-u0)/count,r=u0+(i+.96)*(u1-u0)/count;
  const m=(l+r)/2;
  tri(out,'art',f.P(l,y0+.07,.054),f.P(r,y0+.07,.054),f.P(m,y(i)+.34,.054),hues[i%hues.length]);
  quad4(out,'art',f.P(l+.11,y(i)+.08,.055),f.P(r-.09,y(i)+.28,.055),
   f.P(r-.03,y(i)+.66,.055),f.P(l+.06,y(i)+.49,.055),hues[(i+3)%hues.length]);
 }
}
function building(out,level){
 const wallLow=-.31;
 for(const [i,a] of outline.entries()){
  const b=outline[(i+1)%outline.length];
  const dir=[a[0]-b[0],a[1]-b[1]],f=facade(b,dir),length=Math.hypot(...dir);
  quad4(out,'cream',point(b,bottom),point(a,bottom),point(a,wallLow),point(b,wallLow),c.plinth);
  quad4(out,'lime',point(b,wallLow),point(a,wallLow),point(a,eave),point(b,eave),i===3?c.darker:c.ochre);
  if(length<.6)continue;
  fbox(out,'cream',f,0,length,3.73,4.15,-.04,i===0?.023:.084,c.cream);
  if(level&&i!==0)strip(out,'cream',f,.017,length-.017,.04,.18,.057,c.sill);
  if(i===2){
   mural(out,f,length,level);
   for(const u of [length*.13,length*.83])surround(out,f,u,2.95,.75,1.09,level);
  }
  if(i===3&&level)for(const u of [length*.29,length*.69])surround(out,f,u,2.92,.83,1.13,level);
 }
 for(const [i,a] of court.entries()){
  const b=court[(i+1)%court.length],f=facade(b,[a[0]-b[0],a[1]-b[1]]);
  quad4(out,'lime',point(b,bottom),point(a,bottom),point(a,eave),point(b,eave),c.light);
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  if(level){
   surround(out,f,length*.31,2.91,.38,1.14,level);
   surround(out,f,length*.69,2.91,.38,1.14,level);
  }
 }
}
function frontage(out,level){
 const {centre,face,threshold}=fit.entry;
 const f=facade([0,face],[1,0]);
 for(const x of [-17.24,-14.08,-5.84,-3.99])surround(out,f,x,3.03,.82,1.04,level);
 for(const x of [-18.74,-15.78,-12.39,-7.87,-2.90])pilaster(out,f,x,-.07,3.82,level);
 surround(out,f,centre,3.22,threshold,1.73,level,true);
 fbox(out,'cream',f,centre-1.47,centre+1.47,3.46,3.82,.02,.14,c.cream);
 strip(out,'wood',f,centre-1.15,centre+1.15,3.56,3.72,.149,c.wood);
 if(level>1){
  const positions=[-.78,-.62,-.47,-.31,-.03,.14,.39,.60,.80];
  for(const x of positions)strip(out,'cream',f,centre+x,centre+x+.052,3.60,3.678,.150,c.cream);
 }
 if(level===3){
  for(const x of [centre-.52,centre+.52]){
   for(const y of [threshold+.42,threshold+1.48,threshold+2.44]){
    strip(out,'wood',f,x-.23,x+.23,y,y+.02,.103,c.frame);
   }
  }
 }
}
function roofFace(out,role,a,b,d,colour){
 if((b[2]-a[2])*(d[0]-a[0])-(b[0]-a[0])*(d[2]-a[2])<0)tri(out,role,d,b,a,colour);
 else tri(out,role,a,b,d,colour);
}
/** One tiled slope from the eave line e0-e1 up to the ridge line r0-r1, with raised rows of cover tiles. */
function slope(out,e0,e1,r0,r1,rows){
 const faces=[[e0,e1,r1],[e0,r1,r0]];
 for(const [p,q,r] of faces)roofFace(out,'clay',p,q,r,c.roof);
 if(!rows)return;
 // Rows run straight down from the ridge: narrow strips across the eave line, cut out of the two faces.
 const long=Math.hypot(e1[0]-e0[0],e1[2]-e0[2]),step=long/rows;
 const along=(p)=>((p[0]-e0[0])*(e1[0]-e0[0])+(p[2]-e0[2])*(e1[2]-e0[2]))/long;
 const reach=[e0,e1,r0,r1].map(along);
 const cut=(ring,limit,sign)=>ring.flatMap((p,i)=>{
  const q=ring[(i+1)%ring.length],u=sign*(along(p)-limit),v=sign*(along(q)-limit);
  const edge=u*v<0?[p.map((n,k)=>n+(q[k]-n)*u/(u-v))]:[];
  return u>=0?[p,...edge]:edge;
 });
 for(let i=Math.ceil(Math.min(...reach)/step);i*step<Math.max(...reach);i++){
  if(i===0||i===rows)continue;
  for(const face of faces){
   const strip=cut(cut(face,i*step-.08,1),i*step+.08,-1).map(([x,y,z])=>[x,y+.035,z]);
   for(let k=1;k<strip.length-1;k++)roofFace(out,'clay',strip[0],strip[k],strip[k+1],i%4===0?c.hip:c.roof);
  }
 }
}
function roof(out,level){
 const n=(rows)=>level?Math.round(rows*[0,.5,1,1.3][level]):0;
 // Front range: a hipped roof along the street, a little higher than the wings.
 const back=court[1][1],side=(p,q,z)=>p[0]+(q[0]-p[0])*(z-p[1])/(q[1]-p[1]);
 const left=(z)=>side(outline[2],outline[3],z),right=(z)=>side(outline[1],outline[0],z);
 const frontLeft=[-19.33,eave,14.33],frontRight=[-2.55,eave,14.33];
 const rearLeft=[left(back),eave,back],rearRight=[right(back),eave,back];
 const ridgeLeft=[-16.72,height,10.31],ridgeRight=[-4.45,height,10.31];
 slope(out,frontLeft,frontRight,ridgeLeft,ridgeRight,n(26));
 slope(out,rearLeft,rearRight,ridgeLeft,ridgeRight,n(26));
 roofFace(out,'clay',frontLeft,ridgeLeft,rearLeft,c.roof);
 roofFace(out,'clay',frontRight,rearRight,ridgeRight,c.roof);
 // Three lower wings round the patio. Their ridges run into the back slope of the front range.
 const wing=5.5,join=back+(10.31-back)*(wing-eave)/(height-eave);
 const L1=[(left(join)+court[1][0])/2,wing,join],L2=[-13.05,wing,-4.4];
 const R1=[(right(join)+court[2][0])/2,wing,join],R2=[-3.3,wing,-4];
 const at=(p)=>point(p,eave);
 slope(out,at(outline[3]),[left(join),eave,join],L2,L1,n(26));
 slope(out,at(court[0]),at(court[1]),L2,L1,n(9));
 slope(out,at(outline[0]),[right(join),eave,join],R2,R1,n(20));
 slope(out,at(court[3]),at(court[2]),R2,R1,n(9));
 slope(out,at(outline[3]),at(outline[4]),L2,R2,n(20));
 slope(out,at(court[0]),at(court[3]),L2,R2,n(8));
 roofFace(out,'clay',at(outline[4]),at(outline[5]),R2,c.roof);
 roofFace(out,'clay',at(outline[5]),at(outline[0]),R2,c.roof);
 if(!level)return;
 // Ridge tiles.
 for(const [p,q] of [[ridgeLeft,ridgeRight],[L1,L2],[L2,R2],[R2,R1]]){
  const h=Math.hypot(q[0]-p[0],q[2]-p[2]),u=[-(q[2]-p[2])/h*.16,(q[0]-p[0])/h*.16];
  const top=(a)=>[a[0],a[1]+.12,a[2]],foot=(a,s)=>[a[0]+u[0]*s,a[1]-.03,a[2]+u[1]*s];
  for(const s of [-1,1]){
   roofFace(out,'clay',foot(p,s),foot(q,s),top(q),c.hip);
   roofFace(out,'clay',foot(p,s),top(q),top(p),c.hip);
  }
 }
}
function approach(out){
 const {sidewalk,threshold,face}=fit.entry;
 const p=sidewalk.map(([x,z,y])=>[x,y-.016,z]);
 const q=sidewalk.map(([x])=>[x,threshold,face+.055]);
 for(let i=1;i<p.length;i++)quad4(out,'cream',q[i],q[i-1],p[i-1],p[i],c.courtyard);
 for(const i of [0,2]){
  const [a,b]=[q[i],p[i]];
  const points=[[a[0],a[1]-.48,a[2]],[b[0],b[1]-.48,b[2]],b,a];
  quad4(out,'cream',...(i===0?points.toReversed():points),c.plinth);
 }
}
function house(out,level){
 building(out,level);
 frontage(out,level);
 roof(out,level);
 approach(out);
}
export const buildSkyline=out=>house(out,0);
export const buildDistrict=out=>house(out,1);
export const buildStreet=out=>house(out,2);
export const buildCloseup=out=>house(out,3);

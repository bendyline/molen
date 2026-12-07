/** CEC Palace: retained block, paired-column entrance, glazed central dome and four pavilions. */
import {abox,fbox,quad4,rgb,tri,wallFace} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {domes,entryGrade,height,outer,portalIndex,roofParts,roofs,thresholds,walls} from './retained-plan.mjs';

export const surfaces={
  stone:{slot:'wall',graph:'stone_limestone',roughness:.88},
  footing:{slot:'foundation',graph:'concrete_plain',roughness:.92},
  ornament:{slot:'trim',graph:'stone_limestone_weathered',roughness:.84},
  roof:{slot:'roof',graph:'metal_standing_seam',roughness:.69,metallic:.18},
  ribs:{slot:'trim',graph:'metal_painted',roughness:.63,metallic:.30},
  glass:{slot:'window',localRef:'palette:#ffffff',roughness:.36,metallic:.29},
};
const stone=rgb('c9bcaa'), pale=rgb('d8cbb7'), shade=rgb('b5a991'), base=rgb('ab9e89');
const moulding=rgb('d8c8b1'), carving=rgb('bbab90'), pediment=rgb('cebea6'), shadow=rgb('867d6c');
const pane=rgb('526365'), wood=rgb('4e4f46'), frame=rgb('727167'), rib=rgb('728284');
const roof=rgb('878a81'), roofMain=rgb('758889'), flanks=['787f7a','838783','777e78','8a8d84'].map(rgb);
const glazed=['667d82','708b90','687f88','6a8186','788f91','718590'].map(rgb);
const axis=wallFace(outer[portalIndex],outer[(portalIndex+1)%outer.length]);
const P=([x,z],y)=>[x,y,z];
function panel(out,F,s,a,b,lo,hi,d,c){
  if(b-a<=.009||hi-lo<=.009)return;
  quad4(out,s,F.P(a,lo,d),F.P(b,lo,d),F.P(b,hi,d),F.P(a,hi,d),c);
}

function window(out,F,mid,y,b,w,arched,tier) {
  const a=mid-w*.5,c=mid+w*.5;
  if(arched) {
    const slices=tier>=2?10:6, spring=b-.67;
    panel(out,F,'glass',a,c,y,spring,.044,pane);
    for(let i=0;i<slices;i++){
      const phi=Math.PI*i/slices,theta=Math.PI*(i+1)/slices;
      const x=mid-w*.5*Math.cos(phi),X=mid-w*.5*Math.cos(theta);
      tri(out,'glass',F.P(mid,spring,.044),F.P(X,spring+.67*Math.sin(theta),.044),F.P(x,spring+.67*Math.sin(phi),.044),pane);
      const r=w*.5+.13;
      quad4(out,'ornament',F.P(x,spring+.67*Math.sin(phi),.065),F.P(X,spring+.67*Math.sin(theta),.065),
        F.P(mid-r*Math.cos(theta),spring+.82*Math.sin(theta),.065),F.P(mid-r*Math.cos(phi),spring+.82*Math.sin(phi),.065),moulding);
    }
    panel(out,F,'ornament',a-.13,a,y,spring,.066,moulding);
    panel(out,F,'ornament',c,c+.13,y,spring,.066,moulding);
  } else {
    panel(out,F,'ornament',a-.105,c+.105,y-.08,b+.08,.039,carving);
    panel(out,F,'glass',a,c,y,b,.054,pane);
  }
  if(tier>=1)panel(out,F,'ornament',a-.17,c+.17,y-.126,y+.012,.075,pale);
  if(tier>=2){
    panel(out,F,'ribs',mid-.035,mid+.035,y,b-(arched?.37:0),.077,frame);
    panel(out,F,'ribs',a,c,y+(b-y)*.47,y+(b-y)*.47+.045,.078,frame);
  }
}
function facades(out,tier){
  for(const {i,samples:original} of walls){
    const F=wallFace(outer[i],outer[(i+1)%outer.length]);
    const samples=tier===0?original.filter((_,j)=>j===0||j===original.length-1||j%3===0):original;
    for(let j=0;j<samples.length-1;j++){
      const a=samples[j],b=samples[j+1];
      if(b.u-a.u<.009)continue;
      const pa=a.grade+.66,pb=b.grade+.66;
      if(i===portalIndex)continue;
      if(tier>0)quad4(out,'footing',F.P(a.u,a.grade-.53,0),F.P(b.u,b.grade-.53,0),F.P(b.u,pb,0),F.P(a.u,pa,0),base);
      quad4(out,'stone',F.P(a.u,tier===0?a.grade-.53:pa,0),F.P(b.u,tier===0?b.grade-.53:pb,0),F.P(b.u,height.cornice,0),F.P(a.u,height.cornice,0),i%5===1?pale:stone);
      if(tier>0)quad4(out,'ornament',F.P(a.u,pa-.06,.043),F.P(b.u,pb-.06,.043),F.P(b.u,pb+.08,.043),F.P(a.u,pa+.08,.043),shade);
    }
    if(i===portalIndex)continue;
    panel(out,F,'ornament',0,F.length,16.92,17.49,.083,pale);
    if(tier>0){
      panel(out,F,'ornament',0,F.length,16.74,16.90,.047,shade);
      panel(out,F,'stone',0,F.length,height.cornice,height.parapet,.013,moulding);
    }
    if(tier>0)panel(out,F,'ornament',0,F.length,7.12,7.39,.058,carving);
    if(tier===0){
      if(F.length>5.9){
        const m=F.length*.5;
        panel(out,F,'glass',m-.65,m+.65,8.48,13.85,.045,pane);
      }
      continue;
    }
    if(F.length<2.95)continue;
    const N=Math.max(1,Math.round(F.length/(tier===1?5.5:3.66))),w=Math.min(1.65,F.length/N*.56);
    for(let j=0;j<N;j++){
      const u=(j+.5)*F.length/N;
      const g=original.reduce((a,b)=>Math.abs(a.u-u)<Math.abs(b.u-u)?a:b).grade;
      const mainY=Math.max(1.58,g+.98);
      const mainH=Math.min(6.34,mainY+2.88);
      if(tier>0||F.normal[1]>.93)window(out,F,u,mainY,mainH,w*.83,false,tier);
      window(out,F,u,8.48,14.67,w,true,tier);
      if(tier>=1){
        const v=j*F.length/N+.09;
        const end=Math.min(v+.31,F.length-.012);
        panel(out,F,'ornament',v,end,7.68,16.62,.066,moulding);
        if(tier>=2){
          panel(out,F,'ornament',v-.065,end+.065,7.51,7.77,.075,shadow);
          panel(out,F,'ornament',v-.063,end+.063,16.35,16.56,.083,pale);
        }
      }
      if(tier>=2&&g<-2.4){
        window(out,F,u,g+1.15,g+2.30,w*.76,false,tier);
      }
    }
  }
}

function barrelPoint(F,at,r,n,j,y,splay=0){
  const t=(j/n)*2*Math.PI;
  return F.P(at+r*Math.cos(t),y,splay+r*Math.sin(t));
}
function column(out,F,u,tier){
  const n=[6,9,13,16][tier],g=entryGrade;
  fbox(out,'footing',F,u-.57,u+.57,-.82,g+.18,-.96,.049,shade,{bottom:false});
  fbox(out,'ornament',F,u-.535,u+.535,g+.17,g+.44,-.89,.041,moulding);
  if(tier===0){
    fbox(out,'ornament',F,u-.36,u+.36,g+.44,11.47,-.83,-.12,moulding);
    fbox(out,'ornament',F,u-.53,u+.53,11.43,11.73,-.92,.046,pale);
    return;
  }
  const rings=[[g+.40,.46],[g+.64,.40],[10.79,.335],[11.24,.395],[11.48,.514]];
  for(let i=0;i<rings.length-1;i++){
    const [alt,r]=rings[i],[ALT,R]=rings[i+1];
    for(let j=0;j<n;j++){
      quad4(out,'ornament',barrelPoint(F,u,r,n,j+1,alt,-.48),barrelPoint(F,u,r,n,j,alt,-.48),
        barrelPoint(F,u,R,n,j,ALT,-.48),barrelPoint(F,u,R,n,j+1,ALT,-.48),j%4===1?carving:moulding);
    }
  }
  fbox(out,'ornament',F,u-.54,u+.54,11.46,11.73,-1.01,.07,pale);
}
function monumentalPortal(out,tier){
  const F=axis,L=F.length,m=L*.5;
  const floor=entryGrade,inner=4.08,outerArc=5.42,spring=11.64,rise=4.90,depth=-1.35;
  panel(out,F,'stone',0,m-outerArc,-.32,17.49,0,stone);
  panel(out,F,'stone',m+outerArc,L,-.32,17.49,0,stone);
  panel(out,F,'ornament',0,L,17.09,17.49,.048,pale);
  panel(out,F,'ornament',0,L,11.23,11.47,.064,moulding);
  panel(out,F,'glass',m-inner,m+inner,floor,spring,depth,pane);
  const N=[9,14,18,24][tier];
  const shape=Array.from({length:N+1},(_,j)=>{
    const angle=Math.PI*j/N;
    return [m-Math.cos(angle)*inner,spring+Math.sin(angle)*rise];
  });
  for(let i=0;i<N;i++){
    const [x,y]=shape[i],[X,Y]=shape[i+1];
    if(i!==N-1)tri(out,'glass',F.P(x,spring,depth),F.P(X,spring,depth),F.P(X,Y,depth),pane);
    if(i!==0)tri(out,'glass',F.P(x,spring,depth),F.P(X,Y,depth),F.P(x,y,depth),pane);
    quad4(out,'ornament',F.P(x,y,0),F.P(X,Y,0),F.P(X,17.06,0),F.P(x,17.06,0),carving);
    quad4(out,'ornament',F.P(X,Y,0),F.P(x,y,0),F.P(x,y,depth),F.P(X,Y,depth),shade);
  }
  panel(out,F,'stone',m-outerArc,m-inner,floor,17.49,0,stone);
  panel(out,F,'stone',m+inner,m+outerArc,floor,17.49,0,stone);
  quad4(out,'ornament',F.P(m-inner,floor,0),F.P(m-inner,floor,depth),F.P(m-inner,spring,depth),F.P(m-inner,spring,0),carving);
  quad4(out,'ornament',F.P(m+inner,floor,depth),F.P(m+inner,floor,0),F.P(m+inner,spring,0),F.P(m+inner,spring,depth),carving);
  for(const u of [m-5.75,m-4.42,m+4.42,m+5.75])column(out,F,u,tier);
  fbox(out,'ribs',F,m-1.38,m+1.38,floor,3.92,depth+.013,depth+.047,wood);
  panel(out,F,'ribs',m-.038,m+.038,floor,3.94,depth+.066,frame);
  for(const offset of [-.44,.15])panel(out,F,'ornament',m+offset,m+offset+.27,floor+1.05,floor+1.11,depth+.079,moulding);
  if(tier>0){
    for(let j=-3;j<=3;j++)
      panel(out,F,'ribs',m+j-0.031,m+j+.031,3.94,spring+rise*Math.sqrt(1-(j/inner)*(j/inner))-.08,depth+.03,frame);
    for(const y of [4.62,6.26,8.05,9.69,11.06,12.46]){
      const w=y<=spring?inner:inner*Math.sqrt(1-((y-spring)/rise)*((y-spring)/rise));
      panel(out,F,'ribs',m-w,m+w,y,y+.052,depth+.042,frame);
    }
  }
  const steps=[2,4,7,7][tier];
  for(let j=0;j<thresholds.length-1;j++){
    const left=thresholds[j],right=thresholds[j+1],a=m+left.u,b=m+right.u;
    for(let i=0;i<steps;i++){
      const t=i/steps,T=(i+1)/steps,d=-.078-1.15*t,D=-.078-1.15*T;
      const y=left.grade+(floor-left.grade)*t,Y=right.grade+(floor-right.grade)*t;
      const A=left.grade+(floor-left.grade)*T,B=right.grade+(floor-right.grade)*T;
      quad4(out,'ornament',F.P(a,y-(i===0?.09:0),d),F.P(b,Y-(i===0?.09:0),d),F.P(b,B,d),F.P(a,A,d),shade);
      quad4(out,'stone',F.P(a,A,d),F.P(b,B,d),F.P(b,B,D),F.P(a,A,D),pale);
    }
  }
  quad4(out,'stone',F.P(m-4.15,floor,-1.228),F.P(m+4.15,floor,-1.228),
    F.P(m+4.15,floor,depth),F.P(m-4.15,floor,depth),pale);
  for(let j=0;j<N;j++){
    const a=j/N*2*Math.PI,b=(j+1)/N*2*Math.PI;
    tri(out,'ornament',F.P(m,16.43,.083),F.P(m+.59*Math.cos(a),16.43+.59*Math.sin(a),.084),
      F.P(m+.59*Math.cos(b),16.43+.59*Math.sin(b),.084),moulding);
  }
}

function domePoint(d,angle,y,radius){
  const soft=d.name==='central'?1:.66;
  const x=Math.cos(angle),z=Math.sin(angle);
  return [d.center[0]+Math.sign(x)*Math.pow(Math.abs(x),soft)*d.rx*radius,y,
    d.center[1]+Math.sign(z)*Math.pow(Math.abs(z),soft)*d.rz*radius];
}
function domeSurface(out,d,rings,n,s,colors){
  for(let i=0;i<rings.length-1;i++){
    const [h,r]=rings[i],[H,R]=rings[i+1];
    for(let j=0;j<n;j++){
      const a=2*Math.PI*j/n,b=2*Math.PI*(j+1)/n;
      quad4(out,s,domePoint(d,b,h,r),domePoint(d,a,h,r),domePoint(d,a,H,R),domePoint(d,b,H,R),colors[(i+j)%colors.length]);
    }
  }
}
function domedRoof(out,d,tier){
  const major=d.name==='central';
  const n=major?[0,12,24,32][tier]:[0,7,14,20][tier];
  const scale=d.top-d.drum;
  const y=t=>d.drum+scale*t;
  const baseR=major?.98:.97;
  if(tier===0){
    const sides=major?8:5;
    domeSurface(out,d,[[d.floor,baseR],[y(0),1]],sides,'ornament',[shade,pale]);
    domeSurface(out,d,[[y(0),1],[y(.34),.912],[y(.56),.65],[y(.732),.206]],sides,major?'glass':'roof',major?glazed:flanks);
    domeSurface(out,d,[[y(.732),.206],[y(.865),.194],[y(.94),.092],[y(.982),.025]],sides,'roof',[roof,roofMain]);
    for(let j=0;j<sides;j++){
      const a=2*Math.PI*j/sides,b=2*Math.PI*(j+1)/sides;
      tri(out,'ribs',domePoint(d,b,y(.982),.025),domePoint(d,a,y(.982),.025),[d.center[0],d.top,d.center[1]],roofMain);
    }
    return;
  }
  domeSurface(out,d,[[d.floor,baseR],[d.drum-.36,baseR],[d.drum,1.006]],n,'ornament',[shade,pale,moulding]);
  const shell=tier===1?
    [[y(0),1.006],[y(.26),.948],[y(.50),.733],[y(.68),.31],[y(.732),.207]]:
    [[y(0),1.006],[y(.10),.995],[y(.26),.948],[y(.41),.844],[y(.53),.681],[y(.63),.456],[y(.70),.265],[y(.732),.207]];
  domeSurface(out,d,shell,n,major?'glass':'roof',major?glazed:flanks);
  if(tier>=2){
    for(let j=0;j<n;j++){
      const a=2*Math.PI*j/n,w=major?.010:.013;
      for(let i=0;i<shell.length-1;i++){
        const [h,r]=shell[i],[H,R]=shell[i+1];
        quad4(out,'ribs',domePoint(d,a+w,h,r+.003),domePoint(d,a-w,h,r+.003),
          domePoint(d,a-w,H,R+.003),domePoint(d,a+w,H,R+.003),rib);
      }
    }
  }
  domeSurface(out,d,[[y(.732),.208],[y(.757),.216],[y(.797),.188],[y(.867),.188]],n,'ornament',[shade,moulding]);
  domeSurface(out,d,[[y(.867),.189],[y(.887),.193],[y(.943),.094],[y(.951),.046],[y(.982),.023]],n,'roof',[roofMain,roof]);
  for(let j=0;j<n;j++){
    const a=2*Math.PI*j/n,b=2*Math.PI*(j+1)/n;
    tri(out,'ribs',domePoint(d,b,y(.982),.024),domePoint(d,a,y(.982),.024),[d.center[0],d.top,d.center[1]],roofMain);
  }
}

function roofsAndPavilions(out,tier){
  for(const triangle of roofs[tier])tri(out,'roof',...triangle.map(p=>P(p,height.cornice)),roof);
  for(const {box,ridge} of Object.values(roofParts)){
    const [a,b,c,d]=box, y=height.cornice;
    const along=c-a>d-b,mid=along?(b+d)*.5:(a+c)*.5;
    const r=along?[[a+2,ridge,mid],[c-2,ridge,mid]]:[[mid,ridge,b+2],[mid,ridge,d-2]];
    const A=[a,y,b],B=[c,y,b],C=[c,y,d],D=[a,y,d];
    if(along){
      quad4(out,'roof',B,A,r[0],r[1],roof);
      quad4(out,'roof',D,C,r[1],r[0],roof);
      tri(out,'roof',A,D,r[0],roof);
      tri(out,'roof',C,B,r[1],roof);
    } else {
      quad4(out,'roof',A,D,r[1],r[0],roof);
      quad4(out,'roof',C,B,r[0],r[1],roof);
      tri(out,'roof',B,A,r[0],roof);
      tri(out,'roof',D,C,r[1],roof);
    }
  }
  for(const d of domes){
    if(d.name==='central'){
      abox(out,'ornament',[d.center[0]-8.42,height.cornice,d.center[1]-8.40],
        [d.center[0]+8.42,d.floor,d.center[1]+8.40],stone,{bottom:false});
    } else {
      const [x,z]=d.center,w=d.rx*.845,q=d.rz*.845;
      abox(out,'stone',[x-w,height.cornice,z-q],[x+w,d.floor+.85,z+q],pediment,{bottom:false});
      if(d.center[1]>-5){
        tri(out,'ornament',[x-w,d.floor+.55,z+q+.015],[x+w,d.floor+.55,z+q+.015],
          [x,d.floor+2.58,z+q+.015],pale);
      }
      if(tier>0)abox(out,'ornament',[x-w-.11,d.floor+.65,z-q-.10],
        [x+w+.11,d.floor+.84,z+q+.10],pale,{bottom:false});
    }
    domedRoof(out,d,tier);
  }
}

function build(out,tier){
  facades(out,tier);
  monumentalPortal(out,tier);
  roofsAndPavilions(out,tier);
}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildMaster=out=>build(out,3);

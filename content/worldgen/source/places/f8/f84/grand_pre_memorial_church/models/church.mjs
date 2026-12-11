import {beam,loft} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {box} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import {rgb} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {face,edge,cap} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with {type:'json'};

export const surfaces={wall:{slot:'wall',graph:'stone_drywall',roughness:.95},stone:{slot:'wall',graph:'stone_sandstone_raw',roughness:.95},roof:{slot:'roof',graph:'slate',roughness:.85},red:{slot:'trim',graph:'wood_plain',roughness:.76},white:{slot:'trim',graph:'wood_plain',roughness:.76},wood:{slot:'door',graph:'wood_plain',roughness:.72},metal:{slot:'trim',graph:'metal_painted',roughness:.62,metallic:.3},glass:{slot:'window',localRef:'local:grand-pre-dark-glazing',roughness:.29,metallic:.1},steps:{slot:'foundation',graph:'stone_limestone_raw',roughness:.9}};
const col={wall:rgb('b7b3a6'),stone:rgb('a29382'),roof:rgb('717a7d'),red:rgb('793b36'),white:rgb('dedfd3'),wood:rgb('b18548'),metal:rgb('535b59'),glass:rgb('36464a'),steps:rgb('b4b3a6')};
const stoneColors=['aaa59a','978f86','b5afa1','9f9992','a4a69e','969896','b7b1a4','ab9990'].map(rgb);
const noise=(a,b)=>{let h=(Math.imul(a+31,73856093)^Math.imul(b+73,19349663))>>>0;h=Math.imul(h^(h>>>16),0x21f0aaad);return ((h^(h>>>15))>>>0)/4294967295;};
const W=site.width/2,Z=site.length/2,eave=5.2,ridge=12.5,threshold=.64;
function arch(o,N){const {u,y,w,h}=o,r=w/2,spring=y+h-r;return [[u-r,y],[u+r,y],...Array.from({length:N+1},(_,j)=>{const a=j*Math.PI/N;return[u+r*Math.cos(a),spring+r*Math.sin(a)];})];}
function circle(u,y,r,N){return Array.from({length:N},(_,j)=>[u+r*Math.cos(j*2*Math.PI/N),y+r*Math.sin(j*2*Math.PI/N)]);}
function archPlane(out,E,o,detail,{role='glass',frame='white',open=false}={}){
 const N=detail===0?4:detail===1?8:16,r=o.w/2,spring=o.y+o.h-r,ring=arch(o,N),depth=.11;
 if(!open)face(out,role,ring.map(p=>E.p(...p,.002)),E.normal,col[role]);
 if(detail>=1)for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length];face(out,frame,[E.p(...a),E.p(...b),E.p(...b,-depth),E.p(...a,-depth)],E.normal,col[frame]);}
 if(detail>=1){
  const t=frame==='white'?.10:.16,outer=arch({...o,w:o.w+2*t,h:o.h+t},N);
  for(let i=1;i<ring.length;i++){const j=(i+1)%ring.length;face(out,frame,[E.p(...ring[i],.025),E.p(...ring[j],.025),E.p(...outer[j],.025),E.p(...outer[i],.025)],E.normal,col[frame]);}
  if(!open){const inset=frame==='white'?.04:-.07;beam(out,frame,E.p(o.u,o.y,inset),E.p(o.u,o.y+o.h-.05,inset),.065,.045,col[frame]);beam(out,frame,E.p(o.u-r,spring-.06,inset),E.p(o.u+r,spring-.06,inset),.065,.045,col[frame]);}
 }
 if(detail>=2&&!open){for(let yy=o.y+.50;yy<spring;yy+=.50)beam(out,frame,E.p(o.u-r+.05,yy,frame==='white'?.06:-.05),E.p(o.u+r-.05,yy,frame==='white'?.06:-.05),.026,.025,col[frame]);}
}
function closedRoofTop(length,profile){const at=x=>{x=Math.abs(x);for(let i=1;i<profile.length;i++)if(x<=profile[i][0]){const a=profile[i-1],b=profile[i],t=(x-a[0])/(b[0]-a[0]);return a[1]+t*(b[1]-a[1]);}return profile.at(-1)[1];};const half=length/2,xs=[-half,...profile.map(p=>-p[0]).filter(x=>x>-half&&x<0),0,...profile.map(p=>p[0]).filter(x=>x>0&&x<half),half].sort((a,b)=>a-b);return{top:xs.map(x=>[x+half,at(x)])};}
function bellTop(length,half,low,high,d){return closedRoofTop(length,d===0?[[0,high],[half*.78,low+1.35],[half,low]]:[[0,high],[half*.78,low+1.35],[half*.88,low+.55],[half,low]]);}
function wall(out,a,b,top,opens,detail,seed=1,peak){
 const E=edge(a,b),L=E.length,N=detail===0?4:detail===1?8:16;
 const contour=peak?.top;const topAt=u=>{if(contour){for(let j=1;j<contour.length;j++)if(u<=contour[j][0]){const a=contour[j-1],b=contour[j],t=(u-a[0])/(b[0]-a[0]);return a[1]+t*(b[1]-a[1]);}return contour.at(-1)[1];}return peak===undefined?top:top+(peak-top)*(1-Math.abs(2*u/L-1));};
 const outer=contour?[[0,-1.5],[L,-1.5],...contour.slice().reverse()]:peak===undefined?[[0,-1.5],[L,-1.5],[L,top],[0,top]]:[[0,-1.5],[L,-1.5],[L,top],[L/2,peak],[0,top]];
 const holes=opens.map(o=>o.circle?circle(o.u,o.y,o.w/2,N*2):arch(o,N)),all=[...outer,...holes.flat()],starts=holes.map((_,i)=>outer.length+holes.slice(0,i).reduce((s,v)=>s+v.length,0)),idx=earcut(all.flat(),starts,2);
 for(let i=0;i<idx.length;i+=3)face(out,'wall',idx.slice(i,i+3).map(k=>E.p(...all[k])),E.normal,col.wall);
 // Small irregular shallow fieldstones; the common graph supplies fine detail at coarse LODs.
 if(detail>=3){const pitch=detail===2?.46:.215,mean=detail===2?.65:.30;for(let row=0,y=-1.4;y<(contour?Math.max(...contour.map(p=>p[1])):Math.max(top,peak??top))-.04;y+=pitch,row++)for(let k=0,u=-mean*noise(row,seed);u<L;k++){
   const span=mean*(.65+.75*noise(k+seed,row)),lo=Math.max(.02,u+.014),hi=Math.min(L-.02,u+span-.014),low=y+.012+pitch*.22*noise(k+7,row),high=Math.min(y+pitch*(.79+.17*noise(row,k+seed)),topAt(lo)-.025,topAt(hi)-.025);
   const blocked=opens.some(o=>lo<o.u+o.w/2+.10&&hi>o.u-o.w/2-.10&&(o.circle?low<o.y+o.w/2+.1&&high>o.y-o.w/2-.1:low<o.y+o.h+.10&&high>o.y-.1));
   if(hi>lo+.065&&high>low+.07&&!blocked){const w=hi-lo,h=high-low,points=[[lo+.08*w,low+.05*h],[hi-.14*w,low],[hi,low+.28*h],[hi-.04*w,high-.14*h],[hi-.25*w,high],[lo+.11*w,high-.03*h],[lo,low+.6*h]];face(out,'stone',points.map(p=>E.p(...p,.009+.009*noise(row+3,k))),E.normal,stoneColors[Math.floor(noise(row*13+k,seed)*stoneColors.length)]);}
   u+=span;
 }}
 for(const o of opens){if(o.circle){const r=o.w/2,ring=circle(o.u,o.y,r,N*2);face(out,'glass',ring.map(p=>E.p(...p,-.04)),E.normal,col.glass);if(detail>=1)for(let j=0;j<ring.length;j++){const k=(j+1)%ring.length,outer=circle(o.u,o.y,r+.09,N*2);face(out,'red',[E.p(...ring[j],.02),E.p(...ring[k],.02),E.p(...outer[k],.02),E.p(...outer[j],.02)],E.normal,col.red);}if(detail>=2)for(let j=0;j<3;j++){const t=j*Math.PI/3;beam(out,'red',E.p(o.u+r*Math.cos(t),o.y+r*Math.sin(t),0),E.p(o.u-r*Math.cos(t),o.y-r*Math.sin(t),0),.035,.035,col.red);}continue;}
  archPlane(out,E,o,detail,{role:o.door?'wood':'glass',frame:o.door||o.main?'red':'white'});
 }
 return E;
}
function roof(out,x0,x1,z0,z1,low,high,detail){
 const mid=(x0+x1)/2,half=(x1-x0)/2,cut=detail===0?[[0,high],[half*.78,low+1.35],[half,low]]:[[0,high],[half*.78,low+1.35],[half*.88,low+.55],[half,low]];
 for(const side of [-1,1])for(let j=0;j+1<cut.length;j++){const A=[mid+side*cut[j][0],cut[j][1]],B=[mid+side*cut[j+1][0],cut[j+1][1]];face(out,'roof',[[...A,z0],[...B,z0],[...B,z1],[...A,z1]],[side,1,0],col.roof);face(out,'red',[[A[0],A[1]-.04,z0],[B[0],B[1]-.04,z0],[B[0],B[1]-.04,z1],[A[0],A[1]-.04,z1]],[-side,-1,0],col.red);for(const z of [z0,z1])beam(out,'red',[...A,z],[...B,z],detail===0?.13:.23,.16,col.red);}
 for(const x of [x0,x1]){beam(out,'red',[x,low-.08,z0],[x,low-.08,z1],.25,.22,col.red);if(detail>=1)beam(out,'metal',[x,low+.025,z0],[x,low+.025,z1],.10,.11,col.metal);}
 if(detail>=2){for(const x of [x0,x1])beam(out,'metal',[x,low-.05,z0+.1],[x,-.1,z0+.1],.085,.085,col.red);beam(out,'metal',[mid,high+.02,z0],[mid,high+.02,z1],.10,.09,col.metal);}
}
function belfry(out,d){
 const z=Z-4.0,r=1.62,bottom=12.25,base=14.1,top=17.3;
 box(out,'roof',[-r,bottom,z-r],[r,base,z+r],col.roof);
 box(out,'white',[-r-.17,base-.12,z-r-.17],[r+.17,base+.14,z+r+.17],col.white);
 const ring=[[-r,z-r],[r,z-r],[r,z+r],[-r,z+r]];
 for(let j=0;j<4;j++){
  const E=edge(ring[j],ring[(j+1)%4]),L=E.length,o={u:L/2,y:base+.2,w:1.75,h:2.65},N=d===0?4:d===1?6:12,hole=arch(o,N),outer=[[0,base],[L,base],[L,top],[L/2,top+.32],[0,top]],all=[...outer,...hole],idx=earcut(all.flat(),[outer.length],2);
  for(let k=0;k<idx.length;k+=3)face(out,'white',idx.slice(k,k+3).map(q=>E.p(...all[q])),E.normal,col.white);
  archPlane(out,E,o,d,{open:true,frame:'white'});
  if(d>=1){for(const u of [.10,L-.10])beam(out,'white',E.p(u,base,.06),E.p(u,top,.06),.12,.12,col.white);beam(out,'metal',E.p(L/2-.85,base+.7,-.02),E.p(L/2+.85,base+.7,-.02),.04,.04,col.metal);if(d>=2)for(let u=L/2-.8;u<=L/2+.8;u+=.20)beam(out,'metal',E.p(u,base+.23,-.02),E.p(u,base+.7,-.02),.025,.025,col.metal);}
  const pts=[E.p(0,top,.12),E.p(L/2,top+.32,.12),E.p(L,top,.12)];for(let k=0;k<2;k++)beam(out,'white',pts[k],pts[k+1],.18,.22,col.white);
 }
 const rr=1.88;
 const outline=[[-rr,z-rr],[rr,z-rr],[rr,z+rr],[-rr,z+rr]];
 const levels=[{y:top+.15,r:rr},{y:top+.55,r:1.56},{y:top+1.15,r:1.37},{y:24.1,r:.06}];
 for(let j=0;j<levels.length-1;j++){const a=levels[j],b=levels[j+1];for(let k=0;k<4;k++){const q=outline[k],p=outline[(k+1)%4];face(out,'roof',[[q[0]/rr*a.r,a.y,z+(q[1]-z)/rr*a.r],[p[0]/rr*a.r,a.y,z+(p[1]-z)/rr*a.r],[p[0]/rr*b.r,b.y,z+(p[1]-z)/rr*b.r],[q[0]/rr*b.r,b.y,z+(q[1]-z)/rr*b.r]],[q[0]+p[0],.1,q[1]+p[1]-2*z],col.roof);}}
 beam(out,'metal',[0,24.0,z],[0,26.2,z],.055,.055,col.metal);beam(out,'metal',[-.52,25.25,z],[.52,25.25,z],.055,.055,col.metal);
 if(d>=2){beam(out,'metal',[-.42,25.14,z-.06],[.42,25.14,z-.06],.025,.025,col.metal);for(const x of [-.35,.35])beam(out,'metal',[x,25.14,z-.06],[x,25.34,z-.06],.025,.025,col.metal);face(out,'metal',[[-.2,26.16,z],[-.05,26.35,z],[.16,26.26,z],[.25,26.34,z],[.22,26.08,z],[-.16,26.04,z]],[0,0,1],col.metal);}
}
function build(out,d){
 const ring=[[-W,-Z],[W,-Z],[W,Z],[-W,Z]];
 for(let i=0;i<4;i++){const L=i%2?2*Z:2*W,opens=i===2?[{u:L/2,y:threshold,w:8.05,h:6.54,main:true},{u:L/2,y:9.3,w:1.35,circle:true}]:i===1||i===3?(i===1?[.15,.32,.49]:[.51,.68,.85]).map(t=>({u:L*t,y:1.6,w:1.08,h:2.4})):[];
  const mainTop=bellTop(2*W,W+.42,eave+.06,ridge,d),E=wall(out,ring[i],ring[(i+1)%4],mainTop.top[0][1],opens,d,10+i,i%2===0?mainTop:undefined);
  if(i===2){
   // Four oak leaves below the three-pane arched fanlight.
   for(let k=0;k<4;k++){const x=L/2-4.025+8.05*k/4;face(out,'wood',[E.p(x+.035,threshold,.045),E.p(x+8.05/4-.035,threshold,.045),E.p(x+8.05/4-.035,3.15,.045),E.p(x+.035,3.15,.045)],E.normal,col.wood);
    if(d>=2){for(let c=0;c<3;c++)for(let r=0;r<3;r++){const u=x+.13+c*.51,y=threshold+.15+r*.75;face(out,'wood',[E.p(u,y,.06),E.p(u+.40,y,.06),E.p(u+.40,y+.57,.06),E.p(u,y+.57,.06)],E.normal,rgb('c49a59'));}beam(out,'metal',E.p(x+1.52,1.48,.10),E.p(x+1.52,1.67,.10),.04,.045,col.metal);}
   }
   beam(out,'red',E.p(L/2-4.12,3.17,.10),E.p(L/2+4.12,3.17,.10),.22,.25,col.red);
   for(const dx of [-1.342,1.342])beam(out,'red',E.p(L/2+dx,3.17,.05),E.p(L/2+dx,threshold+6.54-4.025+Math.sqrt(4.025*4.025-dx*dx),.05),.18,.15,col.red);
   if(d>=1)for(let k=0;k<4;k++){const y=threshold*(k+1)/4,z0=Z+(3-k)*.34;box(out,'steps',[-4.45,-.85,z0],[4.45,y,Z+(4-k)*.34],col.steps);}
  }
 }
 cap(out,'wall',ring,-1.5,col.wall);roof(out,-W-.42,W+.42,-Z-.25,Z+.32,eave+.06,ridge,d);
 // Two stone chimneys at the rear roof slopes, individually retained at every distance.
 for(const side of [-1,1]){const x=side*(W-.95),z=-Z+2.6;box(out,'wall',[x-.48,6.1,z-.55],[x+.48,13.0,z+.55],col.wall);box(out,'steps',[x-.57,12.94,z-.62],[x+.57,13.13,z+.62],col.steps);if(d>=1)box(out,'wall',[x-.52,12.46,z-.58],[x+.52,12.64,z+.58],col.wall);}
 // Rear sacristy and the photo-visible east entrance are attached to this single church.
 const rear=[[-3.35,-Z-4.25],[3.35,-Z-4.25],[3.35,-Z],[-3.35,-Z]];
 for(let i=0;i<4;i++){const E=edge(rear[i],rear[(i+1)%4]);const rearTop=bellTop(6.7,3.6,3.30,6.10,d);wall(out,rear[i],rear[(i+1)%4],rearTop.top[0][1],i===3?[{u:E.length*.52,y:-.45,w:1.25,h:2.35,door:true}]:[],d,40+i,i%2===0?rearTop:undefined);}roof(out,-3.60,3.60,-Z-4.5,-Z+.05,3.30,6.10,d);
 const porch=[[-W-2.7,Z-6.6],[-W,Z-6.6],[-W,Z-3.25],[-W-2.7,Z-3.25]];
 // The photographed western porch has an outward-facing gable and door; its ridge is perpendicular to the nave.
 for(let i=0;i<4;i++){const E=edge(porch[i],porch[(i+1)%4]);const porchTop=closedRoofTop(3.35,[[0,5],[1.93*.78,3.5],[1.93,2.85]]);wall(out,porch[i],porch[(i+1)%4],porchTop.top[0][1],i===3?[{u:E.length/2,y:.55,w:1.25,h:2.0,door:true}]:[],d,50+i,i%2===1?porchTop:undefined);}{const x0=-W-2.95,x1=-W+.18,mid=Z-4.925,R=1.93,profile=[[0,5],[R*.78,3.5],[R,2.85]];for(const side of [-1,1])for(let j=0;j<2;j++){const A=[profile[j][1],mid+side*profile[j][0]],B=[profile[j+1][1],mid+side*profile[j+1][0]];face(out,'roof',[[x0,...A],[x0,...B],[x1,...B],[x1,...A]],[0,1,side],col.roof);face(out,'red',[[x0,A[0]-.04,A[1]],[x0,B[0]-.04,B[1]],[x1,B[0]-.04,B[1]],[x1,A[0]-.04,A[1]]],[0,-1,-side],col.red);for(const x of [x0,x1])beam(out,'red',[x,...A],[x,...B],.17,.14,col.red);}for(const side of [-1,1])beam(out,'red',[x0,2.8,mid+side*R],[x1,2.8,mid+side*R],.18,.16,col.red);}
 if(d>=1){const x=-W-3.35,z0=-Z-1.5,z1=Z-4.925,Y=z=>-.50+(z-z0)/(z1-z0)*1.05;face(out,'red',[[x-.6,Y(z0),z0],[x+.6,Y(z0),z0],[x+.6,Y(z1),z1],[x-.6,Y(z1),z1]],[0,1,0],col.red);box(out,'red',[x-.6,.44,z1-.7],[-W-2.65,.55,z1+.7],col.red);for(const sx of [-.59,.59]){beam(out,'red',[x+sx,Y(z0)-.04,z0],[x+sx,Y(z1)-.04,z1],.14,.14,col.red);beam(out,'red',[x+sx,Y(z0)+.94,z0],[x+sx,Y(z1)+.94,z1],.09,.09,col.red);if(d>=2)for(let z=z0;z<z1;z+=.58)beam(out,'red',[x+sx,Y(z)+.02,z],[x+sx,Y(z)+.94,z],.055,.055,col.red);if(d>=2)for(let z=z0+.4;z<z1;z+=2.3)beam(out,'red',[x+sx,-1.35,z],[x+sx,Y(z)+.02,z],.10,.10,col.red);}}
 belfry(out,d);
}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
export const buildMaster=buildCloseup;

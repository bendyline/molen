import {box} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import {beam} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {face,edge,cap} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import {rgb} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
export const surfaces={brick:{slot:'wall',graph:'brick',roughness:.91},stone:{slot:'trim',graph:'stone_sandstone_raw',roughness:.86},roof:{slot:'roof',graph:'slate',roughness:.84},wood:{slot:'trim',graph:'wood_plain',roughness:.76},door:{slot:'door',graph:'wood_plain',roughness:.75},metal:{slot:'trim',graph:'metal_painted',roughness:.63,metallic:.25},glass:{slot:'window',localRef:'local:keyserkerk-dark-glass',roughness:.26},dark:{slot:'trim',graph:'wood_plain',roughness:.83}};
const C={brick:rgb('9a7464'),stone:rgb('c3bba3'),roof:rgb('686d6e'),wood:rgb('ded8bc'),door:rgb('243d34'),metal:rgb('555a52'),glass:rgb('354a44'),dark:rgb('27312b')};
function arch({u,y,w,h},n){const r=w/2,cy=y+h-r;return[[u-r,y],[u+r,y],...Array.from({length:n+1},(_,j)=>[u+r*Math.cos(j*Math.PI/n),cy+r*Math.sin(j*Math.PI/n)])];}
function rectangle({u,y,w,h}){return[[u-w/2,y],[u+w/2,y],[u+w/2,y+h],[u-w/2,y+h]];}
function circle(u,y,r,n){return Array.from({length:n},(_,i)=>[u+r*Math.cos(i*2*Math.PI/n),y+r*Math.sin(i*2*Math.PI/n)]);}
function wall(out,a,b,top,windows,d,{role='brick',low=-.65,peak}={}){
 const E=edge(a,b),n=[4,7,10,14][d],outer=peak?[[0,low],[E.length,low],[E.length,top],[E.length/2,peak],[0,top]]:[[0,low],[E.length,low],[E.length,top],[0,top]],holes=windows.map(o=>o.circle?circle(o.u,o.y,o.w/2,n*2):o.rect?rectangle(o):arch(o,n)),all=[...outer,...holes.flat()],starts=holes.map((_,i)=>outer.length+holes.slice(0,i).reduce((s,v)=>s+v.length,0)),idx=earcut(all.flat(),starts,2);
 for(let i=0;i<idx.length;i+=3)face(out,role,idx.slice(i,i+3).map(k=>E.p(...all[k])),E.normal,C[role]);
 for(let i=0;i<windows.length;i++){const o=windows[i],ring=holes[i],frame=o.frame??'wood',inset=o.open?-.23:-.09;
  if(!o.open)face(out,o.door?'door':o.louver?'dark':'glass',ring.map(p=>E.p(...p,inset)),E.normal,C[o.door?'door':o.louver?'dark':'glass']);
  if(d>0){for(let j=0;j<ring.length;j++){const k=(j+1)%ring.length;face(out,frame,[E.p(...ring[j]),E.p(...ring[k]),E.p(...ring[k],-.23),E.p(...ring[j],-.23)],E.normal,C[frame]);}
   const t=o.circle?.14:o.door?.18:.11,enlarged={...o,y:o.y-t,w:o.w+t*2,h:o.h+2*t},outer=o.circle?circle(o.u,o.y,o.w/2+t,n*2):o.rect?rectangle(enlarged):arch(enlarged,n);
   for(let j=0;j<ring.length;j++){const k=(j+1)%ring.length;face(out,frame,[E.p(...ring[j],.035),E.p(...ring[k],.035),E.p(...outer[k],.035),E.p(...outer[j],.035)],E.normal,C[frame]);}
  }
  if(d>0&&!o.open&&!o.circle&&!o.door&&!o.louver&&!o.rect){const r=o.w/2,cy=o.y+o.h-r;for(const dx of [-r/2,0,r/2]){const yy=cy+Math.sqrt(r*r-dx*dx);beam(out,'wood',E.p(o.u+dx,o.y+.05,-.04),E.p(o.u+dx,yy-.08,-.04),d===1?.075:.06,.06,C.wood);}for(let yy=o.y+.85;yy<cy;yy+=d===1?1.6:.72)beam(out,'wood',E.p(o.u-r+.05,yy,-.035),E.p(o.u+r-.05,yy,-.035),.045,.05,C.wood);if(d>1){const stemY=cy-.9;for(const side of [-1,1])beam(out,'wood',E.p(o.u,stemY,-.03),E.p(o.u+side*r*.69,cy+r*.69,-.03),.065,.055,C.wood);}}
  if(d>0&&o.rect&&!o.door){for(const dx of [-.31,.31])beam(out,'wood',E.p(o.u+dx*o.w,o.y,-.035),E.p(o.u+dx*o.w,o.y+o.h,-.035),.055,.05,C.wood);for(const dy of [.37,.72])beam(out,'wood',E.p(o.u-o.w/2,o.y+dy*o.h,-.035),E.p(o.u+o.w/2,o.y+dy*o.h,-.035),.055,.05,C.wood);}
  if(d>1&&o.louver){for(let yy=o.y+.15;yy<o.y+o.h-o.w/2;yy+=.18)beam(out,'dark',E.p(o.u-o.w*.46,yy,-.025),E.p(o.u+o.w*.46,yy,-.025),.10,.08,C.dark);}
  if(d>1&&o.circle){beam(out,'metal',E.p(o.u-o.w/2,o.y,-.03),E.p(o.u+o.w/2,o.y,-.03),.04,.05,C.metal);beam(out,'metal',E.p(o.u,o.y-o.w/2,-.03),E.p(o.u,o.y+o.w/2,-.03),.04,.05,C.metal);}
 }
 return E;
}
function roof(out,x0,x1,z0,z1,eave,ridge,d){const m=(z0+z1)/2;for(const [a,b,n]of [[[x0,eave,z0],[x0,ridge,m],[0,1,-1]],[[x0,ridge,m],[x0,eave,z1],[0,1,1]]]){face(out,'roof',[a,b,[x1,b[1],b[2]],[x1,a[1],a[2]]],n,C.roof);face(out,'wood',[[a[0],a[1]-.08,a[2]],[b[0],b[1]-.08,b[2]],[x1,b[1]-.08,b[2]],[x1,a[1]-.08,a[2]]],[0,-1,-n[2]],C.wood);}
 if(d>0){for(const z of [z0,z1])beam(out,'wood',[x0,eave-.08,z],[x1,eave-.08,z],.18,.18,C.wood);beam(out,'metal',[x0,ridge+.02,m],[x1,ridge+.02,m],.08,.08,C.metal);for(const x of [x0,x1]){beam(out,'stone',[x,eave,z0],[x,ridge,m],.12,.12,C.stone);beam(out,'stone',[x,ridge,m],[x,eave,z1],.12,.12,C.stone);}}
}
function tower(out,d){const x0=-16.40,x1=-10.94,z0=-3.28,z1=3.30,cy=.01,xm=(x0+x1)/2,top=22.2;
 const ring=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
 for(let i=0;i<4;i++){const E=edge(ring[i],ring[(i+1)%4]),L=E.length,front=i===3,openings=[{u:L/2,y:17.1,w:1.35,h:3.8,louver:true,frame:'stone'}];if(front)openings.push({u:L/2,y:.12,w:2.13,h:3.30,door:true,frame:'stone'},{u:L/2,y:5.1,w:1.3,circle:true,frame:'stone'});
  wall(out,ring[i],ring[(i+1)%4],top,openings,d);
  if(d>0){for(const u of [.22,L-.22])beam(out,'brick',E.p(u,5.5,.06),E.p(u,21.5,.06),.28,.16,C.brick);for(const yy of [6.4,11.2,16.3])beam(out,'stone',E.p(0,yy,.10),E.p(L,yy,.10),.12,.15,C.stone);}
  if(d>0){const center=E.p(L/2,21.0,.17),r=1.00,n=[8,12,24,32][d],pts=Array.from({length:n},(_,k)=>E.p(L/2+r*Math.cos(k*2*Math.PI/n),21+r*Math.sin(k*2*Math.PI/n),.18));face(out,'dark',pts,E.normal,C.dark);const outer=Array.from({length:n},(_,k)=>E.p(L/2+(r+.08)*Math.cos(k*2*Math.PI/n),21+(r+.08)*Math.sin(k*2*Math.PI/n),.20));for(let j=0;j<n;j++)face(out,'stone',[pts[j],pts[(j+1)%n],outer[(j+1)%n],outer[j]],E.normal,C.stone);for(let k=0;k<12;k++){const a=k*Math.PI/6;beam(out,'stone',E.p(L/2+.78*Math.sin(a),21+.78*Math.cos(a),.22),E.p(L/2+.93*Math.sin(a),21+.93*Math.cos(a),.22),.055,.035,C.stone);}beam(out,'stone',center,E.p(L/2-.5,21.5,.24),.075,.05,C.stone);beam(out,'stone',center,E.p(L/2+.6,21.1,.24),.06,.04,C.stone);}
  if(front&&d>0){const u=L/2;for(const side of [-1,1])box(out,'stone',[-16.66,.05,cy+side*1.47-.20],[-16.37,3.8,cy+side*1.47+.20],C.stone);box(out,'stone',[-16.7,3.45,cy-1.85],[-16.32,3.95,cy+1.85],C.stone);box(out,'stone',[-16.63,3.95,cy-1.30],[-16.35,4.35,cy+1.30],C.stone);if(d>1){beam(out,'metal',[-16.72,1.0,cy-.46],[-16.72,1.3,cy-.46],.045,.045,C.metal);for(const side of [-1,1])for(let y=.25;y<3.3;y+=.45)box(out,'stone',[-16.69,y,cy+side*1.48-.21],[-16.36,y+.06,cy+side*1.48+.21],C.stone);}}
 }
 for(const z of [-2.55,2.56]){box(out,'brick',[-17.30,-.65,z-.50],[-16.33,8.8,z+.50],C.brick);face(out,'stone',[[-17.30,8.8,z-.52],[-16.33,9.4,z-.52],[-16.33,9.4,z+.52],[-17.30,8.8,z+.52]],[0,1,0],C.stone);}
 box(out,'stone',[x0-.2,22.1,z0-.2],[x1+.2,22.45,z1+.2],C.stone);
 // Short open upper stage with substantial posts retained at every tier.
 const rr=1.70,y0=22.44,y1=24.15;box(out,'stone',[xm-rr-.12,y0,cy-rr-.12],[xm+rr+.12,y0+.20,cy+rr+.12],C.stone);
 for(const sx of [-1,1])for(const sz of [-1,1])box(out,'stone',[xm+sx*1.50-.20,y0,cy+sz*1.50-.20],[xm+sx*1.50+.20,y1,cy+sz*1.50+.20],C.stone);
 box(out,'dark',[xm-.45,y0,cy-.45],[xm+.45,y1,cy+.45],C.dark);
 box(out,'stone',[xm-rr,y1-.15,cy-rr],[xm+rr,y1+.10,cy+rr],C.stone);
 for(const z of [z0,z1])for(const x of [x0,x1]){box(out,'stone',[x-.15,22.42,z-.15],[x+.15,23.55,z+.15],C.stone);}
 const rr2=1.85,base=24.20,tip=31.65,n=d===0?4:8;
 for(let j=0;j<n;j++){const a=j*2*Math.PI/n+Math.PI/4,b=(j+1)*2*Math.PI/n+Math.PI/4;face(out,'roof',[[xm+rr2*Math.cos(a),base,cy+rr2*Math.sin(a)],[xm+rr2*Math.cos(b),base,cy+rr2*Math.sin(b)],[xm,tip,cy]],[Math.cos(a)+Math.cos(b),.3,Math.sin(a)+Math.sin(b)],C.roof);}
 beam(out,'metal',[xm,31.6,cy],[xm,32.25,cy],d===0?.07:.045,.05,C.metal);if(d>1){face(out,'stone',[[xm-.20,32.02,cy],[xm+.22,32.12,cy],[xm+.14,32.33,cy],[xm-.05,32.25,cy],[xm-.15,32.33,cy]],[0,0,1],rgb('b2a578'));}
}
function build(out,d){
 const hall=[[-10.93,-7.045],[15.57,-7.045],[15.57,7.66],[-10.93,7.66]],top=9.75,ridge=16.45;
 for(let i=0;i<4;i++){const E=edge(hall[i],hall[(i+1)%4]);const windows=i===0||i===2?[.13,.375,.625,.87].map(t=>({u:E.length*t,y:2.1,w:2.45,h:5.45})):i===1?[{u:E.length/2,y:3,w:2.5,h:4.8}]:[];
  wall(out,hall[i],hall[(i+1)%4],top,windows,d,{peak:i===1||i===3?ridge:undefined});
  if(d>0&&i%2===0){for(const t of [0,.25,.5,.75,1]){const p=E.p(E.length*t,0,.045);box(out,'brick',[p[0]-.29,-.65,p[2]-.16],[p[0]+.29,9.45,p[2]+.16],C.brick);}beam(out,'stone',E.p(0,9.62,.05),E.p(E.length,9.62,.05),.17,.16,C.stone);beam(out,'stone',E.p(0,1.1,.04),E.p(E.length,1.1,.04),.10,.13,C.stone);}
 }
 cap(out,'brick',hall,-.65,C.brick);roof(out,-11.10,15.75,-7.30,7.91,top+.03,ridge,d);
 // The two 1626 flanking rooms occupy the mapped historic church, not the modern annex.
 for(const side of [-1,1]){const za=side<0?-6.85:3.3,zb=side<0?-3.28:7.10,x0=-15.68,x1=-10.91,ring=[[x0,za],[x1,za],[x1,zb],[x0,zb]];
  for(let i=0;i<4;i++){const E=edge(ring[i],ring[(i+1)%4]);wall(out,ring[i],ring[(i+1)%4],4.7,i===3?[{u:E.length/2,y:1,w:2.05,h:2.6,rect:true}]:[],d);}
  const zouter=side<0?za:zb,zinner=side<0?zb:za;face(out,'roof',[[x0-.12,4.78,zouter+.14*side],[x1+.05,4.78,zouter+.14*side],[x1+.05,7.25,zinner],[x0-.12,7.25,zinner]],[0,1,side],C.roof);
  for(const x of [x0,x1])face(out,'brick',[[x,4.7,zouter],[x,4.7,zinner],[x,7.25,zinner]],[x===x0?-1:1,0,0],C.brick);
 }
 // The narrow mapped connection stops at the Keyserin boundary; no annex envelope is authored.
 const con=[[-7.82,7.66],[-5.94,7.66],[-5.94,11.25],[-7.90,11.20]];for(let i=0;i<4;i++)wall(out,con[i],con[(i+1)%4],2.6,[],d,{role:'dark'});cap(out,'roof',con,2.65,C.roof);
 // One small south roof dormer is visible above the first hall bay in the daylight view.
 if(d>0){const x=-6.4,zf=6.2,zb=4.9,w=.60,top=12.55,ridge=13.12;wall(out,[x+w,zf],[x-w,zf],top,[{u:w,y:11.38,w:.70,h:.99,rect:true,door:true}],d,{low:10.9,peak:ridge});for(const side of [-1,1])face(out,'roof',[[x+side*w,top,zf],[x,ridge,zf],[x,ridge,zb],[x+side*w,top,zb]],[side,1,0],C.roof);for(const side of [-1,1]){face(out,'brick',[[x+side*w,10.9,zf],[x+side*w,top,zf],[x+side*w,top,zb],[x+side*w,10.9,zb]],[side,0,0],C.brick);beam(out,'wood',[x+side*w,top,zf+.02],[x,ridge,zf+.02],.09,.08,C.wood);}}
 if(d>1){for(const z of [-7.20,7.82])beam(out,'metal',[15.4,.3,z],[15.4,9.65,z],.07,.07,C.metal);}
 tower(out,d);
}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
export const buildMaster=buildCloseup;

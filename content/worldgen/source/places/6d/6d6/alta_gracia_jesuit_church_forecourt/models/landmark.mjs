import {box,quad} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import {beam,normalFor} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {rgb} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces={wall:{slot:'wall',graph:'plaster_lime',roughness:.95},cap:{slot:'trim',graph:'stone_limestone_weathered',roughness:.95},paving:{slot:'foundation',graph:'stone',roughness:.96},stripe:{slot:'foundation',graph:'stone_limestone_raw',roughness:.93}};
const C={wall:rgb('e9e9df'),cap:rgb('bbbbb4'),paving:rgb('636a6a'),stripe:rgb('c9cec7')};
const face=(o,k,p,n,c=C[k])=>{if(n&&normalFor(...p.slice(0,3)).reduce((v,a,i)=>v+a*n[i],0)<0)p.reverse();quad(o,k,p,normalFor(...p.slice(0,3)),c)};
const tri=(o,k,p,n,c=C[k])=>{if(n&&normalFor(...p).reduce((v,a,i)=>v+a*n[i],0)<0)p.reverse();o.addTriangle(k,'palette:#ffffff',p,normalFor(...p),[[0,0],[1,0],[1,1]],c)};
const H=2.78,Z=19.43,CX=-.5,R=9.1;
function strip(o,k,a,b,y0,y1,w){const len=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/len*w/2,(b[0]-a[0])/len*w/2],p=[[a[0]+n[0],a[1]+n[1]],[b[0]+n[0],b[1]+n[1]],[b[0]-n[0],b[1]-n[1]],[a[0]-n[0],a[1]-n[1]]];for(let i=0;i<4;i++){const q=p[i],r=p[(i+1)%4];face(o,k,[[q[0],y0,q[1]],[r[0],y0,r[1]],[r[0],y1,r[1]],[q[0],y1,q[1]]],[q[0]+r[0]-a[0]-b[0],0,q[1]+r[1]-a[1]-b[1]]);}face(o,k,p.map(([x,z])=>[x,y1,z]),[0,1,0]);}
function sideStair(o,low,high,y0,count,tier){const dx=high[0]-low[0],dz=high[1]-low[1],length=Math.hypot(dx,dz),u=[dx/length,dz/length],n=[-u[1],u[0]],w=2.45,P=(t,y,d)=>[low[0]+u[0]*t+n[0]*d,y,low[1]+u[1]*t+n[1]*d],run=length-.45,step=run/count,rise=(H-y0)/count;
 // The first flat landing exactly meets the unchanged native path at its mapped lower endpoint.
 face(o,'paving',[P(-.2,y0,-w/2),P(.45,y0,-w/2),P(.45,y0,w/2),P(-.2,y0,w/2)],[0,1,0]);for(const sign of[-1,1])face(o,'wall',[P(-.2,0,sign*w/2),P(.45,0,sign*w/2),P(.45,y0,sign*w/2),P(-.2,y0,sign*w/2)],[sign*n[0],0,sign*n[1]]);face(o,'cap',[P(-.2,0,-w/2),P(-.2,0,w/2),P(-.2,y0,w/2),P(-.2,y0,-w/2)],[-u[0],0,-u[1]]);
 for(let i=0;i<count;i++){const t0=.45+i*step,t1=.45+(i+1)*step,y=y0+(i+1)*rise;face(o,'paving',[P(t0,y,-w/2),P(t1,y,-w/2),P(t1,y,w/2),P(t0,y,w/2)],[0,1,0]);face(o,'cap',[P(t0,y-rise,-w/2),P(t0,y-rise,w/2),P(t0,y,w/2),P(t0,y,-w/2)],[-u[0],0,-u[1]]);for(const sign of[-1,1])face(o,'wall',[P(t0,0,sign*w/2),P(t1,0,sign*w/2),P(t1,y,sign*w/2),P(t0,y,sign*w/2)],[sign*n[0],0,sign*n[1]]);}
 face(o,'paving',[P(length-.01,H,-w/2),P(length+.55,H,-w/2),P(length+.55,H,w/2),P(length-.01,H,w/2)],[0,1,0]);
 if(tier){for(const sign of[-1,1]){const d=sign*(w/2+.13),q0=.1,q1=length+.25,top0=y0+.82,top1=H+.82;for(const delta of[-.13,.13])face(o,'wall',[P(q0,0,d+delta),P(q1,0,d+delta),P(q1,top1,d+delta),P(q0,top0,d+delta)],[Math.sign(delta)*n[0],0,Math.sign(delta)*n[1]]);face(o,'wall',[P(q0,0,d-.13),P(q0,top0,d-.13),P(q0,top0,d+.13),P(q0,0,d+.13)],[-u[0],0,-u[1]]);face(o,'wall',[P(q1,0,d-.13),P(q1,0,d+.13),P(q1,top1,d+.13),P(q1,top1,d-.13)],[u[0],0,u[1]]);face(o,'cap',[P(q0,top0,d-.17),P(q1,top1,d-.17),P(q1,top1,d+.17),P(q0,top0,d+.17)],[0,1,0]);}}
}
function pillar(o,x,z,tier){if(!tier)return;box(o,'wall',[x-.2,H,z-.2],[x+.2,H+1.35,z+.2],C.wall);box(o,'cap',[x-.26,H+1.25,z-.26],[x+.26,H+1.4,z+.26],C.cap);for(const[a,b]of[[[-.28,-.28],[.28,-.28]],[[.28,-.28],[.28,.28]],[[.28,.28],[-.28,.28]],[[-.28,.28],[-.28,-.28]]])tri(o,'wall',[[x+a[0],H+1.4,z+a[1]],[x+b[0],H+1.4,z+b[1]],[x,H+1.8,z]],[a[0]+b[0],1,a[1]+b[1]]);}
export function build(o,tier=4){const n=[8,12,20,28,36][tier],arc=Array.from({length:n+1},(_,i)=>{const a=-1.1+2.2*i/n;return[CX+R*Math.sin(a),Z+R*Math.cos(a)]}),left=arc[0],right=arc.at(-1),outline=[[left[0],Z],...arc,[right[0],Z]];
 for(let i=0;i<outline.length;i++){const a=outline[i],b=outline[(i+1)%outline.length];tri(o,'paving',[[CX,H,Z+.1],[a[0],H,a[1]],[b[0],H,b[1]]],[0,1,0]);face(o,'wall',[[a[0],0,a[1]],[b[0],0,b[1]],[b[0],H,b[1]],[a[0],H,a[1]]],[a[0]+b[0]-2*CX,0,a[1]+b[1]-2*Z]);}
 // Photographed pale cross bands on the dark stone court, raised slightly to avoid coplanar surfaces.
 if(tier){strip(o,'stripe',[-7.8,23.7],[7.2,23.7],H,H+.012,.78);strip(o,'stripe',[-.5,20.4],[-.5,28.25],H,H+.014,.9);}
 for(let i=1;i<arc.length;i++){const a=arc[i-1],b=arc[i];if((a[1]+b[1])/2<24.9)continue;const radial=(p,r)=>[CX+(p[0]-CX)*r/R,Z+(p[1]-Z)*r/R];for(const[off,sign]of[[-.14,-1],[.14,1]]){const p=radial(a,R+off),q=radial(b,R+off);face(o,'wall',[[p[0],H,p[1]],[q[0],H,q[1]],[q[0],H+.78,q[1]],[p[0],H+.78,p[1]]],[sign*(p[0]+q[0]-2*CX),0,sign*(p[1]+q[1]-2*Z)]);}const p=radial(a,R-.19),q=radial(b,R-.19),r=radial(b,R+.19),s=radial(a,R+.19);face(o,'cap',[[p[0],H+.78,p[1]],[q[0],H+.78,q[1]],[r[0],H+.78,r[1]],[s[0],H+.78,s[1]]],[0,1,0]);}
 for(const q of[[[left[0],Z+2.7],[left[0],Z]],[[right[0],Z+2.7],[right[0],Z]]]){strip(o,'wall',...q,H,H+.74,.28);if(tier)strip(o,'cap',...q,H+.74,H+.85,.36);}
 for(const [x,z]of[[left[0],Z],[right[0],Z],[left[0],Z+2.7],[right[0],Z+2.7],[-7.7,24.9],[6.7,24.9]])pillar(o,x,z,tier);
 sideStair(o,[-12.49954026,23.38994890],[-8.61773390,23.60560481],0.9909515072,12,tier);
 sideStair(o,[11.90552010,23.49777686],[7.59240192,23.85720337],1.4262991387,10,tier);
 // Three narrow doorway treads link the upper forecourt to the church's preserved2.25m sill.
 const nEntry=3;for(let i=0;i<nEntry;i++){const z0=Z+(nEntry-i-1)*.29,z1=z0+.3,y=H+(3.25-H)*(i+1)/nEntry;box(o,'paving',[-2.25,H,z0],[2.25,y,z1],C.paving);}
}
export const buildSkyline=o=>build(o,0),buildDistrict=o=>build(o,1),buildStreet=o=>build(o,2),buildCloseup=o=>build(o,3),buildMaster=o=>build(o,4);

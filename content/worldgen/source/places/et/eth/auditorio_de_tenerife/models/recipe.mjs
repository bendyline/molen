/**
 * Tenerife auditorium exterior. X follows the long symmetry axis to the rooted
 * east end of the wing. Z faces the sea. The four builders resample the same
 * ruled shells, preserving the dark open space between the wing and hall.
 * Dimensions and residual uncertainties are in reference-observations.json.
 */
import { abox, extrude, facade, fbox, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  tile: {slot:'wall',graph:'stucco',roughness:0.44,metallic:0},
  wing: {slot:'roof',graph:'concrete_plain',roughness:0.47,metallic:0},
  soffit: {slot:'trim',graph:'concrete_plain',roughness:0.85,metallic:0},
  glass: {slot:'trim',graph:'metal_painted',roughness:0.22,metallic:0.34},
  screen: {slot:'door',graph:'wood_plain',roughness:0.67,metallic:0},
  ground: {slot:'foundation',graph:'stone_granite',roughness:0.9,metallic:0},
};
const {abs,sin,cos,PI,sqrt}=Math;
const mix=(a,b,t)=>a+(b-a)*t;
const bez=(a,b,c,d,t)=>a*(1-t)**3+3*b*t*(1-t)**2+3*c*t*t*(1-t)+d*t**3;
const white=rgb('eeece4'), rim=rgb('f6f5ef'), warm=rgb('c6bcb1'),shadow=rgb('918983'), glass=rgb('354449'), timber=rgb('663e2d'), dark=rgb('342c2a'), paving=rgb('928680');

function draw(out,level){
 const at=(...n)=>n[level];
 const face=(mat,a,b,c,d,color,flip=false)=>{
   const f=(i,j,k)=>flip?tri(out,mat,i,k,j,color):tri(out,mat,i,j,k,color);
   f(a,b,c);f(a,c,d)
 };
 // A closed double skin. The parameter order on the upper surface is v then u.
 function shell(fn,nu,nv,flip,outer,inner,top,under,edge=white){
   const o=Array.from({length:nu+1},(_,i)=>Array.from({length:nv+1},(_,j)=>fn(i/nu,j/nv)));
   function seam(a,b){face(outer,a[0],b[0],b[1],a[1],edge,flip)}
   for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
     const a=o[i][j],b=o[i+1][j],c=o[i+1][j+1],d=o[i][j+1];
     face(outer,a[0],d[0],c[0],b[0],top,flip);
     face(inner,a[1],b[1],c[1],d[1],under,flip);
     if(!i)seam(d,a);if(i===nu-1)seam(b,c);
     if(!j)seam(a,b);if(j===nv-1)seam(c,d);
   }
 }
 // The shell widens from a knife tip to two spring points, with a shallow
 // central valley above and a deeper crease underneath. Narrow the section
 // normal to the arc, rather than crushing its depth at the upright root.
 function wing(t,v){
   const s=2*v-1,q=abs(s);
   const x=bez(-41,-12,48,58,t),y=bez(34,76,64,0.06,t);
   const slopeX=29*(1-t)**2+120*t*(1-t)+10*t*t;
   const slopeY=42*(1-t)**2-24*t*(1-t)-63.94*t*t;
   const length=Math.hypot(slopeX,slopeY);
   const normal=[-slopeY/length,slopeX/length];
   const z=(.13+29.87*(x+41)/99)*s;
   const rise=9.8*t**5*(1-q*q);
   const crown=(1-q)*sin(PI*t)*(-2.6+9*q);
   const depth=.23+(.25+7.6*(1-q)**1.55)*sin(PI*t)+3*t**6*(1-q);
   const point=h=>[x+normal[0]*h,y+normal[1]*h+rise,z];
   return [point(crown),point(crown-depth)];
 }
 shell(wing,at(11,24,48,84),at(4,8,14,28),false,'wing','soffit',rim,warm)
 // Paired recessed light fittings follow the valley in the soffit.
 if(level===3)for(let k=0;k<19;k++)for(const side of [-1,1]){
   const t=.13+k*.027
   const w=wing(t,1)[1][2]
   const v=.5+side*Math.min(.2,1.05/w)
   // Interpolate on the actual triangles under the wing, where the
   // centre fold departs most from the analytic surface. Each trim ring
   // tapers directly into the soffit around a dark recessed lens.
   const p=(i,r,offset)=>{
     const a=PI*i/8, u=(t+r*cos(a)/113)*84, q=(v+.5*r*sin(a)/w)*28;
     const row=Math.floor(u),col=Math.floor(q),du=u-row,dv=q-col;
     const at=(i,j)=>wing((row+i)/84,(col+j)/28)[1]
     const A=at(0,0),B=du>dv?at(1,0):at(0,1),C=at(1,1);
     return A.map((n,k)=>n*(1-Math.max(du,dv))+B[k]*abs(du-dv)+C[k]*Math.min(du,dv)-(k===1?offset:0))
   }
   for(let i=0;i<16;i++){
     tri(out,'glass',p(0,0,.039),p(i,.152,.054),p(i+1,.152,.054),dark)
     face('soffit',p(i,.152,.054),p(i,.226,-.009),p(i+1,.226,-.009),p(i+1,.152,.054),shadow)
   }
 }
 // Inset the steps above one common buried perimeter at all four levels.
 const stairs=at(1,3,8,13);
 for(let i=0;i<stairs;i++){
   const t=(i+1)/stairs,r=stairs===1?4.615:4.615*(stairs-1-i)/(stairs-1);
   const ring=[[-66-r,0],[-45-r,25+r],[-36,31+r],[26,31+r],[32,25+r],[38,31+r],[60+r,31+r],[60+r,-31-r],[38,-31-r],[32,-25-r],[26,-31-r],[-36,-31-r],[-45-r,-25-r]];
   extrude(out,'ground',ring,i?2.6*i/stairs:-8.3,2.6*t,paving,{bottom:i===0})
 }
 const base=2.6;
 // Sweep a convex cross-section along X. Each ring runs from the inland
 // skirt over the crown to the sea. Cap the two ends against their bases.
 function vault(n,m,fn,slot,color){
   const rings=Array.from({length:n+1},(_,i)=>Array.from({length:m+1},(_,j)=>fn(i/n,2*j/m-1)));
   for(let i=0;i<n;i++){
     const a=rings[i],b=rings[i+1];
     for(let j=0;j<m;j++)face(slot,a[j],a[j+1],b[j+1],b[j],color);
     face(slot,a[m],a[0],b[0],b[m],color)
   }
   for(const [ring,front] of [[rings[0],false],[rings[n],true]]){
     const p=ring[0].map((k,i)=>mix(k,ring[m][i],.5));
     for(let j=0;j<m;j++)tri(out,slot,p,ring[front?j:j+1],ring[front?j+1:j],color)
   }
 }
 // Balcony and louvred doors recessed behind the two exterior arches.
 const foyer=(t,s,y)=>[-43+80*t,y,s*(9.3+13.8*sin(t*PI)**.78)];
 const n=at(6,14,32,44)
 const plan=(width)=>[1,-1].flatMap(s=>Array.from({length:n+1},(_,j)=>{
   const [x,,z]=foyer(s===1?j/n:1-j/n,s,0);return [x,z+s*width]
 }))
 extrude(out,'screen',plan(0),base-.3,11.35,timber,{bottom:true})
 if(level){
   extrude(out,'soffit',plan(1.25),10.86,12.36,white)
   extrude(out,'screen',plan(.85),6.47,6.83,dark)
 }
 for(const side of [-1,1]){
   for(let j=0;j<n&&level;j++){
     const a=foyer(j/n,side,0),b=foyer((j+1)/n,side,0)
     const [p,q]=side===1?[a,b]:[b,a];
     const length=Math.hypot(q[0]-p[0],q[2]-p[2])
     const F=facade([p[0],p[2]],[q[0]-p[0],q[2]-p[2]]);
     const panel=(u,w,y,h,d,c,slot)=>fbox(out,slot,F,u,u+w,y,y+h,.025,d,c,{bottom:true})
     panel(.08,length-.16,6.85,3.93,.15,glass,'glass')
     panel(-.09,.18,6.81,4.13,.57,white,'tile')
     if(level>=2){
       panel(.04,.14,2.62,3.83,.34,dark,'screen')
       panel(.22,length-.28,2.69,3.68,.12,j%5===2?glass:timber,j%5===2?'glass':'screen')
       if(level===3&&j%5!==2)for(let k=0;k<14;k++)panel(.25,length-.34,2.82+.245*k,.084,.193,dark,'screen')
     }
   }
 }
 // The lantern is a tapered shell that rises toward the wing. A pair of
 // dark roof lights follows the widening joint on either side.
 function heart(t,v){
   const x=-49+80*t;
   // Peak at the underside bearing, before the eastern return.
   const h=t<=.83?bez(8,21,39,42.33,t/.83):bez(42.33,39,32,28,(t-.83)/.17);
   const width=7.5+7.35*sin(PI*t)**.82;
   return [x,base+7.35+(h-7.35)*cos(PI*v/2),width*sin(PI*v/2)]
 }
 vault(at(5,10,22,38),at(6,10,20,36),heart,'tile',white)
 for(const s of [-1,1]){
   // Arch lip extends beyond the wall line. The upper rim curves toward
   // the high east shoulder. Its end sections return toward the foyer.
   function cheek(u,v){
     const footX=-37+62*u;
     const topX=-45+75*(1-(1-u)**1.45);
     const x=mix(footX,topX,v);
     const arch=base-.22+13.6*4*u*(1-u);
     const high=base+9+26*(1-(1-u)**1.65);
     const y=mix(arch,high,v)+1.6*sin(v*PI);
     const z=29.7-15.2*v*v+1.4*sin(PI*u)-4.4*u**5*v;
     const thick=.77+1.05*sin(v*PI);
     return [[x,y,s*z],[x,y-thick*.68,s*(z-thick)]]
   }
   // Return the ends into the stair landings instead of leaving open cuts.
   if(level===3)for(const start of [0,1]){
     shell((u,v)=>{
       const [x,y,z]=cheek(start,u)[0];
       const a=mix(z,s*(start?9:7),v), b=mix(y,Math.min(11.65,y),v)
       return [[x,b,a],[x+(start?-1:1)*1.08,b-.42,a]]
     },15,4,(s>0)!==!!start,'tile','soffit',white,warm)
   }
   shell(cheek,at(6,14,30,55),at(2,5,9,15),s>0,'tile','soffit',white,warm)
   // Curved soffit and projecting edge band around the public loggia.
   function arch(u,v){
     const p=cheek(u,0)[0];
     const z=p[2]+s*(.38-v*12);
     const y=p[1]+v*1.9;
     return [[p[0],y+.48,z],[p[0],y-.68,z]]
   }
   shell(arch,at(6,14,30,55),1,s>0,'tile','soffit',rim,warm)
   function skylight(u,v){
     const a=cheek(u,1)[0];
     const b=heart((a[0]+49)/80,.425*s);
     const x=mix(a[0],b[0],v),y=mix(a[1]-.34,b[1]-.18,v)+sin(PI*v)*.52,z=mix(a[2],b[2],v)
     return [[x,y,z],[x,y-.58,z]]
   }
   shell(skylight,at(5,10,20,36),at(1,2,3,5),s>0,'glass','soffit',glass,shadow)
   if(level>=2){
     const ribs=at(0,0,25,42)
     for(let i=1;i<ribs;i++){
       const u=i/ribs
       shell((a,b)=>{const [x,y,z]=skylight(u+a*.0036,b)[0];return [[x,y+.17,z],[x,y-.12,z]]},1,5,s>0,'glass','glass',shadow,shadow)
     }
   }
 }
 // Western prow with paired stair parapets. A three by three grid of
 // round ventilators sits on each sloping wall beside the prow seam.

 // Each ramp drops to the apron. Short flat landings break its slope.
 const length=Math.hypot(22,24);
 const cuts=level?[0,11,16.65,18.05,23.7,25.1,30.75,length]:[0,11,length]
 const heights=level?[12.88,12.88,9.47,9.47,6.06,6.06,2.65,2.65]:[12.88,12.88,2.65];
 for(let i=1;i<cuts.length;i++){
   shell((u,v)=>{
     const t=mix(cuts[i-1],cuts[i],u)/length,y=mix(heights[i-1],heights[i],u)
     const x=mix(-65+22*t,-33.7,v),z=24*t+.04
     return [[x,y,z],[x,2.35,z]]
   },1,1,true,'tile','tile',white,white)
   shell((u,v)=>{
     const t=mix(cuts[i-1],cuts[i],u)/length,y=mix(heights[i-1],heights[i],u)
     const x=mix(-65+22*t,-33.7,v),z=-24*t-.04
     return [[x,y,z],[x,2.35,z]]
   },1,1,false,'tile','tile',white,white)
 }
 for(const s of [-1,1]){
   const F=facade(s===1?[-65,0]:[-43,-24],[s*22,24]);
   const point=(u,y,z)=>F.P(s===1?u:32.55764-u,y,z);
   const box=(a,b,y,h,d,w,c)=>fbox(out,'tile',F,s===1?a:32.55764-b,s===1?b:32.55764-a,y,y+h,d,d+w,c,{bottom:true})
   if(level){
     box(.05,11,12.66,.84,-.5,1.07,rim)
     for(let k=0;k<3;k++){
       const start=11+7.05*k
       shell((u,v)=>{
         const y=13.5-k*3.41-3.41*u;
         return [point(start+u*5.65,y,.61-v*1.28),point(start+u*5.65,y-1,.61-v*1.28)]
       },1,1,s>0,'tile','soffit',rim,shadow)
       if(level===3)for(let m=0;m<18;m++){
         const a=start+5.65*m/18;
         const h=12.88-k*3.41-3.41*m/18;
         box(a,a+.314,h-1.7,1.712,-3.35,2.68,white)
       }
       box(start+5.64,start+7.04,9.45-k*3.41,.64,-.58,1.09,rim)
     }
     for(let i=0;i<3;i++)for(let j=0;j<3;j++){
       const u=3.2+1.8*i,y=6.25+1.46*j;
       const circle=(v,r,z)=>point(u+r*cos(2*PI*v),y+r*sin(2*PI*v),z);
       const count=at(0,6,12,24);
       for(let k=0;k<count;k++){
         const a=k/count,b=(k+1)/count;
         tri(out,'glass',point(u,y,.065),circle(s===1?a:b,.46,.065),circle(s===1?b:a,.46,.065),dark)
         if(level>=2)face('tile',circle(a,.46,.065),circle(b,.46,.065),circle(b,.56,.185),circle(a,.56,.185),rim,s>0)
       }
       if(level===3)for(let k=-2;k<=2;k++){const w=sqrt(.185-(.145*k)**2);box(u-w,u+w,y+k*.145,.044,.093,.061,shadow)}
     }
   }
 }
 // East fly tower, wing bearing and the flights at the back.
 const count=at(1,4,12,24)
 for(let k=0;k<count;k++){
   const z=29-20*k/count;
   abox(out,'ground',[31.4,2.38+k*6.5/count,-z],[55,2.64+(k+1)*6.5/count,z],paving);
 }
 abox(out,'soffit',[29.9,2.42,-9.4],[54,11.6,9.4],shadow)
 abox(out,'tile',[22.5,2.47,-11],[32.2,36,11],white)
 abox(out,'soffit',[16.97,44.46,-.41],[17.84,46.16,.41],warm)
}
const build=outward(draw,{maxTriangles:[1000,4000,16000,64000],dropUnseen:true});
export const skyline=out=>build(out,0);
export const district=out=>build(out,1);
export const street=out=>build(out,2);
export const closeup=out=>build(out,3);
export const buildMaster=closeup;


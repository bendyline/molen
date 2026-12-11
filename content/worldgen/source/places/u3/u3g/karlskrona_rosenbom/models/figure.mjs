import {box,quad,tube} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import {normalFor,normalize,cross,beam} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {rgb} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {lettering} from '../../../../../../../../packages/worldgen/scripts/stadium-lettering.mjs';
export const surfaces={paint:{slot:'wall',graph:'wood_plain',roughness:.72},base:{slot:'foundation',graph:'wood_plain',roughness:.88}};
const C={coat:rgb('624c49'),dark:rgb('242b31'),cream:rgb('ddd7be'),gold:rgb('c19a46'),breeches:rgb('bc884f'),skin:rgb('c1a378'),hair:rgb('a1a29a'),groove:rgb('686f6a'),board:rgb('eeeae0'),eye:rgb('393d3b'),sack:rgb('a49169'),base:rgb('d7d7cf')};
function face(o,k,p,n,color){if(normalFor(...p.slice(0,3)).reduce((a,v,i)=>a+v*n[i],0)<0)p.reverse();const norm=normalFor(...p.slice(0,3));if(p.length===3)o.addTriangle(k,'palette:#ffffff',p,norm,[[0,0],[1,0],[1,1]],color);else quad(o,k,p,norm,color);}
function ellipsoid(o,k,center,radii,color,n=12,m=6,transform=p=>p){
 const p=(j,i)=>{const a=j/n*2*Math.PI,b=-Math.PI/2+i/m*Math.PI;return transform([center[0]+radii[0]*Math.cos(b)*Math.cos(a),center[1]+radii[1]*Math.sin(b),center[2]+radii[2]*Math.cos(b)*Math.sin(a)]);};const mid=transform(center);
 for(let i=0;i<m;i++)for(let j=0;j<n;j++){let ps=i===0?[p(j,0),p(j+1,1),p(j,1)]:i===m-1?[p(j,i),p(j+1,i),p(j,m)]:[p(j,i),p(j+1,i),p(j+1,i+1),p(j,i+1)];const c=ps[0].map((_,a)=>ps.reduce((s,v)=>s+v[a],0)/ps.length);face(o,k,ps,c.map((v,a)=>v-mid[a]),color);}
}
function profile(o,rows,n,color,{cx=0,cz=0,cap=true}={}){
 const p=(r,a)=>[cx+r[1]*Math.cos(a),r[0],cz+r[2]*Math.sin(a)];
 for(let i=1;i<rows.length;i++)for(let j=0;j<n;j++){const a=j*2*Math.PI/n,b=(j+1)*2*Math.PI/n;face(o,'paint',[p(rows[i-1],a),p(rows[i-1],b),p(rows[i],b),p(rows[i],a)],[Math.cos((a+b)/2),0,Math.sin((a+b)/2)],color);}
 if(cap)for(const [r,sign]of[[rows[0],-1],[rows.at(-1),1]])for(let j=0;j<n;j++)face(o,'paint',[[cx,r[0],cz],p(r,j*2*Math.PI/n),p(r,(j+1)*2*Math.PI/n)],[0,sign,0],color);
}
function limb(o,a,b,r0,r1,color,n){const axis=normalize(b.map((v,i)=>v-a[i])),u=normalize(cross(axis,[0,0,1])),v=cross(axis,u),p=(q,r,t)=>q.map((x,i)=>x+r*(u[i]*Math.cos(t)+v[i]*Math.sin(t)));for(let j=0;j<n;j++){const t=j*2*Math.PI/n,t1=(j+1)*2*Math.PI/n;face(o,'paint',[p(a,r0,t),p(a,r0,t1),p(b,r1,t1),p(b,r1,t)],u.map((x,i)=>x*Math.cos((t+t1)/2)+v[i]*Math.sin((t+t1)/2)),color);face(o,'paint',[a,p(a,r0,t),p(a,r0,t1)],axis.map(x=>-x),color);face(o,'paint',[b,p(b,r1,t1),p(b,r1,t)],axis,color);}}
function buckle(o,x,y,z,w,h,stroke){for(const[a,b]of[[[x-w/2,y-h/2,z],[x+w/2,y-h/2,z]],[[x+w/2,y-h/2,z],[x+w/2,y+h/2,z]],[[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]],[[x-w/2,y+h/2,z],[x-w/2,y-h/2,z]]])tube(o,'paint',a,b,stroke,C.gold,6);}
const extraGlyphs={O:[[[.2,0],[0,.2],[0,.8],[.2,1],[.8,1],[1,.8],[1,.2],[.8,0],[.2,0]]],J:[[[1,1],[1,.18],[.8,0],[.2,0],[0,.2]]],U:[[[0,1],[0,.2],[.2,0],[.8,0],[1,.2],[1,1]]],G:[[[1,.8],[.8,1],[.2,1],[0,.8],[0,.2],[.2,0],[1,0],[1,.5],[.55,.5]]],Y:[[[0,1],[.5,.5],[1,1]],[[.5,.5],[.5,0]]],1:[[[.2,.75],[.5,1],[.5,0]],[[.2,0],[.8,0]]],2:[[[0,.8],[.2,1],[.8,1],[1,.8],[1,.65],[0,0],[1,0]]],'.':[[[.45,.02],[.55,.02]]],':':[[[.45,.25],[.55,.25]],[[.45,.70],[.55,.70]]]};
function inscription(o,text,y){const width=.397,height=.024,step=width/text.length,w=step*.75,ascii=text.normalize('NFD').replace(/[\u0300-\u036f]/g,'');lettering(o,ascii,{width,height,y,z:.383,color:C.eye,slot:'paint',stroke:.0016});for(let i=0;i<text.length;i++){const x=(i-text.length/2)*step;for(const line of extraGlyphs[ascii[i]]??[])for(let j=1;j<line.length;j++)beam(o,'paint',[x+line[j-1][0]*w,y+line[j-1][1]*height,.383],[x+line[j][0]*w,y+line[j][1]*height,.383],.0016,.0016,C.eye);if('ÖÄ'.includes(text[i]))for(const dx of[.25,.75])box(o,'paint',[x+dx*w-.001,y+height+.002,.3825],[x+dx*w+.001,y+height+.004,.384],C.eye);if(text[i]==='Å')for(let j=0;j<6;j++){const a=j*Math.PI/3,b=(j+1)*Math.PI/3;beam(o,'paint',[x+.5*w+.002*Math.cos(a),y+height+.004+.002*Math.sin(a),.383],[x+.5*w+.002*Math.cos(b),y+height+.004+.002*Math.sin(b),.383],.001,.001,C.eye);}}}
export function build(o,tier=4){const n=[6,8,12,16,20][tier],m=[3,4,6,8,10][tier],e=(p,r,c,nn=n,mm=m)=>ellipsoid(o,'paint',p,r,c,nn,mm);
 // A separate low plinth, not the adjoining church step or retaining wall.
 box(o,'base',[-.36,0,-.28],[.36,.12,.35],C.base);
 for(const x of[-.125,.125]){
  e([x,.205,.095],[.105,.09,.20],C.dark); // buckled shoes
  profile(o,[[.23,.07,.07],[.46,.09,.085],[.70,.085,.08]],n,C.cream,{cx:x,cz:0});
  profile(o,[[.67,.105,.10],[.83,.12,.12]],n,C.breeches,{cx:x,cz:0});
  if(tier>0){for(const z of[.14,.225])box(o,'paint',[x-.05,.285,z-.008],[x+.05,.299,z+.008],C.gold);for(const xx of[x-.05,x+.05])box(o,'paint',[xx-.008,.285,.14],[xx+.008,.299,.225],C.gold);}
 }
 // Carved long coat and actual forward-reaching right arm; the other hand supports the board.
 profile(o,[[.78,.285,.175],[1.00,.26,.17],[1.16,.225,.175],[1.36,.26,.19],[1.50,.24,.17],[1.55,.17,.13]],n,C.coat);
 limb(o,[-.225,1.46,.035],[-.365,1.36,.28],.13,.115,C.coat,n);
 limb(o,[-.365,1.36,.28],[-.41,1.40,.56],.115,.10,C.coat,n);
 e([-.41,1.405,.65],[.085,.043,.145],C.skin);
 if(tier){for(let i=0;i<4;i++)e([-.47+i*.035,1.42,.749],[.018,.024,.065],C.skin,Math.max(6,n-4),6);e([-.32,1.43,.645],[.036,.035,.066],C.skin,8,6);}
 limb(o,[.23,1.46,.015],[.30,1.08,.08],.12,.105,C.coat,n);
 limb(o,[.30,1.08,.08],[.33,.91,.33],.105,.085,C.coat,n);
 e([.33,.91,.37],[.10,.045,.055],C.skin);
 // White sign with its shallow rolled lip, in the left hand (viewer right).
 box(o,'paint',[.10,.93,.345],[.56,1.56,.38],C.board);
 box(o,'paint',[.09,1.55,.34],[.57,1.575,.395],C.board);
 if(tier)for(let i=0;i<4;i++)e([.245+i*.043,.93,.405],[.021,.045,.024],C.skin,Math.max(6,n-4),6);
 // Broad dark belt and gold buckle.
 profile(o,[[1.07,.257,.187],[1.17,.239,.188]],n,C.dark);
 if(tier)buckle(o,0,1.12,.199,.135,.092,.012);
 else box(o,'paint',[-.065,1.08,.193],[.065,1.17,.215],C.gold);
 face(o,'paint',[[-.12,1.52,.17],[.12,1.52,.17],[0,1.31,.19]],[0,0,1],C.cream);
 if(tier){for(const y of[1.23,1.29])e([0,y,.194],[.018,.018,.012],C.gold,8,4);for(const y of[1.39,1.43])box(o,'paint',[-.015,y,.19],[.015,y+.008,.195],C.dark);}
 // Stock-still head, shaped nose, heavy brows and the distinctive long beard.
 e([0,1.716,.015],[.142,.195,.128],C.skin);
 e([0,1.69,-.085],[.15,.22,.075],C.hair);
 e([0,1.56,.13],[.14,.16,.075],C.hair);
 e([-.147,1.67,-.002],[.065,.22,.105],C.hair);e([.147,1.67,-.002],[.065,.22,.105],C.hair);
 if(tier){e([0,1.712,.151],[.037,.06,.044],C.skin);e([0,1.632,.176],[.052,.014,.013],C.dark);
  for(const x of[-.067,.067]){e([x,1.77,.12],[.037,.018,.013],C.groove,8,4);e([x,1.766,.131],[.022,.009,.008],C.cream,8,4);e([x,1.766,.139],[.007,.007,.004],C.eye,6,3);limb(o,[x-.036,1.805,.117],[x+.033,1.80,.126],.012,.009,C.hair,6);}
  // Paired moustache and flowing carved beard locks, not a flat beard decal.
  for(const x of[-.045,.045])e([x,1.659,.168],[.057,.019,.028],C.hair,8,4);
  const locks=tier===1?5:9;for(let i=0;i<locks;i++){const x=(i-(locks-1)/2)*.026,cy=1.53+.03*Math.abs(x)/.105;e([x,cy,.18],[.017,.107,.024],i%3===0?C.groove:C.hair,6,tier>1?6:3);}
  for(const side of[-1,1])for(let i=0;i<(tier>1?4:2);i++)e([side*(.147+.009*Math.sin(i)),1.60+i*.065,.06],[.037,.073,.042],i%2?C.hair:C.groove,6,4);
 }
 // Dark broad brim and domed crown, closed in the resting pose.
 profile(o,[[1.885,.30,.23],[1.907,.305,.235],[1.925,.29,.225]],n,C.dark);
 profile(o,[[1.915,.165,.15],[2.02,.16,.145],[2.08,.13,.125],[2.105,.07,.07]],n,C.dark);
 if(tier>0)profile(o,[[1.925,.167,.152],[1.947,.167,.152]],n,C.groove);
 // Visible pack and supporting timber are independently colored, without surrounding landscaping.
 e([.075,1.31,-.20],[.22,.24,.105],C.sack);
 box(o,'paint',[-.055,.12,-.22],[.055,1.20,-.15],C.coat);
 if(tier>0){limb(o,[.19,1.50,-.09],[.19,1.05,-.17],.023,.023,C.sack,6);for(const side of[-1,1])face(o,'paint',[[side*.02,.79,.177],[side*.13,1.055,.175],[side*.13,.82,.18]],[0,0,1],C.coat);}
 if(tier>=2){
  const rows=['ÖDMJUKAST JAG ER BER','FAST RÖSTEN ÄR NOG MATT','KOM LÄGG EN PENNING NER','MEN LYFTEN UPPÅ MIN HATT','SÄLL ÄR DEN SOM LÅTER SIG','VÅRDA OM DEN FATTIGE','KON. DAV. 41:2'];
  const shifted={...o,addQuad:(slot,ref,p,no,uv,c)=>o.addQuad(slot,ref,p.map(q=>[q[0]+.33,q[1],q[2]]),no,uv,c),addTriangle:(slot,ref,p,no,uv,c)=>o.addTriangle(slot,ref,p.map(q=>[q[0]+.33,q[1],q[2]]),no,uv,c),addConvexPolygon:(slot,ref,p,no,uv,c)=>o.addConvexPolygon(slot,ref,p.map(q=>[q[0]+.33,q[1],q[2]]),no,uv,c)};
  rows.forEach((t,i)=>inscription(shifted,t,1.49-i*.071));
 }else if(tier===1){for(let j=0;j<7;j++)box(o,'paint',[.15,1.48-j*.071,.381],[.51,1.484-j*.071,.384],C.groove);}
}
export const buildSkyline=o=>build(o,0),buildDistrict=o=>build(o,1),buildStreet=o=>build(o,2),buildCloseup=o=>build(o,3),buildMaster=o=>build(o,4);



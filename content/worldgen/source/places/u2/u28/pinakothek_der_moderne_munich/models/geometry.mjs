import {readFileSync} from 'node:fs';
import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import {beam,normalFor} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {rgb} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {box,quad,tube} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces={
  base:{graph:'stone_granite',slot:'foundation',roughness:.92},
  concrete:{graph:'concrete_plain',slot:'wall',roughness:.90},
  roof:{graph:'concrete_panel',slot:'roof',roughness:.91},
  steel:{graph:'metal_painted',slot:'trim',roughness:.64,metallic:.24},
  glass:{localRef:'palette:#ffffff',slot:'window',roughness:.26,metallic:.24},
};
// Heights stand on the 1 m ground survey (515.4 m). The open LoD2 building model gives the roof at 531.9 to 532.5 m,
// the low entrance roof at 529.2 m, the drum ring at 539.8 m and the crown at 540.4 m.
const {west,east,front,rear,portico,loggia,entrance,rotunda,levels}=JSON.parse(readFileSync(new URL('./site-controls.json',import.meta.url)));
const stone=rgb('9d9a94'), warm=rgb('c0bfba'), shadow=rgb('a6a5a0'), gravel=rgb('8c8a86');
const silver=rgb('a7b0ae'), blue=rgb('566c76'), pale=rgb('83a3ac'), steel=rgb('7f8989'), joint=rgb('8f8d86');
const {top,slab,canopy,floor,foot,ring}=levels;
function face(out,k,p,d,tint){
  if(normalFor(...p.slice(0,3)).reduce((v,n,i)=>v+n*d[i],0)<0)p.reverse();
  quad(out,k,p,normalFor(...p.slice(0,3)),tint);
}
function triangle(out,k,p,d,tint){
  if(normalFor(...p).reduce((v,n,i)=>v+n*d[i],0)<0)p.reverse();
  out.addTriangle(k,'palette:#ffffff',p,normalFor(...p),p.map(([x,y,z])=>[x+z,y]),tint);
}
function panel(out,a,b,low,high,k,tint){
 const d=[b[1]-a[1],0,a[0]-b[0]];
 face(out,k,[[a[0],low,a[1]],[b[0],low,b[1]],[b[0],high,b[1]],[a[0],high,a[1]]],d,tint);
}
const arc=(from,to,n,r)=>Array.from({length:n+1},(_,i)=>{
  const a=(from+(to-from)*i/n)*Math.PI/180;
  return [rotunda.center[0]+r*Math.cos(a),rotunda.center[1]+r*Math.sin(a)];
});
const [cx,cz]=rotunda.center;
const meet=Math.atan2(entrance.inner[1]-cz,entrance.inner[0]-cx)*180/Math.PI;
/** The closed galleries: the full plan without the north portico, the low entrance roof and the south-east loggia. */
function galleries(n){
  return [
    [east,front],[portico.wall,front],[portico.wall,entrance.tip],entrance.inner,
    ...arc(meet,180,n,rotunda.radius).slice(1,-1),[cx-rotunda.radius,portico.end],
    [west,portico.end],[west,rear],[loggia.wall,rear],[loggia.wall,loggia.end],[east,loggia.end],
  ];
}
function sheet(out,k,points,y,up,tint){
  const cut=earcut(points.flat());
  for(let i=0;i<cut.length;i+=3)triangle(out,k,cut.slice(i,i+3).map(j=>[points[j][0],y,points[j][1]]),[0,up,0],tint);
}
/** Windows on a wall that faces along x: a dark pane 4 cm in front of the wall with a pale frame. */
function panes(out,tier,x,side,z0,z1,low,high,columns,rows,tint=blue){
  const at=(z,y,d)=>[x+side*d,y,z];
  face(out,'glass',[at(z0,low,.04),at(z1,low,.04),at(z1,high,.04),at(z0,high,.04)],[side,0,0],tint);
  if(tier<2)return;
  const bar=(za,zb,ya,yb)=>box(out,'steel',[Math.min(x+side*.04,x+side*.13),ya,za],[Math.max(x+side*.04,x+side*.13),yb,zb],steel);
  for(let i=0;i<=columns;i++){const z=z0+(z1-z0)*i/columns;bar(z-.05,z+.05,low,high);}
  for(let j=0;j<=rows;j++){const y=low+(high-low)*j/rows;bar(z0,z1,y-.045,y+.045);}
}
function walls(out,tier){
  const plan=galleries([4,6,8,10][tier]);
  for(let i=0;i<plan.length;i++){
    const a=plan[i],b=plan[(i+1)%plan.length];
    const underRoof=i>=2&&i<plan.length-6;
    // Below the low entrance roof the glazed lobby stands in front of these walls.
    panel(out,a,b,underRoof&&i>2?canopy:-.02,top,'concrete',a[0]===b[0]&&a[0]>0||a[1]===rear?shadow:warm);
    if(!underRoof||i===2)panel(out,a,b,foot,-.02,'base',stone);
  }
  sheet(out,'roof',plan,top,1,gravel);
  if(tier===0)return;
  // The survey model divides the long walls into 20.7 m bays with 3 m joints.
  if(tier>=2)for(const z of [70.6,49.8,46.8,26.1,23,2.3,-.8,-17.5,-21,-48.6,-51.6]){
    if(z>loggia.end)box(out,'concrete',[east-.05,.1,z-.05],[east+.04,top-.05,z+.05],joint);
    if(z<portico.end)box(out,'concrete',[west-.04,.1,z-.05],[west+.05,top-.05,z+.05],joint);
  }
}
function windows(out,tier){
  // One band of large panes runs along the foot of the walls. It is seen in photographs of the north side only.
  const bay=6.95,width=5.6;
  const skip=tier===0?2:1;
  for(let j=0;j<10;j+=skip)panes(out,tier,west,-1,-2.2-j*bay-width*skip-(skip-1)*(bay-width),-2.2-j*bay,1.0,4.9,3,2);
  for(let j=0;j<4;j+=skip)panes(out,tier,portico.wall,-1,44.4+j*bay,44.4+j*bay+width*skip+(skip-1)*(bay-width),.75,4.75,2,2);
  panes(out,tier,portico.wall,-1,39.4,42.6,floor,slab-.4,2,6);
  for(let j=0;j<12;j+=skip)panes(out,tier,east,1,70-(j+skip)*bay+(bay-width),70-j*bay,1.0,4.9,3,2);
  // The winter garden is glazed to the roof.
  panes(out,tier,east,1,loggia.end+1.2,-20,.5,slab-.4,tier===3?9:5,5,pale);
}
function deck(out,[x0,x1],[z0,z1],y,tier){
  box(out,'base',[x0,foot,z0],[x1,y,z1],stone);
  if(tier>=2)box(out,'base',[x0-.02,y-.13,z0-.02],[x1,y-.03,z1+.02],shadow);
}
function column(out,x,z,high,r,n){tube(out,'concrete',[x,floor-.02,z],[x,high+.02,z],r,warm,n);}
function openRoofs(out,tier){
  const sides=[6,8,12,16][tier];
  // North portico: a thin full-height roof slab over one row of slender round columns.
  deck(out,[west,portico.wall+.02],[portico.end-.02,front],floor,tier);
  box(out,'concrete',[west,slab,portico.end-.02],[portico.wall+.02,top-.05,front],warm);
  sheet(out,'roof',[[west,portico.end],[portico.wall,portico.end],[portico.wall,front],[west,front]],top,1,gravel);
  for(let i=0;i<7;i++)column(out,west+3.1,8+i*10,slab,.33,sides);
  // Low entrance roof between the diagonal gallery wall and the drum, with the glazed lobby set back below it.
  const low=[[portico.wall,portico.end],[portico.wall,entrance.tip],entrance.inner,...arc(meet,180,[4,6,8,10][tier],rotunda.radius).slice(1,-1),[cx-rotunda.radius,portico.end]];
  sheet(out,'roof',low,canopy,1,gravel);
  sheet(out,'concrete',low,canopy-.5,-1,warm);
  face(out,'concrete',[[portico.wall,canopy-.5,portico.end],[portico.wall,canopy-.5,entrance.tip],[portico.wall,canopy,entrance.tip],[portico.wall,canopy,portico.end]],[-1,0,0],warm);
  const lobbyEnd=entrance.tip+(entrance.lobby-portico.wall)*(entrance.inner[1]-entrance.tip)/(entrance.inner[0]-portico.wall);
  box(out,'base',[portico.wall,foot,portico.end-.02],[entrance.lobby+.1,floor,lobbyEnd+8.6],stone);
  panes(out,tier,entrance.lobby,-1,portico.end,lobbyEnd,floor,canopy-.5,12,4);
  for(let i=0;i<4;i++)column(out,portico.wall+1.6,4+i*8,canopy-.5,.27,sides);
  // South-east loggia at the winter garden corner.
  deck(out,[loggia.wall-.02,east],[rear,loggia.end+.02],floor,tier);
  box(out,'concrete',[loggia.wall-.02,slab,rear],[east,top-.05,loggia.end+.02],warm);
  sheet(out,'roof',[[loggia.wall,rear],[east,rear],[east,loggia.end],[loggia.wall,loggia.end]],top,1,gravel);
  for(const [x,z] of [[east-1.6,rear+1.6],[east-1.6,rear+8.6],[east-1.6,rear+15.6],[loggia.wall+2.2,rear+1.6]])column(out,x,z,slab,.33,sides);
  panes(out,tier,loggia.wall,1,rear+1,loggia.end-.4,floor,slab-.4,8,5);
}
/** An upright drum with a flat ring; the glass dome springs inside it and rises just above the ring. */
function drum(out,tier){
  const n=[16,28,40,56][tier];
  const circle=([y,r])=>Array.from({length:n},(_,j)=>{const a=j*2*Math.PI/n;return [cx+r*Math.cos(a),y,cz+r*Math.sin(a)];});
  const band=(lower,upper,k,out3,tint)=>{
    const p=circle(lower),q=circle(upper);
    for(let j=0;j<n;j++){
      const m=(j+1)%n,a=(j+.5)*2*Math.PI/n;
      face(out,k,[p[j],p[m],q[m],q[j]],out3(Math.cos(a),Math.sin(a)),typeof tint==='function'?tint(j):tint);
    }
  };
  const R=rotunda.radius,r=rotunda.glassRadius;
  band([canopy-.02,R],[ring,R],'concrete',(c,s)=>[c,0,s],warm);
  band([ring,R],[ring,r],'roof',()=>[0,1,0],gravel);
  const domeRings=tier===0?rotunda.dome.filter((_,i)=>i%2===0):rotunda.dome;
  band(domeRings[0],[ring,r],'concrete',(c,s)=>[-c,0,-s],shadow);
  for(let i=1;i<domeRings.length;i++)band(domeRings[i-1],domeRings[i],'glass',(c,s)=>[c*.4,1,s*.4],(j)=>(j+i)%5===0?blue:pale);
  const head=circle(domeRings.at(-1));
  for(let j=0;j<n;j++)triangle(out,'glass',[head[j],head[(j+1)%n],[cx,rotunda.crown,cz]],[0,1,0],pale);
  if(tier<2)return;
  const lines=domeRings.map(circle);
  for(let i=1;i<lines.length;i++)for(let j=0;j<n;j+=2)beam(out,'steel',lines[i-1][j],lines[i][j],.06,.06,silver);
}
// The 2024 Bavarian orthophoto shows extensive translucent fields in four roof quadrants.
// Keep the outer service strips, diagonal bands and the existing round rotunda clear.
function skylights(out, tier) {
  const fields = [
    [[-23, 51], [32, 51], [32, 70], [-23, 70]],
    [[3.5, 19], [32, 19], [32, 49.5], [3.5, 49.5]],
    [[18.5, 2.5], [32, 2.5], [32, 18.3], [18.5, 18.3]],
    [[-24.5, 45.3], [-1.3, 45.3], [-1.3, 21.3], [-8.4, 18.5]],
    [[-32.3, -47.5], [-3.8, -47.5], [-3.8, -20], [-16.8, -20], [-21.2, -0.9], [-32.3, -0.9]],
    [[-32.3, -70], [22.5, -70], [22.5, -49.2], [-32.3, -49.2]],
    [[-1.7, -45.8], [23.4, -45.8], [9.3, -18.5], [-1.7, -20.5]],
  ];
  const glazing = rgb('dae3df');
  const division = rgb('bccbc6');
  function sheet(ring, y, tint) {
    const points = earcut(ring.flat());
    for (let index = 0; index < points.length; index += 3) {
      const vertices = points.slice(index, index + 3).map(i => [ring[i][0], y, ring[i][1]]);
      triangle(out, 'roof', vertices, [0, 1, 0], tint);
    }
  }
  // The survey model lists the winter garden's glass roof as its own surface.
  sheet([[24.2, -43], [25, -20], [31, -20], [31, -56]], top + .06, pale);
  for (const [index, field] of fields.entries()) {
    sheet(field, top + .06, glazing);
    if (index === 3 || index === 6 || index === 4) continue;
    const [x0, z0] = field[0];
    const [x1, z1] = field[2];
    const seams = tier === 0 ? 4 : 7;
    for (let j = 1; j < seams; j++) {
      const x = x0 + (x1 - x0) * j / seams;
      sheet([[x - .095, z0], [x + .095, z0], [x + .095, z1], [x - .095, z1]], top + .12, division);
    }
  }
}
function build(out,tier){walls(out,tier);windows(out,tier);openRoofs(out,tier);drum(out,tier);skylights(out,tier);}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);

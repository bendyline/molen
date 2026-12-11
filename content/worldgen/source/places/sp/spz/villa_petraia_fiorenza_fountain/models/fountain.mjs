import { loft, beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { face, palette } from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { ellipse, span, meshOrganic } from './organic.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  marble: { slot: 'trim', graph: 'stone_marble', roughness: .83 },
  aged: { slot: 'foundation', graph: 'stone_marble', roughness: .94 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: .68, metallic: .65 },
};
const p = palette({ stone: 'deded4', shadow: 'c5c7bd', edge: 'b4b7ab', bronze: '485b53', bronzeLight: '56685d' });
const tau = Math.PI * 2;
const [cx, cz] = site.center;
const a = site.planAngle, c = Math.cos(a), s = Math.sin(a);
const world = ([x,y,z]) => [cx+c*x-s*z,y,cz+s*x+c*z];
const ring = (r,y,n,phase=0) => Array.from({length:n},(_,i)=>{
  const t=phase-i/n*tau;
  return world([r*Math.cos(t),y,r*Math.sin(t)]);
});
function turned(out,slot,profile,n,color,phase=0) {
  if(n===6&&profile.length>6)profile=profile.filter((_,i)=>i===0||i===profile.length-1||i%3===1);
  loft(out,slot,profile.map(([r,y])=>ring(r,y,n,phase)),color,{cap:false});
}
function square(out,size,bottom,top,color) {
  loft(out,'marble',[bottom,top].map(y=>[[-size,y,-size],[-size,y,size],[size,y,size],[size,y,-size]].map(world)),color);
}
function tube(out,slot,points,width,color,lod) {
  for(let i=0;i<points.length-1;i++)beam(out,slot,world(points[i]),world(points[i+1]),width,width,color);
}
function basin(out,lod) {
  const y=.65;
  // The actual outer basin has eight broad bowed faces and a rounded, weathered lip.
  const profile=lod===0 ? [[3.02,site.base],[3.11,.28],[3.17,y],[2.76,y],[2.76,-.4]]
    : [[3.02,site.base],[3.02,-.13],[3.11,-.10],[3.12,-.04],[3.06,.02],[3.09,.10],
      [3.19,.18],[3.24,.33],[3.23,.43],[3.12,.49],[3.28,.52],[3.30,.60],[3.25,.66],
      [2.88,.68],[2.77,.63],[2.75,.56],[2.76,-.42]];
  // Radius is the apothem; this lets the whole quantized mapped pool remain inside the rim.
  const n=8,phase=Math.PI/8;
  for(let j=0;j<profile.length-1;j++){
    const a=ring(profile[j][0]/Math.cos(Math.PI/8),profile[j][1],n,phase);
    const b=ring(profile[j+1][0]/Math.cos(Math.PI/8),profile[j+1][1],n,phase);
    for(let i=0;i<n;i++){
      const k=(i+1)%n,center=a[i].map((v,t)=>(v+a[k][t]+b[i][t]+b[k][t])/4);
      const normal=[center[0]-cx,0,center[2]-cz];
      if(j>=profile.length-3)normal[0]*=-1,normal[2]*=-1;
      if(Math.abs(profile[j][1]-profile[j+1][1])<.055)normal[1]=profile[j][0]<profile[j+1][0]?-4:4;
      face(out,j>=profile.length-6?'aged':'marble',[a[i],a[k],b[k],b[i]],normal,j>=profile.length-5?p.edge:p.stone);
    }
  }
  face(out,'aged',ring(3.00,.25,8,phase),[0,1,0],p.shadow);
  square(out,.65,-.45,.72,p.shadow);
  square(out,.67,.67,.79,p.stone);
  square(out,.60,.79,1.64,p.stone);
  square(out,.70,1.64,1.71,p.shadow);
  square(out,.83,1.71,1.86,p.stone);
  if(lod>=1)for(let side=0;side<4;side++){
    const t=side/4*tau,rotate=([x,y,z])=>[x*Math.cos(t)+z*Math.sin(t),y,-x*Math.sin(t)+z*Math.cos(t)];
    const q=[[-.43,.90,.606],[.43,.90,.606],[.43,1.53,.606],[-.43,1.53,.606]];
    for(let i=0;i<4;i++)tube(out,'marble',[rotate(q[i]),rotate(q[(i+1)%4])],.018,p.shadow,lod);
  }
}

function scroll(out,lod,angle) {
  const turn=([x,y,z])=>world([x*Math.cos(angle)+z*Math.sin(angle),y,-x*Math.sin(angle)+z*Math.cos(angle)]);
  const pieces=[ellipse([0,2.05,.45],[.20,.20,.17]),ellipse([0,2.30,.30],[.14,.22,.13]),
    span([0,1.93,.51],[0,2.15,.54],.12,.13,.06),span([0,2.16,.40],[0,2.48,.48],.075,.08,.05),
    ellipse([0,2.52,.49],[.10,.11,.09]),span([-.11,2.25,.30],[-.25,2.45,.47],.065,.065,.025),
    span([.11,2.25,.30],[.25,2.45,.47],.065,.065,.025),
    ellipse([-.24,1.96,.38],[.16,.12,.17]),ellipse([.24,1.96,.38],[.16,.12,.17])];
  meshOrganic(out,'marble',pieces,turn,[-.48,1.79,.04],[.96,.90,.75], [.19,.105,.050,.036][lod],.035,0,()=>p.stone);
}
function structure(out,lod) {
  const n=[6,12,32,48][lod];
  turned(out,'marble',[[.42,1.82],[.37,1.99],[.24,2.25],[.28,2.50],[.42,2.60],[.44,2.67]],n,p.stone);
  for(let i=0;i<4;i++)scroll(out,lod,i/4*tau);
  const bowl=lod===0?[[.34,2.62],[1.28,2.84],[1.35,3.03],[1.26,3.08],[.32,2.86]]:
    [[.34,2.61],[.47,2.64],[.48,2.69],[.66,2.72],[.99,2.79],[1.24,2.88],
      [1.32,2.97],[1.35,3.09],[1.39,3.11],[1.39,3.16],[1.30,3.18],[1.27,3.12],[1.18,3.01],[.52,2.85],[.32,2.85]];
  turned(out,'marble',bowl,n,p.stone);
  turned(out,'marble',[[.23,2.83],[.23,3.13],[.31,3.20],[.37,3.22],[.39,3.29],[.33,3.40],
    [.28,3.45],[.27,3.50],[.31,3.53],[.31,3.60],[.20,3.66],[.18,4.41],
    [.20,4.45],[.20,4.49],[.26,4.53],[.26,4.60],[.19,4.66]],n,p.stone);
  turned(out,'marble',[[.17,4.60],[.30,4.65],[.48,4.75],[.54,4.80],[.56,4.91],
    [.52,4.95],[.47,4.94],[.42,4.85],[.14,4.76]],n,p.stone);
  turned(out,'marble',[[.18,4.78],[.19,4.96],[.17,5.01],[.16,5.15],[.22,5.20],[.22,5.25]],n,p.stone);
  turned(out,'bronze',[[.17,5.25],[.20,5.27],[.18,5.31],[.14,5.35]],n,p.bronze);
  if(lod>=1){
    // Relief garlands, hanging folds and leaf ribs, kept as silhouette detail at close range.
    for(let i=0;i<12;i++){
      const t=i/12*tau;
      const points=Array.from({length:lod===1?4:7},(_,j)=>{
        const f=j/(lod===1?3:6),v=t+(f-.5)*tau/12;
        return [1.345*Math.cos(v),3.075-.09*Math.sin(Math.PI*f),1.345*Math.sin(v)];
      });
      tube(out,'marble',points,lod===1?.025:.033,p.shadow,lod);
    }
    for(let i=0;i<6;i++){
      const t=i/6*tau;
      tube(out,'marble',[[.192*Math.cos(t),3.68,.192*Math.sin(t)],
        [.24*Math.cos(t+.11),4.02,.24*Math.sin(t+.11)],
        [.192*Math.cos(t),4.39,.192*Math.sin(t)]],.026,p.stone,lod);
    }
  }
}
function venus(out,lod) {
  // The present-day copy has a lifted elbow, left-turned head and a bent forward knee.
  // Unioned anatomy is authored for this pose; it is not a reuse of the Neptune figure.
  const parts=[
    ellipse([.02,.60,0],[.12,.16,.095]),ellipse([-.005,.77,0],[.088,.14,.075]),
    ellipse([-.02,.92,0],[.115,.14,.076]),ellipse([-.02,1.015,0],[.16,.06,.069]),
    span([-.045,1.01,0],[-.08,1.11,-.006],.042,.045,.02),
    ellipse([-.10,1.19,-.018],[.072,.104,.068]),ellipse([-.14,1.18,.034],[.047,.067,.045]),
    ellipse([-.16,1.185,.059],[.027,.027,.027]),ellipse([-.07,1.25,-.035],[.066,.061,.069]),
    span([.075,.58,0],[.095,.32,.004],.062,.067,.05),
    span([.095,.33,.004],[.04,.085,.03],.043,.049,.036),ellipse([.025,.042,.055],[.063,.035,.105]),
    span([-.055,.57,.005],[-.135,.35,.12],.063,.065,.042),
    span([-.135,.35,.12],[-.08,.10,.025],.041,.045,.032),ellipse([-.065,.052,.04],[.050,.030,.083]),
    // Right upper arm raised sideways; forearm reaches behind the neck.
    span([.12,1.00,0],[.30,1.12,-.035],.040,.045,.025),
    span([.30,1.12,-.035],[.06,1.15,-.065],.032,.037,.025),
    span([.06,1.15,-.065],[-.065,1.16,-.06],.027,.031,.019),
    // Other arm bends down and returns across the torso.
    span([-.16,.99,.015],[-.20,.83,.055],.038,.043,.025),
    span([-.20,.83,.055],[-.075,.75,.098],.031,.034,.024),ellipse([-.07,.76,.095],[.042,.027,.03]),
    ellipse([-.058,.93,.064],[.045,.044,.031]),ellipse([.025,.93,.066],[.043,.044,.031]),
  ];
  const transform=q=>world([q[0]*1.03,q[1]*1.03+5.33,q[2]*1.03]);
  meshOrganic(out,'bronze',parts,transform,[-.30,-.02,-.15],[.68,1.39,.40],
    [.13,.082,.036,.024][lod],.016,0,q=>q[2]>.03?p.bronzeLight:p.bronze);
}
function build(out,lod){basin(out,lod);structure(out,lod);venus(out,lod);}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
export const buildMaster=buildCloseup;

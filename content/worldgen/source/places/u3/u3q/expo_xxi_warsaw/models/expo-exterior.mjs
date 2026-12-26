/**
 * EXPO XXI public foyer and the two attached mapped exhibition halls.
 *
 * The foyer's front is one circular bow, read from an open photograph taken on its axis (sources.json): the
 * mapped ends of the brick front give the scale, the mapped corner points between them lie on the same arc.
 */
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {quad4,rgb,tri,wallFace} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {profileData,profiles} from './retained-plan.mjs';

export const surfaces={
  concrete:{slot:'foundation',graph:'concrete_plain',roughness:.88},
  brick:{slot:'wall',graph:'brick',roughness:.86},
  metal:{slot:'wall',graph:'metal_standing_seam',roughness:.59,metallic:.17},
  trim:{slot:'trim',graph:'metal_painted',roughness:.65,metallic:.21},
  roof:{slot:'roof',graph:'membrane',roughness:.85},
  glass:{slot:'window',localRef:'palette:#ffffff',roughness:.36,metallic:.27},
};
const hallWall=rgb('d4d8da'), hallLight=rgb('dbdfe0'), panelGray=rgb('e3e5e4'), base=rgb('8f9291');
const roofWhite=rgb('d3d1c7'), roofGray=rgb('bcc1ba'), reflected=rgb('697c82');
const coping=rgb('5b443c'), oxide=rgb('7b574d'), brick=['967068','916b62','9a746b','936c63'].map(rgb);
const mullion=rgb('3b4347'), frames=rgb('8d9294'), sign=rgb('efeeea'), door=rgb('39454c');
const facadeGlass=['4a555d','55626b','424d55','505c64','465159'].map(rgb);
const foyer=profileData.find(p=>p.name==='foyer');

function pane(out,F,slot,u0,u1,y0,y1,d,finish){
  if(u1-u0<.007||y1-y0<.007)return;
  quad4(out,slot,F.P(u0,y0,d),F.P(u1,y0,d),F.P(u1,y1,d),F.P(u0,y1,d),finish);
}
function gradeAt(points,u){
  const index=points.findIndex(p=>p.u>=u);
  if(index<1)return points[index===0?0:points.length-1].ground;
  const a=points[index-1],b=points[index];
  return a.ground+(b.ground-a.ground)*(u-a.u)/(b.u-a.u);
}

function skirt(out,F,samples){
  for(let j=0;j<samples.length-1;j++){
    const a=samples[j],b=samples[j+1];
    if(b.u-a.u<.009)continue;
    quad4(out,'concrete',F.P(a.u,a.ground-.56,0),F.P(b.u,b.ground-.56,0),F.P(b.u,b.ground+.1,0),F.P(a.u,a.ground+.1,0),base);
  }
}
function freight(out,F,samples,u,w,tier){
  const ground=gradeAt(samples,u)+.08;
  pane(out,F,'trim',u-w*.5-.13,u+w*.5+.13,ground-.13,ground+4.46,.024,frames);
  pane(out,F,'metal',u-w*.5,u+w*.5,ground,ground+4.31,.038,panelGray);
  if(tier>=2)for(let y=ground+.23;y<ground+4.12;y+=tier===3?.28:.38)
    pane(out,F,'trim',u-w*.5+.045,u+w*.5-.045,y,y+.032,.049,frames);
}
// The operator gives hall 1 five gates and hall 3 three evenly spread ones, each 4.6 by 4.3 m. The photograph
// shows the one beside the foyer in either hall; the others are spread along the long walls by rule.
const GATES={hall1:{3:[39.1],14:[29.9],8:[16,49,82]},hall3:{0:[6.9,37.4,67.9]}};
function serviceWalls(out,shape,tier){
  const {name,points}=shape;
  for(const {i,samples} of shape.edges){
    const F=wallFace(points[i],points[(i+1)%points.length]);
    const stations=tier===0?samples.filter((_,j)=>j===0||j===samples.length-1||j%5===0||(name!=='annex'&&samples[j].roof===profiles[name].ridge)):samples;
    skirt(out,F,stations);
    for(let k=0;k<stations.length-1;k++){
      const a=stations[k],b=stations[k+1];
      if(b.u-a.u<.009)continue;
      quad4(out,'metal',F.P(a.u,a.ground+.1,0),F.P(b.u,b.ground+.1,0),F.P(b.u,b.roof,0),F.P(a.u,a.roof,0),name==='hall1'?hallLight:hallWall);
      if(tier>=1&&name!=='annex')
        quad4(out,'trim',F.P(a.u,a.roof-.19,.026),F.P(b.u,b.roof-.19,.026),F.P(b.u,b.roof,.026),F.P(a.u,a.roof,.026),frames);
    }
    if(name==='annex'||F.length<8.8)continue;
    for(const u of GATES[name][i]??[])freight(out,F,samples,u,4.6,tier);
    const N=Math.round(F.length/11.75);
    for(let j=0;j<N;j++){
      const u=(j+.5)*F.length/N;
      const seen=name==='hall3'?i===0&&u<14:i===3&&u>24; // plain in the photograph
      if(j%2===0&&!seen){
        pane(out,F,'glass',u-2.75,u+2.75,6.45,8.28,tier===0?.05:.018,reflected);
        if(tier===0)continue;
        pane(out,F,'trim',u-2.80,u+2.80,6.36,6.49,.033,frames);
        if(tier>=2)
          pane(out,F,'trim',u-.036,u+.036,6.45,8.28,.036,mullion);
      }
    }
  }
}

// The bow: chord between the mapped ends of the brick front, x measured along it from the middle.
const HEIGHT=12.5;
const bow=(()=>{
  const a=foyer.points[0],b=foyer.points[9],width=Math.hypot(b[0]-a[0],b[1]-a[1]),rise=7;
  const radius=(width*width/4+rise*rise)/(2*rise),along=[(b[0]-a[0])/width,(b[1]-a[1])/width];
  const out=[-along[1],along[0]],middle=[(a[0]+b[0])/2,(a[1]+b[1])/2];
  const at=(x,d=0)=>{
    const s=x/radius,c=Math.sqrt(1-s*s),r=radius+d;
    return [middle[0]+along[0]*s*r+out[0]*(c*r-radius+rise),middle[1]+along[1]*s*r+out[1]*(c*r-radius+rise)];
  };
  const [g0,g1]=[foyer.edges[0].samples[0].ground,foyer.edges[8].samples.at(-1).ground];
  return {half:width/2,P:(x,y,d=0)=>{const [X,Z]=at(x,d);return [X,y,Z];},at,ground:x=>g0+(g1-g0)*(x/width+.5)};
})();
/** Wall, glass or trim that follows the bow in straight pieces. */
function band(out,slot,x0,x1,y0,y1,d,finish,step){
  const n=Math.max(1,Math.ceil((x1-x0)/step-.01));
  for(let k=0;k<n;k++){
    const a=x0+(x1-x0)*k/n,b=x0+(x1-x0)*(k+1)/n;
    quad4(out,slot,bow.P(a,y0,d),bow.P(b,y0,d),bow.P(b,y1,d),bow.P(a,y1,d),finish);
  }
}
const ARCHES=[[-17.55,-15.35],[-13.75,-11.2],[7.35,9.95],[11.8,14.4],[16.05,18.55]];
const PANEL=[-9.3,5.5,10.75], ROWS=[2.5,3.6,4.65,7.0,7.95], SILL=.12, HEAD=10.65;

function archedWindow(out,[a,b],tier,step){
  const u=(a+b)/2,r=(b-a)/2,spring=HEAD-r,n=[4,6,8,12][tier],d=-.22,y0=bow.ground(u)+SILL;
  const glassOf=k=>facadeGlass[k%facadeGlass.length];
  band(out,'brick',a,b,bow.ground(u)+.05,y0,0,brick[0],9);
  band(out,'glass',a,b,y0,spring,d,glassOf(Math.round(u+30)),9);
  const ring=Array.from({length:n+1},(_,k)=>[u-r*Math.cos(Math.PI*k/n),spring+r*Math.sin(Math.PI*k/n)]);
  for(let k=0;k<n;k++){
    const [x,y]=ring[k],[X,Y]=ring[k+1];
    quad4(out,'brick',bow.P(x,y),bow.P(X,Y),bow.P(X,HEIGHT),bow.P(x,HEIGHT),brick[1]);
    if(tier>0)quad4(out,'brick',bow.P(X,Y),bow.P(x,y),bow.P(x,y,d),bow.P(X,Y,d),oxide);
    tri(out,'glass',bow.P(u,spring,d),bow.P(X,Y,d),bow.P(x,y,d),facadeGlass[1]);
  }
  if(tier===0)return;
  quad4(out,'brick',bow.P(a,y0),bow.P(a,y0,d),bow.P(a,spring,d),bow.P(a,spring),oxide);
  quad4(out,'brick',bow.P(b,y0,d),bow.P(b,y0),bow.P(b,spring),bow.P(b,spring,d),oxide);
  band(out,'trim',u-.05,u+.05,y0,HEAD-.05,d+.03,mullion,9);
  for(const y of tier===1?[3.6,7]:ROWS)band(out,'trim',a,b,y-.05,y+.05,d+.03,mullion,9);
  if(tier>=2)for(let k=0;k<n;k++){
    // A soldier course round the arch.
    const [x,y]=ring[k],[X,Y]=ring[k+1],q=(v,w)=>bow.P(u+(v-u)*1.13,spring+(w-spring)*1.13,.035);
    quad4(out,'brick',bow.P(x,y,.035),bow.P(X,Y,.035),q(X,Y),q(x,y),oxide);
  }
}
function entrance(out,tier,step){
  const [a,b,head]=PANEL,d=-.22,g=bow.ground(0),low=3.5,bay=(b-a)/8;
  band(out,'brick',a,b,head,HEIGHT,0,brick[2],step);
  // Eight bays of dark glass over the doors.
  for(let k=0;k<8;k+=tier===0?2:1){
    const x=a+bay*k,X=x+bay*(tier===0?2:1);
    const rows=tier<2?[low,head]:[low,...ROWS.slice(2),head];
    for(let j=0;j+1<rows.length;j++)
      band(out,'glass',x,X,rows[j],rows[j+1],d,facadeGlass[(k*2+j*3)%facadeGlass.length],9);
    if(tier>0&&k>0)band(out,'trim',x-.05,x+.05,low,head,d+.03,mullion,9);
  }
  for(const y of tier===0?[]:tier===1?[4.65,7]:[low,...ROWS.slice(2)])band(out,'trim',a,b,y-.06,y+.06,d+.03,mullion,step);
  // White-framed shop windows with two pairs of doors.
  const parts=[2,2,2,1.6,2,2,2.2],sum=parts.reduce((v,w)=>v+w);let x=a+.12;
  band(out,'glass',a,b,g+.05,low,d,facadeGlass[2],tier===0?4:step);
  for(const [k,w] of parts.entries()){
    const X=x+w*(b-a-.24)/sum,opens=k===2||k===4,y0=opens?2.15:g+.12;
    if(tier>0){
      for(const [p,q,r,s] of [[x+.03,x+.17,y0,low-.05],[X-.17,X-.03,y0,low-.05],[x+.17,X-.17,y0,y0+.14],[x+.17,X-.17,low-.19,low-.05]])
        band(out,'trim',p,q,r,s,d+.05,sign,9);
      if(opens){
        band(out,'trim',x+.05,X-.05,g+.06,2.1,d+.04,door,9);
        if(tier>=2)for(const c of [-1,1])
          band(out,'glass',(x+X)/2+(c<0?-.82:.1),(x+X)/2+(c<0?-.1:.82),g+.3,1.92,d+.07,facadeGlass[1],9);
      }
    }
    x=X;
  }
  if(tier===0)return;
  quad4(out,'brick',bow.P(a,g+.05),bow.P(a,g+.05,d),bow.P(a,head,d),bow.P(a,head),oxide);
  quad4(out,'brick',bow.P(b,g+.05,d),bow.P(b,g+.05),bow.P(b,head),bow.P(b,head,d),oxide);
  const n=Math.ceil((b-a)/step);
  for(let k=0;k<n;k++){
    const p=a+(b-a)*k/n,q=a+(b-a)*(k+1)/n;
    quad4(out,'brick',bow.P(q,head),bow.P(p,head),bow.P(p,head,d),bow.P(q,head,d),oxide);
  }
}
function porthole(out,tier){
  const [u,y,r]=[-19.6,2.2,.85],n=tier===2?10:16,point=(k,s,d)=>bow.P(u+r*s*Math.cos(2*Math.PI*k/n),y+r*s*Math.sin(2*Math.PI*k/n),d);
  for(let k=0;k<n;k++){
    tri(out,'glass',bow.P(u,y,.05),point(k,1,.05),point(k+1,1,.05),facadeGlass[1]);
    quad4(out,'trim',point(k,1,.08),point(k,1.13,.08),point(k+1,1.13,.08),point(k+1,1,.08),frames);
  }
}

function publicFoyer(out,tier){
  const step=[7.4,5,2.5,1.85][tier],openings=[ARCHES[0],ARCHES[1],PANEL,...ARCHES.slice(2)];
  let x=-bow.half;
  for(const [k,o] of [...openings,[bow.half]].entries()){
    // Split at the springing lines beside the pier, so that both share their corner points.
    const springs=[k-1,k].map(j=>openings[j]).filter(q=>q&&q!==PANEL).map(([a,b])=>HEAD-(b-a)/2).sort((a,b)=>a-b);
    const rows=[bow.ground((x+o[0])/2)+.05,...(tier===0?[]:new Set(springs)),HEIGHT];
    for(let j=0;j+1<rows.length;j++)band(out,'brick',x,o[0],rows[j],rows[j+1],0,brick[k%brick.length],step);
    x=o[1];
  }
  band(out,'concrete',-bow.half,bow.half,-.4,.36,.02,base,step);
  for(const arch of ARCHES)archedWindow(out,arch,tier,step);
  entrance(out,tier,step);
  if(tier>=2)porthole(out,tier);
  // Joints beside the glass front and a dark coping.
  if(tier>0){
    for(const u of [PANEL[0]-.35,PANEL[1]+.35])band(out,'brick',u-.06,u+.06,.36,HEIGHT-.3,.03,oxide,9);
    band(out,'trim',-bow.half,bow.half,HEIGHT-.26,HEIGHT+.02,.09,coping,step);
  }
  for(const edge of foyer.edges)if(!edge.front){
    const {i,samples}=edge,F=wallFace(foyer.points[i],foyer.points[(i+1)%foyer.points.length]);
    const stations=[samples[0],samples.at(-1)];
    skirt(out,F,stations);
    const [a,b]=stations;
    quad4(out,'brick',F.P(a.u,a.ground+.1,0),F.P(b.u,b.ground+.1,0),F.P(b.u,HEIGHT,0),F.P(a.u,HEIGHT,0),brick[i%brick.length]);
  }
  const n=Math.ceil(bow.half*2/step),front=Array.from({length:n+1},(_,k)=>bow.at(-bow.half+bow.half*2*k/n));
  const roofRing=[...front,...foyer.points.slice(10)],corners=earcut(roofRing.flat());
  for(let k=0;k<corners.length;k+=3){
    let [a,b,c]=[0,1,2].map(j=>roofRing[corners[k+j]]);
    if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])>0)[b,c]=[c,b];
    tri(out,'roof',...[a,b,c].map(([X,Z])=>[X,HEIGHT,Z]),roofGray);
  }
}

const strokes={
  A:[[0,0,.4,1],[.4,1,.8,0],[.15,.34,.65,.34]],
  C:[[.78,.86,.58,1],[.58,1,.2,1],[.2,1,0,.8],[0,.8,0,.2],[0,.2,.2,0],[.2,0,.58,0],[.58,0,.78,.14]],
  E:[[0,0,0,1],[0,1,.7,1],[0,.52,.6,.52],[0,0,.7,0]],
  I:[[.1,0,.1,1]],
  K:[[0,0,0,1],[0,.42,.76,1],[.26,.62,.78,0]],
  M:[[0,0,0,1],[0,1,.45,.3],[.45,.3,.9,1],[.9,1,.9,0]],
  N:[[0,0,0,1],[0,1,.75,0],[.75,0,.75,1]],
  O:[[.2,0,.6,0],[.6,0,.8,.2],[.8,.2,.8,.8],[.8,.8,.6,1],[.6,1,.2,1],[.2,1,0,.8],[0,.8,0,.2],[0,.2,.2,0]],
  P:[[0,0,0,1],[0,1,.56,1],[.56,1,.75,.83],[.75,.83,.75,.62],[.75,.62,.56,.48],[.56,.48,0,.48]],
  R:[[0,0,0,1],[0,1,.56,1],[.56,1,.75,.83],[.75,.83,.75,.62],[.75,.62,.56,.48],[.56,.48,0,.48],[.4,.48,.78,0]],
  S:[[.74,.86,.56,1],[.56,1,.18,1],[.18,1,.02,.84],[.02,.84,.02,.66],[.02,.66,.74,.36],[.74,.36,.74,.16],[.74,.16,.56,0],[.56,0,.18,0],[.18,0,0,.14]],
  T:[[.38,0,.38,1],[0,1,.76,1]],
  U:[[0,1,0,.2],[0,.2,.2,0],[.2,0,.56,0],[.56,0,.76,.2],[.76,.2,.76,1]],
  W:[[0,1,.25,0],[.25,0,.5,.8],[.5,.8,.75,0],[.75,0,1,1]],
  X:[[0,0,.8,1],[0,1,.8,0]],
  Z:[[0,1,.74,1],[.74,1,0,0],[0,0,.74,0]],
};
const advance=letter=>({' ':.62,I:.42,W:1.2,M:1.12})[letter]??1;
function lettering(out,tier){
  for(const [text,x0,x1,y,h] of [['WARSZAWSKIE CENTRUM',-7.3,3.3,11.5,.6],['EXPO XXI',-4.05,.15,10.9,.44]]){
    if(tier===0&&text[0]==='W')continue;
    const size=(x1-x0)/[...text].reduce((v,l)=>v+advance(l),0),t=.07;
    let x=x0;
    for(const letter of text){
      for(const [a,b,c,d] of strokes[letter]??[]){
        const [p,q,r,s]=[x+a*size,y+b*h,x+c*size,y+d*h],l=Math.hypot(r-p,s-q),i=t*(s-q)/l,j=t*(p-r)/l;
        quad4(out,'trim',bow.P(p+i,q+j,.1),bow.P(r+i,s+j,.1),bow.P(r-i,s-j,.1),bow.P(p-i,q-j,.1),sign);
      }
      x+=advance(letter)*size;
    }
  }
}
function roofs(out,tier){
  for(const {name,panels} of profileData)
    if(name!=='foyer')for(const face of panels[Math.max(1,tier)])tri(out,'roof',...face,roofWhite);
  for(const name of ['hall1','hall3']){
    const q=profiles[name];
    const point=(along,across,d)=>{
      const y=q.ridge-(q.ridge-q.eave)*Math.abs(across)/q.half;
      return [q.center[0]+q.axis[0]*along-q.axis[1]*across,y+d,q.center[1]+q.axis[1]*along+q.axis[0]*across];
    };
    for(const cross of [-8.1,5.4]){
      const length=name==='hall1'?46:28;
      const parts=tier===0?2:tier===1?4:6;
      for(let k=0;k<parts;k++){
        const a=-length+2*length*k/parts+.13,b=-length+2*length*(k+1)/parts-.26;
        quad4(out,'trim',point(b,cross-.81,.06),point(a,cross-.81,.06),point(a,cross+.78,.06),point(b,cross+.78,.06),frames);
        quad4(out,'glass',point(b-.12,cross-.65,.08),point(a+.10,cross-.65,.08),point(a+.10,cross+.62,.08),point(b-.12,cross+.62,.08),reflected);
        if(tier>=2)for(let u=a+1.48;u<b-.23;u+=tier===3?1.48:2.85)
          quad4(out,'trim',point(u+.037,cross-.69,.105),point(u-.037,cross-.69,.105),
            point(u-.037,cross+.7,.105),point(u+.037,cross+.7,.105),frames);
      }
    }
  }
}

function build(out,tier){
  for(const shape of profileData)if(shape.name!=='foyer')serviceWalls(out,shape,tier);
  publicFoyer(out,tier);
  lettering(out,tier);
  roofs(out,tier);
}
// The far level is drawn without the shared textures. Darker tints keep it from looking paler than the next one.
const FAR={concrete:[.71,.71,.68],brick:[.66,.6,.56],metal:[.7,.72,.73],trim:[.91,.91,.91],roof:[.68,.68,.66],glass:[1,1,1]};
const muted=out=>Object.fromEntries(['addQuad','addTriangle'].map(name=>[name,(slot,ref,points,normal,uv,color)=>
  out[name](slot,ref,points,normal,uv,color.map((v,k)=>k<3?v*FAR[slot][k]:v))]));
export const buildSkyline=out=>build(muted(out),0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildMaster=out=>build(out,3);

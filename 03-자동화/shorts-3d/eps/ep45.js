import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,arrow,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const W=reg(new THREE.Group());W.add(K.indoor('#b8c0ff','#e7c6ff'));
const bed=new THREE.Group();const fr=box(2.6,.5,1.4,'#9d4edd');fr.position.y=.25;const mat=box(2.5,.2,1.3,'#ffffff');mat.position.y=.6;const pil=box(.6,.18,.9,'#fff3b0');pil.position.set(-.9,.78,0);const blk=box(1.6,.12,1.32,'#4cc9f0');blk.position.set(.35,.76,0);bed.add(fr,mat,pil,blk);W.add(bed);
const cat=makeCat();W.add(cat);
const dream=new THREE.Group();for(let i=0;i<6;i++){const b=basic(new THREE.SphereGeometry(.35+(i%2)*.1,14,10),'#ffffff',.92);const a=i/6*Math.PI*2;b.position.set(Math.cos(a)*.55,Math.sin(a)*.32,0);dream.add(b);}const core=basic(new THREE.SphereGeometry(.5,16,12),'#ffffff',.92);dream.add(core);
const fish=new THREE.Group();const fb=ball(.16,'#ff9f1c',12);fb.scale.x=1.6;const ft=new THREE.Mesh(new THREE.ConeGeometry(.12,.2,4),M('#ff9f1c'));ft.rotation.z=Math.PI/2;ft.position.x=-.3;fish.add(fb,ft);fish.position.z=.45;dream.add(fish);
const star=new THREE.Mesh(new THREE.OctahedronGeometry(.12),new THREE.MeshBasicMaterial({color:'#ffd60a'}));star.position.set(.3,.15,.5);dream.add(star);W.add(dream);
const dots=[];for(let i=0;i<3;i++){const d=basic(new THREE.SphereGeometry(.06+i*.03,8,6),'#ffffff',.9);W.add(d);dots.push(d);}
const brain=K.brain();W.add(brain);
const rec=new THREE.Group();const rb=box(.7,.45,.15,'#343a40');const rl=basic(new THREE.CircleGeometry(.08,12),'#ef233c');rl.position.set(-.2,.08,.08);rec.add(rb,rl);W.add(rec);
const pad=new THREE.Group();const pp=box(.6,.04,.8,'#ffffff');const lines=[];for(let i=0;i<4;i++){const l=box(.4,.045,.03,'#4361ee');l.position.set(0,.01,-.25+i*.15);l.userData.i=i;pad.add(l);lines.push(l);}const pen=cyl(.025,.025,.5,'#ffd60a',8);pen.rotation.z=Math.PI/2.5;pen.position.set(.25,.2,0);pad.add(pp,pen);W.add(pad);
const qm=K.qmark(),bg=K.bang(),ck=K.check(),xm=K.xmark(),sw=K.sweat();[qm,bg,ck,xm,sw].forEach(o=>W.add(o));
function base(){only(W);sky('#e7c6ff',30,80);hemi.intensity=1.5;[qm,bg,ck,xm,sw,dream,brain,rec,pad,...dots].forEach(o=>o.visible=false);bed.visible=true;bed.position.set(0,0,0);cat.visible=true;cat.position.set(0,0,1.2);cat.rotation.set(0,0,0);cat.scale.setScalar(1.15);pose(cat,{});dream.scale.setScalar(1);dream.children.forEach(o=>o.material&&o.material.opacity!==undefined&&(o.material.opacity=o===fish||o===star?1:.92));}
function sleep(){cat.position.set(-.3,.72,0);cat.rotation.set(0,0,Math.PI/2);cat.scale.setScalar(.9);cat.userData.eyes.forEach(e=>e.scale.set(1,.12,1));}
function wake(){cat.userData.eyes.forEach(e=>e.scale.set(1,1,1));}
function bubble(x,y,z,s,t){dream.visible=true;dream.position.set(x,y,z);dream.scale.setScalar(s);fish.position.x=Math.sin(t*2)*.25;fish.rotation.y=Math.cos(t*2)>0?0:Math.PI;star.rotation.y=t*2;dots.forEach((d,i)=>{d.visible=true;d.position.set(lerp(-.2,x,(i+1)/4),lerp(1.2,y,(i+1)/4),z);});}
const fade=k=>dream.children.forEach(o=>{if(o.material){o.material.transparent=true;o.material.opacity=(o===fish||o===star?1:.92)*(1-k);}});
return [
 (t,d)=>{base();if(t<d*.45){sleep();bubble(.6,2.1,.3,1,t);}else{wake();cat.position.set(0,0,1.2);bubble(.6,2.2,.3,1,t);fade(clamp((t-d*.45)/(d*.4)));dots.forEach(x=>x.visible=false);pose(cat,{armL:-1.2,armR:1.2});qm.visible=t>d*.7;qm.scale.setScalar(.5);qm.position.set(-.8,2.1,1.2);}camAt([0,1.6,5],[0,1.3,.6]);},
 (t,d)=>{base();bed.visible=false;cat.visible=false;brain.visible=true;brain.scale.setScalar(.55);brain.position.set(-.3,1.3,1);brain.rotation.y=Math.sin(t)*.3;rec.visible=true;rec.position.set(1,1.5,1.2);rl.visible=Math.sin(t*6)>0;camAt([0,1.5,5],[.2,1.4,1]);},
 (t,d)=>{base();bed.visible=false;cat.visible=false;brain.visible=true;brain.scale.setScalar(.55);brain.position.set(-.3,1.3,1);rec.visible=true;rec.position.set(1,1.5,1.2);rl.visible=false;sw.visible=false;const z=basic(new THREE.PlaneGeometry(.01,.01),'#fff');xm.visible=true;xm.scale.setScalar(.35);xm.position.set(1,2,1.2);camAt([0,1.5,5],[.2,1.4,1]);},
 (t,d)=>{base();sleep();bubble(.4,2.1,.3,1,t);rec.visible=true;rec.position.set(-1.4,2,.5);rl.visible=false;xm.visible=true;xm.scale.setScalar(.3);xm.position.set(-1.4,2.45,.5);camAt([-.2,1.8,5],[-.1,1.3,.3]);},
 (t,d)=>{base();wake();cat.position.set(0,0,1.2);pose(cat,{armL:-.3,armR:.3});bubble(.7,2.2,.6,.8,t);dots.forEach(x=>x.visible=false);fade(clamp(t/(d*.8)));cat.rotation.y=Math.sin(t*2)*.2;camAt([0,1.6,5],[0,1.3,.8]);},
 (t,d)=>{base();wake();cat.position.set(0,0,1.2);pose(cat,{shock:1,armL:-1.4,armR:1.4});qm.visible=true;qm.scale.setScalar(.55);qm.position.set(.85,2,1.2);camAt([0,1.5,4.6],[0,1.2,1.2]);},
 (t,d)=>{base();wake();cat.position.set(0,0,1.2);bubble(.7,2.2,.6,.8,t);dots.forEach(x=>x.visible=false);pose(cat,{armR:2.6});K.pop(ck,t,1,.5);ck.position.set(-.9,2.1,1.2);camAt([0,1.6,5],[0,1.3,.8]);},
 (t,d)=>{base();wake();cat.position.set(-.3,0,1.2);pad.visible=true;pad.position.set(.45,.95,1.7);pad.rotation.x=.6;lines.forEach(l=>l.scale.x=clamp(t*1.2-l.userData.i*.6));pen.position.x=.25+Math.sin(t*12)*.08;pose(cat,{armR:.9});camAt([0,1.6,5],[.1,1.2,1.2]);},
 (t,d)=>{base();wake();cat.position.set(-.5,0,1.2);pad.visible=true;pad.position.set(.7,1.2,1.5);pad.rotation.x=1.1;lines.forEach(l=>l.scale.x=1);bubble(.9,2.3,.6,.7,t);dots.forEach(x=>x.visible=false);pose(cat,{armsUp:.5});bg.visible=true;bg.position.set(-1.2,1.35,1.2);bg.scale.setScalar(.6);camAt([0,1.6,5],[.1,1.3,1]);},
 (t,d)=>{base();wake();cat.position.set(-.4,0,1.2);pad.visible=true;pad.position.set(.55,1.1,1.6);pad.rotation.x=1.1;lines.forEach(l=>l.scale.x=1);pose(cat,{armsUp:t>.6?1:0});K.pop(ck,t,.8,.6);ck.position.set(.9,2.2,1.2);camAt([lerp(.3,0,t/d),1.6,lerp(4.4,5.6,ease(t/d))],[0,1.25,1]);},
];}

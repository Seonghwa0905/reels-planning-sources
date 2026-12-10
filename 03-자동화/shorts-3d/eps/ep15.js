import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const W=reg(new THREE.Group());W.add(K.ground('#cdb4db'));
const cat=makeCat();W.add(cat);const qm=K.qmark(),bg=K.bang(),ck=K.check();[qm,bg,ck].forEach(o=>W.add(o));
const qs=[K.qmark(),K.qmark(),K.qmark()];qs.forEach(q=>{q.scale.setScalar(.45);W.add(q);});
const mon=new THREE.Group();const mb=box(2,1.4,.3,'#343a40');const scr=basic(new THREE.PlaneGeometry(1.7,1.1),'#081c15');scr.position.z=.16;mon.add(mb,scr);
const seg=[];for(let i=0;i<34;i++){const s=basic(new THREE.BoxGeometry(.05,.05,.01),'#52b788');s.position.z=.17;mon.add(s);seg.push(s);}
const mpole=cyl(.05,.05,1.6,'#adb5bd');mpole.position.y=-1.4;mon.add(mpole);W.add(mon);
function ecg(t,flat){seg.forEach((s,i)=>{const x=-.8+i*.048;const ph=(x*2.2-t*2.5)%2.2;const p=((ph%2.2)+2.2)%2.2;const y=flat?0:(p<.12?p*3.5:p<.24?(0.24-p)*3.5*2-.42:0);s.position.set(x,Math.max(-.45,Math.min(.45,y)),.17);s.material.color.set(flat?'#ef476f':'#52b788');});}
const heart=K.heart();W.add(heart);const hrr=K.rings(3,'#ef476f');W.add(hrr);
const brain=K.brain();W.add(brain);const brr=K.rings(3,'#ffd60a');W.add(brr);
const frames=[];const cols=['#ffadad','#ffd6a5','#fdffb6','#caffbf','#9bf6ff','#a0c4ff','#bdb2ff','#ffc6ff'];
cols.forEach((c2,i)=>{const f=new THREE.Group();const fr=box(.9,.7,.05,'#ffffff');const ph=basic(new THREE.PlaneGeometry(.75,.55),c2);ph.position.z=.03;const sun=basic(new THREE.CircleGeometry(.1,10),'#ffffff');sun.position.set(.2,.12,.04);f.add(fr,ph,sun);W.add(f);frames.push(f);});
const clock=new THREE.Group();const face=cyl(.6,.6,.1,'#ffffff',32);face.rotation.x=Math.PI/2;const rim=new THREE.Mesh(new THREE.TorusGeometry(.6,.06,8,32),M('#ef476f'));const hand=box(.05,.48,.05,'#111');hand.geometry.translate(0,.22,0);hand.position.z=.08;clock.add(face,rim,hand);W.add(clock);
const dummy=new THREE.Group();const db=ball(.6,'#adb5bd',20);db.scale.set(1.4,.5,.9);const dh=ball(.35,'#adb5bd',16);dh.position.set(1.05,.05,0);dummy.add(db,dh);W.add(dummy);
function base(){only(W);sky('#2b2d42',30,80);hemi.intensity=1.3;[qm,bg,ck,...qs,mon,heart,hrr,brain,brr,clock,dummy,...frames].forEach(o=>o.visible=false);cat.visible=true;cat.position.set(0,0,1.5);cat.rotation.set(0,0,0);}
function setBrain(glow){brain.children.forEach(b=>{b.material.emissive=b.material.emissive||new THREE.Color();b.material.emissive.set('#ffd60a');b.material.emissiveIntensity=glow;});}
function beat(t,on){heart.visible=true;const b=on?1+Math.max(0,Math.sin(t*7))*.25:1;heart.scale.setScalar(b);heart.children.forEach(m=>m.material.color.set(on?'#ef476f':'#8d99ae'));}
return [
 (t,d)=>{base();mon.visible=true;mon.position.set(1.3,2,0);ecg(t,false);pose(cat,{armR:1.7});cat.position.set(-1,0,1.5);cat.rotation.y=.4;qm.visible=true;qm.scale.setScalar(.55);qm.position.set(-.3,2.05,1.5);camAt([0,1.8,6.5],[0,1.4,0]);},
 (t,d)=>{base();beat(t,false);heart.position.set(-1,1.6,0);brain.visible=true;brain.position.set(1.2,1.7,0);setBrain(.15+Math.sin(t*3)*.1);pose(cat,{squat:.3});cat.position.set(0,0,2.2);cat.rotation.y=Math.PI;cat.rotation.y=0;camAt([0,2,7],[0,1.5,0]);},
 (t,d)=>{base();brain.visible=true;brain.position.set(0,1.9,0);const f=Math.max(0,Math.sin(t*5));setBrain(.2+f*1.2);brr.visible=true;brr.position.set(0,1.9,.1);brr.userData.tick(t,1.6);pose(cat,{shock:1,armsUp:.6});cat.position.set(-1.2,0,2.2);cat.rotation.y=.5;camAt([0,2,7],[0,1.6,0]);},
 (t,d)=>{base();brain.visible=true;brain.position.set(0,2,0);setBrain(.6);frames.forEach((f,i)=>{f.visible=i<5;const a=i/5*6.28+t*.6;f.position.set(Math.cos(a)*1.9,2+Math.sin(a)*1.1,.4);f.scale.setScalar(.8);f.rotation.set(0,0,0);});pose(cat,{armR:2});cat.position.set(-1.4,0,2.6);cat.rotation.y=.5;camAt([0,2,8],[0,1.7,0]);},
 (t,d)=>{base();pose(cat,{armsUp:.4});cat.rotation.y=Math.sin(t*1.2)*.5;frames.forEach((f,i)=>{f.visible=true;const a=i/8*6.28+t*.7;f.position.set(Math.cos(a)*2,1.6+Math.sin(t*2+i)*.1,1.5+Math.sin(a)*2);f.lookAt(0,1.6,1.5);f.rotateY(Math.PI);});camAt([0,2.6,7.5],[0,1.3,1.5]);},
 (t,d)=>{base();pose(cat,{shock:1,armsUp:.95});bg.visible=true;bg.position.set(.8,1.6,1.5);bg.scale.setScalar(1+Math.sin(t*12)*.1);camAt([0,1.7,lerp(5,4.5,t/d)],[0,1.2,1]);},
 (t,d)=>{base();brain.visible=true;brain.position.set(1,2,0);setBrain(.3);qs.forEach((q,i)=>{q.visible=true;q.position.set(1+(i-1)*.8,3.1+Math.sin(t*3+i)*.1,0);});pose(cat,{armR:2.6});cat.position.set(-.9,0,2);cat.rotation.z=Math.sin(t*2)*.08;camAt([0,2.1,6.8],[0,1.8,0]);},
 (t,d)=>{base();brain.visible=true;brain.position.set(-.7,2,0);setBrain(lerp(.8,0,t/d));brain.children.forEach(b=>b.material.color.set('#ffafcc'));clock.visible=true;clock.position.set(1.3,2,0);hand.rotation.z=-t*2.4;
   pose(cat,{shock:1});cat.position.set(0,0,2);camAt([0,1.9,6.8],[0,1.6,0]);},
 (t,d)=>{base();dummy.visible=true;dummy.position.set(0,.3,1.3);const push=Math.max(0,Math.sin(t*12));db.scale.set(1.4,.5-push*.08,.9);pose(cat,{armsUp:.25,squat:.4+push*.3});cat.position.set(-.1,0,.35);cat.rotation.y=0;
   beat(t,t>1.2);heart.position.set(1.6,1.8,.4);heart.scale.multiplyScalar(.7);hrr.visible=t>1.2;hrr.position.set(1.6,1.75,.45);hrr.userData.tick(t,.7);camAt([.8,2.6,5.4],[.3,.9,1]);},
 (t,d)=>{base();beat(t,true);heart.position.set(-1.3,2.1,.6);heart.scale.multiplyScalar(.8);brain.visible=true;brain.position.set(1.3,2.1,.6);setBrain(.35);brain.scale.set(.85,.62,.65);
   const j=Math.abs(Math.sin(t*5))*.3;pose(cat,{armsUp:1});cat.position.set(0,j,1.6);ck.visible=t>.8;ck.position.set(0,3.2,.6);ck.scale.setScalar(.7*ease(clamp((t-.8)/.4)));camAt([lerp(.5,0,t/d),2,lerp(6,7.5,ease(t/d))],[0,1.7,0]);},
];}

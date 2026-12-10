import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,arrow,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,sun,M}=c;const K=kit(c);
const A=reg(new THREE.Group());A.add(K.ground('#e9c46a',160));
const E=new THREE.Group();const col='#8d99ae';const body=ball(1.2,col,20);body.scale.set(1.4,1,1);body.position.y=2.1;E.add(body);
const legs=[];[[-.9,.55],[.9,.55],[-.9,-.55],[.9,-.55]].forEach(([x,z])=>{const l=cyl(.32,.34,1.4,col,12);l.position.set(x,.7,z);E.add(l);legs.push(l);});
const head=ball(.75,col,18);head.position.set(1.8,2.6,0);E.add(head);
const trunk=new THREE.Group();trunk.position.set(2.35,2.35,0);for(let i=0;i<6;i++){const s=cyl(.2-i*.02,.22-i*.02,.32,col,10);s.position.set(.05*i,-i*.28,0);trunk.add(s);}E.add(trunk);
[-1,1].forEach(z=>{const ear=ball(.7,'#adb5bd',14);ear.scale.set(.15,1,.9);ear.position.set(1.45,2.7,z*.75);E.add(ear);const e=basic(new THREE.SphereGeometry(.08,8,6),'#111');e.position.set(2.3,2.85,z*.4);E.add(e);});
const bones=[];legs.forEach(l=>{const b=cyl(.12,.12,1.35,'#ffffff',8);b.material=new THREE.MeshBasicMaterial({color:'#fefae0'});b.position.copy(l.position);b.position.z+=Math.sign(l.position.z)*.0;b.visible=false;E.add(b);bones.push(b);});
A.add(E);
const cars=[];for(let i=0;i<5;i++){const g=new THREE.Group();const cb=box(1.6,.5,.8,['#ef476f','#4361ee','#ffd166','#06d6a0','#f78c6b'][i]);cb.position.y=.45;const ct=box(.9,.4,.7,'#caf0f8');ct.position.set(-.1,.85,0);g.add(cb,ct);A.add(g);cars.push(g);}
const scale=new THREE.Group();const sp=box(3.6,.2,2,'#6c757d');sp.position.y=.1;scale.add(sp);A.add(scale);
const cat=makeCat();A.add(cat);const qm=K.qmark(),bg=K.bang(),ck=K.check(),xm=K.xmark(),sw=K.sweat();[qm,bg,ck,xm,sw].forEach(o=>A.add(o));
const tank=new THREE.Group();const th=box(2,.8,1.4,'#6a994e');th.position.y=.6;const tt=box(1,.5,.9,'#588157');tt.position.y=1.25;const tg=cyl(.08,.08,1.3,'#344e41');tg.rotation.z=Math.PI/2;tg.position.set(.9,1.3,0);tank.add(th,tt,tg);A.add(tank);
const dust=[];for(let i=0;i<10;i++){const d=ball(.2,'#ddb892',8);A.add(d);dust.push(d);}
function base(){only(A);sky('#ffe8d6',40,160);hemi.intensity=1.6;sun.intensity=2;[qm,bg,ck,xm,sw,scale,tank,cat,...cars,...dust,...bones].forEach(o=>o.visible=false);E.visible=true;E.position.set(0,0,-1);E.rotation.set(0,0,0);E.scale.setScalar(1);legs.forEach(l=>{l.material.transparent=false;l.material.opacity=1;});trunk.rotation.z=0;}
const sway=t=>{trunk.rotation.z=Math.sin(t*2)*.2;};
const stomp=(t)=>legs.forEach((l,i)=>{const s=Math.max(0,Math.sin(t*4+i*Math.PI/2))*.15;l.position.y=.7+s;});
return [
 (t,d)=>{base();sway(t);E.position.y=Math.max(0,Math.sin(t*3))*.05;cat.visible=true;cat.position.set(-1.9,0,1.5);E.position.x=.7;pose(cat,{squat:Math.max(0,Math.sin(t*4))*.5,armsUp:1});cat.position.y=Math.max(0,Math.sin(t*4))*.4;qm.visible=true;qm.scale.setScalar(.6);qm.position.set(1,4.6,-1);camAt([0,2.6,10],[.3,1.5,-1]);},
 (t,d)=>{base();sway(t);cat.visible=true;cat.position.set(-1.9,0,1.5);E.position.x=.7;pose(cat,{shock:1,armL:-1.3,armR:1.3});E.rotation.y=-.4;camAt([0,2.4,9.5],[.3,1.4,-1]);},
 (t,d)=>{base();E.scale.setScalar(.7);E.position.set(-3,0,-1);sway(t);cars.forEach((c2,i)=>{c2.visible=t>i*.35;c2.position.set(.5+(i%3)*1.8,Math.floor(i/3)*1.3,-1);});camAt([0,3,11],[0,1.4,-1]);},
 (t,d)=>{base();const q=(t%1.6)/1.6;const h=Math.sin(q*Math.PI)*1.6;E.position.y=h;legs.forEach(l=>{l.material.transparent=true;l.material.opacity=.5;});bones.forEach(b=>{b.visible=true;b.material.color.set(q>.9||q<.05?'#ef233c':'#fefae0');});if(q>.9||q<.08){dust.forEach((dd,i)=>{dd.visible=true;const a=i/10*Math.PI*2;dd.position.set(Math.cos(a)*2,.2,-1+Math.sin(a)*1.4);});bg.visible=true;bg.position.set(-2.2,3.6,-1);bg.scale.setScalar(.8);}camAt([0,2.6,10],[.3,1.5,-1]);},
 (t,d)=>{base();legs.forEach(l=>{l.material.transparent=true;l.material.opacity=.4;});bones.forEach(b=>{b.visible=true;b.material.color.set('#ef233c');});E.position.y=-.1+Math.sin(t*20)*.03;sw.visible=true;sw.position.set(-1.4,3.4,-.5);sw.scale.setScalar(2);xm.visible=true;xm.scale.setScalar(.8);xm.position.set(2.5,4.4,-1);camAt([0,2.2,9],[.3,1.4,-1]);},
 (t,d)=>{sw.scale.setScalar(1);base();legs.forEach(l=>{l.material.transparent=true;l.material.opacity=.4;});bones.forEach(b=>{b.visible=true;b.material.color.set('#fefae0');});K.pop(ck,t,.8,.7);ck.position.set(0,4.4,-1);camAt([-1,1.6,7],[0,1.2,-1]);},
 (t,d)=>{base();sway(t);scale.visible=true;scale.position.set(0,0,-1);E.position.y=.2;K.pop(ck,t,1,.7);ck.position.set(-2.4,4.2,-1);camAt([0,2.6,10],[.3,1.5,-1]);},
 (t,d)=>{base();sway(t);stomp(t);E.position.x=lerp(-4,3,t/d);cat.visible=true;cat.position.set(lerp(-5.5,1.5,t/d),0,1.8);pose(cat,{walk:t*8});cat.rotation.y=Math.PI/2;camAt([lerp(-1.5,2,t/d),2.4,10],[lerp(-1.5,2,t/d),1.6,-1]);},
 (t,d)=>{base();tank.visible=true;tank.position.set(-3.5,0,0);E.rotation.y=-.2;sway(t);K.pop(ck,t,.8,.7);ck.position.set(0,4.6,-1);camAt([0,2.6,10.5],[-.8,1.8,-1]);},
 (t,d)=>{base();sway(t);stomp(t*.5);cat.visible=true;cat.position.set(-1.9,0,1.5);E.position.x=.7;pose(cat,{armsUp:t>.6?1:0});K.pop(ck,t,.8,.7);ck.position.set(-1.9,2.4,1.5);camAt([lerp(.3,0,t/d),2.4,lerp(9.5,11,ease(t/d))],[.3,1.4,-1]);},
];}

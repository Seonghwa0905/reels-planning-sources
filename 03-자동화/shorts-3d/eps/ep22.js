import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const W=reg(new THREE.Group());W.add(K.indoor('#cdb4db','#fde2e4'));
const cat=makeCat();W.add(cat);const c2=makeCat(),c3=makeCat();W.add(c2,c3);
const qm=K.qmark(),bg=K.bang(),ck=K.check();[qm,bg,ck].forEach(o=>W.add(o));
const phone=new THREE.Group();const pb=box(.32,.6,.06,'#212529');const ps=basic(new THREE.PlaneGeometry(.26,.5),'#4cc9f0');ps.position.z=.035;phone.add(pb,ps);W.add(phone);
const air=K.rings(3,'#4cc9f0');W.add(air);const bone=K.rings(3,'#ff9f1c');W.add(bone);
const skull=new THREE.Mesh(new THREE.SphereGeometry(.62,16,12),new THREE.MeshBasicMaterial({color:'#ffffff',wireframe:true,transparent:true,opacity:.5}));W.add(skull);
const wave=[];for(let i=0;i<34;i++){const b=ball(.07,'#ff9f1c',8);W.add(b);wave.push(b);}
const path=[];for(let i=0;i<10;i++){const b=ball(.06,'#4cc9f0',8);W.add(b);path.push(b);}
const mic=new THREE.Group();const mh=ball(.16,'#adb5bd',12);mh.position.y=1.6;const ms=cyl(.03,.03,1.5,'#495057');ms.position.y=.8;mic.add(mh,ms);W.add(mic);
const notes=[0,1,2].map(()=>{const n=new THREE.Group();const h=ball(.09,'#7209b7',8);h.scale.set(1.3,1,1);const st=box(.03,.35,.03,'#7209b7');st.position.set(.1,.17,0);n.add(h,st);W.add(n);return n;});
function base(){only(W);sky('#fde2e4',30,80);hemi.intensity=1.5;[c2,c3,qm,bg,ck,phone,air,bone,skull,mic,...wave,...path,...notes].forEach(o=>o.visible=false);cat.visible=true;cat.position.set(0,0,1);cat.rotation.set(0,0,0);}
function sine(col,A,k,w,t,cx,cy){wave.forEach((b,i)=>{b.visible=true;b.material.color.set(col);const x=-1.6+i*.1;b.position.set(cx+x,cy+A*Math.sin(k*x-w*t),1);});}
function hold(){phone.visible=true;phone.position.set(.55,1.25,1.45);phone.rotation.set(0,-.3,0);}
const head=()=>new THREE.Vector3(cat.position.x,cat.position.y+1.15,cat.position.z);
return [
 (t,d)=>{base();hold();pose(cat,{armR:2});air.visible=true;air.position.set(.55,1.25,1.5);air.rotation.y=-.3;air.userData.tick(t,.4);qm.visible=t>.8;qm.scale.setScalar(.5);qm.position.set(-.8,2.1,1);camAt([0,1.8,5],[0,1.3,1]);},
 (t,d)=>{base();hold();pose(cat,{shock:1,armR:2,armL:-2});cat.rotation.z=Math.sin(t*14)*.04;bg.visible=true;bg.position.set(-.75,1.35,1);camAt([0,1.6,4.4],[0,1.2,1]);},
 (t,d)=>{base();pose(cat,{});const h=head();bone.visible=true;bone.position.copy(h);bone.userData.tick(t,.35);air.visible=true;air.position.set(h.x,h.y-.25,h.z+.6);air.userData.tick(t,.5);camAt([0,1.8,4.8],[0,1.3,1]);},
 (t,d)=>{base();pose(cat,{});cat.rotation.y=-.5;const h=head();path.forEach((b,i)=>{b.visible=true;const q=((t*.6)+i/10)%1;const a=q*Math.PI*1.1;b.position.set(h.x+Math.sin(a)*.8,h.y-.25+Math.sin(q*Math.PI)*.5,h.z+.5*Math.cos(a));});camAt([.5,1.8,4.8],[0,1.3,1]);},
 (t,d)=>{base();pose(cat,{});const h=head();skull.visible=true;skull.position.copy(h);skull.scale.setScalar(1+Math.sin(t*20)*.03);bone.visible=true;bone.position.copy(h);bone.userData.tick(t,.4);camAt([0,1.8,4.4],[0,1.4,1]);},
 (t,d)=>{base();sine('#ff9f1c',.45,3,3,t,.9,1.4);pose(cat,{});cat.position.set(-1.4,0,1);cat.rotation.y=.4;camAt([.3,1.6,6.4],[.3,1.3,1]);},
 (t,d)=>{base();phone.visible=true;phone.position.set(.6,1.1,1.2);phone.rotation.set(0,0,0);sine('#4cc9f0',.15,10,8,t,1,2.1);air.visible=true;air.position.set(.2,1.1,1.3);air.rotation.y=Math.PI/2;air.userData.tick(t,.4);pose(cat,{});cat.position.set(-1.2,0,1);cat.rotation.y=.6;camAt([0,1.7,5.6],[0,1.4,1]);},
 (t,d)=>{base();hold();pose(cat,{shock:1,armsUp:.95});bg.visible=true;bg.position.set(-.75,1.35,1);bg.scale.setScalar(1+Math.sin(t*12)*.1);camAt([0,1.6,lerp(4.6,4.1,t/d)],[0,1.1,1]);},
 (t,d)=>{base();c2.visible=c3.visible=true;c2.position.set(-1.8,0,.6);c3.position.set(1.8,0,.6);c2.rotation.y=.6;c3.rotation.y=-.6;pose(c2,{});pose(c3,{});c2.userData.torso.rotation.x=Math.abs(Math.sin(t*4))*.15;c3.userData.torso.rotation.x=Math.abs(Math.sin(t*4+1))*.15;
   pose(cat,{});air.visible=true;air.position.set(0,1.0,1.4);air.userData.tick(t,.8);K.pop(ck,t,1,.6);ck.position.set(0,2.3,1);camAt([0,2,6.5],[0,1.2,.8]);},
 (t,d)=>{base();mic.visible=true;mic.position.set(.5,0,1.5);c2.visible=c3.visible=true;c2.position.set(-2,0,0);c3.position.set(2,0,0);pose(c2,{armsUp:Math.abs(Math.sin(t*6))});pose(c3,{armsUp:Math.abs(Math.sin(t*6+1))});
   pose(cat,{armR:2.4,armL:-.35});cat.userData.torso.rotation.z=Math.sin(t*4)*.1;notes.forEach((n,i)=>{n.visible=true;const q=(t*.5+i/3)%1;n.position.set(.3+q*1.2,1.6+q*1.2,1.2);});K.pop(ck,t,1.2,.6);ck.position.set(-1,2.4,1);camAt([lerp(.3,0,t/d),1.9,lerp(5.5,7,ease(t/d))],[0,1.3,.6]);},
];}

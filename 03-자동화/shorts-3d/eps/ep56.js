import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,arrow,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const W=reg(new THREE.Group());W.add(K.indoor('#e9edc9','#fefae0'));
const desks=[];for(let i=0;i<4;i++){const g=new THREE.Group();const top=box(1,.08,.6,'#dda15e');top.position.y=.75;const lg=box(.08,.75,.08,'#606c38');lg.position.y=.37;g.add(top,lg);g.position.set((i%2?1:-1)*1.3,0,-.4-Math.floor(i/2)*1.3);W.add(g);desks.push(g);}
const board=box(3,1.2,.05,'#2d6a4f');board.position.set(0,1.8,-3);W.add(board);
const cat=makeCat();W.add(cat);const friends=[makeCat(),makeCat()];friends.forEach(f=>W.add(f));
const T=new THREE.Group();const segs=[];for(let i=0;i<22;i++){const s=ball(.24,'#ffafcc',12);T.add(s);segs.push(s);}W.add(T);
const path=i=>{const u=i/21;return new THREE.Vector3(lerp(-2,2,u),Math.sin(u*Math.PI*3)*.5,0);};
const food=[];for(let i=0;i<5;i++){const f=ball(.13,'#f4a261',10);T.add(f);food.push(f);}
const air=[];for(let i=0;i<8;i++){const a=basic(new THREE.SphereGeometry(.1,10,8),'#caf0f8',.85);T.add(a);air.push(a);}
const sound=K.rings(3,'#ffd60a');W.add(sound);
const brain=K.brain();W.add(brain);const sig=[];for(let i=0;i<6;i++){const s=basic(new THREE.SphereGeometry(.06,6,4),'#ffd60a');W.add(s);sig.push(s);}
const truck=new THREE.Group();const tb=box(1.3,.7,.7,'#2a9d8f');tb.position.y=.55;const tc=box(.5,.55,.7,'#e9c46a');tc.position.set(.9,.47,0);truck.add(tb,tc);[[-.4,.36],[.4,.36],[-.4,-.36],[.8,.36],[.8,-.36],[.4,-.36]].forEach(([x,z])=>{const w=cyl(.17,.17,.1,'#212529',12);w.rotation.x=Math.PI/2;w.position.set(x,.17,z);truck.add(w);});W.add(truck);
const qm=K.qmark(),bg=K.bang(),ck=K.check(),xm=K.xmark(),sw=K.sweat();[qm,bg,ck,xm,sw].forEach(o=>W.add(o));
function base(){only(W);sky('#fefae0',30,80);hemi.intensity=1.5;[qm,bg,ck,xm,sw,T,sound,brain,truck,board,...desks,...friends,...sig].forEach(o=>o.visible=false);cat.visible=true;cat.position.set(0,0,1);cat.rotation.set(0,0,0);pose(cat,{});}
function gut(t,nf,na,amp=1){T.visible=true;T.position.set(0,1.5,1);T.scale.setScalar(.7);segs.forEach((s,i)=>{const p=path(i);s.position.copy(p);const w=1+Math.max(0,Math.sin(t*4-i*.6))*.35*amp;s.scale.set(1,w,w);});const mv=(o,i,n,sp)=>{const u=((t*sp+i/n)%1);const idx=u*21;const p=path(idx);o.position.copy(p);o.position.z=.15;};
 food.forEach((f,i)=>{f.visible=i<nf;if(f.visible)mv(f,i,nf,.12);});air.forEach((a,i)=>{a.visible=i<na;if(a.visible){mv(a,i,na,.18);a.scale.setScalar(1+Math.sin(t*10+i)*.2*amp);}});}
function classroom(){board.visible=true;desks.forEach(d=>d.visible=true);friends.forEach((f,i)=>{f.visible=true;f.position.set(i?1.3:-1.3,0,-.9);pose(f,{});});}
return [
 (t,d)=>{base();classroom();cat.position.set(0,0,.8);const g=t>d*.3;if(g){sound.visible=true;sound.position.set(0,.85,1.3);sound.userData.tick(t,.4);friends.forEach(f=>f.rotation.y=f.position.x>0?-.6:.6);bg.visible=true;bg.position.set(.75,1.35,.8);bg.scale.setScalar(.6);pose(cat,{shock:1});}sw.visible=g;sw.position.set(-.45,1.6,1);camAt([0,1.9,5],[0,1.1,0]);},
 (t,d)=>{base();cat.visible=false;gut(t,3,0);camAt([0,1.6,5.4],[0,1.4,1]);},
 (t,d)=>{base();cat.visible=false;gut(t,5,0);K.pop(ck,t,1,.5);ck.position.set(1.8,2.6,1);camAt([0,1.6,5.4],[0,1.4,1]);},
 (t,d)=>{base();cat.visible=false;gut(t,0,8,.6);camAt([0,1.6,5.4],[0,1.4,1]);},
 (t,d)=>{base();cat.visible=false;gut(t,0,8,1.2);sound.visible=true;sound.position.set(0,1.4,1.4);sound.userData.tick(t,.9);camAt([0,1.6,5.4],[0,1.4,1]);},
 (t,d)=>{base();cat.visible=false;gut(t,5,2,.6);sound.visible=true;sound.position.set(0,1.4,1.4);sound.userData.tick(t,.3);camAt([0,1.6,5.4],[0,1.4,1]);},
 (t,d)=>{base();pose(cat,{shock:1,armL:-1.4,armR:1.4});qm.visible=true;qm.scale.setScalar(.55);qm.position.set(.85,2,1);camAt([0,1.5,4.4],[0,1.2,1]);},
 (t,d)=>{base();pose(cat,{armR:1.3});K.pop(ck,t,.6,.5);ck.position.set(.9,2.1,1);sound.visible=true;sound.position.set(0,.85,1.4);sound.userData.tick(t,t<d/2?.3:.9);camAt([0,1.5,4.4],[0,1.2,1]);},
 (t,d)=>{base();cat.visible=false;brain.visible=true;brain.scale.setScalar(.5);brain.position.set(-1.1,2.5,0);gut(t,0,6,1.2);T.position.y=1.1;sig.forEach((s,i)=>{s.visible=true;const q=(t*.8+i/6)%1;s.position.set(lerp(-1.1,-.4,q),lerp(2.3,1.3,q),lerp(0,1,q));});camAt([0,1.7,5.6],[0,1.5,1]);},
 (t,d)=>{base();truck.visible=true;truck.position.set(lerp(-3.5,1.6,ease(clamp(t/(d*.7)))),0,1.6);truck.scale.setScalar(.8);sound.visible=true;sound.position.set(truck.position.x,1,1.6);sound.userData.tick(t,.5);cat.position.set(-.3,0,.6);pose(cat,{armsUp:t>d*.6?1:0});K.pop(ck,t,d*.7,.6);ck.position.set(-1.2,2.2,.6);camAt([lerp(.3,0,t/d),1.6,lerp(5,6,ease(t/d))],[0,1.1,1]);},
];}

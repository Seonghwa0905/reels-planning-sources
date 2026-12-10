import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,arrow,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,sun,M}=c;const K=kit(c);
const A=reg(new THREE.Group());const gr=K.ground('#b5e48c',200);A.add(gr);
const bag=new THREE.Group();const bb=ball(.5,'#f77f00',18);bb.scale.set(1,1.2,.35);const band=box(1.02,.1,.2,'#fcbf49');band.position.y=.55;const band2=band.clone();band2.position.y=-.55;const logo=basic(new THREE.CircleGeometry(.18,16),'#ffffff');logo.position.z=.18;bag.add(bb,band,band2,logo);bag.userData.b=bb;A.add(bag);
const chips=[];for(let i=0;i<5;i++){const ch=ball(.1,'#ffd166',6);ch.scale.y=.3;bag.add(ch);chips.push(ch);}
const inA=[],outA=[];for(let i=0;i<8;i++){const a=arrow(.3,'#4361ee',.04);A.add(a);outA.push(a);const b=arrow(.3,'#ef476f',.04);A.add(b);inA.push(b);}
const plane=K.plane(1.2);A.add(plane);const clouds=[];for(let i=0;i<4;i++){const cl=K.cloud();cl.scale.setScalar(.6);A.add(cl);clouds.push(cl);}
const mt=K.mountain(10,9,true);A.add(mt);
const cat=makeCat();A.add(cat);const qm=K.qmark(),bg=K.bang(),ck=K.check(),xm=K.xmark(),sw=K.sweat();[qm,bg,ck,xm,sw].forEach(o=>A.add(o));
const win=new THREE.Group();const wf=new THREE.Mesh(new THREE.TorusGeometry(.6,.1,8,24),M('#dee2e6'));wf.scale.y=1.3;const wg=basic(new THREE.CircleGeometry(.58,24),'#90e0ef');wg.scale.y=1.3;wg.position.z=-.02;win.add(wf,wg);A.add(win);
const cabin=box(8,4,.2,'#f8f9fa');A.add(cabin);
function base(){only(A);sky('#caf0f8',40,200);hemi.intensity=1.6;sun.intensity=2;[qm,bg,ck,xm,sw,plane,mt,win,cabin,...clouds,...inA,...outA].forEach(o=>o.visible=false);gr.visible=true;cat.visible=true;cat.position.set(-.5,0,1);cat.rotation.set(0,0,0);pose(cat,{});bag.visible=true;bag.position.set(.6,1.3,1.3);bag.rotation.set(0,0,0);bag.scale.setScalar(.6);puff(0);}
function puff(k){bag.userData.b.scale.set(1+k*.25,1.2+k*.25,.35+k*.5);chips.forEach((c2,i)=>{c2.position.set((i-2)*.15,-.35+(i%2)*.1,0);});}
function inside(){cabin.visible=true;cabin.position.set(0,1.5,-.6);win.visible=true;win.position.set(-.1,1.9,-.48);gr.visible=false;sky('#caf0f8',40,200);}
function press(k,x,y,z){outA.forEach((a,i)=>{a.visible=true;const ang=i/8*Math.PI*2;const r=lerp(.95,1.25,1-k);a.position.set(x+Math.cos(ang)*r,y+Math.sin(ang)*r*1.1,z);a.rotation.z=ang+Math.PI/2;a.scale.setScalar(lerp(.4,1.2,k));});}
function push(k,x,y,z){inA.forEach((a,i)=>{a.visible=true;const ang=i/8*Math.PI*2+.4;a.position.set(x+Math.cos(ang)*.3,y+Math.sin(ang)*.35,z+.3);a.rotation.z=ang-Math.PI/2;a.scale.setScalar(lerp(.6,1.4,k));});}
return [
 (t,d)=>{base();inside();const k=ease(clamp(t/(d*.7)));puff(k);pose(cat,{shock:k>.6?1:0,armR:1.2});K.pop(bg,t,d*.6,.5);bg.position.set(1.3,2.2,1.3);camAt([0,1.6,5],[0,1.3,1]);},
 (t,d)=>{base();inside();puff(1);pose(cat,{armL:-1.3,armR:1.3});qm.visible=true;qm.scale.setScalar(.5);qm.position.set(-.5,2.15,1);camAt([0,1.6,5],[0,1.3,1]);},
 (t,d)=>{base();inside();cat.visible=false;bag.position.set(0,1.5,1.3);bag.scale.setScalar(1);puff(1);bag.userData.b.material.transparent=true;bag.userData.b.material.opacity=.45;push(.8,0,1.5,1.3);xm.visible=false;camAt([0,1.6,4.4],[0,1.5,1]);},
 (t,d)=>{bag.userData.b.material.opacity=1;base();cat.visible=false;bag.position.set(0,1.5,1.3);bag.scale.setScalar(.85);puff(0);press(1,0,1.5,1.3);outA.forEach((a,i)=>a.position.multiplyScalar(1));camAt([0,1.6,4.6],[0,1.5,1]);},
 (t,d)=>{base();cat.visible=false;bag.visible=false;plane.visible=true;const k=ease(clamp(t/d));plane.position.set(lerp(-4,3,k),lerp(1,6,k),-2);plane.rotation.z=.25;clouds.forEach((cl,i)=>{cl.visible=true;cl.position.set(-6+i*4,5+i%2,-6);});camAt([0,3,10],[0,3.5,-2]);},
 (t,d)=>{base();inside();cat.visible=false;bag.position.set(0,1.5,1.3);bag.scale.setScalar(.85);const k=ease(clamp(t/d));puff(k);press(1-k,0,1.5,1.3);push(k,0,1.5,1.3);camAt([0,1.6,4.6],[0,1.5,1]);},
 (t,d)=>{base();inside();cat.visible=false;bag.position.set(0,1.5,1.3);bag.scale.setScalar(.85+Math.sin(t*3)*.03);puff(1);K.pop(bg,t,.8,.5);bg.position.set(1.2,2.3,1.3);camAt([0,1.6,4.4],[0,1.5,1]);},
 (t,d)=>{base();const k=ease(clamp(t/(d*.8)));puff(1-k);pose(cat,{armR:1.2});plane.visible=true;plane.scale.setScalar(.5);plane.position.set(lerp(-1,2,k),lerp(3.5,2.4,k),-4);plane.rotation.z=-.2;K.pop(ck,t,d*.7,.5);ck.position.set(1.4,2.2,1.3);camAt([0,1.6,4.8],[0,1.4,1]);},
 (t,d)=>{plane.scale.setScalar(1);base();mt.visible=true;mt.position.set(0,0,-14);const k=ease(clamp(t/(d*.8)));cat.position.set(0,lerp(0,0,k),1);bag.position.set(.7,1.3,1.3);puff(k);pose(cat,{armsUp:k>.8?1:.3});camAt([0,1.8,6.5],[0,1.3,-3]);},
 (t,d)=>{base();inside();puff(1);bag.position.set(.6,1.4,1.3);pose(cat,{armsUp:t>.6?1:0});K.pop(ck,t,.8,.6);ck.position.set(-.5,2.25,1);camAt([lerp(.3,0,t/d),1.6,lerp(4.4,5.4,ease(t/d))],[0,1.35,1]);},
];}

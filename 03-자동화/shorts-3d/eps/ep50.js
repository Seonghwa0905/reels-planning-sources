import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,arrow,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,sun,M}=c;const K=kit(c);
const A=reg(new THREE.Group());A.add(K.ground('#95d5b2',160));
function ant(){const g=new THREE.Group();const col='#212529';[[-.35,.22],[0,.16],[.3,.2]].forEach(([x,r])=>{const b=ball(r,col,12);b.scale.x=1.2;b.position.set(x,.3,0);g.add(b);});
 const legs=[];for(let i=0;i<3;i++)[-1,1].forEach(s=>{const l=cyl(.02,.02,.4,col,5);l.position.set(-.1+i*.12,.15,s*.15);l.rotation.x=s*.9;g.add(l);legs.push(l);});
 [-1,1].forEach(s=>{const a=cyl(.015,.015,.3,col,5);a.position.set(.45,.55,s*.08);a.rotation.z=-.6;g.add(a);const e=basic(new THREE.SphereGeometry(.05,8,6),'#ffffff');e.position.set(.42,.36,s*.12);g.add(e);const p=basic(new THREE.SphereGeometry(.025,6,4),'#111');p.position.set(.46,.36,s*.13);g.add(p);});
 g.userData.legs=legs;return g;}
const ANT=ant();A.add(ANT);
const bld=new THREE.Group();const bb=box(3,14,3,'#adb5bd');bb.position.y=7;bld.add(bb);for(let y=0;y<12;y++)for(let x=0;x<3;x++){const w=basic(new THREE.PlaneGeometry(.5,.6),'#caf0f8');w.position.set(-.9+x*.9,1+y*1.1,1.51);bld.add(w);}A.add(bld);
const airs=[];for(let i=0;i<6;i++){const a=arrow(.6,'#4cc9f0',.04);A.add(a);airs.push(a);}
const rock=ball(.4,'#6c757d',8);A.add(rock);
const cat=makeCat();A.add(cat);const qm=K.qmark(),bg=K.bang(),ck=K.check(),xm=K.xmark(),sw=K.sweat();[qm,bg,ck,xm,sw].forEach(o=>A.add(o));
const slide=new THREE.Group();const sl=box(.6,.08,4,'#ff8fab');sl.rotation.x=.6;sl.position.set(0,1.2,0);const lad=box(.6,2.5,.1,'#ffd60a');lad.position.set(0,1.25,-1.7);slide.add(sl,lad);A.add(slide);
function base(){only(A);sky('#caf0f8',40,160);hemi.intensity=1.6;sun.intensity=2;[qm,bg,ck,xm,sw,bld,rock,cat,slide,...airs].forEach(o=>o.visible=false);ANT.visible=true;ANT.position.set(0,0,1);ANT.rotation.set(0,0,0);ANT.scale.setScalar(.8);}
const walk=t=>ANT.userData.legs.forEach((l,i)=>l.rotation.z=Math.sin(t*14+i)*.3);
const air=(x,y,z,t,s=1)=>airs.forEach((a,i)=>{a.visible=true;const q=(t*1.2+i/6)%1;a.scale.setScalar(s);a.position.set(x+(i-2.5)*.25*s,y-.8*s+q*.5*s,z);a.children.forEach(m=>{m.material.transparent=true;m.material.opacity=1-q;});});
return [
 (t,d)=>{base();bld.visible=true;bld.position.set(0,0,-3);ANT.scale.setScalar(1.2);const k=clamp(t/(d*.85));ANT.position.set(1.8,lerp(10,0,k),-1.3);ANT.rotation.z=t*3;if(k>=1){ANT.rotation.z=0;}camAt([4,3.5,11],[0,4.5,-2]);},
 (t,d)=>{base();cat.visible=true;cat.position.set(-.6,0,1);pose(cat,{shock:1,armL:-1.3,armR:1.3});ANT.position.set(.8,0,1.3);walk(t);qm.visible=true;qm.scale.setScalar(.5);qm.position.set(-.8,2.1,1);camAt([.2,1.1,5],[.2,.7,1]);},
 (t,d)=>{base();ANT.scale.setScalar(1.7);ANT.position.set(0,.3,0);ANT.rotation.y=Math.sin(t)*.4-.3;camAt([0,1.6,4],[0,1,0]);},
 (t,d)=>{base();ANT.scale.setScalar(1.5);ANT.position.set(0,lerp(2.6,1.4,clamp(t/d)),0);ANT.rotation.z=Math.sin(t*2)*.2;air(0,1.2,.2,t,1.3);camAt([0,1.8,5],[0,1.7,0]);},
 (t,d)=>{base();ANT.scale.setScalar(1.4);ANT.position.set(-.8,lerp(3,1.2,clamp(t/d)),0);rock.visible=true;rock.position.set(.9,lerp(3.2,.4,clamp(t/(d*.4))),0);air(-.8,ANT.position.y,.2,t,1.1);bg.visible=rock.position.y<.5;bg.position.set(.9,1.4,0);bg.scale.setScalar(.5);camAt([0,1.8,5.5],[0,1.6,0]);},
 (t,d)=>{base();ANT.scale.setScalar(1.4);ANT.position.set(0,lerp(2.8,1.4,t/d)+Math.sin(t*3)*.05,0);ANT.rotation.z=Math.sin(t*2)*.25;air(0,ANT.position.y,.2,t,1.1);camAt([0,1.9,5],[0,1.8,0]);},
 (t,d)=>{base();ANT.scale.setScalar(1.7);ANT.position.set(0,.2,0);ANT.rotation.y=-.5+t*.3;ANT.children.forEach(m=>{if(m.material&&m.material.roughness!==undefined){m.material.roughness=.2;m.material.metalness=.3;}});K.pop(ck,t,1,.5);ck.position.set(1.2,2.1,0);camAt([0,1.6,4.2],[0,1,0]);},
 (t,d)=>{base();const k=clamp(t/.6);ANT.position.set(0,lerp(1.5,0,ease(k)),1);ANT.rotation.z=k<1?2:0;if(k>=1){walk(t);ANT.position.x=(t-.6)*.5;ANT.rotation.y=Math.sin(t*20)*.1;}camAt([0,1.3,4.2],[0,.6,1]);},
 (t,d)=>{base();cat.visible=true;cat.position.set(-.6,0,1);pose(cat,{armR:1.4});ANT.position.set(.8,0,1.3);walk(t);K.pop(ck,t,.8,.5);ck.position.set(.8,1.5,1.3);camAt([.2,1.1,5],[.2,.7,1]);},
 (t,d)=>{base();slide.visible=true;slide.position.set(0,0,0);ANT.scale.setScalar(1.2);const q=clamp(t/(d*.7));ANT.position.set(0,lerp(2.35,.15,q),lerp(-1.6,1.6,q));ANT.rotation.y=-Math.PI/2;cat.visible=true;cat.position.set(-1.4,0,1);pose(cat,{armsUp:q>=1?1:.3});K.pop(bg,t,d*.75,.6);bg.position.set(.6,1.4,1.6);camAt([lerp(4,3.5,t/d),2.2,lerp(5,6,ease(t/d))],[0,1,0]);},
];}

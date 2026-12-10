import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const S=reg(new THREE.Group());S.add(K.stars(220,90));
const earth=ball(30,'#1e6091',48);earth.position.set(0,-38,-25);S.add(earth);
for(let i=0;i<8;i++){const l=ball(6+Math.random()*4,'#52b788',16);const v=new THREE.Vector3().randomDirection();v.y=Math.abs(v.y);l.position.copy(earth.position).add(v.multiplyScalar(26));S.add(l);}
const st=new THREE.Group();const mod=cyl(1.2,1.2,6,'#dee2e6',20);mod.rotation.z=Math.PI/2;st.add(mod);for(const s of[-1,1]){const p=box(4,.06,2.4,'#264653');p.position.set(s*5.2,0,0);st.add(p);const tr=box(1.2,.12,.12,'#adb5bd');tr.position.set(s*3.4,0,0);st.add(tr);}
const door=basic(new THREE.CircleGeometry(.6,20),'#ffd166');door.position.set(0,0,1.21);st.add(door);st.position.set(-3.5,2.5,-4);S.add(st);
const cat=makeCat();S.add(cat);const cat2=makeCat();S.add(cat2);
const hel=K.helmet('#bde0fe');cat.userData.torso.add(hel);const suit=K.coat('#f8f9fa');cat.userData.torso.add(suit);
const hel2=K.helmet('#bde0fe');cat2.userData.torso.add(hel2);const suit2=K.coat('#f8f9fa');cat2.userData.torso.add(suit2);
const qm=K.qmark();const bg=K.bang();const ck=K.check();const xa=K.xmark();const xb=K.xmark();[qm,bg,ck,xa,xb].forEach(o=>S.add(o));
const boom=K.rings(3,'#ff7b00');S.add(boom);const heat=K.rings(3,'#ff9f1c');S.add(heat);
const ice=new THREE.Mesh(new THREE.BoxGeometry(1.5,2,1.4),new THREE.MeshStandardMaterial({color:'#caf0f8',transparent:true,opacity:.6}));S.add(ice);
const airs=[];for(let i=0;i<6;i++){const a=new THREE.Mesh(new THREE.SphereGeometry(.22,12,8),new THREE.MeshBasicMaterial({color:'#90e0ef',transparent:true,opacity:.7}));S.add(a);airs.push(a);}
const clock=new THREE.Group();const face=cyl(.8,.8,.1,'#ffffff',32);face.rotation.x=Math.PI/2;const rim=new THREE.Mesh(new THREE.TorusGeometry(.8,.07,8,32),M('#ef476f'));const hand=box(.06,.65,.05,'#111');hand.geometry.translate(0,.3,0);hand.position.z=.08;clock.add(face,rim,hand);S.add(clock);
const rope=cyl(.03,.03,1,'#ffb703');S.add(rope);
function base(){only(S);sky('#03071e',200,400);hemi.intensity=1.3;[cat2,qm,bg,ck,xa,xb,boom,heat,ice,clock,rope,...airs].forEach(o=>o.visible=false);
 cat.visible=true;cat.position.set(0,1.2,2);cat.rotation.set(0,0,0);cat.scale.setScalar(1.15);hel.visible=suit.visible=false;st.visible=true;}
const fl=t=>Math.sin(t*1.6)*.12;
return [
 (t,d)=>{base();pose(cat,{armsUp:.4});cat.position.y=1.2+fl(t);cat.rotation.z=Math.sin(t*.8)*.15;qm.visible=true;qm.scale.setScalar(.6);qm.position.set(.9,3.1+fl(t),2);camAt([lerp(1.5,.5,t/d),2,lerp(7.5,6.5,t/d)],[-.5,1.8,0]);},
 (t,d)=>{base();st.visible=false;cat2.visible=true;hel2.visible=suit2.visible=false;const k=ease(clamp(t/1.2));cat.position.set(-1.5,1.2,2);cat.scale.setScalar(1.15*(1+k*.35));pose(cat,{shock:1,armsUp:1});
   boom.visible=k>.9;boom.position.set(-1.5,2.2,2);boom.userData.tick(t,1.4);cat2.position.set(1.6,1.2,2);pose(cat2,{squat:.3,shock:1});ice.visible=true;ice.position.set(1.6,2.1,2);ice.material.opacity=.6*k;camAt([0,2.2,9.5],[0,1.9,0]);},
 (t,d)=>{base();st.visible=false;cat2.visible=true;hel2.visible=suit2.visible=false;cat.position.set(-1.5,1.2,2);cat.scale.setScalar(1.55);pose(cat,{shock:1,armsUp:1});cat2.position.set(1.6,1.2,2);pose(cat2,{squat:.3,shock:1});ice.visible=true;ice.position.set(1.6,2.1,2);
   const k=ease(clamp(t/.4));xa.visible=xb.visible=true;xa.position.set(-1.5,2.4,3);xb.position.set(1.6,2.2,3);xa.scale.setScalar(k);xb.scale.setScalar(ease(clamp((t-.3)/.4)));camAt([0,2.2,9.5],[0,1.9,0]);},
 (t,d)=>{base();const p=1.15*(1.12+Math.sin(t*3)*.05);cat.scale.set(p,p,p);pose(cat,{armsUp:.5});cat.position.y=1.2+fl(t);ck.visible=t>.7;ck.position.set(1.1,3.2,2);ck.scale.setScalar(.6*ease(clamp((t-.7)/.4)));camAt([0,2.1,6.2],[0,1.9,1]);},
 (t,d)=>{base();heat.visible=true;heat.position.set(0,2,2);heat.userData.tick(t,1.1);pose(cat,{armL:-1,armR:1});cat.position.y=1.2+fl(t);xa.visible=t>.9;xa.position.set(1.4,3,2);xa.scale.setScalar(.4*ease(clamp((t-.9)/.3)));
   ice.visible=t>.9;ice.position.set(1.4,3,2);ice.scale.setScalar(.25);camAt([0,2.1,6.4],[0,1.9,1]);},
 (t,d)=>{base();pose(cat,{shock:1,squat:.3});cat.position.y=1.2+fl(t);airs.forEach((a,i)=>{a.visible=true;const an=i/6*6.28+t*.5;const r=1+t*1.2;a.position.set(Math.cos(an)*r,2+Math.sin(an)*r,2);a.material.opacity=.7*clamp(1-t/d);});camAt([0,2,6.5],[0,1.9,1]);},
 (t,d)=>{base();pose(cat,{});cat.position.y=1.2+fl(t);cat.rotation.z=Math.sin(t*2.5)*.35*clamp(t/d);clock.visible=true;clock.position.set(1.6,2.4,2);hand.rotation.z=-t*2.2;camAt([.4,2.1,6.5],[.4,1.9,1]);},
 (t,d)=>{base();pose(cat,{shock:1,armsUp:.95});cat.position.y=1.2+fl(t);bg.visible=true;bg.position.set(.85,2.85,2);bg.scale.setScalar(1+Math.sin(t*12)*.1);camAt([0,2,5.6],[0,2,1]);},
 (t,d)=>{base();cat2.visible=true;hel2.visible=suit2.visible=true;const k=ease(t/d);cat2.position.set(-2.4,2,-1.6);cat2.rotation.y=.6;pose(cat2,{armsUp:.5});pose(cat,{armsUp:.7});
   cat.position.set(lerp(1.2,-1,k),lerp(1.2,1.8,k),lerp(2,-.6,k));rope.visible=true;const a=cat2.position.clone().add(new THREE.Vector3(.3,.7,0)),b=cat.position.clone().add(new THREE.Vector3(0,.8,0));rope.position.copy(a).add(b).multiplyScalar(.5);
   rope.scale.y=a.distanceTo(b);rope.lookAt(b);rope.rotateX(Math.PI/2);door.material.color.set((t*3|0)%2?'#ffd166':'#fff3b0');camAt([2,2.6,8],[-1.2,2,0]);},
 (t,d)=>{base();hel.visible=suit.visible=true;const j=Math.sin(t*4)*.15;pose(cat,{armsUp:1});cat.position.y=1.2+j;cat.rotation.y=Math.sin(t*1.2)*.3;ck.visible=t>.7;ck.position.set(1.3,3.3,2);ck.scale.setScalar(.7*ease(clamp((t-.7)/.4)));
   camAt([lerp(0,1,t/d),lerp(2.2,2.8,t/d),lerp(5.8,7.5,ease(t/d))],[0,1.9,1]);},
];}

import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const W=reg(new THREE.Group());W.add(K.indoor('#ffe5ec','#fff0f3'));
const cat=makeCat(),c2=makeCat(),c3=makeCat();W.add(cat,c2,c3);
const dog=makeCat();W.add(dog);dog.userData.torso.traverse(o=>{if(o.isMesh&&o.material.color){const h=o.material.color.getHexString();if(h==='f6b26b'||h==='f0a050')o.material=o.material.clone(),o.material.color.set('#c8a27a');}if(o.geometry&&o.geometry.type==='ConeGeometry')o.visible=false;});
for(const s of[-1,1]){const e=ball(.16,'#8b5e3c',12);e.scale.set(.6,1.3,.5);e.position.set(s*.48,1.05,0);dog.userData.torso.add(e);}
const qm=K.qmark(),bg=K.bang(),ck=K.check();[qm,bg,ck].forEach(o=>W.add(o));
const book=new THREE.Group();const b1=box(.7,.5,.05,'#4361ee');b1.position.x=-.36;b1.rotation.y=.3;const b2=b1.clone();b2.position.x=.36;b2.rotation.y=-.3;book.add(b1,b2);W.add(book);
const hearts=[0,1,2,3,4].map(()=>{const h=K.heart();h.scale.setScalar(.22);W.add(h);return h;});
const zz=[0,1,2].map(()=>{const z=box(.25,.05,.05,'#7209b7');W.add(z);return z;});
function yawn(k,a,amt){if(amt<=0)return;const u=k.userData;u.smile.visible=false;u.oMouth.visible=true;u.oMouth.scale.set(.8+amt,.6+amt*2.2,.45);u.eyes.forEach(e=>e.scale.y=1-amt*.85);pose; u.aL.rotation.z=-.35-amt*2.2;u.aR.rotation.z=.35+amt*2.2;u.torso.rotation.x=-amt*.15;}
function reset(k){const u=k.userData;u.eyes.forEach(e=>e.scale.y=1);u.torso.rotation.set(0,0,0);pose(k,{});}
const Y=(t,t0,dur=1.4)=>{const q=(t-t0)/dur;return q<0||q>1?0:Math.sin(q*Math.PI);};
function base(){only(W);sky('#fff0f3',30,80);hemi.intensity=1.5;[c2,c3,dog,qm,bg,ck,book,...hearts,...zz].forEach(o=>o.visible=false);[cat,c2,c3,dog].forEach(k=>{reset(k);k.rotation.set(0,0,0);});cat.visible=true;cat.position.set(0,0,1);}
return [
 (t,d)=>{base();c2.visible=true;c2.position.set(-1,0,1);cat.position.set(1,0,1);c2.rotation.y=.4;cat.rotation.y=-.4;yawn(c2,0,Y(t,.2));yawn(cat,0,Y(t,1.6));if(t>.9&&t<1.6){qm.visible=true;qm.scale.setScalar(.5);qm.position.set(1.7,2,1);}camAt([0,1.8,6.6],[0,1.2,1]);},
 (t,d)=>{base();[c3,c2,cat].forEach((k,i)=>{k.visible=true;k.position.set(-1.8+i*1.8,0,1);yawn(k,0,Y(t,i*.8,1.2));});camAt([0,1.9,7.6],[0,1.2,1]);},
 (t,d)=>{base();book.visible=true;book.position.set(0,.8,1.6);pose(cat,{armL:-1.2,armR:1.2});yawn(cat,0,Y(t,1,1.5));camAt([0,1.8,4.6],[0,1.2,1]);},
 (t,d)=>{base();pose(cat,{armR:1.5});yawn(cat,0,Y(t,.6,1.6));camAt([0,1.5,lerp(4.2,3.6,t/d)],[0,1.2,1]);},
 (t,d)=>{base();c2.visible=true;c2.position.set(-1.1,0,1);cat.position.set(1.1,0,1);c2.rotation.y=.5;cat.rotation.y=-.5;pose(c2,{});pose(cat,{});hearts.forEach((h,i)=>{h.visible=true;const q=(t*.4+i/5)%1;h.position.set(lerp(-.8,.8,q),1.9+Math.sin(q*Math.PI)*.5,1);});camAt([0,1.9,5.6],[0,1.4,1]);},
 (t,d)=>{base();c2.visible=c3.visible=true;c2.position.set(-.55,0,1);cat.position.set(.55,0,1);c2.rotation.y=.3;cat.rotation.y=-.3;c3.position.set(3,0,-1.5);c3.rotation.y=-.6;yawn(c2,0,Y(t,.2));yawn(cat,0,Y(t,1));pose(c3,{});camAt([.8,1.9,6.5],[.8,1.2,0]);},
 (t,d)=>{base();dog.visible=true;dog.position.set(1,0,1);dog.rotation.y=-.5;cat.position.set(-1,0,1);cat.rotation.y=.5;yawn(cat,0,Y(t,.2));yawn(dog,0,Y(t,1.2));camAt([0,1.8,6.6],[0,1.2,1]);},
 (t,d)=>{base();pose(cat,{shock:1,armsUp:.95});bg.visible=true;bg.position.set(.75,1.35,1);bg.scale.setScalar(1+Math.sin(t*12)*.1);camAt([0,1.6,lerp(4.6,4.1,t/d)],[0,1.1,1]);},
 (t,d)=>{base();c2.visible=true;c2.position.set(-1.1,0,1);cat.position.set(1.1,0,1);c2.rotation.y=.5;cat.rotation.y=-.5;pose(c2,{armR:1.2});pose(cat,{armL:-1.2});hearts.forEach((h,i)=>{h.visible=true;h.position.set(-.8+i*.4,1.25+Math.sin(t*4+i)*.08,1.2);h.scale.setScalar(.2+Math.max(0,Math.sin(t*5-i))*.08);});camAt([0,1.8,6.4],[0,1.2,1]);},
 (t,d)=>{base();[c3,cat,c2].forEach((k,i)=>{k.visible=true;k.position.set(-1.6+i*1.6,0,1);yawn(k,0,Y(t,.2+i*.15,1.4));if(t>1.8)pose(k,{armsUp:1});});K.pop(ck,t,1.8,.6);ck.position.set(1.4,2.3,1);camAt([lerp(.3,0,t/d),1.9,lerp(7.4,8.6,ease(t/d))],[0,1.2,1]);},
];}

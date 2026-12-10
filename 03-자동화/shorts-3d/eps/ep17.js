import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const W=reg(new THREE.Group());W.add(K.indoor('#e9c46a','#fefae0'));
const bx=K.cardbox(1.5,.8,1.3);W.add(bx);const cat=makeCat();W.add(cat);
const qm=K.qmark(),bg=K.bang(),ck=K.check();[qm,bg,ck].forEach(o=>W.add(o));
const tower=new THREE.Group();for(const[y,r]of[[.8,.8],[1.8,.6]]){const p=cyl(r,r,.12,'#9c6644',20);p.position.y=y;tower.add(p);}const post=cyl(.15,.15,1.8,'#ddb892');post.position.y=.9;tower.add(post);
const tag=box(.6,.35,.04,'#ef476f');tag.position.set(.7,1.3,.5);tower.add(tag);const toy=ball(.18,'#ffd166');toy.position.set(.4,.4,.7);tower.add(toy);W.add(tower);
const shadow=new THREE.Group();const sb=ball(1.4,'#22223b',20);sb.scale.set(1.3,1,1);sb.position.y=1.4;shadow.add(sb);for(const s of[-1,1]){const e=basic(new THREE.SphereGeometry(.13,10,8),'#ffd60a');e.position.set(s*.45,1.8,1.25);shadow.add(e);}W.add(shadow);
const hearts=[0,1,2].map(()=>{const h=K.heart();h.scale.setScalar(.35);W.add(h);return h;});
const heat=K.rings(3,'#ff9f1c');heat.rotation.x=Math.PI/2;W.add(heat);
const tape=new THREE.Group();for(const[x,z,w,d]of[[0,-.7,1.6,.1],[0,.7,1.6,.1],[-.75,0,.1,1.5],[.75,0,.1,1.5]]){const t=box(w,.02,d,'#4cc9f0');t.position.set(x,.01,z);tape.add(t);}W.add(tape);
const crown=new THREE.Group();for(let i=0;i<5;i++)for(const s of[-1,1]){const cb=box(.18,.22,.18,'#b5773f');cb.position.set(-.6+i*.3,.92,s*.62);crown.add(cb);}const fl=K.flag();fl.position.set(.6,.8,-.6);crown.add(fl);W.add(crown);
function base(){only(W);sky('#fefae0',30,80);hemi.intensity=1.5;[qm,bg,ck,tower,shadow,heat,tape,crown,...hearts].forEach(o=>o.visible=false);bx.visible=true;bx.position.set(0,0,1);bx.scale.setScalar(1);cat.visible=true;cat.position.set(0,.05,1);cat.rotation.set(0,0,0);}
function inBox(t,sq=.6){cat.position.set(0,.05,1);pose(cat,{squat:sq});}
return [
 (t,d)=>{base();const k=ease(clamp((t-1.2)/.6));const hop=Math.sin(k*Math.PI)*1;cat.position.set(lerp(-2.2,0,k),.05*k+hop,lerp(2,1,k));pose(cat,k>0&&k<1?{armsUp:.8}:{squat:k*.6});if(k<=0){qm.visible=true;qm.scale.setScalar(.55);qm.position.set(-1.4,2.1,2);}camAt([0,2.2,6.8],[-.5,1,1]);},
 (t,d)=>{base();tower.visible=true;tower.position.set(-2.2,0,0);inBox(t);cat.rotation.y=Math.sin(t*2)*.2;camAt([-.6,2.2,6.5],[-.9,1,.5]);},
 (t,d)=>{base();sky('#3d405b',20,50);hemi.intensity=.9;inBox(t,1);cat.position.y=-.25;shadow.visible=true;shadow.position.set(-3+t*.4,0,-2);camAt([0,1.8,6],[0,1,0]);},
 (t,d)=>{base();sky('#3d405b',20,50);hemi.intensity=.9;inBox(t,1);cat.position.y=lerp(.05,-.4,ease(clamp(t/.5)));shadow.visible=true;shadow.position.set(lerp(-1,3,t/d),0,-1.2);qm.visible=true;qm.scale.setScalar(.6);qm.position.set(shadow.position.x,2.95,-1.2);camAt([0,2,6.5],[0,1,0]);},
 (t,d)=>{base();inBox(t);cat.rotation.y=Math.sin(t*1.5)*.2;hearts.forEach((h,i)=>{const q=(t*.5+i/3)%1;h.visible=true;h.position.set(.3+i*.25-.25,1.9+q*1.2,1);h.scale.setScalar(.3*(1-q*.5));});camAt([0,2,5.5],[0,1.2,1]);},
 (t,d)=>{base();inBox(t);heat.visible=true;heat.position.set(0,.15,1);heat.userData.tick(t,.9);camAt([1.5,2.4,5.5],[0,.8,1]);},
 (t,d)=>{base();bx.scale.setScalar(.8);inBox(t,.8);cat.position.y=0;cat.rotation.y=Math.sin(t*.8)*.15;heat.visible=true;heat.position.set(0,.15,1);heat.userData.tick(t,.7);camAt([0,1.7,4.6],[0,.9,1]);},
 (t,d)=>{base();bx.visible=false;pose(cat,{shock:1,armsUp:.95});bg.visible=true;bg.position.set(.75,1.35,1);bg.scale.setScalar(1+Math.sin(t*12)*.1);camAt([0,1.6,lerp(4.6,4.1,t/d)],[0,1.1,1]);},
 (t,d)=>{base();bx.visible=false;tape.visible=true;tape.position.set(0,0,1);const k=ease(clamp(t/1.2));cat.position.set(lerp(-2.4,0,k),0,1);pose(cat,k<1?{walk:t*6}:{squat:.6});cat.rotation.y=k<1?Math.PI/2:0;K.pop(ck,t,1.5,.6);ck.position.set(1,2,1);camAt([0,2.6,5.5],[0,.6,1]);},
 (t,d)=>{base();crown.visible=true;crown.position.copy(bx.position);inBox(t,.2);pose(cat,{armsUp:1,squat:.2});cat.position.y=.05+Math.abs(Math.sin(t*5))*.15;K.pop(ck,t,.8,.7);ck.position.set(1.4,2.3,1);camAt([lerp(.5,0,t/d),2,lerp(5.2,6.8,ease(t/d))],[0,1.1,1]);},
];}

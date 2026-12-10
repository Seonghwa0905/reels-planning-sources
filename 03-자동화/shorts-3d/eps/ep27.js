import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const W=reg(new THREE.Group());W.add(K.indoor('#d4a373','#fefae0'));
const cat=makeCat();W.add(cat);const ms=K.mouse();W.add(ms);const ch=K.cheese();W.add(ch);
const qm=K.qmark(),bg=K.bang(),ck=K.check(),xm=K.xmark();[qm,bg,ck,xm].forEach(o=>W.add(o));
const tv=new THREE.Group();const fr=box(2.6,1.8,.2,'#343a40');const sc=basic(new THREE.PlaneGeometry(2.3,1.5),'#bde0fe');sc.position.z=.11;tv.add(fr,sc);W.add(tv);
const grains=[];for(let i=0;i<10;i++){const g=ball(.06,'#e9c46a',6);g.scale.set(1.6,1,1);W.add(g);grains.push(g);}
const fruit=[ball(.18,'#e63946',12),ball(.15,'#ff006e',12)];fruit.forEach(f=>W.add(f));
const jar=K.jar();W.add(jar);const hearts=[0,1,2].map(()=>{const h=K.heart();h.scale.setScalar(.2);W.add(h);return h;});
const stink=K.rings(3,'#9ef01a');W.add(stink);
const shelf=box(2.4,.1,.8,'#9c6644');W.add(shelf);const sacks=[0,1].map(()=>{const s=box(.6,.7,.5,'#ddb892');W.add(s);return s;});const lids=[0,1].map(()=>{const l=box(.65,.06,.55,'#7f5539');W.add(l);return l;});
const spot=new THREE.Mesh(new THREE.ConeGeometry(.9,4,20,1,true),new THREE.MeshBasicMaterial({color:'#fff3b0',transparent:true,opacity:.2,side:THREE.DoubleSide}));W.add(spot);
const trap=new THREE.Group();const tb=box(1,.06,.5,'#c68b59');tb.position.y=.03;const bar=new THREE.Mesh(new THREE.TorusGeometry(.3,.02,6,16,Math.PI),M('#adb5bd'));bar.rotation.x=-Math.PI/2;bar.position.set(-.1,.07,0);const pb=ball(.1,'#8d5524',8);pb.scale.y=.5;pb.position.set(.3,.08,0);trap.add(tb,bar,pb);W.add(trap);
function base(){only(W);sky('#fefae0',30,80);hemi.intensity=1.5;[qm,bg,ck,xm,tv,ch,jar,stink,shelf,spot,trap,...grains,...fruit,...hearts,...sacks,...lids].forEach(o=>o.visible=false);ms.visible=true;ms.position.set(.8,0,1);ms.rotation.set(0,0,0);ms.scale.setScalar(1);ch.scale.setScalar(1);ch.rotation.set(0,0,0);
 cat.visible=true;cat.position.set(-1,0,1.4);cat.rotation.set(0,0,0);}
return [
 (t,d)=>{base();tv.visible=true;tv.position.set(.7,1.6,-1);ms.position.set(.3,.9,-.85);ms.scale.setScalar(.8);ms.rotation.y=-.3;ch.visible=true;ch.position.set(1.1,.9,-.85);ch.scale.setScalar(.8);pose(cat,{});cat.rotation.y=Math.PI*.85;cat.position.set(-.6,0,1.6);qm.visible=t>.8;qm.scale.setScalar(.5);qm.position.set(-1.3,2.1,1.6);camAt([0,2,6],[.2,1.3,0]);},
 (t,d)=>{base();ch.visible=true;ch.position.set(1.6,0,1);const k=ease(clamp((t-.8)/.5));ms.rotation.y=lerp(0,Math.PI,k);ms.position.x=.8-k*.3;K.pop(xm,t,1.2,.4);xm.position.set(1.8,1,1);pose(cat,{});camAt([.3,1.6,5],[.6,.6,1]);},
 (t,d)=>{base();cat.position.set(0,0,1.4);ms.visible=false;pose(cat,{shock:1,armsUp:.95});bg.visible=true;bg.position.set(.75,1.35,1.4);bg.scale.setScalar(1+Math.sin(t*12)*.1);camAt([0,1.6,lerp(5,4.5,t/d)],[0,1.1,1.2]);},
 (t,d)=>{base();grains.forEach((g,i)=>{g.visible=true;g.position.set(1.3+(i%5)*.12,.05,1.2+(i/5|0)*.15);});fruit.forEach((f,i)=>{f.visible=true;f.position.set(1.7+i*.35,.18,.7);});ms.position.y=Math.abs(Math.sin(t*6))*.05;hearts.forEach((h,i)=>{h.visible=true;const q=(t*.5+i/3)%1;h.position.set(.9+i*.2,.9+q*.9,1);});pose(cat,{});camAt([.3,1.6,5],[.6,.6,1]);},
 (t,d)=>{base();jar.visible=true;jar.position.set(1.8,0,1);ms.position.set(.9,Math.abs(Math.sin(t*7))*.4,1);pose(cat,{armR:2});camAt([.3,1.6,5],[.6,.7,1]);},
 (t,d)=>{base();ch.visible=true;ch.position.set(.6,0,1);stink.visible=true;stink.position.set(.6,.4,1);stink.userData.tick(t,.6);const k=clamp(t/d);ms.position.set(1+k*2,0,1);ms.rotation.y=0;pose(cat,{armL:-2.7,armR:2.7});camAt([.5,1.6,5.4],[.6,.7,1]);},
 (t,d)=>{base();ms.visible=false;ch.visible=true;ch.position.set(.9,1.1,1.2);ch.rotation.y=t;pose(cat,{armR:2.6});cat.position.set(-.6,0,1.4);qm.visible=true;qm.scale.setScalar(.5);qm.position.set(-.6,2.2,1.4);camAt([0,1.7,5],[0,1.2,1]);},
 (t,d)=>{base();ms.visible=false;shelf.visible=true;shelf.position.set(.9,1.3,0);sacks.forEach((s,i)=>{s.visible=true;s.position.set(-.7+i*.7,.35,0);});lids.forEach((l,i)=>{l.visible=true;l.position.set(-.7+i*.7,.73,0);});ch.visible=true;ch.position.set(1.4,1.35,0);ch.scale.setScalar(1.3);
   pose(cat,{armR:2});cat.position.set(-1.6,0,1.4);cat.rotation.y=.4;camAt([0,1.9,5.8],[0,1,0]);},
 (t,d)=>{base();sky('#3d405b',20,60);hemi.intensity=1;shelf.visible=true;shelf.position.set(.6,1.3,0);ch.visible=true;ch.position.set(1.3,1.35,0);ms.position.set(.1,1.35,0);ms.scale.setScalar(.8);spot.visible=true;spot.position.set(.6,3.3,0);
   pose(cat,{shock:1,armsUp:.8});cat.position.set(-1.5,0,1.3);cat.rotation.y=.4;camAt([0,1.9,5.8],[0,1.2,0]);},
 (t,d)=>{base();trap.visible=true;trap.position.set(.9,0,1.2);trap.rotation.y=-.3;ms.visible=false;pose(cat,{armsUp:1});cat.position.set(-.7,Math.abs(Math.sin(t*5))*.15,1.4);K.pop(ck,t,1,.6);ck.position.set(.9,1.6,1.2);camAt([lerp(.3,0,t/d),1.7,lerp(4.8,6,ease(t/d))],[0,1,1]);},
];}

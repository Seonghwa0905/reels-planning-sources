import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,arrow,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const W=reg(new THREE.Group());W.add(K.indoor('#a3b18a','#dad7cd'));
const shelf=box(2,.15,1.2,'#9c6644');W.add(shelf);const leg=cyl(.08,.08,3,'#7f5539');W.add(leg);
const cat=makeCat();W.add(cat);const qm=K.qmark(),bg=K.bang(),ck=K.check(),xm=K.xmark();[qm,bg,ck,xm].forEach(o=>W.add(o));
const land=K.rings(3,'#ffd166');land.rotation.x=Math.PI/2;W.add(land);
const spine=[];for(let i=0;i<10;i++){const v=ball(.12,'#ffffff',10);W.add(v);spine.push(v);}
const dn=arrow(1,'#ef476f',.08);dn.rotation.z=Math.PI;W.add(dn);
const stars=[0,1,2].map(()=>{const s=basic(new THREE.OctahedronGeometry(.12),'#ffd60a');W.add(s);return s;});
const spot=new THREE.Mesh(new THREE.ConeGeometry(1.6,5,24,1,true),new THREE.MeshBasicMaterial({color:'#fff3b0',transparent:true,opacity:.18,side:THREE.DoubleSide}));W.add(spot);
const mat=box(2,.15,1.6,'#ef476f');W.add(mat);
function base(){only(W);sky('#dad7cd',30,80);hemi.intensity=1.5;[qm,bg,ck,xm,land,dn,spot,mat,...spine,...stars].forEach(o=>o.visible=false);shelf.visible=leg.visible=true;shelf.position.set(-1.6,3,-.5);leg.position.set(-1.6,1.5,-.9);
 cat.visible=true;cat.position.set(0,0,1);cat.rotation.set(0,0,0);cat.userData.torso.rotation.set(0,0,0);}
function spin(th,cx,cy){const h=.95;cat.rotation.z=th;cat.position.set(cx+Math.sin(th)*h,cy-Math.cos(th)*h,1);}
function fall(t,t0,dur,h,x){const k=clamp((t-t0)/dur);cat.position.set(x,h*(1-k*k)+.0,1);cat.rotation.z=Math.PI*(1-ease(clamp(k*1.3)));return k;}
return [
 (t,d)=>{base();if(t<1.2){cat.position.set(-1.6,3.07,-.5);pose(cat,{});qm.visible=true;qm.scale.setScalar(.5);qm.position.set(-.8,5,-.5);}else{const k=fall(t,1.2,1,3,lerp(-1.6,0,clamp(t-1.2)));pose(cat,k<1?{armsUp:1}:{squat:.5});}camAt([1,2.6,8],[-.5,2,0]);},
 (t,d)=>{base();shelf.visible=leg.visible=false;sky('#bde0fe',40,90);spin(Math.PI*(1-ease(t/d)),0,2.2);cat.rotation.y=.3;pose(cat,{armsUp:1});camAt([0,2.2,6],[0,2,1]);},
 (t,d)=>{base();shelf.visible=leg.visible=false;cat.position.set(-1.1,0,1);cat.userData.torso.rotation.y=Math.sin(t*3)*.6;pose(cat,{armL:-1,armR:1});cat.rotation.y=.4;spine.forEach((v,i)=>{v.visible=true;v.position.set(.6+i*.25,1.3+Math.sin(t*3+i*.6)*.35,1);});camAt([.3,1.8,6],[.3,1.3,0]);},
 (t,d)=>{base();shelf.visible=leg.visible=false;sky('#bde0fe',40,90);spin(Math.PI,0,2.2);cat.userData.torso.rotation.y=Math.sin(clamp(t/d)*Math.PI/2)*1.2;pose(cat,{armsUp:1});dn.visible=true;dn.position.set(1.5,2.6,1);camAt([0,1.8,6],[0,1.6,1]);},
 (t,d)=>{base();shelf.visible=leg.visible=false;sky('#bde0fe',40,90);const k=ease(t/d);spin(Math.PI*(1-k),0,2.2-k*.4);cat.userData.torso.rotation.y=Math.sin((1-k)*Math.PI)*.5;pose(cat,{armsUp:1-k*.6});camAt([0,1.8,6],[0,1.6,1]);},
 (t,d)=>{base();shelf.visible=leg.visible=false;const k=fall(t,0,.7,2,0);pose(cat,k<1?{armsUp:1}:{armsUp:t>1.2?1:0,squat:t<1.2?.5:0});K.pop(ck,t,1.2,.6);ck.position.set(1,2.2,1);camAt([0,1.8,6],[0,1.3,1]);},
 (t,d)=>{base();shelf.visible=leg.visible=false;const k=fall(t,0,.7,2.5,0);const b=k>=1?Math.max(0,Math.sin((t-.7)*6))*Math.exp(-(t-.7)*2):0;pose(cat,{squat:k>=1?.8-b:0,armsUp:k<1?1:0});if(k>=1){land.visible=true;land.position.set(0,.05,1);land.userData.tick(t,1.2);}camAt([1.5,1.6,5.5],[0,1,1]);},
 (t,d)=>{base();shelf.visible=leg.visible=false;pose(cat,{shock:1,armsUp:.95});bg.visible=true;bg.position.set(.75,1.35,1);bg.scale.setScalar(1+Math.sin(t*12)*.1);camAt([0,1.6,lerp(4.6,4.1,t/d)],[0,1.1,1]);},
 (t,d)=>{base();shelf.position.set(-.2,.9,.4);leg.position.set(-.2,.45,0);leg.scale.y=.3;const k=clamp((t-.5)/.35);if(t<.5){cat.position.set(-.2,.97,.4);cat.rotation.z=Math.PI;}else{cat.position.set(lerp(-.2,.6,k),.97*(1-k)+.3*k,1);cat.rotation.z=lerp(Math.PI,Math.PI/2,k);}
   pose(cat,{shock:1});if(k>=1)stars.forEach((s,i)=>{s.visible=true;const a=t*4+i*2.1;s.position.set(1.1+Math.cos(a)*.5,.9,1+Math.sin(a)*.5);});K.pop(xm,t,1.3,.5);xm.position.set(.6,2,1);camAt([0,1.6,5.5],[.2,.8,1]);},
 (t,d)=>{leg.scale.y=1;base();shelf.visible=leg.visible=false;sky('#22223b',20,60);hemi.intensity=1.1;spot.visible=true;spot.position.set(0,2.5,1);const bow=Math.max(0,Math.sin(t*2.2))*.5;cat.userData.torso.rotation.x=bow;pose(cat,{armsUp:bow>.2?0:1});
   K.pop(ck,t,1,.6);ck.position.set(1.1,2.3,1);camAt([lerp(.5,0,t/d),1.8,lerp(5,6.5,ease(t/d))],[0,1.2,1]);},
];}

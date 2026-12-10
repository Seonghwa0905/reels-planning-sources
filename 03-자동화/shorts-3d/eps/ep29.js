import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,arrow,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const W=reg(new THREE.Group());const room=K.indoor('#ffe8d6','#fff1e6');W.add(room);
const cat=makeCat();W.add(cat);const qm=K.qmark(),bg=K.bang(),ck=K.check();[qm,bg,ck].forEach(o=>W.add(o));
const ruler=new THREE.Group();const rb=box(.3,2.6,.08,'#ffd166');rb.position.y=1.3;ruler.add(rb);for(let i=0;i<13;i++){const m=box(i%2?.12:.2,.02,.02,'#6c584c');m.position.set(-.05,.2*i,.05);ruler.add(m);}W.add(ruler);
const mark=box(.7,.05,.1,'#ef476f');W.add(mark);
const sp=new THREE.Group();const verts=[],discs=[];for(let i=0;i<6;i++){const v=box(.9,.32,.6,'#f8f9fa');sp.add(v);verts.push(v);if(i<5){const d=cyl(.38,.38,.14,'#ff8fab',20);sp.add(d);discs.push(d);}}W.add(sp);
function layout(sq){let y=0;for(let i=0;i<6;i++){verts[i].position.y=y+.16;y+=.32;if(i<5){discs[i].scale.y=sq;discs[i].position.y=y+.07*sq;y+=.14*sq;}}}
const press=arrow(.8,'#ef476f',.1);press.rotation.z=Math.PI;W.add(press);
const drops=[];for(let i=0;i<10;i++){const d=K.sweat();W.add(d);drops.push(d);}
const bed=new THREE.Group();const bb=box(2.6,.4,1.4,'#a2d2ff');bb.position.y=.2;const pil=box(.6,.18,.8,'#fff');pil.position.set(-.95,.5,0);bed.add(bb,pil);W.add(bed);
const moon=basic(new THREE.SphereGeometry(.4,16,12),'#fff3b0');W.add(moon);const sun=basic(new THREE.SphereGeometry(.5,16,12),'#ffd166');W.add(sun);
const stars=K.stars(120,40);W.add(stars);const hel=K.helmet('#bde0fe');cat.userData.torso.add(hel);
function base(){only(W);sky('#fff1e6',30,80);hemi.intensity=1.5;room.visible=true;[qm,bg,ck,ruler,mark,sp,press,bed,moon,sun,stars,...drops].forEach(o=>o.visible=false);hel.visible=false;
 cat.visible=true;cat.position.set(0,0,1);cat.rotation.set(0,0,0);cat.scale.set(1.15,1.15,1.15);}
function measure(h){ruler.visible=mark.visible=true;ruler.position.set(.55,0,.7);mark.position.set(.35,h,.8);}
const spin=()=>{sp.visible=true;sp.position.set(.7,.3,0);sp.rotation.y=.4;};
return [
 (t,d)=>{base();sun.visible=true;sun.position.set(-2.5,3.2,-5);pose(cat,{});cat.scale.y=1.15*1.03;measure(lerp(2.4,2.08,ease(clamp(t/1))));camAt([0,1.5,4.6],[.2,1.3,1]);},
 (t,d)=>{base();pose(cat,{shock:1,armsUp:.95});bg.visible=true;bg.position.set(.75,1.35,1);bg.scale.setScalar(1+Math.sin(t*12)*.1);camAt([0,1.6,lerp(4.6,4.1,t/d)],[0,1.1,1]);},
 (t,d)=>{base();spin();layout(1);discs.forEach((dd,i)=>dd.material.color.set((t*3|0)%5===i?'#ff006e':'#ff8fab'));pose(cat,{armR:2});cat.position.set(-1.1,0,1.8);cat.rotation.y=.4;camAt([0,1.8,6],[0,1.3,0]);},
 (t,d)=>{base();spin();const sq=lerp(1,.45,ease(clamp(t/1.2)));layout(sq);press.visible=true;press.position.set(.7,4.2-(1-sq)*.3,0);pose(cat,{squat:.4});cat.position.set(-1.1,0,1.8);cat.rotation.y=.4;camAt([0,1.9,6.2],[0,1.5,0]);},
 (t,d)=>{base();sky('#f4a261',30,80);sun.visible=true;sun.position.set(2.5,1,-5);pose(cat,{squat:.1});cat.scale.y=1.15*.98;measure(lerp(2.08,1.98,ease(clamp(t/1))));camAt([0,1.5,4.6],[.2,1.3,1]);},
 (t,d)=>{base();sky('#1d3557',20,60);hemi.intensity=1;moon.visible=true;moon.position.set(2,3,-5);bed.visible=true;bed.position.set(0,0,.5);cat.rotation.set(0,0,Math.PI/2);cat.position.set(.5,.42,.6);pose(cat,{});cat.userData.eyes.forEach(e=>e.scale.y=.15);camAt([0,1.8,4.6],[0,.6,.5]);},
 (t,d)=>{cat.userData.eyes.forEach(e=>e.scale.y=1);base();spin();const sq=lerp(.45,1.1,ease(clamp(t/1.6)));layout(sq);drops.forEach((dr,i)=>{dr.visible=true;const q=(t*.8+i/10)%1;const di=discs[i%5];dr.position.set(.7+(i%2?1:-1)*(1.2-q*.8),di.position.y+.3,0);dr.scale.setScalar(1-q*.7);});pose(cat,{armsUp:.6});cat.position.set(-1.1,0,1.8);cat.rotation.y=.4;camAt([0,1.9,6.2],[0,1.5,0]);},
 (t,d)=>{base();room.visible=false;sky('#03071e',100,300);stars.visible=true;hel.visible=true;cat.position.set(0,1+Math.sin(t*1.5)*.15,1);cat.rotation.z=Math.sin(t)*.2;cat.scale.y=1.15*lerp(1,1.08,ease(clamp(t/1.5)));pose(cat,{armsUp:.6});camAt([0,1.9,6],[0,1.7,1]);},
 (t,d)=>{base();const k=ease(clamp(t/1));cat.position.set(0,lerp(1.5,0,k),1);cat.scale.y=1.15*lerp(1.08,1,ease(clamp((t-1)/.8)));pose(cat,k<1?{armsUp:1}:{squat:.3});camAt([0,1.6,5],[0,1.2,1]);},
 (t,d)=>{base();sun.visible=true;sun.position.set(-2.5,3.2,-5);cat.scale.y=1.15*1.03;measure(2.08);pose(cat,{armsUp:t>.7?1:0});K.pop(ck,t,.9,.6);ck.position.set(-.9,2.3,1);camAt([lerp(.3,0,t/d),1.6,lerp(4.6,5.8,ease(t/d))],[.1,1.3,1]);},
];}

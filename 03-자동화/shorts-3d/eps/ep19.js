import kit from './_kit.js';
export default function(c){
const {THREE,box,ball,cyl,basic,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,hemi,M}=c;const K=kit(c);
const W=reg(new THREE.Group());W.add(K.indoor('#d4a373','#faedcd'));
const table=box(4,.15,2,'#ffffff');table.position.set(0,1,0);W.add(table);for(const x of[-1.8,1.8])for(const z of[-.8,.8]){const l=cyl(.06,.06,1,'#bc6c25');l.position.set(x,.5,z);W.add(l);}
const cat=makeCat();W.add(cat);const qm=K.qmark(),bg=K.bang(),ck=K.check(),xm=K.xmark();[qm,bg,ck,xm].forEach(o=>W.add(o));
const steaks=[0,1,2].map(()=>{const s=K.steak();s.scale.setScalar(.7);W.add(s);return s;});
const cake=K.cake();cake.scale.setScalar(.7);W.add(cake);
const spark=K.rings(3,'#ff70a6');W.add(spark);const bored=K.rings(2,'#adb5bd');W.add(bored);
const brain=K.brain();W.add(brain);const brr=K.rings(3,'#ffd60a');W.add(brr);
const stars=[];for(let i=0;i<14;i++){const s=basic(new THREE.OctahedronGeometry(.1),'#ffd60a');s.userData.v=new THREE.Vector3().randomDirection();W.add(s);stars.push(s);}
const belly=new THREE.Mesh(new THREE.SphereGeometry(1.1,24,18),new THREE.MeshStandardMaterial({color:'#ffafcc',transparent:true,opacity:.35}));W.add(belly);
const chunks=[];for(let i=0;i<9;i++){const ch=box(.35,.35,.35,'#8d5524');W.add(ch);chunks.push(ch);}
const crown=new THREE.Group();const cr=cyl(.45,.45,.3,'#ffc300',16);crown.add(cr);for(let i=0;i<6;i++){const sp=new THREE.Mesh(new THREE.ConeGeometry(.09,.25,6),M('#ffc300'));const a=i/6*6.28;sp.position.set(Math.cos(a)*.42,.25,Math.sin(a)*.42);crown.add(sp);}W.add(crown);
function base(){only(W);sky('#faedcd',30,80);hemi.intensity=1.5;[qm,bg,ck,xm,cake,spark,bored,brain,brr,belly,crown,...steaks,...stars,...chunks].forEach(o=>o.visible=false);table.visible=true;
 cat.visible=true;cat.position.set(0,.35,-1.1);cat.rotation.set(0,0,0);cat.scale.setScalar(1.15);brain.children.forEach(b=>{b.material.emissive=b.material.emissive||new THREE.Color();b.material.emissive.set('#ffd60a');b.material.emissiveIntensity=0;});}
const full=()=>{cat.userData.torso.children[0].scale.set(1.25,1.08,1.15);};const thin=()=>{cat.userData.torso.children[0].scale.set(1,1.02,.92);};
return [
 (t,d)=>{base();full();pose(cat,{squat:.2});cake.visible=true;cake.position.set(lerp(2.5,.6,ease(clamp(t/1.2))),1.08,.4);qm.visible=true;qm.scale.setScalar(.55);qm.position.set(.85,2.5,-1.1);camAt([0,2.2,5.6],[0,1.3,.5]);},
 (t,d)=>{base();full();pose(cat,{armR:1.6+Math.sin(t*10)*.3});cake.visible=true;cake.position.set(.6,1.08,.4);cake.scale.setScalar(.7*(1-clamp(t/d)*.5));K.pop(ck,t,.9,.6);ck.position.set(-.9,2.6,-1.1);camAt([0,2.1,5.4],[0,1.3,.5]);},
 (t,d)=>{base();thin();pose(cat,{squat:.3});steaks.forEach((s,i)=>{s.visible=t>i*.5;s.position.set(-.8+i*.8,1.08,.3);});bored.visible=true;bored.position.set(0,2.5,-1.1);bored.userData.tick(t,.4);camAt([0,2.2,5.4],[0,1.3,.5]);},
 (t,d)=>{base();thin();const k=ease(clamp(t/.8));pose(cat,{armsUp:.4*k});steaks.forEach((s,i)=>{s.visible=true;s.position.set(-.8+i*.8+k*.3,1.08,.3-k*.5);});K.pop(xm,t,.8,.6);xm.position.set(0,1.7,.3);camAt([0,2.2,5.4],[0,1.3,.5]);},
 (t,d)=>{base();thin();pose(cat,{shock:1,armsUp:.4});cake.visible=true;cake.position.set(0,1.08,.3);cake.rotation.y=t;spark.visible=true;spark.position.set(0,1.5,.3);spark.userData.tick(t,1);camAt([0,2.1,lerp(5.4,4.6,t/d)],[0,1.4,.5]);},
 (t,d)=>{base();table.visible=false;cat.position.set(0,0,1.4);brain.visible=true;brain.position.set(.9,2,0);brain.scale.set(1.3,.95,1);const on=t>.7?1:0;brain.children.forEach(b=>b.material.emissiveIntensity=on*.8);brr.visible=on;brr.position.set(.9,2,.1);brr.userData.tick(t,1.4);
   pose(cat,{armsUp:on});cat.position.set(-.9,0,1.4);cat.rotation.y=.4;camAt([.2,2,6.8],[.2,1.6,0]);},
 (t,d)=>{base();table.visible=false;brain.visible=true;brain.position.set(.9,2,0);brain.children.forEach(b=>b.material.emissiveIntensity=.6);stars.forEach((s,i)=>{s.visible=true;const q=(t*.7+i/14)%1;s.position.copy(brain.position).addScaledVector(s.userData.v,q*2.4);s.rotation.y=t*3;});
   pose(cat,{armsUp:1});cat.position.set(-.9,Math.abs(Math.sin(t*5))*.2,1.4);cat.rotation.y=.4;camAt([.2,2,6.8],[.2,1.6,0]);},
 (t,d)=>{base();table.visible=false;full();cat.position.set(0,0,1.4);pose(cat,{shock:1,armsUp:.95});bg.visible=true;bg.position.set(.8,1.35,1.4);bg.scale.setScalar(1+Math.sin(t*12)*.1);camAt([0,1.6,lerp(5,4.5,t/d)],[0,1.1,1]);},
 (t,d)=>{base();table.visible=false;belly.visible=true;belly.position.set(.9,1.6,0);const k=ease(clamp((t-.6)/1));chunks.forEach((ch,i)=>{ch.visible=true;const a=i/9*6.28;const r=.55;ch.position.set(.9+Math.cos(a)*r*(1+k*.25)+(i<3?k*.15:0),1.6+Math.sin(a)*r*(1+k*.2)*.9-k*.15,0);});
   cake.visible=true;cake.scale.setScalar(.35);cake.position.set(.9,lerp(3.2,1.55,ease(clamp((t-1.2)/.8))),0);pose(cat,{armR:2});cat.position.set(-.9,0,1.4);cat.rotation.y=.4;camAt([.2,2,6.8],[.2,1.6,0]);},
 (t,d)=>{base();table.visible=false;brain.visible=true;brain.position.set(.9,2,0);brain.children.forEach(b=>b.material.emissiveIntensity=.35);crown.visible=true;crown.position.set(.9,2.85,0);crown.rotation.y=t;
   pose(cat,{armL:-.35,armR:2.3});cat.position.set(-.9,0,1.4);cat.rotation.y=.4;K.pop(ck,t,1,.6);ck.position.set(-.9,2.3,1.4);camAt([lerp(.4,0,t/d),2.1,lerp(6,7.5,ease(t/d))],[0,1.7,0]);},
];}

export default function(c){
const {THREE,box,ball,cyl,basic,arrow,ease,lerp,clamp,camAt,makeCat,pose,reg,only,sky,M,hemi}=c;
const W=reg(new THREE.Group());
const plat=box(40,.4,10,'#b0b7c3');plat.position.set(0,-.2,3);W.add(plat);
const yl=box(40,.02,.4,'#ffd60a');yl.position.set(0,.01,.8);W.add(yl);
const car=new THREE.Group();W.add(car);
const body=box(30,5,.4,'#d9dde3');body.position.set(0,2.6,-.4);car.add(body);
const stripe=box(30,.4,.42,'#0077b6');stripe.position.set(0,1.3,-.38);car.add(stripe);
const roof=box(30,.6,3,'#adb5bd');roof.position.set(0,5.3,-1.6);car.add(roof);
const hole=box(3.2,4,.6,'#1b263b');hole.position.set(0,2.2,-.45);car.add(hole);
const winL=[];for(const x of[-6,6]){const w=box(2.4,1.6,.45,'#90e0ef');w.position.set(x,3,-.35);car.add(w);}
// doors
function leaf(s){const g=new THREE.Group();const p=box(1.6,4,.25,'#e9ecef');p.position.x=-s*.8;const w=box(.9,1.6,.27,'#90e0ef');w.position.set(-s*.8,2.8-2+.8,0);
 const rub=box(.16,4,.3,'#222');rub.position.x=0;const wire=basic(new THREE.BoxGeometry(.05,3.8,.32),'#ff006e');wire.position.x=0;g.add(p,w,rub,wire);g.userData={rub,wire};g.position.y=2.2;return g;}
const dL=leaf(1),dR=leaf(-1);dL.position.z=-.05;dR.position.z=-.05;car.add(dL,dR);
// control box & motor above door
const ctrl=box(1.4,.7,.3,'#495057');ctrl.position.set(2.4,4.6,0);car.add(ctrl);
const ctrlLed=basic(new THREE.SphereGeometry(.12,10,8),'#2dc653');ctrlLed.position.set(2.8,4.6,.18);car.add(ctrlLed);
const motor=new THREE.Group();motor.position.set(-1.8,4.6,0);car.add(motor);
{const mb=box(1.1,.7,.3,'#6c757d');const g=cyl(.35,.35,.2,'#ffb703',8);g.rotation.x=Math.PI/2;g.position.set(.75,0,.1);motor.add(mb,g);motor.userData.gear=g;}
const pulses=[];for(let i=0;i<5;i++){const p=basic(new THREE.SphereGeometry(.14,10,8),'#ff006e');car.add(p);pulses.push(p);}
const signalWire=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0,4.1,.05),new THREE.Vector3(0,4.6,.05),new THREE.Vector3(1.7,4.6,.05)]),20,.04,5),new THREE.MeshBasicMaterial({color:'#ff006e'}));car.add(signalWire);
const strain=[];for(let i=0;i<3;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(.6,.05,6,24),new THREE.MeshBasicMaterial({color:'#ef233c',transparent:true,opacity:.7}));r.position.set(-1.8,4.6,.2);car.add(r);strain.push(r);}
const cat=makeCat();cat.scale.setScalar(1.5);cat.position.set(1.2,0,1.2);W.add(cat);
const paw=ball(.2,'#f0a050',12);W.add(paw);
const strap=box(.06,2.2,.05,'#00b4d8');W.add(strap);const bag=box(1,1,.5,'#00b4d8');W.add(bag);
const cam2=new THREE.Group();W.add(cam2);{const cb=box(.6,.4,.5,'#343a40');const ln=cyl(.15,.15,.25,'#111',10);ln.rotation.x=Math.PI/2;ln.position.z=.3;cam2.add(cb,ln);cam2.position.set(-2.4,4.9,.3);cam2.rotation.y=.4;}
const qm=new THREE.Group();W.add(qm);{const t=new THREE.Mesh(new THREE.TorusGeometry(.35,.12,8,20,Math.PI*1.3),M('#ffd166'));t.rotation.z=-.6;t.position.y=.4;const d=ball(.13,'#ffd166');d.position.y=-.35;const s=cyl(.12,.12,.35,'#ffd166');s.position.y=-.02;qm.add(t,d,s);}
const train2=box(10,4,.4,'#d9dde3');W.add(train2);
const XG=new THREE.Group();W.add(XG);{const a=box(1.6,.28,.2,'#ef233c'),b=a.clone();a.rotation.z=.8;b.rotation.z=-.8;XG.add(a,b);a.castShadow=b.castShadow=false;}
function base(){only(W);sky('#cfd8e3');hemi.intensity=1.5;paw.visible=strap.visible=bag.visible=false;pulses.forEach(p=>p.visible=false);strain.forEach(r=>r.visible=false);qm.visible=false;cam2.visible=false;train2.visible=false;XG.visible=false;
 signalWire.visible=false;[dL,dR].forEach(d=>{d.userData.wire.visible=false;d.userData.rub.material.emissive=new THREE.Color('#000');});ctrlLed.material.color.set('#2dc653');car.position.x=0;cat.rotation.y=0;cat.position.set(1.2,0,1.2);}
function door(open){dL.position.x=-open*1.6;dR.position.x=open*1.6;}
function pawIn(){paw.visible=true;paw.position.set(0,1.75,0);pose(cat,{armL:-.35,armR:1.9});cat.position.set(.9,0,.9);cat.rotation.y=.6;}
return [
 (t,d)=>{base();const cl=t<1.4?lerp(1,.08,t/1.4):lerp(.08,1,clamp((t-2)/1.2));door(cl);pawIn();pose(cat,{armL:-.35,armR:1.9,shock:t>1.4&&t<2.6?1:0});camAt([lerp(4,3,t/d),2.4,8],[0,2,0]);},
 (t,d)=>{base();door(1);qm.visible=true;qm.position.set(1.9,4.2,1.2);qm.rotation.y=Math.sin(t*3)*.4;pose(cat,{armL:-.2,armR:2.6});cat.rotation.y=-.3;camAt([0,2.6,lerp(9,8,t/d)],[0,2.4,0]);},
 (t,d)=>{base();door(1);cam2.visible=true;cam2.rotation.y=.4+Math.sin(t*2)*.4;pose(cat,{});cat.rotation.y=-.7;camAt([-1,3.6,7],[-1.5,3.8,0]);},
 (t,d)=>{base();cat.position.set(4,0,1.2);door(.4);[dL,dR].forEach(dd=>dd.userData.rub.material.emissive=new THREE.Color('#444').multiplyScalar(.5+.5*Math.sin(t*6)));camAt([1.2,2.5,lerp(5,3.5,t/d)],[0,2.3,0]);},
 (t,d)=>{base();cat.position.set(4,0,1.2);door(.4);car.children.forEach(()=>{});dL.children.forEach(()=>{});dL.userData.rub.material.opacity=1;[dL,dR].forEach(dd=>{dd.userData.wire.visible=true;});camAt([.6,2.5,lerp(3.6,3,t/d)],[0,2.3,0]);},
 (t,d)=>{base();door(.06);pawIn();[dL,dR].forEach(dd=>dd.userData.wire.visible=true);signalWire.visible=true;
   pulses.forEach((p,i)=>{p.visible=true;const q=(t*.8+i/5)%1;if(q<.4)p.position.set(0,lerp(2.4,4.6,q/.4),.1);else p.position.set(lerp(0,1.7,(q-.4)/.6),4.6,.1);});ctrlLed.material.color.set(t%0.5<.25?'#ff006e':'#ffffff');
   camAt([1.5,3.4,lerp(7.5,6.5,t/d)],[.6,3.2,0]);},
 (t,d)=>{base();door(.06+Math.sin(t*20)*.01);pawIn();motor.userData.gear.rotation.y=t*2;strain.forEach((r,i)=>{r.visible=true;const q=(t+i/3)%1;r.scale.setScalar(.5+q);r.material.opacity=.7*(1-q);});
   camAt([-1.2,4.2,lerp(5,4.2,t/d)],[-1.6,4.4,0]);},
 (t,d)=>{base();door(t<.8?.06:lerp(.06,1,ease((t-.8)/1.5)));pawIn();pose(cat,{armL:-.35,armR:t<1.2?1.9:.4});if(t>1.2){cat.rotation.y=0;paw.visible=false;}camAt([3,2.4,8],[0,2,0]);},
 (t,d)=>{base();door(0.02);ctrlLed.material.color.set('#ff006e');car.position.x=0;XG.visible=true;XG.position.set(5,6,1);XG.scale.setScalar(1+.15*Math.sin(t*8));pose(cat,{});cat.position.set(4,0,3);camAt([lerp(8,6,t/d),3.4,14],[1,3,0]);},
 (t,d)=>{base();door(1);pose(cat,{shock:1,armsUp:.9});cat.position.set(1.2,0,1.2);camAt([1.2,2,lerp(4.6,3.9,t/d)],[1.2,1.35,1.2]);},
 (t,d)=>{base();door(.03);bag.visible=strap.visible=true;strap.position.set(0,1.6,.1);bag.position.set(.7,.8,.5);pose(cat,{shock:1});cat.position.set(3.2,0,1.6);cat.rotation.y=-.5;
   [dL,dR].forEach(dd=>dd.userData.wire.visible=true);ctrlLed.material.color.set('#2dc653');camAt([1.6,2,lerp(5.5,4.5,t/d)],[.4,1.6,0]);},
 (t,d)=>{base();door(0);car.position.x=-t*t*2.2;train2.visible=false;pose(cat,{wave:t*7});cat.position.set(1,0,2.5);cat.rotation.y=-.2;camAt([4,2.6,10],[0,2,0]);},
];}

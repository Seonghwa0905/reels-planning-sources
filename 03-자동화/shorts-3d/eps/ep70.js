// 전기장판 '강' 8시간 (밤티의 방). 과격한 리액션: 김이 펄펄, 온도계 폭주, 집사 손이 담요를 던짐
export default function(c){
const {THREE,PL,ease,lerp,clamp,camAt,makeCat,pose,reg,only,indoor,bloom,box}=c;
const RM=reg(PL.room());const {mat,led}=RM.userData;
const cat=makeCat();RM.add(cat);
const sleep=(on)=>cat.userData.eyes.forEach(e=>e.scale.set(on?1.6:1,on?.25:1,1));
const steam=PL.steam(12);RM.add(steam);const zz=PL.zzz();RM.add(zz);
const th=PL.thermo();th.scale.setScalar(1.3);RM.add(th);
const hand=PL.hand();RM.add(hand);
const blanket=box(2.4,.1,2.8,new THREE.MeshStandardMaterial({color:'#9cc3a8',roughness:1}),.05);RM.add(blanket);
const heat=new THREE.Mesh(new THREE.BoxGeometry(2.5,.02,3.1),new THREE.MeshBasicMaterial({color:'#ff5a3c',transparent:true,opacity:0,depthWrite:false}));heat.position.set(.8,.16,.6);RM.add(heat);
const fur=[];for(let i=0;i<14;i++){const f=c.cyl(.025,.01,.35,'#f6b26b',6);RM.add(f);fur.push(f);}
function base(){only(RM);indoor('#1b1410');bloom.strength=.28;steam.visible=zz.visible=th.visible=hand.visible=blanket.visible=false;fur.forEach(f=>f.visible=false);heat.material.opacity=0;
 cat.position.set(.9,.48,.6);cat.rotation.set(0,0,Math.PI/2);cat.scale.setScalar(1.15);pose(cat,{});sleep(true);led.material.emissiveIntensity=6;}
const glowMat=(k)=>{heat.material.opacity=.18*k;};
return [
 // 1 사건: 이미 8시간째, 장판이 벌겋게 달아오르고 김
 (t,d)=>{base();glowMat(.6+.4*Math.sin(t*4));steam.visible=true;steam.position.set(.5,.7,.6);steam.userData.tick(t,.7);zz.visible=true;zz.position.set(-.3,1.3,.6);zz.userData.tick(t);
   led.material.emissiveIntensity=6+4*Math.sin(t*10);camAt([lerp(3.4,2.6,t/d),lerp(2.3,1.8,t/d),lerp(5.0,4.2,t/d)],[.3,.55,.6],46);},
 // 2 뜨겁지 않아도 화상: 밤티 위로 ! 대신 온도계가 쑥
 (t,d)=>{base();th.visible=true;th.scale.setScalar(.9);th.position.set(1.9,lerp(-1.6,0,ease(t*2)),-.5);th.userData.set(.45+Math.sin(t*3)*.03);glowMat(.4);
   camAt([3.4,1.9,4.6],[.9,.8,.1],46);},
 // 3 44도: 온도계가 폭주하며 위로 솟음, 카메라 흔들
 (t,d)=>{base();th.visible=true;th.position.set(1.8,0,1.2);const k=ease(t/(d*.6));th.userData.set(.3+k*.65);th.rotation.z=Math.sin(t*30)*.05*k;glowMat(.6+k*.4);
   const sh=Math.sin(t*50)*.03*k;camAt([2.9+sh,1.5,4.4],[1.6,1.4,.9],40);},
 // 4 고양이는 늦게 느낀다: 밤티 클로즈업, 평온
 (t,d)=>{base();glowMat(.8);camAt([lerp(1.4,1.1,t/d),1.4,lerp(3.9,3.5,t/d)],[-.4,.65,.6],46);},
 // 5 털: 털이 삐죽삐죽 솟아 방패처럼 (과장)
 (t,d)=>{base();const k=ease(t*1.5);fur.forEach((f,i)=>{f.visible=true;const a=i/fur.length*Math.PI*2;f.position.set(.35+Math.cos(a)*.75,.5+Math.abs(Math.sin(a))*.45,.6+Math.sin(a)*.35);f.rotation.set(0,0,a-Math.PI/2);f.scale.setScalar(k*1.4);});
   glowMat(.7);camAt([2.2,1.6,3.8],[.35,.65,.6],44);},
 // 6 익어 가는 줄도 모르고 쿨쿨: 김이 폭발적으로, 장판 새빨갛게
 (t,d)=>{base();glowMat(1);steam.visible=true;steam.position.set(.5,.7,.6);steam.userData.tick(t*1.6,1.6);zz.visible=true;zz.position.set(-.3,1.4,.6);zz.userData.tick(t);
   cat.position.y=.48+Math.sin(t*3)*.03;camAt([lerp(4.2,3.2,t/d),2.6,lerp(5.4,4.6,t/d)],[.4,.8,.6],48);},
 // 7 정답: 집사 손이 다이얼을 '약'으로 + 담요가 휙 날아와 덮임
 (t,d)=>{base();hand.visible=true;const k=ease(t*1.6);hand.position.set(lerp(4.2,2.7,k),.3,lerp(3.6,2.75,k));hand.rotation.y=-.6;
   led.material.emissiveIntensity=t>.7?.6:6;led.material.color.set(t>.7?'#ffb020':'#ff2a2a');led.material.emissive.set(t>.7?'#ffb020':'#ff2a2a');
   blanket.visible=t>.9;const q=ease((t-.9)*2.5);blanket.position.set(lerp(-2,.8,q),lerp(3,.2,q),.6);blanket.rotation.set(0,lerp(1.5,0,q),lerp(-1,0,q));
   glowMat(Math.max(0,.8-t*.5));cat.visible=true;camAt([-1.4,2.6,5.6],[1.2,.4,1.4],50);},
 // 8 밤티: 그래도 '강'! 다이얼을 최대로 → 장판 폭발, 밤티가 천장 뚫고 발사
 (t,d)=>{base();const T0=d*.55,k=Math.max(0,t-T0);blanket.visible=true;sleep(false);
   if(k<=0){blanket.position.set(.8,.2,.6);blanket.rotation.set(0,0,0);cat.rotation.set(0,-.5+Math.sin(t*4)*.08,0);cat.position.set(.9,.25,.9);pose(cat,{armR:2.0,armL:-.35});
     led.material.emissiveIntensity=.6;led.material.color.set('#ffb020');led.material.emissive.set('#ffb020');glowMat(0);}
   else{led.material.emissiveIntensity=14;led.material.color.set('#ff2a2a');led.material.emissive.set('#ff2a2a');glowMat(3.5);bloom.strength=.6;
     cat.position.set(.9-k*2.2,.25+k*k*3+k*3,.9+k*1.2);cat.rotation.set(k*11,k*3,-k*15);pose(cat,{shock:1,armsUp:1});
     blanket.position.set(.8-k*3,.2+k*6-k*k*4,.6+k*2);blanket.rotation.set(k*6,k*2,k*9);
     steam.visible=true;steam.position.set(.8,.4,.6);steam.userData.tick(k*3,3);}
   const a=k>0?Math.max(0,.3-k*.15):0;const sh=[Math.sin(t*61)*a,Math.cos(t*53)*a,0];
   const ty=k>0?Math.min(1+cat.position.y*.4,1.9):1.0;
   camAt([3.2+sh[0],1.5+sh[1],4.4+(k>0?k*1.5:0)],[1.0,ty,.8],k>0?54:44);},
];}

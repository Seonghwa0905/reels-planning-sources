// 밤티 털 정전기로 폰 충전 (밤티의 방). 과격한 끝: 털이 터지고 밤티가 방전 반동으로 날아감
export default function(c){
const {THREE,PL,ease,lerp,clamp,camAt,makeCat,pose,reg,only,indoor,bloom,box,ball,rnd}=c;
const RM=reg(PL.room());const {mat,led}=RM.userData;
const cat=makeCat();RM.add(cat);
const hand=PL.hand();RM.add(hand);
const bolt=PL.bolt(1.2);RM.add(bolt);const bolt2=PL.bolt(2.4,'#ffe66d');RM.add(bolt2);
const ph=PL.phone();ph.scale.setScalar(.32);RM.add(ph);
const fz=PL.sprite('⚡','#ffe66d',.6);RM.add(fz);
const fluff=[];for(let i=0;i<40;i++){const b=ball(.05+rnd()*.07,i%3?'#f6b26b':'#fff5e6',8);b.userData={vx:(rnd()-.5)*6,vy:2+rnd()*5,vz:(rnd()-.2)*5,r:rnd()*10};RM.add(b);fluff.push(b);}
const shake=(t,a)=>[Math.sin(t*61)*a+Math.sin(t*37)*a*.6,Math.cos(t*53)*a,0];
function base(){only(RM);indoor('#1b1410');bloom.strength=.3;hand.visible=bolt.visible=bolt2.visible=ph.visible=fz.visible=false;fluff.forEach(b=>b.visible=false);
 led.material.emissiveIntensity=0;cat.position.set(.6,0,.8);cat.rotation.set(0,.35,0);cat.scale.setScalar(1.15);pose(cat,{});}
const stroke=(t,sp)=>{hand.visible=true;const s=Math.sin(t*sp);hand.scale.setScalar(.45);hand.position.set(.6+s*.05,1.98,.55+s*.18);hand.rotation.set(-.25,Math.PI+.35,0);return s;};
const zap=(t,on)=>{bolt.visible=on;if(on){bolt.position.set(.65,1.85,.75);bolt.userData.tick(t);}};
const fur=(k)=>{cat.userData.torso.scale.set(1+k*.15,1+k*.15,1+k*.15);};
return [
 // 1 쓰다듬기 → 파직
 (t,d)=>{base();const s=stroke(t,5);const on=(t%1)>.82;zap(t,on);if(on){bloom.strength=.9;}pose(cat,{shock:on?1:0});
   camAt([lerp(2.6,2.2,t/d),1.8,lerp(4.2,3.6,t/d)],[.6,1.2,.7],44);},
 // 2 폰 등장 0%
 (t,d)=>{base();const s=stroke(t,5);ph.visible=true;const k=ease(t*2);ph.position.set(1.35,lerp(-1,1.1,k),1.2);ph.rotation.set(0,-.3,Math.sin(t*2)*.05);ph.userData.set(0);
   camAt([2.6,1.5,4.6],[1.1,1.1,.9],44);},
 // 3 만 볼트: 번개가 크게, 밤티 털이 부풀어 오름, 화면 흔들
 (t,d)=>{base();stroke(t,8);bolt2.visible=true;bolt2.position.set(.6,3.6,.8);bolt2.userData.tick(t);bloom.strength=.6;fur(.6);pose(cat,{shock:1,armsUp:1});
   fz.visible=true;fz.position.set(1.4,2.3,1);fz.scale.setScalar(.6+Math.sin(t*12)*.08);
   const sh=shake(t,.06);camAt([2.4+sh[0],1.6+sh[1],3.8],[.6,1.4,.7],46);},
 // 4 에너지는 쥐꼬리: 아주 작은 불꽃, 카메라 확 당겨 붙음
 (t,d)=>{base();stroke(t,5);bolt.visible=true;bolt.position.set(.65,1.85,.75);bolt.scale.setScalar(.25);bolt.userData.tick(t);
   camAt([lerp(2.2,1.7,ease(t/d)),2.1,lerp(3.4,2.7,ease(t/d))],[.6,1.75,.8],36);},
 // 5 12만 번: 손이 미친 듯이 빨라짐, 폰 1% 미만
 (t,d)=>{base();const sp=6+t*14;stroke(t*sp/6,6);zap(t*3,(t*sp%1)>.6);ph.visible=true;ph.position.set(1.35,1.1,1.2);ph.rotation.set(0,-.3,0);ph.userData.set(.02+t*.004);
   pose(cat,{shock:t>1?1:0});const sh=shake(t,.02*t);camAt([2.8+sh[0],1.6+sh[1],4.6],[1.0,1.2,.8],46);},
 // 6 하루 반: 창밖 밤낮이 바뀌는 느낌(조명 깜빡) + 폰 1%
 (t,d)=>{base();stroke(t*6,6);zap(t*3,(t*3%1)>.5);const day=Math.sin(t*6)>0;bloom.strength=day?.3:.15;indoor(day?'#1b1410':'#05060c');
   ph.visible=true;ph.position.set(1.3,1.3,1.4);ph.rotation.set(0,-.4,0);ph.userData.set(.06);pose(cat,{});cat.userData.eyes.forEach(e=>e.scale.set(1.4,.35,1));
   camAt([lerp(2.8,2.6,t/d),1.6,lerp(4.4,4.0,t/d)],[1.0,1.2,1.0],44);},
 // 7 5달: 털이 점점 부풀어 거대 털뭉치, 밤티 표정 굳음
 (t,d)=>{base();stroke(t*8,6);zap(t*4,(t*4%1)>.7);const k=ease(t/d);fur(k*1.6);pose(cat,{shock:1});bloom.strength=.5;
   ph.visible=true;ph.position.set(1.35,1.1,1.2);ph.rotation.set(0,-.3,0);ph.userData.set(.12);
   camAt([lerp(3.0,3.6,k),1.8,lerp(4.4,5.2,k)],[.7,1.4,.8],46);},
 // 8 펀치라인 → 대방전: 털 폭발, 밤티 반동으로 발사, 폰 날아감
 (t,d)=>{base();const T0=d*.5,k=Math.max(0,t-T0);fur(k>0?0:1.6);ph.visible=true;
   if(k<=0){stroke(t*8,6);zap(t*4,(t*4%1)>.7);pose(cat,{armR:2.0,armL:-.35});ph.position.set(1.35,1.1,1.2);ph.rotation.set(0,-.3,0);ph.userData.set(.12);}
   else{bolt2.visible=k<.6;bolt2.position.set(.6,4.0,.8);bolt2.scale.setScalar(1.6);bolt2.userData.tick(t);bloom.strength=k<.25?2.2:.6;
     cat.position.set(.6-k*3.5,k*5-k*k*2,.8-k*2);cat.rotation.set(-k*10,k*4,k*13);pose(cat,{shock:1,armsUp:1});
     hand.visible=true;hand.position.set(.6+k*6,1.95+k*3,.6+k*4);hand.rotation.set(k*8,k*3,k*5);
     ph.position.set(1.7+k*5,1.1+k*4-k*k*3,1.2+k*3);ph.rotation.set(k*9,k*7,k*4);ph.userData.set(1);
     fluff.forEach(b=>{const u=b.userData;b.visible=true;b.position.set(.6+u.vx*k,1.3+u.vy*k-4.9*k*k,.8+u.vz*k);});}
   const a=k>0?Math.max(0,.3-k*.12):0;const sh=shake(t,a);
   camAt([2.8+sh[0],1.7+sh[1],4.6+(k>0?k*1.2:0)],[.6,1.3,.8],k>0?56:46);},
];}

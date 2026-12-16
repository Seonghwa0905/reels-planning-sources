// 고속도로에서 차가 멈춘다면 (고속도로, 해질녘). 끝: 가드레일 밖 밤티, 견인되는 차
export default function(c){
const {THREE,PL,ease,lerp,clamp,camAt,makeCat,pose,reg,only,setTime,bloom,box,M,glow}=c;
const HW=reg(PL.highway());
// 밤티 차: 유리 지붕이라 안이 보임. 차는 -z 방향(앞)으로 서 있음
const car=new THREE.Group();HW.add(car);const body=box(2,.9,4.2,M('#3e8ed0',{roughness:.3,metalness:.3}),.3);body.position.y=.75;car.add(body);
const cab=box(1.8,.9,2.2,M('#bfe3f5',{transparent:true,opacity:.28,roughness:.05}),.25);cab.position.set(0,1.6,.3);car.add(cab);
const lid=new THREE.Group();lid.position.set(0,1.2,2.1);car.add(lid);const lidB=box(1.9,.08,1,M('#3e8ed0',{roughness:.3,metalness:.3}),.03);lidB.position.set(0,0,-.5);lid.add(lidB);
const haz=[];for(const x of[-.8,.8])for(const z of[-2.1,2.1]){const h=new THREE.Mesh(new THREE.BoxGeometry(.35,.2,.06),glow('#ffb020',0));h.position.set(x,.95,z);car.add(h);haz.push(h);}
for(const x of[-1,1])for(const z of[-1.4,1.4]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.3,16),M('#1c1c1e'));w.rotation.z=Math.PI/2;w.position.set(x,.42,z);car.add(w);}
const me=makeCat();HW.add(me);
const smoke=PL.steam(10,'#9a9a9a');car.add(smoke);
const truck=new THREE.Group();HW.add(truck);const tb=box(2.6,3.2,9,M('#e6e9ee',{roughness:.5}),.15);tb.position.y=2;truck.add(tb);const tc=box(2.6,2.4,2,'#d6453d',.2);tc.position.set(0,1.6,-5.4);truck.add(tc);
const hl=[-.9,.9].map(x=>{const l=new THREE.Mesh(new THREE.BoxGeometry(.5,.3,.05),glow('#fff6d8',3));l.position.set(x,1.1,-6.42);truck.add(l);return l;});
const tow=new THREE.Group();HW.add(tow);const twb=box(2.4,1.4,6,'#f2c14e',.2);twb.position.y=1.1;tow.add(twb);const twc=box(2.4,1.4,2,'#f2c14e',.2);twc.position.set(0,2.4,-2);tow.add(twc);const bc=new THREE.Mesh(new THREE.BoxGeometry(1.6,.15,.3),glow('#ff8a00',2));bc.position.set(0,3.2,-2);tow.add(bc);
const ph=PL.phone();ph.scale.setScalar(.22);HW.add(ph);
const W=(t,c,h)=>{const w=PL.word(t,c,h);HW.add(w);return w;};
const wB=W('비','#ffd166',1.1),wT=W('트','#ffd166',1.1),wO=W('밖','#ffd166',1.1),w5=W('치사율 5배','#ff4d4d',.6),wFree=W('무료 견인','#9be7a1',1.0);
const bars=[1,5].map((v,i)=>{const b=box(1,v*.8,.3,i?'#ff4d4d':'#9aa3ad',.05);HW.add(b);return b;});
const ALL=[smoke,truck,tow,ph,wB,wT,wO,w5,wFree,...bars];
const CX=2.3,CZ=0;// 2차로에 멈춘 차
function base(t){only(HW);setTime('sunset',[0,0,0]);bloom.strength=.3;ALL.forEach(o=>o.visible=false);car.visible=true;car.position.set(CX,0,CZ);car.rotation.set(0,0,0);lid.rotation.x=0;
 haz.forEach(h=>h.material.emissiveIntensity=0);me.visible=true;me.scale.setScalar(.7);me.position.set(CX-.4,.95,CZ+.2);me.rotation.set(0,Math.PI,0);pose(me,{});}
const blink=t=>haz.forEach(h=>h.material.emissiveIntensity=Math.sin(t*9)>0?3:0);
const shake=(t,a)=>[Math.sin(t*61)*a+Math.sin(t*37)*a*.6,Math.cos(t*53)*a,0];
return [
 // 1 고속도로 한가운데서 멈춤: 연기 나는 차 안의 밤티, 옆으로 차가 휙휙
 (t,d)=>{base(t);smoke.visible=true;smoke.position.set(0,1.3,-2);smoke.children.forEach((m,i)=>{const q=(t*.5+i/10)%1;m.position.set(Math.sin(i)*.3,q*2.2,-q*.6);m.scale.setScalar(1+q*2);m.material.opacity=.5*(1-q);});
   pose(me,{shock:1,armsUp:.5});truck.visible=true;truck.position.set(-2.3,0,40-((t*28)%80));const sh=shake(t,t<.5?.08:0);camAt([CX+4.2+sh[0],2.6+sh[1],CZ+6.5],[CX,1.2,CZ-1],48);},
 // 2 차 안에 있으면 뒤차가 들이받음: 뒤에서 트럭이 돌진, 화면 흔들
 (t,d)=>{base(t);pose(me,{shock:1,armsUp:.9});truck.visible=true;const k=clamp(t/(d*.85));truck.position.set(CX,0,lerp(70,13.5,ease(k)));truck.rotation.y=Math.PI;
   const sh=shake(t,k>.7?.1:0);camAt([CX-3.6+sh[0],1.8+sh[1],CZ-6.5],[CX,1.4,CZ+6],50);},
 // 3 2차 사고 치사율 5배: 막대 1 vs 5
 (t,d)=>{base(t);const k=ease(clamp(t/(d*.5)));bars.forEach((b,i)=>{b.visible=true;const h=[1,5][i]*.8*k;b.scale.y=Math.max(.01,k);b.position.set(CX-1+i*2,2.6+h/2,CZ+3);});
   w5.visible=k>.9;w5.position.set(CX,6.6,CZ+3);camAt([CX+.4,4.6,CZ+12],[CX,4.2,CZ+3],50);},
 // 4 비 트 밖: 세 글자가 차례로 쾅
 (t,d)=>{base(t);[wB,wT,wO].forEach((w,i)=>{const k=clamp((t-.3-i*.45)*4);w.visible=k>0;const s=.9*(1+(1-k)*.6);w.scale.set(s*3.2,s,1);w.position.set(CX-1.5+i*1.5,4.6,CZ);});
   camAt([CX,3.2,CZ+10],[CX,2.8,CZ],52);},
 // 5 비상등 켜고 트렁크 열기
 (t,d)=>{base(t);blink(t);const k=ease(clamp((t-d*.35)/(d*.4)));lid.rotation.x=-k*1.4;camAt([CX+3.4,2.6,CZ+7.5],[CX,1.2,CZ+1.6],46);},
 // 6 밖으로 나가 가드레일 너머로, 그리고 신고
 (t,d)=>{base(t);blink(t);lid.rotation.x=-1.4;me.scale.setScalar(1);const k=clamp(t/(d*.6));const x=lerp(CX+1.4,13.2,ease(k));const y=k>.75&&k<.95?Math.sin((k-.75)/.2*Math.PI)*.9:0;
   me.position.set(x,y,CZ+.5);me.rotation.set(0,k<1?Math.PI/2:0,0);pose(me,{walk:k<1?t*11:0,armL:k>=1?-2.4:null});ph.visible=k>=1;ph.position.set(13.0,2.3,CZ+.8);
   camAt([10.5,3.4,CZ+11],[11.5,1.4,CZ],48);},
 // 7 무료 견인: 노란 견인차가 와서 섬
 (t,d)=>{base(t);blink(t);lid.rotation.x=-1.4;me.scale.setScalar(1);me.position.set(13.2,0,CZ+.5);pose(me,{});tow.visible=true;const k=ease(clamp(t/(d*.6)));tow.position.set(CX,0,lerp(-60,-6,k));tow.rotation.y=Math.PI;
   bc.material.emissiveIntensity=Math.sin(t*10)>0?2.5:.3;wFree.visible=k>.95;wFree.position.set(CX+2,4.4,CZ);camAt([CX+6,3.4,CZ+9],[CX+1,1.6,CZ-3],50);},
 // 8 차는 고칠 수 있지만 사람은 못 고친다: 끌려가는 차, 가드레일 밖에서 손 흔드는 밤티
 (t,d)=>{base(t);me.scale.setScalar(1);me.position.set(13.2,0,CZ+.5);me.rotation.set(0,-.6,0);pose(me,{wave:t*8});tow.visible=true;const k=ease(clamp(t/d));
   tow.position.set(CX,0,-6-k*30);tow.rotation.y=Math.PI;car.position.set(CX,0,CZ-k*30);bc.material.emissiveIntensity=Math.sin(t*10)>0?2.5:.3;camAt([16,3.0,CZ+8],[9,1.6,CZ-6],50);},
];}

// 언 한강 걸어서 건널 수 있을까 (언 한강). 문장마다 화면이 말을 따라감. 끝: 오리 1kg vs 우리 60kg, 다리 위를 걷는 밤티
export default function(c){
const {THREE,PL,ease,lerp,clamp,camAt,makeCat,pose,reg,only,setTime,bloom,box,cyl,M,rnd}=c;
const HR=reg(PL.hanriver());const U=HR.userData;
const me=makeCat();HR.add(me);
const snow=PL.snow(200,30);HR.add(snow);
const duck=PL.duck();duck.scale.setScalar(1.2);HR.add(duck);
const q=PL.sprite('?','#ffd166',.7);HR.add(q);
// 얼음 조각 단면 + 자
const slab=box(1.6,.1,1,new THREE.MeshStandardMaterial({color:'#cfe8f5',transparent:true,opacity:.85,roughness:.1}),.02);HR.add(slab);
const ruler=new THREE.Group();for(let i=0;i<10;i++){const b=box(.08,.01,.12,i%2?'#111':'#ffd400');b.position.y=i*.01+.005;ruler.add(b);}ruler.scale.set(1,1,1);HR.add(ruler);
const w10=PL.word('10cm','#ffd166',.22);HR.add(w10);const w1=PL.word('1kg','#ffffff',.28);HR.add(w1);const w60=PL.word('60kg','#ff6b6b',.4);HR.add(w60);
const wW=PL.word('겨울 231명','#8ecae6',.3);HR.add(wW);const wS=PL.word('여름 112명','#ffb703',.3);HR.add(wS);
const barW=box(.7,1,.7,M('#8ecae6'),.05);barW.geometry.translate(0,.5,0);HR.add(barW);const barS=box(.7,1,.7,M('#ffb703'),.05);barS.geometry.translate(0,.5,0);HR.add(barS);
const ring=new THREE.Mesh(new THREE.RingGeometry(.9,1.05,32),new THREE.MeshBasicMaterial({color:'#9fd4ee',transparent:true,opacity:.6,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;HR.add(ring);
const shake=(t,a)=>[Math.sin(t*61)*a+Math.sin(t*37)*a*.6,Math.cos(t*53)*a,0];
function base(){only(HR);setTime('day',[0,0,0]);bloom.strength=.15;snow.visible=true;snow.userData.tick(rnd()*0+0);
 [duck,q,slab,ruler,w10,w1,w60,wW,wS,barW,barS,ring].forEach(o=>o.visible=false);U.crack.userData.set(0);U.hole.visible=false;me.visible=true;
 me.position.set(0,0,6);me.rotation.set(0,Math.PI,0);pose(me,{});}
return [
 // 1 꽁꽁 언 한강, 걸어서 건널 수 있을까? 강둑에서 바라보다 돌아봄
 (t,d)=>{base();snow.userData.tick(t);const k=ease(clamp((t-d*.55)/.5));me.rotation.y=Math.PI*(1-k);q.visible=k>.5;q.position.set(.5,2.3,6);
   camAt([lerp(1.6,.9,ease(t/d)),2.4,lerp(12,10.4,ease(t/d))],[0,1.1,lerp(0,4,ease(t/d))],46);},
 // 2 최소 10cm: 얼음 조각이 들려 올라오고 옆에 자
 (t,d)=>{base();snow.userData.tick(t+3);me.position.set(-1.5,0,4.6);me.rotation.y=.6;pose(me,{armR:1.2});const k=ease(clamp(t*1.5));
   slab.visible=true;slab.position.set(.4,lerp(0,1.2,k),5.6);slab.rotation.set(lerp(0,.35,k),0,0);ruler.position.set(1.32,lerp(0,1.15,k),5.85);ruler.scale.set(1,10,1);
   w10.visible=k>.8;w10.position.set(.6,1.65,5.7);camAt([.5,1.9,10.4],[.2,1.15,5.6],34);},
 // 3 자리마다 제각각: 카메라가 얼음 위를 지나 흐르는 물로
 (t,d)=>{base();snow.userData.tick(t+6);me.visible=false;const k=ease(t/d);
   camAt([lerp(-6,2,k),lerp(2.2,1.6,k),lerp(2,-4,k)],[lerp(-2,4,k),0,-9],44);},
 // 4 15cm도 쩍: 밤티 발밑으로 금이 쭉쭉, 화면 흔들
 (t,d)=>{base();snow.userData.tick(t+9);me.position.set(0,0,3);me.rotation.y=.2;const k=ease(clamp((t-.4)/(d*.5)));U.crack.position.set(0,0,3);U.crack.userData.set(k);
   pose(me,{shock:k>.2?1:0,armsUp:k>.2?.5:0});const sh=shake(t,k>0&&k<1?.05:0);camAt([2.2+sh[0],1.5+sh[1],6.2],[0,.6,3],40);},
 // 5 겨울이 여름의 두 배: 막대 두 개가 솟음
 (t,d)=>{base();snow.userData.tick(t+12);me.position.set(0,0,5);me.rotation.y=Math.PI;pose(me,{});const k=ease(clamp(t*1.3));
   barW.visible=barS.visible=wW.visible=wS.visible=true;barW.position.set(-.55,0,3.8);barS.position.set(.55,0,3.8);barW.scale.y=.01+k*2.3;barS.scale.y=.01+k*1.12;
   wW.position.set(-.55,2.65,3.8);wS.position.set(.55,1.5,3.8);me.position.set(1.6,0,4.6);me.rotation.y=-.3;pose(me,{shock:1});camAt([.45,1.9,11.5],[.45,1.3,3.8],40);},
 // 6 빠졌다면: 구멍에 빠진 밤티가 가장자리를 붙잡고 버팀
 (t,d)=>{base();snow.userData.tick(t+15);U.hole.visible=true;U.hole.position.set(0,.015,3);ring.visible=true;ring.position.set(0,.03,3);ring.scale.setScalar(1+((t*.8)%1)*.6);ring.material.opacity=.6*(1-((t*.8)%1));
   me.position.set(0,-1.05+Math.sin(t*3)*.03,3.3);me.rotation.set(.15,0,0);pose(me,{armL:-2.6,armR:2.6,shock:1});
   camAt([lerp(1.6,1.2,t/d),1.6,lerp(7.6,6.8,t/d)],[0,.4,3],40);},
 // 7 오리는 잘만 걷던데? 얼음 위를 뒤뚱뒤뚱 걷는 오리, 구멍 속 밤티가 쳐다봄
 (t,d)=>{base();snow.userData.tick(t+18);U.hole.visible=true;U.hole.position.set(0,.015,3);me.position.set(0,-1.05,3.3);me.rotation.set(0,.7,0);pose(me,{armL:-2.6,armR:2.6});
   duck.visible=true;duck.position.set(lerp(2.6,1.3,t/d),0,3.6);duck.rotation.set(0,Math.PI,Math.sin(t*10)*.12);camAt([1.0,1.3,7.4],[.8,.5,3.3],40);},
 // 8 1kg vs 60kg → 한강은 다리로: 오리 위 1kg, 다리 위를 걷는 밤티 60kg
 (t,d)=>{base();snow.userData.tick(t+21);const half=t<d*.42;
   if(half){duck.visible=true;duck.position.set(.2,0,3.6);duck.rotation.set(0,Math.PI,Math.sin(t*10)*.12);w1.visible=true;w1.visible=true;w1.position.set(.2,1.25,3.6);w1.scale.set(.9,.28,1);me.visible=false;camAt([.4,1.3,8.2],[.2,.6,3.6],38);}
   else{const k=t-d*.42;const B=U.bridge.position;me.position.set(-2+k*.9,7.6,B.z+1.4);me.rotation.set(0,Math.PI/2,0);pose(me,{walk:k*9});w60.visible=true;w60.position.set(me.position.x,10.1,B.z+1.4);
     camAt([me.position.x+1.5,9.2,B.z+7.5],[me.position.x+.5,8.3,B.z+1.4],44);}},
];}

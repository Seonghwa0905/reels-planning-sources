// engine2 시험편: 같은 밤티, 새 배경 3곳 (노을 거리 / 방 / 밤 거리)
export default function(c){
const {THREE,PL,ease,lerp,clamp,camAt,makeCat,pose,reg,only,setTime,indoor,bloom}=c;
const ST=reg(PL.street(false)), NT=reg(PL.street(true)), RM=reg(PL.room());
const top=ST.userData.top;
const cat=makeCat();scene_add(ST,cat);
const leaves=PL.leaves(50);ST.add(leaves);const spd=PL.speed();ST.add(spd);
const cup=c.cyl(.13,.1,.32,'#ffffff',14);ST.add(cup);const lid=c.cyl(.14,.14,.05,'#5a3e2b',14);cup.add(lid);lid.position.y=.17;
const cap=new THREE.Group();{const d=c.ball(.32,'#2f4b7c',18);d.scale.y=.6;const b=c.box(.5,.04,.35,'#2f4b7c',.02);b.position.set(0,-.05,.35);cap.add(d,b);}ST.add(cap);
const cat2=makeCat();RM.add(cat2);
const cat3=makeCat();NT.add(cat3);
function scene_add(g,o){g.add(o);}
return [
 (t,d)=>{only(ST);setTime('sunset',[0,0,0]);bloom.strength=.3;
   const q=ease(clamp((t-.2)/3.2));const cx=lerp(-1.8,2.6,q),cy=top+.9+Math.sin(q*Math.PI*.9)*2.6;
   cat.position.set(cx,cy,-1.6+q*2.2);cat.rotation.set(.2,.35,-q*1.6-.2);pose(cat,{shock:1,armsUp:1});
   cup.position.set(cx+1.6+q*1.5,cy+.9,-1.2+q*1.6);cup.rotation.set(q*6,0,q*4);
   cap.position.set(cx+2.6+q*2,cy-.2+q,-1.6+q*2);cap.rotation.set(q*5,q*3,0);
   leaves.userData.tick(t+3,1.6);spd.visible=t>.3;spd.userData.tick(t);spd.position.set(0,top,0);
   camAt([lerp(-1,.8,t/d),1.1,lerp(7.6,6.8,t/d)],[cx*.75+.5,cy*.6+1.5,-1],54);},
 (t,d)=>{only(RM);indoor('#1b1410');bloom.strength=.25;
   cat2.position.set(.9,.48,.6);cat2.rotation.set(0,0,Math.PI/2);pose(cat2,{});cat2.userData.eyes.forEach(e=>e.scale.set(1.6,.25,1));
   camAt([lerp(4.2,3.4,t/d),lerp(3.4,2.6,t/d),lerp(7.5,6.2,t/d)],[.6,.7,.2],48);},
 (t,d)=>{only(NT);setTime('night',[0,0,-2]);bloom.strength=.28;
   cat3.position.set(-.9,top+.85,-3.2);cat3.rotation.set(0,.25,0);pose(cat3,{});
   camAt([lerp(5.5,4.6,t/d),2.2,lerp(10,8.8,t/d)],[-.6,2.4,-3],46);},
];}

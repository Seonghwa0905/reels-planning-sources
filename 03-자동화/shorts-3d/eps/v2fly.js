// 과격한 날아가기 시험: 밤티 + 정류장 소품이 통째로 튕겨 나감, 화면 흔들림, 유리 파편, 먼지
export default function(c){
const {THREE,PL,ease,lerp,clamp,camAt,makeCat,pose,reg,only,setTime,bloom,box,ball,cyl,basic,M,rnd}=c;
const ST=reg(PL.street(false));const top=ST.userData.top;const shl=ST.userData.shelter;
const cat=makeCat();ST.add(cat);
const leaves=PL.leaves(90);ST.add(leaves);const spd=PL.speed(60);ST.add(spd);
// 날아갈 물건들
const things=[];const mk=(o,x,y,z,spin)=>{ST.add(o);o.userData.h=new THREE.Vector3(x,y,z);o.userData.s=spin;things.push(o);return o;};
const cup=cyl(.13,.1,.32,'#ffffff',14);mk(cup,-.2,top+1.0,-2.6,[7,2,5]);
const cap=new THREE.Group();{const d=ball(.32,'#2f4b7c',18);d.scale.y=.6;const b=box(.5,.04,.35,'#2f4b7c',.02);b.position.set(0,-.05,.35);cap.add(d,b);}mk(cap,.6,top+.95,-2.4,[4,6,2]);
const bag=box(.7,.5,.3,'#c0392b',.08);mk(bag,1.2,top+.95,-2.9,[3,4,6]);
const bin=PL.bin();mk(bin,3.4,top,-1.6,[2,1,3]);
const bench=PL.bench(2.2);mk(bench,-3,top,-.6,[1.5,.8,2]);
const sign=PL.busSign();mk(sign,4.6,top,1.0,[1,0,2.5]);
const car=PL.car('#f2c14e');mk(car,-5,0,4.6,[.6,.4,1.4]);
// 유리 파편
const shards=new THREE.Group();ST.add(shards);const gm=new THREE.MeshStandardMaterial({color:'#dff3ff',transparent:true,opacity:.6,roughness:.05,metalness:.2,side:THREE.DoubleSide});
for(let i=0;i<70;i++){const s=new THREE.Mesh(new THREE.TetrahedronGeometry(.12+rnd()*.18),gm);s.userData={x:(rnd()-.5)*5,y:top+1+rnd()*3,z:-4,vx:6+rnd()*10,vy:rnd()*5,vz:2+rnd()*5,r:rnd()*20};shards.add(s);}
// 먼지
const dust=new THREE.Group();ST.add(dust);for(let i=0;i<40;i++){const d=new THREE.Mesh(new THREE.SphereGeometry(.4+rnd()*.6,10,8),new THREE.MeshStandardMaterial({color:'#d9c7b0',transparent:true,opacity:.35,roughness:1,depthWrite:false}));d.userData={x:(rnd()-.5)*10,z:-3-rnd()*3,o:rnd()};dust.add(d);}
const G=9.8;
function fling(t){ // t: 멈춘 뒤 지난 시간
 things.forEach((o,i)=>{const h=o.userData.h,s=o.userData.s;const k=Math.max(0,t-i*.03);
  o.position.set(h.x+k*k*9+k*6,h.y+Math.max(0,k*(3+i%3)-k*k*1.2),h.z+k*(o===car?-2.5:1.0));o.rotation.set(k*s[0]*2,k*s[1]*2,-k*s[2]*2);});
 shards.visible=t>0;shards.children.forEach(s=>{const u=s.userData;s.position.set(u.x+u.vx*t+t*t*6,u.y+u.vy*t-G*.5*t*t,u.z+u.vz*t);s.rotation.set(u.r*t,u.r*t*.7,u.r*t*.3);if(s.position.y<top)s.position.y=top;});
 shl.position.x=lerp(0,0,0);shl.rotation.z=-Math.min(.35,t*.25);
 dust.children.forEach(d=>{const u=d.userData;const q=(t*.6+u.o)%1;d.position.set(u.x+t*8*q,top+.3+q*1.5,u.z);d.scale.setScalar(.5+q*1.5);d.material.opacity=.16*(1-q)*(t>0&&t<1.6?1:0);});
}
const shake=(t,a)=>[Math.sin(t*61)*a+Math.sin(t*37)*a*.6,Math.cos(t*53)*a,0];
return [
 (t,d)=>{only(ST);setTime('sunset',[0,0,0]);bloom.strength=.3;const T0=.45;const k=Math.max(0,t-T0);
   // 밤티: 0.45초까지 벤치 앞에 서 있다가 → 회전하며 대포알처럼 발사
   const q=k;cat.position.set(-1+q*q*7+q*9,top+.85+Math.max(0,q*6-q*q*3.2),-2.2+q*3.2);
   cat.rotation.set(q*9,q*4,-q*14);pose(cat,{shock:t>.25?1:0,armsUp:t>T0?1:.2});
   shl.rotation.z=0;fling(k);leaves.userData.tick(t*2+3,3.5);spd.visible=k>0;spd.userData.tick(t*1.6);spd.position.set(0,top,0);
   const sh=shake(t,k>0?Math.max(0,.35-k*.12):0);
   const P=cat.position,f=clamp(k*3);
   const cp=[lerp(-2.2,P.x-3.2,f)+sh[0],lerp(1.4,P.y+.2,f)+sh[1],lerp(5.4,P.z+4.6,f)];
   camAt(cp,[lerp(-1,P.x+.6,f),lerp(top+1.5,P.y+.6,f),lerp(-2.2,P.z,f)],lerp(46,60,f));},
 (t,d)=>{only(ST);setTime('sunset',[6,0,0]);bloom.strength=.3;const k=t+.9;
   cat.position.set(2+t*9,top+3+Math.sin(t*3)*.6,1);cat.rotation.set(t*12,t*5,-t*16);pose(cat,{shock:1,armsUp:1});
   fling(k);leaves.userData.tick(t*2+6,3.5);spd.visible=true;spd.userData.tick(t*2);spd.position.set(cat.position.x-4,top,0);
   const sh=shake(t,.18);camAt([cat.position.x-3.6+sh[0],top+3.0+sh[1],5.8],[cat.position.x+.8,top+2.9,1],60);},
];}

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
(() => {
 const canvas=document.querySelector('#extension-3d'); if(!canvas)return;
 const state=[true,false,true,false], loads=[.09,.30,.14,.35], xs=[-2.55,-.86,.86,2.55];
 const leds=[],hitTargets=[],particles=[],buttons=[...document.querySelectorAll('[data-model-outlet]')];
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 let overload=false,drag=false,moved=false,lastX=0,rotation=-.16;
 const scene=new THREE.Scene(); scene.fog=new THREE.Fog(0x061525,9,20);
 const camera=new THREE.PerspectiveCamera(34,1,.1,100); camera.position.set(0,4.5,9.2); camera.lookAt(0,.15,0);
 let renderer;
 try{renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true})}
 catch(e){canvas.hidden=true;const f=document.querySelector('#model-fallback');if(f)f.hidden=false;return}
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;
 scene.add(new THREE.HemisphereLight(0x9bdfff,0x07101e,2));
 const key=new THREE.DirectionalLight(0xe7fbff,2.7);key.position.set(2,6,5);scene.add(key);
 const glow=new THREE.PointLight(0x20eaff,18,12);glow.position.set(-4,2,2);scene.add(glow);
 const strip=new THREE.Group();scene.add(strip);
 const bodyMat=new THREE.MeshStandardMaterial({color:0x0b2438,metalness:.72,roughness:.28,emissive:0x031a2b,emissiveIntensity:.7});
 const edgeMat=new THREE.MeshStandardMaterial({color:0x1a9db7,metalness:.68,roughness:.25,emissive:0x087f9a,emissiveIntensity:1.25});
 const socketMat=new THREE.MeshStandardMaterial({color:0x020914,metalness:.35,roughness:.32});
 const ledOn=new THREE.MeshStandardMaterial({color:0xffd84a,emissive:0xffb900,emissiveIntensity:1.6});
 const ledOff=new THREE.MeshStandardMaterial({color:0x6d8797,emissive:0x07121b,emissiveIntensity:.12});
 const shell=new THREE.Mesh(new THREE.BoxGeometry(7.1,.72,2.15),bodyMat);shell.position.y=.15;strip.add(shell);
 const rim=new THREE.Mesh(new THREE.BoxGeometry(7.18,.78,2.2),edgeMat);rim.position.y=.13;strip.add(rim);
 const top=new THREE.Mesh(new THREE.BoxGeometry(6.78,.045,1.88),new THREE.MeshStandardMaterial({color:0x102f48,metalness:.5,roughness:.34}));top.position.set(0,.54,0);strip.add(top);
 const plug=new THREE.Mesh(new THREE.BoxGeometry(.62,.5,.65),edgeMat);plug.position.set(-3.92,.12,0);strip.add(plug);
 [-.16,.16].forEach(z=>{const pin=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,.35,12),new THREE.MeshStandardMaterial({color:0xb8d7e2,metalness:.8,roughness:.2}));pin.rotation.z=Math.PI/2;pin.position.set(-4.35,.08,z);strip.add(pin)});
 const labelCanvas=document.createElement('canvas');labelCanvas.width=512;labelCanvas.height=96;
 const ctx=labelCanvas.getContext('2d');ctx.fillStyle='#8eeeff';ctx.font='bold 34px Segoe UI,Arial';ctx.fillText('ELECTROTECH / SMART EXTENSION',14,60);
 const label=new THREE.Mesh(new THREE.PlaneGeometry(3.2,.6),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(labelCanvas),transparent:true,opacity:.88}));label.position.set(0,.59,.58);label.rotation.x=-Math.PI/2;strip.add(label);
 xs.forEach((x,i)=>{
  const g=new THREE.Group();g.position.set(x,.59,0);strip.add(g);
  const plate=new THREE.Mesh(new THREE.BoxGeometry(1.22,.075,1.28),new THREE.MeshStandardMaterial({color:0x071522,metalness:.42,roughness:.3}));plate.position.y=.012;g.add(plate);
  const socket=new THREE.Mesh(new THREE.BoxGeometry(.92,.04,.94),socketMat);socket.position.y=.045;g.add(socket);
  [-.18,.18].forEach((z,j)=>{const hole=new THREE.Mesh(new THREE.BoxGeometry(.075,.018,.27),new THREE.MeshBasicMaterial({color:0x00050b}));hole.position.set(j===0?-.15:.15,.07,z);hole.rotation.y=j===0?-.16:.16;g.add(hole)});
  const led=new THREE.Mesh(new THREE.SphereGeometry(.075,16,12),ledOff);led.position.set(.47,.085,-.48);g.add(led);leds.push(led);
  const halo=new THREE.Mesh(new THREE.TorusGeometry(.13,.025,8,24),new THREE.MeshBasicMaterial({color:0x39eaf4,transparent:true,opacity:.55}));halo.position.set(.47,.09,-.48);halo.rotation.x=Math.PI/2;g.add(halo);led.userData.halo=halo;
  const hit=new THREE.Mesh(new THREE.BoxGeometry(1.28,.12,1.32),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));hit.position.y=.09;hit.userData.index=i;g.add(hit);hitTargets.push(hit);
 });
 const power=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.08,28),new THREE.MeshStandardMaterial({color:0x163f57,emissive:0x0a8399,emissiveIntensity:.8}));power.position.set(3.08,.61,.62);power.rotation.x=-Math.PI/2;strip.add(power);
 xs.forEach((x,i)=>{for(let j=0;j<3;j++){const p=new THREE.Mesh(new THREE.SphereGeometry(.045,8,8),new THREE.MeshBasicMaterial({color:j%2?0x39eaf4:0xffd84a}));scene.add(p);particles.push({mesh:p,index:i,offset:j/3})}});
 function update(){
  leds.forEach((led,i)=>{const on=state[i]&&!overload;led.material=on?ledOn:ledOff;led.userData.halo.material.color.set(on?0xffd84a:0x426275);led.userData.halo.material.opacity=on?.95:.24});
  buttons.forEach((b,i)=>{const on=state[i]&&!overload;b.setAttribute('aria-pressed',String(on));b.textContent='Outlet '+(i+1)+' · '+(on?'ON':'OFF')});
  const status=document.querySelector('#model-status');if(status)status.textContent=overload?'OVERLOAD · ALL OUTLETS OFF':'DEMO · SIMULATED OUTLET STATES · DRAG TO ROTATE';
  const count=document.querySelector('#relay-count');if(count)count.textContent=(overload?0:state.filter(Boolean).length)+'/4 ON';
  const amps=overload?0:state.reduce((s,on,i)=>s+(on?loads[i]:0),0),volts=220.6,watts=amps*volts;
  const powerNode=document.querySelector('#hero-power');if(powerNode)powerNode.textContent=watts.toFixed(1)+' W';
 }
 function toggle(i){if(overload)return;state[i]=!state[i];update()}
 buttons.forEach((b,i)=>b.addEventListener('click',()=>toggle(i)));
 document.querySelector('#model-master')?.addEventListener('click',()=>{if(!overload)state.fill(!state.every(Boolean));update()});
 document.querySelector('#model-overload')?.addEventListener('click',()=>{overload=true;state.fill(false);update()});
 document.querySelector('#model-reset')?.addEventListener('click',()=>{overload=false;state.splice(0,4,true,false,true,false);update()});
 const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();
 canvas.addEventListener('pointerdown',e=>{drag=true;moved=false;lastX=e.clientX;canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-lastX;if(Math.abs(dx)>1)moved=true;rotation=THREE.MathUtils.clamp(rotation+dx*.006,-.72,.72);lastX=e.clientX});
 canvas.addEventListener('pointerup',e=>{drag=false;if(moved)return;const r=canvas.getBoundingClientRect();pointer.x=((e.clientX-r.left)/r.width)*2-1;pointer.y=-((e.clientY-r.top)/r.height)*2+1;ray.setFromCamera(pointer,camera);const hits=ray.intersectObjects(hitTargets);if(hits.length)toggle(hits[0].object.userData.index)});
 canvas.addEventListener('pointercancel',()=>drag=false);
 function resize(){const w=canvas.clientWidth||600,h=canvas.clientHeight||330;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
 new ResizeObserver(resize).observe(canvas);resize();
 const clock=new THREE.Clock();
 function animate(){const t=clock.getElapsedTime();if(!reduced){strip.position.y=.05+Math.sin(t*.8)*.09;strip.rotation.y+=(rotation-strip.rotation.y)*.045;strip.rotation.x=-.12+Math.sin(t*.35)*.018}else strip.rotation.y=rotation;
  particles.forEach(p=>{const active=state[p.index]&&!overload;p.mesh.visible=active;if(active){const q=(t*.32+p.offset)%1;p.mesh.position.set(-3.4+(xs[p.index]+3.4)*q,.9+Math.sin(q*Math.PI)*.08,.2)}});
  renderer.render(scene,camera);requestAnimationFrame(animate)}
 update();animate();
})();
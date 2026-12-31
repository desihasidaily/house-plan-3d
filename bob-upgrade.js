(function(){
'use strict';
const $=id=>document.getElementById(id);
let api=null,fx=null,weather=null,people=null,bricks=[],walk=null,mapIndex=0,lastPlan='';
const cfg={mode:'photo',hour:10.5,sky:'clear',weather:'none',material:'plaster',grass:true,lit:false,people:true,lens:true};
function el(tag,html){const e=document.createElement(tag);e.innerHTML=html;return e;}
function buildPanel(){
 const wrap=$('view3d');if(wrap===null||$('bobPanel'))return;
 const p=el('div','');p.id='bobPanel';p.style.cssText='margin-top:14px;border-top:1px solid #26334d;padding-top:12px';
 p.innerHTML=`<h3 style="margin:0 0 4px">Bob Studio upgrade <span style="color:#f5a623">preview</span></h3>
 <p style="margin:0 0 10px;opacity:.8;font-size:14px">Photoreal light, physical sky, glass and metal, grass, weather, lit windows, walking people, physics, lens, checks, batch maps and Bob script export.</p>
 <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px">
 <label>Render <select id="bobMode"><option value="fast">Fast preview</option><option value="photo" selected>Photo</option></select></label>
 <label>Time <span id="bobHourVal">10:30</span><input id="bobHour" type="range" min="5" max="21" step="0.5" value="10.5" style="width:100%"></label>
 <label>Sky <select id="bobSky"><option value="clear">Clear</option><option value="sunset">Sunset</option><option value="overcast">Overcast</option><option value="night">Night</option></select></label>
 <label>Weather <select id="bobWeather"><option value="none">None</option><option value="rain">Rain</option><option value="snow">Snow</option><option value="fog">Fog</option><option value="wind">Wind</option></select></label>
 <label>Finish <select id="bobMaterial"><option value="plaster">Plaster</option><option value="brick">Brick texture</option><option value="marble">Marble</option><option value="wood">Wood</option><option value="metal">Metal + glass</option></select></label>
 </div>
 <div style="display:flex;flex-wrap:wrap;gap:12px;margin:10px 0">
 <label><input type="checkbox" id="bobGrass" checked> Grass</label>
 <label><input type="checkbox" id="bobLit"> Lit windows</label>
 <label><input type="checkbox" id="bobPeople" checked> Walking people</label>
 <label><input type="checkbox" id="bobLens" checked> Lens / depth feel</label></div>
 <div style="display:flex;flex-wrap:wrap;gap:8px">
 <button id="bobCheck" type="button">Preview checks</button><button id="bobMaps" type="button">Test 20 maps</button>
 <button id="bobNext" type="button">Load next test map</button><button id="bobWalk" type="button">Walkthrough</button>
 <button id="bobDrop" type="button">Drop bricks (physics)</button><button id="bobPhoto" type="button">Photo screenshot</button>
 <button id="bobExport" type="button">Download Bob script</button><button id="bobBatch" type="button">Download 20-map batch</button></div>
 <pre id="bobOut" style="white-space:pre-wrap;background:#0b1220;border:1px solid #26334d;border-radius:10px;padding:10px;min-height:44px">Bob Studio ready.</pre>`;
 wrap.parentElement.appendChild(p);
 const bind=(id,key,fn)=>{$(id).addEventListener('input',e=>{cfg[key]=e.target.type==='checkbox'?e.target.checked:e.target.value;if(fn)fn();applyAll();});};
 bind('bobMode','mode');bind('bobSky','sky');bind('bobWeather','weather');bind('bobMaterial','material');
 bind('bobGrass','grass');bind('bobLit','lit');bind('bobPeople','people');bind('bobLens','lens');
 $('bobHour').addEventListener('input',e=>{cfg.hour=+e.target.value;const h=Math.floor(cfg.hour),m=cfg.hour%1?'30':'00';$('bobHourVal').textContent=h+':'+m;applyAll();});
 $('bobCheck').onclick=showChecks;$('bobMaps').onclick=testMaps;$('bobNext').onclick=nextMap;
 $('bobWalk').onclick=startWalk;$('bobDrop').onclick=dropBricks;$('bobPhoto').onclick=photoShot;
 $('bobExport').onclick=exportBob;$('bobBatch').onclick=exportBatch;
}
function out(t){const e=$('bobOut');if(e)e.textContent=t;}
function canvasTex(kind){
 const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
 if(kind==='brick'){g.fillStyle='#9a4a38';g.fillRect(0,0,256,256);g.strokeStyle='#e8d8c8';g.lineWidth=4;for(let y=0;y<256;y+=32){g.beginPath();g.moveTo(0,y);g.lineTo(256,y);g.stroke();for(let x=(y/32%2)*32;x<256;x+=64){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+32);g.stroke();}}}
 else if(kind==='wood'){g.fillStyle='#8a5a34';g.fillRect(0,0,256,256);for(let i=0;i<70;i++){g.strokeStyle='rgba(60,32,12,'+(0.12+Math.random()*0.25)+')';g.beginPath();g.moveTo(0,i*4+Math.random()*3);g.bezierCurveTo(80,i*4,170,i*4+6,256,i*4);g.stroke();}}
 else{g.fillStyle='#e9e7e1';g.fillRect(0,0,256,256);for(let i=0;i<28;i++){g.strokeStyle='rgba(120,125,135,'+(0.15+Math.random()*0.3)+')';g.beginPath();let x=Math.random()*256,y=0;g.moveTo(x,y);while(y<256){y+=24;x+=(Math.random()-0.5)*50;g.lineTo(x,y);}g.stroke();}}
 const T=api.THREE,t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(3,2);if(t.colorSpace!==undefined)t.colorSpace=T.SRGBColorSpace;return t;
}
function applyMaterials(){
 const T=api.THREE,tex=cfg.material==='plaster'||cfg.material==='metal'?null:canvasTex(cfg.material);
 api.house.traverse(o=>{if(o.isMesh===false||o.material===undefined)return;const mats=Array.isArray(o.material)?o.material:[o.material];
  mats.forEach(m=>{if(m===undefined||m.isMeshStandardMaterial===false)return;
   if(m===api.MAT.glass){m.transparent=true;m.opacity=cfg.lit?0.95:0.55;m.roughness=0.08;m.metalness=0.1;m.emissive=new T.Color(cfg.lit?0xffb84d:0x000000);m.emissiveIntensity=cfg.lit?1.6:0;}
   else if(m===api.MAT.door||m===api.MAT.trim){m.map=cfg.material==='wood'?tex:null;m.roughness=0.55;}
   else if(m===api.MAT.roof){m.roughness=cfg.material==='metal'?0.25:0.8;m.metalness=cfg.material==='metal'?0.85:0.05;}
   else if(m===api.MAT.wall||m===api.MAT.slab){m.map=tex;m.roughness=cfg.material==='marble'?0.18:0.75;m.metalness=cfg.material==='metal'?0.55:0.02;}
   m.needsUpdate=true;});});
}
function applySky(){
 const T=api.THREE,s=window.BobCore.sunForHour(cfg.hour);
 const night=cfg.sky==='night'||cfg.hour<6||cfg.hour>19;
 const cols={clear:[0xbfd9ff,0xffffff,2.6],sunset:[0xffb37a,0xff9a4d,2.0],overcast:[0xc7ccd4,0xe8ecf2,1.2],night:[0x0b1026,0x8fb4ff,0.35]};
 const c=cols[night?'night':cfg.sky];api.scene.background=new T.Color(c[0]);
 api.sun.color.setHex(c[1]);api.sun.intensity=c[2]*(0.35+s.elevation);
 api.sun.position.set(s.azimuth*70,Math.max(8,s.elevation*80),35);
 if(api.hemi)api.hemi.intensity=night?0.25:0.75;
 api.scene.fog=cfg.weather==='fog'?new T.Fog(c[0],45,150):(cfg.sky==='overcast'?new T.Fog(c[0],90,220):null);
 if(cfg.lit===false&&(night||cfg.hour>=18)){cfg.lit=true;const b=$('bobLit');if(b)b.checked=true;}
}
function applyRender(){
 const r=api.renderer,T=api.THREE;
 r.shadowMap.enabled=true;r.shadowMap.type=cfg.mode==='photo'?T.PCFSoftShadowMap:T.PCFShadowMap;
 r.toneMapping=cfg.mode==='photo'?T.ACESFilmicToneMapping:T.NoToneMapping;r.toneMappingExposure=cfg.mode==='photo'?1.12:1;
 r.setPixelRatio(Math.min(window.devicePixelRatio||1,cfg.mode==='photo'?2:1));
 const gl=api.renderer.domElement;if(gl)gl.style.filter=cfg.lens?'saturate(1.12) contrast(1.05)':'none';
}
function rebuildFx(){
 const T=api.THREE,p=api.getState();
 if(fx)api.scene.remove(fx);fx=new T.Group();api.scene.add(fx);weather=null;people=null;bricks=[];
 if(cfg.grass){const n=900,geo=new T.ConeGeometry(0.06,0.55,4),mat=new T.MeshStandardMaterial({color:0x3f9e4d,roughness:1});
  const inst=new T.InstancedMesh(geo,mat,n),m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),sc=new T.Vector3();
  for(let i=0;i<n;i++){let x=p.plotW/2+(Math.random()-0.5)*(p.plotW+14),z=p.plotD/2+(Math.random()-0.5)*(p.plotD+14);
   if(x>0&&x<p.plotW&&z>0&&z<p.plotD){x=p.plotW+2+Math.random()*8;}
   e.set((Math.random()-0.5)*0.35,Math.random()*3,(Math.random()-0.5)*0.35);q.setFromEuler(e);
   const s=0.7+Math.random();sc.set(s,s,s);m.compose(v.set(x,0.25,z),q,sc);inst.setMatrixAt(i,m);}
  fx.add(inst);}
 if(cfg.weather==='rain'||cfg.weather==='snow'||cfg.weather==='wind'){
  const n=cfg.weather==='wind'?350:1400,pos=new Float32Array(n*3);
  for(let i=0;i<n;i++){pos[i*3]=p.plotW/2+(Math.random()-0.5)*130;pos[i*3+1]=Math.random()*45;pos[i*3+2]=p.plotD/2+(Math.random()-0.5)*130;}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));
  weather=new T.Points(geo,new T.PointsMaterial({color:cfg.weather==='rain'?0x9fc8ff:0xffffff,size:cfg.weather==='rain'?0.16:0.32,transparent:true,opacity:0.85}));
  fx.add(weather);}
 if(cfg.people)people=makePeople(p);
}
function limb(T,color,x,y,len){const g=new T.Group();g.position.set(x,y,0);const m=new T.Mesh(new T.CapsuleGeometry(0.11,len,3,8),new T.MeshStandardMaterial({color,roughness:0.8}));m.position.y=-len/2;m.castShadow=true;g.add(m);return g;}
function makePeople(p){
 const T=api.THREE,group=new T.Group();group.position.set(p.plotW/2,0,p.plotD/2);fx.add(group);const cols=[0x2563eb,0xdc2626,0x059669];
 for(let i=0;i<3;i++){const person=new T.Group();
  const body=new T.Mesh(new T.CapsuleGeometry(0.34,1.0,4,10),new T.MeshStandardMaterial({color:cols[i],roughness:0.7}));body.position.y=2.6;body.castShadow=true;person.add(body);
  const head=new T.Mesh(new T.SphereGeometry(0.34,16,12),new T.MeshStandardMaterial({color:0xc98a5e,roughness:0.65}));head.position.y=3.75;person.add(head);
  const hair=new T.Mesh(new T.SphereGeometry(0.36,16,8,0,Math.PI*2,0,Math.PI/2),new T.MeshStandardMaterial({color:0x1f2937}));hair.position.y=3.82;person.add(hair);
  person.userData={armL:limb(T,cols[i],-0.48,3.15,0.95),armR:limb(T,cols[i],0.48,3.15,0.95),legL:limb(T,0x334155,-0.2,1.85,1.25),legR:limb(T,0x334155,0.2,1.85,1.25),phase:i*2.1,radius:Math.max(p.plotW,p.plotD)/2+5+i*2.2,speed:0.12+i*0.025};
  Object.values(person.userData).forEach(v=>{if(v&&v.isGroup)person.add(v);});group.add(person);}
 return group;
}
function dropBricks(){
 const T=api.THREE,p=api.getState();
 for(let i=0;i<14;i++){const b=new T.Mesh(new T.BoxGeometry(1.6,0.55,0.8),new T.MeshStandardMaterial({color:0xa34a36,roughness:0.9}));
  b.position.set(p.plotW+4+(i%3)*0.4,8+i*1.4,p.plotD-4+Math.floor(i/3)*0.2);b.castShadow=true;
  b.userData={vy:0,vx:(Math.random()-0.5)*1.4,vz:(Math.random()-0.5)*1.4,spin:(Math.random()-0.5)*3,floor:0.3+(i%3)*0.55};fx.add(b);bricks.push(b);}
 out('Physics: 14 bricks dropped with gravity, bounce and roll.');
}
let lastT=performance.now();
function tick(now){
 requestAnimationFrame(tick);if(api===null)return;const dt=Math.min(0.05,(now-lastT)/1000);lastT=now;const t=now/1000;
 if(weather){const a=weather.geometry.attributes.position;
  for(let i=0;i<a.count;i++){let y=a.getY(i),x=a.getX(i);
   y-=dt*(cfg.weather==='rain'?28:cfg.weather==='snow'?3:1.2);x+=dt*(cfg.weather==='wind'?14:cfg.weather==='snow'?Math.sin(t+i)*1.2:1.5);
   if(y<0)y=45;if(x>70)x=-70;a.setY(i,y);a.setX(i,x);}a.needsUpdate=true;}
 if(people)people.children.forEach(person=>{const u=person.userData,a=t*u.speed+u.phase;
  person.position.set(Math.cos(a)*u.radius,Math.abs(Math.sin(t*5+u.phase))*0.08,Math.sin(a)*u.radius);
  person.rotation.y=-a;const s=Math.sin(t*5+u.phase)*0.65;
  u.armL.rotation.x=s;u.armR.rotation.x=-s;u.legL.rotation.x=-s;u.legR.rotation.x=s;});
 bricks.forEach(b=>{const u=b.userData;if(b.position.y>u.floor||Math.abs(u.vy)>0.4){u.vy-=22*dt;b.position.y+=u.vy*dt;b.position.x+=u.vx*dt;b.position.z+=u.vz*dt;b.rotation.x+=u.spin*dt;b.rotation.z+=u.spin*0.6*dt;
  if(b.position.y<u.floor){b.position.y=u.floor;u.vy=Math.abs(u.vy)*0.38;u.vx*=0.7;u.vz*=0.7;u.spin*=0.5;}}});
 if(walk){const p=api.getState(),k=((now-walk.start)/14000)%1,a=k*Math.PI*2,r=Math.max(p.plotW,p.plotD)*0.85;
  api.camera.position.set(p.plotW/2+Math.cos(a)*r,p.floors*7+12,p.plotD/2+Math.sin(a)*r);api.controls.target.set(p.plotW/2,4,p.plotD/2);api.controls.update();
  if(now-walk.start>14000){walk=null;out('Walkthrough finished.');}}
 const plan=JSON.stringify(api.getState());
 if(plan!==lastPlan){lastPlan=plan;rebuildFx();applyMaterials();}
}
function showChecks(){const p=api.getState(),v=window.BobCore.validatePlan(p);
 out((v.ok?'PASS':'FAIL')+' preview checks - '+p.name+'\nRooms '+v.rooms+' | floors '+v.floors+' | area '+v.area+' | coverage '+Math.round(v.coverage*100)+'% | doors '+v.doors+' | windows '+v.windows+' | volume '+Math.round(v.volume)+'\n'+(v.errors.join('\n')||'No errors.')+(v.warnings.length?'\nWarnings: '+v.warnings.join('; '):''));return v;}
function testMaps(){
 const original=JSON.parse(JSON.stringify(api.getState())),maps=window.BobCore.generateMaps(20);let pass=0;const lines=[];
 maps.forEach((p,i)=>{try{api.loadPlan(JSON.parse(JSON.stringify(p)));let meshes=0;api.house.traverse(o=>{if(o.isMesh)meshes++;});
  const v=window.BobCore.validatePlan(p),ok=v.ok&&meshes>10;if(ok)pass++;
  lines.push((i+1)+'. '+(ok?'PASS':'FAIL')+' '+p.name+' rooms='+v.rooms+' meshes='+meshes);}catch(err){lines.push((i+1)+'. FAIL '+err.message);}});
 api.loadPlan(original);lastPlan='';rebuildFx();applyAll();
 out('20-map batch test: '+pass+'/20 passed (original plan restored)\n'+lines.join('\n'));return pass;
}
function nextMap(){const maps=window.BobCore.generateMaps(20),p=maps[mapIndex%20];mapIndex++;api.loadPlan(p);lastPlan='';rebuildFx();applyAll();showChecks();}
function startWalk(){walk={start:performance.now()};out('Walkthrough: orbiting camera for 14 seconds.');}
function download(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:type||'text/plain'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);}
function exportBob(){download('house.bob',window.BobCore.toBobScript(api.getState()));out('Downloaded house.bob - run: bob eval house.bob --preview --render house.png --scene --out house.glb');}
function exportBatch(){const maps=window.BobCore.generateMaps(20);download('house-plan-20-maps.json',JSON.stringify(maps,null,2),'application/json');out('Downloaded 20-map batch JSON.');}
function photoShot(){applyAll();api.renderer.render(api.scene,api.camera);const a=document.createElement('a');a.href=api.renderer.domElement.toDataURL('image/png');a.download='house-photo.png';a.click();out('Photo screenshot downloaded ('+cfg.mode+' mode).');}
function applyAll(){if(api===null)return;applyRender();applySky();applyMaterials();rebuildFx();}
function init(){buildPanel();
 api=window.__housePlan3d;
 if(api===undefined||api.scene===undefined||window.BobCore===undefined){out('Waiting for 3D engine: api='+typeof api+' scene='+(api&&typeof api.scene)+' core='+typeof window.BobCore);setTimeout(init,1000);return;}
 lastPlan=JSON.stringify(api.getState());applyAll();requestAnimationFrame(tick);
 window.BobStudio={cfg,testMaps,showChecks,nextMap,dropBricks,startWalk,applyAll};
 out('Bob Studio ready - Photo mode, clear sky, grass and walking people on. Run Preview checks or Test 20 maps.');
}
init();
})();

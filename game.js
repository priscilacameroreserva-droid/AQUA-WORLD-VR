import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const $ = id => document.getElementById(id);
const game = $('game');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x83d9e8);
scene.fog = new THREE.Fog(0x83d9e8, 38, 115);
const camera = new THREE.PerspectiveCamera(72, innerWidth/innerHeight, .1, 180);
const playerRig = new THREE.Group();
scene.add(playerRig);
playerRig.add(camera);
camera.position.set(0,1.7,0);
const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.xr.enabled = true;
renderer.outputColorSpace = THREE.SRGBColorSpace;
game.prepend(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xc9f7ff,0x477080,2.0));
const sun = new THREE.DirectionalLight(0xfff4d6,2.2);
sun.position.set(-18,28,12); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); scene.add(sun);
const mat=(color,roughness=.7,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const grass=mat(0x45b99a), concrete=mat(0xc6e7e8), white=mat(0xe8ffff), dark=mat(0x15384b), cyan=mat(0x19d9ed,.25,.35), pink=mat(0xff5ab7,.3,.2), yellow=mat(0xffd35b,.4), water=new THREE.MeshStandardMaterial({color:0x10bfe0,roughness:.18,metalness:.25,transparent:true,opacity:.82});
function box(w,h,d,material,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m}
function cylinder(rt,rb,h,material,x,y,z,seg=24){const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),material);m.position.set(x,y,z);m.castShadow=true;scene.add(m);return m}
function pool(x,z,w,d){box(w,.35,d,white,x,.15,z);box(w-.5,.12,d-.5,water,x,.38,z);for(let i=0;i<4;i++)box(.08,.08,d-.35,cyan,x-w/2+.18+i*.1,.46,z)}
// Island and paths
box(100,.5,100,grass,0,-.35,0);
box(32,.13,5,concrete,0,.02,8);box(5,.13,34,concrete,0,.02,-3);
pool(-7,-2,15,12); pool(17,-15,12,9); pool(-22,-19,9,8);
box(11,.3,8,mat(0x277c9b),1,.1,-22); // wave pool surround
// Wave pool's turquoise surface
const wave=new THREE.Mesh(new THREE.PlaneGeometry(10,7),water);wave.rotation.x=-Math.PI/2;wave.position.set(1,.36,-22);scene.add(wave);
// Main futuristic building
box(17,5,8,white,0,2.5,-34);box(17.2,.25,8.2,cyan,0,5.15,-34);box(10,2.5,.2,dark,0,2.1,-29.9);
for(let i=0;i<5;i++)box(.12,2.8,.18,cyan,-7+i*3.5,2.5,-29.75);
// Slides towers and tubes
cylinder(.45,.6,9,cyan,-17,4.5,-5);cylinder(.5,.5,1.2,yellow,-17,9,-5);
function slide(points,material){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));const tube=new THREE.Mesh(new THREE.TubeGeometry(curve,90,.48,12,false),material);tube.castShadow=true;scene.add(tube)}
slide([[-17,8.5,-5],[-12,7,-7],[-9,5,-10],[-13,3,-13],[-17,1,-15]],pink);
slide([[-17,8.5,-5],[-21,7,-8],[-24,5,-10],[-21,3,-14],[-18,1,-16]],cyan);
// Deck chairs
for(let i=0;i<7;i++){const x=-28+i*2.1;box(1.5,.18,2,white,x,.35,4);const back=box(1.5,.18,.9,yellow,x,.85,4.45);back.rotation.x=-.35}
// Palm trees
for(const [x,z] of [[-32,10],[30,9],[29,-28],[-31,-31],[10,15],[-12,19],[34,-5]]){cylinder(.25,.38,4,mat(0x9b7149),x,2,z);for(let a=0;a<6;a++){const leaf=new THREE.Mesh(new THREE.ConeGeometry(.42,3,5),mat(0x159b78));leaf.position.set(x+Math.cos(a*Math.PI/3)*1.05,4.1,z+Math.sin(a*Math.PI/3)*1.05);leaf.rotation.z=Math.cos(a*Math.PI/3)*.8;leaf.rotation.x=Math.sin(a*Math.PI/3)*.8;scene.add(leaf)}}
// Signs
function sign(text,x,y,z,color=0x00eaff){const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='#062b3d';ctx.fillRect(0,0,512,128);ctx.strokeStyle='#57f4ff';ctx.lineWidth=7;ctx.strokeRect(5,5,502,118);ctx.font='bold 48px Arial';ctx.textAlign='center';ctx.fillStyle='#'+color.toString(16).padStart(6,'0');ctx.fillText(text,256,82);const tex=new THREE.CanvasTexture(c);const m=new THREE.Mesh(new THREE.PlaneGeometry(8,2),new THREE.MeshBasicMaterial({map:tex,transparent:true}));m.position.set(x,y,z);scene.add(m)}
sign('AQUA WORLD',0,7,-29);sign('PISCINA DE ONDAS',1,3,-17);sign('TOBOÁGUAS',-17,10,-5);
// People and service robots: simple animated characters
const visitors=[];
function person(x,z,color,robot=false){const group=new THREE.Group();const body=new THREE.Mesh(new THREE.CapsuleGeometry(.25,.65,4,8),mat(color));body.position.y=.78;group.add(body);const head=new THREE.Mesh(new THREE.SphereGeometry(.22,12,10),robot?cyan:mat(0xffc99f));head.position.y=1.35;group.add(head);if(robot){const visor=new THREE.Mesh(new THREE.BoxGeometry(.3,.08,.08),dark);visor.position.set(0,1.37,.19);group.add(visor);const antenna=cylinder(.025,.025,.25,yellow,0,0,0);antenna.position.set(0,1.65,0);group.add(antenna)}group.position.set(x,0,z);scene.add(group);visitors.push({group,origin:new THREE.Vector3(x,0,z),phase:Math.random()*6,robot});}
for(let i=0;i<12;i++)person(-25+Math.random()*50,-27+Math.random()*45,[0xff7e9e,0xffd15c,0x9c8cff,0x63d9b1][i%4]);
person(5,-8,0x6ee5d3,true);person(-4,-31,0xffd35b,true);
// Player
const player={x:0,z:12,yaw:0,pitch:0,speed:6,coins:250,job:null};
playerRig.position.set(player.x,0,player.z);
let moveX=0,moveY=0,dragging=false,lastX=0,lastY=0,clockMinutes=600,toastTimer;
function toast(message){$('toast').textContent=message;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2300)}
function updateCamera(){playerRig.position.set(player.x,0,player.z);playerRig.rotation.y=player.yaw;camera.rotation.order='YXZ';camera.rotation.x=player.pitch}
renderer.domElement.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;dragging=true;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId)});
renderer.domElement.addEventListener('pointermove',e=>{if(!dragging||renderer.xr.isPresenting)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY;player.yaw-=dx*.004;player.pitch=Math.max(-1.15,Math.min(1.15,player.pitch-dy*.0035));});
renderer.domElement.addEventListener('pointerup',()=>dragging=false);
const joy=$('joystick'),stick=$('stick');let joyId=null;
joy.addEventListener('pointerdown',e=>{joyId=e.pointerId;joy.setPointerCapture(joyId);moveJoy(e)});
joy.addEventListener('pointermove',e=>{if(e.pointerId===joyId)moveJoy(e)});
function moveJoy(e){const r=joy.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),len=Math.hypot(dx,dy),scale=Math.min(1,38/(len||1));moveX=dx/38*scale;moveY=dy/38*scale;stick.style.transform='translate('+moveX*30+'px,'+moveY*30+'px)'}
function releaseJoy(){joyId=null;moveX=moveY=0;stick.style.transform=''}
joy.addEventListener('pointerup',releaseJoy);joy.addEventListener('pointercancel',releaseJoy);
$('jumpBtn').addEventListener('click',()=>{player.y=0.5;toast('Pulo!')});
function nearest(){let best=null,dist=4;for(const v of visitors){const d=Math.hypot(v.group.position.x-player.x,v.group.position.z-player.z);if(d<dist){best=v;dist=d}}return best}
function interact(){const v=nearest();if(v){if(v.robot)toast('Robô Aqua: posso ajudar! Visite EMPREGOS ou LOJA.');else toast('Visitante: que parque incrível!');}else if(Math.hypot(player.x+7,player.z+2)<10)toast('Você está perto da piscina principal.');else toast('Explore o parque para encontrar pessoas e atrações!')}
$('interactBtn').addEventListener('click',interact);

// Controle PS4: suporta tanto Gamepad API normal quanto XRInputSource.gamepad.
// Em WebXR, o navegador pode expor o DualShock em session.inputSources em vez de navigator.getGamepads().
let activePadIndex=null, r2WasPressed=false, lastPadSeen=0;
addEventListener('gamepadconnected',e=>{activePadIndex=e.gamepad.index;lastPadSeen=performance.now();toast('Controle conectado! Analógico esquerdo: andar • R2: interagir.')});
addEventListener('gamepaddisconnected',e=>{if(activePadIndex===e.gamepad.index){activePadIndex=null;moveX=0;moveY=0;r2WasPressed=false;toast('Controle desconectado.')}});
function readGamepad(){
 // DualShock 4 Bluetooth: no Android/Chrome normalmente aparece em navigator.getGamepads(),
 // inclusive durante uma sessão WebXR. Sempre damos prioridade a esse controle.
 let pad=null, kind='standard';
 const pads= navigator.getGamepads ? Array.from(navigator.getGamepads()).filter(p=>p&&p.connected) : [];
 if(activePadIndex!==null) pad=pads.find(p=>p.index===activePadIndex)||null;
 if(!pad) pad=pads.find(p=>/dualshock|wireless controller|sony|playstation|054c/i.test(p.id||''))||null;
 if(!pad) pad=pads.find(p=>p.mapping==='standard')||pads[0]||null;

 // Alguns navegadores expõem controles XR apenas pela sessão. Usa isso somente
 // quando não existe um controle Bluetooth/normal disponível.
 if(!pad){
   const session=renderer.xr.getSession();
   const sources=Array.from(session?.inputSources||[]);
   const source=sources.find(s=>s.gamepad && (s.handedness==='left'||s.gamepad.axes?.length>=2)) || sources.find(s=>s.gamepad);
   if(source){pad=source.gamepad;kind='xr'}
 }
 if(!pad){
   if(!joyId){moveX=0;moveY=0}
   r2WasPressed=false;
   return;
 }

 lastPadSeen=performance.now();
 const dz=.18;
 const dead=v=>Math.abs(v)<dz?0:Math.sign(v)*(Math.abs(v)-dz)/(1-dz);
 let ax=0, ay=0;
 if(pad.axes && pad.axes.length>=2){
   ax=pad.axes[0]||0;
   ay=pad.axes[1]||0;
   // Em controles não padronizados, procura o par de eixos mais ativo.
   if(pad.mapping!=='standard' && Math.hypot(ax,ay)<.04 && pad.axes.length>=4){
     const x2=pad.axes[2]||0, y2=pad.axes[3]||0;
     if(Math.hypot(x2,y2)>Math.hypot(ax,ay)){ax=x2;ay=y2}
   }
 }
 const x=dead(ax), y=dead(ay);
 // Atualiza sempre os dois eixos, inclusive ao voltar o analógico ao centro.
 // Assim o personagem anda somente enquanto o analógico estiver inclinado.
 if(!joyId || Math.hypot(x,y)>.02){moveX=x;moveY=y}

 // DualShock 4 padrão: R2 = botão 7. Em alguns mapeamentos Android aparece como 6.
 const buttons=pad.buttons||[];
 const r2=buttons[7]||buttons[6];
 let pressed=!!(r2&&(r2.pressed||r2.value>.35));
 // Para controles XR nativos, o gatilho costuma ser o botão 0.
 if(kind==='xr'&&!pressed){
   const trigger=buttons[0];
   pressed=!!(trigger&&(trigger.pressed||trigger.value>.55));
 }
 if(pressed&&!r2WasPressed)interact();
 r2WasPressed=pressed;
}
const panel=$('panel'),content=$('panelContent');
function showPanel(type){panel.classList.remove('hidden');if(type==='map'){content.innerHTML='<h2>Mapa do parque</h2><p>Explore os pontos principais do AQUA WORLD VR.</p><button class="option">◉ Piscina principal <small>Centro do parque • Oeste</small></button><button class="option">〰 Piscina de ondas <small>Área sul</small></button><button class="option">↗ Torre de toboáguas <small>Área oeste</small></button><button class="option">▣ Restaurante futurista <small>Ao norte, próximo à entrada</small></button>';}if(type==='jobs'){content.innerHTML='<h2>Central de empregos</h2><p>Trabalhe no parque para ganhar créditos. Escolha seu primeiro turno:</p><button class="option" data-job="Salva-vidas">SALVA-VIDAS <small>Cuide das piscinas • Pagamento: ₡ 80</small></button><button class="option" data-job="Atendente">ATENDENTE DO RESTAURANTE <small>Receba os visitantes • Pagamento: ₡ 65</small></button><button class="option" data-job="Técnico">TÉCNICO DOS TOBOÁGUAS <small>Inspecione as atrações • Pagamento: ₡ 95</small></button>';}if(type==='shop'){content.innerHTML='<h2>Loja Aqua</h2><p>Use seus créditos para personalizar sua experiência.</p><button class="option" data-buy="Óculos neon" data-cost="40">ÓCULOS NEON <small>Visual futurista • ₡ 40</small></button><button class="option" data-buy="Prancha azul" data-cost="75">PRANCHA AZUL <small>Item de lazer • ₡ 75</small></button><button class="option" data-buy="Uniforme Aqua" data-cost="100">UNIFORME AQUA <small>Uniforme oficial • ₡ 100</small></button>';}content.querySelectorAll('[data-job]').forEach(b=>b.onclick=()=>{player.job=b.dataset.job;player.coins+=Number(b.dataset.job==='Técnico'?95:b.dataset.job==='Salva-vidas'?80:65);$('money').textContent='₡ '+player.coins;$('missionText').textContent='Seu turno começou: '+player.job+'.';toast('Contratado! Você recebeu seu primeiro pagamento.');panel.classList.add('hidden')});content.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const cost=Number(b.dataset.cost);if(player.coins<cost){toast('Créditos insuficientes!');return}player.coins-=cost;$('money').textContent='₡ '+player.coins;toast(b.dataset.buy+' comprado!');panel.classList.add('hidden')})}
document.querySelectorAll('[data-panel]').forEach(b=>b.addEventListener('click',()=>showPanel(b.dataset.panel)));
$('closePanel').onclick=()=>panel.classList.add('hidden');
$('vrBtn').addEventListener('click',async()=>{if(!navigator.xr){toast('WebXR não disponível neste navegador. Use o modo normal.');return}try{const ok=await navigator.xr.isSessionSupported('immersive-vr');if(!ok){toast('Este dispositivo/navegador não oferece VR imersivo.');return}const session=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor','bounded-floor']});renderer.xr.setSession(session);$('vrNotice').textContent='Modo VR ativado. Coloque o celular no seu visor.';$('vrNotice').classList.remove('hidden');session.addEventListener('end',()=>$('vrNotice').classList.add('hidden'));}catch(e){toast('Não foi possível iniciar VR. Verifique as permissões e o navegador.')}});
let last=performance.now();
function animate(now){const dt=Math.min((now-last)/1000,.04);last=now;
 readGamepad();
 // A locomoção fica ativa também dentro do WebXR. O headset controla a orientação da câmera;
 // o rig do jogador recebe apenas o deslocamento do analógico.
 // A direção de caminhada acompanha para onde o jogador olha, inclusive no headset WebXR.
 const viewCamera=renderer.xr.isPresenting?renderer.xr.getCamera(camera):camera;
 const look=new THREE.Vector3();viewCamera.getWorldDirection(look);look.y=0;
 if(look.lengthSq()<.001)look.set(-Math.sin(player.yaw),0,-Math.cos(player.yaw));
 look.normalize();
 const forward=look;
 const right=new THREE.Vector3().crossVectors(forward,new THREE.Vector3(0,1,0)).normalize();
 player.x+=(forward.x*(-moveY)+right.x*moveX)*player.speed*dt;
 player.z+=(forward.z*(-moveY)+right.z*moveX)*player.speed*dt;
 player.x=THREE.MathUtils.clamp(player.x,-46,46);
 player.z=THREE.MathUtils.clamp(player.z,-46,46);
 updateCamera();
 visitors.forEach((v,i)=>{v.phase+=dt*(v.robot?.45:.7);v.group.position.x=v.origin.x+Math.sin(v.phase)*1.5;v.group.position.z=v.origin.z+Math.cos(v.phase*.7)*1.2;v.group.rotation.y=Math.sin(v.phase)*.3});
 clockMinutes+=dt*1.8;const h=Math.floor(clockMinutes/60)%24,m=Math.floor(clockMinutes%60);$('clock').textContent=String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');
 const daylight=Math.max(.25,Math.sin((clockMinutes/1440)*Math.PI*2)*.5+.5);sun.intensity=.5+daylight*1.8;renderer.render(scene,camera);
}
renderer.setAnimationLoop(animate);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))});
$('loading').style.display='none';game.style.display='block';
toast('Bem-vindo ao AQUA WORLD VR!');

// Permainan: pemain, bot, lalu lintas, suara, tampilan, mabar
{
const $=i=>document.getElementById(i),store={get(k){try{return localStorage.getItem('kelok-'+k)}catch(e){return null}},set(k,v){try{localStorage.setItem('kelok-'+k,v)}catch(e){}}};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const COL=['#d3200f','#0d4fc4','#f0a800','#12805a','#e9e6df','#6a22b8'],SCOL=['#f7f1e4','#f7f1e4','#17171a','#f4c02a','#d3200f','#f7f1e4'];
const fail=t=>{$('load').hidden=false;$('load').textContent=t};
let ren;try{ren=new T.WebGLRenderer({canvas:$('c'),powerPreference:'high-performance'})}catch(e){fail('Perangkat ini belum mendukung grafis 3D (WebGL 2). Coba peramban lain.');throw e}
ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.info.autoReset=false;
const scene=new T.Scene,cam=new T.PerspectiveCamera(62,1,.2,9500);
let W,trk=TRACKS[store.get('trk')]?store.get('trk'):'senja',myM=clamp(+(store.get('mod')||0)|0,0,2);setTrack(trk);const Y=new V3(0,1,0),v1=new V3,v2=new V3,v3=new V3,q1=new T.Quaternion;

// ---------- kendaraan
const cars=[];
function carGeo(type){const L=[],gl='#1d262c',lit=(...a)=>{const g=box(...a),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,9,9);return g};const ext=(pts,w,c,y=0)=>{const g=new T.ExtrudeGeometry(new T.Shape(pts.map(p=>new T.Vector2(...p))),{depth:w-.12,bevelEnabled:true,bevelSize:.06,bevelThickness:.06,bevelSegments:2});L.push(paint(g,c,MX(0,y,0,0,0,0).multiply(new T.Matrix4().makeRotationY(PI/2)).multiply(new T.Matrix4().makeTranslation(0,0,-(w-.12)/2))))};
 // bentuk sisi: x depan = +, setelah rotasi depan menghadap -z
 const wheels=(zs,r,w)=>{for(const z of zs)for(const s of[-1,1]){L.push(cyl(r,r,.24,16,'#17161a',s*(w/2-.06),r,z,0,0,PI/2),cyl(r*.55,r*.55,.26,10,'#b9bcc0',s*(w/2-.055),r,z,0,0,PI/2))}};
 let len,wd;
 if(type=='angkot'||type=='angkot2'){const c=type=='angkot'?'#1f8a5b':'#2a6fc4';len=3.9;wd=1.62;ext([[-1.9,.32],[1.85,.32],[1.95,.8],[1.6,1.05],[1.05,1.82],[-1.75,1.86],[-1.93,1.4]],wd,c);ext([[-1.72,1.08],[1.38,1.08],[.98,1.68],[-1.66,1.7]],wd+.03,gl);for(const x of[-.75,.25])L.push(box(wd+.06,.66,.09,c,0,1.39,-x));L.push(box(wd+.05,.16,3.5,'#f5e9c8',0,.82,.02));
  L.push(box(1.3,.56,.06,gl,0,1.4,1.93),box(1.36,.72,.05,gl,0,1.47,-1.40,.62),box(1.2,.25,.4,'#f5e9c8',0,2.0,-.8));wheels([-1.2,1.2],.3,wd)}
 else if(type=='truk'){len=5.6;wd=2;ext([[.95,.55],[2.7,.55],[2.75,1.3],[2.45,2.25],[.95,2.3]],wd,'#e8a41c');ext([[1.2,1.42],[2.62,1.42],[2.38,2.1],[1.2,2.1]],wd+.03,gl);L.push(box(1.75,.75,.05,gl,0,1.8,-2.67,.306),box(wd+.1,.12,3.6,'#54402e',0,.95,.85));for(let i=0;i<3;i++){const c=['#b5432b','#2c6e8e','#b5432b'][i];for(const s of[-1,1])L.push(box(.07,.38,3.5,c,s*1.03,1.25+i*.42,.88));L.push(box(2.1,.38,.07,c,0,1.25+i*.42,-.88))}L.push(paint(new T.SphereGeometry(1,12,8,0,7,0,PI/2),'#8d9a4a',MX(0,2,.9,0,0,0,.95,.5,1.65)));wheels([-1.75,1.6],.44,wd)}
 else{const c=type=='sedan'?'#d9d6ce':'#a8322a';len=4.3;wd=1.72;if(type=='sedan'){ext([[-2.1,.35],[2.1,.35],[2.12,.72],[1.9,.86],[.95,.95],[-1.5,1.0],[-2.1,.92]],wd,c);ext([[-1.55,.98],[1.0,.93],[.3,1.42],[-1.05,1.44]],wd-.18,gl);L.push(box(1.3,.05,1.35,c,0,1.47,.4))}else{ext([[-2.15,.42],[2.1,.42],[2.12,.85],[1.05,1.0],[-2.15,1.0]],wd,c);ext([[-.45,1.0],[1.1,1.0],[.55,1.62],[-.42,1.64]],wd-.12,gl);L.push(box(1.45,.06,1.0,c,0,1.68,-.05),box(1.4,.06,1.6,'#2a2425',0,1.08,1.32),box(1.2,.5,.9,'#c7a15c',0,1.3,1.4))}wheels([-1.32,1.3],.32,wd)}
 const zf=-len/2-.05,zb=len/2+.05;for(const s of[-1,1]){L.push(lit(.3,.16,.08,'#fff6d8',s*(wd/2-.25),.72,zf),lit(.24,.18,.08,'#ff2a1a',s*(wd/2-.2),.78,zb));}L.push(box(wd*.96,.16,.12,'#3a3738',0,.42,zf+.02),box(wd*.96,.16,.12,'#3a3738',0,.42,zb-.02),box(.5,.14,.05,'#16161a',0,.62,zb+.03));
 const g=merge(L);g.userData={len,wd};return g}
const vehM=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.42,metalness:.1,clearcoat:.8,clearcoatRoughness:.08,envMapIntensity:1});vehM.userData.k='veh';vehM.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vL;').replace('#include <begin_vertex>','#include <begin_vertex>\nvL=step(8.,uv.x);');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vL;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vColor*vL*'+(TRK.dark?'6.':'1.4')+(TRK.city?'+diffuseColor.rgb*.22':'')+';')};
let aoM;function buildCars(){aoM=new T.MeshBasicMaterial({map:tex(64,128,(g,w,h)=>{const d=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=Math.max(0,Math.abs(x/w-.5)*2-.6)/.4,b=Math.max(0,Math.abs(y/h-.5)*2-.75)/.25,k=clamp(1-Math.hypot(a,b),0,1);d.data[(y*w+x)*4+3]=k*k*215}g.putImageData(d,0,0)}),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3});const ty=['angkot','truk','sedan','angkot2','pikap'],gs={};for(const t of ty)gs[t]=carGeo(t);
 const sign=new T.MeshLambertMaterial({map:tex(512,128,(g,w,h)=>{g.fillStyle='#f3e6c6';g.fillRect(0,0,w,h);g.fillStyle='#b32b1c';g.font='italic 800 78px "Barlow Condensed",sans-serif';g.textAlign='center';g.fillText('Alon-alon, Lur!',w/2,90)})});
 const n=14;for(let i=0;i<n;i++){const t=ty[i%5],on=i%5!=1&&i%5!=4||i%3==0,m=new T.Mesh(gs[t],vehM);m.castShadow=m.receiveShadow=true;const ao=new T.Mesh(new T.PlaneGeometry(gs[t].userData.wd*1.45,gs[t].userData.len*1.25).rotateX(-PI/2),aoM);ao.position.y=.03;m.add(ao);if(t=='truk'){const p=new T.Mesh(new T.PlaneGeometry(1.9,.48),sign);p.position.set(0,1.32,2.68);m.add(p)}
  scene.add(m);cars.push({m,on,s0:0,i,v:on?-rr(14,18):rr(17,21),n:on?3.2:-3.2,...gs[t].userData,t})}}
function placeCars(){_sd=4711;for(const c of cars)c.s0=rr(0,1)*30+(c.on?c.i*(FIN/14)*1.9+420:c.i*(FIN/14)+330);vehM.needsUpdate=true}
function carAt(c,t){const R=FIN+400;let s=c.s0+c.v*Math.max(0,t);s=((s%R)+R)%R;return s}
function moveCars(t){for(const c of cars){c.s=carAt(c,t);c.m.visible=c.s>10&&c.s<LEN-12;if(!c.m.visible)continue;roadPos(c.s,c.n,c.m.position);const g=Math.atan((at(RY,c.s+2)-at(RY,c.s-2))/4);c.m.rotation.order='YXZ';c.m.rotation.y=-at(RH,c.s)+(c.on?PI:0);c.m.rotation.x=c.on?-g:g;c.m.position.y+=.02+Math.sin(t*17+c.s0)*.006}}

// ---------- asap dan bekas roda
const NPt=lowEnd?130:260,pp=new Float32Array(NPt*3),pa=new Float32Array(NPt*2),pv=[];let pi=0,PT,SK,si=0;
function buildFx(){const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(pp,3));g.setAttribute('a',new T.BufferAttribute(pa,2));for(let i=0;i<NPt;i++)pv.push({l:0,v:new V3});
 PT=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,uniforms:{h:{value:800},nt:{value:noiseTex},c:{value:new V3(1,1,1)}},vertexShader:'attribute vec2 a;varying vec2 A;uniform float h;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;A=a;A.x*=smoothstep(1.2,4.,-p.z);gl_PointSize=a.x>0.?min(h*a.y/-p.z,h*.4):0.;}',fragmentShader:'varying vec2 A;uniform sampler2D nt;uniform vec3 c;void main(){vec2 p=gl_PointCoord-.5;float d=1.-length(p)*2.;float n=texture2D(nt,gl_PointCoord*.4+A.y).r;float k=smoothstep(0.,.7,d)*n*A.x;gl_FragColor=vec4(c,k*.36*smoothstep(1.,.62,gl_PointCoord.y));}'}));PT.frustumCulled=false;PT.renderOrder=9;scene.add(PT);
 SK=new T.InstancedMesh(new T.PlaneGeometry(.21,.95).rotateX(-PI/2),new T.MeshBasicMaterial({color:0x0d0b0b,transparent:true,opacity:.38,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),360);SK.frustumCulled=false;const z=new T.Matrix4().makeScale(0,0,0);for(let i=0;i<360;i++)SK.setMatrixAt(i,z);scene.add(SK)}
function puff(p,vx,vy,vz,l=1,k=1){const e=pv[pi];e.k=k;e.l=e.m=l;e.v.set(vx,vy,vz);pp[pi*3]=p.x;pp[pi*3+1]=p.y;pp[pi*3+2]=p.z;pi=(pi+1)%NPt}
function fx(dt){for(let i=0;i<NPt;i++){const e=pv[i];if(e.l>0){e.l-=dt;const t=1-e.l/e.m;pp[i*3]+=e.v.x*dt;pp[i*3+1]+=e.v.y*dt;pp[i*3+2]+=e.v.z*dt;pa[i*2]=Math.max(0,(1-t))*.9;pa[i*2+1]=e.k*(.5+t*2.4)}else pa[i*2]=0}PT.geometry.attributes.position.needsUpdate=PT.geometry.attributes.a.needsUpdate=true}

// ---------- percikan api
const SN=60,sp3=new Float32Array(SN*6),spv=[];let SP,spi=0;function buildSparks(){const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(sp3,3));for(let i=0;i<SN;i++)spv.push({l:0,p:new V3,v:new V3});SP=new T.LineSegments(g,new T.LineBasicMaterial({color:new T.Color(9,4.2,1.2),fog:false}));SP.frustumCulled=false;scene.add(SP)}
function spark(p,h,v,k=4){for(let i=0;i<k;i++){const e=spv[spi=(spi+1)%SN];e.l=rr(.2,.55);e.p.copy(p);const s=v*rr(.35,.85);e.v.set(Math.sin(h)*s+rr(-3,3),rr(1,5),-Math.cos(h)*s+rr(-3,3))}}
function sparks(dt){for(let i=0;i<SN;i++){const e=spv[i],j=i*6;if(e.l>0){e.l-=dt;e.v.y-=dt*14;e.p.addScaledVector(e.v,dt);sp3[j]=e.p.x;sp3[j+1]=e.p.y;sp3[j+2]=e.p.z;sp3[j+3]=e.p.x-e.v.x*.022;sp3[j+4]=e.p.y-e.v.y*.022;sp3[j+5]=e.p.z-e.v.z*.022}else for(let q=0;q<6;q++)sp3[j+q]=0}SP.geometry.attributes.position.needsUpdate=true}

// ---------- pascaproses: silau, berkas cahaya, buram kecepatan
const rtO={type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter};
const A0=new T.WebGLRenderTarget(4,4,{...rtO,samples:4}),B0=new T.WebGLRenderTarget(4,4,{...rtO,depthBuffer:false}),B1=B0.clone(),B2=B0.clone();
const vs='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',pass=(f,U)=>new T.ShaderMaterial({uniforms:U,vertexShader:vs,fragmentShader:'varying vec2 u;'+f,depthTest:false,depthWrite:false});
const pB=pass('uniform sampler2D t;void main(){vec3 c=min(texture2D(t,u).rgb,vec3(12.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.95,2.2,l),1.);}',{t:{value:null}});
const pG=pass('uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,u).rgb*.2;for(int i=1;i<6;i++){float w=.2*exp(-float(i*i)*.09);vec2 o=d*float(i)*1.6;c+=(texture2D(t,u+o).rgb+texture2D(t,u-o).rgb)*w;}gl_FragColor=vec4(c*.62,1.);}',{t:{value:null},d:{value:new T.Vector2}});
const pR=pass('uniform sampler2D t;uniform vec3 s;void main(){vec2 p=u,d=(s.xy-u)/18.*.8;vec3 c=vec3(0.);float w=1.;for(int i=0;i<18;i++){c+=min(texture2D(t,p).rgb,vec3(2.5))*w*smoothstep(.34,.06,length((p-s.xy)*vec2(1.,.8)));w*=.93;p+=d;}gl_FragColor=vec4(c/18.*s.z,1.);}',{t:{value:null},s:{value:new V3}});
const pC=pass(`uniform sampler2D t,b,r;uniform float sp,tm,fl,ex;uniform vec3 ti;uniform vec2 c;
 vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 void main(){vec2 d=u-c;float k=smoothstep(.20,.80,length(d*vec2(1.,.85)))*sp;vec4 c0=texture2D(t,u);k*=smoothstep(.3,.8,c0.a);vec3 q=min(c0.rgb,vec3(20.))*.02;float W=.02;float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.2)))*43758.5);
 for(int i=0;i<8;i++){vec4 s=texture2D(t,u-d*k*(float(i)+j)/8.);float w=max(s.a*s.a,step(k,1e-5));q+=min(s.rgb,vec3(20.))*w;W+=w;}q/=W;
 q+=texture2D(b,u).rgb*.46+texture2D(r,u).rgb*.55;q*=.86*ex;float v=dot(u-.5,u-.5);q*=1.-v*.75;q=aces(q);
 float l=dot(q,vec3(.3,.59,.11));q=mix(vec3(l),q,1.16);q=mix(q,q*q*(3.-2.*q),.22);q=mix(q,q+vec3(-.012,.0,.022)*(1.-l),.8);q=mix(q,q*ti,.7);q=pow(q,vec3(1./2.2));q+=(j-.5)*.022;q=mix(q,vec3(.85,.2,.1),fl*v*1.6);gl_FragColor=vec4(q,1.);}`,{t:{value:null},b:{value:null},r:{value:null},sp:{value:0},tm:{value:0},fl:{value:0},ex:{value:1},ti:{value:new V3(1,1,1)},c:{value:new T.Vector2(.5,.55)}});
const draw=(m,rt)=>{W.quad.material=m;ren.setRenderTarget(rt);ren.render(W.quadScene,W.quadCam)};
let scale=1,VW=0,VH=0;const maxPR=Math.min(devicePixelRatio||1,lowEnd?1.6:1.75);
function size(){VW=innerWidth;VH=innerHeight;const p=maxPR*scale;ren.setPixelRatio(p);ren.setSize(VW,VH,false);const w=Math.max(2,VW*p|0),h=Math.max(2,VH*p|0);A0.setSize(w,h);MR.setSize(Math.max(2,w/2.5|0),Math.max(2,h/2.5|0));for(const b of[B0,B1,B2])b.setSize(Math.max(2,w>>2),Math.max(2,h>>2));cam.aspect=VW/VH;PT.material.uniforms.h.value=h}
const MR=new T.WebGLRenderTarget(4,4,{...rtO}),mc=new T.PerspectiveCamera;
function mirror(){const h=at(RY,0)+.02;W.refl.t.value=null;mc.position.set(cam.position.x,2*h-cam.position.y,cam.position.z);v1.set(0,0,-1).applyQuaternion(cam.quaternion);v2.set(0,1,0).applyQuaternion(cam.quaternion);mc.up.set(v2.x,-v2.y,v2.z).negate();mc.up.set(v2.x,-v2.y,v2.z);v3.copy(mc.position).add(v1.setY(-v1.y));mc.lookAt(v3);mc.updateMatrixWorld();mc.projectionMatrix.copy(cam.projectionMatrix);mc.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
 W.refl.m.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(mc.projectionMatrix).multiply(mc.matrixWorldInverse);
 const hid=[W.road,W.sea,PT,SK,SP,...W.root.children.filter(o=>o.userData.g)],old=hid.map(o=>o.visible);hid.forEach(o=>o.visible=false);const au=ren.shadowMap.autoUpdate;ren.shadowMap.autoUpdate=false;ren.setRenderTarget(MR);ren.render(scene,mc);ren.shadowMap.autoUpdate=au;hid.forEach((o,i)=>o.visible=old[i]);W.refl.t.value=MR.texture}
function render(){ren.info.reset();if(TRK.city)mirror();ren.setRenderTarget(A0);ren.render(scene,cam);pB.uniforms.t.value=A0.texture;draw(pB,B0);
 v1.copy(cam.position).addScaledVector(SUN,1000).project(cam);const vis=TRK.rays&&v1.z<1?clamp(1.6-Math.max(Math.abs(v1.x),Math.abs(v1.y)),0,1):0;pR.uniforms.s.value.set(v1.x*.5+.5,v1.y*.5+.5,vis);pR.uniforms.t.value=B0.texture;draw(pR,B2);
 pG.uniforms.t.value=B0.texture;pG.uniforms.d.value.set(1/B0.width,0);draw(pG,B1);pG.uniforms.t.value=B1.texture;pG.uniforms.d.value.set(0,1/B0.height);draw(pG,B0);
 pC.uniforms.t.value=A0.texture;pC.uniforms.b.value=B0.texture;pC.uniforms.r.value=B2.texture;draw(pC,null)}

// ---------- suara
let AC,Nd={},mute=store.get('mute')=='1';
function audio(){if(AC){AC.resume();return}try{AC=new(window.AudioContext||webkitAudioContext)}catch(e){return}const b=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const cp=AC.createDynamicsCompressor();Nd.out=AC.createGain();Nd.out.gain.value=mute?0:.7;Nd.out.connect(cp).connect(AC.destination);Nd.buf=b;
 for(const[k,t,f,q]of[['wind','bandpass',500,.6],['roll','lowpass',160,1],['slide','bandpass',1500,4],['car','lowpass',240,2],['nos','highpass',2600,1],['rain','highpass',3800,.5]]){const s=AC.createBufferSource();s.buffer=b;s.loop=true;const F=AC.createBiquadFilter();F.type=t;F.frequency.value=f;F.Q.value=q;const g=AC.createGain();g.gain.value=0;s.connect(F).connect(g).connect(Nd.out);s.start(0,Math.random());Nd[k]={F,g}}
 const g=Nd.eg=AC.createGain(),F=Nd.ef=AC.createBiquadFilter(),ws=AC.createWaveShaper(),cv=new Float32Array(256);for(let i=0;i<256;i++){const x=i/128-1;cv[i]=Math.tanh(x*2.6)}ws.curve=cv;F.type='lowpass';F.Q.value=1.5;g.gain.value=0;Nd.os=[[.5,'sawtooth',.5],[1,'sawtooth',.34],[1.507,'square',.13],[2.01,'sawtooth',.14]].map(([m,t,a])=>{const o=AC.createOscillator(),q=AC.createGain();o.type=t;q.gain.value=a;o.connect(q).connect(ws);o.start();return[o,m]});ws.connect(F).connect(g).connect(Nd.out)}
function beep(f,d=.15,v=.25,ty='triangle'){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(v,AC.currentTime);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);o.connect(g).connect(Nd.out);o.start();o.stop(AC.currentTime+d)}
function thud(k=1){if(!AC)return;const s=AC.createBufferSource(),g=AC.createGain(),F=AC.createBiquadFilter();s.buffer=Nd.buf;F.type='lowpass';F.frequency.value=900;g.gain.setValueAtTime(.9*k,AC.currentTime);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+.5);s.connect(F).connect(g).connect(Nd.out);s.start();s.stop(AC.currentTime+.5);beep(60,.35,.6*k,'sine')}
const GT=[0,15,25,35,46,58,99];let gear=1,shiftT=0;
function engine(v,dt){let g=1;while(g<6&&v>GT[g]+(g<gear?-2:0))g++;if(g!=gear){shiftT=.12;gear=g}shiftT-=dt;const a=GT[gear-1],b=Math.min(GT[gear],80);return clamp(.38+.62*(v-a*.55)/(b-a*.55),.18,1.06)*(shiftT>0?.86:1)}
function snd(p,sl,car,dt){const r=t<0&&mode=='race'?.3+.25*Math.max(0,Math.sin(clock*5)):engine(p.v,dt);if(!AC)return;const n=AC.currentTime,v=p.v,s=(k,g,f)=>{Nd[k].g.gain.setTargetAtTime(g,n,.06);if(f)Nd[k].F.frequency.setTargetAtTime(f,n,.1)};s('wind',Math.min(.26,v*v*.00008),300+v*16);s('roll',Math.min(.4,v*.008),90+v*4);s('slide',sl*Math.min(.26,v*.009),1150+v*12);s('car',car);s('nos',p.nit?.10:0);s('rain',TRK.rain?.05:0);
 for(const[o,m]of Nd.os)o.frequency.setTargetAtTime((34+r*150)*m,n,.03);Nd.ef.frequency.setTargetAtTime(380+r*r*(p.br?700:2300),n,.05);Nd.eg.gain.setTargetAtTime((p.br?.10:.19)*(shiftT>0?.5:1),n,.04)}
const quiet=()=>{if(AC){for(const k of['wind','roll','slide','car','nos','rain'])Nd[k].g.gain.setTargetAtTime(0,AC.currentTime,.1);Nd.eg.gain.setTargetAtTime(0,AC.currentTime,.1)}};
const muteUi=()=>{$('snd').style.opacity=mute?.15:1;$('mute').setAttribute('aria-label',mute?'Nyalakan suara':'Matikan suara')};
$('mute').onclick=()=>{mute=!mute;store.set('mute',mute?1:0);muteUi();if(AC)Nd.out.gain.value=mute?0:.7};muteUi();

// ---------- kendali
const key={},inp={x:0,br:false,ni:false};let stick=null;
addEventListener('keydown',e=>{if(e.target.tagName=='INPUT')return;key[e.code]=1;if(/Arrow|Space/.test(e.code)&&mode!='menu'&&$('res').hidden)e.preventDefault();if(e.code=='Escape'&&mode=='race')toMenu()});addEventListener('keyup',e=>key[e.code]=0);addEventListener('blur',()=>{for(const k in key)key[k]=0});
const cv=$('c');cv.addEventListener('pointerdown',e=>{audio();if(mode!='race'||stick||e.pointerType=='mouse')return;stick={id:e.pointerId,x:e.clientX,y:e.clientY,d:0};cv.setPointerCapture(e.pointerId);const s=$('stick').style;s.display='block';s.left=e.clientX+'px';s.top=e.clientY+'px'});
cv.addEventListener('pointermove',e=>{if(stick?.id==e.pointerId){const d=clamp((e.clientX-stick.x)/58,-1,1);stick.d=Math.sign(d)*Math.pow(Math.abs(d),1.25);$('stick').firstElementChild.style.transform=`translateX(${d*30}px)`}});
const up=e=>{if(stick?.id==e.pointerId){stick=null;$('stick').style.display='none';$('stick').firstElementChild.style.transform=''}};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
for(const[id,k]of[['sl','br'],['ni','ni']]){const b=$(id),so=v=>e=>{e.preventDefault();inp[k]=v;b.classList.toggle('on',v)};b.addEventListener('pointerdown',e=>{so(true)(e);try{b.setPointerCapture(e.pointerId)}catch(_){}});for(const q of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(q,so(false))}addEventListener('contextmenu',e=>e.preventDefault());

// ---------- keadaan
let mode='menu',t=0,clock=0,me,bots=[],peersR={},riders=[],score=0,camP=new V3,camL=new V3,shake=0,flash=0,ptsT=0,solo=true,tt=false,ghost=null,rec=[],recT=0,endT=0,sBase=30,myC=clamp(+(store.get('col')||0)|0,0,5);
const HW=.95,EL=-7.15,ER=7.9;
const newP=(n,c,name)=>({s:sBase,n,psi:0,v:0,sl:0,ln:0,crash:0,cool:0,fin:0,name,c,st:0,nos:.35,nit:false,br:false,side:1,bump:0,mod:0});
const riderFor=(p,i)=>{p.r=riders[i];p.r.o.visible=true;p.r.set(COL[p.c]);p.r.model(p.mod);p.r.m.userData.st.value.set(SCOL[p.c]);p.r.pv=p.v;return p};
function step(p,x,br,ni,dt){ // fisika di koordinat jalan
 p.bump-=dt;if(p.crash>0){p.crash-=dt;p.v=Math.max(0,p.v-dt*20);p.s+=p.v*dt;p.n=clamp(p.n,EL+.4,ER-.6);p.nit=false;p.br=true;if(p.crash<=0){p.v=16;p.psi=0;p.n=clamp(p.n,-3.4,1);p.sl=0;p.cool=2}return}
 p.cool-=dt;const k=at(RK,p.s),v=p.v,off=Math.abs(p.n)>6.6;p.st=mix(p.st,x,1-Math.exp(-dt*8));
 const X=CAR.MOD[p.mod],dr=br&&!p.bot&&v>14&&(Math.abs(p.st)>.38||Math.abs(p.sl)>.3);if(dr&&Math.abs(p.st)>.3)p.side=Math.sign(p.st);
 p.sl=mix(p.sl,dr?p.side*(.7+.3*Math.abs(p.st)):p.bot?clamp(p.ln*.34,-.3,.3):0,1-Math.exp(-dt*(dr?6:3.6)));const a=Math.abs(p.sl);
 p.nit=!!(ni&&p.nos>0&&!br&&v>5);if(p.nit)p.nos=Math.max(0,p.nos-dt*.28);
 const vt=(p.nit?X.vt+15.5:X.vt)+(p.draft?4:0)+(p.extra||0);const g=-(at(RY,p.s+3)-at(RY,p.s-3))/6;
 p.v+=((br?0:(p.nit?19:X.acc)*(1-(v/vt)*(v/vt)))-(br?(dr?10:20):0)-(off?v*.38:0)-Math.abs(p.st)*(1-a)*1.6-a*(br?0:2)+(TRK.city?0:(g-.04)*18))*dt;p.v=Math.max(3,p.v);
 const grip=((off?9:X.grip)+a*(p.bot?0:X.dg))*TRK.grip;let ac=(p.st*grip+(k*v*v*.5-p.psi*v*1.45)*(1-Math.abs(p.st)*.55))*Math.min(1,v/10);ac=clamp(ac,-grip,grip);
 const u=1-p.n*k;p.psi+=(ac/p.v-k*p.v*Math.cos(p.psi)/u)*dt;p.psi=clamp(p.psi,-.6,.6);p.n+=p.v*Math.sin(p.psi)*dt;p.s+=p.v*Math.cos(p.psi)/u*dt;p.ln=mix(p.ln,ac/16,1-Math.exp(-dt*8));p.br=!!br}
function crash(p){if(p.crash>0||p.cool>0||p.fin)return;p.crash=1.6;p.cs=rnd()<.5?-1:1;p.v*=.6;if(p==me){thud();shake=calm?.1:1;flash=1;pop('Tabrakan!');if(navigator.vibrate)try{navigator.vibrate(120)}catch(e){}}}
function wall(p){const L=p.n<EL?-1:p.n>ER?1:0;if(!L)return;const h=Math.abs(Math.sin(p.psi))*p.v;p.n=L<0?EL:ER;if(p==me&&h>13)return crash(p);p.psi*=-.28;p.v*=1-Math.min(.32,h*.024);if(p==me){if(h>1.5&&p.bump<0){p.bump=.25;thud(Math.min(1,h/9));shake=Math.max(shake,Math.min(.6,h*.07))}roadPos(p.s-.6,p.n+L*.95,v1);v1.y+=.55;spark(v1,at(RH,p.s),p.v,3)}}
function pop(s,n){score+=n||0;$('pts').textContent=n?s+' +'+n:s;$('pts').style.opacity=1;ptsT=1.3}
function botAi(b,dt,i){let vm=99;for(let d=4;d<150;d+=9){const k=Math.abs(at(RK,b.s+d));if(k>.002)vm=Math.min(vm,Math.sqrt(CAR.MOD[b.mod].grip*.955*TRK.grip/k+24*Math.max(0,d-6)))}const br=b.v>vm+.4;
 let tn=clamp(Math.sin(b.s*.006+i*2)*1.6-1.6+at(RK,b.s+25)*230,-5,5);for(const c of cars){const d=c.s-b.s,z=c.on?125:12+Math.max(0,b.v-c.v)*1.6;if(c.m.visible&&d>-6&&d<z&&Math.abs(c.n-tn)<2.5)tn=c.n>0?-3.2-(i%2)*1.4:(i%2?.2:-6)}
 for(const o of[me,...bots]){const d=o.s-b.s;if(o!=b&&d>0&&d<14&&Math.abs(o.n-tn)<2.1&&o.v<b.v+1)tn=o.n+(o.n>-1?-2.5:2.5)}
 const k=at(RK,b.s+b.v*.12),u=clamp(((tn-b.n)*.05*18-b.psi*b.v*1.6+k*b.v*b.v*.62)/15.8,-1,1);const gap=me.s-b.s;b.extra=clamp(gap*.05,-6,7)-1-i*.5;step(b,u,br,gap>60&&!br&&vm>70,dt);b.nos=1;b.n=clamp(b.n,-6.2,6.2);
 for(const c of cars)if(c.m.visible&&Math.abs(c.s-b.s)<c.len/2+2.2&&Math.abs(c.n-b.n)<c.wd/2+.95){if(c.on)b.n+=(b.n<c.n?-1:1)*dt*14;else{b.v=Math.min(b.v,c.v);b.n+=(b.n<c.n?-1:1)*dt*3}}}
function start(s,time){solo=s;tt=!!time;rec=[];recT=0;ghost=null;for(const r of riders)r.o.visible=false;gCar.o.visible=false;score=0;t=-3.2;clock=0;endT=0;const ps=room?peerList():[],ix=s?3:Math.max(0,ps.findIndex(p=>p.sameTab)),slot=i=>({n:i%2?2.4:-2.6,s:sBase-i*4.5+9});
 me=riderFor({...newP(0,myC,'Kamu'),...slot(tt?0:ix),mod:myM},0);if(tt)loadGhost();bots=[];peersR={};if(s&&!tt){const cs=[0,1,2,3,4,5].filter(c=>c!=myC);bots=['Jaka','Sari','Dimas','Wulan'].map((n,i)=>riderFor({...newP(0,cs[i],n),...slot(i<3?i:4),bot:1,mod:(i+myM+1)%3},i+1))}
 mode='race';lastB=9;$('msg').textContent='';hud.m='';for(const k of['menu','lob','res'])$(k).hidden=true;$('hud').hidden=$('quit').hidden=false;me.near={};camInit=true;$('prog').textContent=''}
function toMenu(){mode='menu';quiet();leave();$('hud').hidden=$('quit').hidden=true;$('res').hidden=$('lob').hidden=true;$('menu').hidden=false;const b=+store.get(bk());$('best').textContent=b?'Rekormu '+ft(b):'Belum ada rekor';demo()}
let gCar;const D0=()=>TRK.id=='senja'?Z3+260:TRK.city?640:LEN*.18;
const bk=(id=TRK.id)=>id=='senja'?'best2':'best-'+id;
function loadGhost(){try{const g=JSON.parse(store.get('ghost-'+TRK.id));if(g&&g.d.length>20){ghost=g;gCar.model(g.m|0);gCar.pv=0;ghost.p=newP(0,0,'');ghost.i=0}}catch(e){}}
function ghostStep(dt){if(!ghost)return;const D=ghost.d,n=D.length/4,x=clamp(t/.1,0,n-1.001),i=x|0,f=x-i,q=ghost.p,L=k=>D[i*4+k]+(D[i*4+4+k]-D[i*4+k])*f;q.s=L(0);q.n=L(1);q.psi=L(2);q.sl=L(3);q.v=t>0?Math.max(0,(D[i*4+4]-D[i*4])/.1):0;gCar.update(q,dt,clock);gCar.o.visible=t<n*.1&&Math.abs(q.s-me.s)>2.5;while(ghost.i<n-2&&D[ghost.i*4+4]<me.s)ghost.i++;while(ghost.i>0&&D[ghost.i*4]>me.s)ghost.i--;const a=D[ghost.i*4],b=D[ghost.i*4+4];ghost.dl=t-(ghost.i+clamp((me.s-a)/Math.max(.01,b-a),0,1))*.1}
function demo(){for(const r of riders)r.o.visible=false;gCar.o.visible=false;ghost=null;bots=[];peersR={};me=riderFor({...newP(-1.6,myC,''),mod:myM},0);me.s=D0();me.v=15;camInit=true}
const ft=x=>{const m=x/60|0;return m+':'+(x-m*60).toFixed(1).padStart(4,'0')};
function everyone(){const L=[{p:me,name:'Kamu',c:COL[me.c],s:me.s,fin:me.fin}];for(const b of[...bots,...Object.values(peersR)])L.push({name:b.name,c:COL[b.c],s:b.s,fin:b.fin});return L.sort((a,b)=>a.fin&&b.fin?a.fin-b.fin:a.fin?-1:b.fin?1:b.s-a.s)}
function results(){const L=everyone(),r=L.findIndex(e=>e.p==me)+1;const b=+store.get(bk()),nw=!b||me.fin<b;if(nw){store.set(bk(),me.fin)}if(tt){let g0=0;try{g0=JSON.parse(store.get('ghost-'+TRK.id))?.t||0}catch(e){}if(!g0||me.fin<g0)store.set('ghost-'+TRK.id,JSON.stringify({t:me.fin,m:myM,d:rec}))}sendScore();$('rt').textContent=tt?(nw?'Rekor baru!':'Finis!'):r==1?'Juara satu!':'Finis ke-'+r;$('rs').textContent=`${ft(me.fin)} · ${Math.round(score)} poin${nw?' · rekor baru':' · terbaik '+ft(b)}`;$('quit').hidden=true;$('hud').hidden=true;$('res').hidden=false;if(tt)$('rl').textContent='';else list();quiet()}
function list(){const u=$('rl');u.textContent='';everyone().forEach(e=>{const l=document.createElement('li'),i=document.createElement('i'),b=document.createElement('b');i.style.background=e.c;b.textContent=e.fin?ft(e.fin):'masih di jalan';l.append(i,e.name,b);u.append(l)})}
let lastB=9,camInit=true,skd=0,hudT=0;

function hud(){$('kmh').textContent=Math.round(me.v*3.6);$('gr').textContent='Gigi '+gear;$('nb').style.transform=`scaleX(${me.nos})`;$('ni').classList.toggle('no',me.nos<.05);$('time').textContent=ft(Math.max(0,me.fin||t));$('sc').textContent=Math.round(score)+' poin';const L=everyone();$('pos').textContent=tt?(ghost&&t>1&&!me.fin?(ghost.dl<0?'Unggul ':'Tertinggal ')+Math.abs(ghost.dl).toFixed(1)+' dtk':ghost?'Lawan bayanganmu':'Buat rekor pertama'):L.length>1?`Posisi ${L.findIndex(e=>e.p==me)+1} dari ${L.length}`:'';
 const pr=$('prog');while(pr.children.length<L.length)pr.append(document.createElement('i'));while(pr.children.length>L.length)pr.lastChild.remove();L.forEach((e,i)=>{pr.children[i].style.left=clamp((e.s-sBase)/(FIN-sBase),0,1)*100+'%';pr.children[i].style.background=e.c;pr.children[i].style.zIndex=e.p?2:1});
 let k=0,need=0;for(let d=10;d<170;d+=8){const q=at(RK,me.s+d);if(Math.abs(q)>.004){const vs=Math.sqrt(15.8/Math.abs(q)+28*Math.max(0,d-14));if(me.v>vs-2&&d<150){need=1;if(!k||Math.abs(q)>Math.abs(k))k=q}}}let m='',sm='';
 if(t>0&&t<5&&me.s<260){m='Gas otomatis!';sm=lowEnd?'Geser jempol di layar untuk belok':'Panah kiri dan kanan untuk belok'}
 else if(!me.fin&&me.crash<=0&&t>0&&need){m=(Math.abs(k)>.0115?'Tikungan tajam ':'Belok ')+(k>0?'kanan':'kiri');sm=Math.abs(me.sl)>.4?'Drift!':lowEnd?'Tahan Rem, lalu belok untuk drift':'Tahan spasi, lalu belok untuk drift'}
 if(me.fin)m='Finis!';if(hud.m!=m+sm){hud.m=m+sm;$('msg').textContent=m;const e=document.createElement('small');e.textContent=sm;$('msg').append(e)}}
function touch(a,b,fix){const ds=b.s-a.s,dn=b.n-a.n;if(Math.abs(ds)>4.35||Math.abs(dn)>1.92||a.crash>0||b.crash>0)return;const ox=1.92-Math.abs(dn),oz=4.35-Math.abs(ds),s=Math.sign(dn)||1;
 if(ox<oz*.6||Math.abs(ds)<3){a.n-=s*ox*(fix?1:.5);if(!fix)b.n+=s*ox*.5;a.psi-=s*.02;if(!fix)b.psi+=s*.02}else{const f=ds>0?b:a,r=ds>0?a:b;const dv=r.v-f.v;if(dv>0){if(r==a||!fix)r.v-=dv*.75;if(f==a||!fix)f.v+=dv*.45}if(a==r)a.s-=oz*.5;else a.s+=oz*.5}
 if((a==me||b==me)&&me.bump<0){me.bump=.3;thud(.5);shake=Math.max(shake,.25);roadPos((a.s+b.s)/2,(a.n+b.n)/2,v1);v1.y+=.5;spark(v1,at(RH,a.s),me.v,8)}}

let ltT=8,lt=0;const h0={i:0};function weather(dt){if(W.head){const o=me.r.o;v1.set(0,.75,-2.4).applyQuaternion(o.quaternion);W.head.position.copy(o.position).add(v1);v1.set(0,-.4,-32).applyQuaternion(o.quaternion);W.head.target.position.copy(o.position).add(v1)}
 if(!TRK.rain)return;const h=at(RH,me.s);W.rv.value.set(Math.sin(h)*me.v,0,-Math.cos(h)*me.v);ltT-=dt;lt=Math.max(0,lt-dt*3.2);if(ltT<0){ltT=rr(9,20);if(!calm)lt=1;const d=rr(500,1700);setTimeout(()=>rumble(),d)}W.hemi.intensity=TRK.hemi[2]*(1+lt*lt*(1.6+Math.sin(clock*70)*.8));
 for(const p of[me,...bots,...Object.values(peersR)])if(p.v>18&&p.crash<=0&&rnd()<dt*p.v*(p==me?.9:.5)){v1.set(rr(-.9,.9),.25,2.2).applyQuaternion(p.r.o.quaternion).add(p.r.o.position);puff(v1,rr(-1,1)+Math.sin(h)*p.v*.35,rr(.6,1.8),rr(-1,1)-Math.cos(h)*p.v*.35,rr(.35,.7),.85)}}
function rumble(){if(!AC||!TRK.rain)return;const s=AC.createBufferSource(),g=AC.createGain(),F=AC.createBiquadFilter(),n=AC.currentTime;s.buffer=Nd.buf;s.loop=true;F.type='lowpass';F.frequency.setValueAtTime(260,n);F.frequency.linearRampToValueAtTime(70,n+2.6);g.gain.setValueAtTime(.001,n);g.gain.linearRampToValueAtTime(.55,n+.12);g.gain.exponentialRampToValueAtTime(.001,n+2.8);s.connect(F).connect(g).connect(Nd.out);s.start();s.stop(n+2.9)}
function sim(dt){clock+=dt;uTime.value+=dt;
 if(mode=='menu'){const k=at(RK,me.s+3);step(me,clamp((-1.6-me.n)*.1-me.psi*1.5+k*me.v*me.v*.5/15.8,-1,1),false,false,dt);me.v=15;if(me.s>D0()+420)me.s=D0();moveCars(0);for(const c of cars)c.m.visible=false;weather(dt);pose(dt);return}
 t+=dt;moveCars(t);if(tt){for(const c of cars)c.m.visible=false;ghostStep(dt)}weather(dt);
 if(t<0){const n=Math.ceil(-t);if(n!=lastB&&n<4){lastB=n;$('cnt').textContent=n;beep(440)}me.v=0}else{if(lastB){lastB=0;$('cnt').textContent='GAS!';beep(880,.5);me.v=Math.max(me.v,4)}if(t>.8)$('cnt').textContent='';
  let x=(key.ArrowRight||key.KeyD?1:0)-(key.ArrowLeft||key.KeyA?1:0),br=inp.br||key.Space||key.ArrowDown||key.KeyS,ni=inp.ni||key.ShiftLeft||key.ShiftRight||key.KeyN||key.ArrowUp||key.KeyW;if(stick)x=stick.d;
  if(me.fin){x=clamp((-1-me.n)*.08-me.psi*1.5+at(RK,me.s)*me.v*me.v*.04,-1,1);const far=me.s>LEN-150;if(me.v>3.5||!far)step(me,x,me.v>24||far,false,dt);if(far&&me.v<4)me.v=0}else step(me,x,br,ni,dt);
  if(tt&&!me.fin){while(recT<=t){recT+=.1;const f=(v,k)=>Math.round(v*k)/k;rec.push(f(me.s,10),f(me.n,100),f(me.psi,1000),f(me.sl,100))}}
  if(!me.fin&&me.crash<=0){const a=Math.abs(me.sl);if(a>.4){score+=a*me.v*dt*1.5;me.nos=Math.min(1,me.nos+dt*.24*CAR.MOD[me.mod].nf)}me.nos=Math.min(1,me.nos+dt*.012)}
  bots.forEach((b,i)=>{if(b.fin){b.v=Math.max(0,b.v-dt*13);b.br=true;b.s=Math.min(LEN-40,b.s+b.v*dt)}else{botAi(b,dt,i);if(b.s>=FIN)b.fin=t}});
  const all=[me,...bots];for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++)touch(all[i],all[j]);me.draft=false;for(const e of Object.values(peersR))touch(me,e,1);for(const e of[...bots,...Object.values(peersR)]){const d=e.s-me.s;if(d>4&&d<24&&Math.abs(e.n-me.n)<1.3)me.draft=true}
  if(!me.fin&&me.crash<=0){wall(me);
   for(const c of cars){if(!c.m.visible)continue;const ds=Math.abs(c.s-me.s),dn=Math.abs(c.n-me.n);if(ds<c.len/2+2.1&&dn<c.wd/2+HW-.06){if(me.cool>0)continue;if(c.on||me.v-c.v>22)crash(me);else{const s=Math.sign(me.n-c.n)||1;if(c.s>me.s&&dn<1.3){me.v=Math.min(me.v,c.v-2)}else me.n=c.n+s*(c.wd/2+HW);if(me.bump<0){me.bump=.4;thud(.7);shake=.4}}}
    else if(ds<3&&dn<c.wd/2+HW+.85&&me.v>32&&(me.near[c.s0]??-9)<clock-4){me.near[c.s0]=clock;me.nos=Math.min(1,me.nos+.15);pop('Nyaris!',150)}}}
  if(me.s>=FIN&&!me.fin){me.fin=t;endT=clock+2.8;beep(660,.2);setTimeout(()=>beep(990,.5),160)}
  if(me.fin&&endT&&clock>endT){endT=0;results()}}
 for(const k in peersR){const q=peersR[k];q.age+=dt;if(q.age<3&&!q.crash)q.ts+=q.v*dt;q.s+=(q.ts-q.s)*(1-Math.exp(-dt*8));q.n+=(q.tn-q.n)*(1-Math.exp(-dt*9))}
 pose(dt);
 for(const p of[me,...bots,...Object.values(peersR)]){const a=Math.abs(p.sl),hard=a>.35||(p.br&&p.v>12&&p==me&&t>0)||(p==me&&t>0&&t<1.1);if(!hard||p.crash>1.4||p.bot&&a<.35)continue;p.sk=(p.sk||0)+p.v*dt;const h=-(at(RH,p.s)+p.psi+p.r.yaw);while(p.sk>.8){p.sk-=.8;for(const o of[-.845,.845]){v1.set(o,0,1.32).applyAxisAngle(Y,h).add(p.r.o.position);v1.y=p.r.o.position.y-at(RY,p.s)+at(RY,p.s-1.3)+.012;if(p==me||a>.4){SK.setMatrixAt(si=(si+1)%360,new T.Matrix4().compose(v1,q1.setFromEuler(new T.Euler(0,-at(RH,p.s)-p.psi,0)),v2.set(1,1,1)));SK.instanceMatrix.needsUpdate=true}
   if(a>.35||t<1.2){v1.y+=.3;if(rnd()<.62)puff(v1,rr(-1.6,1.6),rr(.4,1.8),rr(-1.6,1.6),rr(.5,1.25),1.25)}}}}
 if(Math.abs(me.n)>6.6&&me.v>10&&rnd()<dt*50){roadPos(me.s-1.6,me.n,v1);v1.y+=.2;puff(v1,rr(-2,2),rr(.6,2.2),rr(-2,2),1.1,1.3)}
 ptsT-=dt;if(ptsT<0)$('pts').style.opacity=0;flash=Math.max(0,flash-dt*1.6);
 let cn=0;for(const c of cars)if(c.m.visible)cn=Math.max(cn,1-Math.abs(c.s-me.s)/45);for(const b of bots)cn=Math.max(cn,.8-Math.abs(b.s-me.s)/40);if($('res').hidden)snd(me,me.crash>0?.8:Math.abs(me.sl)>.25?Math.abs(me.sl):0,Math.max(0,cn)*.5,dt)}
function one(p,dt){p.r.update(p,dt,clock);p.r.o.visible=!(p.cool>0&&p==me&&(clock*12|0)%3==0)}
function pose(dt){one(me,dt);for(const b of bots)one(b,dt);for(const k in peersR)one(peersR[k],dt)}

function camera(dt){const s=me.s,por=VH>VW;let fov,roll=0;
 if(mode=='menu'){const a=calm?.6:.62+Math.sin(clock*.16)*.42,R=por?8.6:6.6,h=at(RH,s);const c=me.r.o.position;const an=h+a;camP.set(c.x+Math.sin(an)*R,c.y+1.25+Math.sin(clock*.11)*.35,c.z-Math.cos(an)*R);camL.set(c.x,c.y+(por?-.75:.45),c.z);cam.position.copy(camP);if(!por){v1.set(Math.cos(an),0,Math.sin(an));camL.addScaledVector(v1,1.7)}cam.lookAt(camL);fov=por?56:44}
 else{const v=me.v,sp=clamp(v/70,0,1.1),back=(por?6.9:6.1)+sp*.7+(me.nit?.7:0)+(me.crash>0?1.5:0),hh=2.0-sp*.22;const k=camInit?1:1-Math.exp(-dt*10);camera.b=camInit?back:mix(camera.b,back,1-Math.exp(-dt*3));camera.y=camInit?0:mix(camera.y,me.sl*1.5+me.psi*2.5,1-Math.exp(-dt*4));
  roadPos(s-camera.b,me.n*.94-camera.y,v1);v1.y+=hh;roadPos(s+13,me.n*.6+at(RK,s+30)*110,v2);v2.y+=por?.0:.75;
  if(camInit){camP.copy(v1);camL.copy(v2)}else{camP.lerp(v1,1-Math.exp(-dt*26));camL.lerp(v2,1-Math.exp(-dt*16))}
  camInit=false;shake=Math.max(0,shake-dt*1.8);const q=(calm?0:.010*Math.min(1,v/60)+(Math.abs(me.n)>6.6?.035:0)+(me.nit?.012:0))+shake*.22;cam.position.copy(camP);cam.position.x+=Math.sin(clock*61)*q;cam.position.y+=Math.sin(clock*73)*q;cam.lookAt(camL);roll=-me.ln*(calm?.01:.045);cam.rotateZ(roll);camera.f=mix(camera.f||62,(por?68:56)+(calm?0:v*.20+(me.nit?7:0)),1-Math.exp(-dt*4));fov=camera.f}
 cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld();
 W.update(s,cam.position,mode=='menu'?260:25);const f=roadPos(s+(mode=='menu'?-8:27),0,v3),S=W.sun,g=104/S.shadow.mapSize.x;S.target.position.set(Math.round(f.x/g)*g,Math.round(f.y/g)*g,Math.round(f.z/g)*g);S.position.copy(S.target.position).addScaledVector(SUN,120);
 pC.uniforms.sp.value=calm||mode=='menu'?0:(clamp((me.v-24)/42,0,1)*.13+(me.nit?.05:0))*(me.crash>0?0:1);pC.uniforms.fl.value=flash}

// ---------- mabar
let lobby=null,room=null,off=null,ready=false,sendT=0;
const peerList=()=>room?[...room.peers()].filter(p=>p.kind=='viewer').sort((a,b)=>a.peer<b.peer?-1:1).slice(0,5):[];
const num=(x,a,b,d=0)=>typeof x=='number'&&isFinite(x)?clamp(x,a,b):d,nameOf=p=>String(p.presence.name||'Pemain').slice(0,14);
$('nm').value=store.get('name')||'';
function pub(x={}){if(room)room.presence({name:($('nm').value.trim()||'Pemain').slice(0,14),ready,col:myC,mod:myM,trk,run:mode=='race'?1:0,...x}).catch(()=>{})}
async function join(code){const m=$('lmsg');if(!lobby){m.textContent='Mabar belum tersambung. Muat ulang halaman, lalu coba lagi.';return}
 store.set('name',$('nm').value.trim());$('mk').disabled=$('jn').disabled=true;try{const r=await lobby.join('mobil-'+code.toLowerCase());await new Promise(f=>setTimeout(f,900));room=r;const o=r.peers().filter(p=>!p.sameTab&&p.kind=='viewer');if(o.length>=5){await r.leave();room=null;m.textContent='Ruang itu sudah penuh (5 orang).';return}
  const ot=o[0]?.presence.trk;if(TRACKS[ot]&&ot!=trk)await loadTrack(ot);ready=false;pub();$('ltr').textContent=TRK.name;off=r.onPeers(net,()=>{room=null;if(mode=='menu')showLob('Sambungan ruang terputus. Coba gabung lagi.')});$('code').textContent=code;$('l1').hidden=true;$('l2').hidden=false;$('rdy').textContent='Siap';net()}catch(e){m.textContent=e?.penuh?'Ruang itu sudah penuh (5 orang).':'Belum bisa masuk ruang. Coba lagi sebentar.'}finally{$('mk').disabled=$('jn').disabled=false}}
function net(){if(!room)return;const L=peerList();
 if(mode!='race'){const u=$('pl');u.textContent='';L.forEach(p=>{const i=num(p.presence.col,0,5)|0,l=document.createElement('li'),d=document.createElement('i'),b=document.createElement('b');d.style.background=COL[i];b.textContent=p.presence.run?'sedang balapan':p.presence.ready?'siap':'menunggu';l.append(d,nameOf(p)+(p.sameTab?' (kamu)':''),b);u.append(l)});
  rdyT(L);const go=L.length>1&&ready&&L.every(p=>p.presence.ready===true&&(!p.presence.run||num(p.presence.t,-9,9999,-9)<0));if(go){ready=true;start(false);pub({t:-3.2,s:me.s,n:me.n,v:0,fin:0,cr:0});return}}
 else if(!solo){const seen={};for(const p of L){if(p.sameTab)continue;const d=p.presence,k=p.peer;seen[k]=1;let q=peersR[k];if(!q){if(!d.run)continue;const used=Object.values(peersR).map(e=>e.i),idx=[1,2,3,4].find(j=>!used.includes(j));if(!idx)continue;q=peersR[k]=riderFor({...newP(0,num(d.col,0,5)|0,nameOf(p)),mod:num(d.mod,0,2)|0,i:idx,ts:num(d.s,0,LEN-5,sBase),tn:0,age:0},idx);q.s=q.ts}
   {const z=num(d.s,0,LEN-5,q.ts)+(d.cr||d.fin?0:num(d.v,0,90)*clamp(t-num(d.t,-9,9999,t),0,.7));if(d.t!==q.lt||!d.run){q.lt=d.t;q.ts=z;q.new=1}else q.new=0}q.tn=num(d.n,-8,8);q.psi=num(d.psi,-1,1);q.v=num(d.v,0,90);q.sl=num(d.sl,-1,1);q.ln=num(d.ln,-1,1);q.st=num(d.st,-1,1);q.br=!!d.br;q.nit=!!d.nit;q.fin=num(d.fin,0,9999);if(q.new)q.age=0;if(d.cr&&!q.crash){q.crash=1.6}else if(!d.cr)q.crash=0;else q.crash=num(d.cr,0,1.6)}
  for(const k in peersR)if(!seen[k]){peersR[k].r.o.visible=false;delete peersR[k]}if(!$('res').hidden)list()}}
function leave(){off?.();off=null;ready=false;if(room){room.leave().catch(()=>{});room=null}$('l1').hidden=false;$('l2').hidden=true}
function showLob(m){$('menu').hidden=$('res').hidden=true;$('lob').hidden=false;$('l1').hidden=!!room;$('l2').hidden=!room;if(m)$('lmsg').textContent=m}
$('solo').onclick=()=>{audio();start(true)};$('multi').onclick=()=>{audio();showLob()};$('back').onclick=()=>{leave();$('lob').hidden=true;$('menu').hidden=false};
$('mk').onclick=()=>join(Array.from({length:4},()=>'ABCDEFGHJKMNPRSTUVWXYZ'[Math.random()*22|0]).join(''));$('jn').onclick=()=>{const c=$('cd').value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length==4)join(c);else $('lmsg').textContent='Isi kode ruang, 4 huruf.'};
function rdyT(L=peerList()){const n=L.filter(p=>p.presence.ready===true).length;$('rdy').textContent=!ready?'Siap':L.length<2?'Menunggu teman masuk…':`Menunggu yang lain (${n} dari ${L.length} siap)`}
$('rdy').onclick=()=>{audio();ready=!ready;pub({t:-9});net()};
$('again').onclick=()=>{if(solo)start(true,tt);else{mode='menu';demo();ready=false;$('rdy').textContent='Siap';$('hud').hidden=$('quit').hidden=true;showLob();pub({t:-9,fin:0});net()}};$('home').onclick=toMenu;$('quit').onclick=toMenu;
(async()=>{try{lobby=await window.claude?.use?.('room')}catch(e){}})();

function loadTrack(id){return new Promise(ok=>{$('load').textContent='Menuju '+TRACKS[id].name+'…';$('load').hidden=false;setTimeout(()=>{try{W.dispose();setTrack(trk=id);store.set('trk',id);W=buildWorld(scene,ren);applyTrack();demo();sel()}catch(e){fail('Jalur gagal dimuat: '+e.message);throw e}$('load').hidden=true;ok()},60)})}
function applyTrack(){placeCars();for(const c of[...riders,gCar])c.refresh();PT.material.uniforms.c.value.set(...TRK.smoke);pC.uniforms.ex.value=TRK.ex;pC.uniforms.ti.value.set(...TRK.tint);const z=new T.Matrix4().makeScale(0,0,0);for(let i=0;i<360;i++)SK.setMatrixAt(i,z);SK.instanceMatrix.needsUpdate=true;const b=+store.get(bk());$('best').textContent=b?'Rekormu '+ft(b):'Belum ada rekor'}
// ---------- papan skor
let db=null,uid=null,bTrk='senja';(async()=>{try{const u=await window.claude?.use?.('user');uid=await u?.id?.();db=await window.claude?.use?.('db')}catch(e){}})();
let sending=0;async function sendScore(){const el=$('rb');el.textContent='';const id=TRK.id,time=+store.get(bk());if(!db||!uid){el.textContent='Rekor tersimpan di perangkat ini.';return}if(sending)return;sending=1;try{const ref=db.doc('skor/'+uid),sn=await ref.get(),d=sn.exists?{...sn.data()}:{};const ol=d[id]?.t;const nm=(store.get('name')||'Pemain').slice(0,14);if(!ol||time<ol-.001||d.n!=nm){d.n=nm;if(!ol||time<ol)d[id]={t:Math.round(time*1000)/1000,m:myM,c:myC};await ref.set(d)}const L=await board(id),i=L.findIndex(e=>e.me);if(i>=0)el.textContent=`Peringkat ${i+1} dari ${L.length} di papan skor`}catch(e){el.textContent=e?.code=='not_permitted'||/permi/i.test(e?.message||'')?'Rekor tersimpan di perangkat ini. Untuk masuk papan skor, minta pemilik game memberimu akses edit.':'Papan skor belum tersambung. Rekor tersimpan di perangkat ini.'}finally{sending=0}}
async function board(id){const q=await db.collection('skor').get();return q.docs.map(x=>{const d=x.data(),e=d?.[id];return e&&typeof e.t=='number'&&e.t>60&&e.t<3600?{n:String(d.n||'Pemain').slice(0,14),t:e.t,m:num(e.m,0,2)|0,c:num(e.c,0,5)|0,me:x.id==uid}:null}).filter(Boolean).sort((a,b)=>a.t-b.t)}
async function showBoard(id){bTrk=id;chips($('bt'),id,showBoard);const u=$('bl'),m=$('bm');u.textContent='';m.textContent='Memuat…';if(!db){m.textContent='Papan skor bersama belum aktif di alamat ini. Rekormu di perangkat ini: '+(+store.get(bk(id))?ft(+store.get(bk(id))):'belum ada')+'.';return}
 try{const L=await Promise.race([board(id),new Promise((_,f)=>setTimeout(()=>f(new Error('lama')),10000))]);if(bTrk!=id)return;m.textContent=L.length?'':'Belum ada yang mencatat waktu di jalur ini. Jadilah yang pertama.';L.slice(0,20).forEach((e,i)=>{const l=document.createElement('li'),d=document.createElement('i'),b=document.createElement('b'),k=document.createElement('small');d.style.background=COL[e.c];k.textContent=CAR.MOD[e.m].name;b.textContent=ft(e.t);l.append(`${i+1}`,d,e.n+(e.me?' (kamu)':''),k,b);u.append(l)})}catch(e){m.textContent='Papan skor belum bisa dimuat. Coba lagi sebentar.'}}
function chips(el,cur,fn){el.textContent='';for(const id in TRACKS){const b=document.createElement('button');b.textContent={senja:'Senja',hujan:'Hujan',malam:'Malam'}[id];b.setAttribute('aria-pressed',id==cur);b.onclick=()=>fn(id);el.append(b)}}
$('board').onclick=()=>{$('menu').hidden=true;$('bd').hidden=false;$('bn').value=store.get('name')||'';showBoard(trk)};$('bb').onclick=()=>{$('bd').hidden=true;$('menu').hidden=false};
$('bn').onchange=async()=>{const n=$('bn').value.trim().slice(0,14);store.set('name',n);$('nm').value=n;if(db&&uid)try{const r=db.doc('skor/'+uid),s=await r.get();if(s.exists){await r.set({...s.data(),n:n||'Pemain'});showBoard(bTrk)}}catch(e){}};
$('time1').onclick=()=>{audio();start(true,true)};const mv=d=>{myM=(myM+d+3)%3;store.set('mod',myM);me.mod=myM;riderFor(me,0);sel()};$('cp').onclick=()=>mv(-1);$('cn').onclick=()=>mv(1);
const sw=$('sw');COL.forEach((c,i)=>{const b=document.createElement('button');b.style.background=c;b.setAttribute('aria-label','Warna '+['merah','biru','kuning','hijau','putih','ungu'][i]);b.onclick=()=>{myC=i;store.set('col',i);sel();me.c=i;riderFor(me,0)};sw.append(b)});const sel=()=>{[...sw.children].forEach((b,i)=>b.setAttribute('aria-pressed',i==myC));{const m=CAR.MOD[myM];$('cname').textContent=m.name;$('cinfo').textContent=m.info;['Kencang','Lincah','Drift'].forEach((_,i)=>$('s'+i).style.width=m.st[i]*100+'%');chips($('tr'),trk,id=>id!=trk&&loadTrack(id))}};

// ---------- jalan
let prev=0,acc=0,slow=0,fast=0,run=true;
function frame(now){if(!run)return;requestAnimationFrame(frame);const raw=(now-prev)/1000;prev=now;const dt=Math.min(raw,.05);
 let k=Math.max(1,Math.ceil(dt/.0125));for(let i=0;i<k;i++)sim(dt/k);camera(dt);fx(dt);sparks(dt);hudT-=dt;if(mode=='race'&&hudT<0){hudT=.07;hud()}
 sendT-=dt;if(room&&mode=='race'&&!solo&&sendT<0){sendT=window.KELOK_WEB?.1:.07;const r=x=>Math.round(x*100)/100;pub({t:r(t),s:r(me.s),n:r(me.n),psi:r(me.psi),v:r(me.v),sl:r(me.sl),ln:r(me.ln),st:r(me.st),br:me.br?1:0,nit:me.nit?1:0,cr:r(Math.max(0,me.crash)),fin:r(me.fin)})}
 render();if(raw<.2){if(raw>.024)slow++;else slow=Math.max(0,slow-1);if(slow>40&&scale>.5){scale*=.85;slow=0;size()}}}
function boot(){try{W=buildWorld(scene,ren);buildCars();buildFx();buildSparks();for(let i=0;i<5;i++)riders.push(new CAR.Car(scene,COL[i]));gCar=new CAR.Car(scene,'#fff');gCar.ghost();gCar.o.visible=false;applyTrack();sel();size();addEventListener('resize',size);demo();sim(.016);camera(.016);render()}catch(e){fail('Game gagal dimuat: '+e.message);throw e}
 toMenu();$('load').hidden=true;if(window.KELOK_WEB){$('inv').onclick=async()=>{const u=location.origin+location.pathname+'?ruang='+$('code').textContent,b=$('inv');try{if(navigator.share&&lowEnd)await navigator.share({title:'Kelok Senja',text:'Ayo mabar! Kode ruang '+$('code').textContent,url:u});else{await navigator.clipboard.writeText(u);b.textContent='Tautan tersalin'}}catch(e){if(e.name!='AbortError')b.textContent=u}setTimeout(()=>b.textContent='Undang teman',4000)};const k=(new URLSearchParams(location.search).get('ruang')||'').toUpperCase();if(/^[A-Z0-9]{4}$/.test(k)){$('cd').value=k;showLob('Temanmu mengajak mabar. Isi nama, lalu tekan Gabung.')}}window.__g={sim,camera,render,fx,sparks,hud,loadTrack,get gCar(){return gCar},get ghost(){return ghost},start,get me(){return me},get bots(){return bots},cars,ren,inp,key,stop(){run=false},size,step,botAi,net,W,get t(){return t},scene,cam};if(!location.hash.includes('test'))requestAnimationFrame(n=>{prev=n;frame(n)})}
const go=()=>setTimeout(boot,30);if(document.fonts?.load)Promise.race([document.fonts.load('italic 800 40px "Barlow Condensed"'),new Promise(r=>setTimeout(r,2500))]).then(go,go);else go();
}

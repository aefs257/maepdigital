// Karakter HD: tubuh, kulit, rambut, dan baju dari aset MakeHuman (CC0), dirangka ulang untuk game ini
const MANUSIA=(()=>{
 const A={},NB=['hip','perut','dada','leher','kepala','bahuR','sikuR','tanganR','bahuL','sikuL','tanganL','pahaR','lututR','kakiR','pahaL','lututL','kakiL','jariR','ujungR','jariL','ujungL','selR','selL','rahang'],
 IND={perut:'hip',dada:'perut',leher:'dada',kepala:'leher',selR:'dada',selL:'dada',bahuR:'selR',sikuR:'bahuR',tanganR:'sikuR',jariR:'tanganR',ujungR:'jariR',bahuL:'selL',sikuL:'bahuL',tanganL:'sikuL',jariL:'tanganL',ujungL:'jariL',pahaR:'hip',lututR:'pahaR',kakiR:'lututR',pahaL:'hip',lututL:'pahaL',kakiL:'lututL',rahang:'kepala'},
 // arah tulang pada pose asal: dari sendi ini ke sendi berikutnya
 UJ={bahuR:'sikuR',sikuR:'tanganR',tanganR:'jariR',jariR:'ujungR',ujungR:'tipR',bahuL:'sikuL',sikuL:'tanganL',tanganL:'jariL',jariL:'ujungL',ujungL:'tipL',pahaR:'lututR',lututR:'kakiR',pahaL:'lututL',lututL:'kakiL'},DW=new V3(0,-1,0);
 const bin=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
 const skrip=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>no(new Error('gagal memuat '+u));document.head.append(s)});
 async function gambar(b,z,srgb){const o={premultiplyAlpha:'none',colorSpaceConversion:'none'};if(z){o.resizeWidth=o.resizeHeight=z;o.resizeQuality='high'}const im=await createImageBitmap(new Blob([bin(b)],{type:'image/webp'}),o);const t=new T.Texture(im);t.flipY=false;t.premultiplyAlpha=false;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t}
 async function muat(nm){if(A[nm])return A[nm];await skrip('orang-'+nm+'.js'+(window.KELOK_V||''));const D=ORANG_DATA[nm],h=D.h,b=bin(D.b).buffer,n=h.n;let o=0;const ambil=(K,c)=>{const a=new K(b,o,c);o+=c*K.BYTES_PER_ELEMENT;o+=(-o)&3;return a};
  const q=ambil(Uint16Array,n*4),P=new Float32Array(n*3);for(let i=0;i<n;i++)for(let k=0;k<3;k++)P[i*3+k]=q[i*4+k]/65535*h.sc[k]+h.mn[k];const nr=ambil(Int8Array,n*4),N=new Int8Array(n*3),RG=new Uint8Array(n);for(let i=0;i<n;i++){N[i*3]=nr[i*4];N[i*3+1]=nr[i*4+1];N[i*3+2]=nr[i*4+2];RG[i]=nr[i*4+3]}
  const uv=ambil(Uint16Array,n*2),si=ambil(Uint8Array,n*4),sw=ambil(Uint8Array,n*4),IX=h.idx.map(c=>ambil(Uint16Array,c)),mor={};for(const k in h.mor){const[c,m]=h.mor[k],i=ambil(Uint16Array,c),d=ambil(Int16Array,c*3),F=new Float32Array(n*3);for(let j=0;j<c;j++)for(let e=0;e<3;e++)F[i[j]*3+e]=d[j*3+e]/32767*m;mor[k]=F}
  const at={position:new T.BufferAttribute(P,3),normal:new T.BufferAttribute(N,3,true),uv:new T.BufferAttribute(uv,2,true),skinIndex:new T.BufferAttribute(si,4),skinWeight:new T.BufferAttribute(sw,4,true),reg:new T.BufferAttribute(RG,1)},MA=['merem','senyum','buka'].map(k=>new T.BufferAttribute(mor[k],3));
  const geo=IX.map(x=>{const g=new T.BufferGeometry;for(const k in at)g.setAttribute(k,at[k]);g.setIndex(new T.BufferAttribute(x,1));g.morphAttributes.position=MA;g.morphTargetsRelative=true;return g});
  const z=lowEnd&&h.A>1024?1024:0,[map,nor]=await Promise.all([gambar(D.c,z,true),gambar(D.k,lowEnd?h.A/2:0,false)]);delete ORANG_DATA[nm];
  // posisi mulut untuk ciuman: titik bibir terdepan
  let mz=0,my=0,c=0;for(let i=0;i<n;i++)if(RG[i]==0&&Math.abs(P[i*3])<.006&&Math.abs(mor.senyum[i*3])+Math.abs(mor.buka[i*3+1])>1e-4&&P[i*3+2]<h.J.kepala[2]-.05){const w=Math.abs(mor.buka[i*3+1])<.002?1:.3;if(P[i*3+2]<mz)mz=P[i*3+2]}
  return A[nm]={h,geo,map,nor,mor,P,RG}}
 function bahan(a,o){const m=new T.MeshStandardMaterial({map:a.map,normalMap:a.nor,roughness:.7,metalness:0,envMapIntensity:.55,side:T.DoubleSide,alphaTest:.12});m.alphaToCoverage=true;m.shadowSide=T.DoubleSide;m.userData.k='manusia';const c=x=>new T.Color(x),U=m.userData.U={tB:{value:c(o.baju||'#ffffff')},tC:{value:c(o.celana||'#ffffff')},tR:{value:c(o.rambut||'#ffffff')},tK:{value:c(o.kulit||'#ffffff')},tH:{value:c(o.kain||'#c9b49a')},lum:{value:o.baju?a.h.lum:0},sD:{value:SUN},lp:ORANG.lampu,dlm:ORANG.dalam};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float reg;varying float vG;varying vec3 vO,vWp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvG=reg;vO=position;').replace('#include <project_vertex>','#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
    varying float vG;varying vec3 vO,vWp;uniform vec3 tB,tC,tR,tK,tH,sD;uniform float lum,dlm;uniform vec4 lp[3];float kul,ram,mat_,kai,alf;
    float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}`)
   .replace('#include <map_fragment>',`#include <map_fragment>
    float g=floor(vG+.5);kul=step(g,.5);ram=1.-step(.5,abs(g-2.));mat_=1.-step(.5,abs(g-3.));kai=step(.5,abs(g-3.))*step(.5,g)*step(.5,abs(g-2.))*step(.5,abs(g-5.));float jau=fwidth(vO.y)*1000.;
    if(g>.5&&g<1.5&&lum>0.){float l=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(tB*clamp(l/(lum*lum*1.1+.004),.25,2.6),tB*(.35+l*1.5),.35);}else if(g>5.5&&g<6.5)diffuseColor.rgb*=tC;else if(g>6.5)diffuseColor.rgb=tH*(.55+diffuseColor.rgb);
    diffuseColor.rgb*=mix(vec3(1.),tR,ram)*mix(vec3(1.),tK,kul);
    if(kul>.5&&jau<1.6){float p=ns(vO.xy*1900.+vO.z*700.)*.6+ns(vO.zy*900.)*.4;diffuseColor.rgb*=1.+(p-.5)*.13*(1.-jau/1.6);diffuseColor.rgb*=1.+vec3(.05,-.03,-.03)*(ns(vO.xy*55.)-.5);}
    if(mat_>.5)diffuseColor.rgb*=.92;`)
   .replace('#include <alphatest_fragment>',`alf=1.;if(ram>.5||g>4.5&&g<5.5){float a=diffuseColor.a;alf=ram>.5?clamp((a-.34)/max(fwidth(a),.001)*.9+.5,0.,1.):clamp(a*1.15+(hs(gl_FragCoord.xy)-.5)*.2,0.,1.);}diffuseColor.a=1.;`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=kul>.5?.50+.10*ns(vO.xy*420.):ram>.5?.46:mat_>.5?.07:.86;if(vG>3.5&&vG<4.5)roughnessFactor=.55;')
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    if(jau<1.8){float f=1.-jau/1.8;if(kul>.5){vec2 q=vO.xy*1500.+vO.z*800.;normal=normalize(normal+(vec3(ns(q)-.5,ns(q+31.)-.5,0.))*.30*f);}else if(kai>.5&&vG<3.5||vG>5.5){vec2 q=vec2(atan(vO.x,vO.z)*150.,vO.y)*vec2(1.,900.);normal=normalize(normal+vec3(sin(q.x*6.28),sin(q.y*6.28),0.)*.09*f+vec3(ns(q*.4)-.5,ns(q*.4+9.)-.5,0.)*.10*f);}}
    if(mat_>.5)normal=normalize(mix(normal,normalize(vNormal)*(gl_FrontFacing?1.:-1.),1.));`)
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
    reflectedLight.indirectDiffuse*=1.-.58*dlm;reflectedLight.indirectSpecular*=1.-.4*dlm;
    {vec3 V=normalize(vViewPosition),L=normalize((viewMatrix*vec4(sD,0.)).xyz);float nl=dot(normal,L),nv=max(dot(normal,V),0.);vec3 sl=vec3(0.);
    #if NUM_DIR_LIGHTS>0
    sl=directionalLights[0].color;
    #endif
    if(kul>.5){float w=smoothstep(-.42,.30,nl)*(1.-smoothstep(.0,.55,nl));reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(.20,.045,.02)*w*sl*.32;reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.10,.03,.015)*pow(1.-nv,3.);}
    if(ram>.5){vec3 t=normalize((viewMatrix*vec4(vO.x*.8,-1.,(vO.z)*.6,0.)).xyz),H=normalize(L+V);float j=(ns(vec2(atan(vO.x,vO.z)*60.,vO.y*9.))-.5)*.35;float d=dot(normalize(t+normal*j),H),sp=pow(max(0.,1.-d*d),46.);reflectedLight.directSpecular+=sl*(diffuseColor.rgb*.9+.012)*sp*smoothstep(-.1,.4,nl)*.55;}
    if(kai>.5)reflectedLight.indirectDiffuse+=diffuseColor.rgb*pow(1.-nv,3.)*.25;
    for(int i=0;i<3;i++){vec3 d=lp[i].xyz-vWp;float r=dot(d,d);vec3 l=normalize((viewMatrix*vec4(d,0.)).xyz);float k=lp[i].w/(1.+r*.55);reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.,.80,.58)*k*(max(dot(normal,l),0.)*.8+.2);reflectedLight.directSpecular+=vec3(1.,.80,.58)*k*pow(max(dot(normal,normalize(l+V)),0.),mat_>.5?180.:22.)*(mat_>.5?1.2:kul>.5?.07:.02);}}`)
   .replace('#include <dithering_fragment>','#include <dithering_fragment>\nif(alf<.04)discard;gl_FragColor.a=alf;')};return m}
 class Manusia extends ORANG.Orang{
  constructor(scene,o){super(null,o);const a=A[o.model],J=a.h.J,g=this.g=new T.Group,ms=this.m=new T.SkinnedMesh(a.geo[0],bahan(a,o)),B=this.B={},V=n=>new V3(...J[n]),wq={},wp={};this.a=a;
   for(const n of NB){B[n]=new T.Bone;B[n].name=n;wp[n]=V(n);wq[n]=UJ[n]?new T.Quaternion().setFromUnitVectors(DW,V(UJ[n]).sub(wp[n]).normalize()):new T.Quaternion}
   for(const n of['selR','selL'])wq[n].identity();this.rp={};
   for(const n of NB){const p=IND[n],b=B[n];if(!p){b.position.copy(wp[n]);ms.add(b);continue}const iq=wq[p].clone().invert();b.position.copy(wp[n]).sub(wp[p]).applyQuaternion(iq);b.quaternion.copy(iq).multiply(wq[n]);B[p].add(b)}
   ms.updateMatrixWorld(true);ms.bind(new T.Skeleton(NB.map(n=>B[n])));ms.castShadow=ms.receiveShadow=true;ms.frustumCulled=false;ms.morphTargetInfluences=[0,0,0];g.add(ms);g.scale.setScalar(o.tinggi||1);scene.add(g);
   this.hy=J.hip[1];this.l1=V('bahuR').distanceTo(V('sikuR'));this.l2=V('sikuR').distanceTo(V('tanganR'));this.mt=new V3(...(a.mt||(a.mt=mulut(a))));this.genggam=.35;this.sny=.25;this.lv=0}
  pose(T0,dt,k){super.pose(T0,dt,k);const B=this.B,d=this.D,G=this.genggam;for(const[n,s]of[['R',-1],['L',1]]){B['jari'+n].rotation.set(0,0,s*(.18+G*.75));B['ujung'+n].rotation.set(0,0,s*(.22+G*.9));const a=n=='R'?d.aRz:d.aLz,f=n=='R'?d.aRx:d.aLx;B['sel'+n].rotation.set(0,0,(n=='R'?1:-1)*(clamp((a-.6)*.22,0,.4)+clamp((f-1.2)*.16,0,.3)))}const mi=this.m.morphTargetInfluences;mi[1]=mix(mi[1],this.sny,1-Math.exp(-dt*4));mi[2]=mix(mi[2],this.bicara>0?.35+.35*Math.sin(performance.now()*.017):0,1-Math.exp(-dt*16));if(this.bicara>0)this.bicara-=dt}
  kedip(m,dt){const i=this.m.morphTargetInfluences;i[0]=mix(i[0],m,1-Math.exp(-dt*(this.merem?7:38)))}
  detail(d){const G=this.a.geo,h=G.length,k=d<9?0:d<(GK>1?26:16)?1:2,g=G[Math.min(h-1,k)];if(this.m.geometry!=g)this.m.geometry=g}}
 // bibir: titik kulit paling depan di antara hidung dan dagu yang ikut bergerak saat mulut dibuka
 function mulut(a){const{P,mor,h}=a,J=h.J;let y0=0,c=0,z=0;for(let i=0;i<h.n;i++){const d=mor.buka[i*3+1];if(a.RG[i]==0&&Math.abs(P[i*3])<.012&&d<-.0012){if(P[i*3+2]<z)z=P[i*3+2]}}let ym=-9;for(let i=0;i<h.n;i++)if(a.RG[i]==0&&Math.abs(P[i*3])<.012&&mor.buka[i*3+1]<-.0012&&P[i*3+2]<z+.012)ym=Math.max(ym,P[i*3+1]);return[0,ym+.002-J.kepala[1],z-J.kepala[2]]}
 return{A,muat,Manusia}})();

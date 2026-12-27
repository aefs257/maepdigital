// Mobil sport orisinal: bodi dibentuk dari penampang melintang, detail dilukis di shader
const CAR=(()=>{
 const cr=(a,b,c,d,t)=>.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
 function key(K,z){let i=0;while(i<K.length-2&&z>K[i+1][0])i++;const t=clamp((z-K[i][0])/(K[i+1][0]-K[i][0]),0,1),a=K[Math.max(0,i-1)],b=K[i],c=K[i+1],d=K[Math.min(K.length-1,i+2)];return b.map((_,k)=>cr(a[k],b[k],c[k],d[k],t))}
 // z, setengah lebar, bawah, bahu, atas, cekung tengah
 const BK0=[[-2.24,.66,.30,.47,.52,.0],[-2.16,.82,.22,.52,.585,.0],[-1.95,.92,.17,.60,.67,.0],[-1.36,.985,.16,.74,.79,-.05],[-.85,.95,.16,.765,.84,-.01],[-.2,.925,.16,.79,.88,.01],[.5,.945,.16,.83,.91,.02],[1.05,.99,.165,.885,.94,.0],[1.4,1.005,.18,.90,.955,-.01],[1.85,.965,.24,.89,.96,.0],[2.12,.91,.34,.86,.965,.0],[2.2,.86,.40,.82,.94,.0]];
 // z, atap, setengah lebar atap
 const CK0=[[-.98,.80,.50],[-.75,.90,.54],[-.35,1.10,.56],[.05,1.225,.55],[.4,1.255,.53],[.8,1.225,.50],[1.25,1.10,.46],[1.7,.95,.42],[1.95,.90,.40]];
 const MOD=[
  {name:'Rajawali',info:'Paling kencang di jalan lurus',st:[.95,.70,.65],vt:63.5,acc:12.5,grip:15.6,dg:6.5,nf:1,BK:BK0,CK:CK0,g:[.04,1.02,.86,1.55,1,-.60,.43,-.93],stripe:1,F:0,R:0,w:0,m:[-.47,.985],rim:0,nada:1},
  {name:'Cerpelai',info:'Lincah dan cepat berakselerasi',st:[.62,.95,.60],vt:60,acc:14.6,grip:17.4,dg:5.5,nf:1,g:[-.16,1.62,1.52,2.02,0,-.60,.43,-.93],stripe:0,F:3,R:2,w:1,m:[-.47,.985],rim:1,nada:1.12,
   BK:BK0.map(([z,w,b,s,t,c])=>[z,w*.975,b,s+.035*sstep(-2.1,-1.2,z)+.05*sstep(1,2,z),t+.075*sstep(-2.1,-1,z)+.05*sstep(1,2,z),c]),
   CK:[[-1.12,.86,.56],[-.88,.98,.60],[-.45,1.24,.62],[-.1,1.36,.61],[.4,1.41,.60],[1.1,1.395,.585],[1.55,1.33,.56],[1.9,1.12,.55],[2.08,.96,.54]]},
  {name:'Banteng',info:'Jago drift, nitro cepat penuh',st:[.78,.72,.98],vt:61.5,acc:13,grip:15.2,dg:9.5,nf:1.7,g:[.20,1.30,1.12,1.86,0,-.40,.55,-.93],stripe:2,F:3,R:3,w:2,m:[-.30,1.02],rim:0,nada:.80,
   BK:BK0.map(([z,w,b,s,t,c])=>[z,w*1.0,b,s+.07*sstep(-2.25,-1.9,z),t+.085*sstep(-2.25,-1.9,z)-.02*sstep(1.6,2.2,z),c*.4]),
   CK:[[-.68,.90,.58],[-.42,1.0,.60],[-.02,1.19,.60],[.32,1.285,.58],[.8,1.29,.56],[1.2,1.21,.53],[1.65,1.06,.50],[2.02,.95,.48]]},
  {name:'Elang',info:'Rendah, kencang, mesin tengah',st:[.97,.82,.55],vt:64,acc:13.2,grip:16.2,dg:5.8,nf:.9,g:[-.34,.86,.40,1.30,1,-.92,.10,-1.25],stripe:0,F:2,R:1,w:3,m:[-.82,.95],rim:2,nada:1.30,
   BK:[[-2.24,.70,.24,.42,.47,0],[-2.16,.86,.19,.48,.54,0],[-1.95,.95,.16,.585,.625,0],[-1.36,.995,.155,.725,.765,-.07],[-.85,.95,.155,.735,.80,-.02],[-.2,.915,.155,.80,.88,0],[.4,.955,.155,.875,.95,.01],[1.0,1.02,.16,.93,.985,.0],[1.4,1.035,.18,.94,.995,-.01],[1.85,.995,.25,.92,.985,0],[2.12,.93,.36,.88,.965,0],[2.2,.88,.42,.84,.94,0]],
   CK:[[-1.34,.77,.50],[-1.08,.87,.56],[-.64,1.065,.58],[-.22,1.165,.56],[.14,1.175,.53],[.6,1.13,.47],[1.1,1.055,.40],[1.6,1.0,.33]]},
  {name:'Komodo',info:'Tercepat, tapi berat saat belok',st:[1,.55,.62],vt:66,acc:12,grip:14.8,dg:6.8,nf:1.1,g:[-.10,1.0,.72,1.66,0,-.72,.32,-1.08],stripe:2,F:1,R:0,w:4,m:[-.62,.985],rim:2,nada:.88,
   BK:[[-2.24,.78,.28,.50,.56,0],[-2.16,.90,.21,.56,.63,0],[-1.95,.98,.165,.66,.71,0],[-1.36,1.03,.16,.785,.83,-.02],[-.85,.985,.16,.79,.865,.01],[-.2,.95,.16,.81,.89,.02],[.5,.975,.16,.855,.93,.03],[1.05,1.035,.165,.92,.975,.02],[1.4,1.05,.18,.93,.985,.01],[1.85,1.0,.25,.90,.965,0],[2.12,.93,.35,.86,.945,0],[2.2,.86,.42,.82,.92,0]],
   CK:[[-1.14,.84,.52],[-.9,.94,.58],[-.48,1.13,.60],[-.04,1.225,.58],[.32,1.235,.55],[.78,1.18,.50],[1.28,1.075,.42],[1.76,.98,.34],[2.04,.94,.28]]},
  {name:'Pelanduk',info:'Ringan, jagonya tikungan',st:[.56,1,.80],vt:59.2,acc:14,grip:17.8,dg:7.6,nf:1.3,g:[.02,1.12,.92,1.62,0,-.58,.43,-.96],stripe:1,F:3,R:1,w:3,m:[-.44,1.0],rim:1,nada:1.18,
   BK:BK0.map(([z,w,b,s,t,c])=>[z,w*.945,b+.01,s+.015,t+.03*sstep(-2.1,-1.2,z)-.01*sstep(1.2,2,z),c*.6]),
   CK:[[-1.0,.85,.50],[-.75,.95,.55],[-.36,1.18,.565],[.02,1.30,.55],[.4,1.325,.53],[.85,1.275,.51],[1.3,1.14,.48],[1.75,.98,.46],[1.95,.93,.45]]},
  {name:'Harimau',info:'Sedan balap serba seimbang',st:[.80,.82,.80],vt:62,acc:13.4,grip:16.3,dg:7.4,nf:1.2,g:[-.02,1.44,1.12,1.74,0,-.62,.43,-.95],stripe:0,F:1,R:2,w:3,m:[-.52,1.05],rim:0,nada:.95,
   BK:BK0.map(([z,w,b,s,t,c])=>[z,w*.985,b,s+.055*sstep(-2.25,-1.9,z),t+.065*sstep(-2.25,-1.9,z)+.02*sstep(1.4,2,z),c*.4+.01]),
   CK:[[-.98,.89,.56],[-.72,1.01,.60],[-.32,1.235,.61],[.05,1.35,.60],[.5,1.39,.585],[1.0,1.36,.565],[1.4,1.215,.54],[1.72,1.05,.53],[1.92,.99,.53]]},
  {name:'Badak',info:'Kokoh, tetap kencang di tanah',st:[.66,.70,.70],vt:60.2,acc:14.2,grip:15.6,dg:7,nf:1.2,off:1,g:[-.10,1.95,1.66,2.10,0,-.70,.43,-1.05],stripe:2,F:0,R:3,w:5,m:[-.62,1.22],rim:1,nada:.74,
   BK:BK0.map(([z,w,b,s,t,c])=>[z,w*1.01,b+.05,s+.15*sstep(-2.3,-1.95,z)+.03,t+.19*sstep(-2.3,-1.95,z)+.04,c*.3+.01]),
   CK:[[-1.08,1.02,.60],[-.86,1.13,.64],[-.46,1.42,.655],[-.06,1.565,.64],[.5,1.625,.63],[1.2,1.61,.615],[1.72,1.53,.60],[2.0,1.26,.60],[2.12,1.12,.60]]}];
 MOD.forEach((m,i)=>m.i=i);
 function loft(z0,z1,NZ,NU,prof,flag,cap){const p=[],u=[],ix=[],C=2*NU+1;for(let i=0;i<=NZ;i++){const z=mix(z0,z1,i/NZ),cv=new T.CatmullRomCurve3(prof(z),false,'catmullrom',.5);const pt=cv.getPoints(NU);for(let j=0;j<C;j++){const q=pt[NU-Math.abs(j-NU)];const s=j<NU?-1:1;p.push(q.x*s,q.y,q.z);u.push((NU-Math.abs(j-NU))/NU,flag)}}
  for(let i=0;i<NZ;i++)for(let j=0;j<C-1;j++){const a=i*C+j,b=a+1,c=a+C,d=c+1;ix.push(a,c,b,b,c,d)}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();const L=[paint(g,'#fff')];
  if(cap)for(const[i,nz]of[[0,-1],[NZ,1]]){const b=i*C*3,q=[],n=[],uu=[];let cy=0;for(let j=0;j<C;j++)cy+=p[b+j*3+1]/C;const P=j=>[p[b+j*3],p[b+j*3+1],p[b+j*3+2]];for(let j=0;j<C;j++){const A=P(j),B=P((j+1)%C),M=[0,cy,A[2]];q.push(...(nz<0?[...A,...B,...M]:[...B,...A,...M]));for(let k=0;k<3;k++){n.push(0,.12,nz);uu.push(.5,0)}}const c=new T.BufferGeometry;c.setAttribute('position',new T.Float32BufferAttribute(q,3));c.setAttribute('normal',new T.Float32BufferAttribute(n,3));c.setAttribute('uv',new T.Float32BufferAttribute(uu,2));L.push(paint(c,'#fff'))}
  return L}
 const V=(x,y,z)=>new V3(x,y,z);
 const bodyG=({BK,CK})=>{const body=loft(-2.24,2.2,lowEnd?64:100,lowEnd?18:26,z=>{const[,w,b,s,t,c]=key(BK,z);return[V(w*.86,b,z),V(w*.965,b+.05,z),V(w*.985,mix(b,s,.42),z),V(w,mix(b,s,.8),z),V(w*.965,s,z),V(w*.84,t,z),V(w*.55,t+c*.7+.008,z),V(w*.25,t+c+.014,z),V(0,t+c+.016,z)]},0,true);
  const cab=loft(CK[0][0],CK[CK.length-1][0],lowEnd?36:56,lowEnd?14:20,z=>{const[,r,w]=key(CK,z);const e=clamp((r-CK[0][1])/.2,0,1),bw=mix(.60,.80,e);return[V(bw,.78,z),V(mix(bw,w,.18),mix(.80,r,.35),z),V(mix(bw,w,.62),mix(.80,r,.74),z),V(w,r-.035*e,z),V(w*.62,r-.004,z),V(0,r+.012*e,z)]},1);
  return merge([...body,...cab])};
 // roda
 const tireG=()=>{const pr=[[.235,-.115],[.30,-.125],[.332,-.118],[.342,-.09],[.342,.09],[.332,.118],[.30,.125],[.235,.115]].map(a=>new T.Vector2(...a));return new T.LatheGeometry(pr,36).rotateZ(-PI/2)};
 const rimG=v=>{const L=[];const pr=[[.24,-.11],[.246,.10],[.232,.118],[.222,.10],[.215,-.05]].map(a=>new T.Vector2(...a));L.push(paint(new T.LatheGeometry(pr,36).rotateZ(-PI/2),'#c9ccd2'));
  const jr=v==1?[10,[0],.030]:v==2?[7,[0],.062]:[5,[-.13,.13],.032],wr=v==2?'#55585e':v==1?'#c9a65a':'#dfe2e6';for(let i=0;i<jr[0];i++)for(const o of jr[1]){const a=i*2*PI/jr[0]+o;L.push(box(.028,.205,jr[2],wr,.088,Math.cos(a)*.128,Math.sin(a)*.128,a,0,-.07))}
  L.push(cyl(.048,.055,.05,14,'#aeb2b8',.09,0,0,0,0,PI/2),cyl(.022,.022,.02,10,'#e23a22',.118,0,0,0,0,PI/2));return merge(L)};
 const discG=()=>merge([cyl(.175,.175,.022,28,'#8f8a86',.035,0,0,0,0,PI/2),cyl(.21,.21,.02,24,'#141416',-.06,0,0,0,0,PI/2)]);
 const trimG=X=>{const mo=X.w,[mz,my]=X.m;const L=[box(1.62,.05,3.9,'#0c0c0e',0,.185,0),box(1.5,.02,.34,'#0c0c0e',0,.19,-2.12),box(.42,.12,.012,'#f2efe6',0,.56,2.222),box(.30,.07,.014,'#22201f',0,.56,2.224)];
  for(let i=0;i<5;i++)L.push(box(.018,.13,.32,'#141416',-.42+i*.21,.30,2.04));
  for(const s of[-1,1]){L.push(cyl(.05,.05,.16,16,'#8c8f94',s*.30,.40,2.19,PI/2),cyl(.041,.041,.02,14,'#050505',s*.30,.40,2.272,PI/2),box(.03,.02,.10,'#141416',s*.80,my-.02,mz+.01),
   ...(mo?[]:[box(.035,.15,.06,'#141416',s*.52,1.02,1.93,-.25)]))}
  if(X.w==5)for(const s of[-1,1])L.push(box(.04,.05,1.9,'#1a1a1c',s*.47,1.615,.60),...[-.2,1.35].map(z=>box(.05,.12,.08,'#1a1a1c',s*.47,1.57,z)));if(X.w==5)L.push(box(1.7,.12,.10,'#1a1a1c',0,.30,-2.2),box(1.86,.06,1.5,'#1a1a1c',0,.25,0));
  if(X.w==3)L.push(box(1.5,.02,.12,'#121214',0,X.i==6?1.035:.985,2.10,-.18));
  return merge(L)};
 const wingG=X=>{const k=X.w,[mz,my]=X.m;const sh=new T.Shape;sh.moveTo(-.15,0);sh.quadraticCurveTo(-.08,.035,.15,.05);sh.quadraticCurveTo(0,.005,-.15,0);const g=new T.ExtrudeGeometry(sh,{depth:1.62,bevelEnabled:false,curveSegments:8}).rotateY(-PI/2).translate(.81,1.09,1.99);if(k==1)g.scale(.76,.8,.9).translate(0,.52,.12);if(k==2)g.scale(1.02,.7,1).translate(0,.225,.05);if(k==4)g.scale(1.14,1,1.35).translate(0,.03,-.72);if(k==5)g.scale(.80,.8,.9).translate(0,.76,.22);const L=k==3?[]:[paint(g,'#fff')];if(k==4)for(const s of[-1,1])L.push(box(.05,.16,.22,'#fff',s*.55,1.03,1.98));if(X.i==3)for(const s of[-1,1])L.push(box(.05,.05,.9,'#fff',s*.62,1.02,1.45,-.02));if(k==2)L.push(box(.50,.10,.66,'#fff',0,.905,-1.22,.07));for(const s of[-1,1]){if(!k)L.push(box(.016,.13,.33,'#fff',s*.815,1.10,1.99));const m=paint(new T.SphereGeometry(1,16,12),'#fff',MX(s*.93,my,mz,0,s*.15,0,.105,.062,.075));L.push(m)}const o=merge(L);const u=o.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,0,2);return o};
 let G=null;const M={};
 function init(){const malas=f=>{const a=[];return i=>a[i]??=f(MOD[i])};G={b:malas(bodyG),t:tireG(),r:[0,1,2].map(rimG),d:discG(),tr:malas(trimG),w:malas(wingG)};
  M.t=new T.MeshStandardMaterial({color:'#17171a',roughness:.88,envMapIntensity:.4});M.r=new T.MeshStandardMaterial({vertexColors:true,metalness:.85,roughness:.26,envMapIntensity:1.5});M.d=new T.MeshStandardMaterial({vertexColors:true,metalness:.5,roughness:.45});M.tr=new T.MeshStandardMaterial({vertexColors:true,metalness:.2,roughness:.45,envMapIntensity:.7});M.cal=new T.MeshStandardMaterial({color:'#d92f1c',roughness:.4});M.in=new T.MeshBasicMaterial({color:0x040404,side:T.BackSide,fog:false});
  for(const k of['t','r','d','tr','cal','in'])noBlur(M[k]);
  M.ao=new T.MeshBasicMaterial({map:tex(64,128,(g,w,h)=>{const d=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=Math.max(0,Math.abs(x/w-.5)*2-.62)/.38,b=Math.max(0,Math.abs(y/h-.5)*2-.74)/.26,k=clamp(1-Math.hypot(a,b),0,1);d.data[(y*w+x)*4+3]=k*k*(3-2*k)*225}g.putImageData(d,0,0)}),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3});
  M.gl=new T.MeshBasicMaterial({map:tex(64,128,(g,w,h)=>{const d=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=Math.exp(-Math.pow((Math.abs(x/w-.5)-.24)*8,2)),b=Math.pow(1-y/h,1.6)*Math.min(1,y/6);const i=(y*w+x)*4,v=a*b*255;d.data[i]=v;d.data[i+1]=v*.05;d.data[i+2]=v*.03;d.data[i+3]=255}g.putImageData(d,0,0)}),color:new T.Color(.26,.26,.26),transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-4});
  M.fl=new T.MeshBasicMaterial({color:new T.Color(.35,1.1,3.6),transparent:true,opacity:.75,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,depthWrite:false,fog:false})}
 const noBlur=m=>{const f=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{f.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','gl_FragColor.a=0.;')};m.userData.k=(m.userData.k||'x')+'nb';return m};
 function paintMat(c){const m=new T.MeshPhysicalMaterial({color:c,metalness:.42,roughness:.36,clearcoat:1,clearcoatRoughness:.035,envMapIntensity:1.25});m.userData={br:{value:0},st:{value:new T.Color('#f7f1e4')},g:{value:[0,1,1,1,1,-.6,.43,-.93]},fr:{value:new T.Vector2},sp:{value:1},L:{value:0},k:'cat'};
  m.onBeforeCompile=s=>{s.uniforms.uB=m.userData.br;s.uniforms.uS=m.userData.st;s.uniforms.uG=m.userData.g;s.uniforms.uF=m.userData.fr;s.uniforms.uSp=m.userData.sp;s.uniforms.uL=m.userData.L;
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 cP;varying vec2 cU;').replace('#include <begin_vertex>','#include <begin_vertex>\ncP=position;cU=uv;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
    varying vec3 cP;varying vec2 cU;uniform float uB,uSp,uL,uG[8];uniform vec2 uF;uniform vec3 uS;float kG,kB;vec3 kE;
    float S(float a,float b,float x){float w=fwidth(x)*.75+1e-5;return smoothstep(a-w,a+w,x)*(1.-smoothstep(b-w,b+w,x));}
    float Ln(float x,float w){float f=fwidth(x);return (1.-smoothstep(w,w+f*1.2,abs(x)))*min(1.,w*2./(f+1e-5)+.25);}`)
   .replace('#include <color_fragment>',`#include <color_fragment>
    kG=0.;kB=0.;kE=vec3(0.);float ax=abs(cP.x),y=cP.y,z=cP.z;
    if(cU.y<.5){
     if(ax>.45&&(length(vec2(y-.342,z+1.36))<.392||length(vec2(y-.342,z-1.32))<.398))discard;
     float side=step(.5,1.)*smoothstep(.80,.84,ax);
     float st=(uSp>1.5?S(-1.,.34,ax):S(.10,.27,ax))*min(uSp,1.)*step(.6,cU.x);diffuseColor.rgb=mix(diffuseColor.rgb,uS,st*step(-2.2,z));
     kB=max(kB,1.-smoothstep(.215,.225,y+max(0.,z-1.7)*-.35));
     if(z<-1.7){ // muka
      float gr=S(.255,.425-.10*ax*ax,y)*S(-1.,.60,ax)*step(z,-1.98);float mesh=step(.35,fract(cP.x*26.+floor(y*40.)*.5))*step(.3,fract(y*40.));
      float sc=S(.25,.45,y)*S(.665,.80+(y-.35)*.2,ax)*step(z,-1.9);kB=max(kB,max(gr,sc));diffuseColor.rgb*=1.;
      float hl,led,dot3=0.;
      if(uF.x<.5){hl=S(.505+(ax-.45)*.13,.592+(ax-.45)*.16,y)*S(.47,.855,ax);led=S(.522+(ax-.45)*.13,.540+(ax-.45)*.14,y)*S(.50,.84,ax);dot3=hl*(1.-smoothstep(.028,.034,length(vec2(mod(ax-.55,.1)-.05,y-.572-(ax-.45)*.15))))*S(.55,.85,ax);}
      else if(uF.x<1.5){hl=S(.505,.575,y)*S(-1.,.86,ax);led=S(.548,.562,y)*S(-1.,.84,ax);dot3=hl*S(.50,.80,ax)*step(.34,fract(ax*17.))*S(.512,.538,y);}
      else if(uF.x<2.5){hl=S(.44+(ax-.6)*.55,.505+(ax-.6)*.55,y)*S(.56,.86,ax);led=S(.482+(ax-.6)*.55,.497+(ax-.6)*.55,y)*S(.58,.85,ax);dot3=S(.40,.52,y)*S(.60,.618,ax)*.9;}
      else{hl=S(.500,.592,y)*max(S(.46,.61,ax),S(.64,.79,ax));vec2 lq=vec2(min(abs(ax-.535),abs(ax-.715)),y-.546);float bx=max(abs(lq.x)-.045,abs(lq.y)-.026);led=(1.-smoothstep(.004,.009,abs(bx)));dot3=0.;}
      float mk=step(z,-1.80);kG=max(kG,hl*mk);kE+=vec3(7.,6.6,5.8)*max(led,dot3*.8)*mk;}
     if(z>1.9){float tl=uF.y<.5?S(.735,.785,y)*S(-1.,.84,ax):uF.y<1.5?max(S(.772,.796,y),S(.706,.730,y))*S(.34,.84,ax):uF.y<2.5?S(.700,.806,y)*step(.24,fract((ax-.40)/.155))*S(.40,.85,ax):max(S(.69,.82,y)*S(.755,.84,ax),S(.780,.806,y)*S(.30,.84,ax));tl*=step(2.13,z);float pn=S(.665,.845,y)*S(-1.,.87,ax)*step(2.13,z);kB=max(kB,pn);kE+=vec3(5.,.16,.06)*tl*(.55+uB*2.2);kE+=vec3(1.2,.03,.01)*uB*pn*.4;kB=max(kB,1.-smoothstep(.43,.44,y)+0.);}
     float ln=0.;if(cU.x<.62){ln=max(ln,Ln(z+.62+(y-.5)*.12,.0045)*S(.24,.80,y));ln=max(ln,Ln(z-.60-(y-.5)*.18,.0045)*S(.24,.86,y));ln=max(ln,Ln(y-.245,.004)*S(-.62,.6,z));
      float in1=S(.44,.70,y)*S(.70+(y-.44)*.45,.90+(y-.44)*.28,z);kB=max(kB,in1);float hd=S(.70,.722,y)*S(.36,.52,z);kB=max(kB,hd*.8);
      float v1=S(.46,.62,y)*S(-.92+(y-.46)*.3,-.80+(y-.46)*.3,z);kB=max(kB,v1*step(.35,fract((y)*26.)));}
     else{ln=max(ln,Ln(ax-.70-(z+1.4)*-.05,.0045)*S(-1.95,-.95,z));ln=max(ln,Ln(z+1.95+ax*ax*.12,.0045)*S(-1.,.72,ax));ln=max(ln,Ln(ax-.62,.0045)*S(1.55,2.12,z));float hv=S(.34,.52,ax)*S(-1.32+(ax-.34)*.5,-1.12+(ax-.34)*.5,z);kB=max(kB,hv*step(.4,fract(z*24.)));}
     kB=max(kB,ln);
    }else if(cU.y<1.5){float u=cU.x;
     float ws=step(z,uG[0])*S(.50,2.,u)*step(uG[7],z);float a=S(.10,.46,u)*S(uG[5],uG[1]-.4*u,z)*(1.-S(uG[6]-.03,uG[6]+.025,z))*(1.-S(1.12,1.17,z));float rw=S(.53,2.,u)*S(uG[2],uG[3],z);
     kG=max(max(ws,a),rw);float lv=rw*step(.72,fract(z*9.))*step(1.0,z)*uG[4];kB=max(kB,lv);kG*=1.-lv;
     float st=(uSp>1.5?S(-1.,.34,ax):S(.10,.27,ax))*min(uSp,1.)*step(.6,u)*(1.-kG);diffuseColor.rgb=mix(diffuseColor.rgb,uS,st);
    }else{kB=step(1.07,y)*step(.5,ax)*step(1.6,z)*uG[4];}
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.014,.017),max(kG,kB));`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(roughness,.06,kG),.5,kB);').replace('#include <metalnessmap_fragment>','float metalnessFactor=metalness*(1.-max(kG,kB));')
   .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=kE+diffuseColor.rgb*vec3(1.5,1.,.55)*uL*clamp((vec4(normal,0.)*viewMatrix).y*.8+.25,0.,1.);').replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.clearcoat*=1.-kB*.75;')};
  return noBlur(m)}
 class Car{
  constructor(scene,c){if(!G)init();const o=this.o=new T.Group;o.rotation.order='YXZ';this.b=new T.Group;o.add(this.b);this.m=paintMat(c);const add=(p,g,m,sh=true)=>{const x=new T.Mesh(g,m);x.castShadow=sh;x.receiveShadow=sh;p.add(x);return x};
   this.mb=add(this.b,G.b(0),this.m);this.mw=add(this.b,G.w(0),this.m);this.mt=add(this.b,G.tr(0),M.tr);
   this.gl=add(o,new T.PlaneGeometry(2.1,7).rotateX(-PI/2),M.gl,false);this.gl.position.set(0,.05,5.4);this.gl.renderOrder=3;
   for(const z of[-1.36,1.32])for(const s of[-1,1]){const w=add(this.b,new T.CylinderGeometry(.40,.40,.46,20,1).rotateZ(PI/2),M.in,false);w.position.set(s*.70,.342,z)}
   const ao=add(o,new T.PlaneGeometry(2.7,5.5).rotateX(-PI/2),M.ao,false);ao.position.y=.02;ao.renderOrder=2;
   this.w=[];for(const z of[-1.36,1.32])for(const s of[-1,1]){const h=new T.Group;h.position.set(s*.845,.342,z);const sp=new T.Group;add(sp,G.t,M.t);const r=add(sp,G.r[0],M.r);this.rm=(this.rm||[]);this.rm.push(r);const d=add(sp,G.d,M.d,false);if(s<0){r.rotation.y=PI;d.rotation.y=PI}const cl=add(h,new T.BoxGeometry(.05,.15,.07),M.cal,false);cl.position.set(s*.05,.06,.13);h.add(sp);o.add(h);this.w.push({h,sp,f:z<0,s})}
   this.bm=[-1,1].map(s=>{const q=add(this.b,M.bmG||(M.bmG=new T.ConeGeometry(1.7,11,18,1,true).rotateX(PI/2).translate(0,0,-5.5)),M.bm||(M.bm=sinarMat(1,.93,.78,.20)),false);q.position.set(s*.66,.56,-2.1);q.rotation.x=-.035;q.visible=false;return q});
   this.fl=[-1,1].map(s=>{const f=add(this.b,new T.ConeGeometry(.055,.9,10,1,true).rotateX(PI/2).translate(0,0,.45),M.fl,false);f.position.set(s*.30,.40,2.27);f.visible=false;return f});
   this.r=0;this.yaw=0;this.roll=0;this.pit=0;this.pv=0;scene.add(o)}
  set(c){this.m.color.set(c)}
  model(k){this.k=k;const d=MOD[k];this.mb.geometry=G.b(k);this.mw.geometry=G.w(k);this.mt.geometry=G.tr(k);this.m.userData.g.value=d.g;this.m.userData.sp.value=d.stripe;this.m.userData.fr.value.set(d.F,d.R);for(const r of this.rm)r.geometry=G.r[d.rim];for(const q of this.bm)q.position.y=.55}
  polisi(on){if(!this.lb){if(!on)return;const g=this.lb=new T.Group,B=(w,h,d,m,x)=>{const q=new T.Mesh(new T.BoxGeometry(w,h,d),m);q.position.x=x;g.add(q);return q};if(!M.lr){M.lr=new T.MeshBasicMaterial({color:0xff0000,fog:false});M.lb=new T.MeshBasicMaterial({color:0x0000ff,fog:false});M.pl=new T.MeshBasicMaterial({map:tex(512,110,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#0f3f9e';c.font='italic 800 108px "Barlow Condensed",sans-serif';c.textAlign='center';c.fillText('POLISI',w/2,92)}),transparent:true,color:0xb0b0b0,side:T.DoubleSide})}B(1.12,.05,.3,M.tr,0).position.y=-.07;B(.5,.12,.24,M.lr,-.28);B(.5,.12,.24,M.lb,.28);g.position.set(0,1.40,.62);for(const s of[-1,1]){const q=new T.Mesh(new T.PlaneGeometry(1.15,.25),M.pl);q.position.set(s*1.012,-.76,-.62);q.rotation.y=s*PI/2;g.add(q)}this.b.add(g)}this.lb.visible=!!on}
  refresh(){for(const m of[this.m,...Object.values(M)])if(m.isMaterial)m.needsUpdate=true}
  ghost(){const m=new T.MeshBasicMaterial({color:new T.Color(.45,.85,1.25),transparent:true,opacity:.26,depthWrite:false});this.o.traverse(x=>{if(x.isMesh){x.material=m;x.castShadow=false}});this.o.children.forEach(c=>{if(c.material&&c.isMesh)c.visible=false});this.isG=1}
  update(p,dt,clock){const e=1-Math.exp(-dt*9);this.yaw=mix(this.yaw,p.sl*.52,1-Math.exp(-dt*7));const ac=dt>0?(p.v-this.pv)/dt:0;this.pv=p.v;this.roll=mix(this.roll,p.ln*.055,e);this.pit=mix(this.pit,clamp(-ac*.0022,-.035,.045),1-Math.exp(-dt*6));
   roadPos(p.s,p.n,this.o.position);this.o.position.y+=.02;const cr=p.crash>0?1.6-p.crash:0,sp=cr?cr*7.5*Math.exp(-cr*.55)*(p.cs||1):0;if(cr)this.o.position.y+=Math.max(0,Math.sin(cr*5))*.35*Math.exp(-cr*2);
   const g=Math.atan((at(RY,p.s+1.5)-at(RY,p.s-1.5))/3),y=this.yaw+p.psi+sp;this.o.rotation.set(g*Math.cos(sp+this.yaw),-(at(RH,p.s)+y),-g*Math.sin(sp+this.yaw)*1);
   const vib=Math.sin(clock*47)*.0025*Math.min(1,p.v/40);this.b.rotation.set(-this.pit,0,this.roll+(cr?Math.sin(cr*9)*.12*Math.exp(-cr*2):0));this.b.position.y=vib-Math.abs(this.roll)*.2;
   this.m.userData.L.value=TRK.night?lampAt(p.s,p.n):0;if(!this.isG){this.gl.visible=!!TRK.rain&&!cr;this.gl.scale.x=1;for(const q of this.bm)q.visible=!!TRK.dark&&GK>0&&!cr}
   this.r-=p.v*dt/.342;for(const w of this.w){w.sp.rotation.x=w.f?this.r:(p.br&&Math.abs(p.sl)>.3?this.r*.3:this.r);if(w.f)w.h.rotation.y=-clamp((p.st||0)*.32*(1-Math.min(.6,p.v/120))-p.sl*.62,-.6,.6)}
   this.m.userData.br.value=mix(this.m.userData.br.value,p.br?1:0,1-Math.exp(-dt*25));if(this.lb?.visible){const q=Math.sin(clock*22)>0;M.lr.color.setRGB(q?9:.35,.02,.02);M.lb.color.setRGB(.03,.1,q?.4:10)}const f=p.nit&&!cr;for(const q of this.fl){q.visible=!!f;if(f)q.scale.set(1,1,.6+Math.random()*.7)}}
 }
 return{Car,MOD}})();

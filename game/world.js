// Dunia: jalur, medan, langit, laut, tanaman, bangunan
const T=THREE, V3=T.Vector3, PI=Math.PI;
let _sd=7;const rnd=()=>{_sd=(_sd*1664525+1013904223)>>>0;return _sd/4294967296},rr=(a,b)=>a+rnd()*(b-a);
const clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,sstep=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const SUN=new V3(0,1,0);
const lowEnd=matchMedia('(pointer:coarse)').matches;

const G3=v=>`vec3(${v.x.toFixed(5)},${v.y.toFixed(5)},${v.z.toFixed(5)})`;
// ---- tiga jalur: bentuk jalan, cahaya, dan cuaca
const TRACKS={
 senja:{name:'Senja Tepi Laut',sun:[-.5,.235,-.86],fog:.00125,light:[0xffc68c,5.2],hemi:[0x9db9dc,0x6b5638,1.15],glit:1,rays:1,ex:1,tint:[1.05,1,.93],smoke:[1.05,.82,.62],grip:1,wet:0,
  haze:s=>`vec3 hazeCol(vec3 d){float m=max(dot(d,${s}),0.);float m2=m*m;return mix(vec3(.40,.47,.56),vec3(1.15,.66,.34),m2*m2*.9)+vec3(1.1,.62,.26)*pow(m,28.)*.55;}`,
  turns:[[110,70,22],[40,80,-22],[40,75,30],[50,85,-38],[55,70,26],[70,60,-12],[40,75,-58],[45,85,24],[60,75,-34],[35,75,38],[70,85,-48],[40,65,8],[60,70,46],[45,85,-30],[90,60,0],[60,70,-32],[60,75,28],[70,60,-10],[40,85,58],[50,85,-34],[60,80,40],[45,90,-54],[70,75,20],[40,75,-36],[60,85,44],[50,75,-14],[60,60,12]]},
 hujan:{name:'Hujan Hutan Pinus',sun:[-.35,.80,-.48],fog:.0040,light:[0xb7c6d6,1.1],hemi:[0xa6b8c8,0x3c4236,2.3],glit:.03,rays:0,ex:1.12,tint:[.95,1,1.05],smoke:[.52,.58,.63],grip:.93,wet:.30,rain:1,dark:1,
  haze:()=>`vec3 hazeCol(vec3 d){return mix(vec3(.20,.24,.27),vec3(.33,.38,.42),clamp(d.y*1.6+.45,0.,1.));}`,
  turns:[[100,75,-30],[40,85,34],[35,80,-28],[60,70,20],[40,85,-46],[50,85,18],[45,60,48],[55,90,-24],[40,80,-60],[60,85,2],[45,70,40],[35,85,-26],[70,75,24],[40,85,-40],[50,90,30],[45,60,56],[60,90,-18],[45,75,-52],[55,85,10],[40,70,44],[60,85,-20],[70,60,0]]},
 malam:{name:'Kota Malam',sun:[.35,.80,-.48],fog:.0021,light:[0x8a9cff,.55],hemi:[0x565aa8,0x2c1c34,1.0],glit:.05,rays:0,ex:1.15,tint:[1,.98,1.06],smoke:[.42,.38,.55],grip:1,wet:.17,dark:1,city:1,
  haze:()=>`vec3 hazeCol(vec3 d){float h=exp(-max(d.y,0.)*5.);return vec3(.018,.018,.050)+vec3(.120,.050,.135)*h;}`,
  turns:[[150,83,45],[110,85,-42],[150,55,0],[60,65,38],[90,86,-50],[120,62,8],[80,70,-40],[70,86,46],[140,60,0],[60,72,44],[90,86,-44],[60,86,42],[120,60,0],[90,75,-48],[70,86,38],[110,60,-6],[70,70,-46],[120,60,0]]}
};
const DS=3,RX=[],RY=[],RZ=[],RH=[],RK=[];let TRK,NR,LEN,FIN,Z1,Z2,Z3,HAZE;
T.Material.prototype.customProgramCacheKey=function(){return this.onBeforeCompile.toString()+(this.userData.k||'')+TRK.id};
function setTrack(id){
 TRK=TRACKS[id];TRK.id=id;_sd=7;SUN.set(...TRK.sun).normalize();HAZE=TRK.haze(G3(SUN));for(const A of[RX,RY,RZ,RH,RK])A.length=0;
 let h=0,hs=[];for(let[a,b,d]of TRK.turns){a=a*1.75+20;b*=1.8;for(let i=0;i<a/DS;i++)hs.push(h);const g=d*PI/180,n=Math.round(b/DS);for(let i=1;i<=n;i++)hs.push(h+(g-h)*sstep(0,1,i/n));h=g}
 for(let i=0;i<130;i++)hs.push(h);let x=0,z=0,y=0;
 for(let i=0;i<hs.length;i++){const s=i*DS;RX.push(x);RY.push(y);RZ.push(z);RH.push(hs[i]);RK.push(((hs[i+1]??hs[i])-(hs[i-1]??hs[i]))/(2*DS));
  x+=Math.sin(hs[i])*DS;z-=Math.cos(hs[i])*DS;if(!TRK.city)y-=DS*(.040+.018*Math.sin(s*.007)+.012*Math.sin(s*.019))*(s<60?.4:1)}
 const e=RY[RY.length-1];for(let i=0;i<RY.length;i++)RY[i]+=(id=='hujan'?60:13)-e;
 NR=RX.length;LEN=(NR-1)*DS;FIN=LEN-330;if(id=='senja'){Z1=LEN*.24;Z2=LEN*.48;Z3=LEN*.68}else{Z1=0;Z2=Z3=LEN*9}
 T.ShaderChunk.fog_pars_fragment='#ifdef USE_FOG\nuniform float fogDensity;varying vec3 vFW;'+HAZE+'\n#endif'}
const at=(A,s)=>{s=clamp(s/DS,0,NR-1.001);const i=s|0;return A[i]+(A[i+1]-A[i])*(s-i)};
function roadPos(s,n,o=new V3){const h=at(RH,s);return o.set(at(RX,s)+Math.cos(h)*n,at(RY,s),at(RZ,s)+Math.sin(h)*n)}
function zone(s){if(TRK.city)return[0,0,0,0];if(TRK.id=='hujan'){const b=sstep(LEN*.40,LEN*.44,s)*(1-sstep(LEN*.58,LEN*.62,s));return[b,1-b,0,0]}
 const a=sstep(Z1-60,Z1+60,s),b=sstep(Z2-50,Z2+50,s),c=sstep(Z3-50,Z3+50,s);return[1-a,a*(1-b),b*(1-c),c]}
// lampu jalan kota: kanan tiap 40 m, kiri berselang 20 m
const lampAt=(s,n)=>{const f=(o,m)=>{const q=((s-o+20)%40+40)%40-20;return Math.exp(-q*q/75-(n-m)*(n-m)/46)};return f(0,6.5)+f(20,-6.5)};

// ---- noise
const NP=new Uint8Array(65536);for(let i=0;i<65536;i++)NP[i]=rnd()*256;
function vn(x,y){const a=Math.floor(x),b=Math.floor(y);let u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);const g=(i,j)=>NP[(i&255)|((j&255)<<8)]/255;return mix(mix(g(a,b),g(a+1,b),u),mix(g(a,b+1),g(a+1,b+1),u),v)}
const fbm=(x,y)=>vn(x,y)*.5+vn(x*2.1+7,y*2.1)*.27+vn(x*4.3,y*4.3+3)*.15+vn(x*9,y*9)*.08;

// ---- tinggi medan
const HI={d:0,s:0};
function H(x,z,i0,win=90,st=1){
 let a=Math.max(0,i0-win),b=Math.min(NR-1,i0+win),m=1e9,mi=a;
 for(let i=a;i<=b;i+=st){const dx=x-RX[i],dz=z-RZ[i],q=dx*dx+dz*dz;if(q<m){m=q;mi=i}}
 m=Math.sqrt(m);const k=1.5+m*.14;let W=0,Y=0,S=0;
 for(let i=a;i<=b;i+=st){const dx=x-RX[i],dz=z-RZ[i],e=(Math.sqrt(dx*dx+dz*dz)-m)/k;if(e<5){const w=Math.exp(-e);W+=w;Y+=w*RY[i];S+=w*i}}
 Y/=W;S=S/W*DS;const h=RH[mi],sd=(x-RX[mi])*Math.cos(h)+(z-RZ[mi])*Math.sin(h),d=sd<0?-m:m;
 HI.d=d;HI.s=S;const D=Math.abs(d);if(D<7.5)return at(RY,mi*DS+(x-RX[mi])*Math.sin(h)-(z-RZ[mi])*Math.cos(h))-.2;
 if(TRK.city)return at(RY,0)+.1;
 const w=zone(S),n=fbm(x*.022+40,z*.022+40),n2=fbm(x*.11,z*.11),t=Math.max(0,D-8.9);let y;
 if(d>0){
  const flat=Math.max(0,t-19);
  y=w[0]*(t*.3+(n-.45)*Math.min(t,40)*.5)+w[1]*(t*.52+(n-.4)*Math.min(t,40)*.6)+w[2]*(flat*.42+t*.02)+w[3]*(24*(1-Math.exp(-t/7))*(.6+n*.9)+t*.4+(n2-.45)*Math.min(t,9)*1.5);
  y=y>95?95+75*(1-Math.exp(-(y-95)/75)):y;y+=70*(1-Math.exp(-Math.max(0,t-60)/160))*(fbm(x*.006+9,z*.006)-.4)*2;
 }else{
  const flat=Math.max(0,t-16);
  y=-(w[0]*(t*.2-(n-.5)*Math.min(t,40)*.35)+w[1]*(t*.42-(n-.5)*Math.min(t,30)*.5)+w[2]*(flat*.55+t*.02)+w[3]*(Math.max(0,t-1.5)*1.5-(n2-.5)*Math.min(t,10)*.9))-t*t*.0016;
 }
 y=Y+y*1-.06*sstep(7.1,8.6,D);
 return Math.max(y,-22);
}

// ---- kanvas tekstur
function tex(w,h,f,rep,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');f(g,w,h);const t=new T.CanvasTexture(c);if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
const noiseTex=(()=>{const n=256,d=new Uint8Array(n*n*4);const g=(x,y,p)=>{x=((x%p)+p)%p;y=((y%p)+p)%p;return NP[(x*7+p*3&255)|((y*13+p&255)<<8)]/255};
 const v=(x,y,p)=>{const a=Math.floor(x),b=Math.floor(y);let u=x-a,w=y-b;u=u*u*(3-2*u);w=w*w*(3-2*w);return mix(mix(g(a,b,p),g(a+1,b,p),u),mix(g(a,b+1,p),g(a+1,b+1,p),u),w)};
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4;let a=0,b=0,q=.5;for(let p=4;p<=64;p*=2){a+=q*v(x/n*p,y/n*p,p);b+=q*v(x/n*p*2+.5,y/n*p*2,p*2);q*=.5}d[i]=a*255;d[i+1]=b*255;d[i+2]=NP[(i*31+y*7)&65535];d[i+3]=255}
 const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t})();

// ---- kabut bernuansa matahari untuk semua material
T.ShaderChunk.fog_pars_vertex='#ifdef USE_FOG\nvarying vec3 vFW;\n#endif';
T.ShaderChunk.fog_vertex='#ifdef USE_FOG\nvFW=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;\n#endif';
T.ShaderChunk.fog_fragment='#ifdef USE_FOG\nfloat fL=length(vFW);gl_FragColor.rgb=mix(gl_FragColor.rgb,hazeCol(vFW/fL),(1.-exp(-fL*fogDensity))*.97);\n#endif';

// ---- gabung geometri dengan warna
function paint(g,c,M){g=g.index?g.toNonIndexed():g;if(M)g.applyMatrix4(M);const n=g.attributes.position.count,a=new Float32Array(n*3),q=new T.Color(c);for(let i=0;i<n;i++){a[i*3]=q.r;a[i*3+1]=q.g;a[i*3+2]=q.b}g.setAttribute('color',new T.BufferAttribute(a,3));return g}
function merge(L){let n=0;for(const g of L)n+=g.attributes.position.count;const o=new T.BufferGeometry;for(const[k,s]of[['position',3],['normal',3],['uv',2],['color',3]]){const a=new Float32Array(n*s);let p=0;for(const g of L){const b=g.attributes[k];if(b)a.set(b.array,p);p+=g.attributes.position.count*s}o.setAttribute(k,new T.BufferAttribute(a,s))}return o}
const MX=(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new T.Matrix4().compose(new V3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new V3(sx,sy,sz));
const box=(w,h,d,c,x,y,z,rx,ry,rz)=>paint(new T.BoxGeometry(w,h,d),c,MX(x,y,z,rx,ry,rz));
const cyl=(a,b,h,n,c,x,y,z,rx,ry,rz)=>paint(new T.CylinderGeometry(a,b,h,n),c,MX(x,y,z,rx,ry,rz));

const uTime={value:0};
// Kota malam: gedung, papan neon, lampu jalan
function buildCity(scene,bins,P,CH,put){
 const add=(k,s,M,c)=>((bins[k]??={})[Math.floor(s/CH)]??=[]).push([M,c]),E=(x,y,z,ry,sx=1,sy=sx,sz=sx)=>MX(x,y,z,0,ry,0,sx,sy,sz);
 const wall=['#8a8794','#5f6478','#a08a7c','#4b4f63','#93727a','#6d7f86'];
 for(const sd of[-1,1]){for(let s=-30;s<LEN+40;){const w=rr(13,24),d=rr(10,15),tall=rnd()<.28,h=tall?rr(34,62):rr(9,26),q=clamp(s+w/2,1,LEN-1);roadPos(q,sd*(13.6+d/2),P);let ok=true;for(let i=Math.max(0,(q/DS|0)-60);i<Math.min(NR,(q/DS|0)+60);i++)if(Math.hypot(P.x-RX[i],P.z-RZ[i])<9.6+Math.min(d,w)/2){ok=false;break}
   if(ok){add('bld',q,E(P.x,P.y,P.z,-at(RH,q),d,h,w-.6),new T.Color(wall[rnd()*6|0]));
    if(rnd()<.85){const k='n'+(rnd()*12|0),z=q-w/2+rr(.5,2.5);roadPos(z,sd*([0,1,3,6,7,10,11].includes(+k.slice(1))?11:12.6),P);add(k,z,E(P.x,P.y+rr(4.6,Math.min(13,h-1.5)),P.z,-at(RH,z),rr(.85,1.25)))}
    if(rnd()<.35){const z=q;roadPos(z,sd*13.2,P);add('v'+(rnd()*4|0),z,E(P.x,P.y+h*.5,P.z,-at(RH,z),1,h*.8,1))}}
   s+=w+(rnd()<.12?rr(6,12):rr(0,1.5))}
  for(let s=0;s<LEN;s+=rr(26,44)){const w=rr(18,34),h=rr(30,115);roadPos(s,sd*rr(48,120),P);let m=1e9;for(let i=Math.max(0,(s/DS|0)-90);i<Math.min(NR,(s/DS|0)+90);i++)m=Math.min(m,Math.hypot(P.x-RX[i],P.z-RZ[i]));if(m>w*.75+30)add('bld2',s,E(P.x,P.y,P.z,rnd()*6,w,h,w*rr(.7,1.2)),new T.Color(wall[rnd()*6|0]))}}
 for(let i=0;i<=LEN/20;i++){const s=i*20,sd=i%2?-1:1;if(s<1||s>LEN-2)continue;roadPos(s,sd*8.6,P);const M=E(P.x,P.y+.1,P.z,-at(RH,s)+(sd>0?0:PI));add('lamp',s,M);add('lampH',s,M);if(i%2&&i%3==0){roadPos(s+10,sd*9.6,P);add('palm',s,E(P.x,P.y,P.z,rnd()*6,.9),new T.Color('#5f8a4a'))}}
 for(let s=230,i=0;s<FIN-60;s+=330,i++){roadPos(s,0,P);add('arch'+i%3,s,E(P.x,P.y,P.z,-at(RH,s)))}
 // ---- bahan
 const fac=new T.MeshStandardMaterial({color:0xffffff,roughness:.6,metalness:.1,envMapIntensity:.6});fac.userData.k='fac';fac.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vF;varying vec3 vO;varying vec3 vI;').replace('#include <begin_vertex>','#include <begin_vertex>\nvI=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),fract(instanceMatrix[3].x*.173+instanceMatrix[3].z*.071));vF=position*vec3(vI.xy,length(instanceMatrix[2].xyz));vO=normal;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vF;varying vec3 vO;varying vec3 vI;vec3 kE;float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.545);}`)
  .replace('#include <color_fragment>',`#include <color_fragment>
   kE=vec3(0.);if(abs(vO.y)<.5){float u=(abs(vO.x)>.5?vF.z:vF.x)+40.,v=vF.y,sd=floor(vI.z*97.);bool tw=vI.y>30.;vec2 cs=tw?vec2(1.7,3.3):vec2(2.7,3.3);
   vec2 g=vec2(u,v-4.4)/cs,c=floor(g),f=fract(g);vec2 fw=fwidth(g);float fd=clamp(1.6-max(fw.x,fw.y)*2.2,0.,1.);
   vec2 m=tw?vec2(.05,.16):vec2(.22,.24);float w=smoothstep(m.x-fw.x,m.x+fw.x,f.x)*(1.-smoothstep(1.-m.x-fw.x,1.-m.x+fw.x,f.x))*smoothstep(m.y-fw.y,m.y+fw.y,f.y)*(1.-smoothstep(.86-fw.y,.86+fw.y,f.y));
   float r=h2(c+sd),r2=h2(c*1.7+sd+3.),fl=h2(vec2(c.y,sd));float on=step(tw?.62-.35*step(.7,fl):.56,r);vec3 lc=r2<.55?vec3(1.,.66,.32):r2<.8?vec3(.95,.86,.70):r2<.93?vec3(.45,.70,1.):vec3(1.,.35,.6);
   lc*=.35+.95*r2*r2+.25*f.y;vec3 win=lc*on;float av=.20;
   if(v>4.4){diffuseColor.rgb=mix(diffuseColor.rgb*(.75+.25*step(.05,f.y)),vec3(.02,.025,.04),w*fd);kE=mix(vec3(.9,.62,.38)*av,win*w*1.25,fd);}
   else{float sg=u/5.2;float si=floor(sg),sf=fract(sg);float q=h2(vec2(si,sd+9.));float op=step(.42,q);float in1=step(.04,sf)*step(sf,.96)*step(.35,v)*step(v,3.1);vec3 sc=q<.72?vec3(1.,.66,.32):q<.88?vec3(.72,.86,1.):vec3(1.,.42,.50);
    float shelf=.55+.45*step(.3,fract(v*1.7))*(.5+.5*h2(floor(vec2(u*3.2,v*1.7))));float gd=step(.42,h2(floor(vec2(u*2.3,v*2.6))+sd));kE=sc*in1*op*shelf*(.30+.75*exp(-pow((sf-.5)*2.6,2.))*(.25+.28*v))*(.45+.55*max(gd,step(2.1,v)))*.9;float bn=(smoothstep(.09,.03,abs(v-3.35))+smoothstep(.09,.03,abs(v-4.05))+step(3.45,v)*step(v,3.95)*step(.22,sf)*step(sf,.78)*step(.35,h2(floor(vec2(u*3.6,1.))+sd))*step(.22,fract(u*3.6))*.9)*step(.05,sf)*step(sf,.95);vec3 bc=.5+.5*cos(6.28*(q*3.+vec3(0.,.33,.67)));kE+=bc*bn*1.5*step(.2,q);
    float rol=(1.-op)*in1;diffuseColor.rgb*=1.-.45*rol*step(.5,fract(v*7.));}
   kE+=diffuseColor.rgb*vec3(1.,.62,.42)*(.55*exp(-v*.13)+.05);}else diffuseColor.rgb*=.3;`).replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=kE;').replace('#include <roughnessmap_fragment>','float roughnessFactor=vI.y>30.?.22:.7;')};
 const bg=new T.BoxGeometry(1,1,1).translate(0,.5,0);
 const names=['KOPI TUBRUK','SATE 24 JAM','MARTABAK','BAKSO URAT','WARNET','KARAOKE','NASI GORENG','JAMU SEGAR','BENGKEL','MIE AYAM','ES CENDOL','PASAR MALAM'],nc=['#ff3b6b','#ffb02e','#2ee6ff','#7dff5a','#b46bff','#ff5ad1'];
 const sign=(txt,c)=>{const v=txt.length<9,W=v?160:512,Hh=v?512:150;const t=tex(W,Hh,(g,w,h)=>{g.fillStyle='#07060c';g.fillRect(0,0,w,h);g.shadowColor=c;g.shadowBlur=22;g.strokeStyle=c;g.lineWidth=7;g.strokeRect(12,12,w-24,h-24);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';if(v){const L=txt.replace(' ','').split(''),k=(h-50)/L.length;g.font=`800 ${Math.min(78,k*1.02)}px "Barlow Condensed",sans-serif`;L.forEach((a,i)=>{g.fillText(a,w/2,25+k*(i+.5));g.fillText(a,w/2,25+k*(i+.5))})}else{g.font='italic 800 88px "Barlow Condensed",sans-serif';g.fillText(txt,w/2,h/2+5,w-60);g.fillText(txt,w/2,h/2+5,w-60)}g.shadowBlur=0;g.globalAlpha=.35;g.fillStyle=c;g.globalCompositeOperation='multiply';g.fillRect(0,0,w,h)});
  const g=v?merge([box(.18,4.4,1.35,'#0b0a10',0,0,0,0,PI/2)]).rotateY(0):null;const pg=new T.PlaneGeometry(v?1.35:3.6,v?4.3:1.05);return[pg,new T.MeshBasicMaterial({map:t,color:new T.Color(2.3,2.3,2.3),side:T.DoubleSide})]};
 const hdr=(r,g,b)=>new T.MeshBasicMaterial({color:new T.Color(r,g,b)});
 const lampG=merge([cyl(.07,.11,7.4,8,'#3a3a44',0,3.7,0),cyl(.05,.05,2.6,6,'#3a3a44',-1.2,7.5,0,0,0,PI/2-.12),box(.95,.12,.3,'#2a2a32',-2.6,7.62,0)]);
 const K={bld:[bg,fac,900,1],bld2:[bg,fac,1100,0],lamp:[lampG,'Mb',330,1],lampH:[new T.BoxGeometry(.8,.05,.22).translate(-2.6,7.54,0),hdr(7,4.6,2.4),520,0]};
 names.forEach((n,i)=>{const[g,m]=sign(n,nc[i%6]);K['n'+i]=[g,m,420,0]});
 [[.3,2.6,3.4],[3.4,.5,1.6],[2.8,1.5,.3],[1.5,.6,3.4]].forEach((c,i)=>K['v'+i]=[new T.BoxGeometry(.10,1,.10),hdr(...c),700,0]);
 [[.3,2.9,3.8],[3.8,.5,2.2],[3.4,1.7,.3]].forEach((c,i)=>{const L=[0,1,2].map(j=>new T.TorusGeometry(9.6+j*.42,.055,6,48,PI).translate(0,-.2,j*.5));K['arch'+i]=[merge(L.map(g=>paint(g,'#fff'))),hdr(...c),620,0]});
 return K}

function buildWorld(scene,ren){
 const root=new T.Group,W={chunks:[],root};scene.add(root);const tmpRT=[];
 scene.fog=new T.FogExp2(0xffffff,TRK.fog);
 const sun=new T.DirectionalLight(...TRK.light);sun.castShadow=true;const sm=lowEnd?2048:4096;sun.shadow.mapSize.set(sm,sm);const sc=sun.shadow.camera;sc.left=sc.bottom=-52;sc.right=sc.top=52;sc.near=1;sc.far=230;sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;root.add(sun,sun.target);W.sun=sun;
 root.add(W.hemi=new T.HemisphereLight(...TRK.hemi));if(TRK.dark){const h=W.head=new T.SpotLight(0xfff0d8,TRK.city?420:800,95,.52,.85,1.7);root.add(h,h.target)}

 // langit dipanggang ke tekstur
 const skyF=`varying vec2 vUv;uniform sampler2D nt;uniform float env;${HAZE}
 float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.545);}
 float N(vec2 p){return texture2D(nt,p).r;}
 float F(vec2 p){return N(p)*.6+N(p*2.7+.3)*.28+texture2D(nt,p*7.1).g*.16;}
 void main(){float a=(vUv.x-.5)*6.2831853,e=(vUv.y-.5)*3.14159265;vec3 d=vec3(cos(a)*cos(e),sin(e),sin(a)*cos(e));
 float y=max(d.y,0.);vec3 hz=hazeCol(normalize(vec3(d.x,0.03,d.z)));float m=max(dot(d,${G3(SUN)}),0.);
 vec3 c=mix(vec3(.36,.52,.74),vec3(.09,.2,.44),pow(y,.6));c=mix(c,hz,exp(-y*7.));c+=vec3(1.,.55,.22)*pow(m,9.)*.35;
 vec2 p=d.xz/(d.y+.13)*.055;float w=F(p*vec2(1.,1.7)+vec2(.2,.62));float w2=F((p+${`vec2(${(SUN.x*.018).toFixed(4)},${(SUN.z*.018).toFixed(4)})`})*vec2(1.,1.7)+vec2(.2,.62));
 float cv=smoothstep(.44,.66,w)*smoothstep(.015,.13,d.y);float lit=clamp(.55+(w-w2)*5.,0.,1.);
 vec3 cc=mix(vec3(.27,.27,.37),vec3(1.45,.86,.55),lit)*(1.+pow(m,5.)*1.5);cc=mix(cc,hz,exp(-y*5.)*.6);
 c=mix(c,cc,cv*.88);
 ${TRK.rain?`c=mix(hz,vec3(.17,.20,.235)*(.55+1.1*w)+.05,smoothstep(.02,.30,y));`:''}
 ${TRK.city?`c=mix(vec3(.008,.010,.032),hz,exp(-y*4.5));float sr=hh(floor(vec2(vUv.x*1400.,vUv.y*700.)));c+=vec3(.8,.85,1.)*step(.9985,sr)*smoothstep(.05,.4,y)*.8;c=mix(c,vec3(.075,.04,.095)*(.5+w),smoothstep(.5,.7,w)*smoothstep(.0,.2,y)*.7);float mo=dot(d,normalize(vec3(-.42,.42,-.80)));c+=vec3(1.3,1.25,1.1)*smoothstep(.9993,.99945,mo)+vec3(.12,.12,.2)*pow(max(mo,0.),90.);
 if(env>.5&&d.y>-.02&&d.y<.62){vec2 q=vec2(vUv.x*26.,d.y*13.);vec2 id=floor(q),f=fract(q);float k=hh(id+4.);vec3 nc=k>.93?vec3(3.6,.4,1.6):k>.86?vec3(.3,2.4,3.4):k>.78?vec3(3.2,1.7,.5):k>.55?vec3(.9,.6,.32):vec3(.05);c+=nc*step(.12,f.x)*step(f.x,.86)*step(.2,f.y)*(1.-d.y*1.3);}`:''}
 if(d.y<0.)c=mix(hz,${TRK.city?'vec3(.03,.025,.04)':TRK.rain?'vec3(.10,.11,.11)':'vec3(.2,.17,.13)'},smoothstep(0.,.3,-d.y));gl_FragColor=vec4(c,1.);}`;
 const rt=new T.WebGLRenderTarget(2048,1024,{type:T.HalfFloatType,depthBuffer:false});
 const q=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{nt:{value:noiseTex},env:{value:0}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:skyF,depthTest:false,depthWrite:false}));q.frustumCulled=false;
 const qs=new T.Scene;qs.add(q);const oc=new T.OrthographicCamera(-1,1,1,-1,0,1);const rtE=new T.WebGLRenderTarget(1024,512,{type:T.HalfFloatType,depthBuffer:false});rtE.texture.mapping=T.EquirectangularReflectionMapping;ren.setRenderTarget(rt);ren.render(qs,oc);q.material.uniforms.env.value=1;ren.setRenderTarget(rtE);ren.render(qs,oc);ren.setRenderTarget(null);tmpRT.push(rt,rtE);
 rt.texture.mapping=T.EquirectangularReflectionMapping;const pm=new T.PMREMGenerator(ren);const eR=pm.fromEquirectangular(rtE.texture);tmpRT.push(eR);scene.environment=eR.texture;pm.dispose();W.quad=q;W.quadScene=qs;W.quadCam=oc;
 const sky=new T.Mesh(new T.SphereGeometry(1,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{t:{value:rt.texture}},vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position*100.,1.);gl_Position=p.xyww;}',
  fragmentShader:`varying vec3 d;uniform sampler2D t;void main(){vec3 n=normalize(d);vec2 u=vec2(atan(n.z,n.x)*.15915494+.5,asin(clamp(n.y,-1.,1.))*.31830989+.5);vec3 c=texture2D(t,u).rgb;float m=dot(n,${G3(SUN)});${TRK.rays?'c+=vec3(9.,5.6,2.8)*smoothstep(.99955,.9998,m)+vec3(1.6,.9,.4)*pow(max(m,0.),600.);':''}gl_FragColor=vec4(c,1.);}`}));
 sky.frustumCulled=false;sky.renderOrder=5;root.add(sky);

 // laut
 const sea=new T.Mesh(new T.CircleGeometry(9000,64).rotateX(-PI/2),new T.ShaderMaterial({uniforms:{nt:{value:noiseTex},t:{value:rt.texture},uT:uTime},
  vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:`varying vec3 w;uniform sampler2D nt,t;uniform float uT;${HAZE}
  vec2 g(vec2 p){float e=.004;float a=texture2D(nt,p).r;return vec2(texture2D(nt,p+vec2(e,0.)).r-a,texture2D(nt,p+vec2(0.,e)).r-a)/e;}
  void main(){vec3 v=w-cameraPosition;float L=length(v);v/=L;float k=1./(1.+L*.0022);
  vec2 s=g(w.xz*.021+vec2(uT*.012,uT*.007))*.030*k+g(w.xz*.0061-vec2(uT*.004,-uT*.003))*.045+g(w.xz*.0013+uT*.0005)*.02;
  vec3 n=normalize(vec3(-s.x,1.,-s.y));vec3 r=reflect(v,n);r.y=abs(r.y)+.01;r=normalize(r);
  float f=.03+.97*pow(1.-max(dot(-v,n),0.),5.);
  vec3 sk=texture2D(t,vec2(atan(r.z,r.x)*.15915494+.5,asin(r.y)*.31830989+.5)).rgb;
  vec3 b=mix(vec3(.012,.085,.115),vec3(.03,.20,.20),texture2D(nt,w.xz*.0009).r);
  vec3 c=mix(b,sk,clamp(f,0.,1.)*.8);float m=max(dot(r,${G3(SUN)}),0.);c+=vec3(6.,3.4,1.5)*${TRK.glit.toFixed(2)}*pow(m,260.)+vec3(1.2,.62,.26)*pow(m,24.)*.35*${TRK.glit.toFixed(2)};c*=${TRK.rays?'1.':'.7'};
  c=mix(c,hazeCol(v),(1.-exp(-L*${TRK.rays?'.00042':'.004'}))*.96);gl_FragColor=vec4(c,1.);}`}));root.add(sea);W.sea=sea;

 // medan
 const U=[0,3.5,6.5,7.6,8.8,10,11.5,13.5,16,19,22,25,30,36,44,54,68,88,115,150,200,270,370,520,760,1100],col=[];for(let i=U.length-1;i>0;i--)col.push(-U[i]);col.push(...U);
 const NC=col.length,SEG=100;
 const cA=new T.Color,cB=new T.Color,tmp=new T.Color,C=h=>new T.Color(h);
 const cGrass=C('#8a7a35'),cTea=C('#4d7a2a'),cPine=C('#5c4c2a'),cVil=C('#6f7d38'),cCliff=C('#8f7c4a'),cRock=C('#a8906c'),cLime=C('#d3bf9d'),cDirt=C('#9c7a52'),cSand=C('#d9bd8c');
 const tp=new Float32Array(NR*NC*3),tc=new Float32Array(NR*NC*3),rk=new Float32Array(NR*NC);
 for(let i=0;i<NR;i++)for(let j=0;j<NC;j++){const x=RX[i]+col[j],z=RZ[i],k=(i*NC+j)*3,far=Math.abs(col[j])>70;const y=H(x,z,i,far?420:110,far?6:2);tp[k]=x;tp[k+1]=y;tp[k+2]=z;
  const w=zone(HI.s),D=Math.abs(HI.d),nn=fbm(x*.05,z*.05);cA.setRGB(0,0,0);for(const[c,q]of[[cTea,w[0]],[cPine,w[1]],[cVil,w[2]],[cCliff,w[3]]]){cA.r+=c.r*q;cA.g+=c.g*q;cA.b+=c.b*q}
  if(TRK.city){const D=Math.abs(HI.d),v=D<13.5?.30:.10;tc[k]=v;tc[k+1]=v*.97;tc[k+2]=v*1.04;rk[k/3]=D<16?lampAt(HI.s,HI.d):0;continue}
  cA.lerp(cGrass,sstep(.42,.62,nn)*.5);if(D>90)cA.lerp(tmp.set('#4f6a33'),sstep(90,220,D)*.7);cA.lerp(cDirt,(1-sstep(7.4,10.2,D))*.85);if(y<4)cA.lerp(cSand,1-sstep(1,4,y));
  tc[k]=cA.r;tc[k+1]=cA.g;tc[k+2]=cA.b;rk[k/3]=w[3]}
 // normal halus global
 const tn=new Float32Array(NR*NC*3);{const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(tp,3));const ix=new Uint32Array((NR-1)*(NC-1)*6);let p=0;for(let i=0;i<NR-1;i++)for(let j=0;j<NC-1;j++){const a=i*NC+j,b=a+1,c=a+NC,d=c+1;ix[p++]=a;ix[p++]=b;ix[p++]=c;ix[p++]=b;ix[p++]=d;ix[p++]=c}g.setIndex(new T.BufferAttribute(ix,1));g.computeVertexNormals();tn.set(g.attributes.normal.array)}
 const tm=new T.MeshStandardMaterial({vertexColors:true,roughness:1,envMapIntensity:.35});
 tm.userData.k='tm';tm.onBeforeCompile=s=>{if(TRK.city)s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*vec3(4.4,2.9,1.5)*vR;');s.uniforms.nt={value:noiseTex};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float rk;varying float vR;varying vec3 vP;varying vec3 vN;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vN=normal;vR=rk;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nuniform sampler2D nt;varying float vR;varying vec3 vP;varying vec3 vN;float gH;`)
  .replace('#include <color_fragment>',`#include <color_fragment>
  vec3 an=abs(normalize(vN));float st=smoothstep(.80,.62,an.y);
  float a=texture2D(nt,vP.xz*.13).g,b=texture2D(nt,vP.xz*.017).r,c=texture2D(nt,vP.xz*.9).b;
  vec2 rp=an.x>an.z?vP.zy:vP.xy;float r1=texture2D(nt,rp*vec2(.05,.09)).r,r2=texture2D(nt,rp*vec2(.21,.33)).g,r3=texture2D(nt,rp*.7).g;
  float a2=texture2D(nt,vP.xz*.41+.2).g,b2=texture2D(nt,vP.xz*.0043).r;diffuseColor.rgb*=.36+.62*a+.42*b+.36*a2;diffuseColor.rgb*=.82+.36*c;
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.35,1.08,.62),smoothstep(.45,.62,b2)*.6);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.115,.07)*(.6+a2),smoothstep(.60,.70,a*.5+b*.5)*.6);
  vec3 rock=mix(${'vec3(.24,.16,.10)'},vec3(.52,.40,.27),vR)*(.35+.9*r1*r2*2.2+.25*r3);float ck=1.-abs(texture2D(nt,rp*vec2(.034,.020)+.17).r-.5)*2.;float ck2=1.-abs(texture2D(nt,rp*vec2(.11,.055)).g-.5)*2.;float cr=smoothstep(.93,.995,ck)*.8+smoothstep(.94,1.,ck2)*.5;cr*=1.-smoothstep(.15,1.1,length(fwidth(rp)));rock*=1.-.55*min(cr,1.);
  float la=texture2D(nt,vec2(rp.y*.16+r1*.25,rp.x*.004)).r;rock*=.62+.76*la;rock=mix(rock,vec3(.20,.21,.10)*(.5+r2),smoothstep(.52,.66,texture2D(nt,rp*.026+.4).r)*.55);
  ${TRK.city?'st=0.;diffuseColor.rgb=vColor*(.75+.4*a2);vec2 tl=abs(fract(vP.xz*.5)-.5);diffuseColor.rgb*=.8+.2*smoothstep(.0,.03,min(tl.x,tl.y));':''}diffuseColor.rgb=mix(diffuseColor.rgb,rock,st);gH=mix(a*.10,(r1*1.5+r2*.6+r3*.14+la*.5),st);`)
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  {vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec3 R1=cross(sy,normal),R2=cross(normal,sx);float dt=dot(sx,R1);vec3 gr=sign(dt)*(dFdx(gH)*R1+dFdy(gH)*R2);normal=normalize(abs(dt)*normal-gr*.6/(1.+dot(vViewPosition,vViewPosition)*.0009));}`)};
 for(let i0=0;i0<NR-1;i0+=SEG){const i1=Math.min(NR-1,i0+SEG),a=i0*NC,b=(i1+1)*NC,g=new T.BufferGeometry;for(const[n,A,z]of[['position',tp,3],['normal',tn,3],['color',tc,3],['rk',rk,1]])g.setAttribute(n,new T.BufferAttribute(A.slice(a*z,b*z),z));
  const ix=[];for(let i=0;i<i1-i0;i++)for(let j=0;j<NC-1;j++){const a=i*NC+j,b=a+1,c=a+NC,d=c+1;ix.push(a,b,c,b,d,c)}g.setIndex(ix);const m=new T.Mesh(g,tm);m.receiveShadow=true;m.userData.g=1;root.add(m)}

 // jalan
 const RW=6.4,roadT=tex(1024,2048,(g,w,h)=>{g.fillStyle='#5b5857';g.fillRect(0,0,w,h);for(let i=0;i<110000;i++){const v=rnd()*90+50|0;g.fillStyle=`rgba(${v},${v},${v-3},.35)`;g.fillRect(rnd()*w,rnd()*h,1.6,1.6)}
  for(const x of[.2,.36,.64,.8]){const q=g.createLinearGradient((x-.07)*w,0,(x+.07)*w,0);q.addColorStop(0,'#2a282800');q.addColorStop(.5,'#2a282848');q.addColorStop(1,'#2a282800');g.fillStyle=q;g.fillRect(0,0,w,h)}
  for(let i=0;i<5;i++){g.fillStyle='#3b393a88';g.fillRect(rnd()*w*.7+20,rnd()*h*.85,60+rnd()*90,90+rnd()*150)}
  g.strokeStyle='#262425';for(let i=0;i<16;i++){g.lineWidth=1+rnd()*1.8;g.beginPath();let x=rnd()*w,y=rnd()*h*.8;g.moveTo(x,y);for(let k=0;k<14;k++){x+=rr(-13,13);y+=rnd()*28;g.lineTo(x,y)}g.stroke()}
  g.fillStyle='#e9e2d2';g.fillRect(16,0,11,h);g.fillRect(w-27,0,11,h);for(let k=0;k<4;k++)g.fillRect(w/2-6,k*h/4+40,12,h/7);
  g.globalCompositeOperation='multiply';for(let i=0;i<2600;i++){g.fillStyle='#6664';g.fillRect((rnd()<.5?14:rnd()<.5?w-30:w/2-8)+rnd()*15,rnd()*h,2+rnd()*4,2+rnd()*9)}g.globalCompositeOperation='source-over'},true);
 {const p=[],u=[],n=[],ix=[];const cs=[-RW,-2.2,2.2,RW];for(let i=0;i<NR;i++){const h=RH[i];for(const x of cs){p.push(RX[i]+Math.cos(h)*x,RY[i]+.02,RZ[i]+Math.sin(h)*x);u.push((x+RW)/(2*RW),i*DS/28);n.push(Math.sin(h)*.07,1,-Math.cos(h)*.07)}if(i<NR-1)for(let j=0;j<3;j++){const a=i*4+j;ix.push(a,a+1,a+4,a+1,a+5,a+4)}}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(ix);
  const m=new T.MeshStandardMaterial({map:roadT,roughness:.6,envMapIntensity:TRK.rain?1.9:1});m.userData.k='road';W.refl={t:{value:null},m:{value:new T.Matrix4}};m.onBeforeCompile=s=>{s.uniforms.nt={value:noiseTex};s.uniforms.rT=W.refl.t;s.uniforms.rM=W.refl.m;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D nt,rT;uniform mat4 rM;varying vec3 vP;float wet,pud;vec3 rn;').replace('#include <map_fragment>',`#include <map_fragment>
   float q=texture2D(nt,vP.xz*.017).r,q2=texture2D(nt,vP.xz*.09+.3).g,gr=texture2D(nt,vP.xz*1.9).b;float e=abs(vMapUv.x-.5)*2.;
   q+=${TRK.wet.toFixed(2)};float rut=exp(-pow((abs(vMapUv.x-.5)-.24)*13.,2.));wet=smoothstep(.36,.62,q+rut*.10+(q2-.5)*.18);pud=smoothstep(.55,.66,q+rut*.07+(q2-.5)*.24+e*.03);
   diffuseColor.rgb*=(.72+.5*q2)*(.84+.3*gr);diffuseColor.rgb*=mix(1.,.50,wet);diffuseColor.rgb*=mix(1.,.62,pud);`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(.80,.38,wet),.13,pud);').replace('#include <normal_fragment_maps>',`vec3 tn=vec3(texture2D(nt,vP.xz*1.3).g-.5,0.,texture2D(nt,vP.zx*1.3).g-.5)*.34+vec3(texture2D(nt,vP.xz*.35).r-.5,0.,texture2D(nt,vP.zx*.35).r-.5)*.10;
   normal=normalize(normal+(viewMatrix*vec4(tn*mix(1.,.06,pud)*mix(1.,.55,wet),0.)).xyz);rn=tn;`);
   if(TRK.city)s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`
    float ss=vMapUv.y*28.,nn=(vMapUv.x-.5)*12.8;float q1=mod(ss+20.,40.)-20.,q3=mod(ss,40.)-20.;float pl=exp(-q1*q1/75.-(nn-6.5)*(nn-6.5)/46.)+exp(-q3*q3/75.-(nn+6.5)*(nn+6.5)/46.);
    totalEmissiveRadiance+=diffuseColor.rgb*vec3(4.4,2.9,1.5)*pl;
    vec4 rp=rM*vec4(vP,1.);vec2 ru=rp.xy/rp.w;vec3 vv=normalize(vP-cameraPosition);float fr=.10+.9*pow(1.-abs(vv.y),4.);float sm=mix(.050,.010,pud);vec3 rc=vec3(0.);float rw=0.;
    vec2 ds=(vec2(texture2D(nt,vP.xz*.35).r,texture2D(nt,vP.zx*.35).g)-.5)*mix(.09,.018,pud);
    for(int i=-3;i<=3;i++){float w=1.-abs(float(i))*.2;rc+=min(texture2D(rT,ru+ds+vec2(0.,float(i)*sm)).rgb,vec3(6.))*w;rw+=w;}
    totalEmissiveRadiance+=rc/rw*fr*mix(.34,.95,max(pud,wet*.35));`)};
  const M=W.road=new T.Mesh(g,m);M.receiveShadow=true;root.add(M)}

 {const p=[],n=[],c=[],ix=[];let k=0,on=[0,0];const R=C('#c8301f'),Wt=C('#efe8da');for(let i=2;i<NR-2;i++)for(const sd of[0,1]){const act=sd?RK[i]>.0075:RK[i]<-.0075,S=sd?1:-1;if(act){for(let q=0;q<2;q++){const s=(i+q*.5)*DS,h=at(RH,s),cc=((i*2+q)%2)?R:Wt;const g=(s1,cc)=>{const h=at(RH,s1),x0=at(RX,s1),y0=at(RY,s1),z0=at(RZ,s1);for(const[o,y]of[[6.35,.03],[6.7,.10],[7.35,.05]]){p.push(x0+Math.cos(h)*o*S,y0+y,z0+Math.sin(h)*o*S);n.push(0,1,0);c.push(cc.r,cc.g,cc.b);k++}};g(s,cc);g(s+DS/2,cc);const b=k-6;for(let j=0;j<2;j++){const a=b+j;S>0?ix.push(a,a+1,a+3,a+1,a+4,a+3):ix.push(a,a+3,a+1,a+1,a+3,a+4)}}}}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.5,side:T.DoubleSide}));m.receiveShadow=true;root.add(m)}

 // ---- tanaman
 const leafT=tex(256,256,(g,w)=>{for(let i=0;i<620;i++){const a=rnd()*7,r=Math.sqrt(rnd())*104,x=w/2+Math.cos(a)*r,y=w/2+Math.sin(a)*r,l=120+rnd()*110|0;g.save();g.translate(x,y);g.rotate(rnd()*7);g.fillStyle=`rgb(${l},${l},${l*.9|0})`;g.beginPath();g.ellipse(0,0,12,5.5,0,0,7);g.fill();g.restore()}});
 const pineT=tex(256,256,(g,w)=>{g.lineCap='round';for(let b=0;b<9;b++){const y0=20+b*25;for(const s of[-1,1]){const L=26+b*10;for(let k=0;k<L;k+=2.4){const x=w/2+s*k,y=y0+k*.42;const l=110+rnd()*120|0;g.strokeStyle=`rgb(${l},${l},${l})`;g.lineWidth=2;g.beginPath();g.moveTo(x,y-4);g.lineTo(x+s*rr(3,9),y+rr(8,19));g.stroke()}}}});
 const palmT=tex(128,256,(g,w,h)=>{g.lineWidth=4;for(let y=4;y<h-4;y+=5.5){const L=60*Math.sin(Math.min(1,(y+30)/h*1.05)*PI*.9);for(const s of[-1,1]){const l=130+rnd()*100|0;g.strokeStyle=`rgb(${l},${l},${l*.85|0})`;g.beginPath();g.moveTo(w/2,y);g.lineTo(w/2+s*L,y+22);g.stroke()}}g.strokeStyle='#ddd';g.lineWidth=5;g.beginPath();g.moveTo(w/2,0);g.lineTo(w/2,h);g.stroke()});
 const grassT=tex(256,128,(g,w,h)=>{for(let i=0;i<95;i++){const x=w/2+(rnd()+rnd()-1)*(w/2-26),l=120+rnd()*135|0,H=rr(35,118)*(1-Math.abs(x/w-.5)*1.1);g.strokeStyle=`rgb(${l},${l},${l*.8|0})`;g.lineWidth=rr(1.5,3.5);g.beginPath();g.moveTo(x,h);g.quadraticCurveTo(x+rr(-6,6),h-H*.6,x+rr(-26,26),h-H);g.stroke()}});
 function leafMat(map,o={}){const m=new T.MeshLambertMaterial({map,alphaTest:.42,side:T.DoubleSide,vertexColors:true});m.userData.k='leaf'+(leafMat.n=(leafMat.n||0)+1);m.onBeforeCompile=s=>{s.uniforms.uT=uTime;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;varying vec3 vW;').replace('#include <begin_vertex>',`#include <begin_vertex>
   vec3 ip=vec3(0.);
   #ifdef USE_INSTANCING
   ip=instanceMatrix[3].xyz;
   #endif
   float sw=${(o.sway||.012).toFixed(4)}*position.y;transformed.x+=sin(uT*1.7+ip.x*.3+position.y*.5)*sw;transformed.z+=cos(uT*1.3+ip.z*.3)*sw;`);
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
  .replace('#include <opaque_fragment>',`float bk=pow(max(dot(normalize(-vViewPosition),normalize((viewMatrix*vec4(${G3(SUN)},0.)).xyz)),0.),3.);
   outgoingLight+=diffuseColor.rgb*${TRK.city?'.3':TRK.rays?'1.':'.7'}*(vec3(.95,.72,.46)*${TRK.rays?'1.':'.25'}*max(dot(normalize(vViewPosition),normalize((viewMatrix*vec4(${G3(SUN)},0.)).xyz)),0.)+vec3(.16,.18,.20))*${(o.fill||1).toFixed(2)};
   outgoingLight+=diffuseColor.rgb*${TRK.rays?'vec3(1.5,1.05,.45)':TRK.city?'vec3(.05)':'vec3(.10,.12,.12)'}*bk*${(o.back||.9).toFixed(2)};
   #include <opaque_fragment>`)};return m}
 const card=(w,h,c,M,ctr)=>{const g=paint(new T.PlaneGeometry(w,h),c,M);if(ctr){const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){const v=new V3(p.getX(i)-ctr.x,(p.getY(i)-ctr.y)+.3,p.getZ(i)-ctr.z).normalize();n.setXYZ(i,v.x,v.y,v.z)}}return g};
 const uvSolid=g=>{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,.5,.5);return g};
 // pohon rindang
 const shade=(g,y0,y1,lo,hi,rad)=>{const p=g.attributes.position,c=g.attributes.color;for(let i=0;i<p.count;i++){const k=mix(lo,hi,sstep(y0,y1,p.getY(i)+Math.hypot(p.getX(i),p.getZ(i))*rad));c.setXYZ(i,c.getX(i)*k,c.getY(i)*k,c.getZ(i)*k)}return g};
 const treeG=()=>{const L=[];const N=lowEnd?7:9;for(let k=0;k<N;k++){const a=k*2.4,R=k?rr(1.1,2.3):0,c=new V3(Math.cos(a)*R,k?rr(3.0,5.2):5.7,Math.sin(a)*R);for(let i=0;i<7;i++){const s=rr(1.7,2.6),v=.85+rnd()*.35;L.push(card(s,s,new T.Color(v,v,v),MX(c.x+rr(-.6,.6),c.y+rr(-.45,.45),c.z+rr(-.6,.6),rr(-1.1,1.1),rr(0,PI),rr(0,PI)),new V3(c.x*.55,c.y-.9,c.z*.55)))}}return shade(merge(L),2,6.6,.28,1.25,.35)};
 const bushG=(()=>{const L=[];for(let k=0;k<16;k++){const a=rnd()*7,R=rnd()*.8,s=rr(.8,1.35);L.push(card(s,s,'#fff',MX(Math.cos(a)*R,rr(.35,.95),Math.sin(a)*R,rr(-.8,.8),rnd()*3,rnd()*3),new V3(0,.1,0)))}return shade(merge(L),0,1.5,.3,1.2,.3)})();
 const trunkG=merge([cyl(.13,.26,5,7,'#54402e',0,2.4,0),cyl(.06,.12,2.4,5,'#54402e',.6,4.4,0,0,0,-.6),cyl(.06,.12,2.2,5,'#54402e',-.5,4.2,.3,.3,0,.6)]);
 const pineG=(()=>{const L=[];for(let k=0;k<6;k++){const a=k*PI/6,v=.75+rnd()*.3;L.push(card(5.4,9.5,new T.Color(v,v,v),MX(0,7.2,0,0,a,0),new V3(0,5,0)))}for(let k=0;k<6;k++){const r=2.1-k*.28,y=3.4+k*1.35;for(let j=0;j<5;j++){const a=j*1.257+k;L.push(card(r*1.5,r*1.5,new T.Color(.6,.6,.6),MX(Math.cos(a)*r*.55,y,Math.sin(a)*r*.55,-1.15,PI/2-a,0,1),new V3(0,y-1,0)))}}return shade(merge(L),1.5,10.5,.42,1.35,.75)})();
 const pineTr=cyl(.09,.24,9,7,'#6a4a35',0,4.4,0);
 const palmG=(()=>{const L=[];for(let k=0;k<13;k++){const a=k*2.4,up=rr(.1,.75);const g=new T.PlaneGeometry(1.5,4.2,2,6);const p=g.attributes.position;for(let i=0;i<p.count;i++){const t=(2.1-p.getY(i))/4.2,x=p.getX(i);const r=t*3.6;const y=Math.sin(up)*r-1.05*t*t*2.6;p.setXYZ(i,x,y-Math.abs(x)*.35,r)}{const n=g.attributes.normal;for(let i=0;i<n.count;i++){const v=new V3(p.getX(i)*.35,.8,p.getZ(i)*.22).normalize();n.setXYZ(i,v.x,v.y,v.z)}}L.push(paint(g,new T.Color(1,1,1),MX(.9,8.1,0,0,a,0)))}return merge(L)})();
 const palmTr=(()=>{const L=[];for(let i=0;i<8;i++){const t=i/8;L.push(cyl(.13-.03*t,.16-.03*t,1.08,7,i%2?'#80684c':'#8d7455',.9*t*t+.05,i*1.02+.5,0,0,0,-.11*t*1.9))}return merge(L)})();
 const banG=(()=>{const L=[];for(let k=0;k<8;k++){const g=new T.PlaneGeometry(.75,2.6,2,5),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=(1.3-p.getY(i))/2.6,x=p.getX(i)*Math.sin(PI*Math.min(1,t*.9+.12));p.setXYZ(i,x,t*1.9-t*t*1.7-Math.abs(x)*.2,t*1.7)}g.computeVertexNormals();L.push(uvSolid(paint(g,k%3?'#c4c4c4':'#9a9a9a',MX(0,1.7,0,0,k*2.4,0))))}return merge(L)})();
 const teaG=(()=>{const g=new T.SphereGeometry(1,9,5),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+(vn(x*4+9,z*4+y*5+9)-.5)*.35;p.setXYZ(i,x*k*.95,Math.max(-.2,y)*.62*k,z*k*.72)}g.computeVertexNormals();const o=paint(g,'#fff');const c=o.attributes.color;for(let i=0;i<c.count;i++){const v=mix(.35,1.1,clamp(o.attributes.position.getY(i)*1.5,0,1))*(.8+rnd()*.4);c.setXYZ(i,v,v,v)}return o})();
 const tuftG=merge([0,1.05,2.1].map(a=>{const g=card(1.5,.75,'#fff',MX(0,.34,0,0,a,0));const n=g.attributes.normal,c=g.attributes.color,p=g.attributes.position;for(let i=0;i<n.count;i++){n.setXYZ(i,0,1,0);const v=p.getY(i)<.1?.45:1.05;c.setXYZ(i,v,v,v)}return g}));
 const rockG=(()=>{const g=new T.IcosahedronGeometry(1,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.72+vn(x*1.7+20,z*1.7+y*2+20)*.6;p.setXYZ(i,x*k,y*k,z*k)}const o=paint(g,'#fff');o.computeVertexNormals();return o})();
 const Ml=leafMat(leafT),Mp=leafMat(pineT,{sway:.006,back:.6}),Mk=leafMat(palmT,{sway:.02,back:1.1,fill:2}),Mg=leafMat(grassT,{sway:.12,back:1.2}),Mb=new T.MeshLambertMaterial({vertexColors:true}),Mt=new T.MeshLambertMaterial({vertexColors:true}),Mbn=leafMat(leafT,{sway:.03,back:.3});Mbn.map=null;Mbn.alphaTest=0;
 const Mr=new T.MeshStandardMaterial({vertexColors:true,roughness:1,envMapIntensity:.4,flatShading:true});
 const treeA=treeG(),treeB=treeG();
 const bins={};const CH=80;
 function put(kind,x,y,z,ry,s,c,sy){const k=Math.floor(HI.s/CH);((bins[kind]??={})[k]??=[]).push([MX(x,y,z,0,ry,0,s,s*(sy||1),s),c])}
 const P=new V3;
 function place(kind,s,d,ry,sc,c,min=7.2,sink=.05,sy){min+=2.1;d+=d>0?2.1:-2.1;roadPos(s,d,P);const i=Math.round(s/DS),y=H(P.x,P.z,i,70,2);if(Math.abs(HI.d)<min||y<1)return false;const hs=HI.s;if(kind=='grass'||kind=='rock'||kind[0]=='h'){const e=roadPos(s,d+(d>0?1:-1),new V3),dy=Math.abs(H(e.x,e.z,i,70,2)-y);HI.s=hs;if(dy>(kind=='rock'?.9:.75))return false}put(kind,P.x,y-sink,P.z,ry,sc,c,sy);return true}
 const gr=(a,b)=>{const c=new T.Color(a).lerp(new T.Color(b),rnd());c.multiplyScalar(.85+rnd()*.3);return c};
 let cityK={};if(TRK.city)cityK=buildCity(root,bins,P,CH,put);
 if(!TRK.city)for(let s=4;s<LEN-6;s+=2.4){const w=zone(s),r=()=>rnd();
  const ng=lowEnd?3:5;for(let k=0;k<ng;k++){const sd=r()<.5?-1:1;place('grass',s+r()*2,sd*(5.7+r()*r()*14),r()*6,.75+r()*.8,gr(w[0]>.5?'#86a83c':'#a9a052',w[2]>.5?'#86a844':'#d9c27a'),5.4,.05)}
  if(w[0]>.4){for(const sd of[-1,1])for(let k=0;k<(lowEnd?6:9);k++)if(vn(s*.03+sd*9,k*.9)>.2)place('tea',s+r()*.5,sd*(9.5+k*1.95),at(RH,s)*-1+PI/2,.98+r()*.18,gr('#4f8428','#7da637'),8.4,.12);
   if(r()<.05)place(r()<.5?'treeA':'treeB',s,(r()<.5?-1:1)*rr(13,60),r()*6,rr(.8,1.4),gr('#7fa040','#a9a848'),10)}
  if(r()<w[1]*1.5){for(let k=0;k<2;k++)place('pine',s+r()*2,(r()<.4?-1:1)*rr(8.6,r()<.4?14:60),r()*6,rr(.8,1.55),gr('#55763a','#7f8c48'),8.2,.2)}
  if(r()<.42*(1-w[0]*.75)*(1-w[2]*.4)*(1-w[3]*.45))place('bush',s,(r()<.45?-1:1)*rr(8.4,24),r()*6,rr(.7,1.7),gr('#5f7f34','#a39a48'),8,.1);
  if(w[1]>.3&&r()<.12)place('rock',s,(r()<.5?-1:1)*rr(8.5,20),r()*6,rr(.4,1.5),gr('#7d6d5a','#9b8a72'),8);
  if(r()<w[2]*.28)place('palm',s,(r()<.55?-1:1)*rr(9,40),r()*6,rr(.8,1.2),gr('#7d8f38','#a09a45'),8.5,.2);
  if(r()<w[2]*.3)place('ban',s,(r()<.5?-1:1)*rr(9,30),r()*6,rr(.9,1.4),gr('#6d9a35','#9bb046'),8.3);
  if(r()<w[2]*.14)place(r()<.5?'treeA':'treeB',s,(r()<.4?-1:1)*rr(20,60),r()*6,rr(.8,1.3),gr('#76933a','#a8a548'),12);
  if(w[3]>.4){if(r()<.1)place('palm',s,r()<.3?-rr(7.6,9):rr(9,30),r()*6,rr(.7,1.1),gr('#8a9040','#b09c4a'),7.4,.2);if(r()<.3)place('rock',s,rr(7.4,13),r()*6,rr(.35,1.7),gr('#b59f7d','#d5c09a'),7.6,.2);if(r()<.09)place('treeB',s,rr(22,60),r()*6,rr(.5,.9),gr('#8a9644','#b5a552'),10)}
  if(r()<.5)place(r()<.5?'treeA':'treeB',s,(r()<.5?-1:1)*rr(48,190),r()*6,rr(.9,1.9),gr('#6f8a3c','#9a9446'),30,.3)}
 // batu karang di laut
 if(TRK.rays)for(let i=0;i<26;i++){const s=rr(Z3-250,LEN),d=-rr(90,520);roadPos(s,d,P);HI.s=s;const k=rr(4,22);put('stack',P.x,-k*.15,P.z,rnd()*6,k,gr('#b8a180','#d9c39c'),rr(.9,1.7))}

 // ---- benda jalan
 const railG=null;const curveAt=s=>at(RK,s);
 {const p=[],n=[],ix=[],c=[];let on=false,cnt=0;const prof=[[0,.34],[.07,.42],[0,.52],[.07,.62],[0,.72]];
  for(let i=8;i<NR-8;i++){const s=i*DS,w=zone(s),a=!TRK.city&&(w[3]>.5||RK[i]>.004||(w[1]>.5&&RK[i]>-.003));if(a){const h=RH[i],b=cnt;for(const[o,y]of prof){const q=-8.2+o;p.push(RX[i]+Math.cos(h)*q,RY[i]+y,RZ[i]+Math.sin(h)*q);n.push(Math.cos(h),.25,Math.sin(h));c.push(.72,.72,.70);cnt++}if(on)for(let j=0;j<4;j++){const u=b-5+j;ix.push(u,u+5,u+1,u+1,u+5,u+6)}if(i%2==0){HI.s=s;put('rpost',RX[i]-Math.cos(h)*8.3,RY[i]-.1,RZ[i]-Math.sin(h)*8.3,-h,1)}}
   else if(i%4==0&&!TRK.city){HI.s=s;roadPos(s,-7.8,P);put('patok',P.x,P.y-.1,P.z,-RH[i],1)}on=a;
   if(i%5==0&&w[2]<.5&&!TRK.city){HI.s=s;roadPos(s,7.8,P);put('patok',P.x,P.y-.1,P.z,-RH[i],1)}
   if(Math.abs(RK[i])>.0085&&i%5==0){const sd=RK[i]>0?-1:1;HI.s=s;roadPos(s,sd*9,P);put(sd<0?'chevR':'chevL',P.x,P.y-.2,P.z,-RH[i]+(sd<0?-.35:.35),1)}}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,metalness:.55,roughness:.45,side:T.DoubleSide}));m.castShadow=true;root.add(m)}
 const postG=box(.12,.85,.14,'#8d8a82',0,.4,0),patG=merge([0,1,2,3].map(i=>box(.17,.2,.17,i%2?'#23201f':'#f1ebdf',0,.12+i*.2,0)));
 const chev=f=>{const t=tex(128,160,(g,w,h)=>{g.fillStyle='#f6c21c';g.fillRect(0,0,w,h);g.fillStyle='#1d1a18';g.beginPath();const X=x=>f>0?x:w-x;g.moveTo(X(26),14);g.lineTo(X(64),14);g.lineTo(X(108),80);g.lineTo(X(64),146);g.lineTo(X(26),146);g.lineTo(X(70),80);g.fill()});return new T.MeshLambertMaterial({map:t,vertexColors:true})};
 const chG=(()=>{const L=[paint(new T.PlaneGeometry(.75,.95),'#fff',MX(0,1.45,.04))];L.push(uvK(box(.78,.98,.03,'#777',0,1.45,0)));L.push(uvK(cyl(.04,.04,1.6,6,'#888',0,.6,-.02)));return merge(L)})();function uvK(g){const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,.02,.5);return g}
 // tiang listrik dan kabel
 if(!TRK.city){const v=[];let pv=null;for(let s=30;s<LEN-20;s+=50){roadPos(s,10.2,P);const y=H(P.x,P.z,Math.round(s/DS),60,2);HI.s=s;const h=-at(RH,s);put('pole',P.x,y-.3,P.z,h,1);const c=[-1.05,-.35,1.05].map(o=>new V3(P.x+Math.cos(h)*o,y+8.05,P.z-Math.sin(h)*o));if(pv)for(let k=0;k<3;k++){let a=pv[k];for(let j=1;j<=8;j++){const t=j/8,b=pv[k].clone().lerp(c[k],t);b.y-=4*t*(1-t)*1.1;v.push(a.x,a.y,a.z,b.x,b.y,b.z);a=b}}pv=c}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(v,3));root.add(new T.LineSegments(g,new T.LineBasicMaterial({color:0x1c1714})))}
 const poleG=merge([cyl(.1,.16,8.6,8,'#8b8378',0,4.2,0),box(2.4,.11,.11,'#5d4a3a',0,7.9,0),...[-1.05,-.35,1.05].map(o=>cyl(.05,.06,.16,6,'#ece5d6',o,8.02,0))]);
 // rumah
 function house(wall,roof,warung){const L=[box(6,2.9,5,wall,0,1.4,0),box(6.3,.4,5.3,'#8a8177',0,.1,0)];const sh=new T.Shape([[-3.3,0],[3.3,0],[0,2.1]].map(a=>new T.Vector2(...a)));L.push(paint(new T.ExtrudeGeometry(sh,{depth:5.2,bevelEnabled:false}),wall,MX(0,2.8,-2.6,0,0,0,.9,.9,1)));
  for(const s of[-1,1])L.push(box(4.25,.14,6.4,roof,s*1.75,3.62,0,0,0,-s*.58));for(let i=0;i<7;i++)for(const s of[-1,1])L.push(box(4.25,.05,.09,'#6b2f20',s*1.77,3.72,-2.7+i*.9,0,0,-s*.58));
  L.push(box(1,2.1,.1,'#5b3a26',-.2,1.1,2.52),box(1.2,1.1,.1,'#2c3438',-2,1.6,2.52),box(1.2,1.1,.1,'#2c3438',1.8,1.6,2.52),box(1.4,.1,.16,'#f3ead8',-2,2.2,2.54),box(1.4,.1,.16,'#f3ead8',1.8,2.2,2.54));
  if(warung){for(let i=0;i<8;i++)L.push(box(.75,.06,2.2,i%2?'#f5efe2':'#2d7fb8',-2.62+i*.75,2.55,3.55,.28));L.push(box(5,.95,.6,'#c98f4a',0,.5,3.6),cyl(.05,.05,2.3,6,'#ddd',-2.8,1.15,4.5),cyl(.05,.05,2.3,6,'#ddd',2.8,1.15,4.5));for(let i=0;i<9;i++)L.push(box(.28,.35,.28,['#e8442e','#f2b51d','#3b9b4a','#f5f0e4'][i%4],-2+i*.5,1.15,3.6))}return merge(L)}
 const hs=[house('#e9dcc0','#b4482c'),house('#8fc0b4','#a63f28'),house('#e8a98c','#bb5533'),house('#e9dcc0','#a8442a',1)];
 for(let s=Z2+20;s<Z3+10;s+=15)for(const sd of[-1,1]){if(rnd()<.22)continue;const d=sd*(sd<0?rr(12.5,14):rr(13,17)),k=rnd()*4|0;place('h'+k,s+rr(-2,2),d,-at(RH,s)+(sd>0?-PI/2:PI/2)+rr(-.12,.12),rr(.85,1),null,10.5,.35)}
 if(!TRK.city)for(let i=0;i<5;i++)place('h'+(i%3),120+i*125,(i%2?1:-1)*rr(24,34),rr(0,6),.85,null,14,.4);
 // umbul-umbul
 const umb=(a,b)=>{const L=[cyl(.03,.04,4.6,5,'#cbb27a',0,2.3,0)];for(let i=0;i<9;i++){const t=i/9;L.push(box(.62*(1-t*.55),.34,.02,i%2?a:b,.33*(1-t*.5)+t*t*.7,1.5+i*.34,0,0,0,-t*.35))}return merge(L)};
 for(let s=Z2+15;s<Z3;s+=9){HI.s=s;const sd=(s/9|0)%2?1:-1;roadPos(s,sd*8.7,P);put('u'+((s/9|0)%3),P.x,P.y-.1,P.z,-at(RH,s),1)}
 const vMat=Mb;const kinds={grass:[tuftG,Mg,170,0],tea:[teaG,Mt,330,0],treeA:[treeA,Ml,700,1,trunkG],treeB:[treeB,Ml,700,1,trunkG],pine:[pineG,Mp,520,1,pineTr],palm:[palmG,Mk,520,1,palmTr],bush:[bushG,Ml,300,1],ban:[banG,Mbn,260,1],rock:[rockG,Mr,330,1],stack:[rockG,Mr,1e5,0],rpost:[postG,vMat,150,0],patok:[patG,vMat,170,1],chevR:[chG,chev(1),260,1],chevL:[chG,chev(-1),260,1],pole:[poleG,vMat,420,1],h0:[hs[0],vMat,560,1],h1:[hs[1],vMat,560,1],h2:[hs[2],vMat,560,1],h3:[hs[3],vMat,560,1],u0:[umb('#e2372b','#fff4e0'),vMat,240,1],u1:[umb('#f3b71c','#2f8f56'),vMat,240,1],u2:[umb('#2d6fc0','#f3b71c'),vMat,240,1],...cityK};for(const k in kinds)if(kinds[k][1]=='Mb')kinds[k][1]=Mb;
 const wh=new T.Color(1,1,1);
 for(const k in bins){const[g,m,vis,sh,tr]=kinds[k];for(const c in bins[k]){const L=bins[k][c];const mk=(g,m,col)=>{const I=new T.InstancedMesh(g,m,L.length);L.forEach((e,i)=>{I.setMatrixAt(i,e[0]);if(col)I.setColorAt(i,e[1]||wh)});I.castShadow=!!sh;I.receiveShadow=k!='grass'&&!(k=='palm'&&g==palmG);I.computeBoundingSphere();root.add(I);W.chunks.push({m:I,a:c*CH,b:(+c+1)*CH,vis:lowEnd?vis*.8:vis})};mk(g,m,1);if(tr)mk(tr,Mb,0)}}

 // gerbang
 const gate=(s,txt,bg)=>{const g=new T.Group;const t=tex(1024,160,(c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle='#fff8ec';for(let i=0;i<26;i++)if(i%2)c.fillRect(i*w/26,h-22,w/26,22);c.font='italic 800 112px "Barlow Condensed",sans-serif';c.textAlign='center';c.fillText(txt,w/2,112)});
  const b=new T.Mesh(new T.BoxGeometry(17,2.1,.25),new T.MeshBasicMaterial({map:t,color:0xc8c0b8}));b.position.y=6.6;const f=new T.Mesh(merge([-8.5,8.5].flatMap(x=>[cyl(.16,.2,7.8,8,'#f3ead8',x,3.8,0),...[0,1,2,3,4,5].map(i=>cyl(.21,.21,.5,8,bg,x,.6+i,0))])),Mb);g.add(b,f);g.children.forEach(o=>o.castShadow=true);roadPos(s,0,g.position);g.rotation.y=-at(RH,s);root.add(g)};
 gate(46,'MULAI','#d8402a');gate(FIN,'FINIS','#1f7a78');
 // perahu
 if(TRK.rays)for(let i=0;i<7;i++){const g=new T.Mesh(merge([paint(new T.SphereGeometry(1,10,6,0,7,PI/2,PI/2),['#e9e0cc','#2d6fa0','#c8452e'][i%3],MX(0,1,0,0,0,0,5,1.4,1.1)),cyl(.07,.09,8,5,'#5a4634',.4,4.6,0),paint(new T.CylinderGeometry(0,2.9,7,3,1,true),i%2?'#fff3dc':'#e88a3a',MX(.1,5,0,0,0,0,1,1,.06))]),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));roadPos(rr(LEN*.55,LEN),-rr(260,700),g.position);g.position.y=-.5;g.rotation.y=rnd()*6;g.scale.setScalar(1.6);root.add(g)}

 if(TRK.rain){const N=lowEnd?900:2000,p=new Float32Array(N*6),e=new Float32Array(N*2);for(let i=0;i<N;i++){const a=[rnd(),rnd(),rnd()];p.set(a,i*6);p.set(a,i*6+3);e[i*2+1]=1}const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('e',new T.BufferAttribute(e,1));
  W.rv={value:new V3};const m=new T.LineSegments(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:uTime,v:W.rv},vertexShader:'attribute float e;uniform float uT;uniform vec3 v;varying float a;void main(){vec3 B=vec3(34.,20.,50.);vec3 p=position*B;p.y-=uT*(19.+position.x*6.);p.x+=uT*2.;p=mod(p-cameraPosition,B)-B*.5;float L=length(p);p+=cameraPosition;p+=e*(vec3(-.05,.5,0.)+v*.016);a=(1.-e)*smoothstep(1.,4.,L)*.34;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',fragmentShader:'varying float a;void main(){gl_FragColor=vec4(.75,.84,.92,a);}'}));m.frustumCulled=false;m.renderOrder=11;root.add(m)}
 W.dispose=()=>{scene.remove(root);root.traverse(o=>{o.geometry?.dispose();if(o.isInstancedMesh)o.dispose();for(const m of o.material?[].concat(o.material):[]){if(m.map&&m.map!=noiseTex)m.map.dispose();m.dispose()}o.shadow?.map?.dispose()});tmpRT.forEach(t=>t.dispose());q.material.dispose()};
 W.sea=sea;W.sky=sky;
 W.update=(s,cam,bk=25)=>{for(const c of W.chunks)c.m.visible=c.b>s-bk&&c.a<s+c.vis;sea.position.set(cam.x,0,cam.z)};
 return W}

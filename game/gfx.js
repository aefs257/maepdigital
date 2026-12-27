// Grafis: tekstur PBR yang dibuat di GPU, rumput prosedural, properti jalan, kerucut cahaya
let GK=(()=>{try{const v=localStorage.getItem('kelok-gk');if(v!==null)return clamp(+v|0,0,2)}catch(e){}return lowEnd?1:2})();
const PBR={};
// Isi tiap peta: RG = normal, B = kekasaran, A = tinggi
function bakePBR(ren){
 const U=`varying vec2 vUv;uniform sampler2D nt;
 float n(vec2 u,float k){return texture2D(nt,u*k).r;}float n2(vec2 u,float k){return texture2D(nt,u*k).g;}
 vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
 vec2 wor(vec2 u,float k){vec2 p=u*k,c=floor(p),f=fract(p);float m=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),q=mod(c+g,k),o=h2(q);float d=length(g+o-f);if(d<m){m=d;id=o.x;}}return vec2(m,id);}
 float rg(float v){return 1.-abs(v*2.-1.);}`;
 const J={
  aspal:['vec2 w=wor(u,58.),v=wor(u,27.);return .50*(1.-smoothstep(.12,.72,w.x))*(.6+.4*w.y)+.30*(1.-smoothstep(.1,.6,v.x))*step(.45,v.y)+.28*n(u,3.);','.70+.22*n2(u,5.)-.16*h',2.6],
  paving:['vec2 q=u*vec2(6.,12.);q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q);float e=min(min(f.x,1.-f.x)*2.,min(f.y,1.-f.y));float id=h2(mod(floor(q),vec2(6.,12.))).x;return smoothstep(.03,.12,e)*(.66+.2*id)+.10*n(u,11.)+.10*n2(u,24.);','.62+.25*n(u,4.)+.1*(1.-h)',2.2],
  batu:['float a=rg(n(u,2.)),b=rg(n2(u,3.)),c=n(u,9.);return .46*a*a+.34*b*b*b+.24*c+.12*n2(u,21.);','.72+.2*n(u,6.)',3.4],
  tanah:['vec2 w=wor(u,24.);return .42*n(u,3.)+.26*n2(u,7.)+.14*n(u,19.)+.42*(1.-smoothstep(.05,.42,w.x))*step(.62,w.y);','.82+.14*n(u,5.)',2.6],
  pasir:['float r=.5+.5*sin(6.2831853*(u.y*9.+u.x*2.+(n(u,1.)-.5)*2.6));float r2=.5+.5*sin(6.2831853*(u.y*23.-u.x*5.+(n2(u,2.)-.5)*2.));return .52*pow(r,1.5)+.12*r2+.18*n2(u,26.)+.2*n(u,2.);','.86+.1*n(u,8.)',1.9],
  dinding:['float s=n2(u,14.),t=n(u,4.);return .42*s+.3*t+.20*n(u,27.)+.1*rg(n(u,2.));','.70+.24*n(u,3.)',1.5]};
 const z=GK>1?512:256,sc=new T.Scene,cm=new T.OrthographicCamera(-1,1,1,-1,0,1),q=new T.Mesh(new T.PlaneGeometry(2,2));q.frustumCulled=false;sc.add(q);
 for(const k in J){const[h,r,s]=J[k];PBR[k]?.rt.dispose();const rt=new T.WebGLRenderTarget(z,z,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,anisotropy:GK>1?8:4});
  q.material=new T.ShaderMaterial({uniforms:{nt:{value:noiseTex}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:U+`float H(vec2 u){${h}}void main(){vec2 u=vUv;float e=1./${z}.;float h=H(u);vec2 g=vec2(H(u+vec2(e,0.))-H(u-vec2(e,0.)),H(u+vec2(0.,e))-H(u-vec2(0.,e)))*${(s*256/z*2.2).toFixed(2)};vec3 N=normalize(vec3(-g,1.));gl_FragColor=vec4(N.xy*.5+.5,clamp(${r},0.,1.),clamp(h,0.,1.));}`,depthTest:false,depthWrite:false,blending:T.NoBlending});
  ren.setRenderTarget(rt);ren.render(sc,cm);q.material.dispose();PBR[k]=rt.texture;PBR[k].rt=rt}
 ren.setRenderTarget(null)}
const AMAN={transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor};

// Batu PBR: proyeksi menurut sumbu dominan
function batuMat(sk){const m=new T.MeshStandardMaterial({vertexColors:true,roughness:1,envMapIntensity:.45});m.userData.k='batu'+sk;m.onBeforeCompile=s=>{s.uniforms.pR={value:PBR.batu};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 wP;varying vec3 wN;').replace('#include <begin_vertex>','#include <begin_vertex>\nmat4 iM=modelMatrix;\n#ifdef USE_INSTANCING\niM=modelMatrix*instanceMatrix;\n#endif\nwP=(iM*vec4(position,1.)).xyz;wN=normalize(mat3(iM)*normal);');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D pR;varying vec3 wP;varying vec3 wN;vec4 rk0;vec3 rkN;').replace('#include <color_fragment>',`#include <color_fragment>
  vec3 an=pow(abs(normalize(wN)),vec3(4.));an/=an.x+an.y+an.z;vec3 wq=wP*${sk.toFixed(3)};vec4 a=texture2D(pR,wq.zy),b=texture2D(pR,wq.xz),c=texture2D(pR,wq.xy);rk0=a*an.x+b*an.y+c*an.z;
  rkN=vec3(0.,a.y*2.-1.,a.x*2.-1.)*an.x+vec3(b.x*2.-1.,0.,b.y*2.-1.)*an.y+vec3(c.x*2.-1.,c.y*2.-1.,0.)*an.z;
  float la=texture2D(pR,vec2(wP.y*${(sk*.6).toFixed(3)},.3)).a;diffuseColor.rgb*=(.42+1.05*rk0.a)*(.78+.5*la);`).replace('#include <roughnessmap_fragment>','float roughnessFactor=rk0.b;').replace('#include <normal_fragment_maps>','normal=normalize(normal+(viewMatrix*vec4(rkN,0.)).xyz*1.25);')};return m}

// ---- rumput prosedural di GPU: posisi, warna, dan tinggi tanah dibaca dari tekstur jalur
function buildRumput(root,W){
 if(TRK.city&&!TRK.hill||GK<1)return;const M=16,data=new Float32Array(NR*M*2*4),p=new V3,cc=new T.Color,c2=new T.Color,d0=TRK.city?26.5:8.1,dd=TRK.city?1.4:1.25;
 for(let i=0;i<NR;i++)for(let j=0;j<M*2;j++){const sd=j<M?-1:1,jj=j%M,d=sd*(d0+jj*dd+jj*jj*.045),o=(j*NR+i)*4;roadPos(i*DS,d,p);const y=H(p.x,p.z,i,40,2),ok=Math.abs(HI.d)>7.7&&y>1.5&&!(TRK.city&&TRK.mark&&sd>0&&Math.abs(i*DS-TRK.mark*LEN)<60)&&!diJembatan(i*DS);
  const w=zone(HI.s),q=vn(p.x*.06+3,p.z*.06);if(TRK.desert)cc.set('#c2a35c').lerp(c2.set('#9c8648'),q);else if(TRK.city)cc.set('#5f8a36').lerp(c2.set('#8aa84a'),q);else{cc.set('#6d9438').lerp(c2.set('#a2a848'),q);cc.lerp(c2.set(q>.5?'#c9a95a':'#8a9440'),w[3]*.8+w[1]*.35);if(TRK.rain)cc.multiplyScalar(.72)}
  const den=TRK.desert?(q>.58?1:0):q>.14?1:0;data[o]=p.x;data[o+1]=y;data[o+2]=p.z;data[o+3]=ok&&den?1+(cc.r*63|0)*4096+(cc.g*63|0)*64+(cc.b*63|0):0}
 const t=new T.DataTexture(data,NR,M*2,T.RGBAFormat,T.FloatType);t.needsUpdate=true;
 const g=new T.InstancedBufferGeometry,v=[],n=[],ix=[];const B=5;for(let b=0;b<B;b++){const a=b*2.4+.3,cx=Math.cos(a)*.16*(b?1:0),cz=Math.sin(a)*.16*(b?1:0),h=.36+.34*((b*7)%5)/5,l=.16+.05*(b%3),w=.026,dx=Math.cos(a),dz=Math.sin(a),k=v.length/3;
  for(const[y,s,e]of[[0,-1,0],[0,1,0],[.55,-.8,.32],[.55,.8,.32],[1,0,1]]){v.push(cx-dz*w*s+dx*l*e,y*h,cz+dx*w*s+dz*l*e);n.push(dx*.2,1,dz*.2)}ix.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4)}
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(ix);const N=GK>1?11000:4200,a=new Float32Array(N*4);for(let i=0;i<N*4;i++)a[i]=rnd();g.setAttribute('o',new T.InstancedBufferAttribute(a,4));g.instanceCount=N;
 const u=W.uS={value:0},m=new T.MeshLambertMaterial({side:T.DoubleSide});m.userData.k='rumput';m.onBeforeCompile=s=>{Object.assign(s.uniforms,{jT:{value:t},uS:u,uT:uTime});
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nattribute vec4 o;uniform highp sampler2D jT;uniform float uS,uT;varying vec3 gC;`).replace('#include <begin_vertex>',`
   float R=${GK>1?'95.':'68.'};float s0=uS-9.;float gs=s0+mod(o.x*R*7.-s0,R);float fs=clamp(gs/${DS}.,0.,${NR-2}.);float fd=pow(fract(o.y*2.),1.45)*${M-1.01};int si=int(fs),dj=int(fd)+(o.y>.5?${M}:0);float a1=fract(fs),b1=fract(fd);
   vec4 q0=texelFetch(jT,ivec2(si,dj),0);vec3 P0=mix(mix(q0.xyz,texelFetch(jT,ivec2(si+1,dj),0).xyz,a1),mix(texelFetch(jT,ivec2(si,dj+1),0).xyz,texelFetch(jT,ivec2(si+1,dj+1),0).xyz,a1),b1);
   float far=gs-s0;float k=step(.5,q0.w)*(.55+1.0*o.z)*smoothstep(R,R*.72,far)*smoothstep(0.,5.,far);float an=o.w*6.283;mat2 rt=mat2(cos(an),sin(an),-sin(an),cos(an));
   vec3 transformed=position*k;transformed.xz=rt*transformed.xz;float wd=(sin(uT*1.9+P0.x*.22+P0.z*.17)+.5*sin(uT*4.1+P0.x*.9))*.11*position.y*k;transformed.x+=wd;transformed.z+=wd*.6;transformed+=P0;
   float cw=q0.w-1.;gC=vec3(floor(cw/4096.),mod(floor(cw/64.),64.),mod(cw,64.))/63.*(.32+1.5*position.y)*(.8+.45*o.z);`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 gC;').replace('#include <color_fragment>','diffuseColor.rgb=gC;').replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
  .replace('#include <opaque_fragment>',`float bk=pow(max(dot(normalize(-vViewPosition),normalize((viewMatrix*vec4(${G3(SUN)},0.)).xyz)),0.),3.);outgoingLight+=diffuseColor.rgb*(vec3(.20)+${TRK.rays?'vec3(1.3,.95,.4)':'vec3(.1)'}*bk);\n#include <opaque_fragment>`)};
 const ms=new T.Mesh(g,m);ms.frustumCulled=false;ms.receiveShadow=true;ms.userData.r=1;root.add(ms);W.tekJalur=t}

// ---- properti jalan: ribuan benda kecil, satu draw call per jenis per blok
function buildProperti(root,bins,P,CH){
 const add=(k,s,M,c)=>((bins[k]??={})[Math.floor(s/CH)]??=[]).push([M,c]),ok=s=>!diJembatan(s),K={};
 const cap=(r,h,c,x,y,z,rx=0,rz=0)=>paint(new T.CapsuleGeometry(r,h,3,8),c,MX(x,y,z,rx,0,rz)),sph=(r,c,x,y,z,sy=1)=>paint(new T.SphereGeometry(r,10,8),c,MX(x,y,z,0,0,0,1,sy,1));
 const orang=(b,c,h)=>merge([cap(.075,.55,c,-.09,.42,.05,.12),cap(.075,.55,c,.09,.42,-.05,-.12),cap(.15,.36,b,0,1.05,0),cap(.05,.42,b,-.21,1.05,.04,.2,-.12),cap(.05,.42,b,.21,1.05,-.04,-.2,.12),sph(.11,'#9a6844',0,1.56,0,1.15),sph(.118,h,0,1.60,.015,.95)]);
 const motor=c=>merge([paint(new T.TorusGeometry(.24,.06,8,18),'#141416',MX(0,.30,-.62,0,PI/2,0)),paint(new T.TorusGeometry(.24,.06,8,18),'#141416',MX(0,.30,.60,0,PI/2,0)),box(.24,.26,.62,c,0,.62,.36,-.1),box(.26,.11,.72,'#1b1a1c',0,.80,.30),box(.20,.5,.14,c,0,.66,-.42,-.35),box(.3,.2,.16,c,0,.98,-.48),cyl(.022,.022,.62,6,'#26262a',0,1.06,-.42,0,0,PI/2),box(.13,.09,.05,'#fff2cc',0,.95,-.58),box(.14,.07,.05,'#c8281a',0,.72,.72),cyl(.045,.05,.5,8,'#8d9096',.17,.36,.42,PI/2)]);
 K.orang0=[orang('#c8452e','#27303f','#1a1412'),'Mb',150,1];K.orang1=[orang('#e8e2d4','#3b3a38','#1a1412'),'Mb',150,1];K.orang2=[orang('#2f6f8f','#5a4a3a','#d8d2c4'),'Mb',150,1];
 K.motor0=[motor('#b8261a'),'Mp1',170,1];K.motor1=[motor('#23406e'),'Mp1',170,1];
 K.gerobak=[merge([box(1.9,.75,.9,'#2f7f9a',0,.85,0),box(1.95,.06,.95,'#e9dfc8',0,1.25,0),box(1.7,.6,.05,'#cfe2e6',0,1.55,.40),box(2.3,.07,1.4,'#d8452f',0,2.15,0,.06),...[-1,1].flatMap(x=>[cyl(.03,.03,1,6,'#d9d2c0',x*.9,1.7,.4),cyl(.03,.03,1,6,'#d9d2c0',x*.9,1.7,-.4),paint(new T.TorusGeometry(.27,.045,6,16),'#1b1b1d',MX(x*1.0,.30,0,0,PI/2,0))]),box(.4,.28,.4,'#c9cdd0',-.5,1.42,0),box(.3,.2,.3,'#e8b23a',.4,1.38,.1)]),'Mb',190,1];
 K.kursi=[merge([box(1.6,.06,.42,'#8a5a36',0,.46,0),box(1.6,.36,.05,'#8a5a36',0,.78,.22,.12),box(.06,.46,.4,'#2a2b2e',-.65,.23,0),box(.06,.46,.4,'#2a2b2e',.65,.23,0)]),'Mb',130,1];
 K.tong=[merge([cyl(.24,.20,.75,12,'#2f6b46',0,.40,0),cyl(.26,.26,.07,12,'#24523a',0,.80,0)]),'Mb',120,1];
 K.kerucut=[merge([cyl(.03,.17,.62,12,'#f0561e',0,.33,0),cyl(.105,.135,.13,12,'#f4efe4',0,.36,0),box(.42,.04,.42,'#2a2a2c',0,.02,0)]),'Mb',130,1];
 K.ac=[merge([box(.85,.62,.36,'#d8d8d2',0,0,0),cyl(.23,.23,.03,14,'#5b5e62',.12,0,.19,PI/2)]),'Mb',150,0];
 K.toren=[merge([cyl(.75,.75,1.5,14,'#e07a1f',0,1.6,0),cyl(.2,.72,.3,14,'#c96a18',0,2.5,0),...[[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5]].map(a=>box(.08,.9,.08,'#77736b',a[0],.45,a[1]))]),'Mb',420,1];
 const pot=merge([cyl(.42,.32,.6,10,'#b9b1a2',0,.3,0),cyl(.38,.38,.05,10,'#4a3826',0,.6,0)]);K.pot=[pot,'Mb',150,1];
 K.kerikil=[(()=>{const g=new T.IcosahedronGeometry(1,0);return paint(g,'#fff',MX(0,.25,0,0,0,0,1,.6,.8))})(),'Mr',110,0];
 if(TRK.city){const st=TRK.b.set,jl=(s,d,k,ry,sc=1,c)=>{roadPos(s,d,P);add(k,s,MX(P.x,P.y+.11,P.z,0,-at(RH,s)+ry,0,sc),c)};
  for(const sd of[-1,1])for(let s=20;s<LEN-10;s+=GK>1?5.5:9){const r=rnd();if(!ok(s)||!ok(s+8))continue;const d=sd*rr(9.6,st-1.6);
   if(r<.30)for(let i=0;i<1+rnd()*2.6;i++)jl(s+rr(-1,1),d+rr(-.7,.7),'orang'+(rnd()*3|0),rr(0,6.3),rr(.92,1.06));
   else if(r<.46){const n=2+rnd()*5|0;for(let i=0;i<n;i++)jl(s+i*.85,sd*8.75,'motor'+(rnd()*2|0),sd*(1.25+rr(-.12,.12)))}
   else if(r<.53)jl(s,sd*rr(10,11.5),'gerobak',sd>0?-PI/2:PI/2);else if(r<.62)jl(s,sd*(st-2.2),'kursi',sd>0?PI/2:-PI/2);else if(r<.70)jl(s,sd*9.1,'tong',0);else if(r<.80){jl(s,sd*9.3,'pot',0,rr(.9,1.3));roadPos(s,sd*9.3,P);add('bush',s,MX(P.x,P.y+.55,P.z,0,rnd()*6,0,.42),new T.Color('#6f9440'))}else if(r<.83)for(let i=0;i<5;i++)jl(s+i*1.6,sd*7.9,'kerucut',0)}}
 else for(let s=8;s<LEN-8;s+=GK>1?1.1:2.2){const d=(rnd()<.5?-1:1)*(7.5+rnd()*rnd()*9);roadPos(s,d,P);const y=H(P.x,P.z,Math.round(s/DS),40,2);if(Math.abs(HI.d)<7.3||y<1)continue;const v=rr(.6,1.15);add('kerikil',s,MX(P.x,y-.02,P.z,0,rnd()*6,0,rr(.05,.24)),new T.Color(TRK.desert?'#b9794a':'#9c8b74').multiplyScalar(v))}
 return K}

// ---- kerucut cahaya (volumetrik) untuk lampu
const sinarMat=(r,g,b,a)=>new T.ShaderMaterial({...AMAN,side:T.DoubleSide,uniforms:{c:{value:new V3(r,g,b)},a:{value:a},nt:{value:noiseTex},uT:uTime},vertexShader:`varying float vy;varying vec3 vn,vv,vw;void main(){mat4 m=modelMatrix;
 #ifdef USE_INSTANCING
 m=modelMatrix*instanceMatrix;
 #endif
 vec4 w=m*vec4(position,1.);vw=w.xyz;vy=uv.y;vn=normalize(mat3(m)*normal);vv=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:'varying float vy;varying vec3 vn,vv,vw;uniform vec3 c;uniform float a,uT;uniform sampler2D nt;void main(){float f=pow(abs(dot(normalize(vn),normalize(vv))),2.2);float n=.55+.9*texture2D(nt,vw.xz*.035+vec2(uT*.012,vw.y*.03)).r;float L=length(cameraPosition-vw);gl_FragColor=vec4(c,a*f*vy*vy*n*smoothstep(1.5,7.,L)*exp(-L*.007));}'});

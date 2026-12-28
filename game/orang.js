// Karakter: satu badan utuh dengan rangka tulang, semua geometri prosedural. Semua karakter orang dewasa.
const ORANG=(()=>{
 const TL=['hip','perut','dada','leher','kepala','bahuR','sikuR','tanganR','bahuL','sikuL','tanganL','pahaR','lututR','kakiR','pahaL','lututL','kakiL','mata'],IB={};TL.forEach((n,i)=>IB[n]=i);
 const SK=['#e8b894','#d39a72','#bd8158','#a06a45','#84543a'],RB=['#15110f','#241812','#3a2417','#0f0e10'];
 const L1_=.285,L2_=.255;
 function geo(o){
  const f=o.g=='f',P=[],C=[],SI=[],SW=[],IX=[],cc=new T.Color,seg=14;
  const put=(x,y,z,col,w)=>{P.push(x,y-.045*sstep(1.47,1.565,y),z);cc.set(col);C.push(cc.r,cc.g,cc.b);let a=[0,0,0,0],b=[0,0,0,0];w.forEach(([n,v],i)=>{a[i]=IB[n];b[i]=v});SI.push(...a);SW.push(...b);return P.length/3-1};
  // tabung dari cincin mendatar: [x,y,z,rx,rz,warna,bobot,kotak]
  const tab=(R,n=seg,tutup=1)=>{if(!o.halus)n=Math.max(7,n*.72|0);const st=[];for(const[x,y,z,rx,rz,col,w,sq=0]of R){const row=[];for(let i=0;i<n;i++){const a=i/n*PI*2,c=Math.cos(a),s=Math.sin(a),k=1+sq*(Math.abs(c*s)*.55);row.push(put(x+c*rx*k,y,z+s*rz*k,col,w))}st.push(row)}
   for(let r=0;r<st.length-1;r++)for(let i=0;i<n;i++){const a=st[r][i],b=st[r][(i+1)%n],c=st[r+1][i],d=st[r+1][(i+1)%n];R[0][1]>R[R.length-1][1]?IX.push(a,b,c,b,d,c):IX.push(a,c,b,b,c,d)}
   if(tutup)for(const[r,q]of[[0,0],[st.length-1,1]]){const e=R[r],m=put(e[0],e[1],e[2],e[5],e[6]);for(let i=0;i<n;i++){const a=st[r][i],b=st[r][(i+1)%n];(R[0][1]>R[R.length-1][1])!=!!q?IX.push(m,b,a):IX.push(m,a,b)}}};
  const bola=(x,y,z,rx,ry,rz,col,w,fn,n=16,m=12)=>{if(!o.halus){n=Math.max(6,n*.62|0);m=Math.max(4,m*.62|0)}const st=[];for(let j=0;j<=m;j++){const t=j/m*PI,row=[];for(let i=0;i<n;i++){const a=i/n*PI*2;let q=[Math.sin(t)*Math.cos(a),Math.cos(t),Math.sin(t)*Math.sin(a)];if(fn)q=fn(...q);row.push(put(x+q[0]*rx,y+q[1]*ry,z+q[2]*rz,typeof col=='function'?col(...q):col,w))}st.push(row)}for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=st[j][i],b=st[j][(i+1)%n],c=st[j+1][i],d=st[j+1][(i+1)%n];IX.push(a,b,c,b,d,c)}};
  const sk=o.sk,sh=o.sh,pa=o.pa,H=n=>[[n,1]],B=(a,b,t)=>[[a,1-t],[b,t]];
  // badan
  const rok=o.rok,bw=f?.93:1;
  tab([[0,.86,.0,f?.140:.130,.100,rok||pa,H('hip')],[0,.92,.004,f?.166:.156,f?.118:.112,rok||pa,H('hip')],[0,.985,0,f?.158:.152,f?.112:.108,rok||pa,H('hip')],[0,.99,0,f?.160:.158,f?.114:.112,sh,H('hip')],[0,1.07,0,f?.126:.146,f?.094:.102,sh,B('hip','perut',.6)],[0,1.16,-.002,f?.128:.156,f?.098:.104,sh,B('perut','dada',.5)],[0,1.25,f?-.016:-.008,f?.147:.176,f?.120:.114,sh,H('dada')],[0,1.33,f?-.013:-.006,f?.154:.190,f?.116:.114,sh,H('dada')],[0,1.40,0,f?.160:.196,f?.092:.098,sh,H('dada')],[0,1.442,.004,f?.132:.160,f?.070:.076,sh,H('dada')],[0,1.475,.006,.066,.060,sh,H('dada')]],18);
  // leher
  tab([[0,1.44,.006,.056*bw,.056,sk,H('dada')],[0,1.49,.004,.049*bw,.052,sk,B('dada','leher',.6)],[0,1.56,-.004,.047*bw,.052,sk,B('leher','kepala',.6)],[0,1.60,-.004,.046,.050,sk,H('kepala')]],12,0);
  if(o.kerah)tab([[0,1.455,.004,.074,.070,o.kerah,H('dada')],[0,1.495,.006,.062,.064,o.kerah,H('dada')]],14,0);
  // lengan
  const pj=o.panjang;for(const s of[1,-1]){const n=s>0?'R':'L',x=s*(f?.176:.206),r=f?.87:1,u='bahu'+n,e='siku'+n,h='tangan'+n,sl=y=>pj||y>1.255?sh:sk,g=y=>pj?1.14:y>1.255?1.2:1;
   bola(x-s*.012,1.375,.002,.056*r,.066,.056*r,sh,[['dada',.4],[u,.6]],null,12,8);
   tab([[x-s*.004,1.40,0,.053*r,.054*r,sh,[['dada',.25],[u,.75]]],[x,1.34,0,.049*r*g(1.34),.052*r*g(1.34),sh,H(u)],[x,1.262,0,.045*r*g(1.262),.047*r*g(1.262),sh,H(u)],[x,1.25,0,.043*r*g(1.25),.045*r*g(1.25),sl(1.25),H(u)],[x,1.18,0,.040*r*g(0),.041*r*g(0),sl(1.18),B(u,e,.2)],[x,1.135,0,.038*r*g(0),.040*r*g(0),sl(1),B(u,e,.5)],[x,1.09,0,.039*r*g(0),.040*r*g(0),sl(1),B(u,e,.8)],[x,1.0,0,.034*r*g(0),.036*r*g(0),sl(1),H(e)],[x,.90,0,.026*r*(pj?1.35:1),.029*r*(pj?1.3:1),sl(1),H(e)],[x,.897,0,.021*r,.025*r,sk,H(e)],[x,.868,0,.018*r,.026*r,sk,H(h)]],12);
   bola(x,.832,-.002,.019,.056,.036*r,sk,H(h),null,10,8);bola(x-s*.002,.785,-.006,.014,.034,.028*r,sk,H(h),null,8,6);bola(x-s*.006,.838,-.036,.011,.030,.012,sk,H(h),null,8,6);if(o.gelang&&s>0)tab([[x,.905,0,.031,.034,o.gelang,H(e)],[x,.885,0,.031,.034,o.gelang,H(e)]],12,0)}
  // kaki
  const pd=o.pendek;for(const s of[1,-1]){const n=s>0?'R':'L',x=s*.084,p='paha'+n,k='lutut'+n,a='kaki'+n,cl=y=>rok&&y<.9?(y<.5?sk:sk):pd&&y<.56?sk:pa,q=y=>rok?.9:pd&&y<.56?.9:1.08;
   tab([[x,.93,.0,.076,.094,cl(1),[['hip',.6],[p,.4]]],[x,.84,0,.083*q(.84),.092*q(.84),cl(.84),B('hip',p,.8)],[x,.70,0,.072*q(.7),.080*q(.7),cl(.7),H(p)],[x,.57,-.002,.061*q(.57),.066*q(.57),cl(.57),H(p)],[x,.52,-.004,.058*q(.5),.062*q(.5),cl(.5),B(p,k,.4)],[x,.47,-.002,.056*q(.4),.060*q(.4),cl(.4),B(p,k,.8)],[x,.37,.012,.054*q(.3),.063*q(.3),cl(.3),H(k)],[x,.22,.008,.043*q(.2)*(rok||pd?1:1.12),.050*q(.2)*(rok||pd?1:1.12),cl(.2),H(k)],[x,.09,.004,.036*(rok||pd?1:1.5),.042*(rok||pd?1:1.45),cl(.1),B(k,a,.4)],[x,.055,.004,.036,.045,cl(.1),H(a)]],14);
   const se=o.sepatu;bola(x,.050,-.052,.046,.052,.128,se,H(a),(X,Y,Z)=>[X*(1-.12*sstep(.2,1,-Z)),Y<-.62?-.62:Y*(1-.45*sstep(-.1,1,-Z)),Z],14,10);tab([[x,.022,-.052,.047,.128,o.sol||'#e9e4da',H(a)],[x,.0,-.052,.048,.130,o.sol||'#e9e4da',H(a)]],16)}
  if(rok){const n=20,R=[[.99,.160,.116],[.90,.178,.130],[.78,.196,.150],[.64,.212,.172],[.52,.224,.190]],st=[];for(const[y,rx,rz]of R){const row=[],t=clamp((.96-y)/.44,0,1);for(let i=0;i<n;i++){const a=i/n*PI*2,c=Math.cos(a),w=1+.03*Math.sin(a*9)*t,m=clamp(.5+c*.9,0,1)*t*.62;row.push(put(c*rx*w,y,Math.sin(a)*rz*w,rok,[['hip',1-t*.62],['pahaR',m],['pahaL',t*.62-m]]))}st.push(row)}for(let r=0;r<R.length-1;r++)for(let i=0;i<n;i++){const a=st[r][i],b=st[r][(i+1)%n],c=st[r+1][i],d=st[r+1][(i+1)%n];IX.push(a,b,c,b,d,c)}}
  // kepala
  const K=H('kepala'),hx=f?.080:.085,rah=(X,Y,Z)=>{const d=sstep(.05,1,-Y);return[X*(1-(f?.36:.26)*d),Y*(Y<0?1.03:1),Z*(1-.10*d)-(Z<0?.05*d:0)+(Z>0?.02:0)]};
  bola(0,1.665,-.004,hx,.114,.098,sk,K,rah,26,20);
  for(const s of[-1,1]){const x=s*.0335,y=1.673;
   bola(x,y,-.0815,.0195,.0115,.0125,'#7a4a34',K,null,12,8);bola(x,y,-.0845,.0175,.0098,.0125,'#f6f1ea',K,null,12,8);bola(x,y,-.0945,.0078,.0082,.0040,o.eye,K,null,12,6);bola(x,y,-.0973,.0040,.0042,.0020,'#0b0807',K,null,8,6);bola(x-.0022,y+.0028,-.0988,.0015,.0015,.0009,'#ffffff',K,null,6,4);
   tab([[x-s*.001,y+.0118,-.0880,.0185,.0085,f?'#1a100c':'#3a241a',K],[x-s*.001,y+(f?.0092:.0102),-.0905,.0178,.0076,f?'#1a100c':'#3a241a',K]],10);
   bola(x,y+.001,-.0865,.0205,.0126,.0150,sk,H('mata'),null,12,8);bola(x,y-.0062,-.0985,.0170,.0014,.0034,'#1a100c',H('mata'),(X,Y,Z)=>[X,Y+X*X*2.2,Z+X*X*1.2],10,4);
   bola(x+s*.003,y+.0245,-.0895,.0215,f?.0027:.0042,.0050,o.alis||o.rb,K,(X,Y,Z)=>[X,Y-(X*s-.1)*(X*s-.1)*1.3,Z],10,6);
   bola(s*(hx+.002),1.664,.004,.011,.027,.017,sk,K,null,10,8)}
  bola(0,1.652,-.101,.0085,.024,.013,sk,K,(X,Y,Z)=>[X*(1-.45*sstep(-.2,1,Y)),Y,Z*(1-.62*sstep(-.4,1,Y))],10,8);bola(0,1.6335,-.1055,.0135,.0085,.011,sk,K,null,10,6);
  const bb=o.bibir||(f?'#b6525a':'#a06c5a');bola(0,1.6095,-.0940,.0215,.0050,.0090,bb,K,(X,Y,Z)=>[X,Y*(1-.4*X*X)+.25*Math.exp(-X*X*14)*-.6*(Y>0?1:0),Z],12,6);bola(0,1.6020,-.0935,.0185,.0062,.0095,bb,K,null,12,6);bola(0,1.6058,-.1000,.0195,.0011,.0030,'#4a1f1c',K,null,10,4);
  if(o.jenggot){bola(0,1.640,-.008,hx*1.02,.092,.096,'#2a1d17',K,(X,Y,Z)=>{const q=rah(X,Y,Z),k=(Y>-.26-.12*Math.abs(X)||Z>.35||(Y>-.62&&Math.abs(X)<.34&&Z<0))?.86:1;return[q[0]*k,q[1]*k,q[2]*k]},24,18);bola(0,1.6185,-.0965,.0250,.0035,.0060,'#2a1d17',K,null,10,6)}
  // rambut: bagian muka disusutkan ke dalam kepala
  const muka=(lo,hi)=>(X,Y,Z)=>{const batas=hi-.20*Math.abs(X)*(o.poni?-1:1);const m=Math.max((1-sstep(-.16,-.06,Z))*(1-sstep(batas-.05,batas+.05,Y)),(1-sstep(.26,.34,Z))*(1-sstep(Math.min(lo+.1,-.02)-.05,Math.min(lo+.1,-.02)+.05,Y))*sstep(.42,.55,Math.abs(X)),1-sstep(lo-.05,lo+.05,Y)),k=mix(1,.80,m);return[X*k,Y*k,Z*k]};
  const rb=o.rb;
  if(o.gaya=='hijab'){const h=o.hij;bola(0,1.667,.010,.103,.133,.120,h,K,(X,Y,Z)=>{const a=X/.66,b=(Y+.02)/.80,k=mix(1,.72,(1-sstep(-.08,.02,Z))*(1-sstep(.86,1.10,a*a+b*b)));return[X*k,Y*k,Z*k]},44,34);tab([[0,1.585,.012,.092,.098,h,K],[0,1.53,.008,.112,.108,h,B('kepala','dada',.6)],[0,1.46,0,.168,.122,h,H('dada')],[0,1.38,-.004,.212,.140,h,H('dada')],[0,1.31,-.008,.205,.146,h,H('dada')]],20,0)}
  else{const cz=o.gaya=='cepak'?1.03:1.10;bola(0,1.683,.010,(hx+.004)*cz,.108*cz,.103*cz,rb,K,muka(o.gaya=='cepak'?-.35:-.55,o.gaya=='cepak'?.42:.50),44,32);
   if(o.gaya=='rapi')bola(-.012,1.768,-.040,.078,.032,.062,rb,K,(X,Y,Z)=>[X,Y-X*.25,Z],16,10);
   if(o.gaya=='panjang'){tab([[0,1.72,.048,.088,.062,rb,K],[0,1.62,.058,.096,.052,rb,K],[0,1.52,.070,.104,.044,rb,B('kepala','dada',.4)],[0,1.42,.092,.108,.036,rb,B('kepala','dada',.8)],[0,1.32,.108,.096,.028,rb,H('dada')],[0,1.24,.110,.060,.016,rb,H('dada')]],16);for(const s of[-1,1])tab([[s*.070,1.76,-.010,.004,.010,rb,K],[s*.084,1.71,-.016,.016,.036,rb,K],[s*.092,1.62,-.012,.017,.036,rb,K],[s*.096,1.53,.0,.015,.030,rb,B('kepala','dada',.5)],[s*.098,1.45,.008,.008,.018,rb,H('dada')]],8)}
   if(o.gaya=='sanggul')bola(0,1.735,.118,.046,.044,.042,rb,K,null,14,10);
   if(o.gaya=='topi'){tab([[0,1.715,.004,.101,.114,o.topi,K],[0,1.765,.006,.096,.108,o.topi,K],[0,1.797,.010,.060,.070,o.topi,K]],20);bola(0,1.716,-.130,.074,.007,.070,o.topi,K,null,16,6)}}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(SI,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(SW,4));g.setIndex(IX);g.computeVertexNormals();return g}
 const POS=o=>{const a=o.g=='f'?.176:.206;return{hip:[0,.95,0],perut:[0,1.08,0],dada:[0,1.20,0],leher:[0,1.48,.004],kepala:[0,1.53,0],bahuR:[a,1.41,0],sikuR:[a,1.41-L1_,0],tanganR:[a,1.41-L1_-L2_,0],bahuL:[-a,1.41,0],sikuL:[-a,1.41-L1_,0],tanganL:[-a,1.41-L1_-L2_,0],pahaR:[.084,.92,0],lututR:[.084,.50,0],kakiR:[.084,.085,0],pahaL:[-.084,.92,0],lututL:[-.084,.50,0],kakiL:[-.084,.085,0],mata:[0,1.628,-.075]}},IND={perut:'hip',dada:'perut',leher:'dada',kepala:'leher',bahuR:'dada',sikuR:'bahuR',tanganR:'sikuR',bahuL:'dada',sikuL:'bahuL',tanganL:'sikuL',pahaR:'hip',lututR:'pahaR',kakiR:'lututR',pahaL:'hip',lututL:'pahaL',kakiL:'lututL',mata:'kepala'};
 let MT;const mat=()=>MT||(MT=new T.MeshStandardMaterial({vertexColors:true,roughness:.72,envMapIntensity:.55}),MT.userData.k='orang',MT.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','gl_FragColor.a=0.;')},MT);
 const DW=new V3(0,-1,0),a1=new V3,a2=new V3,a3=new V3,a4=new V3,qa=new T.Quaternion,qb=new T.Quaternion,eu=new T.Euler;
 const MT0=new V3(0,.031,-.104);
 class Orang{
  constructor(scene,o){this.o=o;this.D={};this.x=this.z=this.y=0;this.h=0;this.w=0;this.kd=rnd()*4;this.merem=0;this.tR=new V3;this.tL=new V3;if(!scene)return;const g=this.g=new T.Group,ms=this.m=new T.SkinnedMesh(geo(o),mat()),ps=POS(o),B=this.B={};for(const n of TL){const b=B[n]=new T.Bone;b.name=n}for(const n of TL){const p=IND[n],a=ps[n],c=p?ps[p]:[0,0,0];B[n].position.set(a[0]-c[0],a[1]-c[1],a[2]-c[2]);(p?B[p]:ms).add(B[n])}
   ms.updateMatrixWorld(true);ms.bind(new T.Skeleton(TL.map(n=>B[n])));ms.castShadow=ms.receiveShadow=true;ms.frustumCulled=false;g.add(ms);g.scale.setScalar(o.tinggi||1);scene.add(g);
   B.mata.scale.setScalar(.01)}
  // pose: sasaran sudut tiap sendi, dihaluskan
  pose(T0,dt,k=10){const e=1-Math.exp(-dt*k),D=this.D;for(const n in N0)D[n]=mix(D[n]||0,T0[n]||0,e);const B=this.B,d=D;
   B.hip.position.y=(this.hy||.95)+d.turun;B.hip.position.z=d.maju;B.hip.rotation.set(d.hx,d.hy,d.hz);B.perut.rotation.set(d.px*.5,d.py*.5,d.pz*.5);B.dada.rotation.set(d.px*.5,d.py*.5,d.pz*.5);B.leher.rotation.set(d.nx*.45,d.ny*.4,d.nz*.4);B.kepala.rotation.set(d.nx*.55,d.ny*.6,d.nz*.6);
   B.bahuR.rotation.set(d.aRx,0,d.aRz);B.sikuR.rotation.set(d.eR,0,0);B.bahuL.rotation.set(d.aLx,0,-d.aLz);B.sikuL.rotation.set(d.eL,0,0);
   B.pahaR.rotation.set(d.lRx,0,d.lRz);B.lututR.rotation.x=d.kR;B.kakiR.rotation.x=d.fR;B.pahaL.rotation.set(d.lLx,0,-d.lLz);B.lututL.rotation.x=d.kL;B.kakiL.rotation.x=d.fL;
   if(B.tanganR.quaternion.w<1){B.tanganR.quaternion.identity();B.tanganL.quaternion.identity()}this.kd-=dt;if(this.kd<-.13)this.kd=2+rnd()*4;const m=Math.max(this.merem,this.kd<0?1:0);this.kedip(m,dt);
   this.g.position.set(this.x,this.y,this.z);this.g.rotation.y=-this.h}
  kedip(m,dt){const B=this.B,s=B.mata.scale.y;B.mata.scale.setScalar(mix(s,m?1:.01,1-Math.exp(-dt*(this.merem?7:40))))}
  // tangan meraih titik dunia
  raih(n,t,w,luar=.6,arah){if(w<.01)return;const L1=this.l1||L1_,L2=this.l2||L2_,B=this.B,s=n=='R'?1:-1,u=B['bahu'+n],e=B['siku'+n];u.parent.updateWorldMatrix(true,false);a1.copy(t);u.parent.worldToLocal(a1).sub(u.position);let d=a1.length();const mx=(L1+L2+.03)*.995;if(d>mx){a1.multiplyScalar(mx/d);d=mx}d=Math.max(d,.12);const LL=L2+.03,c=clamp((L1*L1+d*d-LL*LL)/(2*L1*d),-1,1),A=Math.acos(c);a2.copy(a1).normalize();a3.set(s*luar,-.7,.25).addScaledVector(a2,-a2.dot(a3)).normalize();
   a4.copy(a2).multiplyScalar(Math.cos(A)).addScaledVector(a3,Math.sin(A));qa.setFromUnitVectors(DW,a4);u.quaternion.slerp(qa,w);a3.copy(a4).multiplyScalar(-L1).add(a1).normalize();qb.copy(u.quaternion).invert();a3.applyQuaternion(qb);qa.setFromUnitVectors(DW,a3);e.quaternion.slerp(qa,w);const k=B['tangan'+n];k.quaternion.identity();if(arah){e.updateWorldMatrix(true,false);e.matrixWorld.decompose(a1,qb,a4);a2.copy(arah).normalize().applyQuaternion(qb.invert());qa.setFromUnitVectors(DW,a2);k.quaternion.slerp(qa,w*.85)}}
  mulut(o){return this.B.kepala.localToWorld(o.copy(this.mt||MT0))}
  jalan(v,dt,o={}){const r=sstep(2.6,4.6,v),f=v<.1?0:mix(1.05,1.42,r)*mix(1,v/1.5,.45*(1-r));this.w+=dt*f*PI*2*.92;const s=Math.sin(this.w),c=Math.cos(this.w),m=clamp(v/1.3,0,1),am=m*mix(.46,.86,r),T0={};const br=Math.sin(performance.now()*.0016+this.kd0||0)*.012;
   T0.lRx=s*am+r*.12*m;T0.lLx=-s*am+r*.12*m;T0.kR=-(.10*m+Math.max(0,c)*mix(.95,1.75,r)*m);T0.kL=-(.10*m+Math.max(0,-c)*mix(.95,1.75,r)*m);T0.fR=clamp(-T0.lRx-T0.kR,-.3,.35)*.6*m;T0.fL=clamp(-T0.lLx-T0.kL,-.3,.35)*.6*m;
   T0.aRx=-s*am*.85;T0.aLx=s*am*.85;T0.aRz=.09+r*.10;T0.aLz=.09+r*.10;T0.eR=.16+m*.18+r*1.15;T0.eL=.16+m*.18+r*1.15;T0.px=-.02-r*.20+br;T0.py=-s*.13*m;T0.hy=s*.09*m;T0.hz=c*.03*m;T0.turun=-.012*m-Math.abs(s)*mix(.022,.05,r)*m;T0.nx=r*.12;if(this.o.g=='f'){T0.hy*=1.7;T0.hz*=2.2;T0.lRz=T0.lLz=-.03*m;T0.aRz-=.03;T0.aLz-=.03;T0.px+=.02;if(m<.1){T0.hz=.035;T0.lLx=.07;T0.kL=-.16;T0.pz=-.03}}Object.assign(T0,o);return T0}
 }
 const N0={};for(const n of'turun maju hx hy hz px py pz nx ny nz aRx aRz eR aLx aLz eL lRx lRz kR fR lLx lLz kL fL'.split(' '))N0[n]=0;
 const BJ=['#c8452e','#2f6f8f','#e8e2d4','#3f7a55','#d9a02e','#7a4a7a','#33415c','#b8657a','#5f8f8a','#22262c'],CL=['#27303f','#3b3a38','#4a5a72','#5a4a3a','#1d2028','#7b745f'],RK=['#7a3b4a','#33415c','#c9a27a','#2f5f55'];
 const pk=a=>a[rnd()*a.length|0];
 function acak(g){g=g||(rnd()<.5?'f':'m');const o={g,sk:pk(SK),rb:pk(RB),eye:pk(['#3a2214','#2a180e','#4a2f1a']),sh:pk(BJ),pa:pk(CL),sepatu:pk(['#e9e6df','#1c1c1f','#7a4a2e','#b8402e']),panjang:rnd()<.4,tinggi:g=='f'?rr(.92,.98):rr(.97,1.04)};
  if(g=='f'){o.gaya=pk(['panjang','sanggul','hijab','hijab','panjang']);if(o.gaya=='hijab'){o.hij=pk(['#d9c3a4','#33506e','#8a4a5c','#3f6350','#ece7dc','#222428']);o.panjang=true}else if(rnd()<.45){o.rok=pk(RK)}}
  else{o.gaya=pk(['cepak','rapi','topi','rapi']);o.topi=pk(['#22262c','#b8402e','#33506e']);o.jenggot=rnd()<.3;o.pendek=rnd()<.2;if(rnd()<.4)o.kerah=o.sh}return o}
 return{Orang,acak}})();
// lampu ruangan: posisi dan terang (0 di luar rumah)
ORANG.dalam={value:0};ORANG.lampu={value:[0,1,2].map(()=>new T.Vector4(0,0,0,0))};
// berbaring di kasur: kepala ke arah +x, muka condong sebesar 'c' dari atas ke arah +z
ORANG.baring=(o,x,y,z,c,T0,dt)=>{o.pose({...T0},dt,6);const V=ORANG.W||(ORANG.W=[new V3,new V3,new V3,new T.Matrix4]);V[1].set(1,0,0);V[2].set(0,-Math.cos(c),-Math.sin(c));V[0].crossVectors(V[1],V[2]);V[3].makeBasis(V[0],V[1],V[2]);o.g.quaternion.setFromRotationMatrix(V[3]);o.g.position.set(x,y,z);o.g.updateMatrixWorld(true)};
// dua orang dewasa saling mendekap; S = {x,z,h} titik tengah dan arah a. Jarak, tunduk, dan jinjit dikoreksi dari posisi mulut.
ORANG.peluk=(a,b,jenis,t,dt,S)=>{const cium=jenis=='cium',m=sstep(0,.7,t),go=Math.sin(t*1.3)*.02,V=ORANG.V||(ORANG.V=[new V3,new V3,new V3]);
 if(S.k===undefined){S.k=0;S.g=0}const mundur=1-sstep(0,.6,t),jr=(cium?.31+S.g:.265)+mundur*.30,sp=cium?0:.055*m,fx=Math.sin(S.h),fz=-Math.cos(S.h),rx=Math.cos(S.h),rz=Math.sin(S.h),tinggiA=a.g.scale.y>=b.g.scale.y;
 for(const[p,q,s]of[[a,b,1],[b,a,-1]]){p.x=S.x-fx*s*jr/2-rx*s*sp;p.z=S.z-fz*s*jr/2-rz*s*sp;p.h=s>0?S.h:S.h+PI;const tall=(p==a)==tinggiA,k=S.k;
  p.merem=t>(cium?.45:.8)?1:0;const jj=tall?0:(cium?k*.075:0);
  p.pose({...p.jalan(0,dt),px:cium?(tall?-.10-.24*k:-.10+.06*k):-.06,pz:go*s,hz:go*.4,nx:cium?(tall?-.10-.42*k:.10+.36*k):(tall?-.12:.16),nz:cium?.30:-.22,ny:cium?0:.22,aRz:.3,aLz:.3,turun:jj,fR:-jj*7,fL:-jj*7},dt,7);
  const tg=p.o.g=='f'&&q.o.g=='m',sy=q.g.scale.y,f1=fx*s,f2=fz*s,r1=rx*s,r2=rz*s;
  for(const[n,sd]of[['R',1],['L',-1]]){const y=(tg?1.385:n=='R'?1.26:1.09)*sy,dp=tg?.05:.085,l=(tg?.095:n=='R'?.10:.115)*sd;V[0].set(q.x+f1*dp+r1*l,y+q.y,q.z+f2*dp+r2*l);V[1].set(-r1*sd+f1*.25,tg?.1:n=='R'?.25:-.05,-r2*sd+f2*.25);p.raih(n,V[0],m,tg?1.1:1.2,V[1])}}
 if(cium&&t>.3){const T=tinggiA?a:b,R=tinggiA?b:a;T.mulut(V[0]);R.mulut(V[1]);S.k=clamp(S.k+(V[0].y-V[1].y)*dt*24,0,1.25);a.mulut(V[0]);b.mulut(V[1]);S.g=clamp(S.g-((V[1].x-V[0].x)*fx+(V[1].z-V[0].z)*fz+.012)*dt*9,-.12,.24)}
};

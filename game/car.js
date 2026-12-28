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
   BK:[[-2.24,.70,.24,.42,.47,0],[-2.16,.86,.19,.48,.54,0],[-1.95,.95,.16,.585,.625,0],[-1.36,.995,.155,.725,.768,-.022],[-.85,.95,.155,.735,.80,-.01],[-.2,.915,.155,.80,.88,0],[.4,.955,.155,.875,.95,.01],[1.0,1.02,.16,.93,.985,.0],[1.4,1.035,.18,.94,.995,-.01],[1.85,.995,.25,.92,.985,0],[2.12,.93,.36,.88,.965,0],[2.2,.88,.42,.84,.94,0]],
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
 // mesin: silinder, amplitudo tiap ledakan, turbo
 const MS=[[8,[1,.55,.9,.5,.95,.6,.8,.65],0],[4,[1,.8,.95,.75],1],[8,[1,.3,.85,.9,.35,1,.5,.75],0],[10,[1,.9,.95,.85,1,.88,.96,.86,.98,.9],0],[12,[1,.82,.95,.8,.98,.84,.94,.8,1,.82,.93,.85],1],[4,[1,.7,.9,.85],0],[6,[1,.72,.9,.78,.95,.7],1],[6,[1,.45,.85,.6,.95,.4],1]];
 // kit garasi: cat, velg, warna velg, sayap, tinggi, lebar, garis, warna garis, lampu kolong
 const BATAS=[5,5,7,5,3,2,5,7,8],bawaan=k=>[0,MOD[k].rim,0,0,k==7?2:1,0,MOD[k].stripe,0,0];
 const baca=(x,k)=>{const d=bawaan(k);return typeof x=='string'&&/^\d{9}$/.test(x)?d.map((v,i)=>+x[i]<BATAS[i]?+x[i]:v):d};
 const VW2=['#ffffff','#c9ced6','#17181b','#d8a548','#f1f1ee','#b5281c','#a0693c'],GW=['','#f7f1e4','#17171a','#f4c02a','#d3200f','#1f6fe0','#2f9d5a'],NW=[null,[.25,.75,3.2],[3.2,.16,.12],[.2,2.6,.7],[2.4,.35,2.8],[3,1.5,.2],[2.4,2.4,2.6],[.15,2.4,2.8]];
 const profB=(BK,z)=>{const[,w,b,s,t,c]=key(BK,z);return[V(w*.86,b,z),V(w*.965,b+.05,z),V(w*.985,mix(b,s,.42),z),V(w,mix(b,s,.8),z),V(w*.965,s,z),V(w*.84,t,z),V(w*.55,t+c*.7+.008,z),V(w*.25,t+c+.014,z),V(0,t+c+.016,z)]};
 // spatbor menggembung dan cekungan pintu
 const otot=lb=>(x,y,z)=>{const q=sstep(.55,.85,Math.abs(x));let o=0;for(const c of[-1.36,1.32]){const d=(Math.hypot(y-.342,z-c)-.42)/.13;o+=(lb?.085:.03)*Math.exp(-d*d)*(z>0?1.1:1)}const e=(y-.47)/.12;o-=.034*Math.exp(-e*e)*sstep(-.95,-.45,z)*(1-sstep(.3,.8,z));return x+Math.sign(x)*o*q};
 const sisi=(BK,y,z,f)=>{const c=new T.CatmullRomCurve3(profB(BK,z),false,'catmullrom',.5).getPoints(40);let m=0;for(let i=0;i<40;i++){const a=c[i],b=c[i+1];if((a.y-y)*(b.y-y)<=0)m=Math.max(m,mix(a.x,b.x,(y-a.y)/((b.y-a.y)||1)))}return f(m||key(BK,z)[1]*.9,y,z)};
 const cap=(g,f)=>{g=paint(g,'#fff');const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,0,f);return g};
 function loft(z0,z1,NZ,NU,prof,flag,cap,geser){const p=[],u=[],ix=[],C=2*NU+1;for(let i=0;i<=NZ;i++){const z=mix(z0,z1,i/NZ),cv=new T.CatmullRomCurve3(prof(z),false,'catmullrom',.5);const pt=cv.getPoints(NU);for(let j=0;j<C;j++){const q=pt[NU-Math.abs(j-NU)];const s=j<NU?-1:1;p.push(geser?geser(q.x*s,q.y,q.z):q.x*s,q.y,q.z);u.push((NU-Math.abs(j-NU))/NU,flag)}}
  for(let i=0;i<NZ;i++)for(let j=0;j<C-1;j++){const a=i*C+j,b=a+1,c=a+C,d=c+1;ix.push(a,c,b,b,c,d)}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();const L=[paint(g,'#fff')];
  if(cap)for(const[i,nz]of[[0,-1],[NZ,1]]){const b=i*C*3,q=[],n=[],uu=[];let cy=0;for(let j=0;j<C;j++)cy+=p[b+j*3+1]/C;const P=j=>[p[b+j*3],p[b+j*3+1],p[b+j*3+2]];for(let j=0;j<C;j++){const A=P(j),B=P((j+1)%C),M=[0,cy,A[2]];q.push(...(nz<0?[...A,...B,...M]:[...B,...A,...M]));for(let k=0;k<3;k++){n.push(0,.12,nz);uu.push(.5,0)}}const c=new T.BufferGeometry;c.setAttribute('position',new T.Float32BufferAttribute(q,3));c.setAttribute('normal',new T.Float32BufferAttribute(n,3));c.setAttribute('uv',new T.Float32BufferAttribute(uu,2));L.push(paint(c,'#fff'))}
  return L}
 const V=(x,y,z)=>new V3(x,y,z);
 const bodyG=({BK,CK,w:wj},lb)=>{const f=otot(lb),body=loft(-2.24,2.2,lowEnd?84:130,lowEnd?20:30,z=>profB(BK,z),0,true,f);
  // bibir spatbor dan talang samping
  const hit=lb||wj==5?3:2;for(const c of[-1.36,1.32])for(const s of[-1,1]){const P=[],b=key(BK,c)[2]+.05,R=c<0?.398:.404;for(let i=0;i<=26;i++){const a=mix(-.42,PI+.42,i/26),z=c+Math.cos(a)*R,y=Math.max(b,.342+Math.sin(a)*R);P.push(V(s*(sisi(BK,y,clamp(z,-2.2,2.15),f)-.006),y,z))}body.push(cap(new T.TubeGeometry(new T.CatmullRomCurve3(P),lowEnd?30:44,lb?.03:.017,7,false),hit))}
  for(const s of[-1,1]){const P=[];for(let i=0;i<=8;i++){const z=mix(-.92,.86,i/8);P.push(V(s*(sisi(BK,key(BK,z)[2]+.05,z,f)+.012),key(BK,z)[2]+.035,z))}body.push(cap(new T.TubeGeometry(new T.CatmullRomCurve3(P),16,.034,6,false),3))}
  const cab=loft(CK[0][0],CK[CK.length-1][0],lowEnd?36:56,lowEnd?14:20,z=>{const[,r,w]=key(CK,z);const e=clamp((r-CK[0][1])/.2,0,1),bw=mix(.60,.80,e);return[V(bw,.78,z),V(mix(bw,w,.18),mix(.80,r,.35),z),V(mix(bw,w,.62),mix(.80,r,.74),z),V(w,r-.035*e,z),V(w*.62,r-.004,z),V(0,r+.012*e,z)]},1);
  return merge([...body,...cab])};
 // roda
 const tireG=()=>{const pr=[[.235,-.115],[.30,-.125],[.332,-.118],[.342,-.09],[.342,.09],[.332,.118],[.30,.125],[.235,.115]].map(a=>new T.Vector2(...a));return new T.LatheGeometry(pr,36).rotateZ(-PI/2)};
 // jari-jari meruncing dan melengkung
 const jari=(w0,w1,d,a,o=0,x0=.098,x1=.082)=>{const g=new T.BoxGeometry(1,1,1,1,4,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getY(i)+.5,w=mix(w0,w1,t),L=mix(.035,.236,t);const x=mix(x0,x1,t)+Math.sin(t*PI)*.012+p.getX(i)*d,z=p.getZ(i)*w+o*(t-.25);p.setXYZ(i,x,L,z)}g.computeVertexNormals();return paint(g.rotateX(a),'#eef0f3')};
 const rimG=v=>{const L=[];const pr=[[.243,-.11],[.248,.10],[.240,.122],[.226,.118],[.222,.09],[.212,-.05]].map(a=>new T.Vector2(...a));L.push(paint(new T.LatheGeometry(pr,40).rotateZ(-PI/2),'#d5d8dd'));
  if(v==0)for(let i=0;i<5;i++)for(const o of[-.055,.055])L.push(jari(.030,.026,.030,i*2*PI/5,o));
  if(v==1)for(let i=0;i<12;i++)L.push(jari(.030,.022,.026,i*PI/6));
  if(v==2)for(let i=0;i<7;i++)L.push(jari(.040,.074,.026,i*2*PI/7));
  if(v==3)for(let i=0;i<10;i++)for(const o of[-.075,.075])L.push(jari(.020,.017,.022,i*PI/5,o));
  if(v==4){L.push(paint(new T.LatheGeometry([[.196,.094],[.12,.108],[.03,.112]].map(a=>new T.Vector2(...a)),40).rotateZ(-PI/2),'#eef0f3'));for(let i=0;i<20;i++)L.push(box(.02,.05,.030,'#e4e6ea',.092,Math.cos(i*PI/10)*.212,Math.sin(i*PI/10)*.212,i*PI/10,0,.1))}
  L.push(cyl(.040,.052,.04,16,'#aeb2b8',.100,0,0,0,0,PI/2),cyl(.026,.026,.02,14,'#30333a',.120,0,0,0,0,PI/2));for(let i=0;i<5;i++)L.push(cyl(.0075,.0075,.018,6,'#5a5e66',.122,Math.cos(i*1.2566)*.037,Math.sin(i*1.2566)*.037,0,0,PI/2));return merge(L)};
 const discG=()=>merge([cyl(.175,.175,.022,28,'#8f8a86',.035,0,0,0,0,PI/2),cyl(.21,.21,.02,24,'#141416',-.06,0,0,0,0,PI/2)]);
 const trimG=X=>{const mo=X.w,[mz,my]=X.m;const L=[box(1.62,.05,3.9,'#0c0c0e',0,.185,0),box(1.5,.02,.34,'#0c0c0e',0,.19,-2.12),box(.42,.12,.012,'#f2efe6',0,.56,2.222),box(.30,.07,.014,'#22201f',0,.56,2.224)];
  for(let i=0;i<5;i++)L.push(box(.018,.13,.32,'#141416',-.42+i*.21,.30,2.04));
  for(const s of[-1,1]){L.push(cyl(.05,.05,.16,16,'#8c8f94',s*.30,.40,2.19,PI/2),cyl(.041,.041,.02,14,'#050505',s*.30,.40,2.272,PI/2),box(.03,.02,.10,'#141416',s*.80,my-.02,mz+.01))}
  if(X.w==5)for(const s of[-1,1])L.push(box(.04,.05,1.9,'#1a1a1c',s*.47,1.615,.60),...[-.2,1.35].map(z=>box(.05,.12,.08,'#1a1a1c',s*.47,1.57,z)));if(X.w==5)L.push(box(1.7,.12,.10,'#1a1a1c',0,.30,-2.2),box(1.86,.06,1.5,'#1a1a1c',0,.25,0));
  if(X.w==3)L.push(box(1.5,.02,.12,'#121214',0,X.i==6?1.035:.985,2.10,-.18));
  return merge(L)};
 // 0 bawaan, 1 polos, 2 ekor bebek, 3 GT, 4 GT besar
 const bilah=(w,k=1)=>{const sh=new T.Shape;sh.moveTo(-.15,0);sh.quadraticCurveTo(-.08,.035,.15,.05);sh.quadraticCurveTo(0,.005,-.15,0);return new T.ExtrudeGeometry(sh,{depth:w,bevelEnabled:false,curveSegments:8}).rotateY(-PI/2).translate(w/2,0,0).scale(1,1,k)};
 const wingG=(X,o)=>{const k=X.w,[mz,my]=X.m,L=[],hb=k==1||k==5,CK=X.CK,kr=CK[CK.length-1],hb0=hb?1.60:1.98,dk=hb?key(CK,hb0)[1]-.02:Math.max(key(X.BK,hb0)[4]+.01,hb0<kr[0]?key(CK,hb0)[1]:0);
  if(o==0){if(k==0||k==4){const g=bilah(1.62);if(k)g.scale(1.14,1,1.35);g.translate(0,k?dk+.20:dk+.16,hb0+.03);L.push(cap(g,2))}if(k==1)L.push(cap(bilah(1.12).scale(1,1.6,1.1).translate(0,dk-.03,hb0+.17),2));if(k==2)L.push(cap(bilah(1.62).scale(1.02,.7,1).translate(0,.988,2.04),2));if(k==5)L.push(cap(bilah(1.18).scale(1,1.6,1.1).translate(0,dk-.03,hb0+.19),2));
   if(k==0||k==4)for(const s of[-1,1])L.push(cap(box(.03,.2,.12,'#fff',s*.52,dk+(k?.10:.07),hb0-.02,-.22),k?2:3));if(!k)for(const s of[-1,1])L.push(cap(box(.016,.13,.33,'#fff',s*.815,dk+.17,hb0+.03),2))}
  if(o==2)L.push(cap(bilah(hb?1.22:1.5,.9).scale(1,1.5,1).translate(0,dk-(hb?.03:.02),hb0+(hb?.20:.10)),2));
  if(o==3||o==4){const W=o==3?1.5:1.78,H=(o==3?.20:.34)*(hb?.72:1),Z=hb0+(o==3?.04:.12);L.push(cap(bilah(W,o==3?1:1.25).translate(0,dk+H,Z),3));if(o==4)L.push(cap(bilah(W,.5).translate(0,dk+H+.07,Z+.17),3));for(const s of[-1,1]){L.push(cap(box(.012,o==3?.12:.19,o==3?.32:.46,'#fff',s*W/2,dk+H+.03,Z+.02),2));L.push(cap(box(.022,H+.06,.13,'#fff',s*(hb?.38:.46),dk+H/2-.01,Z-.03,-.25),3))}}
  if(X.i==3)for(const s of[-1,1])L.push(cap(box(.05,.05,.9,'#fff',s*.62,1.02,1.45,-.02),2));if(k==2)L.push(cap(box(.50,.10,.66,'#fff',0,.905,-1.22,.07),2));
  for(const s of[-1,1]){L.push(cap(new T.SphereGeometry(1,16,12).applyMatrix4(MX(s*.945,my,mz,0,s*.15,0,.105,.062,.075)),2));L.push(cap(box(.16,.105,.006,'#fff',s*.95,my,mz+.068,0,-s*.12),4))}
  return merge(L)};
 let G=null;const M={};
 function init(){const malas=f=>{const a=[];return i=>a[i]??=f(MOD[i])};const dua=f=>{const a={};return(i,o)=>a[i*9+o]??=f(MOD[i],o)};G={b:dua(bodyG),t:tireG(),r:(a=>i=>a[i]??=rimG(i))([]),d:discG(),tr:malas(trimG),w:dua(wingG)};
  M.t=new T.MeshStandardMaterial({color:'#17171a',roughness:.88,envMapIntensity:.4});M.d=new T.MeshStandardMaterial({vertexColors:true,metalness:.5,roughness:.45});M.tr=new T.MeshStandardMaterial({vertexColors:true,metalness:.2,roughness:.45,envMapIntensity:.7});M.cal=new T.MeshStandardMaterial({color:'#d92f1c',roughness:.4});M.in=new T.MeshBasicMaterial({color:0x040404,side:T.BackSide,fog:false});
  for(const k of['t','d','tr','cal','in'])noBlur(M[k]);
  M.ao=new T.MeshBasicMaterial({map:tex(64,128,(g,w,h)=>{const d=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=Math.max(0,Math.abs(x/w-.5)*2-.62)/.38,b=Math.max(0,Math.abs(y/h-.5)*2-.74)/.26,k=clamp(1-Math.hypot(a,b),0,1);d.data[(y*w+x)*4+3]=k*k*(3-2*k)*225}g.putImageData(d,0,0)}),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3});
  M.gl=new T.MeshBasicMaterial({map:tex(64,128,(g,w,h)=>{const d=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=Math.exp(-Math.pow((Math.abs(x/w-.5)-.24)*8,2)),b=Math.pow(1-y/h,1.6)*Math.min(1,y/6);const i=(y*w+x)*4,v=a*b*255;d.data[i]=v;d.data[i+1]=v*.05;d.data[i+2]=v*.03;d.data[i+3]=255}g.putImageData(d,0,0)}),color:new T.Color(.26,.26,.26),transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-4});
  M.fl=new T.MeshBasicMaterial({color:new T.Color(.35,1.1,3.6),transparent:true,opacity:.75,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,depthWrite:false,fog:false})}
 let NT;const neon=()=>new T.MeshBasicMaterial({map:NT||(NT=tex(64,128,(g,w,h)=>{const d=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=Math.max(0,Math.abs(x/w-.5)*2-.50)/.5,b=Math.max(0,Math.abs(y/h-.5)*2-.66)/.34,k=Math.pow(clamp(1-Math.hypot(a,b),0,1),1.7),i=(y*w+x)*4;d.data[i]=d.data[i+1]=d.data[i+2]=k*255;d.data[i+3]=255}g.putImageData(d,0,0)})),transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-4});
 const noBlur=m=>{const f=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{f.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','gl_FragColor.a=0.;')};m.userData.k=(m.userData.k||'x')+'nb';return m};
 function paintMat(c){const m=new T.MeshPhysicalMaterial({color:c,metalness:.42,roughness:.36,clearcoat:1,clearcoatRoughness:.035,envMapIntensity:1.25});m.userData={br:{value:0},st:{value:new T.Color('#f7f1e4')},g:{value:[0,1,1,1,1,-.6,.43,-.93]},fr:{value:new T.Vector2},sp:{value:1},fi:{value:0},dt:{value:1},ka:{value:new V3(.4,1,0)},L:{value:0},k:'cat'};
  m.onBeforeCompile=s=>{s.uniforms.uB=m.userData.br;s.uniforms.uS=m.userData.st;s.uniforms.uG=m.userData.g;s.uniforms.uF=m.userData.fr;s.uniforms.uFi=m.userData.fi;s.uniforms.uDt=m.userData.dt;s.uniforms.uKa=m.userData.ka;s.uniforms.uSp=m.userData.sp;s.uniforms.uL=m.userData.L;
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 cP,cC;varying vec2 cU;').replace('#include <begin_vertex>','#include <begin_vertex>\ncP=position;cU=uv;cC=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
    varying vec3 cP,cC;varying vec2 cU;uniform float uB,uSp,uL,uFi,uDt,uG[8];uniform vec3 uKa;uniform vec2 uF;uniform vec3 uS;float kG,kB;vec3 kE;float iT;vec3 iN;
    void el(vec3 o,vec3 d,vec3 c,vec3 r,vec3 k,inout vec3 col){vec3 a=(o-c)/r,b=d/r;float A=dot(b,b),B=dot(a,b),C=dot(a,a)-1.,h=B*B-A*C;if(h<0.)return;float t=(-B-sqrt(h))/A;if(t>.0&&t<iT){iT=t;iN=normalize((a+b*t)/r);col=k*(.35+.65*max(0.,iN.y*.7+.35));}}
    vec3 kabin(vec3 o,vec3 d){iT=6.;float z=uKa.x,h=uKa.y;vec3 c=vec3(.020,.019,.018)*(1.+max(0.,-d.y)*1.5);vec3 J=vec3(.075,.068,.062);
     for(int i=0;i<2;i++){float x=i==0?-.33:.33;el(o,d,vec3(x,h-.44,z+.24),vec3(.235,.40,.11),J,c);el(o,d,vec3(x,h-.02,z+.30),vec3(.125,.095,.055),J*1.15,c);if(uKa.z>.5)el(o,d,vec3(x*.95,h-.40,z+1.02),vec3(.29,.34,.12),J*.9,c);}
     el(o,d,vec3(0.,h-.46,z-.70),vec3(.80,.17,.30),vec3(.045,.043,.043),c);
     el(o,d,vec3(.33,h-.36,z+.06),vec3(.215,.27,.14),mix(vec3(.10,.10,.11),uS*.35,.35),c);
     el(o,d,vec3(.33,h,z),vec3(.118,.135,.135),vec3(.42,.41,.39),c);
     if(iT<5.9){vec3 p=o+d*iT;if(length(p-vec3(.33,h,z))<.145&&p.z<z-.02&&abs(p.y-h-.005)<.036)c=vec3(.01,.012,.02);}
     float t=(z-.36-o.z)/d.z;if(t>0.&&t<iT){vec2 q=(o+d*t).xy-vec2(.33,h-.33);if(abs(length(q)-.155)<.017||abs(q.y)<.014&&abs(q.x)<.15)c=vec3(.035);}
     return c;}
    float S(float a,float b,float x){float w=fwidth(x)*.75+1e-5;return smoothstep(a-w,a+w,x)*(1.-smoothstep(b-w,b+w,x));}
    float Ln(float x,float w){float f=fwidth(x);return (1.-smoothstep(w,w+f*1.2,abs(x)))*min(1.,w*2./(f+1e-5)+.25);}`)
   .replace('#include <color_fragment>',`#include <color_fragment>
    kG=0.;kB=0.;kE=vec3(0.);float ax=abs(cP.x),y=cP.y,z=cP.z;
    if(cU.y<.5){
     if(ax>.45&&(length(vec2(y-.342,z+1.36))<.392||length(vec2(y-.342,z-1.32))<.398))discard;
     
     float st=(uSp>1.5?S(-1.,.34,ax):S(.10,.27,ax))*min(uSp,1.)*step(.6,cU.x)*step(-2.2,z)*step(uSp,2.5);if(uSp>2.5&&uSp<3.5)st=(S(.335,.372,y-z*.03)+S(.392,.404,y-z*.03)+S(-.10+(y-.3)*.8,.06+(y-.3)*.8,z)*step(.40,y-z*.03)+S(.12+(y-.3)*.8,.18+(y-.3)*.8,z)*step(.40,y-z*.03))*step(.6,ax);if(uSp>3.5)st=1.-smoothstep(.0,.004,y-.515-z*.045);diffuseColor.rgb=mix(diffuseColor.rgb,uS,clamp(st,0.,1.));
     kB=max(kB,1.-smoothstep(.215,.225,y+max(0.,z-1.7)*-.35));
     if(z<-1.7){ // muka
      float gr=S(.255,.425-.10*ax*ax,y)*S(-1.,.60,ax)*step(z,-1.98);float mesh=step(.35,fract(cP.x*26.+floor(y*40.)*.5))*step(.3,fract(y*40.));
      float sc=S(.25,.45,y)*S(.665,.80+(y-.35)*.2,ax)*step(z,-1.9);kB=max(kB,max(gr,sc));kE+=vec3(.030,.031,.034)*(1.-mesh)*gr;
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
     float ws=step(z,uG[0])*S(.50,2.,u)*step(uG[7],z);float a=S(.10,.46,u)*S(uG[5],uG[1]-.4*u,z)*(1.-S(uG[6]-.03,uG[6]+.025,z))*(1.-S(1.12,1.17,z));float tr=S(.075,.482,u)*S(uG[5]-.035,uG[1]-.4*u+.04,z);float rw=S(.53,2.,u)*S(uG[2],uG[3],z);
     kG=max(max(ws,a),rw);kB=max(kB,tr*(1.-a));float lv=rw*step(.72,fract(z*9.))*step(1.0,z)*uG[4];kB=max(kB,lv);kG*=1.-lv;
     float st=(uSp>1.5?S(-1.,.34,ax):S(.10,.27,ax))*min(uSp,1.)*step(.6,u)*(1.-kG)*step(uSp,2.5);diffuseColor.rgb=mix(diffuseColor.rgb,uS,st);
    }else if(cU.y>3.5){kG=1.;}else if(cU.y>2.5){kB=1.;}
    if(uFi<.5||uFi>3.5){vec3 fq=floor(cP*330.);float hs=fract(sin(dot(fq,vec3(12.9,78.2,37.7)))*43758.5),fk=clamp(1.-length(fwidth(cP))*150.,0.,1.);diffuseColor.rgb*=1.+(step(.86,hs)*(uFi>1.?2.2:1.1)-.12)*fk;}
    vec3 gelap=vec3(.012,.014,.017);if(uDt>.5&&kG>.5&&cU.y>.5&&cU.y<1.5)gelap=kabin(cP,normalize(cP-cC))*1.5;
    diffuseColor.rgb=mix(diffuseColor.rgb,gelap,max(kG,kB));`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(roughness,.06,kG),.5,kB);').replace('#include <metalnessmap_fragment>','float metalnessFactor=metalness*(1.-max(kG,kB));')
   .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=kE+diffuseColor.rgb*vec3(1.5,1.,.55)*uL*clamp((vec4(normal,0.)*viewMatrix).y*.8+.25,0.,1.);').replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.clearcoat=mix(material.clearcoat,1.,kG)*(1.-kB*.75);{float fr=pow(1.-abs(dot(normal,normalize(vViewPosition))),1.4)*.42*(1.-max(kG,kB));if(uFi>2.5&&uFi<3.5){material.diffuseColor=mix(material.diffuseColor,material.diffuseColor.brg*1.5+vec3(.05,.02,.10),fr);material.specularColor=mix(material.specularColor,material.specularColor.brg*1.4+vec3(.08,.03,.14),fr);}}')};
  return noBlur(m)}
 class Car{
  constructor(scene,c){if(!G)init();const o=this.o=new T.Group;o.rotation.order='YXZ';this.b=new T.Group;o.add(this.b);this.m=paintMat(c);this.mr=noBlur(new T.MeshStandardMaterial({vertexColors:true,metalness:.85,roughness:.24,envMapIntensity:1.5}));const add=(p,g,m,sh=true)=>{const x=new T.Mesh(g,m);x.castShadow=sh;x.receiveShadow=sh;p.add(x);return x};
   this.mb=add(this.b,G.b(0,0),this.m);this.mw=add(this.b,G.w(0,0),this.m);this.mt=add(this.b,G.tr(0),M.tr);
   this.gl=add(o,new T.PlaneGeometry(2.1,7).rotateX(-PI/2),M.gl,false);this.gl.position.set(0,.05,5.4);this.gl.renderOrder=3;
   for(const z of[-1.36,1.32])for(const s of[-1,1]){const w=add(this.b,new T.CylinderGeometry(.40,.40,.46,20,1).rotateZ(PI/2),M.in,false);if(z<0)w.scale.set(.62,.97,1);w.position.set(s*(z<0?.785:.70),.342,z)}
   this.kol=add(o,new T.PlaneGeometry(3.5,6.2).rotateX(-PI/2),neon(),false);this.kol.position.y=.035;this.kol.renderOrder=3;this.kol.visible=false;
   const ao=add(o,new T.PlaneGeometry(2.7,5.5).rotateX(-PI/2),M.ao,false);ao.position.y=.02;ao.renderOrder=2;
   this.w=[];for(const z of[-1.36,1.32])for(const s of[-1,1]){const h=new T.Group;h.position.set(s*.845,.342,z);const sp=new T.Group;add(sp,G.t,M.t);const r=add(sp,G.r(0),this.mr);this.rm=(this.rm||[]);this.rm.push(r);const d=add(sp,G.d,M.d,false);if(s<0){r.rotation.y=PI;d.rotation.y=PI}const cl=add(h,new T.BoxGeometry(.05,.15,.07),M.cal,false);cl.position.set(s*.05,.06,.13);h.add(sp);o.add(h);this.w.push({h,sp,f:z<0,s})}
   this.bm=[-1,1].map(s=>{const q=add(this.b,M.bmG||(M.bmG=new T.ConeGeometry(1.7,11,18,1,true).rotateX(PI/2).translate(0,0,-5.5)),M.bm||(M.bm=sinarMat(1,.93,.78,.20)),false);q.position.set(s*.66,.56,-2.1);q.rotation.x=-.035;q.visible=false;return q});
   this.fl=[-1,1].map(s=>{const f=add(this.b,new T.ConeGeometry(.055,.9,10,1,true).rotateX(PI/2).translate(0,0,.45),M.fl,false);f.position.set(s*.30,.40,2.27);f.visible=false;return f});
   this.r=0;this.yaw=0;this.roll=0;this.pit=0;this.pv=0;scene.add(o)}
  set(c){this.m.color.set(c)}
  model(k,kit,c){this.k=k;const d=MOD[k],K=baca(kit,k),U=this.m.userData,m=this.m;this.K=K;this.mb.geometry=G.b(k,K[5]);this.mw.geometry=G.w(k,K[3]);this.mt.geometry=G.tr(k);U.g.value=d.g;U.sp.value=K[6];U.fr.value.set(d.F,d.R);
   const L=d.CK.reduce((a,q)=>q[1]>a[1]?q:a);U.ka.value.set(d.g[0]+.50,L[1]-.17,k==1||k==6||k==7?1:0);
   [m.metalness,m.roughness,m.clearcoat]=[[.42,.36,1],[.30,.62,.02],[1,.07,1],[.35,.30,1],[.75,.34,1]][K[0]];U.fi.value=K[0];
   if(K[7])U.st.value.set(GW[K[7]]);
   for(const r of this.rm)r.geometry=G.r(K[1]);this.mr.color.set(K[2]?VW2[K[2]]:['#dfe2e6','#c9a65a','#55585e','#b9bec6','#d9dce1'][K[1]]);this.mr.metalness=K[2]==4||K[2]==2?.25:.85;this.mr.roughness=K[2]==2?.35:.24;
   this.ty=[-.05,0,.065][K[4]];for(const w of this.w)w.h.position.x=w.s*(K[5]?.905:.852);
   const n=NW[K[8]];this.kol.visible=!!n&&!this.isG;if(n&&!this.isG)this.kol.material.color.setRGB(...n);
   for(const q of this.bm)q.position.y=.55}
  polisi(on){if(!this.lb){if(!on)return;const g=this.lb=new T.Group,B=(w,h,d,m,x)=>{const q=new T.Mesh(new T.BoxGeometry(w,h,d),m);q.position.x=x;g.add(q);return q};if(!M.lr){M.lr=new T.MeshBasicMaterial({color:0xff0000,fog:false});M.lb=new T.MeshBasicMaterial({color:0x0000ff,fog:false});M.pl=new T.MeshBasicMaterial({map:tex(512,110,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#0f3f9e';c.font='italic 800 108px "Barlow Condensed",sans-serif';c.textAlign='center';c.fillText('POLISI',w/2,92)}),transparent:true,color:0xb0b0b0,side:T.DoubleSide})}B(1.12,.05,.3,M.tr,0).position.y=-.07;B(.5,.12,.24,M.lr,-.28);B(.5,.12,.24,M.lb,.28);g.position.set(0,1.40,.62);for(const s of[-1,1]){const q=new T.Mesh(new T.PlaneGeometry(1.15,.25),M.pl);q.position.set(s*1.012,-.76,-.62);q.rotation.y=s*PI/2;g.add(q)}this.b.add(g)}this.lb.visible=!!on}
  refresh(){for(const m of[this.m,this.mr,this.kol.material,...Object.values(M)])if(m.isMaterial)m.needsUpdate=true}
  ghost(){const m=new T.MeshBasicMaterial({color:new T.Color(.45,.85,1.25),transparent:true,opacity:.26,depthWrite:false});this.o.traverse(x=>{if(x.isMesh){x.material=m;x.castShadow=false}});this.o.children.forEach(c=>{if(c.material&&c.isMesh)c.visible=false});this.isG=1;this.kol.visible=false}
  update(p,dt,clock){const e=1-Math.exp(-dt*9);this.yaw=mix(this.yaw,p.sl*.52,1-Math.exp(-dt*7));const ac=dt>0?(p.v-this.pv)/dt:0;this.pv=p.v;this.roll=mix(this.roll,p.ln*.055,e);this.pit=mix(this.pit,clamp(-ac*.0022,-.035,.045),1-Math.exp(-dt*6));
   roadPos(p.s,p.n,this.o.position);this.o.position.y+=.02;const cr=p.crash>0?1.6-p.crash:0,sp=cr?cr*7.5*Math.exp(-cr*.55)*(p.cs||1):0;if(cr)this.o.position.y+=Math.max(0,Math.sin(cr*5))*.35*Math.exp(-cr*2);
   const g=Math.atan((at(RY,p.s+1.5)-at(RY,p.s-1.5))/3),y=this.yaw+p.psi+sp;this.o.rotation.set(g*Math.cos(sp+this.yaw),-(at(RH,p.s)+y),-g*Math.sin(sp+this.yaw)*1);
   const vib=Math.sin(clock*47)*.0025*Math.min(1,p.v/40);this.b.rotation.set(-this.pit,0,this.roll+(cr?Math.sin(cr*9)*.12*Math.exp(-cr*2):0));this.b.position.y=(this.ty||0)+vib-Math.abs(this.roll)*.2;
   this.m.userData.L.value=TRK.night?lampAt(p.s,p.n):0;this.m.userData.dt.value=GK;if(!this.isG){this.gl.visible=!!TRK.rain&&!cr;this.gl.scale.x=1;for(const q of this.bm)q.visible=!!TRK.dark&&GK>0&&!cr}
   this.r-=p.v*dt/.342;for(const w of this.w){w.sp.rotation.x=w.f?this.r:(p.br&&Math.abs(p.sl)>.3?this.r*.3:this.r);if(w.f)w.h.rotation.y=-clamp((p.st||0)*.32*(1-Math.min(.6,p.v/120))-p.sl*.62,-.6,.6)}
   this.m.userData.br.value=mix(this.m.userData.br.value,p.br?1:0,1-Math.exp(-dt*25));if(this.lb?.visible){const q=Math.sin(clock*22)>0;M.lr.color.setRGB(q?9:.35,.02,.02);M.lb.color.setRGB(.03,.1,q?.4:10)}const f=(p.nit||p.letup>0)&&!cr;p.letup=(p.letup||0)-dt;for(const q of this.fl){q.visible=!!f;if(f)q.scale.set(1,1,.6+Math.random()*.7)}}
  // gerak bebas (mode kota): posisi dan arah langsung
  bebas(p,dt,clock){const o=this.o;this.yaw=mix(this.yaw,p.sl*.25,1-Math.exp(-dt*7));const ac=dt>0?(p.v-this.pv)/dt:0;this.pv=p.v;this.roll=mix(this.roll,clamp(p.st*p.v*.0028,-.06,.06),1-Math.exp(-dt*8));this.pit=mix(this.pit,clamp(-ac*.0024,-.035,.045),1-Math.exp(-dt*6));
   o.position.set(p.x,(p.y||0)+.02,p.z);o.rotation.set(0,-p.h-this.yaw*.0,0);this.b.rotation.set(-this.pit,0,this.roll);this.b.position.y=(this.ty||0)+Math.sin(clock*47)*.002*Math.min(1,Math.abs(p.v)/20)-Math.abs(this.roll)*.2;
   const U=this.m.userData;U.L.value=0;U.dt.value=GK;this.gl.visible=false;for(const q of this.bm)q.visible=false;for(const q of this.fl)q.visible=false;
   this.r-=p.v*dt/.342;for(const w of this.w){w.sp.rotation.x=this.r;if(w.f)w.h.rotation.y=-clamp(p.st*.5,-.55,.55)}U.br.value=mix(U.br.value,p.br?1:0,1-Math.exp(-dt*20));
   if(this.lb?.visible){const q=Math.sin(clock*22)>0;M.lr.color.setRGB(q?9:.35,.02,.02);M.lb.color.setRGB(.03,.1,q?.4:10)}}
 }
 return{Car,MOD,MS,BATAS,bawaan,baca,VW2,GW,NW}})();

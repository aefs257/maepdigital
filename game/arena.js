// Arena monster truck: susunan rintangan tiap level dan fisika truk (tanpa gambar, bisa diuji sendiri)
const ARENA=(()=>{
const DP=.25,HW=8,BW=10.6,GR=14,V=(x=0,y=0,z=0)=>new V3(x,y,z),hy=Math.hypot;
const TRUK=[
 {id:'macan',nama:'Macan',info:'Ringan dan lincah, lompatannya paling jauh',st:[.9,.95,.6],vm:26,acc:12.5,mu:1.18,st0:.56,k:10,rol:1.7,gaya:'pikap',nada:3},
 {id:'badak',nama:'Badak',info:'Ban paling mencengkeram, jago memanjat',st:[.72,.75,1],vm:23.5,acc:14.5,mu:1.42,st0:.52,k:11.5,rol:2.1,gaya:'jip',nada:7},
 {id:'gotong',nama:'Truk Gotong',info:'Truk bak kayu, stabil dan sulit terguling',st:[.8,.6,.85],vm:24.5,acc:13.4,mu:1.28,st0:.48,k:11,rol:3,gaya:'bak',nada:5}];

// ---------- penyusun level
function susun(isi,benih){let sd=benih||1;const r=(a=0,b=1)=>{sd=(sd*16807)%2147483647;return a+sd/2147483647*(b-a)};
 const L={P:[],B:[],M:[],pit:[],so:[],cek:[],jalur:[],pintu:[],bola:[],gol:[],tanda:[],r};let y=0,b=0;
 const s=()=>L.P.length*DP,push=(v,pit=0,bk=0,m=0)=>{L.P.push(v);L.B.push(bk);L.M.push(m);L.pit.push(pit)};
 const jl=(s0,s1,x,v)=>L.jalur.push({s0,s1,x,v});
 const K={L,r,s,get y(){return y},
  isi(n,f,x=0,v=16,o={}){const a=s(),k=Math.round(n/DP);for(let i=1;i<=k;i++)push(y+f(i/k),0,o.b?o.b(i/k):0,o.m||0);y+=f(1);jl(a,s(),x,v);return a},
  rata(n,v=18,x=0){return K.isi(n,()=>0,x,v)},
  cek(t){K.rata(5);L.cek.push({s:s(),y});L.tanda.push({s:s(),t});K.rata(7);return K},
  jurang(n,x=0,v=16){const a=s(),k=Math.round(n/DP);for(let i=1;i<=k;i++)push(y-15,1);jl(a,s(),x,v);return a},
  solid(o){L.so.push({v:V(),...o});return L.so[L.so.length-1]},
  kotak(s0,s1,x,w,yt,tb=.5,o={}){return K.solid({j:'kotak',s0,s1,x0:x-w/2,x1:x+w/2,y:yt,tb,top:q=>yt,...o})},
  gundukan(n,h,p,v=14){return K.isi(n*p,u=>h*(1-Math.cos(u*n*PI*2))/2,0,v)},
  selang(n,h,p,v=9){ // gundukan kiri kanan bergantian
   const a=s();K.rata(n*p,v);for(let i=0;i<n;i++)for(const q of[-1,1]){const c=a+(i+.5+(q>0?.5:0))*p;if(c+1.4<s())L.so.push({v:V(),j:'gundul',s0:c-1.4,s1:c+1.4,x0:q>0?.15:-3.2,x1:q>0?3.2:-.15,h,y,top:(x,t)=>y0(c,h,t)})}
   const y1=y;function y0(c,h,t){return y1+h*(1+Math.cos((t-c)/1.4*PI))/2}return a},
  naik(n,h,v=14){return K.isi(n,u=>h*u*u*(3-2*u),0,v)},
  lompat(h,n,gap,v,d=0,ld=1.5){K.isi(n,u=>h*u*u,0,v);K.jurang(gap,0,v);const h2=h+d;y+=d;K.isi(n*ld,u=>-h2*u*u*(3-2*u)*1,0,v);return K},
  bukitLompat(h,n,meja,v){K.isi(n,u=>h*u*u*(1.6-.6*u),0,v);K.rata(meja,v);K.isi(n*1.3,u=>-h*u*u*(3-2*u),0,v);return K},
  mobil(brs,v=12,jrk=2.3,tumpuk=0){const a=K.rata(brs*jrk+1.5,v);for(let i=0;i<brs;i++)for(let k=0;k<3;k++){const x=(k-1)*4.7+r(-.12,.12),c=a+1.1+i*jrk,y1=y;const o=K.solid({j:'mobil',s0:c-.95,s1:c+.95,x0:x-2.25,x1:x+2.25,y,h:1.35,c:1,w:r()*6|0,t:0});
    o.top=q=>{const u=Math.abs(q-x)/2.25;return y1+(u<.52?1.35:.88)*(.46+.54*o.c)+(tumpuk?0:0)}}return a},
  kayu(n,rd,jrk,v=9){const a=K.rata(n*jrk+1,v);for(let i=0;i<n;i++){const c=a+jrk*(i+.6),y1=y,R=rd*r(.92,1.08);K.solid({j:'kayu',s0:c-R,s1:c+R,x0:-7.4,x1:7.4,y,r:R,c,top:(x,t)=>y1+R*.55+Math.sqrt(Math.max(0,R*R-(t-c)*(t-c)))})}return a},
  batu(n,rap,bs,v=7){const a=K.rata(n,v),y1=y;const N=n*rap;for(let i=0;i<N;i++){const c=a+r(1,n-1),x=r(-7,7),R=r(.8,1.7)*(.7+bs*.4),h=Math.min(R*.75,r(.25,.7)*bs);K.solid({j:'batu',s0:c-R,s1:c+R,x0:x-R,x1:x+R,y,r:R,h,x,c,ry:r(0,6),top:(q,t)=>{const d=((q-x)*(q-x)+(t-c)*(t-c))/(R*R);return d<1?y1+h*1.15*Math.sqrt(1-d)-h*.15:-99}})}return a},
  tangga(n,h,d,v=8){const a=s();for(let i=0;i<n;i++){const q=s(),k=Math.round(d/DP);y+=h;for(let j=0;j<k;j++)push(y,0,0,2)}jl(a,s(),0,v);return a},
  turunTangga(n,h,d,v=7){const a=s();for(let i=0;i<n;i++){y-=h;for(let j=0;j<Math.round(d/DP);j++)push(y,0,0,2)}jl(a,s(),0,v);return a},
  papan(n,w,x=0,v=9){const a=K.jurang(n,x,v);K.kotak(a-1.2,s()+1.2,x,w,y+.12,.35,{t:'kayu'});return a},
  rel(n,w=.95,v=6){const a=K.jurang(n,0,v);for(const q of[-1,1])K.kotak(a-1.2,s()+1.2,q*1.38,w,y+.12,.35,{t:'baja'});return a},
  belok(L2,w,v=8){ // papan berpindah kiri kanan lewat pulau kecil
   K.rata(6,v,L2[0][0]);L2.forEach(([x0,n],i)=>{K.papan(n,w,x0,v);const z=L2[i+1];K.rata(4,v,x0);K.rata(17,v,z?z[0]:0)});return K},
  pulau(L2,v){for(const[gap,n,x,w=5,d=0]of L2){const a=K.jurang(gap,x,v),q=s();y+=d;const p=K.jurang(n,x,v);K.kotak(q,s(),x,w,y,1.2,{t:'pulau'})}return K},
  jungkat(n,w=4.4,v=6){const a=K.jurang(n,0,v),c=a+n/2,y1=y+1.0,mx=1.15/(n/2);const o=K.solid({j:'jungkat',s0:a-.7,s1:s()+.7,x0:-w/2,x1:w/2,y:y1,c,n:n+1.4,w,a:mx,va:0,mx});o.top=(x,t)=>y1+(t-c)*o.a;return a},
  lift(n,h,T0=7,v=7){const a=K.jurang(n,0,v),y1=y,o=K.solid({j:'lift',s0:a+.15,s1:a+n-.15,x0:-3.6,x1:3.6,y,g:0,h,T:T0,ph:r(0,6)});o.top=()=>y1+o.g;L.pintu.push({s:a-3.2,ok:()=>o.g<.25&&o.v.y>=0,o:'lift'});L.pintu.push({s:a+n-3.3,ok:()=>o.g>h-.2,o:'lift'});y+=h;return a},
  feri(n,pj,T0=9,v=7){const a=K.jurang(n,0,v),y1=y,o=K.solid({j:'feri',s0:a,s1:a+n,x0:-3.4,x1:3.4,y,pj,n,a0:a,g:0,T:T0,ph:0,gerak:1});o.top=(x,t)=>t>a+o.g&&t<a+o.g+pj?y1+.02:-99;L.pintu.push({s:a-3.2,ok:()=>o.g<.35,o:'feri'});L.pintu.push({s:()=>a+o.g+pj-3.4,s1:a+n-4,ok:()=>o.g>n-pj-.35,o:'feri',so:o});return a},
  geser(n,w,A,T0,v=8){const a=K.jurang(n,0,v),y1=y,o=K.solid({j:'geser',s0:a+.1,s1:a+n-.1,x0:-w/2-A,x1:w/2+A,y,w,A,g:0,T:T0,ph:r(0,6),gerak:1});o.top=q=>Math.abs(q-o.g)<w/2?y1+.02:-99;const p=L.jalur[L.jalur.length-1];p.x=()=>o.g;p.s0-=0;L.pintu.push({s:a-3.2,ok:t=>Math.abs(A*Math.sin((t+1)*PI*2/T0+o.ph))<.6&&Math.abs(o.g)<A*.95,o:'geser'});return a},
  ayun(q,T0,R=1.25,ph){const o={s:q,y:y+11,p:9.2,T:T0,r:R,ph:ph??r(0,6),pos:V(),v:V(),A:.95};L.bola.push(o);return o},
  gelinding(n,h,T0,jml,v=17){ // batu besar menggelinding dari puncak
   const a=K.naik(n,h,v),b0=s();for(let i=0;i<jml;i++)L.gol.push({a,b:b0+4,T:T0,ph:i/jml,x:[-4.6,1.2,4.8,-1.5][i%4],r:1.15,pos:V(),v:V(),q:0});K.rata(9);return a},
  kontainer(n,gap,h=2.5,v=12,x=()=>0){const a0=s();const y1=y;K.rata(9,v);K.solid({j:'tanjak',s0:a0+1,s1:a0+9,x0:-2.6,x1:2.6,y,h,top:(q,t)=>y1+h*clamp((t-a0-1)/8,0,1)});let l=0;for(let i=0;i<n;i++){const X=x(i);const a=K.rata(6.2,v,X);K.kotak(a,s(),X,i==0?5.2:4.6,y+h,h,{t:'kontainer',w:i});if(i<n-1)K.rata(gap,v,x(i+1))}const e=K.rata(9,v,x(n-1)),X=x(n-1);K.solid({j:'tanjak',s0:e,s1:e+8,x0:X-2.6,x1:X+2.6,y,h,bk:1,top:(q,t)=>y1+h*clamp(1-(t-e)/8,0,1)});return a0},
  lumpur(n,v=12){return K.isi(n,u=>-.35*Math.sin(u*PI),0,v,{m:1})},
  miring(n,k,v=13){return K.isi(n,()=>0,0,v,{b:u=>k*Math.sin(u*PI)**.6})},
  selesai(){K.rata(6);L.fin=s();K.rata(44)}};
 K.rata(34);L.cek.push({s:12,y:0});isi(K);K.selesai();L.len=s();
 // keranjang pencarian
 L.bin=[];for(const o of L.so)for(let i=Math.floor((o.s0-.5)/4);i<=Math.floor((o.s1+.5)/4);i++)(L.bin[i]??=[]).push(o);return L}

// ---------- 12 level, dari mudah sampai super sulit
const LV=[
 {w:24,n:'Pemanasan',d:'Gundukan kecil dan mobil rongsok',isi:K=>{K.cek('Gas pelan-pelan lewat gundukan');K.gundukan(4,.7,9);K.cek('Lindas mobil rongsok');K.mobil(2,12);K.cek('Lompatan kecil');K.rata(14);K.bukitLompat(1.6,9,5,15);K.rata(8);K.kayu(3,.35,4.5,10);K.rata(10)}},
 {w:32,n:'Kebun Kayu',d:'Batang kayu dan bukit pertama',isi:K=>{K.cek('Batang kayu, jangan terlalu kencang');K.kayu(6,.42,3.6);K.cek('Tanjakan');K.naik(22,5);K.rata(8);K.naik(22,-5);K.cek('Pilih kecepatan yang pas');K.selang(6,.7,4.4);K.rata(14);K.bukitLompat(2.1,10,6,16);K.mobil(3,12);K.rata(8)}},
 {w:26,n:'Lompat Jurang',d:'Jurang pertama, butuh ancang-ancang',isi:K=>{K.cek('Lumpur licin');K.lumpur(20);K.cek('Jurang! Gas penuh');K.rata(26,20);K.lompat(1.6,10,5,18);K.rata(10);K.mobil(3);K.cek('Lompat lebih jauh');K.rata(30,22);K.lompat(2,11,7.5,20);K.rata(12)}},
 {w:60,n:'Jalan Berbatu',d:'Batu besar dan jembatan papan',isi:K=>{K.cek('Pelan di atas batu');K.batu(26,.75,1);K.cek('Jembatan papan, lurus terus');K.papan(16,5);K.rata(12);K.papan(16,4.2);K.cek('Naik tangga batu');K.tangga(4,.55,3.4);K.rata(7);K.turunTangga(4,.55,3.6);K.rata(10);K.kayu(5,.55,3.4);K.rata(8)}},
 {w:34,n:'Kontainer',d:'Melompat dari kontainer ke kontainer',isi:K=>{K.cek('Naik ke kontainer');K.kontainer(3,2.6,2.4,13);K.cek('Miring! Lawan kemudinya');K.miring(26,.34);K.cek('Papan jungkat-jungkit');K.jungkat(15);K.rata(14);K.mobil(4);K.cek('Lompat jurang');K.rata(30,22);K.lompat(2.1,11,8.5,20.5);K.rata(8)}},
 {w:45,n:'Bola Penghancur',d:'Lewati bola yang berayun',isi:K=>{K.cek('Tunggu bolanya lewat');{const a=K.rata(30,13);K.ayun(a+8,3.6);K.ayun(a+20,3.2)}K.cek('Lift: berhenti di atasnya');K.lift(9,4);K.rata(12);K.naik(18,-4);K.cek('Jembatan dan bola');{const a=K.papan(24,5.4,0,11);K.ayun(a+12,3.6)}K.rata(12);K.batu(20,.9,1.15);K.rata(6)}},
 {w:75,n:'Rel Baja',d:'Dua bilah besi di atas jurang',isi:K=>{K.cek('Pas di dua bilah, pelan');K.rel(14,1.25);K.cek('Berpindah kiri dan kanan');K.belok([[-2.4,11],[2.4,11],[0,11]],4);K.cek('Batu menggelinding!');K.gelinding(46,9,6.5,2);K.rata(6);K.naik(26,-9);K.cek('Tangga tinggi');K.tangga(5,.75,3.4);K.rata(8);K.turunTangga(5,.7,3.8);K.rata(8)}},
 {w:80,n:'Feri Jurang',d:'Pijakan bergerak dan lompatan panjang',isi:K=>{K.cek('Naik feri, lalu berhenti');K.feri(26,9.5,13);K.cek('Pijakan bergeser');K.geser(11,6.4,2.4,7);K.rata(16);K.kayu(6,.62,3.3);K.cek('Lompatan panjang, siapkan nitro');K.rata(38,25);K.lompat(2.6,12,12,24);K.rata(10)}},
 {w:45,n:'Pulau Terapung',d:'Lompat dari pulau ke pulau',isi:K=>{K.cek('Lompat antar pulau');K.rata(20,16);K.pulau([[3.2,11,0,6],[3.4,11,0,5.6],[3.6,11,0,5.4]],15.5);K.jurang(3.2,0,15.5);K.rata(16);K.cek('Jungkat-jungkit ganda');K.jungkat(15,3.6);K.rata(9);K.jungkat(16,3.4);K.cek('Kontainer sempit');K.kontainer(4,3.2,2.6,13.5,i=>[0,.9,-.4,0][i]);K.batu(26,1.1,1.35,6);K.rata(8)}},
 {w:60,n:'Tebing Maut',d:'Rel sempit, bola, dan tebing terjal',isi:K=>{K.cek('Rel sempit');K.rel(20,1.05);K.cek('Bola di jembatan sempit');{const a=K.papan(34,3.8,0,11);K.ayun(a+10,3.6);K.ayun(a+23,3.3)}K.cek('Tebing terjal');K.rata(18,20);K.naik(24,11.5,18);K.rata(7);K.lift(9,4.5,7);K.rata(10);K.cek('Terjun ke bawah');K.naik(34,-16,12);K.cek('Lompat sejauh mungkin');K.rata(42,27);K.lompat(3,13,14,25);K.rata(8)}},
 {w:80,n:'Neraka Rongsok',d:'Semua rintangan, tanpa ampun',isi:K=>{K.cek('Batu raksasa');K.batu(34,1.2,1.6,6);K.cek('Pijakan bergeser ganda');K.geser(11,6.2,2.4,6.8);K.rata(14);K.geser(11,5.8,2.6,6.6);K.cek('Batu menggelinding rapat');K.gelinding(56,13,5.4,3,18);K.rata(6);K.cek('Pulau menurun');K.rata(16,15);K.pulau([[4,11,0,5.2,-.8],[4.2,11,.6,5,-.8],[4.2,12,-.6,5,-.8]],14);K.jurang(3.6,0,14);K.rata(14);K.cek('Tangga raksasa');K.tangga(6,.8,3.6,9);K.rata(8);K.mobil(4);K.rata(8)}},
 {w:170,n:'Raja Monster',d:'Ujian terakhir. Hampir mustahil',isi:K=>{K.cek('Rel tersempit');K.rel(26,.9,5.5);K.cek('Tiga bola, satu papan');{const a=K.papan(44,3.4,0,11);K.ayun(a+9,3.5);K.ayun(a+22,3.3);K.ayun(a+35,3.1)}K.cek('Feri lalu lift');K.feri(28,8.8,14);K.rata(12);K.lift(8.5,5,6.4);K.rata(12);K.cek('Belokan di atas jurang');K.belok([[-2.8,10],[2.8,10],[-1.5,10]],3.7,6.5);K.cek('Tebing dan batu gelinding');K.gelinding(52,14,5,3,18.5);K.rata(6);K.naik(36,-14,12);K.cek('Pulau mungil');K.rata(18,17);K.pulau([[3.6,11,0,4.8],[3.8,11,.7,4.6],[4,11,-.6,4.6]],16.5);K.jurang(3.6,0,16.5);K.rata(12);K.cek('Lompatan raja');K.rata(46,28);K.lompat(3.4,14,17,27);K.rata(8)}}];

// ---------- permukaan
class Dunia{
 constructor(i){const D=LV[i];this.i=i;Object.assign(this,susun(D.isi,101+i*37));this.t=0;this.hs=null;this.ev=[]}
 dasar(x,s){const P=this.P,q=clamp(s/DP,0,P.length-1.01),i=q|0,f=q-i;let y=P[i]+(P[i+1]-P[i])*f,b=this.B[i];if(b)y+=b*(x+HW*.0);const a=Math.abs(x);
  if(a>HW){const pt=this.pit[i]||this.pit[i+1];if(!pt)y+=Math.min((a-HW)*2.1,(BW-HW)*2.1)}return y}
 h(x,s){let y=this.dasar(x,s),so=null;const B=this.bin[Math.floor(s/4)];if(B)for(const o of B)if(s>=o.s0&&s<=o.s1&&x>=o.x0&&x<=o.x1){const t=o.top(x,s);if(t>y){y=t;so=o}}this.hs=so;return y}
 gerak(dt){this.t+=dt;const t=this.t;for(const o of this.so){if(o.j=='lift'){const w=PI*2/o.T,p=t*w+o.ph,q=clamp(.5-.72*Math.cos(p),0,1),g=o.h*q*q*(3-2*q);o.v.y=(g-o.g)/dt;o.g=g}
   else if(o.j=='feri'){const p=t*PI*2/o.T,q=clamp(.5-.78*Math.cos(p),0,1),g=(o.n-o.pj)*q*q*(3-2*q);o.v.z=-(g-o.g)/dt;o.g=g}
   else if(o.j=='geser'){const g=o.A*Math.sin(t*PI*2/o.T+o.ph);o.v.x=(g-o.g)/dt;o.g=g}
   else if(o.j=='jungkat'){o.va+=((o.tq||0)*.055-(o.a-o.mx)*.35-o.va*1.3)*dt;o.tq=0;o.a+=o.va*dt;if(Math.abs(o.a)>o.mx){o.a=clamp(o.a,-o.mx,o.mx);o.va*=-.12}}}
  for(const b of this.bola){const a=b.A*Math.sin(t*PI*2/b.T+b.ph),x=Math.sin(a)*b.p,y=b.y-Math.cos(a)*b.p;b.v.set((x-b.pos.x)/dt,(y-b.pos.y)/dt,0);b.a=a;b.pos.set(x,y,-b.s)}
  for(const g of this.gol){const u=(t/g.T+g.ph)%1,s=mix(g.b,g.a-10,u*u*.55+u*.45),y=this.dasar(g.x,Math.max(0,s))+g.r;const lo=u<.02;g.v.set(0,lo?0:(y-g.pos.y)/dt,lo?0:(-s-g.pos.z)/dt);g.pos.set(g.x,y,-s);g.q=-(g.b-s)/g.r;g.on=u>.01&&u<.985}}
}

// ---------- truk
const RB=1.0,TS=.9,RO=[[-1.38,-1.72],[1.38,-1.72],[-1.38,1.72],[1.38,1.72]],BD=[];for(const x of[-1.05,1.05]){for(const z of[-2.35,0,2.35])BD.push([x,.05,z]);for(const z of[-.9,1.0])BD.push([x*.85,1.65,z])}
const a1=V(),a2=V(),a3=V(),a4=V(),up=V(),fw=V(),rt=V(),qi=new T.Quaternion,ko={b:null,w:null};
class Truk{
 constructor(D,k=0){this.D=D;this.S=TRUK[k];this.p=V();this.v=V();this.q=new T.Quaternion;this.w=V();this.roda=RO.map((r,i)=>({x:r[0],z:r[1],s:.35,s0:.35,put:0,om:0,kon:0,st:0,c:V(),q:V(),i}));this.cek=0;this.jatuh=0;this.nos=1;this.st=0;this.taruh(0)}
 taruh(i){const c=this.D.cek[i];this.p.set(0,c.y+1.75,-(c.s));this.v.set(0,0,0);this.w.set(0,0,0);this.q.identity();this.balik=0;this.udara=0;this.st=0;for(const r of this.roda){r.s=r.s0=.35;r.om=0}}
 lahir(){this.jatuh++;this.taruh(this.cek);this.nos=Math.max(this.nos,.5)}
 // kontak ban dengan garis tanah di bidang roda
 kontak(c,dx,dz){const D=this.D,N=8,B=ko;B.b=B.w=null;let bd=RB,wd=RB;let px=0,py=0,ps=null;
  for(let i=0;i<=N;i++){const u=(i/N*2-1)*RB*1.02,x=c.x+dx*u,s=-(c.z+dz*u),y=D.h(x,s),so=D.hs;if(i==N/2&&y>c.y){ // pusat roda terbenam
    const e=y-c.y;if(e>.75){let m=1e9,mx=0,mz=0;for(const[ox,oz]of[[.7,0],[-.7,0],[0,.7],[0,-.7]]){const q=D.h(c.x+ox,-(c.z+oz));if(q<m){m=q;mx=ox;mz=oz}}if(m<y-.4){B.b=null;B.w={d:.35,x:mx/.7,y:0,z:mz/.7,so,px:c.x,py:c.y,pz:c.z};return B}}
    B.b={d:Math.min(RB+e,RB+.9),x:0,y:1,z:0,so,px:c.x,py:y,pz:c.z};B.w=null;return B}
   if(i){const ex=u-px,ey=y-py;let t=clamp(((0-px)*ex+(c.y-py)*ey)/(ex*ex+ey*ey),0,1);const qx=px+ex*t,qy=py+ey*t,rx=-qx,ry=c.y-qy,d=hy(rx,ry);
    if(d<RB&&d>1e-4){const ny=ry/d;if(ny>.5){if(d<bd){bd=d;const nx=rx/d;B.b={d:RB-d,x:nx*dx,y:ny,z:nx*dz,so:so||ps,px:c.x+dx*qx,py:qy,pz:c.z+dz*qx}}}else if(ny>-.35&&d<wd){wd=d;const nx=rx/d;B.w={d:RB-d,x:nx*dx,y:ny,z:nx*dz,so:so||ps,px:c.x+dx*qx,py:qy,pz:c.z+dz*qx}}}}
   px=u;py=y;ps=so}
  return B}
 langkah(I,dt){const S=this.S,D=this.D,p=this.p,v=this.v,w=this.w;up.set(0,1,0).applyQuaternion(this.q);fw.set(0,0,-1).applyQuaternion(this.q);rt.set(1,0,0).applyQuaternion(this.q);
  const vf=v.dot(fw);this.vf=vf;const Fx=V(0,-GR,0),Tq=V(),spd=Math.abs(vf);this.st=mix(this.st,I.x,1-Math.exp(-dt*7));
  this.nit=I.ni&&I.gas&&this.nos>0;if(this.nit)this.nos=Math.max(0,this.nos-dt*.34);else this.nos=Math.min(1,this.nos+dt*.05);
  const stA=-this.st*S.st0/(1+spd*spd*.0085),gaya=(F,x,y,z)=>{Fx.add(F);a4.set(x-p.x,y-p.y,z-p.z).cross(F);Tq.add(a4)};let kon=0,lum=0;
  for(const r of this.roda){const dp=r.z<0,ang=dp?stA:-stA*.42;r.st=ang;a1.copy(fw).applyAxisAngle(up,ang);const wf=a1.clone(),wr=a2.crossVectors(wf,up).clone();let dx=wf.x,dz=wf.z;const m=hy(dx,dz)||1;dx/=m;dz/=m;
   const ax=p.x+rt.x*r.x-fw.x*r.z,ay=p.y+rt.y*r.x-fw.y*r.z,az=p.z+rt.z*r.x-fw.z*r.z,bs=.12;let s=0,B,c=r.c;
   for(let it=0;it<4;it++){const e=TS-s+bs;c.set(ax-up.x*e,ay-up.y*e,az-up.z*e);B=this.kontak(c,dx,dz);if(!B.b)break;const nu=B.b.x*up.x+B.b.y*up.y+B.b.z*up.z;if(nu<.3||B.b.d<.004)break;s=Math.min(TS,s+B.b.d/nu);if(s>=TS){c.set(ax-up.x*bs,ay-up.y*bs,az-up.z*bs);B=this.kontak(c,dx,dz);break}}
   const vs=clamp((s-r.s0)/dt,-9,9);r.s0=s;r.kon=0;const C=[];
   if(s>0){let N=S.k*s+vs*(vs>0?1.55:2.1)+(s>.62?(s-.62)*45:0);const bb=B.b||{d:0,x:up.x,y:up.y,z:up.z,so:null,px:c.x-up.x*RB,py:c.y-up.y*RB,pz:c.z-up.z*RB};N=clamp(N,0,42);if(N>0)C.push([bb,N])}
   if(B.b&&s>=TS&&B.b.d>0){C.push([B.b,null])}if(B.w&&B.w.d>.01)C.push([B.w,null]);
   for(const[k,N0]of C){let nx=k.x,ny=k.y,nz=k.z;const X=k.px,Y=k.py,Z=k.pz;
    if(N0!==null){let gl=(D.h(X+wr.x*.3,-(Z+wr.z*.3))-D.h(X-wr.x*.3,-(Z-wr.z*.3)))/.6;if(Math.abs(gl)<1.7){nx-=wr.x*gl*ny;nz-=wr.z*gl*ny;const q=hy(nx,ny,nz);nx/=q;ny/=q;nz/=q}}
    const rx=X-p.x,ry=Y-p.y,rz=Z-p.z,so=k.so,sv=so?.v||a4.set(0,0,0);const cx=v.x+w.y*rz-w.z*ry-sv.x,cy=v.y+w.z*rx-w.x*rz-(so?.j=='jungkat'?so.va*(-Z-so.c):sv.y),cz=v.z+w.x*ry-w.y*rx-sv.z,vn=cx*nx+cy*ny+cz*nz;
    let N=N0;if(N===null)N=clamp(k.d*100-Math.min(0,vn)*4,0,45)*(vn>0?.35:1);if(N<=0)continue;a3.set(nx*N,ny*N,nz*N);gaya(a3,X,Y,Z);r.kon=1;
    if(so?.j=='jungkat')so.tq+=N*(-Z-so.c)*-1;if(so?.j=='mobil'&&so.c>0&&N>.6){const o=so.c;so.c=Math.max(0,so.c-dt*N*.42);if(o>.97&&so.c<=.97||(o>.4&&so.c<=.4))D.ev.push(['remuk',so])}
    const ml=D.M[clamp(-Z/DP|0,0,D.M.length-1)]==1&&!so;if(ml)lum++;const mu=S.mu*(ml?.62:1);
    // arah gesek pada bidang sentuh
    let fxx=wf.x,fyy=wf.y,fzz=wf.z,d=fxx*nx+fyy*ny+fzz*nz;fxx-=nx*d;fyy-=ny*d;fzz-=nz*d;d=hy(fxx,fyy,fzz)||1;fxx/=d;fyy/=d;fzz/=d;const lx=fyy*nz-fzz*ny,ly=fzz*nx-fxx*nz,lz=fxx*ny-fyy*nx;
    const vl=cx*fxx+cy*fyy+cz*fzz,vq=cx*lx+cy*ly+cz*lz;let fl=0;const vm=S.vm*(this.nit?1.32:1),ac=S.acc*(this.nit?1.75:1)/4;
    if(I.gas&&!I.rem)fl=vl<0?ac*1.6:ac*Math.max(-.3,1-(vl/vm)**2);else if(I.rem)fl=vl>1?-5:vl>-7?-ac*.75:0;else fl=Math.abs(vl)<.7?-vl*9:-Math.sign(vl)*.45-vl*.02;
    if(ml)fl-=vl*.11;let fq=-vq*12;const lim=mu*N,q=hy(fl,fq);r.slip=q>lim?1:0;if(q>lim){const z=lim/q;fl*=z;fq*=z}
    a3.set(fxx*fl+lx*fq,fyy*fl+ly*fq,fzz*fl+lz*fq);gaya(a3,X+up.x*.85*(ny>.5?1:0),Y+up.y*.85*(ny>.5?1:0),Z+up.z*.85*(ny>.5?1:0));r.vl=vl}
   if(r.kon){kon++;r.om=mix(r.om,(r.vl||0)/RB,1-Math.exp(-dt*22))}else r.om=mix(r.om,I.gas?S.vm*1.15:I.rem?-6:r.om,1-Math.exp(-dt*2.2));r.put+=r.om*dt;r.s=mix(r.s,s,1-Math.exp(-dt*(s>r.s?60:14)))}
  // badan truk
  let bk=0;for(const b of BD){const X=p.x+rt.x*b[0]+up.x*b[1]-fw.x*b[2],Y=p.y+rt.y*b[0]+up.y*b[1]-fw.y*b[2],Z=p.z+rt.z*b[0]+up.z*b[1]-fw.z*b[2],y=D.h(X,-Z),e=y-Y;if(e<=0)continue;let nx=0,ny=1,nz=0,dd=Math.min(e,.45);
   if(e>1){let m=1e9;for(const[ox,oz]of[[.8,0],[-.8,0],[0,.8],[0,-.8]]){const q=D.h(X+ox,-(Z+oz));if(q<m){m=q;nx=ox/.8;nz=oz/.8}}if(m<y-.5){ny=0;dd=.2}else{nx=nz=0}}
   bk++;const rx=X-p.x,ry=Y-p.y,rz=Z-p.z,cx=v.x+w.y*rz-w.z*ry,cy=v.y+w.z*rx-w.x*rz,cz=v.z+w.x*ry-w.y*rx,vn=cx*nx+cy*ny+cz*nz,N=clamp(dd*48-Math.min(0,vn)*2.6,0,26)*(vn>0?.3:1);if(vn<-5)D.ev.push(['bentur',-vn]);
   a3.set(nx*N-clamp((cx-nx*vn)*2,-.35*N,.35*N),ny*N,nz*N-clamp((cz-nz*vn)*2,-.35*N,.35*N));gaya(a3,X,Y,Z)}
  // bola penghancur dan batu gelinding
  for(const b of[...D.bola,...D.gol]){if(b.on===false||Math.abs(b.pos.z-p.z)>6||Math.abs(b.pos.y-p.y)>5)continue;a1.copy(b.pos).sub(p);const lx=a1.dot(rt),ly=a1.dot(up),lz=-a1.dot(fw),qx=clamp(lx,-1.5,1.5),qy=clamp(ly,-1.2,1.7),qz=clamp(lz,-2.6,2.6);const ex=lx-qx,ey=ly-qy,ez=lz-qz,d=hy(ex,ey,ez);if(d>=b.r)continue;
   a2.set(0,0,0);if(d>.01)a2.addScaledVector(rt,-ex/d).addScaledVector(up,-ey/d).addScaledVector(fw,ez/d);else a2.copy(b.v).normalize();a2.y=Math.max(-.1,a2.y);a2.normalize();const vr=(v.x-b.v.x)*a2.x+(v.y-b.v.y)*a2.y+(v.z-b.v.z)*a2.z,N=clamp((b.r-d)*80-Math.min(0,vr)*16,0,120)*(vr>0?.3:1);if(!(this.kb>0)&&vr<-1.5){D.ev.push(['hantam',b]);this.kb=.6}
   a3.copy(a2).multiplyScalar(N);gaya(a3,p.x+rt.x*qx*.6+up.x*.4-fw.x*qz*.5,p.y+rt.y*qx*.6+up.y*.4-fw.y*qz*.5,p.z+rt.z*qx*.6+up.z*.4-fw.z*qz*.5)}
  this.kb=(this.kb||0)-dt;
  // kendali di udara dan bantuan agar rebah rata
  if(!kon&&!bk){this.udara+=dt;const g=(I.gas?1:0)-(I.rem?1:0);Tq.addScaledVector(rt,g*1.7);Tq.addScaledVector(up,-I.x*1.1);a1.crossVectors(up,a2.set(0,1,0));Tq.addScaledVector(a1,2.2);Tq.addScaledVector(w,-1.7)}else{if(this.udara>.45&&kon)D.ev.push(['darat',Math.min(1,this.udara)]);if(this.udara>.8)D.ev.push(['terbang',this.udara]);this.udara=0;Tq.addScaledVector(w,-.35);if(kon<4){a1.crossVectors(up,a2.set(0,1,0));Tq.addScaledVector(a1,1.4)}}
  v.addScaledVector(Fx,dt);const q=v.length();if(q>45)v.multiplyScalar(45/q);p.addScaledVector(v,dt);
  const wx=w.dot(rt)+Tq.dot(rt)/2.7*dt,wy=w.dot(up)+Tq.dot(up)/2.9*dt,wz=w.dot(fw)+Tq.dot(fw)/S.rol*dt;w.set(0,0,0).addScaledVector(rt,wx).addScaledVector(up,wy).addScaledVector(fw,wz);const wl=w.length();if(wl>4.5)w.multiplyScalar(4.5/wl);
  qi.set(w.x*dt/2,w.y*dt/2,w.z*dt/2,0).multiply(this.q);this.q.set(this.q.x+qi.x,this.q.y+qi.y,this.q.z+qi.z,this.q.w+qi.w).normalize();
  this.kon=kon;this.lum=lum;this.sm=-p.z;const cs=D.cek;while(this.cek<cs.length-1&&this.sm>=cs[this.cek+1].s&&kon>1){this.cek++;D.ev.push(['cek',this.cek])}
  const dl=D.pit[clamp(this.sm/DP|0,0,D.pit.length-1)]&&p.y<D.cekY(this.sm)+1&&v.length()<2.2;this.balik=(dl||up.y<.35||bk>1&&kon<2)&&v.length()<3?this.balik+dt:Math.max(0,this.balik-dt*2);
  if(p.y<D.cekY(this.sm)-7||Math.abs(p.x)>12.5||this.balik>1.7||this.sm<-6){D.ev.push(['jatuh']);this.lahir()}}
}
Dunia.prototype.cekY=function(s){const P=this.P;let i=clamp(s/DP|0,0,P.length-1);if(!this.pit[i])return P[i];let a=i,b=i;while(a>0&&this.pit[a])a--;while(b<P.length-1&&this.pit[b])b++;return Math.min(P[a],P[b])};

// ---------- pengemudi uji: membuktikan tiap level bisa diselesaikan
function bot(D,K,I){const s=K.sm??12,J=D.jalur;const val=(q)=>{const e=J.find(e=>q<=e.s1)||J[J.length-1];return[typeof e.x=='function'?e.x():e.x,e.v]};
 const la=3.5+Math.abs(K.vf||0)*.32;const[x]=val(s+la),x2=val(s+1)[0];let v=val(s+1)[1];for(let d=2;d<34;d+=2){const e=val(s+d)[1];v=Math.min(v,Math.sqrt(e*e+2*5.5*Math.max(0,d-3)))}
 const tx=mix(x,x2,.25),f=new V3(0,0,-1).applyQuaternion(K.q),h=Math.atan2(f.x,-f.z);const lat=K.v.x;I.x=clamp(((tx-K.p.x)/la-h*1.0-lat*.02)*2.6,-1,1);
 for(const g of D.pintu){const gs=typeof g.s=='function'?g.s():g.s;if(g.s1&&s>g.s1)continue;const d=gs-s;if(d>-1.6&&d<16&&!g.ok(D.t))v=g.so?Math.min(v,-g.so.v.z+clamp(d*1.6,-3,5)):Math.min(v,Math.sqrt(Math.max(0,2*4*d)));}
 for(const b of D.bola){const d=b.s-3.4-s;if(d>-.8&&d<14){const u0=Math.max(0,K.vf||0),tt=(-u0+Math.sqrt(u0*u0+2*8*(d+3.4)))/8;let aman=1;for(let q=-.5;q<=.45;q+=.1)if(Math.abs(b.A*Math.sin((D.t+tt+q)*PI*2/b.T+b.ph))<.3)aman=0;if(!aman&&d<7)v=Math.min(v,Math.sqrt(Math.max(0,2*4*(d-.3))))}}
 for(const g of D.gol)if(g.on&&s>g.a-14&&s<g.b){const d=-g.pos.z-s;if(d>-2&&d<26&&Math.abs(g.pos.x-K.p.x)<3.4)I.x=clamp(I.x+(K.p.x>g.pos.x?1:-1)*(K.p.x*(K.p.x>g.pos.x?1:-1)>3.5?-1:1)*.8,-1,1)}
 I.gas=(K.vf||0)<v-.2;I.rem=(K.vf||0)>v+1.2||(v<.4&&(K.vf||0)>.5);I.ni=v>23.5;if(I.rem)I.gas=false}
return{LV,TRUK,Dunia,Truk,bot,HW,BW,DP,RB,TS,susun}})();

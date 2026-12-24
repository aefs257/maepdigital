// Mabar tanpa server sendiri: pesan antar pemain lewat perantara MQTT publik (dua, saling mencadangkan).
// Yang dikirim hanya nama panggilan, warna mobil, dan posisi di jalan.
window.KELOK_WEB=true;
(()=>{
 const HOST=window.KELOK_BROKERS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
 const te=new TextEncoder,td=new TextDecoder,sleep=ms=>new Promise(r=>setTimeout(r,ms)),acak=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>(b%36).toString(36)).join('');
 const str=s=>{const b=te.encode(s);return[b.length>>8,b.length&255,...b]};
 const paket=(t,isi)=>{const L=[];let n=isi.length;do{let b=n%128;n=n/128|0;L.push(n?b|128:b)}while(n);return new Uint8Array([t,...L,...isi])};
 class Mqtt{ // klien MQTT 3.1.1 kecil, QoS 0
  constructor(url,topik,pesan,siap){Object.assign(this,{url,topik,pesan,siap,ok:false,stop:false,coba:0});this.buka();this.pg=setInterval(()=>{if(this.ok){if(Date.now()-this.dgr>45000)this.ws.close();else this.ws.send(new Uint8Array([0xC0,0]))}},15000)}
  buka(){if(this.stop)return;let w;try{w=this.ws=new WebSocket(this.url,'mqtt')}catch(e){return this.lagi()}w.binaryType='arraybuffer';let sisa=new Uint8Array(0);const to=setTimeout(()=>{if(!this.ok)w.close()},8000);
   w.onopen=()=>w.send(paket(0x10,[...str('MQTT'),4,2,0,30,...str('ks'+acak(18))]));
   w.onmessage=e=>{this.dgr=Date.now();const b=new Uint8Array(e.data),c=new Uint8Array(sisa.length+b.length);c.set(sisa);c.set(b,sisa.length);let p=0;for(;;){if(c.length-p<2)break;let n=0,k=1,q=p+1,x;do{x=c[q++];n+=(x&127)*k;k*=128}while(x&128&&q<c.length);if(x&128||c.length<q+n)break;const t=c[p]>>4,d=c.subarray(q,q+n);p=q+n;
     if(t==2){if(d[1]){w.close();break}w.send(paket(0x82,[0,1,...str(this.topik),0]))}else if(t==9){this.ok=true;this.coba=0;clearTimeout(to);this.siap()}else if(t==3&&n<1200){const l=d[0]<<8|d[1];this.pesan(td.decode(d.subarray(2+l)))}}sisa=c.slice(p)};
   w.onclose=()=>{clearTimeout(to);if(this.ws!=w)return;this.ok=false;this.lagi()}}
  lagi(){if(!this.stop)setTimeout(()=>this.buka(),Math.min(8000,600*2**this.coba++))}
  kirim(s){if(this.ok&&this.ws.readyState==1)this.ws.send(paket(0x30,[...str(this.topik),...te.encode(s)]))}
  tutup(){this.stop=true;clearInterval(this.pg);try{this.ws.close()}catch(e){}}
 }
 const room={async join(name){
  const code=name.split('-').pop().toUpperCase(),id=acak(12),topik='maepdigital/kelok-senja/v1/'+code,lain=new Map(),hs=new Set();let mine={},q=0,akhir=0,jad=0,mati=false;
  const tell=()=>hs.forEach(f=>f({}));
  const kirim=(x={})=>{if(mati&&!x.x)return;akhir=Date.now();const s=JSON.stringify({i:id,q:++q,b:C.map(c=>c.ok?1:0),d:mine,...x});const satu=C[0].ok&&!x.h&&!x.x&&[...lain.values()].every(l=>l.b?.[0]);C.forEach((c,k)=>{if(k==0||!satu)c.kirim(s)})};
  const terima=s=>{let m;try{m=JSON.parse(s)}catch(e){return}if(!m||typeof m.i!='string'||!/^[a-z0-9]{12}$/.test(m.i)||m.i==id||typeof m.q!='number')return;const l=lain.get(m.i);
   if(m.x){if(l){lain.delete(m.i);tell()}return}if(l&&m.q<=l.q){return}if(!l&&lain.size>=12)return;if(!m.d||typeof m.d!='object'||Array.isArray(m.d))return;lain.set(m.i,{q:m.q,b:Array.isArray(m.b)?m.b:[],d:m.d,w:Date.now()});if(m.h||!l)setTimeout(()=>kirim(),50+Math.random()*150);tell()};
  const C=HOST.map(u=>new Mqtt(u,topik,terima,()=>kirim({h:1})));
  for(let i=0;i<90&&!C.some(c=>c.ok);i++)await sleep(100);
  if(!C.some(c=>c.ok)){C.forEach(c=>c.tutup());throw new Error('tidak tersambung')}
  await sleep(C.every(c=>c.ok)?500:1300);
  const detak=setInterval(()=>{if(Date.now()-akhir>950)kirim();let u=0;for(const[k,l]of lain)if(Date.now()-l.w>7000){lain.delete(k);u=1}if(u)tell()},500);
  const bangun=()=>{if(document.visibilityState=='visible'){const n=Date.now();for(const l of lain.values())l.w=n;C.forEach(c=>{if(c.ok&&c.ws.readyState!=1)c.ok=false});kirim({h:1})}},pamit=()=>kirim({x:1});
  document.addEventListener('visibilitychange',bangun);addEventListener('pagehide',pamit);
  return{peers:()=>[...lain].map(([peer,l])=>({peer,presence:l.d,sameTab:false,isMe:false,kind:'viewer'})).concat({peer:id,presence:mine,sameTab:true,isMe:true,kind:'viewer'}),
   async presence(p){mine={...mine,...p};const n=Date.now();if(n-akhir>60)kirim();else if(!jad)jad=setTimeout(()=>{jad=0;kirim()},60);tell()},onPeers(f){hs.add(f);return()=>hs.delete(f)},
   async leave(){kirim({x:1});mati=true;hs.clear();clearInterval(detak);document.removeEventListener('visibilitychange',bangun);removeEventListener('pagehide',pamit);setTimeout(()=>C.forEach(c=>c.tutup()),300)}}}};
 window.claude={use:async n=>n=='room'?room:null};
})();

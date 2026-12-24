/* GPS PRÓBA: zárolt képernyőnél érkezik-e hely, és szól-e a jelzés. Koordinátát nem tárol és nem küld. */
const $=i=>document.getElementById(i),R=22050;let zene=null,jel=null,lista=[],sor=0,figy=null,m=null,t0=0;
const wav=(mp,f)=>{const n=Math.ceil(mp*R),b=new DataView(new ArrayBuffer(44+n*2)),w=(o,s)=>[...s].forEach((c,i)=>b.setUint8(o+i,c.charCodeAt(0)));w(0,'RIFF');b.setUint32(4,36+n*2,true);w(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,R,true);b.setUint32(28,R*2,true);b.setUint16(32,2,true);b.setUint16(34,16,true);w(36,'data');b.setUint32(40,n*2,true);for(let i=0;i<n;i++)b.setInt16(44+i*2,f(i/R),true);return URL.createObjectURL(new Blob([b],{type:'audio/wav'}))};
const SIP={},sip=n=>SIP[n]??=wav(n*.35+.1,t=>t%.35<.22&&t<n*.35?(Math.sin(t*2*Math.PI*880)>0?24000:-24000):0);
/* zene nélkül alig hallható, folyamatos hang tartja ébren az oldalt */
const csend=()=>wav(4,t=>Math.sin(t*2*Math.PI*100)*24);
const tavol=(a,b)=>{const r=Math.PI/180,x=(b.lon-a.lon)*r*Math.cos((a.lat+b.lat)/2*r),y=(b.lat-a.lat)*r;return Math.hypot(x,y)*6371000};
const ido=s=>s<60?Math.round(s)+' mp':Math.floor(s/60)+' p '+Math.round(s%60)+' mp';
$('zene').onchange=e=>{lista=[...e.target.files];$('zn').textContent=lista.length?lista.length+' szám kiválasztva.':'Nem kötelező. Zene nélkül is indíthatod.'};
const szam=()=>{if(zene.dataset.u)URL.revokeObjectURL(zene.dataset.u);zene.src=zene.dataset.u=URL.createObjectURL(lista[sor%lista.length]);zene.play().catch(()=>$('hiba').textContent='Ezt a zenefájlt nem tudom lejátszani: '+lista[sor%lista.length].name)};
const kov=()=>{sor++;szam()};
const zart=()=>document.visibilityState=='hidden';
function valtas(){const t=Date.now();if(m.zt){m.zido+=t-m.zt;m.zmax=Math.max(m.zmax,(t-Math.max(m.utolso,m.zt))/1000)}m.zt=zart()?t:0}
function szun(t,z){if(m.utolso){const k=(t-m.utolso)/1000;m.max=Math.max(m.max,k);if(z)m.zmax=Math.max(m.zmax,(t-Math.max(m.utolso,m.zt||t))/1000)}}
function hely(p){const t=Date.now(),z=zart(),c={lat:p.coords.latitude,lon:p.coords.longitude,p:p.coords.accuracy};szun(t,z);m.utolso=t;m.db++;m.pont=c.p;if(z)m.zdb++;
 if(c.p<=30){if(!m.a)m.a=c;else{const d=tavol(m.a,c);if(d>=Math.max(6,c.p*.6)){const sec=(t-(m.at||t))/1000;if(!sec||d/Math.max(sec,1)<9){m.tav+=d;if(z)m.ztav+=d}else m.ugras++;m.a=c;m.at=t}}m.at??=t}
 $('tav').textContent=Math.round(m.tav);$('all').textContent=c.p<=30?`A GPS pontos, kb. ${Math.round(c.p)} méterre. Mehetsz.`:`A GPS még pontatlan, kb. ${Math.round(c.p)} méter. Menj szabad ég alá.`;
 const s=Math.floor(m.tav/100);if(s>m.sip){m.sip=s;if(z)m.zsip++;const h=zene.volume;zene.volume=lista.length?.25:h;jel.src=sip(Math.min(5,s));jel.onended=()=>zene.volume=h;jel.play().then(()=>{m.ok++;if(z)m.zok++},()=>{m.nem++;zene.volume=h});try{navigator.vibrate?.([250,120,250])}catch(e){}}}
$('indul').onclick=async()=>{$('hiba').textContent='';if(!navigator.geolocation)return $('hiba').textContent='Ez a böngésző nem tud helyet mérni.';
 m={db:0,zdb:0,tav:0,ztav:0,sip:0,zsip:0,ok:0,zok:0,nem:0,max:0,zmax:0,zido:0,zt:0,utolso:0,ugras:0,a:null};t0=Date.now();sor=0;zene=new Audio();jel=new Audio();
 if(lista.length){zene.onended=kov;szam();if('mediaSession'in navigator){navigator.mediaSession.metadata=new MediaMetadata({title:'GPS próba'});try{navigator.mediaSession.setActionHandler('nexttrack',kov)}catch(e){}}}else{zene.src=csend();zene.loop=true;zene.play().catch(()=>$('hiba').textContent='A telefon nem engedte a hangot. Nézd meg a Chrome hangengedélyét.')}
 jel.src=sip(1);jel.play().catch(()=>$('hiba').textContent='A telefon nem engedte a sípolást. Nézd meg a Chrome hangengedélyét.');
 document.addEventListener('visibilitychange',valtas);$('elo').hidden=true;$('fut').hidden=false;$('kov').hidden=lista.length<2;
 figy=navigator.geolocation.watchPosition(hely,e=>{$('hiba').textContent=e.code==1?'Nem kaptam helyengedélyt. A Chrome beállításaiban engedélyezd a Helyadatot ennek az oldalnak.':e.code==2?'A telefon most nem talál helyet. Kapcsold be a Helymeghatározást, és menj szabad ég alá.':'A GPS nem válaszolt időben, tovább próbálom.'},{enableHighAccuracy:true,maximumAge:0,timeout:30000})};
$('kov').onclick=kov;
$('vege').onclick=()=>{const t=Date.now();if(m.zt)valtas();/* a feloldás előtti csend is kiesés */szun(t,false);navigator.geolocation.clearWatch(figy);zene.pause();document.removeEventListener('visibilitychange',valtas);const z=m.zido/1000,arany=z?m.zdb/z:0;
 const it=!m.db?['Nem jött helyadat.','Így a próba nem mond semmit. Nézd meg a helyengedélyt, és próbáld újra szabad ég alatt.']:z<60?['Túl rövid volt.','A képernyő kevesebb mint egy percig volt zárolva, ebből még nem lehet dönteni.']:m.zdb<2?['Zárolva nem mért.','Amint lezártad a képernyőt, a telefon leállította a mérést.']:m.zmax>20||arany<.1?['Zárolva akadozott.','Mért, de hosszabb kiesésekkel. Így a kilométer pontatlan lenne.']:['Zárolva is mért.','A telefon lezárt képernyővel is folyamatosan követett.'];
 $('itel').textContent=it[0];$('magy').textContent=it[1];$('hiba').textContent='';$('adat').innerHTML=[['Összes idő',ido((t-t0)/1000)],['Ebből zárolva',ido(z)],['Mért táv',Math.round(m.tav)+' m'],['Ebből zárolva',Math.round(m.ztav)+' m'],['Helyadat zárolva',m.zdb+' db'],['Leghosszabb kiesés',ido(m.max)],['Zárolva a leghosszabb',ido(m.zmax)],['Sípolás zárolva',m.zok+' / '+m.zsip],['Zene',lista.length?'saját':'nem volt'],['Utolsó pontosság',m.pont?Math.round(m.pont)+' m':'nincs']].map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('');$('fut').hidden=true;$('ered').hidden=false;scrollTo(0,0)};
$('ujra').onclick=()=>{$('ered').hidden=true;$('elo').hidden=false};

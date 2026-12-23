/* TÁROLÁS ÉS FIÓK. Minden ezen a készüléken marad, saját IndexedDB-ben ("futoedzo"), a jelszóból képzett kulccsal titkosítva.
   srv = ami már biztosan el van mentve, pend = ami még nincs. A pend csak sikeres írás után ürül.
   Írás előtt mindig újraolvassuk a tárat, így két nyitott lap nem írja felül egymást. */
let uid=null,nev='',kulcs=null,srv={},pend={},upErr='',fut=null,lanc=Promise.resolve(),mode='tolt',utolso='';
const DB=new Promise((jo,no)=>{try{const r=indexedDB.open('futoedzo',1);r.onupgradeneeded=()=>r.result.createObjectStore('t');r.onsuccess=()=>jo(r.result);r.onerror=()=>no(r.error);r.onblocked=()=>no(Error('foglalt'))}catch(e){no(e)}});DB.catch(()=>{});
const olvas=async k=>{const d=await DB;return new Promise((jo,no)=>{const r=d.transaction('t').objectStore('t').get(k);r.onsuccess=()=>jo(r.result);r.onerror=()=>no(r.error)})};
/* több kulcs egyszerre: vagy mind bekerül, vagy egyik sem; null = törlés */
const ir=async o=>{const d=await DB;return new Promise((jo,no)=>{const t=d.transaction('t','readwrite',{durability:'strict'}),s=t.objectStore('t');t.oncomplete=()=>jo();t.onabort=t.onerror=()=>no(t.error||Error('írás'));try{for(const k in o)o[k]==null?s.delete(k):s.put(o[k],k)}catch(e){try{t.abort()}catch(x){}no(e)}})};
const zar=(n,f)=>navigator.locks?navigator.locks.request('futoedzo-'+n,f):f();
const KOR=600000,kepez=async(j,so,kor)=>crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:so,iterations:kor},await crypto.subtle.importKey('raw',new TextEncoder().encode(j.normalize('NFC')),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
const tit=async(k,o)=>{const iv=crypto.getRandomValues(new Uint8Array(12));return{iv,ct:await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(JSON.stringify(o)))}};
const fejt=async(k,x)=>JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:x.iv},k,x.ct)));
const all=()=>{const o={...srv};for(const k in pend)pend[k]===null?delete o[k]:o[k]=k=='beallitas'?{...srv[k],...pend[k]}:pend[k];return o};
const S=()=>all().beallitas||{},L=()=>Object.entries(all()).filter(([k])=>k[0]=='r').map(([id,d])=>({id,...d})).sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:a.at-b.at);
const ment=(id,doc)=>{pend[id]=doc;draw();flush()};
const save=ment,sset=o=>ment('beallitas',{...pend.beallitas,...o});
const hir='BroadcastChannel'in window?new BroadcastChannel('futoedzo'):null,szol=m=>hir?.postMessage(m);
function flush(){return fut||(fut=(async()=>{try{while(uid&&Object.keys(pend).length){const p={...pend},id=uid,k=kulcs;
  const d=await zar(id,async()=>{const x=await olvas('adat-'+id);if(!x)throw Error('nincs meg a tár');const d=await fejt(k,x);for(const i in p)if(p[i]===null)delete d[i];else d[i]=i=='beallitas'?{...d[i],...p[i]}:p[i];await ir({['adat-'+id]:await tit(k,d)});return d});
  if(uid!=id)return;srv=d;for(const i in p)if(pend[i]===p[i])delete pend[i];upErr='';szol({id,m:'adat'})}}catch(e){upErr='iras'}finally{fut=null;msg()}})())}
/* a futó edzés állása; csak akkor töröljük, ha az edzésből lett mentés már biztosan bent van */
function actment(){const a=act&&JSON.stringify(act),id=uid,k=kulcs;lanc=lanc.then(async()=>{if(!a){await new Promise(r=>setTimeout(r,0));await flush();if(uid==id&&Object.keys(pend).length)return;await ir({['act-'+id]:null})}else await ir({['act-'+id]:await tit(k,JSON.parse(a))})}).catch(()=>{upErr='act';msg()})}
async function ujra(){await flush();if(!upErr||upErr=='act'){upErr='';actment();await lanc}msg()}
async function belep(f,k,marad){const x=await olvas('adat-'+f.id);if(!x)throw Error('nincs meg a tár');const d=await fejt(k,x),a=await olvas('act-'+f.id);let e=null;if(a)try{e=await fejt(k,a)}catch(z){}
 uid=f.id;nev=f.nev;kulcs=k;srv=d;pend={};act=e;upErr='';mode='bent';await ir({utolso:f.nev,...(marad===undefined?{}:{belepve:marad?{id:f.id,k}:null})}).catch(()=>{upErr='belepve'});try{navigator.storage?.persist?.()}catch(z){}draw();if(act)show()}
const kulcsnev=n=>n.trim().normalize('NFC').toLocaleLowerCase('hu');
const fiokhiba=t=>{throw{hu:t}};
async function ujfiok(n,j,marad){const so=crypto.getRandomValues(new Uint8Array(16)),k=await kepez(j,so,KOR),f={id:crypto.randomUUID(),nev:n.trim(),so,kor:KOR,kelt:Date.now()};
 await zar('fiokok',async()=>{const l=await olvas('fiokok')||[];if(l.some(x=>kulcsnev(x.nev)==kulcsnev(n)))fiokhiba('Ilyen nevű fiók már van ezen a készüléken. Lépj be, vagy válassz másik nevet.');await ir({fiokok:[...l,f],['adat-'+f.id]:await tit(k,{})})});await belep(f,k,marad)}
const keres=async n=>(await olvas('fiokok')||[]).find(x=>kulcsnev(x.nev)==kulcsnev(n));
async function belepjel(n,j,marad){const f=await keres(n);if(!f)fiokhiba('Ezen a készüléken nincs ilyen nevű fiók. A fiók csak azon a készüléken és abban a böngészőben él, ahol létrehoztad.');const x=await olvas('adat-'+f.id);if(!x)fiokhiba('A fiók adatai hiányoznak erről a készülékről. Ha van másolatod, hozz létre új fiókot, és töltsd vissza.');const k=await kepez(j,f.so,f.kor);try{await fejt(k,x)}catch(e){fiokhiba('Nem jó a jelszó.')}await belep(f,k,marad)}
async function jelszocsere(regi,uj){const f=await keres(nev),id=uid;await flush();await lanc;if(Object.keys(pend).length)fiokhiba('Előbb a függő mentésnek kell sikerülnie.');const k0=await kepez(regi,f.so,f.kor),so=crypto.getRandomValues(new Uint8Array(16)),k1=await kepez(uj,so,KOR);
 await zar(id,()=>zar('fiokok',async()=>{let d;try{d=await fejt(k0,await olvas('adat-'+id))}catch(e){fiokhiba('Nem jó a mostani jelszó.')}const b=await olvas('belepve'),l=await olvas('fiokok');await ir({['adat-'+id]:await tit(k1,d),['act-'+id]:act?await tit(k1,act):null,fiokok:l.map(x=>x.id==id?{...x,so,kor:KOR}:x),...(b?.id==id?{belepve:{id,k:k1}}:{})});kulcs=k1}));szol({id,m:'ki'})}
function urit(){uid=null;nev='';kulcs=null;srv={};pend={};act=null;mode='ki';upErr=''}
async function kilep(){await lanc;const b=await olvas('belepve'),id=uid;if(b?.id==id)await ir({belepve:null});szol({id,m:'ki'});urit()}
async function fioktorles(){const id=uid;await lanc;await zar(id,()=>zar('fiokok',async()=>{const l=await olvas('fiokok')||[],b=await olvas('belepve');await ir({fiokok:l.filter(x=>x.id!=id),['adat-'+id]:null,['act-'+id]:null,utolso:null,...(b?.id==id?{belepve:null}:{})})}));szol({id,m:'ki'});urit()}
async function indul(){try{utolso=await olvas('utolso')||'';const l=await olvas('fiokok')||[],b=await olvas('belepve');if(!l.length)kepernyo='regisztracio';if(!crypto.subtle)throw 0;const f=b&&l.find(x=>x.id==b.id);if(f)try{return await belep(f,b.k)}catch(e){}mode='ki'}catch(e){mode='nincs'}draw()}
if(hir)hir.onmessage=async e=>{if(!uid||e.data.id!=uid)return;if(e.data.m=='ki'){clearInterval(tick);$('run').hidden=$('frm').hidden=true;urit();kepernyo='belepes';return draw()}try{const d=await fejt(kulcs,await olvas('adat-'+uid));srv=d;if(!document.querySelector('#v form[data-piszkos]'))draw()}catch(x){}};
addEventListener('beforeunload',e=>{if(uid&&Object.keys(pend).length)e.preventDefault()});

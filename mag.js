/* EDZŐI MAG: terv, szabályok, segédek. */
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
/* TERV. Szakasz: szám = perc; pozitív futás, negatív séta. Minden futó alkalom elején és végén 5 perc séta. o: saját lépés, nem NHS. */
const rep=(n,r,w)=>{const a=[];for(let i=0;i<n;i++){if(i)a.push(-w);a.push(r)}return a};
const P=[],KEZD={ovatos:0,normal:3,halado:12};const add=(g,n,t,s,o)=>{for(let i=0;i<n;i++)P.push({g,t,o,s:s[0]<0&&s.length==1?s:[-5,...s,-5]})};
add('Alapozó séta',3,'30 perc tempós séta',[-30],1);
add('1. lépcső',3,'8 × 1 perc futás',rep(8,1,1.5));add('2. lépcső',3,'6 × másfél perc futás',rep(6,1.5,2));
add('3. lépcső',3,'Másfél és 3 perces futások',[1.5,-1.5,3,-3,1.5,-1.5,3]);add('4. lépcső',3,'3 és 5 perces futások',[3,-1.5,5,-2.5,3,-1.5,5]);
add('5. lépcső',1,'3 × 5 perc futás',rep(3,5,3));add('5. lépcső',1,'2 × 8 perc futás',rep(2,8,5));
add('5. lépcső',1,'12 és 8 perc futás',[12,-3,8],1);add('5. lépcső',1,'15 és 5 perc futás',[15,-3,5],1);add('5. lépcső',1,'20 perc futás egyben',[20]);
add('6. lépcső',1,'5, 8 és 5 perc futás',[5,-3,8,-3,5]);add('6. lépcső',1,'2 × 10 perc futás',rep(2,10,3));add('6. lépcső',1,'25 perc futás egyben',[25]);
add('7. lépcső',3,'25 perc futás egyben',[25]);add('8. lépcső',3,'28 perc futás egyben',[28]);add('9. lépcső',3,'30 perc futás egyben',[30]);
/* 5, MAJD 8 KM (saját terv, a felhasználó jóváhagyta 2026-12-23). m: a futás célja méterben; a kiírt kör a beállított pályához igazodik. s közepe csak rajzhoz és becsléshez kell (7 perc/km), a futás vége a megtett kör. */
[11,12,13,10,14,15,16,12,17,18,19,20].forEach((k,i,a)=>{const g=`${i+10}. lépcső${k<a[i-1]?', könnyebb':''}`,m=k*400;P.push({g,o:1,m,s:[-5,Math.round(m*.007),-5],get t(){return`${korok(m)} kör futás, ${tavja(m)} km`}});if(i<a.length-1)P.push({g,o:1,k:1,t:'30 perc könnyű futás',s:[-5,30,-5]})});
const HARMINC=32,korok=m=>Math.max(1,Math.round(m/lapM())),tavja=m=>hu(korok(m)*lapM()/1000);
const sum=a=>a.reduce((x,y)=>x+Math.abs(y),0),hu=(n,d=1)=>Number(n).toLocaleString('hu-HU',{minimumFractionDigits:0,maximumFractionDigits:d}),num=s=>{s=String(s).trim().replace(',','.');return s===''?null:/^\d+(\.\d+)?$/.test(s)?+s:NaN};
const ds=(d=new Date)=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),pd=s=>new Date(s+'T12:00'),dd=(a,b)=>Math.round((pd(b)-pd(a))/864e5),plus=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return ds(d)},mon=s=>plus(s,-((pd(s).getDay()+6)%7)),dn=s=>pd(s).toLocaleDateString('hu-HU',{month:'short',day:'numeric'});
const mmss=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
/* SÉTA VAGY FUTÁS: mért futásidő szerint, ha nincs, a terv alkalma, végül a tempó szerint (10 perc/km vagy lassabb: séta) */
const seta=r=>r.runMin!=null&&r.min?r.runMin<r.min*.1:r.step!=null&&P[r.step]?P[r.step].s.length==1:!!(r.km&&r.min/r.km>=10);
/* EGY EDZÉS: az aznapi órafelvételek, ha legfeljebb 30 perc telt el köztük. Csak megjelenítéskor vonjuk össze, a tárolt felvételek (db) változatlanok. */
function edz(l){const g=[];for(const r of [...l].sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:(a.start||a.at||0)-(b.start||b.at||0))){const e=g.at(-1),x=e?.db.at(-1),k=x?.start&&r.start?(r.start-x.start)/6e4-x.min:NaN;
 if(e&&e.date==r.date&&k>=-1&&k<=30&&!(r.step!=null&&e.db.some(q=>q.step!=null)))e.db.push(r);else g.push({date:r.date,db:[r]})}
 return g.map(e=>{const d=e.db,o=f=>d.some(r=>r[f]!=null)?d.reduce((a,r)=>a+(r[f]||0),0):null;if(d.length>1)Object.assign(e,{start:d[0].start,min:o('min'),km:o('km'),runMin:o('runMin'),maxRun:Math.max(...d.map(r=>r.maxRun||0))||null,est:d.some(r=>r.est),step:d.find(r=>r.step!=null)?.step??null});else Object.assign(e,d[0]);e.seta=seta(e);return e})}
/* TÁVUGRÁS: a körös alkalom céljához képest mekkora az elmúlt 30 nap leghosszabb futása. null: rendben; mx 0: nincs mért táv */
function ugras(p){if(!p?.m)return null;const t=ds(),mx=Math.max(0,...edz(L().filter(r=>r.date<=t&&dd(r.date,t)<=30)).filter(r=>r.km&&!r.seta).map(r=>r.km)),c=korok(p.m)*lapM()/1000;return mx&&c<=mx*1.1+.005?null:{mx,sz:mx?Math.round((c/mx-1)*100):0,kor:Math.max(1,Math.floor(mx*1100/lapM()))}}
/* EDZŐ */
const ok=r=>r.full&&(r.feel=='konnyu'||r.feel=='jo');
function pos(){const s=S(),l=L().filter(r=>r.step!=null),x=l[l.length-1];if(s.pos!=null&&(!x||s.posAt>x.at))return s.pos;return x?ok(x)?x.step+1:x.step:KEZD[s.szint]||0}
const lapM=()=>S().lap||400;
/* LÉPTETÉS. Fel: csak ismétlés maradhat ki, lépcső soha, és csak két egymást követő, végigcsinált, könnyű edzés után, ha a pulzus sem nőtt 5-nél többel. Vissza: két egymást követő sikertelen alkalom után. */
function lvl(){const n=pos(),p=P[n],l=L().filter(r=>r.step!=null&&!(S().posAt>r.at)),[a,b]=l.slice(-2);if(!p||!b||dd(b.date,ds())>10)return null;const t=x=>P[x.step]?.t;
 if(!ok(a)&&!ok(b)&&a.step==b.step&&b.step==n){if(n>HARMINC)return p.m?{k:'down',to:n-2}:null;let i=n;while(i>0&&P[i-1].t==p.t)i--;if(!i)return null;i--;while(i>0&&P[i-1].t==P[i].t)i--;return{k:'down',to:i}}
 if(t(a)==p.t&&t(b)==p.t&&n>b.step&&[a,b].every(x=>x.full&&x.feel=='konnyu')){const i=P.findIndex((q,j)=>j>n&&q.t!=p.t);if(i<0)return null;if(a.hr&&b.hr&&b.hr-a.hr>5)return{k:'hr',d:b.hr-a.hr};return{k:'up',to:i,hr:!!(a.hr&&b.hr)}}return null}
function coach(){const l=L(),t=ds(),x=l[l.length-1],s=S(),wk=edz(l.filter(r=>r.date>=mon(t)&&r.date<=t)).length,gap=x?dd(x.date,t):null;
 if(s.skip==t&&gap!==0)return{k:'skip',h:'Holnap folytatjuk',p:'Semmi baj, a terved nem csúszik el. Ugyanez az edzés vár.'};
 if(gap===0)return{k:'rest',h:'Mára megvan',p:'Holnap pihenj, a tested ilyenkor erősödik.'};if(gap===1)return{k:'rest',h:'Ma pihenőnap',p:'Tegnap edzettél. Két edzés között legyen egy nap szünet.'};
 if(wk>=3)return{k:'rest',h:'Erre a hétre kész',p:'Megvolt a heti 3 edzés. Hétfőn folytatjuk.'};return{k:'go',gap,wk}}

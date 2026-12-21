/* Dasbor AquaNova: runtime data, grafik, dan pemasangan ke situs. Pengaturan ada di js/dash-config.js */
/* ===== AquaNova: runtime mandiri (pengganti runtime artefak) + Firebase Realtime Database =====
   Tidak perlu diubah. Semua pengaturan ada di blok AQ_CONFIG di bagian paling atas file. */
(function(){
'use strict';
var CFG=window.AQ_CONFIG,DUMMY=window.AQ_DUMMY,IDS=Object.keys(DUMMY);
function clone(x){return JSON.parse(JSON.stringify(x));}
function js(x){try{return JSON.stringify(x);}catch(e){return '';}}

/* ---------- mesin data/gambar (kompatibel dengan skrip dashboard) ---------- */
var D={},calcs={},cache={},draws={},deps=new WeakMap(),tracking=null;
function evalCalc(id){var c=calcs[id],saved=tracking;tracking=null;var v;try{v=c.fn.apply(null,c.inputs.map(function(i){return dash.data(i).data;}));}catch(e){console.error('calc',id,e);v=null;}tracking=saved;return v;}
window.dash={
data:function(id){if(tracking)tracking.add(id);if(Object.prototype.hasOwnProperty.call(D,id))return {status:'ok',data:D[id]};if(calcs[id]){if(!(id in cache))cache[id]=evalCalc(id);return {status:'ok',data:cache[id]};}return {status:'missing',data:[]};},
calc:function(id,o){calcs[id]=o;},
draw:function(name,fn){if(fn)draws[name]=fn;else runName(name);}
};
function runEl(name,el){var f=draws[name];if(!f)return;var saved=tracking;tracking=new Set();try{f(el);}catch(e){console.error('draw '+name,e);}deps.set(el,tracking);tracking=saved;}
function runName(name){document.querySelectorAll('[data-draw="'+name+'"]').forEach(function(el){runEl(name,el);});}
function setData(nd,all){
var oldD=D,oldC=cache,changed={};
D=nd;cache={};
IDS.forEach(function(id){if(all||js(oldD[id])!==js(nd[id]))changed[id]=1;});
Object.keys(calcs).forEach(function(id){if(!(id in cache))cache[id]=evalCalc(id);if(all||js(cache[id])!==js(oldC[id]))changed[id]=1;});
if(all)document.querySelectorAll('[data-draw="sim"]').forEach(function(el){el._b=0;});
document.querySelectorAll('[data-draw]').forEach(function(el){var name=el.getAttribute('data-draw'),d=deps.get(el),hit=!d;if(d)d.forEach(function(i){if(changed[i])hit=true;});if(hit||all)runEl(name,el);});
}

/* ---------- mode, pohon data Firebase ---------- */
var mode='dummy',T={},conn='idle',errMsg='',fallbackIds=[],es=null,pollT=null,schedT=null;
function lsGet(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function lsSet(k,v){try{localStorage.setItem(k,v);}catch(e){}}
function initialMode(){var q=null;try{q=new URLSearchParams(location.search).get('mode');}catch(e){}var m=(q||lsGet('aq-mode')||CFG.defaultMode||'dummy').toLowerCase();return m==='asli'?'asli':'dummy';}
function dbUrl(){var f=CFG.firebase||{},u=String(f.databaseURL||'').trim();if(!/^https?:\/\/.+/.test(u)||/NAMA-PROYEK/.test(u))return null;var p=String(f.rootPath||'').replace(/^\/+|\/+$/g,'');return u.replace(/\/+$/,'')+'/'+p+'.json';}
function setPath(tree,path,data){var segs=String(path||'/').split('/').filter(Boolean);if(!segs.length)return (data===null||data===undefined)?{}:data;if(!tree||typeof tree!=='object')tree={};var cur=tree;for(var i=0;i<segs.length-1;i++){if(!cur[segs[i]]||typeof cur[segs[i]]!=='object')cur[segs[i]]={};cur=cur[segs[i]];}var last=segs[segs.length-1];if(data===null||data===undefined)delete cur[last];else cur[last]=data;return tree;}

/* ---------- Firebase -> baris tabel (format angka mengikuti contoh agar tampilan sama) ---------- */
function dec(s){s=String(s);var i=s.indexOf('.');return (i<0||/e/i.test(s))?0:s.length-i-1;}
function fmtNum(v,like){var d=Math.max(like==null?0:dec(like),dec(v));return v.toFixed(Math.min(d,6));}
function rowsFromNode(id,node){
var dummy=DUMMY[id],dk={};dummy.forEach(function(r){dk[r.key]=r;});
var keepOrder=!!(dummy[0]&&('order' in dummy[0])),rows=[];
Object.keys(node||{}).forEach(function(key){var v=node[key];if(v===null||typeof v!=='object')return;
var row={key:key},like=dk[key]||{};
Object.keys(v).forEach(function(f){var x=v[f];if(f==='order'&&!keepOrder)return;
if(x===null||x===undefined){row[f]='';}
else if(typeof x==='number'){row[f]=isFinite(x)?fmtNum(x,like[f]):'';}
else if(typeof x==='boolean'){row[f]=x?'yes':'no';}
else if(typeof x==='object'){return;}
else row[f]=String(x);});
Object.keys(like).forEach(function(f){if(!(f in row))row[f]=like[f];});
row._o=(typeof v.order==='number')?v.order:Infinity;rows.push(row);});
rows.sort(function(a,b){return (a._o-b._o)||(a.key<b.key?-1:a.key>b.key?1:0);});
rows.forEach(function(r){delete r._o;});
return rows;}

/* ---------- ikat pembacaan sensor (node live) ke angka dashboard ---------- */
function num(x){return (typeof x==='number'&&isFinite(x))?x:null;}
function idc(x){return String(x).replace('.',',');}
function applyLive(nd){
var L=T&&T.live;if(!L||typeof L!=='object')return;var B=CFG.liveBind||{};
if(B.iot&&nd.iot){nd.iot=clone(nd.iot);var errs={};
nd.iot.forEach(function(r){var v=null;if(r.key==='turbidity')v=num(L.turbidity_tank_ntu);else if(r.key==='ph')v=num(L.ph);else if(r.key==='volume')v=num(L.volume_l);
if(v!==null){r.iot=v.toFixed(r.key==='volume'?0:2);var ref=parseFloat(r.reference);if(ref){r.error_pct=(Math.abs(v-ref)/Math.abs(ref)*100).toFixed(2);}}
errs[r.key]=parseFloat(r.error_pct);});
if(nd.kpi){nd.kpi=clone(nd.kpi);var k=nd.kpi.filter(function(r){return r.key==='iot';})[0];
if(k){var vals=Object.keys(errs).map(function(x){return errs[x];}).filter(isFinite);if(vals.length){var mx=Math.max.apply(null,vals);k.value=mx.toFixed(2);k.note='turbidity '+idc(errs.turbidity.toFixed(2))+' · pH '+idc(errs.ph.toFixed(2))+' · volume '+idc(errs.volume.toFixed(2))+(mx<=2?' (di bawah 2%)':' (di atas batas 2%)');}}}}
if(B.removalTurbidity&&nd.removal){var s=num(L.turbidity_source_ntu),t=num(L.turbidity_tank_ntu);
if(s!==null&&t!==null&&s>=1){nd.removal=clone(nd.removal);var r0=nd.removal.filter(function(r){return r.key==='turbidity';})[0];
if(r0){var pct=Math.max(0,Math.min(100,(s-t)/s*100));r0.before=s.toFixed(1);r0.after=t.toFixed(2);r0.removal=pct.toFixed(1);
if(nd.kpi){nd.kpi=clone(nd.kpi);var kt=nd.kpi.filter(function(r){return r.key==='turbidity';})[0];if(kt){kt.value=pct.toFixed(1);kt.note=idc(r0.before)+' → '+idc(r0.after)+' NTU';}}}}}
}

function rebuild(all){
var nd={},fb=[];
if(mode==='asli'){var dn=(T&&T.data)||{};
IDS.forEach(function(id){var rows=(dn[id]&&typeof dn[id]==='object')?rowsFromNode(id,dn[id]):null;if(rows&&rows.length)nd[id]=rows;else{nd[id]=clone(DUMMY[id]);fb.push(id);}});
applyLive(nd);}
else{IDS.forEach(function(id){nd[id]=DUMMY[id];});}
fallbackIds=fb;setData(nd,all);renderStatus();}
function sched(){if(schedT)return;schedT=setTimeout(function(){schedT=null;rebuild(false);},120);}

/* ---------- koneksi ---------- */
function stop(){if(es){try{es.close();}catch(e){}es=null;}if(pollT){clearTimeout(pollT);pollT=null;}}
function safeParse(s){try{return JSON.parse(s);}catch(e){return null;}}
function start(){
stop();var url=dbUrl();
if(!url){conn='config';renderStatus();return;}
conn='connecting';renderStatus();
if(!window.EventSource){startPoll(url);return;}
es=new EventSource(url);
es.addEventListener('open',function(){if(conn!=='ok'){conn='ok';renderStatus();}});
es.addEventListener('put',function(e){var m=safeParse(e.data);if(!m)return;conn='ok';T=setPath(T,m.path,m.data);sched();});
es.addEventListener('patch',function(e){var m=safeParse(e.data);if(!m||!m.data)return;conn='ok';Object.keys(m.data).forEach(function(k){T=setPath(T,String(m.path||'/')+'/'+k,m.data[k]);});sched();});
es.addEventListener('keep-alive',function(){if(conn!=='ok'){conn='ok';renderStatus();}});
es.addEventListener('cancel',function(){conn='error';errMsg='Akses baca ditolak: periksa aturan database.';stop();renderStatus();});
es.addEventListener('auth_revoked',function(){conn='error';errMsg='Sesi ditolak oleh database.';stop();renderStatus();});
es.onerror=function(){
if(es&&es.readyState===2){stop();startPoll(url);}
else{conn='error';errMsg='Koneksi terputus, mencoba lagi…';renderStatus();}};
}
function startPoll(url){
if(pollT)clearTimeout(pollT);
function once(){fetch(url,{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status+(r.status===401||r.status===403?' (aturan database menolak baca)':r.status===404?' (periksa databaseURL)':''));return r.json();}).then(function(j){T=(j&&typeof j==='object')?j:{};conn='ok';sched();}).catch(function(e){conn='error';errMsg=String((e&&e.message)||e);renderStatus();}).then(function(){if(mode==='asli')pollT=setTimeout(once,CFG.pollMs||10000);});}
once();}

/* ---------- status & tombol mode ---------- */
function liveTs(){var L=T&&T.live;if(!L||typeof L!=='object')return null;var ts=L.ts;if(typeof ts!=='number'||!isFinite(ts))return null;return ts<1e12?ts*1000:ts;}
function ago(ms){var s=Math.max(0,Math.round(ms/1000));if(s<60)return s+' dtk lalu';if(s<3600)return Math.floor(s/60)+' mnt lalu';if(s<86400)return Math.floor(s/3600)+' jam lalu';return Math.floor(s/86400)+' hari lalu';}
var tf=null;
function fmtTime(ts){try{tf=tf||new Intl.DateTimeFormat('id-ID',{timeZone:CFG.timezone||'Asia/Jakarta',day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});return tf.format(new Date(ts))+(CFG.timezoneLabel?' '+CFG.timezoneLabel:'');}catch(e){return new Date(ts).toLocaleString();}}
function renderStatus(){
var el=document.getElementById('aq-stat'),fb=document.getElementById('aq-fb');if(!el)return;
var s='dummy',main='Mode Dummy · data contoh',sub='';
if(mode==='asli'){
if(conn==='config'){s='error';main='Firebase belum dikonfigurasi';sub='Isi databaseURL di bagian atas file';}
else if(conn==='connecting'||conn==='idle'){s='wait';main='Menyambung ke Firebase…';}
else if(conn==='error'){s='error';main='Firebase tidak terhubung';sub=errMsg;}
else{var ts=liveTs();
if(ts===null){s='wait';main='Belum ada data sensor';sub='node live kosong';}
else{var age=Date.now()-ts,stale=age>(CFG.offlineAfterSec||90)*1000;s=stale?'offline':'online';main=stale?'Sensor offline':'Sensor online';sub='data terakhir '+fmtTime(ts)+' ('+ago(age)+')';}}}
var key=s+'|'+main+'|'+sub;if(el._k!==key){el._k=key;el.setAttribute('data-s',s);el.replaceChildren();el.appendChild(document.createElement('i'));var sp=document.createElement('span');sp.appendChild(document.createTextNode(main));if(sub){sp.appendChild(document.createTextNode(' '));var sm=document.createElement('small');sm.textContent='· '+sub;sp.appendChild(sm);}el.appendChild(sp);}
if(fb){var show=mode==='asli'&&conn==='ok'&&fallbackIds.length>0;fb.hidden=!show;if(show){var t='Belum ada di Firebase, memakai contoh: '+fallbackIds.join(', ')+'.';if(fb.textContent!==t)fb.textContent=t;}}
}
function setMode(m){mode=(m==='asli')?'asli':'dummy';lsSet('aq-mode',mode);
document.querySelectorAll('.aq-seg button').forEach(function(b){b.setAttribute('aria-checked',b.getAttribute('data-mode')===mode?'true':'false');});
if(mode==='asli'){start();}else{stop();conn='idle';}
rebuild(true);}

function boot(){
mode=initialMode();
var seg=document.querySelector('.aq-seg');
if(seg){if(CFG.allowModeSwitch===false||(CFG.hideSwitchUntilConfigured&&!dbUrl())){seg.hidden=true;if(mode==='asli'&&!dbUrl())mode='dummy';}seg.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('button[data-mode]');if(b&&b.getAttribute('data-mode')!==mode)setMode(b.getAttribute('data-mode'));});}
document.querySelectorAll('.aq-seg button').forEach(function(b){b.setAttribute('aria-checked',b.getAttribute('data-mode')===mode?'true':'false');});
if(mode==='asli')start();
rebuild(true);
setInterval(function(){if(!document.hidden)renderStatus();},1000);
var root=document.querySelector('.aq'),w=root?root.clientWidth:0,rt=null;
if(root&&window.ResizeObserver){new ResizeObserver(function(){if(root.clientWidth===w)return;w=root.clientWidth;clearTimeout(rt);rt=setTimeout(function(){document.querySelectorAll('[data-draw]').forEach(function(el){runEl(el.getAttribute('data-draw'),el);});},150);}).observe(root);}
}
window.AQ={pause:function(){stop();},resume:function(){if(mode==='asli')start();},boot:boot,setMode:setMode,state:function(){return {mode:mode,conn:conn,T:T,fallback:fallbackIds};}};
})();

(function(){
var nfc={};
function nf(d){return nfc[d]||(nfc[d]=new Intl.NumberFormat('id-ID',{minimumFractionDigits:d,maximumFractionDigits:d}));}
function dec(raw){var s=String(raw).trim();var i=s.indexOf('.');return i<0?0:s.length-i-1;}
function N(raw){return nf(dec(raw)).format(+raw);}
function isNum(s){return /^-?\d+(\.\d+)?$/.test(String(s).trim());}
function rnd(x,d){var p=Math.pow(10,d);return Math.round(x*p)/p;}
function rowsOf(id){var d=dash.data(id);return d.status==='ok'&&d.data?d.data:null;}
function valOf(id){var d=dash.data(id);return d.status==='ok'?d.data:null;}
function bad(ids){var b=false,e=false;ids.forEach(function(i){var s=dash.data(i).status;if(s!=='ok'){b=true;if(s==='error')e=true;}});return b?(e?2:1):0;}
function wait(el,ids){var s=bad(ids);if(!s)return false;el.replaceChildren();el.textContent=s===2?'Data gagal dimuat.':'—';return true;}
function waitT(el,ids){if(!bad(ids))return false;el.replaceChildren();return true;}
function by(rows){var o={};rows.forEach(function(r){o[r.key]=r;});return o;}
function find(rows,k){return rows.find(function(r){return r.key===k;});}
function mk(p,tag,cls,txt,src,field,where){var e=p.append(tag);if(cls)e.attr('class',cls);if(txt!=null)e.text(txt);if(src){e.attr('data-source',src);if(field)e.attr('data-field',field);if(where)e.attr('data-where',where);}return e;}
function tip(el){var t=document.createElement('div');t.className='aq-tip';el.appendChild(t);return {show:function(lines,ev){t.replaceChildren();lines.forEach(function(l,i){var d=document.createElement('div');d.textContent=l;if(i===0)d.style.fontWeight='700';t.appendChild(d);});var r=el.getBoundingClientRect();var x=ev.clientX-r.left+14,y=ev.clientY-r.top-12;t.style.opacity='1';var w=t.offsetWidth,h=t.offsetHeight;if(x+w>r.width)x=ev.clientX-r.left-w-14;if(x<0)x=0;t.style.left=x+'px';t.style.top=Math.max(0,y-h)+'px';},hide:function(){t.style.opacity='0';}};}
function hook(sel,T,fn){sel.on('pointermove',function(ev,d){T.show(fn(d),ev);}).on('pointerdown',function(ev,d){T.show(fn(d),ev);}).on('pointerleave',function(){T.hide();});}
function pm(v,sd){return N(v)+(sd!==''&&sd!=null?' ± '+N(sd):'');}
var TONE={ocean:'#0aa5f7',cyan:'#4ed1fc',lime:'#57ce17',slate:'#326b98',navy:'#052d58'};
var LAYER={coarse_gravel:'#9aa5ae',fine_gravel:'#c9b9a2',silica_sand:'#f0e2b6',zeolite:'#94b4cf',activated_carbon:'#2b2f36',palm_fibre:'#a9744a'};
var LAYER_TXT={coarse_gravel:'#fff',fine_gravel:'#33281c',silica_sand:'#4a3d15',zeolite:'#0b2b4a',activated_carbon:'#fff',palm_fibre:'#fff'};

/* ---------- calcs ---------- */
dash.calc('gap_pct',{title:'Aliran terukur di atas teoretis (%)',description:'Aliran terukur dibagi aliran teoretis, dikurangi 1.',inputs:['water_daily'],fn:function(w){var m=find(w,'measured'),t=find(w,'theory');return rnd((+m.value/+t.value-1)*100,1);}});
dash.calc('storage',{title:'Daya tampung tangki',description:'Kapasitas operasional dibagi aliran harian; jam = hari × 24; L/menit = aliran harian ÷ 1.440.',inputs:['water_daily'],fn:function(w){var m=find(w,'measured'),t=find(w,'theory'),k=find(w,'tank');return [m,t].map(function(r,i){var d=+k.value/+r.value;return {key:i===0?'measured':'theory',days:rnd(d,2),hours:rnd(d*24,1),lpm:rnd(+r.value/1440,2)};});}});
dash.calc('pertap',{title:'Aliran per keran (L/hari)',description:'Aliran terukur tiap saluran dibagi jumlah keran di saluran itu.',inputs:['sources'],fn:function(sources){return sources.map(function(s){return {key:s.key,per_tap:Math.round(+s.measured_lpd/+s.taps)};});}});
dash.calc('pertap_all',{title:'Aliran rata-rata per keran (L/hari)',description:'Total aliran terukur dibagi total keran.',inputs:['sources'],fn:function(sources){var a=0,b=0;sources.forEach(function(s){a+=+s.measured_lpd;b+=+s.taps;});return Math.round(a/b);}});
dash.calc('nloc',{title:'Jumlah lokasi saluran',description:'Banyaknya lokasi pengumpulan air wudhu.',inputs:['sources'],fn:function(sources){return sources.length;}});
dash.calc('layertotal',{title:'Total tebal media (cm)',description:'Jumlah tebal keenam lapisan.',inputs:['layers'],fn:function(layers){var t=0;layers.forEach(function(l){t+=+l.thickness_cm;});return t;}});

dash.calc('dturb',{title:'Penurunan kekeruhan tersisih, laju terendah ke optimum (poin)',description:'Selisih penyisihan kekeruhan antara laju alir rendah dan sedang.',inputs:['flow'],fn:function(f){return rnd(+find(f,'low').turbidity-+find(f,'medium').turbidity,1);}});
dash.calc('drec',{title:'Kenaikan air kembali, laju terendah ke optimum (poin)',description:'Selisih perolehan air antara laju alir sedang dan rendah.',inputs:['flow'],fn:function(f){return rnd(+find(f,'medium').recovery-+find(f,'low').recovery,1);}});
dash.calc('iot_gap_l',{title:'Selisih bacaan volume IoT dan acuan (L)',description:'Volume acuan dikurangi bacaan sensor.',inputs:['iot'],fn:function(r){var v=find(r,'volume');return Math.abs(+v.reference-+v.iot);}});
dash.calc('iot_gap_cm',{title:'Selisih bacaan volume dalam sentimeter level',description:'Selisih volume dibagi volume per 1 cm level.',inputs:['iot','tank'],fn:function(r,t){var v=find(r,'volume'),k=find(t,'per_cm');return rnd(Math.abs(+v.reference-+v.iot)/+k.value,1);}});

/* ---------- generic ---------- */
dash.draw('v',function(el){var id=el.dataset.source;if(wait(el,[id]))return;var rows=rowsOf(id);var w=(el.dataset.where||'').split('=');var r=rows.find(function(x){return String(x[w[0]])===w[1];});if(!r){el.textContent='—';return;}var v=r[el.dataset.field||'value'];el.textContent=(v==null||v==='')?'—':(isNum(v)?N(v):v);});
dash.draw('c',function(el){var id=el.dataset.source;if(wait(el,[id]))return;var v=valOf(id);el.textContent=(v==null)?'—':N(v);});

dash.draw('bubbles',function(el){
if(wait(el,['profile','nloc']))return;el.replaceChildren();
var P=by(rowsOf('profile')),root=d3.select(el);
function b(n,t){var d=root.append('div').attr('class','aq-bub');n(d.append('span').attr('class','n'));d.append('span').attr('class','t').text(t);}
b(function(s){mk(s,'span','',N(P.students.value),'profile','value','key=students');},'santri berwudhu');
b(function(s){mk(s,'span','',N(P.taps.value),'profile','value','key=taps');},'keran wudhu');
b(function(s){mk(s,'span','',N(valOf('nloc')),'nloc');},'lokasi saluran');
});

dash.draw('kpis',function(el){
if(wait(el,['kpi']))return;el.replaceChildren();var root=d3.select(el);
rowsOf('kpi').forEach(function(r){var w='key='+r.key;
var c=root.append('div').attr('class','aq-kpi').attr('data-tone',r.tone).style('--tone',TONE[r.tone]||TONE.ocean);
if(r.ring==='1')c.append('div').attr('class','aq-lvl').attr('data-p',r.value);
mk(c,'div','aq-kpi-l',r.label,'kpi','label',w);
var v=c.append('div').attr('class','aq-kpi-v');
mk(v,'span','aq-num',N(r.value),'kpi','value',w);mk(v,'span','aq-unit',r.unit,'kpi','unit',w);
mk(c,'div','aq-kpi-n',r.note,'kpi','note',w);});
requestAnimationFrame(function(){root.selectAll('.aq-lvl').each(function(){this.style.setProperty('--p',this.getAttribute('data-p'));});});
});

/* ---------- 1. flow ---------- */
dash.draw('flow',function(el){
if(wait(el,['sources','layers','water_daily','reuse']))return;el.replaceChildren();
var S=rowsOf('sources'),L=rowsOf('layers').slice().sort(function(a,b){return +a.order-+b.order;}),W=by(rowsOf('water_daily')),U=rowsOf('reuse');
var root=d3.select(el).append('div').attr('class','aq-fl');
function col(title,n,cls){var c=root.append('div').attr('class','aq-fl-col '+(cls||''));var h=c.append('h4');h.append('i').text(n);h.append('span').text(title);return c;}
function arrow(){root.append('div').attr('class','aq-fl-arrow').attr('aria-hidden','true');}
var l1=col('Kumpulkan','1').append('div').attr('class','aq-fl-rows');
S.forEach(function(s){var w='key='+s.key,p=l1.append('div').attr('class','aq-pill');mk(p,'span','',s.location,'sources','location',w);var b=p.append('span').attr('class','aq-pill-b');mk(b,'b','',N(s.taps),'sources','taps',w);b.append('span').text(' keran');});
arrow();
var l2=col('Saring','2').append('div').attr('class','aq-fl-rows');
S.forEach(function(){var cap=l2.append('div').attr('class','aq-cap').attr('role','img').attr('aria-label','Filter dengan enam lapisan media');L.forEach(function(l){cap.append('span').style('flex',(+l.thickness_cm)+' 0 0').style('background',LAYER[l.key]||'#999');});});
arrow();
var c3=col('Simpan + IoT','3','aq-fl-mid');
var tk=c3.append('div').attr('class','aq-tank');tk.append('div').attr('class','aq-tank-w');
var tl=tk.append('div').attr('class','aq-tank-l');var tb=tl.append('span');mk(tb,'b','',N(W.tank.value),'water_daily','value','key=tank');tb.append('span').text(' L');
c3.append('div').attr('class','aq-esp').text('ESP32 IoT');
arrow();
var l4=col('Pakai ulang','4').append('div').attr('class','aq-fl-rows');
U.forEach(function(u){mk(l4,'div','aq-pill aq-pill-g',u.use,'reuse','use','key='+u.key);});
});

dash.draw('daily',function(el){
if(wait(el,['water_daily','gap_pct','storage']))return;el.replaceChildren();
var W=by(rowsOf('water_daily')),ST=by(rowsOf('storage')),max=+W.tank.value,root=d3.select(el);
['theory','measured','tank'].forEach(function(k,i){var r=W[k],w='key='+k,row=root.append('div').attr('class','aq-dbar');
var h=row.append('div').attr('class','aq-dbar-h');mk(h,'span','',r.label,'water_daily','label',w);
var vv=h.append('span').attr('class','aq-dbar-v');mk(vv,'b','',N(r.value),'water_daily','value',w);vv.append('span').text(' '+r.unit);
var tr=row.append('div').attr('class','aq-track');tr.append('div').attr('class','aq-fill').attr('data-tone',['cyan','ocean','navy'][i]).style('width',(+r.value/max*100)+'%');
mk(row,'div','aq-dbar-n',r.note,'water_daily','note',w);});
var g=root.append('div').attr('class','aq-callout');g.append('span').text('Aliran terukur ');var gb=g.append('b');gb.append('span').text('+');mk(gb,'span','',N(valOf('gap_pct')),'gap_pct');gb.append('span').text('%');g.append('span').text('di atas perkiraan teoretis');
var tm=+W.theory_mosque.value,td=+W.theory_dorm.value;
root.append('div').attr('class','aq-sub-h').style('font-size','12.5px').style('font-weight','700').text('Perkiraan teoretis menurut jumlah waktu salat');
var sp=root.append('div').attr('class','aq-split');
var a=sp.append('div').style('flex',tm+' 0 0').style('background','#0aa5f7');mk(a,'span','',N(W.theory_mosque.value),'water_daily','value','key=theory_mosque');
var b=sp.append('div').style('flex',td+' 0 0').style('background','#052d58');mk(b,'span','',N(W.theory_dorm.value),'water_daily','value','key=theory_dorm');
var lg=root.append('div').attr('class','aq-lg2');
var l1=lg.append('span');l1.append('i').style('background','#0aa5f7');mk(l1,'span','',W.theory_mosque.label+' ('+W.theory_mosque.note+')','water_daily','label','key=theory_mosque');
var l2=lg.append('span');l2.append('i').style('background','#052d58');mk(l2,'span','',W.theory_dorm.label+' ('+W.theory_dorm.note+')','water_daily','label','key=theory_dorm');
var mini=root.append('div').attr('class','aq-mini');
var m1=mini.append('div');m1.append('span').attr('class','l').text('Tangki penuh dalam, aliran terukur');var mb=m1.append('b');mk(mb,'span','',N(ST.measured.days),'storage','days','key=measured');mb.append('span').attr('class','u').text(' hari · ');mk(mb,'span','u',N(ST.measured.hours),'storage','hours','key=measured');mb.append('span').attr('class','u').text(' jam');
var m2=mini.append('div');m2.append('span').attr('class','l').text('Bila aliran sama dengan teoretis');var mc=m2.append('b');mk(mc,'span','',N(ST.theory.days),'storage','days','key=theory');mc.append('span').attr('class','u').text(' hari · ');mk(mc,'span','u',N(ST.theory.lpm),'storage','lpm','key=theory');mc.append('span').attr('class','u').text(' L/menit');
});

dash.draw('srctb',function(el){
if(waitT(el,['sources','pertap']))return;el.replaceChildren();
var S=rowsOf('sources'),P=by(rowsOf('pertap')),mx=d3.max(S,function(s){return +s.measured_lpd;}),tb=d3.select(el);
S.forEach(function(s){var tr=tb.append('tr').attr('data-key',s.key);tr.append('td').text(s.location);tr.append('td').attr('class','nb').text(N(s.taps));tr.append('td').style('--w',(+s.measured_lpd/mx*100)+'%').text(N(s.measured_lpd));tr.append('td').attr('class','nb').text(N(P[s.key].per_tap));});
});

/* ---------- 2. filter column ---------- */
var colSel=null,colFocus=false;
dash.draw('column',function(el){
if(wait(el,['layers','layertotal']))return;el.replaceChildren();
var L=rowsOf('layers').slice().sort(function(a,b){return +a.order-+b.order;}),tot=valOf('layertotal');
if(!colSel||!L.some(function(l){return l.key===colSel;}))colSel=L[0].key;
var cur=L.find(function(l){return l.key===colSel;});
var wrap=d3.select(el).append('div').attr('class','aq-col');
var top=40,bot=318,sc=(bot-top)/tot,x0=22,w=100,cx=x0+w/2;
var svg=wrap.append('svg').attr('viewBox','0 0 190 360').attr('role','img').attr('aria-label','Penampang kolom filter dengan '+L.length+' lapisan, total '+tot+' sentimeter. Dari atas: '+L.map(function(l){return l.layer;}).join(', ')+'.');
var defs=svg.append('defs');defs.append('clipPath').attr('id','aq-cclip').append('rect').attr('x',x0).attr('y',top).attr('width',w).attr('height',bot-top).attr('rx',14);
svg.append('path').attr('d','M'+cx+' 6v22').attr('stroke','#0aa5f7').attr('stroke-width',3).attr('stroke-linecap','round');
svg.append('path').attr('d','M'+(cx-8)+' 22l8 10 8-10').attr('fill','none').attr('stroke','#0aa5f7').attr('stroke-width',3).attr('stroke-linecap','round').attr('stroke-linejoin','round');
svg.append('text').attr('x',x0+w+8).attr('y',18).attr('class','aq-cl').text('air masuk');
var g=svg.append('g').attr('clip-path','url(#aq-cclip)');
var y=top;
L.forEach(function(l){var h=+l.thickness_cm*sc;
var r=g.append('rect').attr('x',x0).attr('y',y).attr('width',w).attr('height',h).attr('fill',LAYER[l.key]).attr('opacity',l.key===colSel?1:.6).style('cursor','pointer').on('click',function(){colSel=l.key;dash.draw('column');});
if(l.key===colSel)g.append('rect').attr('x',x0+1.5).attr('y',y+1.5).attr('width',w-3).attr('height',h-3).attr('rx',4).attr('fill','none').attr('stroke','#4ed1fc').attr('stroke-width',3).style('pointer-events','none');
g.append('text').attr('x',x0+w/2).attr('y',y+h/2+4).attr('text-anchor','middle').style('fill',LAYER_TXT[l.key]).style('pointer-events','none').text(N(l.thickness_cm)+' cm');
y+=h;});
svg.append('rect').attr('x',x0).attr('y',top).attr('width',w).attr('height',bot-top).attr('rx',14).attr('fill','none').attr('stroke','#052d58').attr('stroke-width',3);
[0,1,2].forEach(function(i){svg.append('circle').attr('class','aq-dp').attr('cx',x0+22+i*26).attr('cy',34).attr('r',3.2).attr('fill','#4ed1fc').style('animation-delay',(i*0.85)+'s');});
svg.append('path').attr('d','M'+cx+' 324v22').attr('stroke','#0aa5f7').attr('stroke-width',3).attr('stroke-linecap','round');
svg.append('path').attr('d','M'+(cx-8)+' 340l8 10 8-10').attr('fill','none').attr('stroke','#0aa5f7').attr('stroke-width',3).attr('stroke-linecap','round').attr('stroke-linejoin','round');
svg.append('text').attr('x',x0+w+8).attr('y',346).attr('class','aq-cl').text('air olahan');
var side=wrap.append('div');
var list=side.append('div').attr('class','aq-lyrs').attr('role','group').attr('aria-label','Lapisan media');
L.forEach(function(l){var w2='key='+l.key;var b=list.append('button').attr('type','button').attr('class','aq-lyr').attr('aria-pressed',l.key===colSel?'true':'false').attr('data-k',l.key).on('click',function(){colSel=l.key;colFocus=true;dash.draw('column');});
b.append('i').style('background',LAYER[l.key]);mk(b,'span','nm',l.layer,'layers','layer',w2);var c=b.append('span').attr('class','cm');mk(c,'span','',N(l.thickness_cm),'layers','thickness_cm',w2);c.append('span').text(' cm');});
var role=side.append('div').attr('class','aq-role');mk(role,'b','',cur.layer,'layers','layer','key='+cur.key);mk(role,'span','',cur.role,'layers','role','key='+cur.key);
var t=side.append('p').attr('class','aq-note');t.append('span').text('Total tebal media ');mk(t,'b','',N(tot),'layertotal');t.append('span').text(' cm');
if(colFocus){colFocus=false;var btn=el.querySelector('.aq-lyr[aria-pressed=true]');if(btn)btn.focus();}
});

dash.draw('tests',function(el){
if(waitT(el,['flow']))return;el.replaceChildren();
var F=rowsOf('flow'),d=d3.select(el);
F.forEach(function(f,i){if(i)d.append('span').text(' · ');mk(d,'b','',N(f.flow_lpm),'flow','flow_lpm','key='+f.key);});
d.append('span').text(' L/menit (rendah, sedang, tinggi), masing-masing dengan sampel inlet dan outlet.');
});

/* ---------- 3. results ---------- */
function beaker(parent,cap,ntu,max,label,src,w){
var a=0.1+0.55*Math.min(1,+ntu/max);
var s=parent.append('div').attr('class','aq-bk');
var sv=s.append('svg').attr('viewBox','0 0 64 80').attr('width',64).attr('height',80).attr('role','img').attr('aria-label',cap+', ilustrasi air dengan kekeruhan '+N(ntu)+' NTU');
sv.append('path').attr('d','M14 24h36l-3.4 44a5 5 0 0 1-5 4.6H22.4a5 5 0 0 1-5-4.6z').attr('fill','#4ed1fc').attr('fill-opacity',.28);
sv.append('path').attr('d','M14 24h36l-3.4 44a5 5 0 0 1-5 4.6H22.4a5 5 0 0 1-5-4.6z').attr('fill','#a88a45').attr('fill-opacity',a);
sv.append('path').attr('d','M10 6h44l-4.6 62a8 8 0 0 1-8 7H22.6a8 8 0 0 1-8-7z').attr('fill','none').attr('stroke','#326b98').attr('stroke-width',2.2).attr('stroke-linejoin','round');
sv.append('path').attr('d','M18 12l2.6 44').attr('stroke','#fff').attr('stroke-opacity',.7).attr('stroke-width',2).attr('stroke-linecap','round');
s.append('span').text(cap);
var b=s.append('b');mk(b,'span','',N(ntu),src,label,w);b.append('span').style('font-size','11px').style('color','var(--color-fg-muted)').style('font-weight','600').text(' NTU');
}
dash.draw('removal',function(el){
if(wait(el,['removal']))return;el.replaceChildren();
var R=rowsOf('removal'),T=tip(el),root=d3.select(el);
el.style.position='relative';
var tu=find(R,'turbidity');
var bk=root.append('div').attr('class','aq-bks');
beaker(bk,'Masuk',tu.before,+tu.before,'before','removal','key=turbidity');
bk.append('span').attr('class','arr').attr('aria-hidden','true').text('→');
beaker(bk,'Keluar',tu.after,+tu.before,'after','removal','key=turbidity');
R.forEach(function(r){if(r.removal===''||r.removal==null)return;var w='key='+r.key;
var it=root.append('div').attr('class','aq-rm').datum(r);
var h=it.append('div').attr('class','aq-rm-h');mk(h,'span','aq-rm-l',r.label,'removal','label',w);var pv=h.append('span').attr('class','aq-rm-v');mk(pv,'span','',N(r.removal),'removal','removal',w);pv.append('span').text('%');
var tr=it.append('div').attr('class','aq-track aq-track-s');tr.append('div').attr('class','aq-fill').attr('data-tone',r.tone).style('width',(+r.removal)+'%');
var n=it.append('div').attr('class','aq-rm-n');mk(n,'span','',N(r.before),'removal','before',w);n.append('span').text(' → ');mk(n,'span','',N(r.after),'removal','after',w);n.append('span').text(' '+r.unit);
hook(it,T,function(d){var l=[d.label,'Masuk: '+pm(d.before,d.before_sd)+' '+d.unit,'Keluar: '+pm(d.after,d.after_sd)+' '+d.unit,'Penyisihan: '+pm(d.removal,d.removal_sd)+'%'];return l;});});
var ph=find(R,'ph');
if(ph){var c=root.append('div').attr('class','aq-chip');c.append('span').text('pH');mk(c,'span','',N(ph.before),'removal','before','key=ph');c.append('span').text('→');mk(c,'span','',N(ph.after),'removal','after','key=ph');}
});

var flowSel=null;
dash.draw('flowrate',function(el){
if(wait(el,['flow']))return;el.replaceChildren();
var F=rowsOf('flow');if(!flowSel||!F.some(function(f){return f.key===flowSel;}))flowSel=(F.find(function(f){return f.optimum==='yes';})||F[0]).key;
var root=d3.select(el);el.style.position='relative';
var leg=root.append('div').attr('class','aq-leg');
var l1=leg.append('span');l1.append('i').style('background','#0aa5f7');l1.append('span').text('Kekeruhan tersisih (%)');
var l2=leg.append('span');l2.append('i').style('background','#57ce17');l2.append('span').text('Air kembali terkumpul (%)');
var holder=root.append('div').attr('class','aq-chart');var T=tip(holder.node());
var W=Math.max(280,holder.node().clientWidth||el.clientWidth||300),H=272,m={l:34,r:8,t:30,b:52};
var svg=holder.append('svg').attr('viewBox','0 0 '+W+' '+H).attr('width','100%').attr('height',H).attr('role','img').attr('aria-label','Diagram batang tiga laju alir: '+F.map(function(f){return N(f.flow_lpm)+' liter per menit, kekeruhan tersisih '+N(f.turbidity)+' persen, air kembali '+N(f.recovery)+' persen';}).join('; ')+'.');
var x=d3.scaleBand().domain(F.map(function(f){return f.key;})).range([m.l,W-m.r]).paddingInner(.22).paddingOuter(.12);
var xs=d3.scaleBand().domain(['t','r']).range([0,x.bandwidth()]).padding(.14);
var y=d3.scaleLinear().domain([0,100]).range([H-m.b,m.t]);
[0,25,50,75,100].forEach(function(t){svg.append('line').attr('x1',m.l).attr('x2',W-m.r).attr('y1',y(t)).attr('y2',y(t)).attr('stroke','var(--cds-chart-grid,#d6e4ee)').attr('stroke-dasharray',t?'3 4':null);svg.append('text').attr('x',m.l-6).attr('y',y(t)+4).attr('text-anchor','end').text(t);});
F.forEach(function(f){var gx=x(f.key),bw=x.bandwidth();
if(f.optimum==='yes'){svg.append('rect').attr('x',gx-8).attr('y',m.t-20).attr('width',bw+16).attr('height',H-m.b-m.t+20).attr('rx',14).attr('fill','#57ce17').attr('fill-opacity',.14);svg.append('text').attr('x',gx+bw/2).attr('y',m.t-7).attr('text-anchor','middle').attr('class','st').style('fill','#2e7e37').text('Optimum');}
if(f.key===flowSel)svg.append('rect').attr('x',gx-8).attr('y',m.t-20).attr('width',bw+16).attr('height',H-4-(m.t-20)).attr('rx',14).attr('fill','none').attr('stroke','#0aa5f7').attr('stroke-width',2).attr('stroke-dasharray','5 4');
[['t',f.turbidity,f.turbidity_sd,'#0aa5f7'],['r',f.recovery,f.recovery_sd,'#57ce17']].forEach(function(s){var bx=gx+xs(s[0]),v=+s[1],sd=+s[2];
svg.append('rect').attr('x',bx).attr('y',y(v)).attr('width',xs.bandwidth()).attr('height',y(0)-y(v)).attr('rx',6).attr('fill',s[3]);
var cx=bx+xs.bandwidth()/2;
svg.append('line').attr('x1',cx).attr('x2',cx).attr('y1',y(Math.max(0,v-sd))).attr('y2',y(Math.min(100,v+sd))).attr('stroke','#052d58').attr('stroke-opacity',.55).attr('stroke-width',1.4);
[v-sd,v+sd].forEach(function(e){svg.append('line').attr('x1',cx-4).attr('x2',cx+4).attr('y1',y(Math.min(100,Math.max(0,e)))).attr('y2',y(Math.min(100,Math.max(0,e)))).attr('stroke','#052d58').attr('stroke-opacity',.55).attr('stroke-width',1.4);});
svg.append('text').attr('x',cx).attr('y',y(Math.min(100,v+sd))-6).attr('text-anchor','middle').attr('class','st').text(N(s[1]));});
svg.append('text').attr('x',gx+bw/2).attr('y',H-m.b+18).attr('text-anchor','middle').attr('class','st').text(N(f.flow_lpm)+' L/menit');
svg.append('text').attr('x',gx+bw/2).attr('y',H-m.b+33).attr('text-anchor','middle').text(f.label);
svg.append('rect').attr('x',gx-8).attr('y',m.t-20).attr('width',bw+16).attr('height',H-4-(m.t-20)).attr('fill','transparent').style('cursor','pointer').attr('tabindex',0).attr('role','button').attr('aria-label','Pilih laju alir '+N(f.flow_lpm)+' liter per menit').datum(f)
.on('click',function(ev,d){flowSel=d.key;dash.draw('flowrate');})
.on('keydown',function(ev,d){if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();flowSel=d.key;dash.draw('flowrate');}})
.on('pointermove',function(ev,d){T.show([N(d.flow_lpm)+' L/menit · '+d.label,'Kekeruhan: '+pm(d.turbidity,d.turbidity_sd)+'%','TSS: '+pm(d.tss,d.tss_sd)+'%','Air kembali: '+pm(d.recovery,d.recovery_sd)+'%'],ev);})
.on('pointerleave',function(){T.hide();});});
var f=F.find(function(r){return r.key===flowSel;}),w='key='+f.key;
var det=root.append('div').attr('class','aq-detail');
var h=det.append('h4');h.append('span').text('Laju alir ');mk(h,'span','',N(f.flow_lpm),'flow','flow_lpm',w);h.append('span').text(' L/menit · ');mk(h,'span','',f.label,'flow','label',w);if(f.optimum==='yes')h.append('span').attr('class','aq-badge').text('TITIK OPTIMUM');
var g=det.append('div').attr('class','aq-dgrid');
[['Kekeruhan tersisih','turbidity'],['TSS tersisih','tss'],['Air kembali','recovery']].forEach(function(p){var d=g.append('div');d.append('span').text(p[0]);var b=d.append('b');mk(b,'span','',N(f[p[1]]),'flow',p[1],w);b.append('span').text(' ± ');mk(b,'span','',N(f[p[1]+'_sd']),'flow',p[1]+'_sd',w);b.append('span').text('%');});
});

dash.draw('rawtb',function(el){
if(waitT(el,['raw_quality']))return;el.replaceChildren();
var R=rowsOf('raw_quality'),tb=d3.select(el);
var mx={};['turbidity','tss','cod','coliform'].forEach(function(k){mx[k]=d3.max(R,function(r){return +r[k];});});
R.forEach(function(r){var tr=tb.append('tr').attr('data-key',r.key);tr.append('td').text(r.location);
['turbidity','tss'].forEach(function(k){tr.append('td').style('--w',(+r[k]/mx[k]*100)+'%').text(N(r[k]));});
tr.append('td').attr('class','nb').text(N(r.ph));
tr.append('td').style('--w',(+r.cod/mx.cod*100)+'%').text(N(r.cod));
tr.append('td').style('--w',(+r.coliform/mx.coliform*100)+'%').text(N(r.coliform));});
});

dash.draw('compare',function(el){
if(wait(el,['compare']))return;el.replaceChildren();
var root=d3.select(el);
rowsOf('compare').forEach(function(r){var w='key='+r.key,c=root.append('div').attr('class','aq-cmp');
mk(c,'div','aq-cmp-h',r.label,'compare','label',w);
[['Penelitian ini','this_study','ocean'],['Filter multimedia sebelumnya','previous','slate']].forEach(function(p){var row=c.append('div').attr('class','aq-cmp-r');row.append('span').text(p[0]);var tr=row.append('div').attr('class','aq-track aq-track-s');tr.append('div').attr('class','aq-fill').attr('data-tone',p[2]).style('width',(+r[p[1]])+'%');var b=row.append('b');mk(b,'span','',N(r[p[1]]),'compare',p[1],w);b.append('span').text('%');});
});
});

/* ---------- 4. IoT ---------- */
dash.draw('iottb',function(el){
if(waitT(el,['iot']))return;el.replaceChildren();
var R=rowsOf('iot'),tb=d3.select(el);
R.forEach(function(r){var tr=tb.append('tr').attr('data-key',r.key);tr.append('td').text(r.parameter);tr.append('td').attr('class','nb').text(r.unit||'');tr.append('td').attr('class','nb').text(N(r.iot));tr.append('td').attr('class','nb').text(N(r.reference));tr.append('td').attr('class',+r.error_pct>2?'err over':'err').style('--w',Math.min(100,+r.error_pct/2*100)+'%').text(N(r.error_pct));});
});

dash.draw('sim',function(el){
if(wait(el,['tank','water_daily','iot'])){el._b=0;return;}
var T=by(rowsOf('tank')),W=by(rowsOf('water_daily')),I=by(rowsOf('iot'));
var depth=+T.depth.value*100,perCm=+T.per_cm.value,oper=+T.operational.value,inflowH=+W.measured.value/24,opLvl=oper/perCm;
var level=Math.max(0,Math.min(depth,Math.round(+I.volume.iot/perCm)));
if(el._b){if(!el._touched&&el._set)el._set(level);return;}
el._b=1;el._touched=false;el.replaceChildren();
var root=d3.select(el).append('div').attr('class','aq-sim');
var vy0=34,vy1=206,vx=24,vw=96;
var svg=root.append('svg').attr('viewBox','0 0 190 226').attr('role','img').attr('aria-label','Tangki dilihat dari samping dengan sensor ultrasonik di atas permukaan air');
var defs=svg.append('defs');defs.append('clipPath').attr('id','aq-sclip').append('rect').attr('x',vx).attr('y',vy0).attr('width',vw).attr('height',vy1-vy0).attr('rx',8);
var gr=svg.append('linearGradient').attr('id','aq-sw').attr('x1',0).attr('x2',0).attr('y1',0).attr('y2',1);gr.append('stop').attr('offset','0%').attr('stop-color','#4ed1fc');gr.append('stop').attr('offset','100%').attr('stop-color','#0a5ca6');
var water=svg.append('rect').attr('x',vx).attr('width',vw).attr('fill','url(#aq-sw)').attr('clip-path','url(#aq-sclip)');
svg.append('rect').attr('x',vx).attr('y',vy0).attr('width',vw).attr('height',vy1-vy0).attr('rx',8).attr('fill','none').attr('stroke','#052d58').attr('stroke-width',3);
var yOp=vy1-opLvl/depth*(vy1-vy0);
svg.append('line').attr('x1',vx-6).attr('x2',vx+vw+6).attr('y1',yOp).attr('y2',yOp).attr('stroke','#57ce17').attr('stroke-width',2).attr('stroke-dasharray','4 3');
svg.append('text').attr('x',vx+vw+8).attr('y',yOp+3).text('operasional');
svg.append('rect').attr('x',vx+vw/2-26).attr('y',6).attr('width',52).attr('height',16).attr('rx',4).attr('fill','#052d58');
svg.append('text').attr('x',vx+vw/2).attr('y',17).attr('text-anchor','middle').style('fill','#fff').text('HC-SR04');
var beam=svg.append('line').attr('x',0).attr('x1',vx+vw/2).attr('x2',vx+vw/2).attr('y1',22).attr('stroke','#0aa5f7').attr('stroke-width',2).attr('stroke-dasharray','3 3');
var dtxt=svg.append('text').attr('x',vx+vw/2+6).attr('text-anchor','start').style('fill','#fff');
var ctl=root.append('div');
var lab=ctl.append('label').attr('for','aq-lvl-in');lab.append('span').text('Level air di tangki');var lv=lab.append('span');var lvn=lv.append('b');lv.append('span').text(' cm');
var inp=ctl.append('input').attr('id','aq-lvl-in').attr('type','range').attr('class','aq-range').attr('min',0).attr('max',depth).attr('step',1).attr('value',level);
var out=ctl.append('div').attr('class','aq-sim-out');
function box(l){var d=out.append('div');d.append('span').text(l);var b=d.append('b');return {d:d,b:b};}
var bd=box('Jarak sensor ke permukaan'),bv=box('Volume tangki'),bp=box('Dari kapasitas operasional'),bf=box('Penuh dalam (tanpa pemakaian)');
var note=ctl.append('p').attr('class','aq-note');note.append('span').text('V = P × L × (T − d) · ');mk(note,'b','',N(T.per_cm.value),'tank','value','key=per_cm');note.append('span').text(' L/cm · kapasitas operasional = level '+N(rnd(opLvl,0))+' cm');
function upd(){
level=+inp.property('value');
var d=depth-level,v=level*perCm,pc=v/oper*100,left=(oper-v)/inflowH;
var yw=vy1-level/depth*(vy1-vy0);
water.attr('y',yw).attr('height',vy1-yw);
beam.attr('y2',yw);dtxt.attr('y',Math.max(40,(22+yw)/2+3)).text(level>=depth?'':N(d)+' cm');
lvn.text(N(level));
bd.b.text(N(d)).append('small').text(' cm');
bv.b.text(nf(0).format(v)).append('small').text(' L');
bp.b.text(nf(1).format(pc)).append('small').text(' %');
if(v>=oper){bf.d.attr('class','warn');bf.b.text('Sudah penuh');}
else{bf.d.attr('class','');if(left<48)bf.b.text(nf(1).format(left)).append('small').text(' jam');else bf.b.text(nf(1).format(left/24)).append('small').text(' hari');}
}
inp.on('input',function(){el._touched=true;upd();});el._set=function(v){inp.property('value',v);upd();};upd();
});

/* ---------- 5. reuse ---------- */
var ICON={sprout:'<path d="M12 21v-9"/><path d="M12 12C12 8 9 6 4.5 6 4.5 10 6.5 12 12 12z"/><path d="M12 15c0-3.5 2.2-5.5 7-5.5 0 3.6-2.4 5.5-7 5.5z"/>',car:'<path d="M3 15l2-6.2A2 2 0 0 1 6.9 7.5h10.2a2 2 0 0 1 1.9 1.3L21 15v4H3z"/><circle cx="7.5" cy="17" r="1.3"/><circle cx="16.5" cy="17" r="1.3"/><path d="M5 12h14"/>',fish:'<path d="M2.5 12c3-5 9-6 13.5-1.2L21.5 8v8l-5.5-2.8c-4.500 5-10.500 4-13.500-1.200z"/><circle cx="8" cy="11" r=".9"/>',leaf:'<path d="M5 19C4.500 10 10 5 20 5c0 9-5 14-13 14z"/><path d="M5 19l8-8"/>'};
dash.draw('reuse',function(el){
if(waitT(el,['reuse']))return;el.replaceChildren();
var root=d3.select(el);
rowsOf('reuse').forEach(function(r){var w='key='+r.key,s=+r.score;
var c=root.append('div').attr('class','aq-rc').style('--g',(s*10)+'%');
c.append('svg').attr('viewBox','0 0 24 24').attr('aria-hidden','true').html(ICON[r.icon]||'');
mk(c,'h4','',r.use,'reuse','use',w);
var m=c.append('div').attr('class','aq-meter').attr('role','img').attr('aria-label','Kelayakan '+s+' dari 3');
[1,2,3].forEach(function(i){m.append('i').attr('class',i<=s?'f':'');});
mk(m,'span','',r.status,'reuse','status',w);
var k=c.append('div').attr('class','k');k.append('b').text('Parameter kunci: ');mk(k,'span','',r.params,'reuse','params',w);
});
});

dash.draw('pond',function(el){
if(wait(el,['pond']))return;el.replaceChildren();
var R=rowsOf('pond'),root=d3.select(el),T=tip(el);el.style.position='relative';
var rr=R.filter(function(r){return r.lo!==''&&r.hi!=='';}),lim=R.filter(function(r){return r.limit!=='';});
rr.forEach(function(r){var w='key='+r.key,lo=+r.lo,hi=+r.hi,v=+r.measured,span=hi-lo,d0=lo-span,d1=hi+span;
var sc=d3.scaleLinear().domain([d0,d1]).range([0,100]);
var box=root.append('div').attr('class','aq-pd');
var h=box.append('div').attr('class','aq-pd-h');var l=h.append('span').style('color','var(--color-fg)').style('font-weight','700');mk(l,'span','',r.parameter,'pond','parameter',w);
var rv=h.append('span');rv.append('span').text('terukur ');mk(rv,'b','',N(r.measured),'pond','measured',w);rv.append('span').text(r.unit?' '+r.unit:'');
var rg=box.append('div').attr('class','aq-rng');
rg.append('div').attr('class','safe').style('left',sc(lo)+'%').style('width',(sc(hi)-sc(lo))+'%');
rg.append('div').attr('class','dot').style('left',sc(v)+'%').attr('role','img').attr('aria-label',r.parameter+' terukur '+N(r.measured)+', rentang aman '+N(r.lo)+' sampai '+N(r.hi));
var tk=box.append('div').attr('class','aq-rng-t');
var a=tk.append('span').style('left',sc(lo)+'%');mk(a,'span','',N(r.lo),'pond','lo',w);
var b=tk.append('span').style('left',sc(hi)+'%');mk(b,'span','',N(r.hi),'pond','hi',w);});
if(lim.length){var d=root.append('div');lim.forEach(function(r){var w='key='+r.key,c=d.append('span').attr('class','aq-chip');mk(c,'span','',r.parameter,'pond','parameter',w);c.append('span').text('di bawah');mk(c,'b','',String(r.limit).replace('<','').trim().replace('.',','),'pond','limit',w);c.append('span').text(r.unit);});}
});

/* ---------- nav ---------- */
window.AQ_NAV=function(){var links=[].slice.call(document.querySelectorAll('.aq-nav a'));
links.forEach(function(a){a.addEventListener('click',function(ev){ev.preventDefault();var t=document.getElementById((a.getAttribute('href')||'').slice(1));if(t)t.scrollIntoView({behavior:'smooth',block:'start'});});});
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){links.forEach(function(a){a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id);});}});},{root:document,rootMargin:'-20% 0px -65% 0px'});
['indikator','aliran','hasil','iot','reuse'].forEach(function(id){var t=document.getElementById(id);if(t)io.observe(t);});}
function top(){if(window.scrollY<90)links.forEach(function(a){a.classList.toggle('on',a.getAttribute('href')==='#indikator');});}
window.addEventListener('scroll',top,{passive:true});top();
};
})();


/* ===== Pemasangan ke situs: halaman Dashboard dipasang sekali, dijalankan saat halaman dibuka ===== */
window.DashPage=(function(){
var MARKUP="<div class='aq'>\n<div class='aq-hero' id='ringkasan'>\n<svg class='aq-waves' viewBox='0 0 1200 120' preserveAspectRatio='none' aria-hidden='true'><path d='M0 62 C150 22 300 102 450 62 S750 22 900 62 S1100 100 1200 52 V120 H0Z' fill='rgba(78,209,252,.2)'/><path d='M0 84 C200 44 350 112 600 80 S950 44 1200 84 V120 H0Z' fill='rgba(255,255,255,.12)'/></svg>\n<div class='aq-hero-in'>\n<div class='aq-hero-txt'>\n<span class='aq-eyebrow'><i class='aq-dropi'></i>Purify · Reuse · Sustain</span>\n<h1 class='aq-title'>AQUA<em>NOVA</em></h1>\n<p class='aq-tag'>Turning Wudhu Water into a Sustainable Future</p>\n<div class='aq-bubbles' data-draw='bubbles' data-source='profile nloc'></div>\n</div>\n<div class='aq-mascot'><img src='assets/dash/mascot.webp' width='300' height='476' alt='Aqua, maskot AquaNova: tetesan air berjaket biru yang mengacungkan jempol'></div>\n</div>\n<div class='aq-org'><img src='assets/dash/logo.webp' width='38' height='38' alt='Logo Pondok Modern Tazakka'><span>Pondok Modern Tazakka · KMI · Tim AquaNova · i2ASPO 2026, kategori Waste Treatment</span></div>\n</div>\n<div class='aq-nav' role='navigation' aria-label='Navigasi dasbor'>\n<div class='aq-brand'><img src='assets/dash/logo.webp' width='34' height='34' alt='Logo Pondok Modern Tazakka'><div><b>AquaNova</b><span>Dasbor air wudhu</span></div></div>\n<div class='aq-links'><a href='#indikator'>Ringkasan</a><a href='#aliran'>Aliran</a><a href='#hasil'>Filter &amp; hasil</a><a href='#iot'>IoT</a><a href='#reuse'>Pakai ulang</a></div>\n<div class='aq-tools' id='aq-tools'><div class='aq-seg' role='radiogroup' aria-label='Sumber data'><button type='button' role='radio' data-mode='dummy' aria-checked='true'>Dummy</button><button type='button' role='radio' data-mode='asli' aria-checked='false'>Asli</button></div><div class='aq-stat' id='aq-stat' data-s='dummy' role='status' aria-live='polite'><i></i><span>Mode Dummy · data contoh</span></div></div>\n<p class='aq-fb' id='aq-fb' hidden></p>\n</div>\n<section class='aq-kpis' id='indikator' data-draw='kpis' data-source='kpi' aria-label='Indikator utama'></section>\n<section class='aq-block' id='aliran'>\n<h2 class='aq-sec'><span>Aliran air</span></h2>\n<section class='aq-card' id='alur' data-embeddable>\n<h3>Alur air</h3>\n<div data-draw='flow' data-source='sources layers water_daily reuse'></div>\n</section>\n<div class='aq-two'>\n<section class='aq-card' id='harian' data-embeddable>\n<h3>Air wudhu per hari</h3>\n<div data-draw='daily' data-source='water_daily gap_pct storage'></div>\n</section>\n<section class='aq-card' id='saluran'>\n<h3>Aliran tiap saluran</h3>\n<div class='aq-wrap'><table class='aq-table' data-source='sources' data-row-key='key'><thead><tr><th data-field='location'>Lokasi</th><th data-field='taps'>Keran</th><th data-field='measured_lpd'>L/hari</th><th data-source='pertap' data-field='per_tap'>L/keran</th></tr></thead><tbody data-draw='srctb'></tbody></table></div>\n</section>\n</div>\n</section>\n<section class='aq-block' id='hasil'>\n<h2 class='aq-sec'><span>Filter &amp; hasil</span></h2>\n<div class='aq-two'>\n<section class='aq-card' id='kolom' data-embeddable>\n<h3>Kolom filter</h3>\n<div data-draw='column' data-source='layers layertotal'></div>\n</section>\n<section class='aq-card' id='penyisihan' data-embeddable>\n<h3>Penyisihan polutan, masuk → keluar</h3>\n<div data-draw='removal' data-source='removal'></div>\n</section>\n</div>\n<div class='aq-two'>\n<section class='aq-card' id='laju' data-embeddable>\n<h3>Laju alir: kejernihan vs perolehan air</h3>\n<div data-draw='flowrate' data-source='flow'></div>\n</section>\n<div class='aq-stack'>\n<section class='aq-card' id='baku'>\n<h3>Mutu air baku per lokasi</h3>\n<div class='aq-wrap'><table class='aq-table' data-source='raw_quality' data-row-key='key'><thead><tr><th data-field='location'>Lokasi</th><th data-field='turbidity'>Kekeruhan (NTU)</th><th data-field='tss'>TSS (mg/L)</th><th data-field='ph'>pH</th><th data-field='cod'>COD (mg/L)</th><th data-field='coliform'>Koliform (MPN/100 mL)</th></tr></thead><tbody data-draw='rawtb'></tbody></table></div>\n</section>\n<section class='aq-card' id='banding' data-embeddable>\n<h3>Pembanding penelitian lain</h3>\n<div data-draw='compare' data-source='compare'></div>\n</section>\n</div>\n</div>\n</section>\n<section class='aq-block' id='iot'>\n<h2 class='aq-sec'><span>Pemantauan IoT</span></h2>\n<div class='aq-two'>\n<section class='aq-card' id='validasi' data-embeddable>\n<h3>Sensor IoT vs alat acuan</h3>\n<div class='aq-wrap'><table class='aq-table' data-source='iot' data-row-key='key'><thead><tr><th data-field='parameter'>Parameter</th><th data-field='unit'>Satuan</th><th data-field='iot'>Sensor IoT</th><th data-field='reference'>Alat acuan</th><th data-field='error_pct'>Galat (%)</th></tr></thead><tbody data-draw='iottb'></tbody></table></div>\n</section>\n<section class='aq-card' id='simulasi'>\n<h3>Simulasi sensor level</h3>\n<div data-draw='sim' data-source='tank water_daily iot'></div>\n</section>\n</div>\n</section>\n<section class='aq-block' id='reuse'>\n<h2 class='aq-sec'><span>Pakai ulang</span></h2>\n<div class='aq-ru' id='kartu-reuse' data-draw='reuse' data-source='reuse'></div>\n<section class='aq-card' id='kolam' data-embeddable>\n<h3>Mutu air untuk kolam lele</h3>\n<div data-draw='pond' data-source='pond'></div>\n</section>\n</section>\n</div>\n";
var mounted=false,booted=false;
function topVar(){var h=document.querySelector('header'),a=document.querySelector('#pg-dash .aq');if(h&&a)a.style.setProperty('--aq-top',(h.offsetHeight+6)+'px');}
window.addEventListener('resize',topVar);
return {
 render:function(){var el=document.getElementById('pg-dash');if(!el||mounted)return;el.innerHTML='<div class="wrap">'+MARKUP+'</div>';mounted=true;},
 start:function(){this.render();topVar();if(!booted){booted=true;AQ.boot();window.AQ_NAV();}else AQ.resume();},
 stop:function(){if(booted)AQ.pause();}
};})();

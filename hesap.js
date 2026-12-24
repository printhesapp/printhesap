/* Printhesap: hesaplayıcı */
{
/* ── Başlangıç değerleri ── */
const TIPLER=[['Küçük',80],['Açık kasa',95],['Kapalı kasa',150],['Büyük hacim',200]];
const VARS={mod:'kendi',mz:'PLA',u:'SUNLU',b:'g',renk:'',fiyat:'',agirlik:'1000',miktar:'60',atik:'0',adet:'1',saat:'3',dk:'0',watt:'95',elektrik:'3.24',yfiyat:'25000',omur:'5000',bakim:'1.5','iscilik-dk':'15','iscilik-ucret':'250',fire:'10',kar:'40',kdv:'20',komisyon:'0'};
const ANAHTAR='printhesap', EN_COK=15;

const $=i=>document.getElementById(i), ALAN=Object.keys(VARS).slice(5);
const bul=(m,u)=>FIL[m].markalar.find(x=>x[0]==u);
const dev=n=>{const[a,b]=nf(n,2).split(',');return'<b>'+a+'</b>,'+b+'<sub>TL</sub>'};
const say=v=>Math.max(0,parseFloat(String(v).replace(',','.'))||0);
let S={...VARS}, EK=[];                        // EK: 2. renkten başlayarak {mz,u,fiyat,g}
const sayi=k=>say(S[k]);
const gramaj=()=>S.b=='g'?sayi('miktar'):sayi('miktar')*100*Math.PI*.0875**2*FIL[S.mz].yogunluk;

/* ek renkler tek bir metinde saklanır: malzeme|marka|kilo fiyatı|gram;… */
const paketle=()=>EK.map(r=>[r.mz,r.u,r.fiyat,r.g].join('|')).join(';');
const ac=t=>String(t||'').split(';').slice(0,EN_COK).map(x=>x.split('|')).filter(x=>x.length==4&&Object.hasOwn(FIL,x[0])).map(([mz,u,fiyat,g])=>({mz,u:bul(mz,u)?u:'ozel',fiyat,g}));

/* ── Fişteki vazo: katman katman, renk sayısı kadar renkte ── */
const TON=['#FB7B52','#F7F3E9','#A9BC7A','#FFC2A6','#7F9650','#D9D2B0'];
let boy=1, paylar=[1];
function vazo(){
  const sv=$('vazo'),W=sv.clientWidth,H=sv.clientHeight;if(W<40||H<40)return;
  const yat=.3,dik=Math.sqrt(1-yat*yat),s=Math.min((W-6)/216,(H-8)/(240*dik+216*yat))*boy,N=Math.max(2,Math.min(110,Math.round(240*dik*s/(H<230?4.6:3.7))));
  const ox=W/2,oy=H-4-108*yat*s,sinir=[];let t0=0;for(const p of paylar)sinir.push(t0+=p);let h='';
  for(let i=0;i<N;i++){const t=i/(N-1),R=62+34*Math.sin(t*4.3+.5)+12*t,z=oy-i*240/(N-1)*dik*s;let d='';
    for(let a=0;a<=96;a++){const q=a/96*2*Math.PI,r=R*(1+.085*Math.cos(7*q+t*3.6))*s;d+=(a?'L':'M')+(ox+r*Math.cos(q)).toFixed(1)+' '+(z-r*Math.sin(q)*yat).toFixed(1)}
    const k=Math.max(0,sinir.findIndex(x=>t<=x+1e-9));
    h+='<path d="'+d+'Z" stroke="'+(i==N-1?'#fff" stroke-width="1.8':TON[k%TON.length])+'"/>'}
  sv.setAttribute('viewBox','0 0 '+W+' '+H);sv.innerHTML='<g fill="#2D3F0E" stroke-width="1.1" stroke-linejoin="round">'+h+'</g>';
}

function hesapla(){
  const ag=sayi('agirlik')||1000, R=[{g:gramaj(),gf:sayi('fiyat')/ag},...EK.map(r=>({g:say(r.g),gf:say(r.fiyat)/1000}))], cok=EK.length>0;
  const g=R.reduce((t,r)=>t+r.g,0), fil=R.reduce((t,r)=>t+r.g*r.gf,0), ort=g?fil/g:R.reduce((t,r)=>t+r.gf,0)/R.length, atik=cok?sayi('atik'):0;
  const sa=sayi('saat')+sayi('dk')/60, adet=Math.max(1,Math.floor(sayi('adet'))), kwh=sayi('watt')/1000*sa, sat=S.mod=='satis';
  const k=[['Filament, '+(cok?R.length+' renk, ':'')+nf(g,0,1)+' g',fil]];
  if(atik)k.push(['Renk değişiminde atılan, '+nf(atik,0,1)+' g',atik*ort]);
  k.push(['Elektrik, '+nf(kwh,0,2)+' kWh',kwh*sayi('elektrik')]);
  if(sat){k.push(['Yazıcının payı',sayi('yfiyat')/(sayi('omur')||1)*sa],['Bakım ve yedek parça',sayi('bakim')*sa],['Emek',sayi('iscilik-dk')/60*sayi('iscilik-ucret')]);
    k.push(['Bozuk baskı payı',k.reduce((t,x)=>t+x[1],0)*sayi('fire')/100])}
  const top=k.reduce((t,x)=>t+x[1],0), kar=top*sayi('kar')/100, kdvli=(top+kar)*(1+sayi('kdv')/100), kom=Math.min(95,sayi('komisyon'))/100, fiyat=kdvli/(1-kom);
  return{R,cok,g,atik,ag,adet,gf:g?(fil+atik*ort)/(g+atik):ort,sat,k,top,kar,fiyat,kom,kesinti:fiyat-kdvli};
}
function baglanti(){S.renk=paketle();return location.origin+location.pathname+'#'+new URLSearchParams(S)}
function basili(sec,f){document.querySelectorAll(sec).forEach(b=>b.setAttribute('aria-pressed',f(b)))}

function ciz(){
  const r=hesapla();S.renk=paketle();
  basili('[data-mod]',b=>b.dataset.mod==S.mod);basili('[data-mz]',b=>b.dataset.mz==S.mz);basili('[data-b]',b=>b.dataset.b==S.b);basili('[data-u]',b=>b.dataset.u==S.u);basili('[data-w]',b=>+b.dataset.w==sayi('watt'));
  $('satis').hidden=$('sat').hidden=!r.sat;$('birim').textContent=S.b;$('renk1').hidden=$('atikkutu').hidden=!r.cok;$('ekle').hidden=EK.length>=EN_COK;
  $('fis').classList.toggle('satista',r.sat);
  const pay=r.g/r.ag, n=r.g?Math.floor(r.ag/r.g+1e-9):0;
  if(r.cok){
    // çok renk: şerit, her rengin payını gösterir; çerçeveli parça atılan filament
    $('dilim').innerHTML=r.R.map((x,i)=>x.g?'<i style="flex:'+x.g+';background:'+TON[i%TON.length]+'"></i>':'').join('')+(r.atik?'<i class="art" style="flex:'+r.atik+'"></i>':'');
    $('makyazi').textContent=!r.g?'Renklerin gramajını girince payları burada görünür.':r.R.length+' renkte '+nf(r.g,0,1)+' g filament.'+(r.atik?' Renk değişiminde '+nf(r.atik,0,1)+' g daha gidiyor, bu toplamın %'+nf(r.atik/(r.g+r.atik)*100,0)+' kadarı.':'');
  }else{
    // tek renk: şerit bir makaradır; her dilim bir baskı, çerçeveli parça artan filament
    $('dilim').innerHTML=!r.g?'':n>60||n<1?'<i class="ilk" style="flex:'+Math.min(1,pay)+'"></i><i style="flex:'+Math.max(0,1-pay)+'"></i>':'<i class="ilk" style="flex:1"></i>'+'<i style="flex:1"></i>'.repeat(n-1)+(r.ag/r.g-n>.03?'<i class="art" style="flex:'+(r.ag/r.g-n)+'"></i>':'');
    $('makyazi').textContent=!r.g?'Gramajı girince makaranın ne kadarını harcadığın burada görünür.':n<1?'Bir makara yetmiyor, '+Math.ceil(pay-1e-9)+' makara gerekiyor.':n==1?'Makarada bu baskıdan yalnızca bir tanelik filament var.':'Bir makara bu baskıdan '+nf(n,0)+(r.adet>1?' plaka, '+nf(n*r.adet,0)+' parça çıkarır.':' tane çıkarır.');
  }
  const yb=Math.min(1,Math.max(.5,Math.cbrt((r.g/r.adet||1)/120))),yp=r.cok&&r.g?r.R.map(x=>x.g/r.g):[1];
  if(yb!=boy||yp.join()!=paylar.join()){boy=yb;paylar=yp;vazo()}
  $('kal').innerHTML=r.k.map(x=>'<li><span>'+x[0]+'</span><span>'+tl(x[1])+'</span></li>').join('');
  $('topad').textContent=r.sat?'Sana maliyeti':'Baskının maliyeti';$('toplam').innerHTML=dev(r.top);$('parca').textContent=tl(r.top/r.adet);$('gram').textContent=tl(r.gf);
  $('satad').textContent=r.kom?'Pazaryerine yazacağın fiyat, KDV dahil':'Satış fiyatı, KDV dahil';$('satisf').innerHTML=dev(r.fiyat);
  $('satalt').innerHTML='<span>Sana kalan kâr '+tl(r.kar)+'</span>'+(r.kom?'<span>Komisyon '+tl(r.kesinti)+'</span>':'')+(r.adet>1?'<span>Parça başı '+tl(r.fiyat/r.adet)+'</span>':'');
  $('altad').textContent=r.sat?'Satış fiyatı':'Baskının maliyeti';$('altb').textContent=tl(r.sat?r.fiyat:r.top);
  $('wa').href='https://wa.me/?text='+encodeURIComponent((r.sat?'Baskının satış fiyatı '+tl(r.fiyat):'Baskının maliyeti '+tl(r.top))+'\n'+baglanti());
  try{localStorage.setItem(ANAHTAR,JSON.stringify(S))}catch(e){}
}
function liste(){
  const M=FIL[S.mz].markalar,yok=FIL.PLA.markalar.map(x=>x[0]).filter(b=>!bul(S.mz,b));
  $('urun').innerHTML=M.map(x=>'<button type="button" data-u="'+x[0]+'"><b>'+x[0]+'</b><span>'+nf(x[1],0)+' TL</span></button>').join('')+'<button type="button" class="tam" data-u="ozel"><b>Kendi fiyatımı gireceğim</b></button>';
  $('yok').hidden=!yok.length;$('yok').textContent=S.mz+' için fiyat bulamadığımız markalar: '+yok.join(', ')+'.';
}
/* ek renk satırları */
const markaSec=r=>FIL[r.mz].markalar.map(x=>'<option value="'+x[0]+'"'+(x[0]==r.u?' selected':'')+'>'+x[0]+'</option>').join('')+'<option value="ozel"'+(r.u=='ozel'?' selected':'')+'>Kendi fiyatım</option>';
function renkler(){
  $('renkler').innerHTML=EK.map((r,i)=>'<fieldset class="renk" data-i="'+i+'"><legend><i style="background:'+TON[(i+1)%TON.length]+'"></i>'+(i+2)+'. renk</legend><button type="button" class="sil" data-sil="'+i+'" aria-label="'+(i+2)+'. rengi kaldır">Kaldır</button>'
   +'<label class="f"><span>Malzeme</span><span class="in"><select data-r="mz">'+Object.keys(FIL).map(m=>'<option'+(m==r.mz?' selected':'')+'>'+m+'</option>').join('')+'</select></span></label>'
   +'<label class="f"><span>Marka</span><span class="in"><select data-r="u">'+markaSec(r)+'</select></span></label>'
   +'<label class="f"><span>1 kg fiyatı</span><span class="in"><input data-r="fiyat" type="number" min="0" step="any" inputmode="decimal"><i>TL</i></span></label>'
   +'<label class="f"><span>Filament</span><span class="in"><input data-r="g" type="number" min="0" step="any" inputmode="decimal"><i>g</i></span></label></fieldset>').join('');
  document.querySelectorAll('.renk').forEach(f=>{const r=EK[f.dataset.i];for(const k of['fiyat','g'])f.querySelector('[data-r='+k+']').value=r[k]});
}
function doldur(){ALAN.forEach(k=>$(k).value=S[k])}
function sec(u){S.u=u;const x=bul(S.mz,u);if(x){S.fiyat=$('fiyat').value=String(x[1]);S.agirlik=$('agirlik').value='1000'}}
function yeniRenk(mz,g){const u=bul(mz,S.u)?S.u:FIL[mz].markalar[0][0];return{mz,u,fiyat:String(bul(mz,u)[1]),g:String(g)}}

$('mz').innerHTML=Object.keys(FIL).map(k=>'<button type="button" data-mz="'+k+'">'+k+'</button>').join('');
$('tip').innerHTML=TIPLER.map(t=>'<button type="button" data-w="'+t[1]+'">'+t[0]+'<small>'+t[1]+' W</small></button>').join('');
$('bugun').textContent=new Date().toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric'});

/* ── Olaylar ── */
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.mod)S.mod=d.mod;
  else if(d.mz){S.mz=d.mz;liste();if(S.u!='ozel')sec(bul(S.mz,S.u)?S.u:FIL[S.mz].markalar[0][0])}
  else if(d.u){sec(d.u);if(d.u=='ozel')$('fiyat').focus()}
  else if(d.b)S.b=d.b;
  else if(d.w)S.watt=$('watt').value=d.w;
  else if(d.sil!=null){EK.splice(+d.sil,1);renkler();$('ekle').focus()}
  else if(b.id=='ekle'){EK.push(yeniRenk(S.mz,0));renkler();const y=document.querySelector('.renk:last-child [data-r=g]');y.value='';y.focus()}
  else return;ciz()});
ALAN.forEach(k=>$(k).addEventListener('input',()=>{S[k]=$(k).value;if(k=='fiyat'){const x=bul(S.mz,S.u);if(x&&x[1]!=sayi('fiyat'))S.u='ozel'}ciz()}));
$('renkler').addEventListener('input',e=>{const f=e.target.closest('.renk'),k=e.target.dataset.r;if(!f||!k)return;const r=EK[f.dataset.i];r[k]=e.target.value;
  if(k=='mz'){if(r.u!='ozel'&&!bul(r.mz,r.u))r.u=FIL[r.mz].markalar[0][0];f.querySelector('[data-r=u]').innerHTML=markaSec(r)}
  if(k=='mz'||k=='u'){const x=bul(r.mz,r.u);if(x)f.querySelector('[data-r=fiyat]').value=r.fiyat=String(x[1])}
  if(k=='fiyat'){const x=bul(r.mz,r.u);if(x&&x[1]!=say(r.fiyat)){r.u='ozel';f.querySelector('[data-r=u]').value='ozel'}}
  ciz()});
$('kopya').addEventListener('click',async()=>{let t='Kopyalandı';try{await navigator.clipboard.writeText(baglanti())}catch(e){t='Kopyalanamadı'}$('kopya').textContent=t;setTimeout(()=>$('kopya').textContent='Bağlantıyı kopyala',2000)});
new ResizeObserver(vazo).observe($('vazo'));
new IntersectionObserver(x=>$('alt').classList.toggle('yok',x[0].isIntersecting)).observe($('fis'));

/* ── Dilimlenmiş dosyayı okuma. Dosya tarayıcıda açılır, hiçbir yere gönderilmez. ── */
const sure=t=>{let s=0;for(const m of t.matchAll(/(\d+(?:\.\d+)?)\s*([dhms])/g))s+=m[1]*{d:86400,h:3600,m:60,s:1}[m[2]];return s};
const dizi=t=>t.split(/[,;]/).map(x=>parseFloat(x)||0), topla=a=>a.reduce((t,x)=>t+x,0);
const TUR=t=>{t=String(t||'').toUpperCase();return/-CF|CARBON/.test(t)?'Karbon fiber':Object.keys(FIL).find(m=>t.startsWith(m.toUpperCase()))||null};
function gcode(t){
  const al=re=>{const m=t.match(re);return m?m[1]:''};
  const gs=dizi(al(/^; *total filament weight \[g\] *: *(.+)$/m)||al(/^; *filament used \[g\] *= *(.+)$/m)||al(/^; *total filament used \[g\] *= *(.+)$/m)), tum=parseFloat(al(/^; *total filament used \[g\] *= *(.+)$/m))||0;
  let m=topla(dizi(al(/^; *filament used \[mm\] *= *(.+)$/m)||al(/^; *total filament length \[mm\] *: *(.+)$/m)))/1000;
  if(!m)m=topla(dizi(al(/^;Filament used: *(.+)$/m).replace(/m/g,'')));
  const s=sure(al(/total estimated time: *([^;\n]+)/)||al(/^; *estimated printing time \(normal mode\) *= *(.+)$/m)||al(/^; *estimated printing time[^=\n]*= *(.+)$/m))||parseFloat(al(/^;TIME:(\d+)/m))||0;
  const tur=al(/^; *filament_type *= *(.+)$/m).split(/[;,]/);
  const R=gs.map((g,i)=>({g,mz:TUR(tur[i])})).filter(x=>x.g>0);
  return{R,g:Math.max(tum,topla(gs)),m,s};
}
async function zipAc(dosya){
  const b=await dosya.arrayBuffer(),v=new DataView(b),td=new TextDecoder();let e=b.byteLength-22;const alt=Math.max(0,e-65535);
  while(e>=alt&&v.getUint32(e,true)!=0x06054b50)e--;if(e<alt)throw 0;
  const liste=[];let p=v.getUint32(e+16,true);
  for(let i=v.getUint16(e+10,true);i--;){const n=v.getUint16(p+28,true);liste.push({ad:td.decode(new Uint8Array(b,p+46,n)),yon:v.getUint16(p+10,true),boy:v.getUint32(p+20,true),yer:v.getUint32(p+42,true)});p+=46+n+v.getUint16(p+30,true)+v.getUint16(p+32,true)}
  const ac=async x=>{const o=x.yer+30+v.getUint16(x.yer+26,true)+v.getUint16(x.yer+28,true),ham=new Blob([new Uint8Array(b,o,x.boy)]);return x.yon?new Response(ham.stream().pipeThrough(new DecompressionStream('deflate-raw'))).text():ham.text()};
  return{liste,ac};
}
async function zipOku({liste,ac}){
  const bil=liste.find(x=>/slice_info\.config$/i.test(x.ad));let g=0,s=0;const K=new Map;
  if(bil){const d=new DOMParser().parseFromString(await ac(bil),'text/xml');
    d.querySelectorAll('plate > metadata').forEach(m=>{const k=m.getAttribute('key'),v=parseFloat(m.getAttribute('value'))||0;if(k=='weight')g+=v;if(k=='prediction')s+=v});
    d.querySelectorAll('plate > filament').forEach(f=>{const i=f.getAttribute('id'),v=parseFloat(f.getAttribute('used_g'))||0;if(v){const o=K.get(i)||{g:0,mz:TUR(f.getAttribute('type'))};o.g+=v;K.set(i,o)}})}
  if(g&&s)return{R:[...K.values()],g,m:0,s};
  const t={R:[],g:0,m:0,s:0};for(const x of liste.filter(x=>/\.gcode$/i.test(x.ad))){const r=gcode(await ac(x));t.g+=r.g;t.m+=r.m;t.s+=r.s;if(!t.R.length)t.R=r.R;else t.R=[]}return t;
}
async function oku(d){
  if(!d)return;const yaz=t=>{$('msg').hidden=false;$('msg').textContent=t};yaz('Dosya okunuyor…');
  try{
    if(/\.stl$/i.test(d.name))return yaz('STL dosyasında gramaj ve süre yazmaz. Modeli dilimleyip G-code olarak kaydet, o dosyayı bırak.');
    const r=/\.3mf$/i.test(d.name)?await zipOku(await zipAc(d)):gcode(await d.slice(0,1048576).text()+'\n'+(d.size>1048576?await d.slice(Math.max(1048576,d.size-1048576)).text():''));
    if(!r.g&&!r.m&&!r.s)return yaz('Bu dosyada gramaj ve süre yok. Modeli dilimledikten sonra dışa aktardığın G-code ya da .gcode.3mf dosyasını seç.');
    const cok=r.R.length>1,yuv=x=>String(+x.toFixed(2));
    if(r.g||r.m){EK=[];S.atik='0'}
    if(cok){
      if(r.R[0].mz&&r.R[0].mz!=S.mz){S.mz=r.R[0].mz;liste();if(S.u!='ozel')sec(bul(S.mz,S.u)?S.u:FIL[S.mz].markalar[0][0])}
      S.b='g';S.miktar=yuv(r.R[0].g);EK=r.R.slice(1,EN_COK+1).map(x=>yeniRenk(x.mz||S.mz,yuv(x.g)));
      const fark=r.g-topla(r.R.map(x=>x.g));if(fark>.05)S.atik=yuv(fark);
    }else if(r.g){S.b='g';S.miktar=yuv(r.g)}else if(r.m){S.b='m';S.miktar=yuv(r.m)}
    if(r.s){const dk=Math.round(r.s/60);S.saat=String(Math.floor(dk/60));S.dk=String(dk%60)}
    renkler();doldur();ciz();
    yaz(d.name+' okundu: '+(cok?r.R.length+' renk, '+nf(r.g,0,2)+' g':r.g||r.m?nf(+S.miktar,0,2)+' '+S.b:'gramaj bulunamadı, elle gir')+', '+(r.s?S.saat+' sa '+S.dk+' dk':'süre bulunamadı, elle gir')+'.'+(cok?' Her rengin markasını aşağıdan seçebilirsin.':''));
  }catch(e){yaz('Dosya okunamadı. G-code ya da .gcode.3mf dosyası seç.')}
}
$('drop').addEventListener('click',()=>$('dosya').click());
$('dosya').addEventListener('change',e=>{oku(e.target.files[0]);e.target.value=''});
['dragover','dragleave','drop'].forEach(o=>$('drop').addEventListener(o,e=>{e.preventDefault();$('drop').classList.toggle('on',o=='dragover');if(o=='drop')oku(e.dataTransfer.files[0])}));

/* ── Açılış: paylaşılan bağlantı > son kullanım > başlangıç değerleri ── */
function basla(){
  const p=Object.fromEntries(new URLSearchParams(location.hash.slice(1)));let k=null,eski=false;
  if(p.mz){k=p;S={...VARS};try{history.replaceState(null,'',location.pathname)}catch(e){}}
  else try{k=JSON.parse(localStorage.getItem(ANAHTAR));eski=!!k}catch(e){}
  if(k)for(const a in VARS)if(k[a]!=null)S[a]=String(k[a]);
  if(!Object.hasOwn(FIL,S.mz))S.mz='PLA';if(!['kendi','satis'].includes(S.mod))S.mod='kendi';if(S.b!='m')S.b='g';
  // kayıtlı marka seçiliyse güncel fiyatı yaz; bağlantıda farklı fiyat varsa "kendi fiyatım" say
  const x=bul(S.mz,S.u);
  if(!x){if(S.u!='ozel'&&eski)sec(FIL[S.mz].markalar[0][0]);else S.u='ozel'}
  else if(!S.fiyat||eski)S.fiyat=String(x[1]);else if(x[1]!=sayi('fiyat'))S.u='ozel';
  if(![...$('agirlik').options].some(o=>o.value==S.agirlik))S.agirlik='1000';
  EK=ac(S.renk);for(const r of EK){const y=bul(r.mz,r.u);if(y){if(eski||!r.fiyat)r.fiyat=String(y[1]);else if(y[1]!=say(r.fiyat))r.u='ozel'}}
  liste();renkler();doldur();ciz();
}
addEventListener('hashchange',()=>{if(/[#&]mz=/.test(location.hash)){basla();scrollTo(0,0)}});
basla();
}

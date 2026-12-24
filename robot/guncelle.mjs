// Printhesap fiyat robotu: haftada bir satıcı sayfalarını okur, fiyatlar.js dosyasını yeniler.
// Kural: her satıcıda ortanca fiyat, satıcılar arasında ortalama.
import {readFile,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

const KIMLIK='PrinthesapBot/1.0 (+https://printhesap.com; printhesap@gmail.com)';
const BEKLE=3000, EN_COK_SAYFA=12;
const EN_COK_DEGISIM=.25;     // bir fiyat bundan fazla oynarsa yazılmaz, onay beklenir
const EN_AZ_KAPSAM=.6;        // fiyatların bundan azı okunabildiyse hiçbir şey yazılmaz

export const SATICILAR=[
 {ad:'filamentmarketim',kok:'https://www.filamentmarketim.com',sayfa:'sayfa',yollar:['/pla-filament','/petg-filament','/abs-filament','/asa-filament','/esnek-filament','/karbon-fiber-pla','/filament?markalar=18','/filament?markalar=2']},
 {ad:'3dcim',kok:'https://3dcim.com',sayfa:'sayfa',yollar:['/bambu-lab-filament-cesitleri','/esun-filament-cesitleri','/creality-filament-cesitleri','/filamix-filamentler']},
 {ad:'microzey',kok:'https://microzey.com',sayfa:'ps',marka:'Microzey',yollar:['/pla-pro-basic','/pla-pro-max','/hs-petg','/abs','/asa']}
];
const MARKALAR=[['Bambu Lab',/\bbambu/],['Creality',/\bcreality|\bender\b/],['Porima',/\bporima/],['eSUN',/\besun/],['SUNLU',/\bsunlu/],['Elas',/\belas\b/],['Microzey',/\bmicrozey/],['Filamix',/\bfilamix/],['Fibromast',/\bfibromast/],['Polymaker',/\bpolymaker/]];
// Düz seri olmayan her şey dışarıda kalır.
const HARIC=/silk|glow|luminous|fosfor|karanl[ıi]k|mermer|marble|ah[şs]ap|wood|galaxy|rainbow|ge[çc]i[şs]|dual|iki renk|[üu][çc] renk|çok renk|multi|chameleon|bukalemun|twinkl|sparkl|starlight|metal|\blw\b|lw-|foam|aero|\bfr\b|tough|polymax|polymide|\besd\b|\bpa\d*\b|paht|ppa|\bpc\b|pva|\bhips\b|destek|support|\bset\b|bundle|paket|koli|\d+ adet|makaras[ıi]z|refill|\bgf\b|-gf|\bht\b|cope|numune|trial|2[.,]85|kalem|re[çc]ine/;

export function sinifla(ad,marka){
  const t=ad.toLocaleLowerCase('tr'), d=ad.toLowerCase().replace(/i̇/g,'i');
  const m=marka||MARKALAR.find(x=>x[1].test(d))?.[0];
  if(!m||HARIC.test(t)||HARIC.test(d))return null;
  for(const [,n,b] of d.matchAll(/(\d+(?:[.,]\d+)?)\s*(kg|gr|g)\b/g)){const g=parseFloat(n.replace(',','.'))*(b=='kg'?1000:1);if(g!=1000)return null}
  const cf=/-cf|\bcf\d*\b|carbon|karbon/.test(d);
  const mz=cf?(/\bpla|\bpetg|\babs/.test(d)?'Karbon fiber':null):/\bpetg/.test(d)?'PETG':/\babs/.test(d)?'ABS':/\basa/.test(d)?'ASA':/\btpu|esnek|\betpu/.test(d)?'TPU':/pla\b|\bpla|epla/.test(d)?'PLA':null;
  if(mz=='TPU'&&/\b(?:tpu\s*)?(?:77|80|83|85|87|90)a?\b/.test(d))return null;   // yumuşak TPU'lar ayrı ve pahalı bir seri
  return mz&&{marka:m,mz};
}
const coz=s=>s.replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi,(_,n)=>String.fromCodePoint(parseInt(n,16))).replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"');
const FIYAT=/(Havale\s*:?|adet\s*:?)?\s*₺?\s*(\d{1,3}(?:\.\d{3})+,\d{2}|\d{2,5},\d{2})\s*(TL|₺|&#8378;|&#x20BA;)/gi;

// Sayfayı okur: ürün adı taşıyan bağlantı, ardından gelen üstü çizili olmayan ilk fiyat.
export function urunler(html,marka){
  html=html.replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1>/gi,'').replace(/<!--[\s\S]*?-->/g,'').replace(/<(del|s|strike)\b[^>]*>[\s\S]*?<\/\1>/gi,' ');
  const parca=[];let son=0;
  for(const m of html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)){parca.push({y:html.slice(son,m.index)});parca.push({y:m[2],h:m[1]});son=m.index+m[0].length}
  parca.push({y:html.slice(son)});
  // yok: üzerinde "Tükendi" ya da "Stokta yok" yazan ürünler
  const S=new Map(),yok=new Set();let acik=null,yer='';
  for(const p of parca){
    const y=coz(p.y.replace(/<[^>]+>/g,' ')).replace(/\s+/g,' ').trim();
    if(p.h&&!/^(javascript|#|tel:|mailto:)/.test(p.h))yer=p.h.split(/[?#]/)[0];
    if(!y)continue;if(/t[üu]kendi|stokta yok|gelince haber ver/i.test(y))yok.add(yer);
    const F=[...y.matchAll(FIYAT)].filter(f=>!f[1]).map(f=>parseFloat(f[2].replace(/\./g,'').replace(',','.')));
    if(p.h){const ad=y.replace(/%\s?\d+/g,' ').split(/₺?\s*\d[\d.]*,\d{2}\s*(?:TL|₺)/)[0].trim(),s=sinifla(ad,marka);
      if(s)acik={ad,h:p.h.split(/[?#]/)[0],...s};
      else if(ad.length>12&&/filament|\d\s*kg\b/i.test(ad))acik=null;      // hariç tutulan ürün: fiyatı bir öncekine yazılmasın
    }
    // İndirimde eski ve yeni fiyat yan yana yazar: aynı ürünün fiyatlarından en düşüğü geçerlidir.
    // (İlk fiyatın yarısından ucuz çıkan taksit gibi tutarlar sayılmaz.)
    for(const f of F){if(f<250||f>6000)continue;
      if(acik&&!S.has(acik.h)){S.set(acik.h,{...acik,fiyat:f,ilk:f});acik=null}
      else{const u=S.get(yer);if(u&&f<u.fiyat&&f>=u.ilk/2)u.fiyat=f}}
  }
  return[...S.values()].map(({ilk,...u})=>({...u,stok:!yok.has(u.h)}));
}

// robots.txt: hem * hem kendi adımız için yasaklı yolları dinler
export function izinli(robots,yol){
  const G=[];let g=null,once='';
  for(const l of robots.split(/\r?\n/)){const m=l.replace(/#.*/,'').match(/^\s*([\w-]+)\s*:\s*(.*?)\s*$/);if(!m)continue;const k=m[1].toLowerCase();
    if(k=='user-agent'){if(once!='user-agent')G.push(g={ajan:[],k:[]});g.ajan.push(m[2].toLowerCase())}
    else if(g&&(k=='allow'||k=='disallow')&&m[2])g.k.push([k=='allow',m[2]]);
    else if(k!='allow'&&k!='disallow')continue;
    once=k}
  const biz=G.filter(x=>x.ajan.some(a=>a!='*'&&a&&'printhesapbot'.startsWith(a))),K=(biz.length?biz:G.filter(x=>x.ajan.includes('*'))).flatMap(x=>x.k);
  let en=[-1,true];
  for(const [ok,p] of K){const r=new RegExp('^'+p.replace(/[.+?^{}()|[\]\\]/g,'\\$&').replace(/\*/g,'.*').replace(/\$$/,'\u0000').replace(/\$/g,'\\$').replace('\u0000','$'));
    if(r.test(yol)&&(p.length>en[0]||(p.length==en[0]&&ok)))en=[p.length,ok]}
  return en[1];
}

const uyu=ms=>new Promise(r=>setTimeout(r,ms));
async function getir(u){
  const r=await fetch(u,{headers:{'user-agent':KIMLIK,'accept-language':'tr'},signal:AbortSignal.timeout(30000)});
  if(!r.ok){const e=new Error('HTTP '+r.status);e.kod=r.status;throw e}return r.text();
}
async function satici(s,not){
  const U=new Map();let robots='';
  try{robots=await getir(s.kok+'/robots.txt')}catch(e){if(e.kod!=404){not.push(`${s.ad}: robots.txt okunamadı (${e.message}), satıcı atlandı`);return[]}}
  for(const y of s.yollar)for(let n=1;n<=EN_COK_SAYFA;n++){
    const yol=y+(n>1?(y.includes('?')?'&':'?')+s.sayfa+'='+n:'');
    if(!izinli(robots,yol)){not.push(`${s.ad}: ${yol} robots.txt ile kapalı, okunmadı`);break}
    await uyu(BEKLE);let h;
    try{h=await getir(s.kok+yol)}catch(e){if(n==1)not.push(`${s.ad}: ${yol} açılmadı (${e.message})`);
      if(e.kod==403||e.kod==429){not.push(`${s.ad}: site robotu istemiyor, bırakıldı`);return[...U.values()]}break}
    const L=urunler(h,s.marka),once=U.size;L.forEach(x=>U.set(x.h,x));
    if(n==1&&!L.length)not.push(/ürün bulun(amadı|mamaktadır)/i.test(h)?`${s.ad}: ${yol} boş, bu ürün şu an satışta değil`:`${s.ad}: ${yol} açıldı ama fiyat bulunamadı, sayfa düzeni değişmiş olabilir`);
    if(U.size==once)break;
  }
  return[...U.values()];
}
const ortanca=a=>[...a].sort((x,y)=>x-y)[(a.length-1)>>1];   // çift sayıda üründe ortadaki ikiliden ucuz olanı
// L: {satıcı:[ürün…]} → {malzeme:{marka:fiyat}}
export function birlestir(L){
  const T={};for(const l of Object.values(L)){const g={},stokta=new Set(l.filter(u=>u.stok!==false).map(u=>u.mz+u.marka));
    // stokta ürün varsa tükenmiş ürünlerin eski etiketi hesaba girmez
    for(const u of l)if(u.stok!==false||!stokta.has(u.mz+u.marka))((g[u.mz]??={})[u.marka]??=[]).push(u.fiyat);
    for(const m in g)for(const b in g[m])((T[m]??={})[b]??=[]).push(ortanca(g[m][b]))}
  for(const m in T)for(const b in T[m])T[m][b]=Math.round(T[m][b].reduce((a,x)=>a+x,0)/T[m][b].length);
  return T;
}
export function karsilastir(eski,yeni,onay){
  const s=structuredClone(eski),R={degisen:[],bekleyen:[],bulunamayan:[]};let bulunan=0,tum=0;
  for(const m in s.malzeme)for(const x of s.malzeme[m].markalar){tum++;const y=yeni[m]?.[x[0]];
    if(!y){R.bulunamayan.push(`${x[0]} ${m}`);continue}bulunan++;
    if(y==x[1])continue;const d=y/x[1]-1,l=`${x[0]} ${m}: ${x[1]} → ${y} TL (%${Math.round(d*100)})`;
    if(Math.abs(d)>EN_COK_DEGISIM&&!onay){R.bekleyen.push(l);continue}R.degisen.push(l);x[1]=y}
  return{s,R,kapsam:bulunan/tum};
}
export const yaz=(bas,d)=>bas+'const FIYAT={\n tarih:"'+d.tarih+'",\n malzeme:{\n'+Object.entries(d.malzeme).map(([m,f])=>`  "${m}":{yogunluk:${f.yogunluk},markalar:[${f.markalar.toSorted((a,b)=>a[1]-b[1]).map(x=>JSON.stringify(x)).join(', ')}]}`).join(',\n')+'\n }\n};\n';

async function main(){
  const onay=process.env.ONAYLA=='true',deneme=process.env.DENEME=='true',dosya=new URL('../fiyatlar.js',import.meta.url);
  const ham=await readFile(dosya,'utf8'),i=ham.indexOf('const FIYAT='),eski=new Function(ham+';return FIYAT')(),not=[],L={};
  for(const s of SATICILAR){L[s.ad]=await satici(s,not);console.log(s.ad,L[s.ad].length,'ürün')}
  const{s,R,kapsam}=karsilastir(eski,birlestir(L),onay),yeter=kapsam>=EN_AZ_KAPSAM;
  if(yeter)s.tarih=new Date().toLocaleDateString('tr-TR',{month:'long',year:'numeric',timeZone:'Europe/Istanbul'});
  const b=(t,a)=>a.length?`\n### ${t}\n`+a.map(x=>'- '+x).join('\n')+'\n':'';
  const rapor=`## Fiyat robotu\nOkunabilen: %${Math.round(kapsam*100)}. ${!yeter?'**Yetersiz, hiçbir fiyat değiştirilmedi.**':deneme?'Deneme çalışması, dosyaya yazılmadı.':'Fiyatlar yazıldı.'}\n`+b('Değişenler',R.degisen)+b('Onayını bekleyenler (%25’ten fazla oynadı, eski fiyat duruyor)',R.bekleyen)+b('Bu hafta bulunamayanlar (eski fiyat duruyor)',R.bulunamayan)+b('Notlar',not);
  console.log(rapor);if(process.env.GITHUB_STEP_SUMMARY)await writeFile(process.env.GITHUB_STEP_SUMMARY,rapor,{flag:'a'});
  if(yeter&&!deneme)await writeFile(dosya,yaz(ham.slice(0,i),s));
  if(process.env.GITHUB_OUTPUT)await writeFile(process.env.GITHUB_OUTPUT,`uyari=${!yeter||R.bekleyen.length>0||not.some(n=>/bırakıldı|atlandı|düzeni/.test(n))}\n`,{flag:'a'});
}
if(import.meta.url==pathToFileURL(process.argv[1]).href)await main();

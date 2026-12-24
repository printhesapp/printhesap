/* Printhesap: her sayfada çalışan ortak kod */
/* Ziyaretçi sayacı. Vercel panelinde Analytics açıldığında farklı bir yol verilirse yalnızca bu satırı değiştir. */
const SAYAC='/_vercel/insights/script.js';

const nf=(n,a,b=a)=>n.toLocaleString('tr-TR',{minimumFractionDigits:a,maximumFractionDigits:b}), tl=n=>nf(n,2)+' TL';
const FIL=FIYAT.malzeme;
for(const m in FIL)FIL[m].markalar.sort((a,b)=>a[1]-b[1]);

/* Fiyat tabloları fiyatlar.js'ten çizilir; dosya güncellenince bütün sayfalar güncellenir. */
document.querySelectorAll('[data-tarih]').forEach(e=>e.textContent=FIYAT.tarih);
document.querySelectorAll('[data-aralik]').forEach(e=>{
  const son=Math.max(...Object.values(FIL).map(f=>f.markalar.at(-1)[1]));
  e.innerHTML=Object.entries(FIL).map(([m,f])=>{const a=f.markalar[0],b=f.markalar.at(-1);
    return'<li><b>'+m+'</b><span class="cubuk"><i style="left:'+a[1]/son*100+'%;right:'+(100-b[1]/son*100)+'%"></i></span><span>'+nf(a[1]/10,0)+' – '+nf(b[1]/10,0)+' TL</span></li>'}).join('')});
document.querySelectorAll('[data-fiyat]').forEach(e=>{
  const M=Object.keys(FIL),B=FIL.PLA.markalar.map(x=>x[0]),en=Object.fromEntries(M.map(m=>[m,FIL[m].markalar[0][1]]));
  e.innerHTML='<thead><tr><th>Marka</th>'+M.map(m=>'<th>'+m+'</th>').join('')+'</tr></thead><tbody>'+B.map(b=>'<tr><th scope="row">'+b+'</th>'+M.map(m=>{const x=FIL[m].markalar.find(y=>y[0]==b);return!x?'<td class="yok">–</td>':'<td'+(x[1]==en[m]?' class="en"':'')+'>'+nf(x[1],0)+'</td>'}).join('')+'</tr>').join('')+'</tbody>'});
document.querySelectorAll('[data-marka]').forEach(e=>{
  const b=e.dataset.marka;
  e.innerHTML='<thead><tr><th>Malzeme</th><th>1 kg ortalama</th><th>1 gram</th><th>100 g baskı</th></tr></thead><tbody>'+Object.entries(FIL).map(([m,f])=>{const x=f.markalar.find(y=>y[0]==b);return x?'<tr><th scope="row">'+m+'</th><td>'+nf(x[1],0)+' TL</td><td>'+tl(x[1]/1000)+'</td><td>'+tl(x[1]/10)+'</td></tr>':''}).join('')+'</tbody>'});

/* Sayaç: çerez kullanmaz. Adresin # ve ? sonrası gönderilmeden silinir. */
if(/\./.test(location.hostname)&&!/^127\.|claude/.test(location.hostname)){
  window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};
  window.va('beforeSend',e=>({...e,url:e.url.split(/[?#]/)[0]}));
  const s=document.createElement('script');s.defer=true;s.src=SAYAC;document.head.append(s);
}

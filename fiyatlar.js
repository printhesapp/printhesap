/* ── FİYATLAR. Haftada bir robot yeniler, istersen elle de değiştirebilirsin. ──
   Fiyatlar 1 kg, TL, KDV dahil ortalamadır. Sıralama önemli değil.
   Bütün sayfalardaki tablolar ve hesaplayıcı buradan beslenir. */
const FIYAT={
 tarih:"Aralık 2026",
 malzeme:{
  "PLA":{yogunluk:1.24,markalar:[["Microzey", 493], ["Elas", 499], ["Fibromast", 637], ["Porima", 649], ["Filamix", 683], ["SUNLU", 712], ["Creality", 761], ["eSUN", 777], ["Bambu Lab", 991], ["Polymaker", 1088]]},
  "PETG":{yogunluk:1.27,markalar:[["Microzey", 474], ["Elas", 498], ["Fibromast", 599], ["Filamix", 602], ["SUNLU", 626], ["Porima", 750], ["Creality", 774], ["eSUN", 860], ["Bambu Lab", 1103], ["Polymaker", 1106]]},
  "ABS":{yogunluk:1.04,markalar:[["Fibromast", 585], ["Microzey", 646], ["Elas", 699], ["Filamix", 702], ["Porima", 717], ["SUNLU", 720], ["Creality", 784], ["eSUN", 810], ["Polymaker", 1091], ["Bambu Lab", 1223]]},
  "ASA":{yogunluk:1.07,markalar:[["Microzey", 649], ["Fibromast", 670], ["Elas", 699], ["Filamix", 878], ["Porima", 916], ["SUNLU", 1061], ["Bambu Lab", 1298], ["eSUN", 1587], ["Polymaker", 1922]]},
  "TPU":{yogunluk:1.21,markalar:[["Porima", 884], ["Filamix", 988], ["Creality", 1213], ["SUNLU", 1378], ["eSUN", 1509], ["Polymaker", 1922], ["Bambu Lab", 2037]]},
  "Karbon fiber":{yogunluk:1.3,markalar:[["SUNLU", 969], ["Filamix", 1003], ["Fibromast", 1150], ["Porima", 1210], ["eSUN", 1282], ["Creality", 1549], ["Bambu Lab", 1698], ["Polymaker", 1766]]}
 }
};

/* ── FİYATLAR. Haftada bir robot yeniler, istersen elle de değiştirebilirsin. ──
   Fiyatlar 1 kg, TL, KDV dahil ortalamadır. Sıralama önemli değil.
   Bütün sayfalardaki tablolar ve hesaplayıcı buradan beslenir. */
const FIYAT={
 tarih:"Aralık 2026",
 malzeme:{
  "PLA":{yogunluk:1.24,markalar:[["Elas",499], ["Microzey",519], ["Fibromast",637], ["Porima",665], ["SUNLU",666], ["Filamix",696], ["eSUN",754], ["Creality",820], ["Polymaker",989], ["Bambu Lab",994]]},
  "PETG":{yogunluk:1.27,markalar:[["Microzey",419], ["Elas",449], ["SUNLU",573], ["Fibromast",599], ["Filamix",616], ["Creality",626], ["Porima",792], ["eSUN",820], ["Bambu Lab",1008], ["Polymaker",1093]]},
  "ABS":{yogunluk:1.04,markalar:[["Fibromast",585], ["Porima",613], ["Microzey",646], ["SUNLU",656], ["Creality",668], ["Elas",699], ["Filamix",724], ["eSUN",810], ["Polymaker",1089], ["Bambu Lab",1225]]},
  "ASA":{yogunluk:1.07,markalar:[["Microzey",649], ["Fibromast",670], ["Elas",699], ["Filamix",864], ["Porima",916], ["SUNLU",1064], ["Bambu Lab",1224], ["eSUN",1419], ["Polymaker",1917]]},
  "TPU":{yogunluk:1.21,markalar:[["Porima",884], ["Filamix",997], ["Creality",1171], ["SUNLU",1347], ["eSUN",1551], ["Polymaker",1917], ["Bambu Lab",2103]]},
  "Karbon fiber":{yogunluk:1.3,markalar:[["Filamix",903], ["SUNLU",969], ["Fibromast",1150], ["eSUN",1161], ["Porima",1210], ["Creality",1459], ["Bambu Lab",1546], ["Polymaker",1989]]}
 }
};

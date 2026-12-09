const kaart=L.map("kaart").setView([51.9225,4.4792],12);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{attribution:"© OpenStreetMap contributors",maxZoom:19}).addTo(kaart);
const laag=L.layerGroup().addTo(kaart);
const $=s=>document.querySelector(s);
let gekozenLocatie=null,adresTimer=null,adresVerzoek=0;
const adressen=new Map();

function kleur(score){
 if(score>=4)return"#c9485b";
 if(score>=2.5)return"#e5bf51";
 return"#64a865";
}
function filters(){
 return{
  doel:$("[name=doel]:checked").value,
  groen:[...document.querySelectorAll("[name=groen]:checked")].map(e=>e.value),
  rol:$("#rolstoel").checked,
  hitte:+$("#hitte").value,
  water:+$("#water").value
 };
}
function adviestekst(locatie,filter){
 const gekozenWaarde=$("#plantdatum").value;
 const datum=gekozenWaarde?new Date(gekozenWaarde+"T12:00:00"):null;
 const maand=datum?datum.getMonth():-1;
 const seizoen=!datum?"Kies een datum voor seizoensadvies."
  :filter.doel==="drainage"?"Controleer de weersverwachting en bodemcondities voor de uitvoering."
  :maand>=2&&maand<=4?"Lente: een geschikte periode om veel vaste planten te zetten."
  :maand>=5&&maand<=7?"Zomer: plant bij voorkeur op een koele dag en geef extra water."
  :maand>=8&&maand<=10?"Herfst: vaak een goede periode om planten te laten wortelen."
  :"Winter: controleer of de grond niet bevroren is en stel planten zo nodig uit.";
 const gekozenDatum=datum?datum.toLocaleDateString("nl-NL",{day:"numeric",month:"long",year:"numeric"}):"nog niet gekozen";
 const score=(locatie.hitte+locatie.water)/2;
 const zon=$("#zon").value;
 const zonadvies={
  zon:"Volle zon: kies inheemse planten die tegen direct zonlicht kunnen.",
  halfschaduw:"Halfschaduw: kies planten die zowel ochtend- als gefilterd licht verdragen.",
  schaduw:"Schaduw: kies soorten die weinig direct zonlicht nodig hebben.",
  onbekend:"Zon onbekend: kijk eerst hoeveel uur direct zonlicht de plek krijgt."
 }[zon];
 let advies;
 if(filter.doel==="drainage"){
  advies="Plan waterdoorlatende bestrating en controleer of de ondergrond het water kan opnemen. Houd ruimte voor groen waar dat past.";
 }else{
  advies=zonadvies;
  if(locatie.hitte>=4)advies+=" De buurt heeft veel hittestress; geef voorkeur aan hittebestendige soorten.";
  if(locatie.water>=4)advies+=" Kies soorten die een vochtige bodem aankunnen en onderzoek wateropvang.";
  else if(locatie.water<=2)advies+=" De wateroverlastscore is laag; controleer of de bodem in droge periodes genoeg vocht vasthoudt.";
 }
 const soorten=filter.doel==="drainage"?"Drainage":filter.groen.filter(type=>locatie.geschikt.includes(type)).join(" en ")||"Groen";
 return`${locatie.naam}\nGekozen: ${soorten} · ${locatie.m2} m²\nZon: ${$("#zon").selectedOptions[0].textContent}\nHittestress ${locatie.hitte}/5 · wateroverlast ${locatie.water}/5 · aandachtsniveau ${score.toFixed(1)}/5\n${advies}\nDatum: ${gekozenDatum}. ${seizoen}\nIndicatie op basis van voorbeelddata; controleer bodem en afwatering op locatie.`;
}
function kiesLocatie(locatie){
 gekozenLocatie=locatie;
 $("#plantplan").textContent=adviestekst(locatie,filters());
}
function toon(){
 const f=filters();
 $("#hitteO").textContent=f.hitte;
 $("#waterO").textContent=f.water;
 $("#groen-keuze").style.display=f.doel==="groen"?"":"none";
 const res=LOCATIES.filter(l=>{
  const pastBijDoel=f.doel==="drainage"
   ?l.geschikt.includes("drainage")
   :f.groen.some(type=>l.geschikt.includes(type));
  return pastBijDoel&&(!f.rol||l.doorgang>=150)&&l.hitte>=f.hitte&&l.water>=f.water;
 });
 if(gekozenLocatie&&!res.some(l=>l.id===gekozenLocatie.id)){
  gekozenLocatie=null;
  $("#plantplan").textContent="Kies een zone op de kaart of in de lijst om een passend advies te zien.";
 }
 laag.clearLayers();$("#lijst").replaceChildren();
 res.forEach(l=>{
  const score=(l.hitte+l.water)/2,gebiedskleur=kleur(score);
  const tekst=`<strong>${l.naam}</strong><br>${l.m2} m² · aandachtsniveau ${score.toFixed(1)}/5<br>Hittestress ${l.hitte}/5 · water ${l.water}/5<br>Doorgang: ${l.doorgang} cm`;
  const zone=L.circle([l.lat,l.lng],{radius:350+Math.sqrt(l.m2)*20,color:gebiedskleur,weight:2,fillColor:gebiedskleur,fillOpacity:.28})
   .bindPopup(tekst).addTo(laag);
  const marker=L.circleMarker([l.lat,l.lng],{radius:8,color:"#1a1a1a",weight:2,fillColor:gebiedskleur,fillOpacity:.9})
   .bindPopup(tekst).addTo(laag);
  zone.on("click",()=>kiesLocatie(l));
  marker.on("click",()=>kiesLocatie(l));
  const knop=document.createElement("button");
  knop.type="button";knop.textContent=`${l.naam} · ${score.toFixed(1)}/5`;
  knop.addEventListener("click",()=>{kiesLocatie(l);kaart.flyTo([l.lat,l.lng],16);marker.openPopup()});
  $("#lijst").append(knop);
 });
 $("#aantal").textContent=`${res.length} van ${LOCATIES.length} voorbeeldzones.`;
 if(gekozenLocatie)$("#plantplan").textContent=adviestekst(gekozenLocatie,f);
}
function coordinaten(doc){
 const punt=/POINT\s*\(\s*(-?[\d.]+)\s+(-?[\d.]+)\s*\)/i.exec(doc.centroide_ll||"");
 return punt?[Number(punt[2]),Number(punt[1])]:null;
}
async function zoekAdressen(tekst,rijen){
 const url="https://api.pdok.nl/bzk/locatieserver/search/v3_1/free?rows="+rijen+"&q="+encodeURIComponent(tekst);
 const response=await fetch(url);
 if(!response.ok)throw new Error(`Adreszoeker gaf HTTP ${response.status}`);
 const data=await response.json();
 return data.response.docs||[];
}
$("#adres").addEventListener("input",()=>{
 clearTimeout(adresTimer);
 const tekst=$("#adres").value.trim(),verzoek=++adresVerzoek;
 adressen.clear();$("#adres-suggesties").replaceChildren();
 if(tekst.length<3){$("#adres-status").textContent="Typ minimaal drie tekens voor adresuggesties.";return}
 adresTimer=setTimeout(async()=>{
  try{
   const docs=await zoekAdressen(tekst,5);
   if(verzoek!==adresVerzoek)return;
   docs.forEach(doc=>{
    const optie=document.createElement("option");
    optie.value=doc.weergavenaam;
    $("#adres-suggesties").append(optie);
    adressen.set(doc.weergavenaam,doc);
   });
   $("#adres-status").textContent=docs.length?`${docs.length} adresuggesties beschikbaar.`:"Geen adressuggesties gevonden.";
  }catch(fout){
   if(verzoek!==adresVerzoek)return;
   $("#adres-status").textContent="Adresuggesties zijn niet beschikbaar. Controleer je internetverbinding.";
   console.error("Adresuggesties ophalen mislukt.",fout);
  }
 },300);
});
$("#zoek").addEventListener("submit",async e=>{
 e.preventDefault();
 const tekst=$("#adres").value.trim();
 if(!tekst)return;
 $("#adres-status").textContent="Adres zoeken…";
 try{
  const doc=adressen.get(tekst)||(await zoekAdressen(tekst,1))[0];
  if(!doc){$("#adres-status").textContent="Adres niet gevonden. Probeer straat en plaats.";return}
  const punt=coordinaten(doc);
  if(!punt)throw new Error("De adresservice gaf geen geldige kaartcoördinaten terug.");
  kaart.flyTo(punt,16);
  $("#adres-status").textContent="Adres gevonden. Kies een indicatieve zone op de kaart voor een plan.";
 }catch(fout){
  $("#adres-status").textContent="Adres zoeken is mislukt. Controleer je verbinding en probeer opnieuw.";
  console.error("Adres zoeken mislukt.",fout);
 }
});
document.querySelectorAll("[name=doel],[name=groen]").forEach(e=>e.addEventListener("change",toon));
["#rolstoel","#hitte","#water"].forEach(s=>$(s).addEventListener("input",toon));
$("#plantdatum").addEventListener("change",()=>{if(gekozenLocatie)$("#plantplan").textContent=adviestekst(gekozenLocatie,filters())});
$("#zon").addEventListener("change",()=>{if(gekozenLocatie)$("#plantplan").textContent=adviestekst(gekozenLocatie,filters())});
const vandaag=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
$("#plantdatum").value=vandaag;
toon();

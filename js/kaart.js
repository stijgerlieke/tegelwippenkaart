const kaart=L.map("kaart").setView([51.9225,4.4792],12);
L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",{attribution:"© OpenStreetMap, © CARTO",maxZoom:19}).addTo(kaart);
const laag=L.layerGroup().addTo(kaart);
const $=s=>document.querySelector(s);
const kleur=s=>s>=5?"#b8274f":s>=4?"#ef4f7b":s>=3?"#f58aa7":"#fbc3d2";
function filters(){return{doelen:[...document.querySelectorAll("[name=doel]:checked")].map(e=>e.value),rol:$("#rolstoel").checked,h:+$("#hitte").value,w:+$("#water").value}}
function toon(){
 const f=filters();$("#hitteO").textContent=f.h;$("#waterO").textContent=f.w;laag.clearLayers();$("#lijst").innerHTML="";
 const res=LOCATIES.filter(l=>f.doelen.every(d=>l.geschikt.includes(d))&&(!f.rol||l.doorgang>=150)&&l.hitte>=f.h&&l.water>=f.w);
 res.forEach(l=>{
  const tekst=`<strong>${l.naam}</strong><br>${l.m2} m² te wippen · hitte ${l.hitte}/5 · water ${l.water}/5<br>Doorgang na wippen: ${l.doorgang} cm<br>Geschikt voor: ${l.geschikt.join(", ")}<br><a href="viewer.html">Bekijk in viewer</a>`;
  L.circleMarker([l.lat,l.lng],{radius:8+Math.sqrt(l.m2),color:"#1a1a1a",weight:2,fillColor:kleur(Math.max(l.hitte,l.water)),fillOpacity:.75}).bindPopup(tekst).addTo(laag);
  const b=document.createElement("button");b.innerHTML=`${l.naam}<br><small>${l.m2} m²</small>`;b.onclick=()=>kaart.flyTo([l.lat,l.lng],17);$("#lijst").append(b);
 });
 $("#aantal").textContent=res.length+" van "+LOCATIES.length+" locaties.";
}
document.querySelectorAll(".paneel input").forEach(e=>e.addEventListener("input",toon));
$("#zoek").addEventListener("submit",async e=>{
 e.preventDefault();
 try{const r=await fetch("https://api.pdok.nl/bzk/locatieserver/search/v3_1/free?rows=1&q="+encodeURIComponent($("#adres").value));
 const d=(await r.json()).response.docs[0];if(!d)return alert("Adres niet gevonden. Probeer straat en plaats.");
 const [x,y]=d.centroide_ll.replace(/[^\d. ]/g,"").trim().split(" ").map(Number);kaart.flyTo([y,x],17);}
 catch{alert("Zoeken lukt nu niet. Controleer je verbinding.")}
});
toon();

const $=s=>document.querySelector(s),doek=$("#doek"),ctx=doek.getContext("2d"),video=$("#video");
let bron=null,hoeken=null,sleep=-1,animatie=null;
const afbeeldingen={};
const bewegingToegestaan=!matchMedia("(prefers-reduced-motion: reduce)").matches;
const afbeeldingsBestanden={
 gras:"beplanting/groen-gazon-750x563.jpg",
 planten:"beplanting/Inheemse-border-NLBloeit-1024x683.jpg",
 drainage:"beplanting/28743-mob03-parking-durable.jpg"
};
Object.keys(afbeeldingsBestanden).forEach(naam=>{
 const afbeelding=new Image();
 afbeelding.onload=()=>teken();
 afbeelding.src=afbeeldingsBestanden[naam];
 afbeeldingen[naam]=afbeelding;
});

function maat(){doek.width=doek.clientWidth;doek.height=doek.clientHeight;hoeken=hoeken||[[.3,.5],[.7,.5],[.85,.85],[.15,.85]].map(([x,y])=>[x*doek.width,y*doek.height]);teken()}
function kader(){
 const xs=hoeken.map(p=>p[0]),ys=hoeken.map(p=>p[1]);
 return{x:Math.min(...xs),y:Math.min(...ys),w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)};
}
function tekenBeplanting(soort,x,y,w,h,tijd){
 const afbeelding=afbeeldingen[soort];
 if(!afbeelding||!afbeelding.complete||!afbeelding.naturalWidth)return;
 const schaal=Math.max(w/afbeelding.naturalWidth,h/afbeelding.naturalHeight);
 const breedte=afbeelding.naturalWidth*schaal,hoogte=afbeelding.naturalHeight*schaal;
 const uitwijking=Math.sin(tijd/850)*Math.min(w,h)*.006;
 ctx.drawImage(afbeelding,x+(w-breedte)/2+uitwijking,y+(h-hoogte)/2,breedte,hoogte);
}
function teken(tijd=performance.now()){
 ctx.clearRect(0,0,doek.width,doek.height);if(!hoeken)return;
 const soort=$("[name=soort]:checked").value,{x,y,w,h}=kader();
 const pad=()=>{ctx.beginPath();hoeken.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath()};
 ctx.save();pad();ctx.clip();ctx.globalAlpha=.92;
 if(afbeeldingen[soort]){
  tekenBeplanting(soort,x,y,w,h,tijd);
 }
 ctx.restore();ctx.strokeStyle="#fff";ctx.lineWidth=2;pad();ctx.stroke();
 hoeken.forEach(p=>{ctx.fillStyle="#d96f8b";ctx.beginPath();ctx.arc(p[0],p[1],11,0,7);ctx.fill();ctx.stroke()})
}
function beweeg(tijd){
 const soort=$("[name=soort]:checked").value;
 if(bewegingToegestaan&&(soort==="gras"||soort==="planten")){teken(tijd);animatie=requestAnimationFrame(beweeg)}
 else animatie=null;
}
function startBeweging(){
 if(animatie!==null){cancelAnimationFrame(animatie);animatie=null}
 const soort=$("[name=soort]:checked").value;
 if(bewegingToegestaan&&(soort==="gras"||soort==="planten"))animatie=requestAnimationFrame(beweeg);
 else teken();
}
const pos=e=>{const r=doek.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
doek.addEventListener("pointerdown",e=>{const[x,y]=pos(e);sleep=hoeken.findIndex(p=>Math.hypot(p[0]-x,p[1]-y)<24);if(sleep>=0)doek.setPointerCapture(e.pointerId)});
doek.addEventListener("pointermove",e=>{if(sleep>=0){hoeken[sleep]=pos(e);teken()}});
doek.addEventListener("pointerup",()=>sleep=-1);
document.querySelectorAll("[name=soort]").forEach(e=>e.onchange=startBeweging);addEventListener("resize",()=>{hoeken=null;maat()});
$("#start").onclick=async()=>{try{video.srcObject=await navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}});video.style.display="";$("#podium").style.background="#111";await video.play();bron=video;$("#status").textContent="Sleep de vier hoeken naar de tegels."}
 catch{$("#status").textContent="Camera niet beschikbaar. Geef toestemming of kies een foto."}};
$("#foto").onchange=e=>{const img=new Image();img.onload=()=>{video.pause();video.srcObject=null;video.style.display="none";bron=img;$("#podium").style.background=`#111 url(${img.src}) center/cover`};img.src=URL.createObjectURL(e.target.files[0])};
$("#opslaan").onclick=()=>{teken();const c=document.createElement("canvas");c.width=doek.width;c.height=doek.height;const g=c.getContext("2d");
 if(bron===video)g.drawImage(video,0,0,c.width,c.height);else if(bron){const s=Math.max(c.width/bron.width,c.height/bron.height);g.drawImage(bron,(c.width-bron.width*s)/2,(c.height-bron.height*s)/2,bron.width*s,bron.height*s)}
 g.drawImage(doek,0,0);const a=document.createElement("a");a.download="tegelwippen.png";a.href=c.toDataURL();a.click()};
maat();

const $=s=>document.querySelector(s),doek=$("#doek"),ctx=doek.getContext("2d"),video=$("#video");
let bron=null,hoeken=null,sleep=-1,tex={};
function maat(){doek.width=doek.clientWidth;doek.height=doek.clientHeight;tex={};hoeken=hoeken||[[.3,.5],[.7,.5],[.85,.85],[.15,.85]].map(([x,y])=>[x*doek.width,y*doek.height]);teken()}
function patroon(soort){
 if(tex[soort])return tex[soort];const w=doek.width,h=doek.height;
 const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d");
 g.fillStyle={gras:"#4f9d3a",planten:"#3d7a3a",drainage:"#8a8f92",bankje:"#4f9d3a"}[soort];g.fillRect(0,0,w,h);
 for(let i=0;i<w*h/40;i++){const x=Math.random()*w,y=Math.random()*h;
  if(soort==="drainage"){g.strokeStyle="#5d6366";g.strokeRect(x-x%40,y-y%40,40,40)}
  else{g.strokeStyle=`hsl(${95+Math.random()*30},55%,${30+Math.random()*25}%)`;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.random()*6-3,y-8);g.stroke();
   if(soort==="planten"&&i%25===0){g.fillStyle=["#e85d9a","#f2c230","#fff"][i%3];g.beginPath();g.arc(x,y,3,0,7);g.fill()}}}
 return tex[soort]=c}
function teken(){
 ctx.clearRect(0,0,doek.width,doek.height);if(!hoeken)return;
 const soort=document.querySelector("[name=soort]:checked").value,xs=hoeken.map(p=>p[0]),ys=hoeken.map(p=>p[1]);
 const pad=()=>{ctx.beginPath();hoeken.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath()};
 ctx.save();pad();ctx.clip();ctx.globalAlpha=.85;ctx.drawImage(patroon(soort),0,0);
 if(soort==="bankje"){const cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2,w=(Math.max(...xs)-Math.min(...xs))*.5;
  ctx.fillStyle="#7a5230";ctx.fillRect(cx-w/2,cy-w*.1,w,w*.12);ctx.fillRect(cx-w/2,cy-w*.3,w,w*.1);ctx.fillStyle="#3b2a18";ctx.fillRect(cx-w/2,cy+w*.02,w*.06,w*.15);ctx.fillRect(cx+w/2-w*.06,cy+w*.02,w*.06,w*.15)}
 ctx.restore();ctx.strokeStyle="#fff";ctx.lineWidth=2;pad();ctx.stroke();
 hoeken.forEach(p=>{ctx.fillStyle="#ef4f7b";ctx.beginPath();ctx.arc(p[0],p[1],11,0,7);ctx.fill();ctx.stroke()})}
const pos=e=>{const r=doek.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
doek.addEventListener("pointerdown",e=>{const[x,y]=pos(e);sleep=hoeken.findIndex(p=>Math.hypot(p[0]-x,p[1]-y)<24);if(sleep>=0)doek.setPointerCapture(e.pointerId)});
doek.addEventListener("pointermove",e=>{if(sleep>=0){hoeken[sleep]=pos(e);teken()}});
doek.addEventListener("pointerup",()=>sleep=-1);
document.querySelectorAll("[name=soort]").forEach(e=>e.onchange=teken);addEventListener("resize",()=>{hoeken=null;maat()});
$("#start").onclick=async()=>{try{video.srcObject=await navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}});video.style.display="";$("#podium").style.background="#111";await video.play();bron=video;$("#status").textContent="Sleep de vier hoeken naar de tegels."}
 catch{$("#status").textContent="Camera niet beschikbaar. Geef toestemming of kies een foto."}};
$("#foto").onchange=e=>{const img=new Image();img.onload=()=>{video.pause();video.srcObject=null;video.style.display="none";bron=img;$("#podium").style.background=`#111 url(${img.src}) center/cover`};img.src=URL.createObjectURL(e.target.files[0])};
$("#opslaan").onclick=()=>{const c=document.createElement("canvas");c.width=doek.width;c.height=doek.height;const g=c.getContext("2d");
 if(bron===video)g.drawImage(video,0,0,c.width,c.height);else if(bron){const s=Math.max(c.width/bron.width,c.height/bron.height);g.drawImage(bron,(c.width-bron.width*s)/2,(c.height-bron.height*s)/2,bron.width*s,bron.height*s)}
 g.drawImage(doek,0,0);const a=document.createElement("a");a.download="tegelwippen.png";a.href=c.toDataURL();a.click()};
maat();

const $ = (s) => document.querySelector(s);
const tabs = ["jogar","salas","profile","accounts","settings"];
function showTab(name){
  tabs.forEach(t=>$("#tab-"+t).classList.toggle("hidden",t!==name));
  document.querySelectorAll("[data-tab]").forEach(b=>b.classList.toggle("active",b.classList.contains("nav-item")&&b.dataset.tab===name));
}
document.querySelectorAll(".nav-item").forEach(b=>b.addEventListener("click",()=>showTab(b.dataset.tab)));
document.querySelectorAll(".profile-chip,.account-pill").forEach(b=>b.addEventListener("click",()=>showTab(b.dataset.tab)));
let toastTimer;
function toast(msg){const el=$("#toast");el.textContent=msg;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2300)}
$("#closeNotice").addEventListener("click",()=>$(".notice-card").remove());
function refresh(){toast("As salas serão carregadas quando o servidor estiver integrado.");}
$("#refreshRooms").addEventListener("click",refresh);$("#refreshText").addEventListener("click",refresh);
$("#playButton").addEventListener("click",()=>toast("Escolha uma sala disponível para entrar."));
$("#saveName").addEventListener("click",()=>{const n=$("#nameInput").value.trim();if(!n){toast("Digite um nome primeiro.");return;}$("#playerName").textContent=n;toast("Nome salvo nesta prévia.");});
function setToggle(el){el.classList.toggle("active");el.setAttribute("aria-pressed",el.classList.contains("active")?"true":"false");}
$("#soundSetting").addEventListener("click",()=>setToggle($("#soundSetting")));
$("#notifySetting").addEventListener("click",()=>setToggle($("#notifySetting")));
$("#soundToggle").addEventListener("click",()=>{setToggle($("#soundSetting"));toast("Preferência de som atualizada.");});

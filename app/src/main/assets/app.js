const $ = (s) => document.querySelector(s);
const tabs = ["jogar","salas","profile","accounts","settings"];
function showTab(name){
  tabs.forEach(t=>$("#tab-"+t).classList.toggle("hidden",t!==name));
  document.querySelectorAll("[data-tab]").forEach(b=>b.classList.toggle("active",b.classList.contains("nav-item")&&b.dataset.tab===name));
}
document.querySelectorAll(".nav-item").forEach(b=>b.addEventListener("click",()=>showTab(b.dataset.tab)));
document.querySelectorAll(".profile-chip,.account-pill").forEach(b=>b.addEventListener("click",()=>showTab(b.dataset.tab)));
let toastTimer;
function toast(msg){const el=$("#toast");el.textContent=msg;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2100)}
$("#closeNotice").addEventListener("click",()=>$(".notice-card").remove());
function refresh(){toast("Ainda não há convite liberado por EoUser.");}
$("#refreshRooms").addEventListener("click",refresh);$("#refreshText").addEventListener("click",refresh);
$("#playButton").addEventListener("click",()=>toast("Você será avisado quando EoUser liberar uma partida."));
$("#saveName").addEventListener("click",()=>{const n=$("#nameInput").value.trim();if(!n){toast("Digite um nome primeiro.");return;}$("#playerName").textContent=n;toast("Nome salvo nesta prévia.");});
function setToggle(el,on){el.classList.toggle("active",on);el.setAttribute("aria-pressed",on?"true":"false");}
$("#soundSetting").addEventListener("click",()=>setToggle($("#soundSetting"),!$("#soundSetting").classList.contains("active")));
$("#notifySetting").addEventListener("click",()=>{
  const toggle=$("#notifySetting");
  if(toggle.classList.contains("active")){setToggle(toggle,false);toast("Notificações desativadas neste app.");return;}
  if(window.EoUserAndroid && typeof window.EoUserAndroid.requestNotificationPermission==="function"){
    toast("Aguardando permissão do Android…");
    window.EoUserAndroid.requestNotificationPermission();
  } else {
    toast("A permissão precisa ser solicitada no aplicativo Android.");
  }
});
window.onNotificationPermissionResult=function(granted){
  setToggle($("#notifySetting"),!!granted);
  toast(granted?"Permissão de notificações concedida!":"Permissão negada. Notificações desativadas.");
};
$("#soundToggle").addEventListener("click",()=>{const el=$("#soundSetting");setToggle(el,!el.classList.contains("active"));toast("Preferência de som atualizada.");});

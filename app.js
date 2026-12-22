// Nur in der Handy-App: ohne Internet spielen und Hinweis zum Installieren
{
  if('serviceWorker' in navigator) navigator.serviceWorker.register('dienst.js').catch(()=>{});
  navigator.storage?.persist?.().catch?.(()=>{});
  const alsApp=matchMedia('(display-mode:standalone)').matches||navigator.standalone, f=document.getElementById('installieren'), k=f.querySelector('button'), p=f.querySelector('p');
  const apfel=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  let frage=null;
  if(!alsApp&&apfel){ p.textContent='Als App aufs iPhone: unten auf „Teilen“ tippen, dann auf „Zum Home-Bildschirm“.'; k.hidden=true; f.hidden=false; }
  if(!apfel) addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); frage=e; p.textContent='Mürbow gibt es auch als App auf deinem Startbildschirm.'; k.hidden=false; f.hidden=false; });
  k.addEventListener('click',async()=>{ if(!frage) return; frage.prompt(); await frage.userChoice; frage=null; f.hidden=true; });
  addEventListener('appinstalled',()=>{ f.hidden=true; });
}

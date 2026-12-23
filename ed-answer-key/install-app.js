/* Dedicated Ed Answer Key installation, with native prompts only where available. */
(() => {
  'use strict';
  let pendingPrompt = null, installed = false;
  const mode = window.matchMedia('(display-mode: standalone)');
  const isInstalled = () => installed || mode.matches || navigator.standalone === true;
  const hideCard = () => {
    const card=document.getElementById('eakInstallCard');
    if(card) card.hidden=isInstalled();
  };
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    pendingPrompt=event;
    hideCard();
  });
  window.addEventListener('appinstalled', () => {
    installed=true; pendingPrompt=null; hideCard();
    const d=document.getElementById('eakInstallDialog'); if(d?.open) d.close();
  });
  mode.addEventListener?.('change',hideCard);
  const ready=() => {
    const button=document.getElementById('eakInstallButton');
    const dialog=document.getElementById('eakInstallDialog');
    const steps=document.getElementById('eakInstallSteps');
    const status=document.getElementById('eakInstallStatus');
    if(!button||!dialog||!steps) return;
    const ua=navigator.userAgent;
    const ios=/iPhone|iPad|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
    const android=/Android/i.test(ua);
    const iosSteps='<strong>On iPhone or iPad</strong><ol><li>Open this page in Safari.</li><li>Tap Share (the square with an upward arrow).</li><li>Tap Add to Home Screen, enable Open as Web App if offered, then Add.</li></ol>';
    const androidSteps='<strong>On Android</strong><ol><li>Open this page in Chrome.</li><li>Tap the three-dot browser menu.</li><li>Choose Install app or Add to Home screen, then confirm.</li></ol>';
    const desktopSteps='<strong>On your computer</strong><ol><li>In a supported browser, choose Install app from the address bar or browser menu.</li><li>To install on your phone, open this page there.</li></ol>';
    const guide=() => {
      steps.innerHTML=ios?iosSteps:android?androidSteps:desktopSteps+'<details><summary>iPhone / iPad</summary>'+iosSteps+'</details><details><summary>Android</summary>'+androidSteps+'</details>';
      status.textContent='If you opened the QR code inside another app, first open the page in your usual browser.';
      dialog.showModal();
    };
    button.addEventListener('click',async () => {
      if(isInstalled()) return;
      if(pendingPrompt){
        const prompt=pendingPrompt; pendingPrompt=null;
        try { await prompt.prompt(); const result=await prompt.userChoice;
          if(result.outcome==='accepted'){installed=true;hideCard();return;}
          return;
        } catch (_) { guide(); }
      } else guide();
    });
    document.getElementById('eakInstallClose')?.addEventListener('click',()=>dialog.close());
    document.getElementById('eakInstallDone')?.addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
    document.getElementById('eakInstallCopy')?.addEventListener('click',async()=>{
      try { await navigator.clipboard.writeText(new URL('./',location.href).href);status.textContent='Page link copied.';}
      catch (_) { status.textContent='Copy the address from your browser and open it on your phone.';}
    });
    hideCard();
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready); else ready();
  if('serviceWorker' in navigator){
    window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{}));
  }
})();

// Puts the practice app on a phone's home screen and gets it ready to work without a connection.
// Used by /app/ and /app/es/. The saved copies are handed out by sw.js.
(function(){
'use strict';
var es=document.documentElement.lang.slice(0,2)==='es';
var SHARE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M8 6.5L12 3l4 3.5M8 10H6v11h12V10h-2"/></svg>';
var T=es?{
  saving:'Guardando los sonidos para usarla sin wifi…',ready:'Lista. Ya funciona sin wifi.',later:'Terminaremos de guardar los sonidos la próxima vez que tengas conexión.',
  offline:'Esa página necesita internet. Las prácticas de aquí funcionan sin conexión.',
  ios:['Toca Compartir '+SHARE+'. Si no lo ves, toca los tres puntos junto a la dirección y luego Compartir.','Baja y toca <b>Agregar a Inicio</b>.','Si aparece <b>Abrir como app web</b>, déjalo activado. Toca <b>Agregar</b>.'],
  calm:'Solo agrega un ícono que abre esta página de teachkidsmeditation.com. No pide registro ni pago, y puedes borrarlo cuando quieras.',
  iosAside:'¿Llegaste desde Pinterest, Instagram u otra app? Abre primero esta página en Safari.',
  android:['Toca el menú del navegador, los tres puntos de arriba.','Toca <b>Agregar a la pantalla principal</b> o <b>Instalar app</b>.'],
  desk:['En tu teléfono, abre <b>teachkidsmeditation.com/app/es</b>.','Toca <b>Agregarla a mi teléfono</b> y sigue los pasos.'],
  deskBtn:'Instalarla en esta computadora'
}:{
  saving:'Saving the sounds so this works without wifi…',ready:'All set. This works without wifi now.',later:"We'll finish saving the sounds next time you're online.",
  offline:'That page needs the internet. The practices here work without it.',
  ios:['Tap Share '+SHARE+'. If you don\'t see it, tap the three dots by the address, then Share.','Scroll down and tap <b>Add to Home Screen</b>.','If you see <b>Open as Web App</b>, leave it on. Tap <b>Add</b>.'],
  calm:'All this does is add an icon that opens this page from teachkidsmeditation.com. There\'s no sign-up and nothing to pay, and you can delete it anytime.',
  iosAside:'Did you get here from Pinterest, Instagram or another app? Open this page in Safari first.',
  android:['Tap the browser menu, the three dots at the top.','Tap <b>Add to Home screen</b> or <b>Install app</b>.'],
  desk:['On your phone, open <b>teachkidsmeditation.com/app</b>.','Tap <b>Add it to my phone</b> and follow the steps.'],
  deskBtn:'Install it on this computer'
};
var $=function(id){return document.getElementById(id);};
var ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),android=/Android/.test(ua);
var installed=navigator.standalone===true||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches);

/* ---------- working without a connection ---------- */
var SOUNDS='tkm-app-sounds-1'; // same name as in sw.js
var LIST=['rain-window','rain-drops','rain-puddles','ocean-night','ocean-bubbles','ocean-pebbles','wind-garden','wind-field','wind-grass','birds-morning'].map(function(n){return '/app/sounds/'+n+'.mp3';});
var worker='serviceWorker' in navigator&&window.caches?navigator.serviceWorker.register('/app/sw.js',{scope:'/app/',updateViaCache:'none'}).then(function(){return navigator.serviceWorker.ready;}):Promise.reject();
worker.catch(function(){});
var busy=false;
function saveSounds(){
  if(busy)return;busy=true;var line=$('ready');
  worker.then(function(){return caches.open(SOUNDS);}).then(function(c){
    return Promise.all(LIST.map(function(u){return c.match(u);})).then(function(hits){
      var todo=LIST.filter(function(u,i){return !hits[i];});if(!todo.length)return;
      line.textContent=T.saving;line.hidden=false;
      return todo.reduce(function(p,u){return p.then(function(){return c.add(u);});},Promise.resolve())
        .then(function(){line.textContent=T.ready;setTimeout(function(){line.hidden=true;},8000);},function(){line.textContent=T.later;});
    });
  }).catch(function(){}).then(function(){busy=false;});
}
if(installed){
  if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){});
  saveSounds();window.addEventListener('online',saveSounds);
}

/* ---------- links out to the rest of the site, when there is no connection ---------- */
var toast=null,hide=0;
document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('a[href]');
  if(!a||navigator.onLine!==false||!/^http/.test(a.protocol)||a.pathname.indexOf('/app/')===0)return;
  e.preventDefault();
  if(!toast){toast=document.createElement('div');toast.className='toast';toast.setAttribute('role','status');document.body.appendChild(toast);}
  toast.hidden=false;toast.textContent=T.offline;clearTimeout(hide);hide=setTimeout(function(){toast.hidden=true;},5000);
});

/* ---------- the "put it on your phone" box ---------- */
var box=$('get'),btn=$('getgo'),ask=null,label=btn.textContent;
if(installed)return;
box.hidden=false;$('jump').hidden=false;
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();ask=e;if(!android)btn.textContent=T.deskBtn;});
window.addEventListener('appinstalled',function(){box.hidden=true;$('jump').hidden=true;saveSounds();});
btn.addEventListener('click',function(){
  if(ask){var p=ask;ask=null;btn.textContent=label;p.prompt();return;}
  var kind=ios?'ios':android?'android':'desk',ol=document.createElement('ol');
  ol.tabIndex=-1;ol.innerHTML=T[kind].map(function(s){return '<li>'+s+'</li>';}).join('');box.appendChild(ol);
  (ios?[T.calm,T.iosAside]:[T.calm]).forEach(function(s){var n=document.createElement('p');n.className='aside';n.textContent=s;box.appendChild(n);});
  btn.hidden=true;ol.focus();
});
})();

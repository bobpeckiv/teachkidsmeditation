// The "send this to a teacher friend" button. On a phone or tablet it opens the usual share menu.
// Anywhere else it opens a small window with a note to email or copy.
// Nothing is sent to us: the note goes out through the visitor's own apps.
//
// <button type="button" class="tkm-share" hidden data-url="/timers/" data-title="..." data-text="...">Label</button>
// data-keep-hash adds whatever comes after the # in the address, so a timer link opens to the timer they picked.
(function(){
'use strict';
var es=document.documentElement.lang.slice(0,2)==='es';
var T=es?{
  head:'Envíaselo a otro docente',counselor:'Envíaselo a otro consejero',lead:'Aquí va una nota para empezar. Cámbiala como quieras.',label:'Tu nota',
  email:'Enviar por correo',note:'Copiar la nota',link:'Copiar solo el enlace',copied:'Copiado. Ya lo puedes pegar.',manual:'No se pudo copiar. Selecciona el texto y cópialo.',
  priv:'Sale desde tu propio correo o tus aplicaciones. No vemos a quién se lo envías ni lo que escribes.',close:'Cerrar'
}:{
  head:'Send this to a teacher friend',counselor:'Send this to a counselor friend',lead:"Here's a note to start with. Change it however you like.",label:'Your note',
  email:'Email it',note:'Copy the note',link:'Copy just the link',copied:'Copied. Paste it anywhere.',manual:"That didn't copy. Select the text and copy it yourself.",
  priv:"It goes out from your own email or apps. We don't see who you send it to or what you write.",close:'Close'
};
var css=document.createElement('style');
css.textContent=
'.tkm-share{display:inline-flex;align-items:center;gap:10px;padding:14px 24px;border:2px solid #1d2433;border-radius:999px;background:transparent;color:#1d2433;font:700 16px/1.6 Figtree,"Helvetica Neue",Helvetica,Arial,sans-serif;text-align:left;cursor:pointer;transition:transform .15s}'+
'.tkm-share[hidden]{display:none}.tkm-share:hover{transform:translateY(-2px)}.tkm-share svg{width:19px;height:19px;flex:none}'+
'.tkm-share:focus-visible,.tkm-sheet button:focus-visible,.tkm-sheet a:focus-visible,.tkm-sheet textarea:focus-visible{outline:3px solid #2f6fb0;outline-offset:3px}'+
'.tkm-sheet{margin:auto;width:min(520px,calc(100vw - 32px));max-height:calc(100vh - 32px);overflow:auto;border:0;border-radius:26px;padding:30px;background:#fffdf8;color:#1d2433;font:500 16px/1.5 Figtree,"Helvetica Neue",Helvetica,Arial,sans-serif;box-shadow:0 24px 70px rgba(29,36,51,.28)}'+
'.tkm-sheet::backdrop{background:rgba(29,36,51,.45)}'+
'.tkm-sheet h2{font-size:26px;line-height:1.15;letter-spacing:-.025em;font-weight:800;margin:0 44px 8px 0}'+
'.tkm-sheet p{margin:0;color:#4a5468}'+
'.tkm-sheet textarea{display:block;width:100%;box-sizing:border-box;min-height:190px;margin:16px 0;padding:14px 16px;border:1.5px solid #767d8b;border-radius:16px;background:#fff;color:#1d2433;font:400 16px/1.5 Literata,Georgia,serif;resize:vertical}'+
'.tkm-acts{display:flex;flex-wrap:wrap;gap:10px}'+
'.tkm-acts a,.tkm-acts button{padding:11px 18px;border:2px solid #1d2433;border-radius:999px;background:transparent;color:#1d2433;font:700 15px/1.4 Figtree,"Helvetica Neue",Helvetica,Arial,sans-serif;text-decoration:none;cursor:pointer}'+
'.tkm-acts a{background:#1d2433;color:#fffdf8}'+
'.tkm-sheet .tkm-said{min-height:1.5em;margin:12px 0 4px;font-weight:700;color:#1d2433}'+
'.tkm-sheet .tkm-priv{font-size:14px}'+
'.tkm-x{position:absolute;top:18px;right:18px;width:44px;height:44px;border:0;border-radius:50%;background:#f5f2ea;color:#1d2433;display:grid;place-items:center;cursor:pointer}.tkm-x svg{width:18px;height:18px}'+
'@media(max-width:480px){.tkm-sheet{padding:24px 20px}.tkm-acts a,.tkm-acts button{flex:1 1 100%;text-align:center}}'+
'@media(prefers-reduced-motion:reduce){.tkm-share{transition:none}.tkm-share:hover{transform:none}}';
document.head.appendChild(css);
var PLANE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/></svg>';
var box=null,ui={},item=null;

function details(b){
  var url='https://teachkidsmeditation.com'+b.getAttribute('data-url');
  if(b.hasAttribute('data-keep-hash'))url+=location.hash;
  return {url:url,title:b.getAttribute('data-title'),text:b.getAttribute('data-text'),head:b.hasAttribute('data-counselor')?T.counselor:T.head};
}
function build(){
  box=document.createElement('dialog');box.className='tkm-sheet';box.setAttribute('aria-labelledby','tkm-h');
  box.innerHTML='<button type="button" class="tkm-x"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button><h2 id="tkm-h"></h2><p class="tkm-lead"></p><textarea></textarea><div class="tkm-acts"><a></a><button type="button"></button><button type="button"></button></div><p class="tkm-said" role="status"></p><p class="tkm-priv"></p>';
  var q=function(s){return box.querySelector(s);},b=box.querySelectorAll('.tkm-acts button');
  ui={x:q('.tkm-x'),h:q('h2'),note:q('textarea'),mail:q('.tkm-acts a'),copy:b[0],link:b[1],said:q('.tkm-said')};
  ui.x.setAttribute('aria-label',T.close);q('.tkm-lead').textContent=T.lead;q('.tkm-priv').textContent=T.priv;ui.note.setAttribute('aria-label',T.label);
  ui.mail.textContent=T.email;ui.copy.textContent=T.note;ui.link.textContent=T.link;
  ui.x.addEventListener('click',function(){box.close();});
  box.addEventListener('click',function(e){if(e.target!==box)return;var r=box.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)box.close();});
  ui.note.addEventListener('input',mail);
  ui.copy.addEventListener('click',function(){copy(ui.note.value);});
  ui.link.addEventListener('click',function(){copy(item.url);});
  document.body.appendChild(box);
}
function mailto(note){return 'mailto:?subject='+encodeURIComponent(item.title)+'&body='+encodeURIComponent(note.replace(/\r?\n/g,'\r\n'));}
function mail(){ui.mail.href=mailto(ui.note.value);}
function copy(s){
  ui.said.textContent='';
  var ok=function(){ui.said.textContent=T.copied;},no=function(){ui.said.textContent=T.manual;ui.note.focus();ui.note.select();};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(s).then(ok,no);else no();
}
function sheet(){
  var note=item.text+'\n\n'+item.url;
  if(!window.HTMLDialogElement){location.href=mailto(note);return;}
  if(!box)build();
  ui.h.textContent=item.head;ui.note.value=note;ui.said.textContent='';mail();box.showModal();ui.mail.focus();
}
var touch=window.matchMedia&&matchMedia('(pointer:coarse)').matches;
[].forEach.call(document.querySelectorAll('.tkm-share'),function(b){
  b.insertAdjacentHTML('afterbegin',PLANE);b.hidden=false;
  if(b.nextElementSibling&&b.nextElementSibling.hidden)b.nextElementSibling.hidden=false; // the hint beside the timers' button
  b.addEventListener('click',function(){
    item=details(b);
    if(!touch||!navigator.share){sheet();return;}
    // closing the share menu is not an error, so only a menu that wouldn't open falls back to the note
    navigator.share({title:item.title,text:item.text,url:item.url}).catch(function(e){if(!e||e.name!=='AbortError')sheet();});
  });
});
})();

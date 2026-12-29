// Counts page visits and a few kinds of clicks with Umami, so we can see what people find useful:
// free downloads, practices and timers started, taps through to the shops, and a few more below.
// There are no cookies and no names. Visitors whose browser asks not to be tracked are left out.
// The privacy page describes all of this, so if this file starts counting something new, change that page too.
//
// Links are counted by where they go, so new pages only need this file. Other scripts can call
// window.tkmCount('What happened', {detail: 'value'}).
(function(){
'use strict';
window.tkmCount=function(){};
if(location.hostname!=='teachkidsmeditation.com'||navigator.doNotTrack==='1'||navigator.globalPrivacyControl)return;

var waiting=[],state='';
function load(){
  if(state)return;state='loading';
  var s=document.createElement('script');s.async=true;s.src='https://cloud.umami.is/script.js';
  s.setAttribute('data-website-id','c554c8bc-1685-49c0-8c7d-7d88f7d7b36a');
  s.setAttribute('data-exclude-hash','true');      // picking a timer changes the address, and that isn't a new visit
  s.setAttribute('data-salt-rotation','daily');    // visitors can't be matched from one day to the next
  s.setAttribute('data-before-send','tkmTidy');
  s.onload=function(){state='ready';waiting.splice(0).forEach(function(w){send(w[0],w[1]);});};
  s.onerror=function(){state='';s.remove();};      // no connection, or blocked
  document.head.appendChild(s);
}
// Addresses keep only the utm_ labels we put on our own links. Anything else after the ? is dropped,
// because the email service can add a subscriber's number there.
function tidy(url){
  if(!url)return url;
  try{
    var u=new URL(url,location.href),keep=new URLSearchParams();
    if(u.origin===location.origin)u.searchParams.forEach(function(v,k){if(/^utm_/.test(k))keep.append(k,v);});
    var q=keep.toString();
    return (u.origin===location.origin?'':u.origin)+u.pathname+(q?'?'+q:'');
  }catch(e){return '';}
}
window.tkmTidy=function(type,p){
  if(p){p.url=tidy(p.url);p.referrer=tidy(p.referrer);}
  return p;
};
function send(name,data){try{var r=window.umami.track(name,data);if(r&&r.catch)r.catch(function(){});}catch(e){}}
window.tkmCount=function(name,data){
  data=data||{};data.language=document.documentElement.lang.slice(0,2)==='es'?'Spanish':'English';
  if(state==='ready')send(name,data);
  else{if(waiting.length<20)waiting.push([name,data]);load();}
};

var SHOPS=[[/\.gumroad\.com$/,'Gumroad'],[/(^|\.)payhip\.com$/,'Payhip'],[/(^|\.)etsy\.com$/,'Etsy'],[/(^|\.)teacherspayteachers\.com$/,'TPT'],
  [/^shop\.teachkidsmeditation\.com$/,'Poster shop'],[/(^|\.)lulu\.com$/,'Lulu'],[/(^|\.)(amazon\.com|amzn\.to)$/,'Amazon']];
function clicked(e){
  if(e.type==='auxclick'&&e.button!==1)return;
  var a=e.target.closest&&e.target.closest('a[href]');if(!a||!/^https?:$/.test(a.protocol))return;
  var host=a.hostname,path=a.pathname;
  if(/^(www\.)?teachkidsmeditation\.com$/.test(host)){
    if(path.indexOf('/downloads/')===0)tkmCount('Free download',{file:decodeURIComponent(path.split('/').pop())});
    return;
  }
  for(var i=0;i<SHOPS.length;i++)if(SHOPS[i][0].test(host)){tkmCount('Shop: '+SHOPS[i][1],{link:host+path+search(a)});return;}
  if(/(^|\.)(youtube\.com|youtu\.be)$/.test(host))tkmCount('YouTube link',{link:path+search(a)});
}
// the part of a shop or video address that says which thing it is, such as an Amazon search or a video
function search(a){var m=/[?&]([kv]=[^&]*)/.exec(a.search);return m?'?'+m[1]:'';}
document.addEventListener('click',clicked,true);
document.addEventListener('auxclick',clicked,true);
document.addEventListener('submit',function(e){if(/(^|\/\/)app\.kit\.com\//.test(e.target.getAttribute('action')||''))tkmCount('Email signup sent');},true);
window.addEventListener('appinstalled',function(){tkmCount('App installed');});
window.addEventListener('online',load);
load();
})();

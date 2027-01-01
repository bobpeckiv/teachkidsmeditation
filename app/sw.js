// Lets the practice app open and play without a connection. It only looks after pages under /app/.
//
// Pages and scripts come from the internet first, so changes to the site show up right away,
// and from the saved copy when there is no connection or it is very slow.
// Sounds, fonts and icons come from the saved copy first. If one of those files changes but keeps
// its name, raise the number in FILES or SOUNDS so that phones fetch it again.
// SOUNDS is also named in install.js, which saves all the sounds once the app is on a home screen.
'use strict';
var FILES='tkm-app-files-1',SOUNDS='tkm-app-sounds-1';
var KEEP=['/app/','/app/es/','/share.js','/count.js','/app/install.js','/app/art.js','/app/app.webmanifest','/app/es/app.webmanifest',
  '/app/fonts/figtree.woff2','/app/fonts/literata.woff2','/app/icons/icon-192.png','/app/icons/icon-512.png'];

self.addEventListener('install',function(e){
  e.waitUntil(caches.open(FILES).then(function(c){return c.addAll(KEEP.map(function(u){return new Request(u,{cache:'reload'});}));}).then(function(){return self.skipWaiting();}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k.indexOf('tkm-app-')===0&&k!==FILES&&k!==SOUNDS;}).map(function(k){return caches.delete(k);}));
  }).then(function(){return self.clients.claim();}));
});

function save(e,cache,key,r){
  if(r.ok&&r.status===200&&!r.redirected){var copy=r.clone();e.waitUntil(caches.open(cache).then(function(c){return c.put(key,copy);}).catch(function(){}));}
  return r;
}
function savedFirst(e,cache,key){
  return caches.open(cache).then(function(c){return c.match(key);}).then(function(hit){
    return hit||fetch(e.request).then(function(r){return save(e,cache,key,r);});
  });
}
function netFirst(e,key){
  var net=fetch(e.request).then(function(r){return save(e,FILES,key,r);});
  var slow=new Promise(function(ok){setTimeout(ok,2500);}).then(function(){return caches.match(key);}).then(function(hit){return hit||net;});
  return Promise.race([net,slow]).catch(function(err){return caches.match(key).then(function(hit){if(hit)return hit;throw err;});});
}

self.addEventListener('fetch',function(e){
  var u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  var p=u.pathname.replace(/index\.html$/,'');
  if(/^\/app\/sounds\/.+\.mp3$/.test(p))e.respondWith(savedFirst(e,SOUNDS,p));
  else if(/^\/app\/(fonts|icons)\//.test(p))e.respondWith(savedFirst(e,FILES,p));
  else if(KEEP.indexOf(p)>=0)e.respondWith(netFirst(e,p));
});

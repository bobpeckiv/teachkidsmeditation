// The Moment to Arrive timers: a rainy sky that clears a little with every slow breath,
// and three quiet ones without the breathing, drawn in weather.js.
// Draws the picture on a canvas and makes the bells in the browser, so there is no video to load.
// The rain, birds and wind are 40 second recordings (Freesound, CC0; see app/sounds/SOURCES.md) that play on a loop.
(function(){
'use strict';
var stage=document.getElementById('stage'),cv=document.getElementById('sky'),X=cv.getContext('2d');
var startBtn=document.getElementById('start'),bar=document.getElementById('bar'),pauseBtn=document.getElementById('pause'),againBtn=document.getElementById('again'),soundBtn=document.getElementById('sound'),fullBtn=document.getElementById('full'),said=document.getElementById('said');
var picks=[].slice.call(document.querySelectorAll('.pick')),kinds=[].slice.call(document.querySelectorAll('.kind')),jumps=[].slice.call(document.querySelectorAll('[data-jump]'));

/* ---------- timing ---------- */
var W=1920,H=1080,INTRO=7,OUTRO=10,IN=4,OUT=6,CYC=IN+OUT;
var WORDS=['','One quiet minute','Two quiet minutes','Three quiet minutes','Four quiet minutes','Five quiet minutes'];
var FLOWERS=[0,6,6,6,4,5];
var NUMBER={2:'Two',5:'Five',10:'Ten',15:'Fifteen',20:'Twenty'};
var SETS={rain:[1,2,3,4,5],cleanup:[2,5,10],reading:[2,5,10,15,20],test:[2,5,10,15,20]},FIRST={rain:1,cleanup:5,reading:10,test:10};
var LOOK='rain',MIN=1,LEN=60,TOTAL=77;
var state='ready',t0=0,at=0,frame=0; // at: seconds played when paused

/* ---------- drawing ---------- */
var INK='#1d2433',PAPER='#fffdf8';
var clamp=function(v,a,b){return Math.max(a===undefined?0:a,Math.min(b===undefined?1:b,v))},lerp=function(a,b,t){return a+(b-a)*t},ease=function(t){t=clamp(t);return t*t*(3-2*t)},sine=function(t){return .5-.5*Math.cos(Math.PI*clamp(t))};
var hex=function(h){return [1,3,5].map(function(i){return parseInt(h.slice(i,i+2),16)})};
var mix=function(a,b,t){var x=hex(a),y=hex(b);return 'rgb('+x.map(function(v,i){return Math.round(lerp(v,y[i],t))}).join()+')'};
var rnd=function(i){var s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)};
var PUFFS=[[-.98,.1,.4],[-.5,-.2,.52],[.14,-.36,.64],[.74,-.08,.48],[1.12,.14,.36]];
function cloudPath(s,x,y,t){
  var p=new Path2D();p.rect(x-.98*s,y,2.1*s,.5*s);
  PUFFS.forEach(function(q,i){var r=q[2]*s*(i===0||i===4?1:1+.035*Math.sin(t*.9+i*1.9));p.moveTo(x+q[0]*s+r,y+q[1]*s);p.arc(x+q[0]*s,y+q[1]*s,r,0,Math.PI*2)});
  return p;
}
function cloud(x,y,s,top,shade,a,t){
  if(a<=0||s<=1)return;var p=cloudPath(s,x,y,t);X.save();X.globalAlpha=a;X.fillStyle=shade;X.fill(p);X.clip(p);X.fillStyle=top;X.fill(cloudPath(s,x-s*.07,y-s*.13,t));X.restore();
}
function circ(x,y,r,c){X.fillStyle=c;X.beginPath();X.arc(x,y,r,0,Math.PI*2);X.fill()}
// the gray clouds: x, y, size, when each one leaves (share of the timer), which way it goes
var BLANKET=[[180,150,250,.50,-1],[620,70,300,.34,-1],[1120,90,310,.60,1],[1640,130,290,.42,1],[380,360,210,.18,-1],[1500,380,230,.10,1],[930,250,240,.26,1],[60,430,190,.02,-1],[1880,330,220,.24,1]];
function hillY(x,near){return near?858+34*Math.sin(x/360+.4):800+44*Math.sin(x/300+2.4)}
function hill(near,c){X.fillStyle=c;X.beginPath();X.moveTo(0,H);for(var x=0;x<=W;x+=24)X.lineTo(x,hillY(x,near));X.lineTo(W,H);X.fill()}
function scene(k,t){ // k is how clear the sky is, 0 to 1
  var g=X.createLinearGradient(0,0,0,880);
  g.addColorStop(0,mix('#a3aebf','#8dcbea',k));g.addColorStop(.6,mix('#bcc4d0','#c6e6f1',k));g.addColorStop(1,mix('#cfd3da','#fdf0cd',k));
  X.globalAlpha=1;X.fillStyle=g;X.fillRect(0,0,W,H);
  var s=ease((k-.3)/.7),sy=lerp(1010,430,s),sx=lerp(300,350,s);
  [[2.5,'255,246,205',.3],[1.95,'253,240,190',.45],[1.45,'251,226,160',.6]].forEach(function(r){circ(sx,sy,112*r[0],'rgba('+r[1]+','+r[2]*s+')')});
  circ(sx,sy,112,mix('#e6dcc0','#f9d976',s));
  BLANKET.forEach(function(b,i){var o=ease((k-b[3])/.36);cloud(b[0]+b[4]*o*620+14*Math.sin(t*.12+i*2),b[1],b[2],mix('#b6bfcd','#ffffff',k*.9),mix('#adb7c6','#dbe6f3',k*.9),(1-o)*.92,t*.5+i)});
  var a=.62*(1-ease(k/.5));
  if(a>.01){X.strokeStyle='rgba(236,242,248,'+a+')';X.lineWidth=5;X.lineCap='round';X.beginPath();
    for(var i=0;i<90;i++){if(rnd(i+500)<k*1.6)continue;var y=((rnd(i)*1100+t*(250+90*rnd(i+90)))%1100)-60,x=rnd(i+40)*2050-60-y*.09;if(y>hillY(clamp(x,0,W),0)+12)continue;X.moveTo(x,y);X.lineTo(x-3,y+30)}
    X.stroke()}
  hill(0,mix('#a9bfb8','#c4e9d0',k));hill(1,mix('#8fb5a6','#a3dabd',k));
}
var COLS=['#fbe9a6','#f8c9a8','#cfc8ee',PAPER,'#fbe9a6','#f8c9a8'];
function flower(x,y,b,col){
  var leaf='#5fae8a',h=42+50*b,i,a,r=9+27*b;X.strokeStyle=leaf;X.lineWidth=8;X.lineCap='round';X.beginPath();X.moveTo(x,y);X.lineTo(x,y-h);X.stroke();
  X.fillStyle=leaf;[-1,1].forEach(function(s){X.beginPath();X.ellipse(x+s*19,y-17,20,9,-s*.55,0,Math.PI*2);X.fill()});
  if(b<.02){X.fillStyle=col;X.beginPath();X.ellipse(x,y-h-4,11,15,0,0,Math.PI*2);X.fill();return}
  for(i=0;i<8;i++){a=i*Math.PI/4+(1-b);circ(x+Math.cos(a)*r*.78,y-h+Math.sin(a)*r*.78,6+11*b,col)}
  circ(x,y-h,5+13*b,col===PAPER?'#fbe9a6':PAPER);circ(x,y-h,2+5*b,INK);
}
var HEAD="Figtree,'Helvetica Neue',Arial,sans-serif",BODY='Literata,Georgia,serif';
function text(s,y,size,a,serif){if(a<=0)return;X.globalAlpha=a;X.fillStyle=INK;X.font=(serif?'400 ':'800 ')+size+'px '+(serif?BODY:HEAD);if('letterSpacing' in X)X.letterSpacing=serif?'0px':(-size*.03)+'px';X.textAlign='center';X.textBaseline='alphabetic';X.fillText(s,W/2,y);X.globalAlpha=1}
function draw(t){
  X.setTransform(cv.width/W,0,0,cv.height/H,0,0);
  var e=t-INTRO,run=e>=0&&e<LEN,n=Math.floor(clamp(e,0,LEN-1e-6)/CYC),c=clamp(e,0,LEN)-n*CYC,end=e-LEN,i;
  var k=e<0?0:(n+sine((c-IN)/OUT))/(LEN/CYC);
  if(LOOK!=='rain'){QUIET.draw(LOOK,t,e,LEN,NUMBER[MIN],state==='ready'?1:ease(t/.8)*(1-ease((t-INTRO+.9)/.7)));return}
  scene(k,t);
  // every breath has a cloud of its own: it grows on the way in and drifts off on the way out
  if(run){var o=sine((c-IN)/OUT);cloud(940+o*880,585-o*70,lerp(58,262,sine(c/IN))*(1-.12*o),mix('#e3e7ee','#ffffff',k),mix('#c6cedb','#d9e5f4',k),clamp(c/.6)*(1-ease((o-.5)/.47)),t)}
  var F=FLOWERS[MIN];for(i=1;i<=F;i++)flower(230+(W-460)*(i-1)/(F-1),1000+(i%2?0:14),ease((e-LEN*i/F+1.4)/2.8),COLS[(i-1)%6]);
  var I=state==='ready'?1:ease(t/.8)*(1-ease((t-INTRO+.9)/.7)),fd=.32;
  text('Moment to Arrive',244,128,I);text(WORDS[MIN]+'. Breathe in as the cloud grows.',328,46,I,1);
  if(run){text('Breathe in',270,150,c<IN?ease(c/fd)*(1-ease((c-IN+fd)/fd)):0);text('Breathe out',270,150,c>=IN?ease((c-IN)/fd)*(1-ease((c-CYC+fd)/fd)):0)}
  var E=ease((end-.4)/1);if(E>0)cloud(1500+Math.min(end,30)*7,520,120,'#ffffff','#d9e5f4',E*.95,t);
  text('The blue sky was there all along.',244,104,E);text('Feel your feet on the floor. Look slowly around the room.',328,46,E,1);
  var left=Math.ceil(clamp(LEN-e,0,LEN)-1e-6);X.globalAlpha=.85*(1-ease((end-.2)/.6));X.fillStyle=INK;X.font='700 84px '+HEAD;X.textAlign='right';X.textBaseline='middle';if('letterSpacing' in X)X.letterSpacing='-1px';X.fillText(Math.floor(left/60)+':'+('0'+left%60).slice(-2),1850,100);X.globalAlpha=1;
}
var QUIET=window.quietWeather({X:X,W:W,H:H,INK:INK,clamp:clamp,lerp:lerp,ease:ease,mix:mix,rnd:rnd,circ:circ,cloud:cloud,hillY:hillY,hill:hill,flower:flower,text:text,COLS:COLS});
function size(){var w=Math.min(1920,Math.max(640,Math.round(stage.clientWidth*Math.min(2,window.devicePixelRatio||1))));if(cv.width!==w){cv.width=w;cv.height=Math.round(w*9/16)}}
function now(){return state==='running'?(performance.now()-t0)/1000:at}
function paint(){size();draw(state==='ready'?3:now())}

/* ---------- sound: a bell at each end, with real rain and birds in the rain timers and real wind for cleaning up ---------- */
var ac=null,master=null,bus=null,on=true;
function audio(){
  if(ac)return;var A=window.AudioContext||window.webkitAudioContext;if(!A)return;
  try{ac=new A();master=ac.createGain();master.gain.value=on?1:0;master.connect(ac.destination)}catch(err){ac=null}
}
function tone(f,gain,when,len,curve){var o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;curve(g.gain,gain);o.connect(g);g.connect(bus);o.start(when);o.stop(when+len)}
function bell(when,vol){[[392,1,.55],[784.8,.5,.9],[1179,.22,1.5],[1648,.1,2.4]].forEach(function(p){
  tone(p[0],vol*p[1],when,9,function(g,v){g.setValueAtTime(0,when);g.linearRampToValueAtTime(v,when+.012);g.setTargetAtTime(0,when+.012,1/p[2])})})}
var RAIN=['','window','puddles','window','puddles','drops'],files={},buffers={};
// each recording is a loop with a little extra at the end, so LOOP_IN to LOOP_IN+40 repeats without a gap
var LOOP_IN=.1,LOOP_LEN=40;
function recording(u){
  if(buffers[u])return Promise.resolve(buffers[u]);
  if(!files[u])files[u]=fetch(u).then(function(r){if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(function(a){return new Promise(function(ok,no){ac.decodeAudioData(a,ok,no)})}).then(function(b){return buffers[u]=b});
  files[u].catch(function(){delete files[u]});return files[u];
}
// how loud each recording is at t seconds: the rain thins out as the sky clears, then the birds come in; the wind settles with the last leaves
function rainLevel(t){return 1-ease(((t-INTRO)/LEN-.25)/.5)}
function birdLevel(t){return .6*ease(((t-INTRO)/LEN-.38)/.34)*clamp((TOTAL-t)/4)}
function windLevel(t){return 1-ease((t-(INTRO+LEN-14))/20)}
function weather(u,level,base,b0){
  recording(u).then(function(b){
    if(bus!==b0)return; // paused or started over while it was loading
    var s=ac.createBufferSource(),g=ac.createGain(),n=ac.currentTime+.05,from=n-base,i,t;if(from>=TOTAL)return;
    s.buffer=b;s.loop=true;s.loopStart=LOOP_IN;s.loopEnd=LOOP_IN+LOOP_LEN;s.connect(g);g.connect(b0);
    g.gain.value=0;g.gain.setValueAtTime(0,n);
    for(i=0;i<=120;i++){t=from+2+(TOTAL-from-2)*i/120;if(t>from)g.gain.linearRampToValueAtTime(level(t),base+t)}
    s.start(n,LOOP_IN+Math.max(0,from)%LOOP_LEN);s.stop(base+TOTAL);
  }).catch(function(){}); // the bells still ring if a recording can't load
}
// everything still to come is set up at once, so the bell rings on time even if the tab is in the background
function sounds(from){
  hush();if(!ac)return;if(ac.resume)ac.resume();bus=ac.createGain();bus.connect(master);
  var base=ac.currentTime+.02-from;
  if(from<=INTRO)bell(base+INTRO,.22);
  if(from<=INTRO+LEN)bell(base+INTRO+LEN,.27);
  if(!window.fetch)return;
  if(LOOK==='rain'){weather('/app/sounds/rain-'+RAIN[MIN]+'.mp3',rainLevel,base,bus);weather('/timers/birds.mp3',birdLevel,base,bus)}
  if(LOOK==='cleanup')weather('/app/sounds/wind-garden.mp3',windLevel,base,bus);
}
function hush(){if(bus){var b=bus;bus=null;b.gain.setTargetAtTime(0,ac.currentTime,.05);setTimeout(function(){b.disconnect()},400)}}

/* ---------- controls ---------- */
var lock=null;
function awake(yes){ // keeps the classroom screen from going to sleep
  if(yes&&navigator.wakeLock&&!lock)navigator.wakeLock.request('screen').then(function(l){if(state!=='running'){l.release();return}lock=l;l.addEventListener('release',function(){lock=null})}).catch(function(){});
  if(!yes&&lock){lock.release();lock=null}
}
function set(s){state=s;stage.setAttribute('data-state',s);startBtn.hidden=s!=='ready';bar.hidden=s==='ready';pauseBtn.hidden=s==='done';pauseBtn.textContent=s==='paused'?'Keep going':'Pause';againBtn.textContent=s==='done'?'Play again':'Start over'}
function loop(){
  if(state!=='running')return;
  if(now()>=TOTAL){at=TOTAL;set('done');awake(false);said.textContent='The timer is finished.';paint();if(document.activeElement===document.body)againBtn.focus({preventScroll:true});return}
  frame++;if(frame%2===0)paint();requestAnimationFrame(loop);
}
function play(from){audio();at=from;t0=performance.now()-from*1000;var fresh=state!=='paused';set('running');sounds(from);awake(true);if(fresh){said.textContent=spoken()+' starting.';if(window.tkmCount)tkmCount('Timer started',{timer:LOOK,minutes:MIN+' min'})}requestAnimationFrame(loop);show()}
function pause(){if(state!=='running')return;at=now();set('paused');hush();awake(false);said.textContent='Paused.';paint()}
function ready(){at=0;hush();awake(false);set('ready');paint()}
function spoken(){return LOOK==='rain'?WORDS[MIN]:NUMBER[MIN]+' minute '+QUIET.LOOKS[LOOK].name+' timer'}
var SEEN={rain:'A gray, rainy sky over green hills. A cloud grows as you breathe in and drifts away as you breathe out, until the sky is blue.',cleanup:'Windy hills covered in autumn leaves. The leaves blow away one at a time until the hills are clear.',reading:'Snow falling on hills and pine trees. The snow settles and a snowman slowly grows until the time is up.',test:'Hills in thick fog. The fog lifts little by little until the trees, the mountains and the sun show.'};
function choose(look,m){
  LOOK=look;MIN=m;LEN=m*60;TOTAL=INTRO+LEN+OUTRO;
  kinds.forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-look')===look))});
  picks.forEach(function(b){var n=+b.getAttribute('data-min');b.hidden=SETS[look].indexOf(n)<0;b.setAttribute('aria-pressed',String(n===m))});
  startBtn.setAttribute('aria-label','Start the '+m+' minute '+(look==='rain'?'':QUIET.LOOKS[look].name+' ')+'timer');cv.setAttribute('aria-label',SEEN[look]);ready();
}
function pick(look,m){choose(look,m);if(history.replaceState)history.replaceState(null,'','#'+(look==='rain'?'':look+'-')+m)}
function toggle(){if(state==='running')pause();else if(state==='paused')play(at)}
var hideT;function show(){stage.classList.add('awake');clearTimeout(hideT);hideT=setTimeout(function(){if(state==='running')stage.classList.remove('awake')},2600)}

startBtn.addEventListener('click',function(){play(0);pauseBtn.focus({preventScroll:true});stage.scrollIntoView({block:'nearest'})});
pauseBtn.addEventListener('click',toggle);
againBtn.addEventListener('click',function(){state='ready';play(0)});
soundBtn.addEventListener('click',function(){on=!on;if(master)master.gain.setTargetAtTime(on?1:0,ac.currentTime,.05);soundBtn.textContent=on?'Sound on':'Sound off'});
var fsOn=function(){return document.fullscreenElement||document.webkitFullscreenElement};
function full(){
  if(stage.classList.contains('fill')){stage.classList.remove('fill');document.documentElement.classList.remove('nofocus');after();return}
  if(fsOn()){(document.exitFullscreen||document.webkitExitFullscreen).call(document);return}
  var f=stage.requestFullscreen||stage.webkitRequestFullscreen;
  if(!f){stage.classList.add('fill');document.documentElement.classList.add('nofocus');after();return} // iPhones can't, so fill the window instead
  var r=f.call(stage);if(r&&r.catch)r.catch(function(){});
}
function after(){fullBtn.textContent=fsOn()||stage.classList.contains('fill')?'Exit full screen':'Full screen';show();setTimeout(paint,60)}
fullBtn.addEventListener('click',full);
document.addEventListener('fullscreenchange',after);document.addEventListener('webkitfullscreenchange',after);
picks.forEach(function(b){b.addEventListener('click',function(){pick(LOOK,+b.getAttribute('data-min'))})});
kinds.forEach(function(b){b.addEventListener('click',function(){var l=b.getAttribute('data-look');if(l!==LOOK)pick(l,FIRST[l])})});
jumps.forEach(function(b){b.addEventListener('click',function(){pick(b.getAttribute('data-look'),+b.getAttribute('data-min'));stage.scrollIntoView({block:'center'});startBtn.focus({preventScroll:true})})});
['pointermove','pointerdown','focusin'].forEach(function(n){stage.addEventListener(n,show)});
document.addEventListener('keydown',function(e){
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='Escape'&&stage.classList.contains('fill')){full();return}
  if(e.key===' '&&(e.target===document.body||e.target===stage)&&(state==='running'||state==='paused')){e.preventDefault();toggle()}
});
document.addEventListener('visibilitychange',function(){if(!document.hidden&&state==='running')awake(true)});
window.addEventListener('resize',paint);
// #3 opens the three minute rain timer, #reading-10 the ten minute snow
function fromHash(){var p=location.hash.slice(1).split('-'),m=+p.pop(),l=p.length?p.join('-'):'rain';if(SETS.hasOwnProperty(l)&&SETS[l].indexOf(m)>=0)choose(l,m)}
window.addEventListener('hashchange',fromHash);
choose('rain',1);fromHash();
if(document.fonts&&document.fonts.load)Promise.all([document.fonts.load('800 40px Figtree'),document.fonts.load('700 40px Figtree'),document.fonts.load('400 40px Literata')]).then(function(){if(state!=='running')paint()});
})();

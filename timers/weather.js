// The three quiet timers: wind for cleaning up, snow for reading, fog for tests.
// The sky changes a little at a time, so kids can see how much is left without reading the clock.
// The classroom page and the YouTube videos both draw from this file. h holds the shared drawing helpers.
window.quietWeather=function(h){
'use strict';
var X=h.X,W=h.W,H=h.H,INK=h.INK,clamp=h.clamp,lerp=h.lerp,ease=h.ease,mix=h.mix,rnd=h.rnd,circ=h.circ,cloud=h.cloud,hillY=h.hillY,hill=h.hill,flower=h.flower,text=h.text,COLS=h.COLS;
function sky(a,b,c){var g=X.createLinearGradient(0,0,0,880);g.addColorStop(0,a);g.addColorStop(.6,b);g.addColorStop(1,c);X.globalAlpha=1;X.fillStyle=g;X.fillRect(0,0,W,H)}
function sun(x,y,r,a){if(a<=0)return;[[2.5,'255,246,205',.3],[1.95,'253,240,190',.45],[1.45,'251,226,160',.6],[1,'249,217,118',1]].forEach(function(q){circ(x,y,r*q[0],'rgba('+q[1]+','+q[2]*a+')')})}
function pill(x,y,w,s,a,c){if(a<=0)return;X.globalAlpha=a;X.fillStyle=c;X.beginPath();X.arc(x+s,y,s,Math.PI/2,Math.PI*1.5);X.arc(x+w-s,y,s,-Math.PI/2,Math.PI/2);X.fill();X.globalAlpha=1}
function pine(x,y,s,c,snow){
  X.fillStyle='#8f7a6b';X.fillRect(x-s*.05,y-s*.16,s*.1,s*.2);
  [[.16,.34,.42],[.4,.28,.38],[.62,.21,.38]].forEach(function(q){
    var b=y-q[0]*s,w=q[1]*s,t=b-q[2]*s;
    X.fillStyle=c;X.beginPath();X.moveTo(x-w,b);X.lineTo(x,t);X.lineTo(x+w,b);X.fill();
    if(snow>0){var d=snow*.62,v=w*d,yb=t+(b-t)*d;X.fillStyle='#ffffff';X.beginPath();X.moveTo(x,t);X.lineTo(x+v,yb);X.quadraticCurveTo(x+v*.5,yb-s*.03,x+v*.3,yb+s*.035*snow);X.quadraticCurveTo(x,yb-s*.03,x-v*.35,yb+s*.03*snow);X.quadraticCurveTo(x-v*.6,yb-s*.03,x-v,yb);X.fill()}
  });
}
function row(b){for(var i=0;i<6;i++)flower(230+(W-460)*i/5,1000+(i%2?14:0),b(i),COLS[i])}

/* ---------- wind: a leaf blows away every few seconds until the hills are clear ---------- */
var LEAF=['#f0a978','#f3c766','#e58f72','#f7d774','#d9a07c'];
function leaf(x,y,s,r,c,sq){
  X.save();X.translate(x,y);X.rotate(r);X.scale(1,sq);X.fillStyle=c;X.beginPath();X.moveTo(-s,0);X.bezierCurveTo(-s*.6,-s*.8,s*.25,-s*.75,s,0);X.bezierCurveTo(s*.25,s*.75,-s*.6,s*.8,-s,0);X.fill();
  X.strokeStyle='rgba(29,36,51,.28)';X.lineWidth=3;X.lineCap='round';X.beginPath();X.moveTo(-s*1.3,0);X.lineTo(s*.55,0);X.stroke();X.restore();
}
function gust(i,t){ // a line of wind with a curl at the end
  var per=9,p=((t+i*3.1)%per)/5,n=Math.floor((t+i*3.1)/per),y=[190,500,690][i]+60*(rnd(n*7+i)-.5),x=lerp(-200,900,rnd(n*5+i+40));if(p>1)return;
  X.save();X.strokeStyle='rgba(255,255,255,'+.75*Math.sin(Math.PI*p)+')';X.lineWidth=7;X.lineCap='round';X.setLineDash([860,4000]);X.lineDashOffset=860-1960*ease(p);
  X.beginPath();X.moveTo(x,y);X.bezierCurveTo(x+260,y-50,x+480,y+44,x+800,y);X.arc(x+800,y-62,62,Math.PI/2,-Math.PI*.95,true);X.stroke();X.restore();
}
function wind(e,t,len){
  var k=clamp(e/len),i;
  sky(mix('#b4cddb','#8dcbea',k),mix('#dbe3df','#c6e6f1',k),mix('#f6dcbc','#fdf0cd',k));
  sun(1610,300,104,lerp(.75,1,k));
  [[200,170,150],[950,120,120],[1500,480,130],[2300,330,170]].forEach(function(c,j){cloud((c[0]+t*(26+j*5))%2900-450,c[1],c[2],'#ffffff',mix('#e3e2e4','#dbe6f3',k),.9,t*.6+j)});
  hill(0,mix('#dcd9a8','#c4e9d0',k));hill(1,mix('#bfc792','#a3dabd',k));
  for(i=0;i<3;i++)gust(i,t);
  row(function(j){return ease((k-.12-.14*(5-j))/.12)});
  var N=Math.round(clamp(len/3,40,80));
  for(i=0;i<N;i++){
    var slot=N-1-i,x=70+(W-140)*(slot+rnd(i+3)*.8)/N,far=i%4===0,y=far?lerp(845,880,rnd(i+60)):lerp(905,1050,rnd(i+60)),s=(far?25:36)+13*rnd(i+20),r=rnd(i+80)*6.28;
    var go=e-len*(i+1)/N+3.6,f=go/3.6,c=LEAF[i%5]; // the last leaf is off the screen when the bell rings
    if(f>=1)continue;
    if(f<0){var q=clamp(1+go/1.6);leaf(x,y,s,r+q*.16*Math.sin(t*11+i),c,.85);continue}
    var g=f*f*(.35+.65*f);leaf(x+g*2300,y-520*ease(f*1.15)*(.6+.5*rnd(i+7))+46*Math.sin(f*9+i),s,r+f*9,c,.45+.4*Math.abs(Math.cos(f*8)));
  }
}

/* ---------- snow: it settles on the hills and trees while a snowman slowly grows ---------- */
function drift(near,d){if(d<=0)return; // white on top of a hill, d deep
  X.fillStyle=near?'#ffffff':'#f1f5fa';X.beginPath();var x,up=(near?26:18)*clamp(d/120);
  for(x=0;x<=W;x+=24)X.lineTo(x,hillY(x,near)-up);
  for(x=W;x>=0;x-=24)X.lineTo(x,hillY(x,near)-up+d+Math.min(d,110)*(.3*Math.sin(x/95+near*2)+.16*Math.sin(x/41)));
  X.fill();
}
function ball(x,y,r){if(r<2)return;circ(x,y,r,'#d5e0ee');X.save();X.beginPath();X.arc(x,y,r,0,Math.PI*2);X.clip();circ(x-r*.13,y-r*.14,r,'#ffffff');X.restore();X.strokeStyle='#cbd8e8';X.lineWidth=4;X.beginPath();X.arc(x,y,r,0,Math.PI*2);X.stroke()}
function snowman(x,y,k){
  var a=96*ease(k/.42),b=70*ease((k-.36)/.34),c=50*ease((k-.64)/.24),f=ease((k-.88)/.07),s=ease((k-.93)/.06);
  X.fillStyle='rgba(160,180,206,.35)';X.beginPath();X.ellipse(x+14,y+4,a*1.12,a*.2,0,0,Math.PI*2);X.fill();
  ball(x,y-a*.9,a);ball(x,y-a*1.72-b*.72,b);var hy=y-a*1.72-b*1.5-c*.7;ball(x,hy,c);
  if(f>0){X.globalAlpha=f;circ(x-16,hy-8,5.5,INK);circ(x+18,hy-8,5.5,INK);X.fillStyle='#f0a05f';X.beginPath();X.moveTo(x+2,hy+1);X.lineTo(x+44,hy+9);X.lineTo(x+2,hy+14);X.fill();circ(x+4,y-a*1.72-b*.95,5.5,INK);circ(x+4,y-a*1.72-b*.45,5.5,INK);X.globalAlpha=1}
  if(s>0){X.globalAlpha=s;X.strokeStyle='#e58f72';X.lineWidth=19;X.lineCap='round';X.beginPath();X.moveTo(x-41,hy+37);X.quadraticCurveTo(x,hy+60,x+41,hy+37);X.moveTo(x+27,hy+48);X.lineTo(x+36,hy+98);X.stroke();X.globalAlpha=1}
}
function snow(e,t,len){
  var k=clamp(e/len),end=ease((e-len)/4),i;
  sky(mix('#9db3cd','#a9cfe8',end),mix('#c2d2e4','#d3e8f3',end),mix('#e9e4ec','#fdf3dd',end));
  sun(330,330,100,end);
  [[260,130,230],[880,70,250],[1500,110,240],[1900,260,170],[40,330,150]].forEach(function(c,j){cloud(c[0]+16*Math.sin(t*.07+j*2),c[1]-end*60,c[2],'#dfe7f1','#cbd7e6',.9*(1-end*.85),t*.35+j)});
  hill(0,'#b9d6cb');drift(0,360*Math.pow(k,1.25));
  [[150,250],[330,190],[1690,270],[1520,200],[1840,210]].forEach(function(p){pine(p[0],hillY(p[0],1)+34,p[1],'#78a894',ease(k*1.15))});
  hill(1,'#9fcbb6');drift(1,380*Math.pow(k,1.25));
  snowman(1240,985,k);
  X.fillStyle='rgba(255,255,255,'+.92*(1-end)+')';X.beginPath();
  for(i=0;i<130;i++){var z=rnd(i+9),r=3.5+6*z,y=(rnd(i)*1140+t*(34+46*z))%1140-30,x=rnd(i+40)*(W+80)-40+26*Math.sin(t*(.25+.3*rnd(i+70))+i);X.moveTo(x+r,y);X.arc(x,y,r,0,Math.PI*2)}
  X.fill();
}

/* ---------- fog: it thins from the front to the back until the mountains show ---------- */
// x, y, width, half height, when it goes (share of the timer), which way it goes, how far back
var BANKS=[[-120,470,1150,62,.74,-1,0],[820,560,1240,70,.62,1,0],[240,640,1100,58,.52,-1,0],[1180,690,900,62,.44,1,1],[-160,730,1000,66,.36,-1,1],[620,790,1150,60,.28,1,1],[-60,880,1150,66,.18,-1,2],[900,930,1200,74,.1,1,2],[180,1010,1300,64,.02,-1,2]];
function banks(layer,k,t){BANKS.forEach(function(b,i){if(b[6]!==layer)return;var o=ease((k-b[4])/.24);pill(b[0]+b[5]*o*420+30*Math.sin(t*.06+i*1.7),b[1]-o*26,b[2],b[3],.8*(1-o),i%2?'#e9ecef':'#dfe4e8')})}
function veil(a){if(a>0){X.globalAlpha=a;X.fillStyle='#d9dfe4';X.fillRect(0,0,W,H);X.globalAlpha=1}}
function peak(x,y,w,ht,c,cap){X.fillStyle=c;X.beginPath();X.moveTo(x-w,y);X.lineTo(x,y-ht);X.lineTo(x+w,y);X.fill();X.fillStyle=cap;X.beginPath();X.moveTo(x,y-ht);X.lineTo(x+w*.28,y-ht*.72);X.lineTo(x+w*.1,y-ht*.77);X.lineTo(x-w*.04,y-ht*.69);X.lineTo(x-w*.28,y-ht*.72);X.fill()}
function fog(e,t,len){
  var k=clamp(e/len);
  sky(mix('#c9d1d9','#8dcbea',k),mix('#d6dce1','#c6e6f1',k),mix('#dfe2e4','#fdf0cd',k));
  sun(1600,330,104,ease((k-.72)/.28));
  peak(420,860,430,420,'#c3bfe3','#f7f5fd');peak(880,860,360,300,'#d3cfee','#f7f5fd');peak(1370,860,470,390,'#c9c4e8','#f7f5fd');
  veil(.97*(1-ease((k-.5)/.5)));banks(0,k,t);
  hill(0,'#c4e9d0');[[260,200],[400,150],[1050,150],[1180,210],[1330,160],[1760,190]].forEach(function(p){pine(p[0],hillY(p[0],0)+16,p[1],'#8fc4aa',0)});
  veil(.85*(1-ease((k-.2)/.5)));banks(1,k,t);
  hill(1,'#a3dabd');row(function(){return 1});
  veil(.62*(1-ease(k/.42)));banks(2,k,t);
}

/* ---------- words and clock ---------- */
var LOOKS={
  cleanup:{name:'cleanup',title:'Clean-up time',line:'until the last leaf blows away.',done:'All clear.',after:'Stand still and take one slow breath.',scene:wind},
  reading:{name:'quiet reading',title:'Quiet reading',line:'while the snow comes down.',done:'The snow has settled.',after:'Finish your sentence, then look up slowly.',scene:snow},
  test:{name:'test',title:'Test time',line:'while the fog lifts. Go at your own pace.',done:'The fog has lifted.',after:'Pencils down. Take one slow breath.',scene:fog}
};
// e: seconds since the first bell. intro: how much of the opening words to show, 0 to 1
function draw(look,t,e,len,words,intro){
  var L=LOOKS[look],E=ease((e-len-.4)/1),left=Math.ceil(clamp(len-e,0,len)-1e-6),a=ease((e+.35)/.7)*(1-ease((e-len-.1)/.5));
  L.scene(e,t,len);
  text(L.title,244,128,intro);text(words+' minutes, '+L.line,328,46,intro,1);
  if(a>0){X.globalAlpha=.92*a;X.fillStyle=INK;X.font="700 210px Figtree,'Helvetica Neue',Arial,sans-serif";if('letterSpacing' in X)X.letterSpacing='-5px';X.textAlign='center';X.textBaseline='alphabetic';
    // each figure keeps its own place, so the clock doesn't jiggle as it counts
    var m=String(Math.floor(left/60)),s=('0'+left%60).slice(-2),w=128,c=58,x=W/2-(m.length*w+c+2*w)/2;
    (m+':'+s).split('').forEach(function(ch){var v=ch===':'?c:w;X.fillText(ch,x+v/2,ch===':'?308:322);x+=v});X.globalAlpha=1}
  text(L.done,244,112,E);text(L.after,328,46,E,1);
}
return {LOOKS:LOOKS,draw:draw,wind:wind,snow:snow,fog:fog};
};

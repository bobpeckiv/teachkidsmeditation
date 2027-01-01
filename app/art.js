// The pictures in the practice app, drawn as SVG so they stay sharp on a phone or a classroom board
// and there is nothing extra to download. Used by /app/ and /app/es/, so there are no words in here.
//   tkmArt.scene(name,w,h)  a whole landscape, drawn to fit w by h. Used on tiles and behind the sounds.
//   tkmArt.thing(name)      one object in a 200 by 200 box: the balloon, the bee and so on.
// Parts with a class move only inside .live (see the styles on the page), and never with reduced motion.
window.tkmArt=(function(){
'use strict';
var INK='#1d2433',PAPER='#fffdf8';
function rnd(i){var s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s);}
function f(n){return Math.round(n*10)/10;}
function el(n,a,inner){var s='<'+n;for(var k in a)s+=' '+k+'="'+(typeof a[k]==='number'?f(a[k]):a[k])+'"';return s+(inner===undefined?'/>':'>'+inner+'</'+n+'>');}
function circ(x,y,r,c,a){return el('circle',{cx:x,cy:y,r:r,fill:c,opacity:a===undefined?1:a+''});}
function oval(x,y,rx,ry,c,turn){return el('ellipse',{cx:x,cy:y,rx:rx,ry:ry,fill:c,transform:'rotate('+(turn||0)+' '+f(x)+' '+f(y)+')'});}
function path(d,c){return el('path',{d:d,fill:c});}
function line(d,c,w,more){var a={d:d,fill:'none',stroke:c,'stroke-width':w+'','stroke-linecap':'round','stroke-linejoin':'round'};for(var k in more)a[k]=more[k];return el('path',a);}
function group(cls,inner,style){return '<g class="'+cls+'"'+(style?' style="'+style+'"':'')+'>'+inner+'</g>';}
function cloud(x,y,s,c,a){return '<g fill="'+c+'" opacity="'+(a||1)+'">'+[[-.98,.1,.4],[-.5,-.2,.52],[.14,-.36,.64],[.74,-.08,.48],[1.12,.14,.36]].map(function(q){return el('circle',{cx:x+q[0]*s,cy:y+q[1]*s,r:q[2]*s});}).join('')+el('rect',{x:x-.98*s,y:y,width:2.1*s,height:.5*s})+'</g>';}
function sun(x,y,r){return circ(x,y,r*2.3,'#fff3c4',.45)+circ(x,y,r*1.6,'#feeaa8',.6)+circ(x,y,r,'#f9d976');}

function scene(name,W,H){
  var u=Math.min(W,H)/200,o='',i,x,y,full=H>300; // full: behind the player, where the clock is at the top and the buttons are at the bottom
  // a hill across the whole width: base is how far down it sits, 0 to 1
  function hill(base,amp,wave,shift,c){
    var d='M0 '+f(H);for(var q=0;q<=24;q++){var px=W*q/24;d+='L'+f(px)+' '+f(H*base+amp*u*Math.sin(px/(wave*u)+shift));}
    return path(d+'L'+f(W)+' '+f(H)+'Z',c);
  }
  function hy(px,base,amp,wave,shift){return H*base+amp*u*Math.sin(px/(wave*u)+shift);}
  function sky(a,b,c){var id='g-'+name+'-'+f(W);return '<defs><linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+a+'"/><stop offset=".6" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></linearGradient></defs>'+el('rect',{width:W,height:H,fill:'url(#'+id+')'});}
  function pine(px,py,s,c){return el('rect',{x:px-s*.05,y:py-s*.16,width:s*.1,height:s*.18,fill:'#8f7a6b'})+[[.14,.32,.42],[.38,.26,.38],[.6,.19,.38]].map(function(q){return path('M'+f(px-q[1]*s)+' '+f(py-q[0]*s)+'L'+f(px)+' '+f(py-(q[0]+q[2])*s)+'L'+f(px+q[1]*s)+' '+f(py-q[0]*s)+'Z',c);}).join('');}
  function tree(px,py,s,c,d){return line('M'+f(px)+' '+f(py)+'V'+f(py-s*.7),'#8f7a6b',f(s*.09))+circ(px-s*.24,py-s*.72,s*.27,d)+circ(px+s*.25,py-s*.74,s*.27,d)+circ(px,py-s*.95,s*.34,c);}
  function wave(top,amp,len,c,cls){ // one wave longer than the screen on each side, so it can drift
    var L=len*u,d='M'+f(-L)+' '+f(H),n=Math.ceil(W/L)+2;d+='L'+f(-L)+' '+f(top);
    for(var q=0;q<n;q++)d+='q'+f(L/4)+' '+f(-amp*u)+' '+f(L/2)+' 0t'+f(L/2)+' 0';
    return group(cls,path(d+'V'+f(H)+'Z',c),'--len:'+f(L)+'px');
  }

  if(name==='rain'){
    o=sky('#a9b9cb','#c9d6de','#dfe8e4')+hill(.74,8,70,1,'#a9cdbd')+hill(.85,7,60,3,'#8dbfa8');
    o+=cloud(W*.2,H*.2,40*u,'#eef1f5',.8)+cloud(W*.84,H*.16,46*u,'#e3e8ee',.9)+cloud(W*.52,H*.25,50*u,'#fffdf8');
    var n=Math.round(Math.max(20,W/u/9));
    for(i=0;i<n;i++){x=W*(i+rnd(i))/n;y=H*(.38+.42*rnd(i+50));o+=group('drop',line('M'+f(x)+' '+f(y)+'l'+f(-2*u)+' '+f(11*u),'#6f93b5',f(2.4*u)),'--go:'+f(H*.5)+'px;animation-duration:'+f(1.5+rnd(i+9))+'s;animation-delay:-'+f(rnd(i+20)*3)+'s');}
    for(i=0;i<5;i++)o+=el('ellipse',{cx:W*(.1+.2*i),cy:H*(.92+.04*(i%2)),rx:13*u,ry:3.4*u,fill:'none',stroke:'#eaf4f2','stroke-width':1.6*u,'class':'ring',style:'animation-delay:-'+f(i*.7)+'s'});
  }else if(name==='ocean'){
    o=sky('#8f8fc9','#c9b9e2','#f8cdb4')+circ(W*.72,H*.24,34*u,PAPER,.25)+circ(W*.72,H*.24,22*u,'#fff6dc');
    for(i=0;i<12;i++)o+=circ(W*.56*rnd(i+3),H*.38*rnd(i+70),(1+rnd(i))*Math.min(u,1.4),PAPER,.8);
    o+=wave(H*.5,5,90,'#8fb9dd','sway')+el('rect',{x:W*.72-16*u,y:H*.535,width:32*u,height:3*u,rx:1.5*u,fill:'#fff6dc',opacity:'.8'})+el('rect',{x:W*.72-9*u,y:H*.57,width:18*u,height:3*u,rx:1.5*u,fill:'#fff6dc',opacity:'.6'});
    o+=wave(H*.62,8,120,'#78abd4','sway back')+wave(H*.74,9,150,'#9fd3ec','sway')+wave(H*.845,6,170,PAPER,'sway back')+wave(H*.875,6,170,'#f3dfbd','sway back');
  }else if(name==='wind'){
    o=sky('#9fd3ec','#d3ebf1','#fbf1cf')+sun(W*.8,H*.22,17*u)+cloud(W*.3,H*.2,26*u,PAPER,.95)+hill(.68,10,80,2,'#c6e6c9')+hill(.8,9,70,.5,'#a3dabd');
    x=W*.24;o+=group('bend',tree(x,hy(x,.8,9,70,.5)+4*u,62*u,'#7dc19c','#69b18b'));
    for(i=0;i<3;i++)o+=line('M'+f(W*(.38+.1*i))+' '+f(H*(.36+.11*i))+'q'+f(28*u)+' '+f(-9*u)+' '+f(54*u)+' 0t'+f(30*u)+' '+f(-9*u)+'a'+f(8*u)+' '+f(8*u)+' 0 1 0 '+f(-10*u)+' '+f(-7*u),PAPER,f(3.4*u),{'class':'gust',style:'animation-delay:-'+i*1.3+'s'});
    for(i=0,n=Math.round(W/u/7);i<n;i++){x=W*(i+.5)/n;y=14+16*rnd(i+4);o+=group('bend',line('M'+f(x)+' '+f(H+2*u)+'q'+f(2*u)+' '+f(-y*u*.6)+' '+f(8*u)+' '+f(-y*u),i%3?'#6db58f':'#8bcaa6',f(3*u)),'animation-delay:-'+f(rnd(i)*2)+'s');}
  }else if(name==='birds'){
    o=sky('#fbd9b4','#fdeec0','#e6f3d6')+sun(W*.5,H*(full?.66:.56),30*u)+cloud(W*.2,H*.24,20*u,PAPER,.9)+cloud(W*.84,H*.34,16*u,PAPER,.8)+hill(.7,9,75,0,'#c4e4c0')+hill(.84,7,60,2.4,'#9ed3b0');
    var by=H*(full?.58:.5);
    o+=line('M'+f(-5*u)+' '+f(by+10*u)+'Q'+f(W*.3)+' '+f(by-6*u)+' '+f(W*.62)+' '+f(by-16*u),'#8f7a6b',f(6*u))+line('M'+f(W*.34)+' '+f(by-6*u)+'q'+f(16*u)+' '+f(-6*u)+' '+f(24*u)+' '+f(-22*u),'#8f7a6b',f(3.6*u));
    [[.08,-6,-50],[.17,-12,-10],[.4,-34,20],[.44,-44,-30],[.6,-26,-20],[.64,-15,40]].forEach(function(q){o+=oval(W*q[0],by+q[1]*u,9*u,4.6*u,'#7dc19c',q[2]);});
    [[.24,-3,1,'#7fb7dc','#fffdf8'],[.52,-14,-1,'#f0a978','#fdf0cd']].forEach(function(q,j){
      var X=W*q[0],Y=by+q[1]*u,s=q[2]*u;
      o+=group('hop','<g transform="translate('+f(X)+' '+f(Y-10*u)+') scale('+f(s*10)/10+' '+f(u*10)/10+')">'+path('M-10 3L-27 9L-12 -4Z',q[3])+oval(0,0,13,10.5,q[3],-14)+oval(3,3,8,6.5,q[4],-14)+circ(9,-9,7.4,q[3])+path('M15 -11L22 -8L15 -6Z','#e0913f')+circ(11,-10,1.4,INK)+'</g>','animation-delay:-'+j*1.6+'s');
    });
  }else if(name==='tone'){
    o=sky('#cfc8ee','#e4d6ea','#f8d8c4');var cx=W*.5,cy=H*(full?.48:.6);
    for(i=5;i>0;i--)o+=el('circle',{cx:cx,cy:cy-8*u,r:(22+i*21)*u,fill:PAPER,opacity:'.17','class':'hum',style:'animation-delay:-'+i*.8+'s'});
    o+=oval(cx,cy+36*u,46*u,8*u,'#b9a6d6')+path('M'+f(cx-44*u)+' '+f(cy)+'Q'+f(cx-40*u)+' '+f(cy+36*u)+' '+f(cx)+' '+f(cy+36*u)+'T'+f(cx+44*u)+' '+f(cy)+'Z','#e2ab62')+path('M'+f(cx-44*u)+' '+f(cy)+'Q'+f(cx-40*u)+' '+f(cy+36*u)+' '+f(cx)+' '+f(cy+36*u)+'Q'+f(cx-22*u)+' '+f(cy+24*u)+' '+f(cx-22*u)+' '+f(cy)+'Z','#f2c784')+oval(cx,cy,44*u,8*u,'#b97f3f')+oval(cx,cy+1.5*u,38*u,5*u,'#8c5d2e');
    o+=line('M'+f(cx+40*u)+' '+f(cy-4*u)+'l'+f(30*u)+' '+f(-34*u),'#8f7a6b',f(5*u))+line('M'+f(cx+42*u)+' '+f(cy-6*u)+'l'+f(8*u)+' '+f(-9*u),'#c8788a',f(10*u));
  }else if(name==='clearing'){
    o=sky('#b9c6d4','#cfe3ea','#fbf1cf')+sun(W*.68,H*.36,20*u)+hill(.72,8,70,1,'#c4e9d0')+hill(.84,8,60,3,'#a3dabd')+cloud(W*.38,H*.36,34*u,'#eef1f5')+cloud(W*.86,H*.18,22*u,PAPER,.8);
    for(i=0;i<9;i++){x=W*.38+(-34+8.5*i)*u;y=H*.36+(26+18*rnd(i))*u;o+=line('M'+f(x)+' '+f(y)+'l'+f(-2*u)+' '+f(9*u),'#6f93b5',f(2.4*u));}
  }else if(name==='leaves'){
    o=sky('#b4cddb','#dbe3df','#f6dcbc')+hill(.7,10,80,2,'#dcd9a8')+hill(.83,8,65,.5,'#bfc792');
    o+=line('M'+f(W*.1)+' '+f(H*.3)+'q'+f(36*u)+' '+f(-12*u)+' '+f(70*u)+' 0t'+f(40*u)+' '+f(-11*u)+'a'+f(10*u)+' '+f(10*u)+' 0 1 0 '+f(-13*u)+' '+f(-9*u),PAPER,f(4*u));
    for(i=0;i<13;i++){x=W*(.06+.9*rnd(i+3));y=i<6?H*(.25+.4*rnd(i+30)):H*(.8+.16*rnd(i+30));var sz=(8+5*rnd(i))*u,t=360*rnd(i+8);
      o+='<g transform="translate('+f(x)+' '+f(y)+') rotate('+f(t)+')">'+path('M'+f(-sz)+' 0Q0 '+f(-sz*.95)+' '+f(sz)+' 0Q0 '+f(sz*.95)+' '+f(-sz)+' 0Z',['#f0a978','#f3c766','#e58f72','#d9a07c'][i%4])+line('M'+f(-sz*1.3)+' 0H'+f(sz*.5),'rgba(29,36,51,.3)',f(1.4*u))+'</g>';}
  }else if(name==='snow'){
    o=sky('#a9bfd8','#cbdcea','#eaf1f6')+hill(.68,9,80,2,'#dfe9f2');
    o+=pine(W*.14,H*.76,58*u,'#7fae9f')+pine(W*.27,H*.78,42*u,'#93bfae')+hill(.78,7,65,.5,'#fffdf8');
    x=W*.68;y=H*.86;o+=oval(x,y+1*u,36*u,6*u,'#d5e0ee')+[[22,26],[56,19],[83,13]].map(function(q){return circ(x+1.5*u,y-(q[0]-1)*u,q[1]*u,'#d3dfec')+circ(x,y-q[0]*u,q[1]*u*.95,'#ffffff');}).join('');
    o+=el('rect',{x:x-14*u,y:y-71*u,width:28*u,height:6*u,rx:3*u,fill:'#e58f72'})+line('M'+f(x+9*u)+' '+f(y-68*u)+'l'+f(5*u)+' '+f(17*u),'#e58f72',f(6*u))+circ(x-4*u,y-86*u,1.6*u,INK)+circ(x+5*u,y-86*u,1.6*u,INK)+path('M'+f(x)+' '+f(y-83*u)+'l'+f(12*u)+' '+f(2*u)+'l'+f(-12*u)+' '+f(2.5*u)+'Z','#f0a04b');
    for(i=0;i<26;i++)o+=circ(W*rnd(i+2),H*.8*rnd(i+90),(1.6+1.8*rnd(i))*u,'#ffffff',.9);
  }else if(name==='fog'){
    o=sky('#c5cede','#dde0ea','#f3ead9')+circ(W*.7,H*.28,18*u,'#fbe9a6',.9)+path('M0 '+f(H*.66)+'L'+f(W*.22)+' '+f(H*.34)+'L'+f(W*.42)+' '+f(H*.6)+'L'+f(W*.62)+' '+f(H*.4)+'L'+f(W)+' '+f(H*.7)+'V'+f(H)+'H0Z','#b3b6d2')+hill(.72,8,70,1,'#a8c6bd');
    [[.1,50],[.24,64],[.5,46],[.8,66],[.92,48]].forEach(function(q,j){o+=pine(W*q[0],H*.84,q[1]*u,j%2?'#7fae9f':'#90bbac');});
    o+=hill(.84,6,60,2,'#9dcab4');
    [[-.05,.52,.6],[.5,.62,.62],[.08,.74,.5]].forEach(function(q){o+=el('rect',{x:W*q[0],y:H*q[1],width:W*q[2],height:15*u,rx:7.5*u,fill:PAPER,opacity:'.72'});});
  }else if(name==='island'){
    o=sky('#8fa8d6','#d9c3e0','#fbd3b0')+circ(W*.3,H*.5,20*u,'#fff0c4')+el('rect',{y:H*.62,width:W,height:H*.4,fill:'#7fb2d6'});
    for(i=0;i<7;i++)o+=el('rect',{x:W*rnd(i+5),y:H*(.68+.045*i),width:(20+26*rnd(i))*u,height:2.6*u,rx:1.3*u,fill:PAPER,opacity:'.5'});
    x=W*.64;y=H*.72;o+=path('M'+f(x-76*u)+' '+f(y)+'Q'+f(x-40*u)+' '+f(y-26*u)+' '+f(x-4*u)+' '+f(y-30*u)+'T'+f(x+80*u)+' '+f(y)+'Z','#8cc4a2')+oval(x,y,86*u,8*u,'#f3dfbd');
    [[-22,-22,60,-10],[10,-26,74,12]].forEach(function(q){var X=x+q[0]*u,Y=y+q[1]*u+6*u,tx=X+q[3]*u,ty=Y-q[2]*u;
      o+=line('M'+f(X)+' '+f(Y)+'Q'+f(X-2*u)+' '+f(Y-q[2]*u*.5)+' '+f(tx)+' '+f(ty),'#8f7a6b',f(5*u));
      [[-34,8],[-26,-10],[0,-20],[26,-10],[34,8]].forEach(function(p){o+=line('M'+f(tx)+' '+f(ty)+'q'+f(p[0]*.5*u)+' '+f((p[1]-12)*u)+' '+f(p[0]*u)+' '+f(p[1]*u),'#4f9a79',f(6*u));});});
  }else if(name==='dawn'){ // behind the title
    o=sky('#fbe9a6','#f9d3b4','#dccdea')+sun(W*.79,H*.4,Math.min(34*u,W*.09))+cloud(W*.6,H*.2,18*u,PAPER,.85)+cloud(W*.95,H*.3,24*u,PAPER,.8);
    o+=hill(.68,12,120,2,'#cfc8ee')+hill(.77,10,95,.6,'#b9dcea')+hill(.87,8,80,3.4,'#b8e4cc');
  }
  return '<svg viewBox="0 0 '+f(W)+' '+f(H)+'" preserveAspectRatio="xMidYMax slice" aria-hidden="true">'+o+'</svg>';
}

function petals(x,y,r,c){var s='';for(var i=0;i<6;i++)s+=oval(x,y-r,r*.52,r*.78,c,0).replace(/rotate\([^)]*\)/,'rotate('+i*60+' '+x+' '+y+')');return s;}
var THINGS={
  balloon:function(){return line('M100 150q-12 14 0 26t0 22',INK,2.6)+path('M92 152L108 152L100 140Z','#d9785f')+path('M100 12C60 12 40 44 44 76C48 112 78 138 100 144C122 138 152 112 156 76C160 44 140 12 100 12Z','#ee9a7e')+path('M100 12C122 30 128 104 100 144C72 104 78 30 100 12Z','#f8c9a8')+oval(70,52,8,17,'#fffdf8',24).replace('/>',' opacity=".6"/>');},
  square:function(){return el('rect',{x:34,y:34,width:132,height:132,rx:14,fill:PAPER,opacity:'.55'})+line('M34 166V34H166V166Z',INK,4,{'stroke-dasharray':'3 11'})+line('M34 166V34H122','#f0936f',9)+circ(122,34,13,INK)+circ(100,100,38,'#cfc8ee')+circ(100,100,24,'#fbe9a6')+circ(100,100,10,'#9fd3ec');},
  five:function(){
    var fingers=[[38,116,70,142],[64,54,82,112],[98,38,100,110],[131,52,119,112],[160,80,136,124]];
    return fingers.map(function(q){return line('M'+q[0]+' '+q[1]+'L'+q[2]+' '+q[3],'#d98f6c',29);}).join('')+path('M66 112Q66 100 80 100H122Q142 100 142 120V156Q142 192 104 192Q66 190 62 150Z','#d98f6c')+line('M48 62Q44 24 66 26Q88 28 84 70',INK,4,{'stroke-dasharray':'2 10'})+circ(48,62,8,INK);},
  flower:function(){return line('M64 190Q70 140 62 96','#5fae8a',7)+oval(84,148,20,8,'#7dc19c',-34)+petals(62,70,26,'#fffdf8')+circ(62,70,16,'#f3c04f')+
    el('rect',{x:124,y:104,width:38,height:86,rx:6,fill:'#9fd3ec'})+el('rect',{x:124,y:104,width:13,height:86,rx:6,fill:'#c5e5f3'})+line('M143 104V92',INK,3.4)+path('M143 42C130 62 126 72 130 82C134 94 152 94 156 82C160 72 156 62 143 42Z','#f0a04b')+path('M143 62C137 72 136 78 138 83C140 89 146 89 148 83C150 78 149 72 143 62Z','#fbe9a6');},
  bee:function(){return line('M14 150q20 26 44 8t30-18',INK,3,{'stroke-dasharray':'2 9'})+oval(96,62,20,36,'#fffdf8',-24)+oval(126,60,18,32,'#eaf4fa',18)+oval(108,110,52,36,'#f3bf45')+path('M88 77Q78 110 88 143Q98 147 106 146Q96 110 106 74Q96 74 88 77Z',INK)+path('M122 76Q114 110 122 144Q132 141 139 138Q132 110 139 82Q132 78 122 76Z',INK)+path('M58 104L40 110L58 117Z',INK)+circ(158,104,20,INK)+circ(163,100,4,PAPER)+line('M160 86Q162 70 174 66M168 90Q176 78 188 78',INK,3.4);},
  snake:function(){return line('M30 158H128Q160 158 160 134T128 110H76Q48 110 48 86T76 62H124','#4f9a79',28)+line('M30 158H128Q160 158 160 134T128 110H76Q48 110 48 86T76 62H124','#8bd0a8',8,{'stroke-dasharray':'1 20'})+oval(138,58,28,20,'#4f9a79')+circ(146,51,4.6,PAPER)+circ(147,51,2.4,INK)+line('M166 61h15m0 0l7-5m-7 5l7 5','#d9785f',3.4);},
  bear:function(){return oval(100,172,86,13,'#a99fd6')+path('M22 170Q20 92 92 88Q176 84 180 170Z','#9a7763')+circ(44,112,14,'#9a7763')+circ(44,112,7,'#c9a58d')+circ(92,110,14,'#9a7763')+circ(92,110,7,'#c9a58d')+circ(68,136,37,'#ad8972')+oval(66,150,18,13,'#dcc0aa')+oval(66,143,7,5,INK)+line('M44 130q6 6 12 0M78 130q6 6 12 0',INK,3.2)+line('M128 60h18l-18 20h18M156 26h13l-13 15h13',INK,4);},
  ground:function(){var c=['#fbe9a6','#f8c9a8','#b8e4cc','#f0a98c','#cfc8ee'],s='',y=178;[78,64,50,37,25].forEach(function(w,i){var h=17-i*1.6;y-=h;s+=oval(100+[0,4,-3,3,0][i],y,w,h,'rgba(29,36,51,.14)')+oval(100+[0,4,-3,3,0][i],y-3,w,h,c[i]);y-=h-2;});return s;},
  quiet:function(){return circ(100,100,86,PAPER,.5)+line('M100 18A82 82 0 1 1 29 59',INK,6)+THINGS.bell();},
  bell:function(){return circ(100,54,8,'#b97f3f')+path('M58 132Q66 122 66 100Q66 62 100 62T134 100Q134 122 142 132Z','#e2ab62')+path('M58 132Q66 122 66 100Q66 62 100 62Q82 76 82 104Q82 124 76 132Z','#f2c784')+el('rect',{x:52,y:130,width:96,height:10,rx:5,fill:'#b97f3f'})+circ(100,147,9,'#b97f3f');}
};
function thing(name){return '<svg viewBox="0 0 200 200" aria-hidden="true">'+(THINGS[name]?THINGS[name]():'')+'</svg>';}
return {scene:scene,thing:thing,has:function(n){return !!THINGS[n];}};
})();

// The pictures on the site's pages, drawn as SVG in the same style as the practice app (/app/art.js, which must load first).
// There are no words in here, so English and Spanish pages share it. Markup it looks for:
//   <i class="pa" data-thing="kite"></i>          one object in a 200 by 200 box
//   <i class="pa" data-scene="ocean"></i>         a whole landscape from the practice app, drawn to fit
//   <div class="pa-sky" data-sky="dawn" data-on="kite:.8:1"></div>   the landscape behind a page's title;
//       data-on puts things on the hill, as name:how far across (0 to 1):size
// Every picture is decoration: it is hidden from screen readers and the page reads the same without it.
(function(){
'use strict';
var A=window.tkmArt;if(!A)return;
var I='#1d2433',P='#fffdf8',B='#fbe9a6',Y='#f3c04f',O='#f0a04b',R='#e58f72',K='#f8c9a8',L='#cfc8ee',V='#9a8fd0',S='#9fd3ec',D='#5f9fc9',M='#b8e4cc',G='#7dc19c',F='#4f9a79',W='#9a7763',T='#dcc0aa',H='#d98f6c';
function p(d,c,o){return '<path d="'+d+'" fill="'+c+'"'+(o?' opacity="'+o+'"':'')+'/>';}
function l(d,c,w,x){return '<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"'+(x?' '+x:'')+'/>';}
function c(x,y,r,f,o){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"'+(o?' opacity="'+o+'"':'')+'/>';}
function e(x,y,a,b,f,t){return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+f+'"'+(t?' transform="rotate('+t+' '+x+' '+y+')"':'')+'/>';}
function r(x,y,w,h,q,f,t){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+q+'" fill="'+f+'"'+(t?' transform="rotate('+t+' '+(x+w/2)+' '+(y+h/2)+')"':'')+'/>';}
function puff(x,y,s,f){return '<g fill="'+f+'">'+[[-.98,.1,.4],[-.5,-.2,.52],[.14,-.36,.64],[.74,-.08,.48],[1.12,.14,.36]].map(function(q){return '<circle cx="'+(x+q[0]*s)+'" cy="'+(y+q[1]*s)+'" r="'+q[2]*s+'"/>';}).join('')+'<rect x="'+(x-.98*s)+'" y="'+y+'" width="'+2.1*s+'" height="'+.5*s+'"/></g>';}
function star(x,y,q,f){var d='';for(var i=0;i<10;i++){var a=Math.PI*(i/5-.5),k=i%2?q*.48:q;d+=(i?'L':'M')+(x+k*Math.cos(a)).toFixed(1)+' '+(y+k*Math.sin(a)).toFixed(1);}return '<path d="'+d+'Z" fill="'+f+'" stroke="'+f+'" stroke-width="'+q*.16+'" stroke-linejoin="round"/>';}
function heart(x,y,s,f){return p('M'+x+' '+(y+s*.9)+'C'+(x-s*1.5)+' '+(y-s*.1)+' '+(x-s*.9)+' '+(y-s*1.1)+' '+x+' '+(y-s*.35)+'C'+(x+s*.9)+' '+(y-s*1.1)+' '+(x+s*1.5)+' '+(y-s*.1)+' '+x+' '+(y+s*.9)+'Z',f);}
function hand(f){return [[38,116,70,142],[64,54,82,112],[98,38,100,110],[131,52,119,112],[160,80,136,124]].map(function(q){return l('M'+q[0]+' '+q[1]+'L'+q[2]+' '+q[3],f,29);}).join('')+p('M66 112Q66 100 80 100H122Q142 100 142 120V156Q142 192 104 192Q66 190 62 150Z',f);}
function zig(x,y,f){return l('M'+x+' '+y+'l14 -12m-14 12l18 2m-18 -2l8 14',f,5);}
function person(x,y,s,skin,top){return p('M'+(x-26*s)+' '+(y+58*s)+'Q'+(x-26*s)+' '+(y+20*s)+' '+x+' '+(y+20*s)+'T'+(x+26*s)+' '+(y+58*s)+'Z',top)+c(x,y,17*s,skin);}

var N={
  // the senses and the body
  eye:function(){return p('M14 104Q100 20 186 104Q100 180 14 104Z',P)+l('M14 104Q100 20 186 104Q100 180 14 104Z',I,6)+c(100,101,38,D)+c(100,101,19,I)+c(112,89,7,P)+l('M44 52l-10-14M100 36V18M156 52l10-14',I,6);},
  hand:function(){return hand(H);},
  ear:function(){return p('M64 92Q60 34 108 32Q154 34 152 84Q150 112 128 128Q118 138 114 156Q106 180 84 172Q70 166 72 146Q74 128 68 116Z',H)+l('M84 88Q82 54 108 54Q132 56 130 84Q128 102 110 112Q98 122 104 136',"#b06a49",8)+l('M172 56q14 30 0 62M30 62q-12 26 0 52',D,7);},
  nose:function(){return p('M108 30Q96 80 74 112Q58 138 84 150Q96 156 108 152Q124 160 138 148Q150 136 138 118Q126 84 128 30Z',H)+e(95,143,9,5,'#a25f40')+e(126,142,8,5,'#a25f40')+l('M62 184q-16-12 0-22t0-20M34 178q-14-10 0-20t0-18',G,6);},
  breath:function(){return l('M22 76H122a24 24 0 1 0 -24 -26',D,12)+l('M22 106H156a24 24 0 1 1 -24 26',S,12)+l('M44 136H96a19 19 0 1 1 -19 20',V,12);},
  feet:function(){function foot(x,y,t,f){return '<g transform="translate('+x+' '+y+') rotate('+t+')">'+p('M-20 -18Q-22 -44 0 -44T20 -14Q16 4 12 16Q16 46 -2 48T-16 18Q-18 0 -20 -18Z',f)+c(-17,-54,8,f)+c(-4,-60,6.5,f)+c(7,-59,5.6,f)+c(16,-53,5,f)+c(23,-45,4.4,f)+'</g>';}return foot(66,128,-10,H)+'<g transform="translate(200 0) scale(-1 1)">'+foot(62,78,-10,'#b77350')+'</g>';},
  push:function(){var s='';for(var i=0;i<5;i++)for(var j=0;j<3;j++)s+=r(112+j*34-(i%2?17:0),22+i*32,30,27,4,i+j&1?'#e9a78b':R);return '<g><clipPath id="pa-w"><rect x="112" y="18" width="76" height="164" rx="8"/></clipPath><g clip-path="url(#pa-w)">'+r(108,14,90,176,0,K)+s+'</g></g>'+l('M14 142L84 106M14 96L84 70',D,24)+l('M84 106l16 -20M84 70l16 -20M86 108l18 0M86 72l18 0M84 104l12 16M84 68l12 16',H,12);},
  ball:function(){return c(100,100,52,G)+p('M100 48A52 52 0 0 1 100 152Q128 100 100 48Z',F,.5)+e(80,76,13,8,P,-36)+l('M28 62l16 10M20 100h18M28 138l16-10M172 62l-16 10M180 100h-18M172 138l-16-10',I,6);},
  raise:function(){return c(84,76,32,H)+p('M54 70Q50 36 86 38T116 74Q92 70 84 56Q74 70 54 70Z','#5b4638')+p('M36 192Q34 118 84 118T132 192Z',V)+l('M118 142L150 86V40',V,25)+l('M150 52V34',H,20)+c(73,82,3.6,I)+c(95,82,3.6,I)+l('M76 93q8 7 16 0',I,4);},
  stop:function(){return c(100,100,84,K)+'<g transform="translate(34 30) scale(.66)">'+hand(H)+'</g>';},
  closed:function(){return p('M18 84Q100 168 182 84Q160 40 100 40T18 84Z',L)+l('M18 84Q100 168 182 84',I,7)+l('M48 118l-12 18M82 130l-5 21M118 130l5 21M152 118l12 18',I,6);},
  brain:function(){return p('M100 44Q84 20 58 34Q32 36 34 66Q12 84 28 110Q22 142 54 148Q70 172 100 154Z',K)+p('M100 44Q116 20 142 34Q168 36 166 66Q188 84 172 110Q178 142 146 148Q130 172 100 154Z','#f0b39a')+l('M100 44V154M62 62q18 0 16 20M44 104q20-10 30 8M70 142q-2-20 14-22M138 62q-18 0-16 20M156 104q-20-10-30 8M130 142q2-20-14-22',"#c9785a",5);},
  group:function(){return person(52,82,1.15,H,G)+person(148,82,1.15,'#8a5a42',O)+person(100,96,1.35,'#f0c3a2',V);},
  // feelings and weather
  heart:function(){return heart(100,100,68,'#e88f8f')+e(66,76,9,17,P,34);},
  sun:function(){var s='';for(var i=0;i<8;i++)s+='<g transform="rotate('+i*45+' 100 100)">'+l('M100 24V10',Y,10)+'</g>';return s+c(100,100,58,B)+c(100,100,44,Y)+c(86,94,4,I)+c(114,94,4,I)+l('M86 110q14 12 28 0',I,5);},
  moon:function(){return p('M118 22A80 80 0 1 0 176 132A66 66 0 0 1 118 22Z',B)+p('M118 22A80 80 0 1 0 176 132A78 78 0 0 1 60 150A82 82 0 0 1 118 22Z',Y,.55)+star(148,62,15,P)+star(178,94,8,P)+star(168,28,8,P);},
  weather:function(){return c(128,70,50,B,.8)+c(128,70,36,Y)+puff(88,112,46,P)+l('M58 158l-7 20M92 158l-7 20M126 158l-7 20',D,8);},
  storm:function(){return puff(100,74,54,'#8d97b5')+p('M106 96L74 142H98L86 186L132 128H106L118 96Z',Y);},
  rain:function(){return puff(98,78,54,P)+l('M50 122l-10 26M82 122l-10 26M114 122l-10 26M146 122l-10 26M68 158l-8 20M100 158l-8 20M132 158l-8 20',D,8);},
  rainbow:function(){return [[78,R],[64,Y],[50,G],[36,S]].map(function(q){return l('M'+(100-q[0])+' 138A'+q[0]+' '+q[0]+' 0 0 1 '+(100+q[0])+' 138',q[1],14);}).join('')+puff(36,142,20,P)+puff(162,142,20,P);},
  wave:function(){return p('M8 168Q20 66 104 48Q160 44 168 92Q142 72 124 92Q108 114 138 132Q166 146 192 140V176H8Z',D)+p('M8 168Q40 90 104 76Q84 104 104 132Q134 160 192 154V182H8Z',S)+l('M168 92Q142 72 124 92M150 62q-20-16-50-6',P,7);},
  mountain:function(){return p('M6 172L84 46L134 124L154 96L196 172Z',V)+p('M84 46L60 85L74 80L86 92L98 82L110 86Z',P)+p('M154 96L142 113L154 110L166 118Z',P)+p('M0 176Q50 146 104 164T200 158V182H0Z',G);},
  kettle:function(){return l('M62 92Q100 38 138 92',I,9)+p('M44 100H156Q176 172 150 176H50Q24 172 44 100Z',R)+p('M158 116L188 96L192 106L166 142Z',R)+r(40,92,120,14,7,'#c96f52')+c(100,86,8,I)+l('M176 82q-10-12 2-22t0-22M150 60q-8-10 2-18t0-18',D,6)+e(70,136,8,18,P,10).replace('/>',' opacity=".5"/>');},
  snowman:function(){return e(100,182,62,10,'#c9d8e8')+c(100,142,42,P)+c(100,82,30,P)+r(74,104,52,13,6,R)+l('M120 112l8 28',R,12)+p('M100 82l24 5l-24 6Z',O)+c(90,74,4,I)+c(110,74,4,I)+c(100,140,4,I)+c(100,158,4,I)+r(72,48,56,8,4,I)+r(82,22,36,30,4,I);},
  // animals
  teddy:function(){return e(100,186,54,8,'rgba(29,36,51,.14)')+c(60,44,18,W)+c(140,44,18,W)+c(60,44,9,T)+c(140,44,9,T)+e(100,142,46,46,W)+e(100,146,28,30,T)+e(48,128,14,26,W,34)+e(152,128,14,26,W,-34)+e(66,178,22,15,W)+e(134,178,22,15,W)+c(100,72,44,'#ad8972')+e(100,86,20,15,T)+e(100,79,8,6,I)+c(82,66,4.6,I)+c(118,66,4.6,I)+l('M92 91q8 7 16 0',I,4);},
  snail:function(){return p('M18 168Q60 176 150 170Q186 168 186 134Q186 116 170 118Q156 120 154 140Q150 156 112 156H60Q34 158 18 168Z','#e6b48f')+l('M166 118L156 92M178 118L186 92','#e6b48f',7)+c(156,90,6,I)+c(186,90,6,I)+c(92,108,54,V)+l('M92 108q10-14 20 0t-14 22t-36-16t24-40t52 20t-22 58',P,7)+l('M170 142q7 5 13-1',I,4);},
  rabbit:function(){return e(74,46,14,42,'#cdbfb4',-8)+e(74,48,7,30,K,-8)+e(122,46,14,42,'#cdbfb4',8)+e(122,48,7,30,K,8)+e(98,158,46,34,'#cdbfb4')+c(98,106,40,'#ded3ca')+c(84,100,5,I)+c(112,100,5,I)+p('M92 112H104L98 120Z',R)+l('M98 120v6M88 128q10 6 20 0',I,4)+c(146,166,14,P);},
  frog:function(){return e(100,182,72,9,'rgba(29,36,51,.14)')+e(100,138,62,42,G)+e(100,150,38,28,M)+e(42,164,28,15,F,-16)+e(158,164,28,15,F,16)+c(66,76,24,G)+c(134,76,24,G)+e(100,100,54,30,G)+c(66,74,14,P)+c(134,74,14,P)+l('M54 76q12 9 24 0M122 76q12 9 24 0',I,5)+l('M70 108q30 18 60 0',I,5);},
  cow:function(){return p('M40 54Q24 36 30 20Q46 30 60 44ZM160 54Q176 36 170 20Q154 30 140 44Z',T)+e(34,74,24,13,I,16)+e(166,74,24,13,I,-16)+p('M52 54Q100 24 148 54Q156 110 138 142H62Q44 110 52 54Z',P)+p('M102 40Q150 40 150 82Q128 100 110 78Q100 58 102 40Z',I)+e(100,146,48,34,K)+e(82,142,6,9,R)+e(118,142,6,9,R)+c(78,88,6,I)+c(124,82,6,P)+l('M84 162q16 9 32 0',I,4);},
  elephant:function(){return e(96,186,70,8,'rgba(29,36,51,.14)')+p('M20 180V110Q20 62 72 60H110V180H88V146H46V180Z','#9fb0cb')+c(132,82,42,'#b4c2d8')+e(98,84,28,38,'#8799b8')+p('M150 102Q176 104 174 136Q172 164 188 166Q192 178 176 178Q152 174 154 140Q154 124 140 122Z','#b4c2d8')+c(144,74,4.6,I)+l('M20 112q-12 10-8 32','#9fb0cb',7);},
  // calm things and places
  cushion:function(){return e(100,172,82,10,'rgba(29,36,51,.14)')+p('M22 126Q14 94 60 92H140Q186 94 178 126Q190 168 140 166H60Q10 168 22 126Z',V)+p('M28 116Q24 92 60 92H140Q176 92 172 116Q100 134 28 116Z',L)+c(100,108,7,V)+p('M58 82Q52 52 84 54H118Q150 54 142 82Q148 100 118 98H82Q54 102 58 82Z',Y)+c(100,76,5,O);},
  rug:function(){return e(100,122,90,52,R)+e(100,120,72,40,B)+e(100,119,52,28,G)+e(100,118,30,15,P)+l('M12 140l-6 10M30 158l-6 10M58 170l-4 11M100 174v12M142 170l4 11M170 158l6 10M188 140l6 10',R,6);},
  sandtimer:function(){return p('M62 34H138Q138 76 108 100Q138 124 138 166H62Q62 124 92 100Q62 76 62 34Z','#e9f4fa')+p('M72 60H128Q122 80 100 96Q78 80 72 60Z',O)+p('M68 166Q72 140 100 134T132 166Z',O)+l('M100 96V136',O,5)+r(48,20,104,18,9,W)+r(48,162,104,18,9,W);},
  sphere:function(){var s='';for(var i=0;i<6;i++)s+='<ellipse cx="100" cy="100" rx="74" ry="28" fill="none" stroke="'+[R,Y,G,S,V,O][i]+'" stroke-width="9" transform="rotate('+i*30+' 100 100)"/>';return s+c(100,100,10,I);},
  basket:function(){return r(48,40,46,66,7,S,-12)+r(82,30,46,70,7,B,2)+r(112,42,44,66,7,K,14)+c(104,62,12,G)+p('M26 92H174L158 172Q156 180 146 180H54Q44 180 42 172Z','#d9a566')+l('M34 116H166M39 140H161',"#b97f3f",6)+r(20,84,160,16,8,"#b97f3f");},
  lamp:function(){return p('M30 190L66 84H134L170 190Z',B,.6)+r(94,84,12,88,4,W)+e(100,176,38,10,W)+p('M70 24H130L154 92H46Z',Y)+p('M70 24H92L78 92H46Z',B);},
  headphones:function(){return l('M34 122V100A66 66 0 0 1 166 100V122',I,13)+r(18,104,40,62,17,G)+r(142,104,40,62,17,G)+r(46,98,20,74,10,M)+r(134,98,20,74,10,M);},
  lappad:function(){return r(22,54,156,100,20,S)+r(22,54,156,100,20,'rgba(29,36,51,.06)')+l('M74 60V148M126 60V148M28 104H172',P,5,'stroke-dasharray="2 11"')+star(48,80,10,B)+star(100,126,10,B)+star(152,80,10,B);},
  liquid:function(){return r(62,18,76,164,18,'#eaf4fa')+r(54,14,92,22,9,V)+r(54,164,92,22,9,V)+p('M68 130Q84 120 100 130T132 130V164H68Z',D)+c(86,62,8,D)+c(108,80,10,D)+c(92,104,7,D)+c(116,112,5,D)+r(72,44,9,80,4,P);},
  cover:function(){return p('M40 86L14 186H186L160 86Z',B,.7)+r(20,44,160,44,10,S)+puff(64,68,15,P)+puff(130,70,18,P)+l('M50 44V18M150 44V18',I,6);},
  jar:function(){return p('M56 52H144V64Q166 74 166 98V160Q166 182 144 182H56Q34 182 34 160V98Q34 74 56 64Z','#dff0f8')+p('M36 104H164V160Q164 180 144 180H56Q36 180 36 160Z',L)+r(50,24,100,32,9,R)+[[60,126,Y],[86,148,R],[116,128,G],[142,152,Y],[74,168,P],[104,168,Y],[134,172,P],[96,116,P]].map(function(q){return star(q[0],q[1],8,q[2]);}).join('');},
  globe:function(){return c(100,88,68,'#dcecf6')+p('M36 110Q100 84 164 110Q150 156 100 156T36 110Z',P)+p('M100 42L72 78H84L62 112H138L116 78H128Z',F)+[[56,70],[74,44],[140,62],[148,92],[128,34]].map(function(q){return c(q[0],q[1],5,P);}).join('')+p('M50 144H150L164 186H36Z',R);},
  candle:function(){return A.thing('flower').replace(/^<svg[^>]*>|<\/svg>$/g,'');},
  campfire:function(){return p('M100 18C106 58 152 74 148 122A48 46 0 0 1 52 122C50 92 72 86 76 58C90 66 94 78 94 86C102 68 104 44 100 18Z',O)+p('M102 82C106 106 126 112 124 136A24 24 0 0 1 76 136C76 116 92 112 102 82Z',B)+l('M44 180L156 156M44 156L156 180',W,17);},
  porch:function(){return c(100,104,86,B,.7)+l('M100 12V34',I,8)+p('M58 66L78 34H122L142 66Z',I)+p('M62 66H138L128 156H72Z',B)+c(100,112,22,Y)+r(66,154,68,14,5,I)+l('M86 68L90 152M114 68L110 152',I,5);},
  town:function(){return c(154,40,18,B)+p('M14 182V104L46 72L78 104V182Z',V)+p('M70 182V82L106 46L142 82V182Z','#7f86b8')+p('M132 182V114L160 88L188 114V182Z',V)+[[34,116],[34,146],[92,92],[112,92],[92,122],[152,126]].map(function(q){return r(q[0],q[1],14,17,3,B);}).join('')+r(98,150,18,32,3,I)+r(6,178,188,9,4,F);},
  house:function(){return p('M34 92V178H166V92L100 34Z',K)+l('M20 100L100 30L180 100',R,15)+r(84,118,34,60,6,F)+c(110,150,3.6,B)+r(48,112,24,26,4,S)+r(130,112,24,26,4,S)+heart(100,82,13,R);},
  school:function(){return r(16,96,168,86,5,K)+p('M58 182V80L100 48L142 80V182Z',R)+l('M100 48V16',I,5)+p('M102 16H134L124 26L134 36H102Z',G)+c(100,92,14,P)+l('M100 84v8h7',I,4)+r(84,138,32,44,5,I)+[[28,116],[28,146],[152,116],[152,146]].map(function(q){return r(q[0],q[1],20,18,3,S);}).join('');},
  door:function(){return r(40,18,120,168,8,W)+p('M52 30H148V186H52Z',B)+p('M52 30L112 48V186L52 186Z',G)+c(100,120,5,I)+r(66,64,28,34,5,M);},
  bed:function(){return r(14,58,16,118,7,W)+r(170,92,16,84,7,W)+r(22,122,156,36,8,P)+r(32,96,46,32,13,P)+p('M70 106H172Q180 106 180 116V152H70Z',S)+p('M70 106H92V152H70Z',D)+star(122,128,9,B)+star(154,128,9,B)+p('M128 24a24 24 0 1 0 26 32a20 20 0 0 1-26-32Z',Y);},
  couch:function(){return l('M12 38Q56 64 100 38T188 38',I,4)+[[34,48,Y],[62,50,R],[100,38,G],[136,50,Y],[166,48,V]].map(function(q){return c(q[0],q[1]+5,7,q[2]);}).join('')+r(34,84,132,66,20,W)+r(12,106,42,60,18,'#ad8972')+r(146,106,42,60,18,'#ad8972')+r(50,126,100,36,10,T)+l('M100 128V160',W,4)+l('M32 168v14M168 168v14',I,8);},
  chair:function(){return r(108,16,74,92,6,S)+l('M145 16V108M108 62H182',P,6)+p('M34 62Q34 44 52 44Q70 44 72 64L80 120H136Q150 122 148 138H44Z',G)+r(38,128,112,20,9,F)+l('M52 148L42 186M136 148L146 186',W,9);},
  mats:function(){return [[36,S],[84,K],[132,M]].map(function(q,i){return p('M'+(q[0]+16)+' 76H'+(q[0]+44)+'L'+(q[0]+38+(i-1)*14)+' 182H'+(q[0]-4+(i-1)*14)+'Z',q[1]);}).join('')+person(64,68,.9,H,V)+person(112,60,.9,'#8a5a42',O)+person(160,68,.9,'#f0c3a2',G);},
  // school things
  backpack:function(){return l('M74 40Q74 14 100 14T126 40',I,9)+p('M36 182V90Q36 34 100 34T164 90V182Q164 188 156 188H44Q36 188 36 182Z',R)+r(54,118,92,58,11,K)+l('M54 138H146',W,5)+r(92,130,16,18,5,Y)+l('M66 84H134',P,7);},
  pencil:function(){return '<g transform="rotate(45 100 100)">'+r(82,10,36,24,8,'#e88f8f')+r(82,30,36,12,0,'#c3cbd8')+r(82,42,36,106,0,Y)+r(94,42,12,106,0,B)+p('M82 148H118L100 188Z',T)+p('M93 172H107L100 188Z',I)+'</g>';},
  crayons:function(){return [[44,R,-9],[72,Y,-3],[100,G,2],[128,S,8]].map(function(q){return '<g transform="rotate('+q[2]+' '+q[0]+' 180)">'+p('M'+q[0]+' 48L'+(q[0]+12)+' 26L'+(q[0]+24)+' 48Z',q[1])+r(q[0],46,24,100,4,q[1])+r(q[0],66,24,10,0,'rgba(29,36,51,.2)')+'</g>';}).join('')+p('M26 108H174L166 186H34Z',V)+star(100,146,19,B);},
  book:function(){return p('M100 54Q62 30 14 44V160Q62 146 100 170Q138 146 186 160V44Q138 30 100 54Z',V)+p('M100 62Q66 40 24 50V150Q66 138 100 160Z',P)+p('M100 62Q134 40 176 50V150Q134 138 100 160Z','#f3eddd')+l('M40 76q22-3 42 6M40 98q22-3 42 6M40 120q22-3 42 6',S,6)+heart(138,98,18,'#e88f8f');},
  shelf:function(){return r(22,24,156,160,8,W)+r(34,36,132,62,3,T)+r(34,110,132,62,3,T)+[[40,R,46],[56,S,54],[72,Y,42],[88,G,52],[124,V,48],[140,O,54]].map(function(q){return r(q[0],98-q[2],13,q[2],2,q[1]);}).join('')+[[42,G,50],[58,V,44],[108,S,52],[124,R,46],[140,Y,54]].map(function(q){return r(q[0],172-q[2],13,q[2],2,q[1]);}).join('');},
  poster:function(){return r(40,14,120,172,8,P)+r(40,14,120,172,8,'rgba(159,211,236,.35)')+r(58,40,84,84,10,P)+l('M66 48H134V116H66Z',R,7)+c(134,48,9,I)+c(100,82,20,L)+c(100,82,10,Y)+l('M66 146H134M80 164H120',I,7)+c(100,24,5,R);},
  cards:function(){return r(34,50,74,108,11,S,-14)+r(62,42,74,108,11,Y,0)+r(92,50,74,108,11,P,13)+heart(130,104,17,'#e88f8f');},
  calendar:function(){var s='';for(var i=0;i<5;i++)s+=r(38+i*26,100,19,19,5,[Y,R,G,S,V][i])+r(38+i*26,132,19,19,5,'#ece7da');return r(22,36,156,140,15,P)+p('M22 74V50Q22 36 36 36H164Q178 36 178 50V74Z',R)+l('M62 24V48M138 24V48',I,9)+s;},
  clock:function(){return c(100,104,76,R)+c(100,104,62,P)+l('M100 58v6M100 144v6M54 104h6M140 104h6',I,6)+l('M100 104V72M100 104L124 116',I,8)+c(100,104,7,I)+l('M42 40L26 54M158 40L174 54',R,16);},
  board:function(){return r(14,30,172,116,9,W)+r(24,40,152,96,4,F)+l('M44 110q14-44 28 0t28 0t28 0t28 0',P,6)+c(58,64,10,B)+l('M50 146L36 186M150 146L164 186',W,9)+r(84,138,34,8,3,P);},
  screen:function(){return r(22,32,156,106,12,I)+r(32,42,136,86,5,S)+c(132,70,15,B)+p('M32 104Q70 82 104 102T168 98V123Q168 128 163 128H37Q32 128 32 123Z',G)+p('M6 146H194L184 164Q182 168 176 168H24Q18 168 16 164Z','#c3cbd8');},
  call:function(){return r(18,34,164,110,12,I)+[[27,43,S,H,G],[103,43,B,'#8a5a42',V],[27,92,L,'#f0c3a2',D],[103,92,M,'#c98a64',R]].map(function(q){return '<svg x="'+q[0]+'" y="'+q[1]+'" width="70" height="43" viewBox="0 0 70 43">'+r(0,0,70,43,5,q[2])+person(35,18,.62,q[3],q[4])+'</svg>';}).join('')+p('M4 152H196L186 170H14Z','#c3cbd8');},
  tablet:function(){return r(40,14,120,172,16,I)+r(50,30,100,136,5,L)+p('M84 74L128 98L84 122Z',P)+c(100,176,4.6,P);},
  phone:function(){return r(54,10,92,180,18,I)+r(62,28,76,142,6,B)+c(100,98,32,R,.35)+c(100,98,22,S)+c(100,98,10,P);},
  download:function(){return r(38,16,124,120,12,P)+l('M58 44H142M58 66H120',S,8)+l('M100 78V156',G,17)+p('M66 142H134L100 184Z',G);},
  folder:function(){return p('M18 54Q18 42 30 42H78L94 60H170Q182 60 182 72V86H18Z',D)+r(40,52,118,70,7,P)+l('M56 72H140',B,8)+p('M14 88Q14 80 24 80H176Q186 80 186 90L178 160Q176 172 164 172H36Q24 172 22 160Z',S);},
  mail:function(){return r(18,46,164,112,14,P)+p('M18 62Q18 46 34 46H166Q182 46 182 62L100 118Z',K)+l('M24 150L76 104M176 150L124 104',T,5)+c(100,106,17,'#e88f8f')+heart(100,107,9,P);},
  lock:function(){return l('M64 92V66A36 36 0 0 1 136 66V92',I,15)+r(36,86,128,98,18,Y)+c(100,126,13,I)+l('M100 130V154',I,11);},
  bag:function(){return l('M70 70Q70 24 100 24T130 70',W,9)+p('M36 62H164L176 180Q176 188 168 188H32Q24 188 24 180Z',G)+heart(100,122,25,P);},
  link:function(){return l('M88 112a27 27 0 0 0 40 2l26-26a27 27 0 0 0-39-39l-13 13',D,16)+l('M112 88a27 27 0 0 0-40-2l-26 26a27 27 0 0 0 39 39l13-13',V,16);},
  // ideas
  speech:function(){return p('M20 36H150Q166 36 166 52V108Q166 124 150 124H82L50 156V124H36Q20 124 20 108Z',P)+heart(93,80,23,'#e88f8f')+p('M112 138H170Q184 138 184 126V80Q196 84 196 98V146Q196 160 182 160V184L158 160H124Q112 158 112 138Z',S);},
  question:function(){return p('M100 18A78 70 0 1 1 64 150L34 180V134A78 70 0 0 1 100 18Z',P)+l('M78 70Q78 48 101 48T124 70Q124 86 104 92V106',V,13)+c(104,128,8,V);},
  bubbles:function(){return [[70,112,46,S],[136,70,34,L],[140,146,24,K],[62,40,18,M]].map(function(q){return c(q[0],q[1],q[2],q[3],.75)+'<circle cx="'+q[0]+'" cy="'+q[1]+'" r="'+q[2]+'" fill="none" stroke="'+P+'" stroke-width="5"/>'+e(q[0]-q[2]*.38,q[1]-q[2]*.42,q[2]*.2,q[2]*.12,P,-36);}).join('');},
  gift:function(){return r(34,96,132,86,8,S)+r(24,68,152,34,8,D)+r(88,68,24,114,0,B)+l('M100 66Q58 64 60 42Q66 20 100 66Q134 20 140 42Q142 64 100 66Z',Y,11);},
  star:function(){return star(100,104,78,Y)+c(84,98,5,I)+c(116,98,5,I)+l('M84 116q16 13 32 0',I,5);},
  sprout:function(){return p('M50 128H150L138 184Q137 190 130 190H70Q63 190 62 184Z',R)+r(42,116,116,20,8,'#c96f52')+l('M100 118V62',F,8)+p('M100 76Q56 82 44 36Q92 30 100 76Z',G)+p('M100 62Q102 18 154 18Q154 64 100 62Z','#8bd0a8');},
  target:function(){return c(100,104,78,R)+c(100,104,58,P)+c(100,104,38,S)+c(100,104,17,Y)+l('M104 100L160 40',I,7)+p('M152 48L156 22L172 30L180 44L160 52Z',G);},
  dice:function(){return r(30,54,104,104,20,P,-9)+[[58,86],[82,106],[106,126],[62,130],[100,82]].map(function(q){return c(q[0],q[1],8.5,I);}).join('')+r(112,24,66,66,14,R,14)+c(145,57,8,P);},
  kite:function(){return p('M112 12L164 72L96 138L54 62Z',R)+p('M112 12L164 72L104 68Z',Y)+p('M96 138L54 62L104 68Z',S)+l('M112 12L96 138M54 62L164 72',P,4)+l('M96 138Q74 156 88 170T62 192',I,4)+p('M84 150l-16-6l4 16ZM84 150l16 8l-2-17Z',V)+p('M76 176l-17-3l6 15ZM76 176l14 10l1-17Z',G);},
  apple:function(){return p('M100 62Q62 36 36 70Q16 118 56 166Q80 190 100 174Q120 190 144 166Q184 118 164 70Q138 36 100 62Z','#e0796a')+e(62,96,9,20,P,20).replace('/>',' opacity=".6"/>')+l('M100 64Q98 38 112 20',W,8)+p('M108 46Q122 20 154 28Q142 56 108 46Z',G);},
  world:function(){return c(100,100,80,S)+p('M44 44Q84 26 92 56Q84 84 60 92Q48 116 28 106Q20 70 44 44ZM104 104Q140 84 168 110Q166 150 128 172Q108 166 112 142Q92 124 104 104ZM120 30Q148 34 164 56Q140 72 126 58Z',G);},
  cart:function(){return l('M12 38H42L66 128H154',I,9)+p('M48 56H182L164 116H64Z',S)+l('M82 58l8 56M112 58v56M144 58l-8 56M52 84H172',P,5)+c(106,40,19,'#e0796a')+r(126,20,28,38,5,Y)+c(80,156,14,I)+c(144,156,14,I)+c(80,156,5,P)+c(144,156,5,P);},
  tooth:function(){return p('M100 48Q66 24 44 50Q24 80 46 116Q52 142 58 168Q68 192 78 166Q84 134 100 134T122 166Q132 192 142 168Q148 142 154 116Q176 80 156 50Q134 24 100 48Z',P)+c(84,84,5,I)+c(116,84,5,I)+l('M84 100q16 13 32 0',I,5)+star(168,34,12,Y);},
  bandage:function(){return '<g transform="rotate(-34 100 100)">'+r(10,66,180,68,34,H)+r(66,66,68,68,8,K)+[[84,84],[100,100],[116,84],[84,116],[116,116]].map(function(q){return c(q[0],q[1],4.4,H);}).join('')+c(38,100,4,K)+c(162,100,4,K)+'</g>';},
  bye:function(){return '<g transform="rotate(12 100 110)">'+hand(H)+'</g>'+l('M26 58q-10 16-6 34M44 42q-4 4-8 8M182 120q6 16-2 32',D,7);},
  window:function(){return r(26,18,148,164,10,W)+r(38,30,124,140,3,S)+c(128,60,17,B)+puff(78,92,21,P)+p('M38 140Q80 118 110 136T162 132V170H38Z',G)+l('M100 30V170M38 100H162',W,8);},
  tree:function(){return l('M100 188V104',W,20)+l('M100 138L66 112M100 128L134 100',W,9)+c(56,92,36,F)+c(144,90,36,F)+c(100,62,48,G)+c(82,48,10,M)+c(118,76,10,M)+c(60,88,8,G);},
  pine:function(){return r(92,150,16,38,3,W)+p('M100 76L44 156H156Z',F)+p('M100 42L54 112H146Z','#62ab89')+p('M100 12L66 70H134Z',G);},
  leaf:function(){return p('M30 168Q20 60 168 30Q176 160 62 158Z',O)+l('M26 182Q70 118 142 58M82 116V82M82 116H122',"#c96f52",7);},
  hotair:function(){return p('M100 8C52 8 34 46 42 80C50 112 78 126 84 140H116C122 126 150 112 158 80C166 46 148 8 100 8Z',R)+p('M100 8C74 20 70 90 90 140H110C130 90 126 20 100 8Z',B)+l('M86 140L88 160M114 140L112 160',I,4)+r(82,158,36,28,6,W);},
  flowers:function(){function fl(x,y,f){var s=l('M'+x+' 190V'+y,F,7);for(var i=0;i<5;i++)s+='<ellipse cx="'+x+'" cy="'+(y-15)+'" rx="10" ry="14" fill="'+f+'" transform="rotate('+i*72+' '+x+' '+y+')"/>';return s+c(x,y,9,Y);}return fl(46,102,P)+fl(100,62,'#f0a9a0')+fl(154,96,L)+e(66,168,20,8,G,-30)+e(120,160,20,8,G,-30);}
};
function thing(n){return N[n]?'<svg viewBox="0 0 200 200" aria-hidden="true">'+N[n]()+'</svg>':A.thing(n);}

// The landscape behind a title. The words sit in the clear sky and the hills take the strip at the bottom.
var SKY={dawn:['#fbe9a6','#f9d3b4','#e6d3e6'],day:['#bfe3f2','#dcf0ee','#fbf1cf'],dusk:['#dcd3f2','#f0d2d8','#fbd9b4'],snow:['#c4d8ea','#dbe7f1','#f3ecdf'],mint:['#cdebd9','#e6f1d8','#fbeec0']},
HILL={dawn:['#cfc8ee','#b9dcea','#b8e4cc'],day:['#c6e6c9','#a9dcc0','#8fcdad'],dusk:['#c5b9e4','#a9b9de','#9fd3c4'],snow:['#d3dfed','#e6eef6','#fffdf8'],mint:['#b9dcea','#a9dcc0','#8fcdad']};
function sky(box){
  var w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;
  var k=box.dataset.sky||'dawn',q=SKY[k],g=HILL[k],small=w<1021,strip=small?96:118,top=h-strip,id='pa-'+k,o='';
  function hill(y,a,len,s,f){var d='M0 '+h;for(var i=0;i<=40;i++){var x=w*i/40;d+='L'+x.toFixed(1)+' '+(y+a*Math.sin(x/len+s)).toFixed(1);}return p(d+'L'+w+' '+h+'Z',f);}
  o='<defs><linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+q[0]+'"/><stop offset=".6" stop-color="'+q[1]+'"/><stop offset="1" stop-color="'+q[2]+'"/></linearGradient></defs><rect width="'+w+'" height="'+h+'" fill="url(#'+id+')"/>';
  var sx=w*.86,sy=small?top-6:h*.34,sr=small?34:54,low=k==='dusk';
  o+=c(sx,sy,sr*2.2,low?P:'#fff3c4',.4)+c(sx,sy,sr*1.55,low?P:'#feeaa8',.5)+c(sx,sy,sr,low?'#fff6dc':'#f9d976');
  if(!small)o+=puff(w*.95,h*.2,26,P)+puff(w*.66,h*.15,19,P);else o+=puff(w*.16,top-4,15,P);
  o+=hill(top+6,13,w/7+40,2,g[0])+hill(top+34,11,w/9+40,.6,g[1]);
  // from the right, so on a phone nothing stands in front of its neighbor
  var left=w;(box.dataset.on||'').split(' ').map(function(t){return t.split(':');}).sort(function(a,b){return b[1]-a[1];}).forEach(function(a){if(!a[0])return;var z=(small?104:236)*(+a[2]||1),up=+a[3]||0,x=Math.min(w*a[1],(small?left:w)-z*.5-(left<w?0:8));left=x-z*.42;
    o+='<svg x="'+(x-z/2).toFixed(1)+'" y="'+(h-(small?30:42)-z*.96-up*(small?40:150)).toFixed(1)+'" width="'+z.toFixed(1)+'" height="'+z.toFixed(1)+'" viewBox="0 0 200 200">'+thing(a[0]).replace(/^<svg[^>]*>|<\/svg>$/g,'')+'</svg>';});
  o+=hill(h-40,9,w/8+40,3.4,g[2]);
  box.innerHTML='<svg viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="xMidYMax slice" aria-hidden="true">'+o+'</svg>';box._w=w;
}
// The hills above the footer, the same on every page
function land(box){var w=Math.max(box.clientWidth,320),h=box.clientHeight||150,s='';
  function hill(y,a,len,t,f){var d='M0 '+h;for(var i=0;i<=40;i++){var x=w*i/40;d+='L'+x.toFixed(1)+' '+(y+a*Math.sin(x/len+t)).toFixed(1);}return p(d+'L'+w+' '+h+'Z',f);}
  function put(n,x,z,b){return '<svg x="'+(w*x-z/2).toFixed(1)+'" y="'+(h-b-z*.95).toFixed(1)+'" width="'+z+'" height="'+z+'" viewBox="0 0 200 200">'+N[n]()+'</svg>';}
  s=hill(h*.5,10,w/8+30,1,L)+hill(h*.64,9,w/10+30,3,'#b9dcea')+put('tree',.1,84,24)+put('tree',.17,58,22)+put('house',.83,70,22)+put('pine',.91,76,20)+(w>760?put('pine',.95,54,20)+put('flowers',.5,40,12):'')+hill(h*.84,6,w/9+30,0,M);
  box.innerHTML='<svg viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="xMidYMax slice" aria-hidden="true">'+s+'</svg>';box._w=w;
}
function draw(root){
  (root||document).querySelectorAll('.pa[data-thing]:empty').forEach(function(x){x.innerHTML=thing(x.dataset.thing);});
  (root||document).querySelectorAll('.pa[data-scene]:empty').forEach(function(x){x.innerHTML=A.scene(x.dataset.scene,420,+x.dataset.h||300);});
}
function start(){
  var f=document.querySelector('body>footer');
  if(f&&!document.querySelector('.pa-land')){var d=document.createElement('div');d.className='pa-land';d.setAttribute('aria-hidden','true');f.parentNode.insertBefore(d,f);}
  draw();
  function wide(){document.querySelectorAll('.pa-sky').forEach(sky);document.querySelectorAll('.pa-land').forEach(land);}
  wide();
  // the title's box changes height when its font arrives, and on a turned phone
  if(window.ResizeObserver){var ro=new ResizeObserver(function(es){es.forEach(function(q){(q.target.classList.contains('pa-sky')?sky:land)(q.target);});});document.querySelectorAll('.pa-sky,.pa-land').forEach(function(x){ro.observe(x);});}
}
window.pageArt={thing:thing,draw:draw,names:Object.keys(N)};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

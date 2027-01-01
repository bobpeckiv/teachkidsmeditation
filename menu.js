(function(){
  var nav=document.querySelector('nav'),btns=[].slice.call(nav.querySelectorAll('.mbtn'));
  function set(b,on){b.setAttribute('aria-expanded',on);document.getElementById(b.getAttribute('aria-controls')).classList.toggle('show',on);}
  function shut(except){btns.forEach(function(b){if(b!==except)set(b,false);});}
  btns.forEach(function(b){b.addEventListener('click',function(){var on=b.getAttribute('aria-expanded')!=='true';shut(b);set(b,on);});});
  document.addEventListener('click',function(e){if(!nav.contains(e.target))shut();});
  document.addEventListener('keydown',function(e){if(e.key!=='Escape')return;var o=btns.filter(function(b){return b.getAttribute('aria-expanded')==='true';})[0];if(o){shut();o.focus();}});
  nav.querySelectorAll('.panel a').forEach(function(a){a.addEventListener('click',function(){shut();});});
})();

// The "how can we help?" quiz, shared by /find/ and /es/ayuda/. Each page calls tkmQuiz(roles, words).
//
// A situation is [id, title, free name, free link, free line, product, fit].
//   product: [name, price, link, line, 'ships' if it's mailed] or null
//   fit (optional) is how the answers change it:
//     only: 'one' or 'group'     show it for just one child, or just a group
//     not: ['teens']             hide it for these ages
//     one, group, '3-5', '6-8', '9-12', teens: {f: [free name, link, line], p: product}
//       swaps the free thing, the product or both. An age wins over one/group.
//
// The age and the one-or-group answer are only held while the page is open. They stay out of the address,
// because the address can reach the visit counters.
// Addresses: #teacher asks for the age, #teacher-pick lists what's going on, #teacher-morning is an answer.
// Old links such as #parent-sleep still open their answer, without an age.
function tkmQuiz(D,T){
'use strict';
const q=document.getElementById('quiz'),AGES=['3-5','6-8','9-12','teens','mix'],s={w:'',id:'',age:'',n:''};
// the picture beside each choice, drawn by /page-art.js
const PICS={parent:'house',teacher:'school',counselor:'speech',meltdown:'storm',hitting:'stop',sleep:'moon',screens:'tablet',scared:'wave',words:'speech',goodbye:'bye',wiggly:'feet',me:'kettle',habit:'sprout',transitions:'bell',morning:'sun','one-kid':'cushion',upset:'wave',restless:'bee',test:'pencil','check-in':'weather','first-week':'backpack','end-of-day':'clock',learn:'board',everything:'shelf',group:'group',read:'book',office:'poster',slips:'cards',spanish:'world'};
const pic=k=>PICS[k]?`<i class="pa" data-thing="${PICS[k]}" aria-hidden="true"></i>`:'';
const btn=(to,label,k)=>`<button type="button" data-go="${to}">${pic(k)}<span>${label}</span></button>`;
const back=to=>`<button type="button" class="back" data-go="${to}">${T.back}</button>`;
const shown=r=>{const f=r[6]||{};return !(f.only&&f.only!==s.n)&&!(f.not||[]).includes(s.age);};
function draw(){
  const h=location.hash.slice(1);
  s.w=Object.keys(D).find(k=>h===k||h.startsWith(k+'-'))||'';
  s.id=s.w&&h.slice(s.w.length+1);
  const role=D[s.w],r=role&&role.rows.find(x=>x[0]===s.id);
  if(!role)q.innerHTML=`<h2>${T.who}</h2><div class="opts who">${Object.keys(D).map(k=>btn(k,D[k].name,k)).join('')}</div><p class="small">${T.crisis}</p>`;
  else if(r)result(r);
  else if(s.id==='pick'&&s.age&&s.n)q.innerHTML=back(s.w)+`<h2>${T.what}</h2>${chosen()}<div class="opts">${role.rows.filter(shown).map(x=>btn(s.w+'-'+x[0],x[1],x[0])).join('')}</div>`;
  else{
    s.n=''; // coming back here keeps the age, and answering the second question moves on
    q.innerHTML=back('find')+`<h2>${T.with}</h2>
<h3 class="ask" id="q-age">${T.ageQ}</h3><div class="chips" role="group" aria-labelledby="q-age">${AGES.map(a=>`<button type="button" data-age="${a}" aria-pressed="${a===s.age}">${T.ages[a]}</button>`).join('')}</div>
<h3 class="ask" id="q-n">${T.nQ}</h3><div class="chips" role="group" aria-labelledby="q-n">${['one','group'].map(n=>`<button type="button" data-n="${n}" aria-pressed="false">${n==='one'?T.one:role.group}</button>`).join('')}</div>`;
  }
  if(window.pageArt)pageArt.draw(q);
}
const chosen=()=>s.age&&s.n?`<p class="small set">${T.ages[s.age]} · ${s.n==='one'?T.one:D[s.w].group}</p>`:'';
function result(r){
  const f=r[6]||{},by=f[s.n]||{},ba=f[s.age]||{},pick=(k,d)=>k in ba?ba[k]:k in by?by[k]:d;
  const free=pick('f',r.slice(2,5)),p=pick('p',r[5]),tip=s.age&&!T.noTip.includes(r[0])&&T.tips[s.age];
  q.innerHTML=back(s.age&&s.n?s.w+'-pick':s.w)+`<h2>${pic(r[0])}${r[1]}</h2>${chosen()}`+
  `<div class="res"><div class="free"><span class="tag">${T.now}</span><h3>${free[0]}</h3><p>${free[2]}</p><a class="btn solid" href="${free[1]}">${T.open}</a></div>`+
  (p?`<div class="buy"><span class="tag">${T.next}</span><h3>${p[0]}</h3><p>${p[3]}</p><a class="btn solid" href="${p[2]}">${p[4]?T.order:T.download}, ${p[1]}</a></div>`:'')+'</div>'+
  (tip?`<p class="tip">${tip}</p>`:'')+
  (r[0]==='me'?`<p class="small">${T.childhelp}</p>`:p?`<p class="small">${p[4]?T.ships:T.pdf}</p>`:'');
}
function go(to){
  location.hash=to;draw();
  const h=q.querySelector('h2');h.tabIndex=-1;h.focus({preventScroll:true});
  if(q.getBoundingClientRect().top<0)q.scrollIntoView({block:'start'});
}
q.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.go)return go(b.dataset.go);
  if(b.dataset.age)s.age=b.dataset.age;else s.n=b.dataset.n;
  if(s.age&&s.n)return go(s.w+'-pick');
  // one answer in: mark it, and wait for the other
  b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));
});
// our own moves are already drawn; drawing again would drop the focus
addEventListener('hashchange',()=>{if(location.hash.slice(1)!==(s.w?s.w+(s.id?'-'+s.id:''):'find'))draw();});
draw();
}

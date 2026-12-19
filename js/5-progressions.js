/* ======================= Roots only: accidental glyphs ======================= */
(()=>{const f=()=>{document.querySelectorAll('#rtc .rtb').forEach(b=>{if(b.dataset.jm)return;const t=b.textContent.trim();const l=t[0],a=t.slice(1);b.dataset.jm=1;b.innerHTML='<span class="rl">'+l+'</span>'+(a==='♭'||a==='b'?'<i class="fl"></i>':(a==='♯'||a==='#')?'<i class="sh"></i>':'')})};f()})();
/* ======================= Roots only: info ======================= */
(()=>{try{}catch(e){}
const h=document.querySelector('#rtc .rth');if(!h||h.querySelector('.rq'))return;const n=document.getElementById('rtn');const w=document.createElement('span');w.className='rqw';const q=document.createElement('button');q.type='button';q.className='rs rq';q.textContent='?';q.setAttribute('aria-label','Info');q.onclick=()=>openInfo('Roots only');w.append(n,q);h.append(w)})();
/* ======================= Chord settings: lock X-chord widths ======================= */
(()=>{let done=0,W=[];const q=()=>[...document.querySelectorAll('#p1 .xwi')];
const apply=()=>{q().forEach((b,i)=>{if(W[i]&&b.dataset.lw!=W[i]){b.dataset.lw=W[i];b.style.minWidth=W[i]+'em';b.style.textAlign='center';b.style.justifyContent='center'}})};
const lock=()=>{if(done)return;const bs=q();if(!bs.length||!bs[0].getBoundingClientRect().width)return;done=1;const j=document.getElementById('js');const s0=[MAMI,j.checked];const keep=bs.map(i=>i.innerHTML);
try{for(const [m,z] of [[false,false],[false,true],[true,false]]){MAMI=m;j.checked=z;bs.forEach(i=>{i.innerHTML='X'+qhP(i.dataset.q);i.style.minWidth=''});bs.forEach((b,i)=>{W[i]=Math.max(W[i]||0,Math.ceil(b.getBoundingClientRect().width/parseFloat(getComputedStyle(b).fontSize)*100)/100)})}}catch(e){}
MAMI=s0[0];j.checked=s0[1];bs.forEach((i,k)=>{i.innerHTML=keep[k]});
apply();new MutationObserver(()=>apply()).observe(document.getElementById('p1'),{childList:true,subtree:true});
if(window.xfitNow)xfitNow();{const mg=document.querySelector('#xwh .xmg'),v=mg&&parseFloat(mg.style.getPropertyValue('--xfs'));if(v&&!document.getElementById('xfsfz')){const st=document.createElement('style');st.id='xfsfz';st.textContent='html body #sett#sett #xwh .xmg{--xfs:'+v+'px!important}';document.head.appendChild(st)}}};
window.xLock=lock})();
/* ======================= Chord settings: tower staff length ======================= */
(()=>{const sv=document.querySelector('#tower svg');if(!sv)return;const L=44,R=258;let busy=0;
const fx=()=>{if(busy)return;busy=1;try{sv.querySelectorAll('line.l').forEach(l=>{const a=+l.getAttribute('x1'),b=+l.getAttribute('x2');if(a===4&&b===319){l.setAttribute('x1',L);l.setAttribute('x2',R)}});
const g=sv.querySelector('g');if(g){const t=g.getAttribute('transform')||'';const m=t.match(/^translate\(([-\d.]+) ([-\d.]+)\)(.*)$/);if(m&&+m[1]===4){g.setAttribute('transform','translate('+L+' '+m[2]+')'+m[3])}}
const vb=(sv.getAttribute('viewBox')||'').split(/\s+/).map(Number);if(vb.length===4&&vb[2]===323){const x=(L+R)/2-vb[2]/2;if(Math.abs(vb[0]-x)>.01)sv.setAttribute('viewBox',[x,vb[1],vb[2],vb[3]].join(' '))}}finally{busy=0}};
new MutationObserver(fx).observe(sv,{childList:true,subtree:true,attributes:true,attributeFilter:['x1','x2','transform','viewBox']});fx()})();
/* ======================= Progressions ======================= */
(function(){
/* ---- progression definitions wired into the chord engine ---- */
var MV=['7♭9','7alt','7♭9♭13','7♯9'],MI=['m6','mMaj7','m7','m9'];
PROG.jA={n:'ii–V–I',s:[[2,MPL,cA],[7,DP,cB],[0,MJ,cA]]};
PROG.jB={n:'vi–ii–V–I',s:[[9,['m7','m7','m9'],cB],[2,MPL,cA],[7,DP,cB],[0,MJ,cA]]};
PROG.jC={n:'iiø–V–i',m:1,s:[[2,['m7♭5'],cA],[7,MV,cB],[0,MI,cA]]};
PROG.jE={n:'iii–vi–ii–V',s:[[4,['m7','m7','m9'],cA],[9,['m7','m7','m9'],cB],[2,MPL,cA],[7,DP,cB]]};
PROG.jF={n:'I–IV–V',s:[[0,MJ,cA],[5,MJ,cB],[7,DP,cA]]};
/* minor versions */
PROG.tvm={n:'i–♭VI–iiø–V',m:1,s:[[0,MI,cA],[8,['maj7','maj9'],cB],[2,['m7♭5'],cA],[7,MV,cB]]};
PROG.jFm={n:'i–iv–V',m:1,s:[[0,MI,cA],[5,['m7','m9','m6'],cB],[7,MV,cA]]};
PROG.tv2m={n:'i–♭VI7–iiø–V',m:1,s:[[0,MI,cA],[8,['7','9','7♯11'],cB],[2,['m7♭5'],cA],[7,MV,cB]]};
PROG.ttm={n:'Minor tritone sub',m:1,s:[[2,['m7♭5'],cA],[1,['7','7♭9'],cB],[0,MI,cA]]};
PROG.svm={n:'Minor sus V–i',m:1,s:[[7,['7sus4'],cA],[7,MV,cB],[0,MI,cA]]};
PROG.chm={n:'Minor ii–V chain',m:1,s:[[4,['m7♭5'],cA],[9,MV,cB],[2,['m7♭5'],cA],[7,MV,cB],[0,MI,cA]]};
PROG.tum={n:'Minor ii–V–i steps',m:1,s:[[4,['m7♭5'],cA],[9,MV,cB],[2,MI,cA],[2,['m7♭5'],cB],[7,MV,cA],[0,MI,cB],[0,['m7♭5'],cA],[5,MV,cB],[10,MI,cA]]};
PROG.ssm={n:'Minor side-step',m:1,s:[[2,['m7♭5'],cA],[7,MV,cB],[1,['m7♭5'],cA],[6,MV,cB],[0,MI,cA]]};
var LIST=[['jA','ii–V–I'],['jB','vi–ii–V–I'],['jC','iiø–V–i'],['tv','I–vi–ii–V'],['tvm','i–♭VI–iiø–V'],['jE','iii–vi–ii–V'],['jF','I–IV–V'],['jFm','i–iv–V'],['tt','Tritone sub'],['ttm','Min tritone sub'],['bd','Backdoor'],['ss','Side-step'],['ssm','Min side-step'],['tv2','I–VI7–ii–V'],['tv2m','i–♭VI7–iiø–V'],['t3','iii–VI7–ii–V'],['td','Dameron'],['ra','Rhythm A'],['dc1','V7–vi'],['dc2','V7–♭VI'],['ch','ii–V chain'],['chm','Min ii–V chain'],['tu','ii–V–I steps'],['tum','Min ii–V–i steps'],['lcM','Major cliché'],['lcm','Minor cliché'],['bt','I7–IV7–♯IV°'],['sv','Sus V–I'],['svm','Min sus V–i'],['dv','Dorian'],['sw','So What'],['rb','III–VI–II–V'],['cl','Coltrane']];
LIST=LIST.filter(function(x){return PROG[x[0]]});LIST.sort(function(a,b){var na=/^[♭♯]?[ivIV]/.test(a[1])?0:1,nb=/^[♭♯]?[ivIV]/.test(b[1])?0:1;return na-nb});
LIST.unshift(['none','NONE']);var NAME={};LIST.forEach(function(x){NAME[x[0]]=x[1]});
/* 'none': no progression type, chords stay free in the key and the bar shows each chord's degree in that key */
function prog(){return on&&cur!=='none'?cur:''}
var cur='none',on=true;/* default: NONE (free chords, degree shown in the bar) */
function save(){try{localStorage.setItem('jmProg2',cur);localStorage.setItem('jmProgOn2',on?'1':'0')}catch(e){}}
function kbtn(){return document.querySelector('main .pw[data-k=numk]')}
function keyOn(){if(window.keyShown)return window.keyShown();try{return JSON.parse(localStorage.getItem('jm-cvis')||'{}').numk!==false}catch(e){return true}}
function showK(){if(window.showKey)return window.showKey();try{const v=JSON.parse(localStorage.getItem('jm-cvis')||'{}');v.numk=true;localStorage.setItem('jm-cvis',JSON.stringify(v))}catch(e){}}
var busy=0;
function engine(){/* push state into the app's chord engine without touching the chosen key */
  var kr=document.querySelector('.kr:checked'),kv=kr?kr.value:'',km=(document.querySelector('.km:checked')||{}).value;
  var v=prog();PG.on=v;PG.k=Math.random()*12|0;PG.s=0;PG.cs=-1;PG.al=0;PG.pi=0;PG.pk=-1;PG.user=kv!=='';
  var r=document.querySelector('.pg[value="'+v+'"]');if(r)r.checked=true;
  if(km){var m=document.querySelector('.km[value="'+km+'"]');if(m)m.checked=true}
  if(kr)kr.checked=true;
  busy=1;try{chg()}finally{busy=0}}
function setOn(x){if(on===x)return;on=x;save();if(on&&!keyOn())showK();engine();sync()}
window.JM_PROG=function(){return prog()};window.jmProgCur=function(){return on?cur:''};window.jmProgSet=function(id,x){if(id&&NAME[id])cur=id;save();if(x){on=true;if(!keyOn())showK();engine()}else if(on){on=false;engine()}sync()};
function sync(){var nn=on&&cur==='none';document.body.classList.toggle('jmpnone',nn);document.body.classList.toggle('jmpoff',!on);var g=document.querySelector('.jmpg');if(g){var d=g.querySelector('.kdv2');if(nn)deg();else if(d&&d.textContent!==NAME[cur])d.textContent=NAME[cur];g.classList.toggle('pnone',nn);g.classList.toggle('poff',!on);var a=g.querySelector('.jpp');if(a)a.setAttribute('aria-pressed',on?'true':'false')}
  document.querySelectorAll('#jmprog .pgo').forEach(function(b){b.classList.toggle('on',b.dataset.p===cur)})}
/* degree of the chord now showing, in relation to the key */
function deg(){if(!(on&&cur==='none'))return;var d=document.querySelector('main .jmpg .kdv2'),sy=document.getElementById('sym');if(!d)return;var rn=sy&&sy.querySelector('.rn'),h=rn?rn.innerHTML:'';var w=h?'<span class="pt on">'+h+'</span>':'';if(d.innerHTML!==w)d.innerHTML=w}
(function(){var sy=document.getElementById('sym');if(sy)new MutationObserver(function(){deg()}).observe(sy,{childList:true,subtree:true,characterData:true})})();
function build(){var p3=document.getElementById('p3');if(!p3||document.getElementById('jmprog'))return;var w=document.createElement('div');w.id='jmprog';
  w.innerHTML='<div class="gh gr"><span class="kwt">Progression</span><button type="button" class="rs pgq" aria-label="Learn about progressions"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.5C10.3 5.2 7.9 4.6 4 4.8v13.4c3.9-.2 6.3.4 8 1.7 1.7-1.3 4.1-1.9 8-1.7V4.8c-3.9-.2-6.3.4-8 1.7z"/><path d="M12 6.5v13.4"/></svg></button></div><div class="pgg">'+LIST.map(function(o){return '<button type="button" class="pgo" data-p="'+o[0]+'">'+o[1]+'</button>'}).join('')+'</div>';
  w.addEventListener('click',function(e){if(e.target.closest('.pgq')){e.preventDefault();openInfo('Progressions');return}var b=e.target.closest('.pgo');if(!b)return;cur=b.dataset.p;save();if(on)engine();else setOn(true);sync()});
  var kw=document.getElementById('kw');if(kw&&kw.parentNode===p3)kw.insertAdjacentElement('afterend',w);else p3.appendChild(w);sync()}
function btns(){var g=document.querySelector('main .jmpg');g.querySelector('.jpp').addEventListener('click',function(){setOn(!on)});g.querySelector('.jps').addEventListener('click',function(){var b=this;b.classList.remove('flash');void b.offsetWidth;b.classList.add('flash');openSett('prog')})}
/* key off -> progression off; key on leaves progression alone */
function watchKey(){document.addEventListener('jm-key',function(){if(!keyOn()&&on)setOn(false)})}
/* if the app's own progression controls change PG.on, mirror it */
document.addEventListener('change',function(e){if(busy||!e.target.matches||!e.target.matches('.pg'))return;var v=e.target.value;if(NAME[v]){cur=v;on=true}else if(v===''&&cur!=='none')on=false;save();if(on&&!keyOn())showK();setTimeout(sync,0)});
build();btns();watchKey();sync();
if(on){if(!keyOn())showK();engine()}
})();
/* [removed] ======================= Voicing choice limits chord types ======== */
/* [removed] ---- a voicing chosen on the wheel restricts chord types to ones t */
/* [removed] while a progression runs, use the chosen voicing when it fits the  */
/* ======================= Comping rhythms ======================= */
(function(){
/* ---- comping rhythms (beats in a 4-beat bar; swung 8ths at 2/3) ---- */
var PAT=[null,{n:'Charleston',l:'CH',h:[[0,.55],[1+2/3,.3]]},{n:'Four to the bar',l:'4',h:[[0,.4],[1,.4],[2,.4],[3,.4]]},{n:'Swing stabs',l:'ST',h:[[1+2/3,.28],[3+2/3,.28]]},{n:'Bossa',l:'BO',h:[[0,.45],[1.5,.45],[3,.45]]}];
var ci=0;try{ci=+localStorage.getItem('jm-comp')||0;if(!PAT[ci])ci=0}catch(e){}
window.compOn=function(){return ci>0};
function hit(a,t,dur,notes){var g=.26/Math.sqrt(notes.length);notes.forEach(function(m){var v=tone1(a,m,t,g);var rel=function(){try{v.o.gain.setTargetAtTime(0,t+dur,.05);v.s.stop(t+dur+.4)}catch(e){}};if(v&&v.o)rel();else setTimeout(function(){if(v&&v.o)rel()},400)})}
window.compBeat=function(a,t,b,bpb,spb,k,fut){if(!ci)return;var P=PAT[ci];var N=(k===0&&fut&&NX&&NX.n&&NX.n.length)?NX.n:CURN;if(!N||!N.length)return;
  var bb=b%4;P.h.forEach(function(h){if(Math.floor(h[0])!==bb)return;var off=(h[0]-bb)*spb;if(bpb!==4&&h[0]>=bpb)return;hit(a,t+off,h[1]*spb,N.slice())});
  /* keep the chord's own long sustain from ringing over the pattern */
  if(b>=1){var d=Math.max(0,(t-a.currentTime)*1000);setTimeout(function(){try{if(VS&&VS.length)cutAll(a)}catch(e){}},d)}};
window.compInfo=function(){return ci?PAT[ci]:null};window.compNext=function(){ci=(ci+1)%PAT.length;try{localStorage.setItem('jm-comp',ci)}catch(e){}};
})();

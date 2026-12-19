/* Compressed: flatter bottom keyboard, proportioned like the mode keyboard */window.JM_KA=2.05;window.JM_KIN=14;/* keyboard reaches across the card: 14px in from each side */
/* ======================= Main screen UI ======================= */
/* ===================== MAIN SCREEN UI (single layer) =====================
   Everything on the main screen is static HTML styled by CSS. This script only
   wires behaviour; nothing here positions elements after the fact. */
(()=>{
const $=id=>document.getElementById(id),Q=s=>document.querySelector(s),QA=s=>[...document.querySelectorAll(s)];
const store=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},load=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const flash=b=>{b.classList.remove('flash');void b.offsetWidth;b.classList.add('flash')};
document.addEventListener('animationend',e=>{if(e.target.classList)e.target.classList.remove('flash')});

/* ---------- transport ---------- */
['btn','stp','bk','fw'].forEach(id=>$(id).addEventListener('click',()=>flash($(id))));
/* previous / next light up briefly, like play and stop */
['bk','fw'].forEach(id=>{const b=$(id);let t=0;const on=()=>{b.classList.add('lit');clearTimeout(t);t=setTimeout(()=>b.classList.remove('lit'),500)};['touchstart','pointerdown','click'].forEach(ev=>b.addEventListener(ev,on,{passive:true}))});

/* ---------- card visibility (power buttons) ---------- */
const VIS_CLASS={notes:'hnotes',sym:'hsym',numk:'hnumk',mode:'hmode'};
const vis=Object.assign({notes:true,sym:true,numk:true,mode:true},JSON.parse(load('jm-cvis')||'{}'));
const applyVis=(rerender)=>{for(const k in VIS_CLASS)document.body.classList.toggle(VIS_CLASS[k],!vis[k]);store('jm-cvis',JSON.stringify(vis));
  QA('main .pw[data-k]').forEach(b=>b.setAttribute('aria-pressed',String(!!vis[b.dataset.k])));
  if(rerender&&cur){window.QUIET=1;try{render(cur)}finally{window.QUIET=0}}};
QA('main .pw[data-k]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.k;vis[k]=!vis[k];applyVis(true);if(k==='numk')document.dispatchEvent(new Event('jm-key'))}));
applyVis(false);
window.keyShown=()=>vis.numk;
window.showKey=()=>{if(!vis.numk){vis.numk=true;applyVis(true)}};

/* ---------- settings sheet ---------- */
const sett=$('sett'),gb=$('gb');
const pm=document.createElement('div');pm.id='pm';pm.className='cmp';pm.innerHTML='<div class="gh gr pmh"><b>Modes</b><button type="button" class="rs pmq" aria-label="Learn about modes"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.5C10.3 5.2 7.9 4.6 4 4.8v13.4c3.9-.2 6.3.4 8 1.7 1.7-1.3 4.1-1.9 8-1.7V4.8c-3.9-.2-6.3.4-8 1.7z"/><path d="M12 6.5v13.4"/></svg></button></div><div class="pmnow"></div><p class="pmt">The mode is the scale that holds every note of the chord and stays closest to the key. Tap ? for the full guide.</p>';
pm.querySelector('.pmq').onclick=()=>openInfo('Modes');
setTimeout(()=>{try{{const box=document.createElement('div');box.className='pmrp';const SH={bebmaj:'<i>Major</i>Bebop',bebdor:'<i>Dorian</i>Bebop',bebdom:'<i>Dominant</i>Bebop',majpent:'<i>Major</i>Pentatonic',minpent:'<i>Minor</i>Pentatonic',lydpent:'<i>Lydian</i>Pentatonic',altpent:'<i>Altered</i>Pentatonic',blues:'Blues',harmin:'<i>Harmonic</i>Minor'};
 const SHN={lyddom:'Lydian dom.',mixb13:'Mixolyd. ♭13',phrdom:'Phrygian dom.',melmin:'Melodic minor',hw:'Half–whole',wh:'Whole–half',wt:'Whole tone'};const RM=Object.fromEntries(MODE_REPL);const ALLM=['ion','lyd','mix','lyddom','lydaug','mixb13','aeo','dor','phr','phrdom','melmin','loc','locn2','alt','hw','wh','wt'].filter(k=>SC[k]);box.innerHTML=ALLM.map(m=>[m,RM[m]||[]]).map(([m,vs])=>'<div class="pmrr'+(vs.length?'':' pmplain')+'" data-m="'+m+'"><span class="pmrl" title="'+SC[m][0]+'">'+(SHN[m]||SC[m][0])+'</span><span class="pmrc">'+vs.map(v=>'<button type="button" class="pms" data-m="'+m+'" data-v="'+v+'" title="'+SC[v][0]+'">'+SH[v]+'</button>').join('')+'</span></div>').join('');pm.querySelector('.pmh').after(box);const fitL=()=>{const ls=[...box.querySelectorAll('.pmrl')];if(!ls.length||!ls[0].clientWidth)return;let f=14;for(;f>10;f-=.5){ls.forEach(l=>l.style.setProperty('font-size',f+'px','important'));if(ls.every(l=>l.scrollWidth<=l.clientWidth))break}};new ResizeObserver(fitL).observe(box);
 const sync=()=>{const S=jmSCL();box.querySelectorAll('.pms').forEach(b=>b.classList.toggle('on',(S[b.dataset.m]||[]).includes(b.dataset.v)));box.querySelectorAll('.pmrr').forEach(r=>{const m=r.dataset.m;r.classList.toggle('rep',!!(S[m]&&S[m].length))})};setTimeout(sync,0);
 const apply=(b,mode)=>{const S=JSON.parse(JSON.stringify(jmSCL())),m=b.dataset.m,v=b.dataset.v,on=(S[m]||[]).includes(v);if(mode==='on'&&!on)S[m]=[v];else if(mode==='off'&&on)S[m]=[];else return;jmSCLset(S);sync()};
 /* tap toggles; sliding paints: starting on an unselected option selects every option the finger passes, starting on a selected one deselects them */
 let dn=null,last=null;const at=e=>{const el=document.elementFromPoint(e.clientX,e.clientY);const b=el&&el.closest&&el.closest('.pms');return b&&box.contains(b)?b:null};
 /* the gesture can start anywhere in the card: the first option the finger reaches decides select or deselect */
 /* one slide either turns everything it crosses on or everything off: the first option the finger reaches decides (the slide can start anywhere in the card) */
 pm.addEventListener('pointerdown',e=>{if(e.button>0||e.target.closest('.pmq,.jmx'))return;const b=at(e);dn=b?(b.classList.contains('on')?'off':'on'):'?';last=b;try{pm.setPointerCapture(e.pointerId)}catch(_){}if(b)apply(b,dn)});
 pm.addEventListener('pointermove',e=>{if(!dn)return;const b=at(e);if(b!==last){last=b;if(b){if(dn==='?')dn=b.classList.contains('on')?'off':'on';apply(b,dn)}}});
 const end=()=>{if(!dn)return;dn=null;last=null;try{if(typeof cur!=='undefined'&&cur)render(cur)}catch(_){}};pm.addEventListener('pointerup',end);pm.addEventListener('pointercancel',end);
 box.addEventListener('click',e=>e.preventDefault())}}catch(err){console.error('pm',err)}},0);
/* ---------- mode choice: of the scales that contain every written chord note, the one with the fewest notes outside the key ---------- */
const MODE_ORDER=['ion','dor','phr','lyd','mix','aeo','loc','melmin','lydaug','lyddom','mixb13','phrdom','locn2','alt','hw','wh','wt'];
const scPcs=k=>{const f=SC[k][1],o=new Set();for(let i=1;i<f.length;i+=2)o.add(((f[i]%12)+12)%12);return o};
window.keyCtx=()=>{if(window.ROOTS&&ROOTS.size)return null;const k=document.querySelector('.kr:checked');if(k&&k.value!==''){const m=(document.querySelector('.km:checked')||{}).value||'M';return{pc:+k.value,m}}const V=window.VKEY;return V?{pc:V.pc,m:V.m}:null};
window.modeInfo=(rp,q)=>{const t=T[q];if(!t)return null;const cp=new Set(t.filter(x=>x!=null).map(x=>((x%12)+12)%12));
  let d='mix';for(const e in SCM)if(SCM[e].split(' ').includes(q))d=e;
  const cands=MODE_ORDER.filter(k=>SC[k]&&[...cp].every(x=>scPcs(k).has(x)));const ctx=keyCtx();
  if(!cands.length)return{k:d,cands:[],ctx,score:{}};
  const score={};if(ctx){const key=new Set((ctx.m==='m'?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11]).map(x=>(x+ctx.pc)%12));cands.forEach(k=>{score[k]=[...scPcs(k)].filter(x=>!key.has((x+rp)%12)).length})}
  let k;if(!ctx)k=cands.includes(d)?d:cands[0];else{const mn=Math.min(...cands.map(c=>score[c]));const best=cands.filter(c=>score[c]===mn);k=best.includes(d)?d:best[0]}
  /* tritone substitute: a dominant on ♭II takes Lydian dominant, the scale it shares with the V it replaces */
  if(ctx&&t[1]===4&&t[3]===10&&((rp-ctx.pc+12)%12)===1&&cands.includes('lyddom'))k='lyddom';
  return{k,cands,ctx,score,d}};
window.pickMode=(rp,q)=>{const r=modeInfo(rp,q);return r?r.k:null};
/* scale options in the Mode tab: the mode itself, bebop, pentatonic, blues. Several can be on: each chord then takes one of the options that apply to it */
/* the Mode tab: for each mode, the scales that may replace it. Several on: each chord takes one of them at random */
window.MODE_REPL=[['ion',['majpent','bebmaj']],['lyd',['lydpent']],['mix',['majpent','bebdom','blues']],['aeo',['minpent','blues']],['dor',['minpent','bebdor','blues']],['phr',['minpent']],['loc',['altpent']],['alt',['altpent']],['melmin',['harmin']]];
let SCL={};try{const v=JSON.parse(localStorage.getItem('jm-scl2')||'null');if(v&&typeof v==='object')SCL=v}catch(_){}
const bluesOK=(q,rp)=>{const t=T[q];if(!t)return false;const ctx=keyCtx(),rel=ctx?((rp-ctx.pc+12)%12):null,plainDom=t[1]===4&&t[3]===10&&t[2]===7&&(t[4]==null||t[4]===14)&&t[5]==null&&(t[6]==null||t[6]===21),m7=t[1]===3&&t[3]===10&&t[2]===7;return (plainDom&&(rel===null||rel===0||rel===5))||(m7&&(rel===null||rel===0))};
const PICK=new WeakMap();
window.pickScaleVar=(c,k,rp)=>{if(!c)return null;const q=c[1],on=(SCL[k]||[]).filter(v=>SC[v]&&(v!=='blues'||bluesOK(q,rp))&&(v!=='harmin'||(()=>{const t=T[q];if(!t)return false;const ps=new Set(SC.harmin[1].filter((_,i)=>i%2).map(x=>x%12));return t.every(x=>x==null||ps.has(x%12))})()));if(!on.length)return k;const key=on.join(',');const pr=PICK.get(c);if(pr&&pr.key===key)return pr.v;const v=on[Math.random()*on.length|0];PICK.set(c,{key,v});return v};
window.jmSCL=()=>SCL;window.jmSCLset=o=>{SCL=o;try{localStorage.setItem('jm-scl2',JSON.stringify(SCL))}catch(_){}};
/* ---------- long names never run out of their card: the mode name and the progression name shrink to fit ---------- */
{const textW=el=>{const rg=document.createRange();rg.selectNodeContents(el);return rg.getBoundingClientRect().width};
 const fit=(el,base,min,room)=>{if(!el||!el.offsetParent)return;const R=room();if(!(R>0))return;let f=base;el.style.fontSize=f+'px';while(textW(el)>R&&f>min){f-=.5;el.style.fontSize=f+'px'}};
 const modeFit=()=>{const el=document.querySelector('main #sc .scn');if(!el)return;const c=el.closest('.card');fit(el,16,12,()=>c.getBoundingClientRect().width-24)};
 const progFit=()=>{const el=document.querySelector('main .jmpg .kdv2');if(!el)return;const h=el.closest('.half'),bs=[...h.querySelectorAll('button')].map(b=>b.getBoundingClientRect()).sort((a,b)=>a.left-b.left);fit(el,16,12,()=>{const w=el.getBoundingClientRect(),c=w.left+w.width/2;return Math.min(w.width-4,bs.length>=2?2*Math.min(c-bs[0].right,bs[bs.length-1].left-c)-12:h.getBoundingClientRect().width-24)})};
 const all=()=>{modeFit();progFit()};
 const watch=()=>{[document.querySelector('main #sc .scn'),document.querySelector('main .jmpg .kdv2')].forEach(el=>{if(el&&!el.dataset.fitw){el.dataset.fitw=1;new MutationObserver(()=>requestAnimationFrame(all)).observe(el,{childList:true,characterData:true,subtree:true})}})};
 window.addEventListener('resize',()=>requestAnimationFrame(all));setTimeout(()=>{watch();all()},300);window.jmFitNames=()=>{watch();all()}}
/* [removed: ---------- new voicings: guide tones] */
/* app rules for fitting a voicing to a chord:
   1. it may not add an 11th or 13th that the symbol does not have;
   2. it must play the chord's defining notes: the 3rd (or sus note), the 7th (or 6th), every altered note, and the highest extension named */
const vNeed=t=>{const N=new Set();if(t[1]!=null)N.add(1);else if(t[5]!=null)N.add(5);else if(t[4]!=null)N.add(4);if(t[3]!=null)N.add(3);else if(t[6]!=null)N.add(6);if(t[2]!=null&&t[2]!==7&&t!==T['7alt'])N.add(2);if(t[4]!=null&&t[4]!==14)N.add(4);if(t[5]!=null&&t[5]!==17)N.add(5);if(t[6]!=null&&t[6]!==21)N.add(6);const six=t[3]==null&&t[6]!=null,sus=t[1]==null?(t[5]!=null?5:t[4]!=null?4:null):null;/* on 6 chords the 6th stands in for the 7th, and on sus chords the sus note stands in for the 3rd, so neither counts as the named extension */const hi=(six?[5,4]:[6,5,4]).filter(x=>x!==sus).find(x=>t[x]!=null);if(hi!=null)N.add(hi);return N};
window.vx1113=(k,q)=>{try{const t=T[q];if(!t||k==='simple')return true;/* exception: Shell is allowed on Xdim7 even though it leaves out the ♭5 */if(k==='shell'&&q==='dim7')return true;const forms=(VKG[k]||[k]).filter(n=>V[n]);const need=vNeed(t);
  for(const n of forms){let d=V[n];if(typeof d==='function')d=d(q);if(!d)continue;let r=d.r;if(typeof r==='function')r=r(q);const all=[...(Array.isArray(r)?r:[]),...(Array.isArray(d.l)?d.l:[])];const S=new Set();
    for(const x of all){if(Array.isArray(x)){const[sl,se]=x;S.add(sl);if((sl===5||sl===6)&&(t[sl]==null||(((t[sl]-se)%12)+12)%12!==0))return false}else if(typeof x==='number')S.add(x)}
    for(const x of need)if(!S.has(x))return false}
  return true}catch(_){return true}};
const PCN=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const pmUpd=()=>{const box=pm.querySelector('.pmnow');if(!box||typeof cur==='undefined'||!cur)return;try{const[r,q]=cur,[l,a]=RT(r,q),rp=((N[l]+a)%12+12)%12,mi=modeInfo(rp,q);if(!mi)return;const nm=k=>SC[k][0];
  let sym;try{sym=L[l]+(a>0?'♯':a<0?'♭':'')+(typeof qhP==='function'?qhP(q):q)}catch(_){sym=L[l]+q}const kt=mi.ctx?(window.keyName?keyName():PCN[mi.ctx.pc]+(mi.ctx.m==='m'?' minor':' major')):'no key (Force chord)';
  box.innerHTML='<div class="pmr"><span>Chord</span><b>'+(sym||'')+'</b></div><div class="pmr"><span>Key</span><b>'+kt+'</b></div><div class="pmr"><span>Mode</span><b class="pmk">'+nm(mi.k)+'</b></div>'+(()=>{const v=window.pickScaleVar?pickScaleVar(cur,mi.k,rp):mi.k;return v&&v!==mi.k?'<div class="pmr"><span>Playing</span><b class="pmk">'+nm(v)+'</b></div>':''})()+'<div class="pmc">'+mi.cands.map(k=>'<i class="'+(k===mi.k?'on':'')+'">'+nm(k)+(mi.ctx?' <em>'+mi.score[k]+'</em>':'')+'</i>').join('')+'</div>'+(mi.ctx?'<p class="pmx">Every scale that holds the chord, with how many of its notes fall outside the key.</p>':'')}catch(_){}};
window.pmUpd=pmUpd;

INFO['Modes']={intro:'How the app chooses the mode for each chord. A chord here is exactly what its symbol says: a 7th chord has only its root, 3rd, 5th and 7th, and any extension is there only if it is written. The mode is the scale you can play over the chord.',items:[
['§The rule',''],
['1. Hold every chord note','A scale fits only if it contains every note of the chord as written. C7 has a natural 5th, so Altered and whole tone do not fit it; C7♭9 has a ♭9, so Mixolydian does not fit it.'],
['2. Stay closest to the key','Of the scales that fit, the app takes the one with the fewest notes outside the key. A chord that belongs to the key always gets its own diatonic mode, because that mode has no outside notes at all.'],
['3. No key','With Force chord on there is no key to measure against, so each chord gets the usual scale for its symbol: Mixolydian for X7, Dorian for Xm7, Ionian for Xmaj7, Altered for X7alt.'],

['§Chords for each mode',''],
['How to read this','Each mode lists the chords the app plays it over, written on X, and where they sit in a major or minor key. These are exactly the chords that change when you pick a replacement for that mode. With Force chord on (no key), each chord gets the mode in the first line.'],
['Ionian','Xmaj7, Xmaj9, Xmaj13, X6, X6/9, Xmaj, Xadd9, and their sus forms (Xsus2, Xsus4, Xmaj7sus4, X6sus4…). Major key: I. Minor key: ♭III.'],
['Lydian','Xmaj7♯11, Xmaj9♯11, X6♯11 always. In a key also Xmaj7, Xmaj9, Xmaj13, X6, X6/9, Xmaj, Xadd9, Xsus2. Major key: IV. Minor key: ♭VI. Borrowed ♭VImaj7 and ♭IIImaj7 in major.'],
['Mixolydian','X7, X9, X13, X7sus4, X9sus4, X13sus4, X7sus2, X13sus2. In a key also Xmaj, X6, X6/9, Xadd9, Xsus2, Xsus4. Major key: V. Minor key: ♭VII, and IV7 from melodic minor. Outside: most secondary dominants (V of V, V of IV).'],
['Lydian dominant','X7♯11, X9♯11, X13♯11, X7♭5. Minor key: IV7♯11 from melodic minor. Outside: every tritone sub (♭II7, ♭II9, ♭II13) and the backdoor ♭VII7.'],
['Mixolydian ♭13','X9♭13. Minor key: V9 and Vadd9. Outside: secondary dominants whose target is minor, such as A7 or A9 (V of ii) in C major, and augmented dominants (X7♯5) in a key.'],
['Aeolian','Xm7, Xm9, Xm11, Xm, Xmadd9, Xmadd11, X7sus4, X9sus4, X7sus2, Xsus2, Xsus4. Major key: vi. Minor key: i, and the sus2 chords on V.'],
['Dorian','Xm7, Xm9, Xm11, Xm13, Xm6, Xm, Xmadd9, Xmadd11, and sus forms (X7sus4, X9sus4, X13sus4, X6sus4…). Major key: ii. Minor key: iv, and i or ii as Xm6. Outside: borrowed iv in major and related ii chords (ii of IV, ii of V).'],
['Phrygian','Xm7, Xm, Xmadd11, X7sus4, Xsus4. Major key: iii. Minor key: v, and ii from natural minor.'],
['Phrygian dominant','X7♭9♭13 always. Minor key: the V chord as X7, X7♭9, X7♯5, X7♭9♯5, Xaug and the plain triad. Outside: secondary dominants whose target is minor (E7 or E7♭9, V of vi).'],
['Melodic minor','XmMaj7, XmMaj9. Minor key: i as mMaj7 or mMaj9, and Xmaj7sus chords on i. Outside: borrowed im, im6 and imMaj7 in a major key. Harmonic minor can replace it on chords with no 6th.'],
['Lydian ♯5','Xmaj7♯5, Xaug. Minor key: ♭III+ (E♭maj7♯5 in C minor).'],
['Locrian','Xm7♭5, Xm11♭5, Xdim. Major key: vii. Minor key: ii and ♮vi.'],
['Locrian ♮2','Xm7♭5 and Xdim when the ♮2 is in the key. Minor key: iv as half-diminished (from melodic minor). Outside: related ii of a minor target (ii of ii, ii of vi) in major.'],
['Altered','X7alt, X7♯9♭13, X7♭9♯5, X7♯9♯5, X7♭9♭5, X7♯9♭5. Minor key: ♮VII7 from melodic minor. Outside: altered secondary dominants.'],
['Half–whole','X7♭9, X7♯9, X13♭9, X7♯11♭9. Mostly outside the key: dominants with a ♭9 and a natural 13, such as secondary dominants and tritone subs.'],
['Whole–half','Xdim7, Xdim. Minor key: ♮vii°7 and the other diminished 7ths of harmonic minor. Outside: passing °7 chords.'],
['Whole tone','Xaug, X7♯5, and some X7♭5. Outside the key only, or with no key.'],
['§Major key (C major)',''],
['I – Cmaj7','Ionian. Lydian also fits the chord but has an F♯ outside the key.'],
['ii – Dm7','Dorian.'],['iii – Em7','Phrygian.'],['IV – Fmaj7','Lydian.'],['V – G7','Mixolydian.'],['vi – Am7','Aeolian.'],['vii – Bm7♭5','Locrian.'],
['§Minor key (C minor)',''],
['Three minor scales','In a minor key the exercise takes its chords from natural, harmonic and melodic minor together, so the V7 (G7), the vii°7 (Bdim7) and the i mMaj7 (CmMaj7) all appear. Chords on the raised 6th or 7th degree show a natural sign: Bdim7 is ♮vii, Am7♭5 is ♮vi.'],
['i – Cm7','Aeolian. Cm6 gets Dorian.'],
['i – CmMaj7','Melodic minor. Tapping the mode plays it the classical way: up with the raised 6th and 7th, down with them lowered (natural minor). In jazz improvisation the rising form is used in both directions. Harmonic minor can replace it on the Modes page.'],
['ii – Dm7♭5','Locrian. Locrian ♮2 would need a written 9, which none of the half-diminished chords here have.'],
['iv – Fm7','Dorian.'],
['V – G7','Phrygian dominant, the sound of harmonic minor. G9 gets Mixolydian ♭13.'],
['♭VI – A♭maj7','Lydian.'],['♭VII – B♭7','Mixolydian.'],
['§Chord types that settle the mode themselves',''],
['X7♭9','Phrygian dominant or half-whole, whichever is closer to the key. In both C major and C minor G7♭9 gets Phrygian dominant; with no key it gets half-whole.'],
['X13♭9, X7♯9, X7♯11♭9','Half-whole diminished. X7♯9 keeps its natural 5th, which rules out Altered.'],
['X7♯11, X9♯11, X13♯11','Lydian dominant.'],
['Xmaj7♯11, Xmaj9♯11','Lydian.'],['Xmaj7♯5','Lydian ♯5.'],
['X9♭13','Mixolydian ♭13.'],['X7♭9♭13','Phrygian dominant.'],
['X7alt, X7♯9♯5, X7♯9♭13','Altered.'],
['Xdim7','Whole-half diminished.'],
['§Chords from outside the key (in C major)',''],
['D7 (V of V)','Mixolydian: one note (F♯) outside the key.'],
['E7 (V of vi)','Phrygian dominant: one note (G♯) outside.'],
['A7 (V of ii)','Mixolydian ♭13: one note (C♯) outside.'],
['G7♯5 (augmented V)','Mixolydian ♭13: one note (E♭) outside.'],
['G7♭5','Lydian dominant: one note (C♯) outside.'],
['B♭7 (backdoor ♭VII)','Lydian dominant: two notes (B♭, A♭) outside.'],
['D♭7 (tritone sub of G7)','Lydian dominant, the scale it shares with G7. This is the one exception to the rule: a dominant on ♭II always takes Lydian dominant.'],
['A♭maj7 (borrowed ♭VI)','Lydian.'],
['Fm7 (borrowed iv)','Dorian.'],
['§Scales beyond the mode',''],
['Scale options','The mode is always the base. The Modes page lists each mode with the scales that can replace it: Ionian (major pentatonic, major bebop), Dorian (minor pentatonic, Dorian bebop, blues), Phrygian (minor pentatonic), Lydian (Lydian pentatonic), Mixolydian (major pentatonic, dominant bebop, blues), Aeolian (minor pentatonic, blues), Locrian and Altered (altered pentatonic), Melodic minor (harmonic minor). Modes with no replacement are listed too, with nothing next to them. Choose one replacement per mode (tap it again, or tap the greyed mode name, to go back to the mode). This never changes which chords come up, only what is played over them. Blues replaces only on a plain I7 or IV7, or a minor 7th tonic.'],
['Bebop','The mode plus one passing note, so that a line in steady eighth notes lands chord tones on the beats. Dominant bebop over Mixolydian chords (adds the natural 7), major bebop over Ionian (adds ♯5), Dorian bebop over Dorian (adds the major 3rd). Other modes have no bebop version.'],
['Pentatonic','Five notes, a cleaner and more modern colour. Major pentatonic on the root over Ionian and Mixolydian chords; minor pentatonic over Dorian, Aeolian and Phrygian; major pentatonic on the 2nd over Lydian (D pentatonic over Cmaj7♯11: 9 ♯11 13); minor pentatonic on the ♭3 over Altered and Locrian (E♭ minor pentatonic over C7alt: ♯9 ♭5 ♭13 ♭7 ♭9).'],
['Harmonic minor','Replaces melodic minor with harmonic minor (1 2 ♭3 4 5 ♭6 7): the ♭6 against the major 7th gives the darker, more classical sound. It applies only to chords that hold no 6th, such as CmMaj7 and CmMaj9; Cm6 keeps melodic minor.'],
['Blues','1 ♭3 4 ♯4 5 ♭7, rubbing the ♭3 against a major 3rd on purpose. Used only where the blues lives: a plain dominant as I7 or IV7, or a minor 7th tonic. With no key it may come on any plain dominant or minor 7th chord.'],
['§Notes',''],
['Ties','When two scales are equally close to the key, the usual scale for the chord symbol wins.'],
['Random keys','With the cube on, each chord is still generated inside a key, so the rule uses that key.'],
['Beyond the rule','Players often choose a more colourful scale on purpose, for example Altered or half-whole on a plain V7 resolving to I, or Lydian on a tonic major 7th. The app shows the inside choice; the Modes page lists the other scales you can choose.']]};
sett.querySelector('.shb').append(pm);
const TAB={chord:'t1',voicing:'t4',key:'t3',prog:'t3'};
window.openSett=c=>{document.body.dataset.sctx=c==='prog'?'key':c;document.body.classList.toggle('jmpgm',c==='prog');
  if(!gb.checked){gb.checked=true;gb.dispatchEvent(new Event('change'))}
  const t=TAB[c];if(t)$(t).click();
  if(c==='chord'){if(window.xLock)xLock();if(window.xfitNow)xfitNow()}
  if(c==='voicing'){if(window.fitV)fitV();if(window.vuiNow)vuiNow()}};
QA('main .st[data-c]').forEach(b=>b.addEventListener('click',()=>{flash(b);openSett(b.dataset.c)}));

/* ---------- time card ---------- */
const tc=$('ctime'),tcy=tc.querySelector('.tcy'),tps=tc.querySelector('.tps'),kdt=$('kdt');
const ICO_CLOCK=tcy.innerHTML,ICO_MET='<svg viewBox="0 0 24 24"><path d="M8 21.5L10.3 3h3.4L16 21.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 17.5L3.5 9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="6.8" cy="12.3" r="1.7" fill="currentColor"/></svg>';
window.metSnd=load('jm-msnd')!=='0';
const timeUI=()=>{const mt=$('mt').checked,sv=$('spd').value;
  tc.classList.toggle('tmon',mt);
  kdt.querySelector('.tbpm').textContent=$('bv').value;
  kdt.querySelector('.tsig').textContent=(+$('ts').value||4)+'/4';
  kdt.querySelector('.tsec').textContent=sv==='inf'?'∞':String(Math.round(+sv/100)/10);
  const ico=mt?ICO_MET:ICO_CLOCK;if(tcy.dataset.m!==String(mt)){tcy.dataset.m=String(mt);tcy.innerHTML=ico}
  tcy.setAttribute('aria-label',mt?'Metronome mode (tap for seconds)':'Seconds mode (tap for metronome)');
  tps.disabled=!mt;tps.classList.toggle('na',!mt);tps.classList.toggle('muted',!window.metSnd);tps.setAttribute('aria-pressed',String(!!window.metSnd&&mt))};
const setMode=m=>{if($('mt').checked===m)return;if(run)$('stp').click();$('mt').checked=m;$('mt').onchange();timeUI()};
tcy.addEventListener('click',()=>{flash(tcy);setMode(!$('mt').checked)});
tps.addEventListener('click',()=>{if(!$('mt').checked)return;window.metSnd=!window.metSnd;store('jm-msnd',window.metSnd?'1':'0');timeUI()});
kdt.addEventListener('click',e=>{const t=e.target.closest('.tbpm,.tsig,.tsec');if(!t)return;e.preventDefault();e.stopPropagation();
  const id=t.classList.contains('tbpm')?'bv':t.classList.contains('tsig')?'ts':'spd';setMode(id!=='spd');selPop(t,$(id))});
['bv','ts','spd','mt'].forEach(id=>$(id).addEventListener('change',timeUI));
timeUI();
/* progress bar: seconds mode = one bar filling up; metronome = one segment per beat */
const bar=$('pgb');let beat=-1,barN=0,raf=0;
const segs=n=>{if(barN!==n){barN=n;bar.innerHTML='<i></i>'.repeat(n)}return bar.children};
const drawBar=()=>{raf=0;const mt=$('mt').checked;let n=1,v=0;
  if(mt){n=Math.max(1,Math.min(16,+$('ts').value||4));if(run&&beat>=0)v=((beat%n)+1)/n}else if(run&&iv<1e6)v=1-Math.max(0,Math.min(1,(nxt-performance.now())/iv));
  const C=segs(n);for(let k=0;k<n;k++)C[k].style.setProperty('--sf',(Math.max(0,Math.min(1,v*n-k))*100).toFixed(1)+'%');
  if(run)raf=requestAnimationFrame(drawBar)};
window.metFlash=i=>{beat=i;if(!raf)raf=requestAnimationFrame(drawBar)};
window.metStop=()=>{beat=-1};
['btn','stp'].forEach(id=>$(id).addEventListener('click',()=>{if(!run)beat=-1;if(!raf)raf=requestAnimationFrame(drawBar)}));
window.barGo=()=>{if(!run)beat=-1;if(!raf)raf=requestAnimationFrame(drawBar)};
/* iPhone: wake the audio on the first touch anywhere */
{const wake=()=>{try{ctx()}catch(e){}};['touchend','pointerup','click'].forEach(ev=>addEventListener(ev,wake,{capture:true,passive:true}))}
$('mt').addEventListener('change',drawBar);$('ts').addEventListener('change',drawBar);drawBar();
/* switching between metronome and seconds mode redraws the bar at once, without waiting for play */
{const tc=Q('main .c-time');if(tc)new MutationObserver(()=>{if(!raf)raf=requestAnimationFrame(drawBar)}).observe(tc,{attributes:true,attributeFilter:['class']})}

/* ---------- tools card ---------- */
try{INFO['Lessons']={intro:'Tailored lessons are coming soon. This button will open guided lessons built around what you practise.',items:[]}}catch(e){}
Q('.jlhat').addEventListener('click',()=>openInfo('Lessons'));
const tog=(btn,id)=>{const sync=()=>btn.setAttribute('aria-pressed',String($(id).checked));btn.addEventListener('click',()=>{$(id).click();sync()});sync()};
tog(Q('.jldrm'),'dr');tog(Q('.jlbas'),'wb');
const cmp=Q('.jlcmp');const cmpUI=()=>{const c=window.compInfo();cmp.setAttribute('aria-pressed',String(!!c));cmp.dataset.l=c?c.l:'';cmp.title='Comping: '+(c?c.n:'off')};
cmp.addEventListener('click',()=>{window.compNext();cmpUI();try{ctx()}catch(e){}});cmpUI();
const ear=Q('.jlear');let auWas=null,visWas=null;
/* [removed] ear mode: switch every card off (power buttons go grey, dashes sho */
/* comping and ear buttons are retired (comping off); drums and bass move beside the voicing staff, drums at the treble staff's middle, bass at the bass staff's middle */
cmp.style.display='none';ear.style.display='none';{let g=0;while(window.compInfo&&compInfo()&&g++<8)compNext();cmpUI()}
{const stf=Q('#cw .stf'),dr=Q('.jldrm'),bs=Q('.jlbas');if(stf){dr.classList.add('stfb','stfd');bs.classList.add('stfb','stfs');stf.append(dr,bs)}}

/* [removed] ---------- voicing card: info about the voicing on screen -------- */
/* ---------- mode card: tap the name to hear the scale ---------- */
fastTap($('sc'),()=>{const sc=$('sc');sc.classList.remove('symfl');void sc.offsetWidth;sc.classList.add('symfl');window.playMode()});

/* [removed] ---------- voicing selector ----------  */
/* [removed: ---------- voicing presets page] */
/* [removed] ---------- the "?" on the Voicings tab: a written manual of the vo */
/* [removed] ---------- lessons card: hat on the left with the current lesson t */
/* [removed: ---------- voicing strip in the Chords tab] */
/* ---------- Roots only lives in the Keys tab, under the circle of fifths ---------- */
{const rt=$('rtc'),p3=$('p3'),kw=$('kw');if(rt&&p3){if(kw)kw.after(rt);else p3.append(rt)}}
/* ---------- Force chord: the roots card under the key wheel. Choosing any root takes over from the key, so the wheel greys out ---------- */
{const rt=$('rtc'),kw=$('kw');if(rt&&kw){const hb=rt.querySelector('.rth b');if(hb)hb.textContent='Force chord';
  try{INFO['Force chord']={intro:'Forces the exercise onto the roots you choose, laid out like the piano keys: naturals on the bottom row, sharps and flats above.',items:[['Choosing roots','Tap a root to switch it on or off. Only chords built on the selected roots appear, in any of your chord types.'],['The key wheel','While any root is selected, the roots decide and the key wheel is greyed out. Your key stays as it was. Tap the greyed wheel, or switch off every root, and the key takes over again.']]}}catch(_){}
  const rq=rt.querySelector('.rq');if(rq)rq.onclick=()=>openInfo('Force chord');
  const sync=()=>{document.body.classList.toggle('fcon',!!(window.ROOTS&&ROOTS.size))};
  rt.addEventListener('click',()=>setTimeout(sync,0));
  /* tapping the greyed wheel lets the key take over again */
  kw.addEventListener('pointerdown',e=>{if(!document.body.classList.contains('fcon'))return;e.stopPropagation();e.preventDefault();rt.querySelectorAll('.rtb.on').forEach(b=>b.click());setTimeout(sync,0)},true);
  const rs=[...($('p1')||document).querySelectorAll('.gh .rs')].pop();if(rs)rs.addEventListener('click',()=>setTimeout(sync,0));
  sync()}}
/* [removed] ---------- Upper structure: the right-hand triad is the one the sy */
/* [removed: ---------- book voicings for progressions] */
/* [removed] ---------- voice leading, always on: each new chord takes the form */
/* ---------- Keys tab: Force chord moves above the key wheel; "Outside the key" options under it ---------- */
{const p3=$('p3'),rt=$('rtc'),kw=$('kw');if(p3&&rt&&kw){const hd=[...p3.children].find(e=>e.classList&&e.classList.contains('gh'))||kw;p3.insertBefore(rt,hd);
  const OUT=[['sec','Secondary V7'],['rel','Related ii'],['bor','Borrowed'],['tri','Tritone subs'],['dim','Passing °7'],['blu','Blues I7 · IV7']];
  let on={};try{on=JSON.parse(localStorage.getItem('jm-out')||'{}')||{}}catch(_){}
  const MAJ=[0,2,4,5,7,9,11],NMI=[0,2,3,5,7,8,10],HMI=[0,2,3,5,7,8,11],MMI=[0,2,3,5,7,9,11];
  const isDom=t=>t[1]===4&&t[3]===10,isDim=q=>q==='dim7'||q==='dim';
  /* diatonic chord roots that can be tonicised (not the diminished ones), as [pitch class, minor?] */
  const targets=(kv,m)=>(m==='m'?[[0,1],[3,0],[5,1],[7,1],[8,0],[10,0]]:[[0,0],[2,1],[4,1],[5,0],[7,0],[9,1]]).map(([d,mi])=>[(kv+d)%12,mi]);
  window.jmOutside=(r,q,kv,m)=>{const t=T[q];if(!t)return false;const pcs=t.filter(x=>x!=null).map(x=>(r+x)%12),fitsS=S=>pcs.every(p=>S.map(x=>(x+kv)%12).includes(p));const tg=targets(kv,m);
    if(on.sec&&isDom(t)&&tg.some(([p])=>(p+7)%12===r))return true;
    if(on.rel&&t[1]===3&&t[3]===10&&tg.some(([p,mi])=>(p+2)%12===r&&(mi?t[2]===6:t[2]===7)))return true;
    if(on.tri&&isDom(t)&&tg.some(([p])=>(p+1)%12===r))return true;
    if(on.dim&&isDim(q)&&(r===kv||tg.some(([p])=>(p+11)%12===r)))return true;
    if(on.blu&&isDom(t)&&(r===kv||r===(kv+5)%12))return true;
    if(on.bor&&(m==='m'?fitsS(MAJ):(fitsS(NMI)||fitsS(HMI)||fitsS(MMI))))return true;
    return false};
  const card=document.createElement('div');card.id='jmout';card.className='cmp';
  card.innerHTML='<div class="gh gr"><b>Outside the key</b><button type="button" class="rs oq" aria-label="About chords outside the key">?</button></div><div class="og">'+OUT.map(([k,n])=>'<button type="button" class="ob" data-k="'+k+'" aria-pressed="false">'+n+'</button>').join('')+'</div>';
  kw.after(card);
  const sync=()=>card.querySelectorAll('.ob').forEach(b=>{b.classList.toggle('on',!!on[b.dataset.k]);b.setAttribute('aria-pressed',on[b.dataset.k]?'true':'false')});sync();
  card.querySelector('.og').addEventListener('click',e=>{const b=e.target.closest('.ob');if(!b)return;on[b.dataset.k]=!on[b.dataset.k];try{localStorage.setItem('jm-out',JSON.stringify(on))}catch(_){}sync();if(window.jmChg)jmChg()});
  card.querySelector('.oq').onclick=()=>openInfo('Outside the key');
  /* the Keys tab fits without scrolling: the wheel gives up what is needed */
  let kf=0;const kfit=()=>{if(kf||!p3.offsetParent)return;const sb=document.querySelector('#sett .shb');if(!sb)return;kf=1;const sv=kw.querySelector('svg');/* the fitted size lives on the card (not on the wheel drawing), so a redrawn wheel keeps it in the same frame — no one-frame collapse */['--kww','--kwm'].forEach(v=>kw.style.removeProperty(v));if(sv)['width','height','margin'].forEach(v=>sv.style.removeProperty(v));let w=kw.getBoundingClientRect().width;const over=sb.scrollHeight-sb.clientHeight;if(over>0&&sv){let nw=w;for(let t=0;t<4;t++){const o=sb.scrollHeight-sb.clientHeight;if(o<=0)break;nw=Math.max(200,(parseFloat(kw.style.getPropertyValue('--kww'))||nw)-o-2);kw.style.setProperty('--kww',nw+'px')}}/* only the wheel shrinks; its card (with the heading) follows */
    /* Compressed: spare height is shared out so the Key page fills the screen — taller 'Outside the key' tiles, the rest around the wheel */
    {const jo=document.getElementById('jmout');if(jo)jo.style.removeProperty('--jmtx');
     /* measured in layout units inside the sheet (not on-screen positions), so the opening slide/scale can't change the result */
     const absT=el=>{let y=0;for(let e=el;e;e=e.offsetParent)y+=e.offsetTop;return y},relB=el=>absT(el)+el.offsetHeight-absT(sb)+sb.scrollTop;
     if(over<=0&&jo){const vb=sb.clientHeight,slack=vb-12-relB(jo);if(slack>2){const tx=Math.min(22,slack*.3/2);jo.style.setProperty('--jmtx',tx.toFixed(1)+'px');let rest=slack-4*tx;if(rest>0&&sv){for(let k=0;k<3;k++){kw.style.setProperty('--kwm',(rest/2).toFixed(1)+'px');const err=vb-12-relB(jo)-Math.max(0,sb.scrollHeight-sb.clientHeight);if(Math.abs(err)<1)break;rest=Math.max(0,rest+err)}}}}}
    kf=0};
  /* refit inside the resize callback itself (before the frame is drawn), and also when the sheet around it changes size, so no in-between size is ever shown */{const ro=new ResizeObserver(()=>kfit());ro.observe(p3);const sbx=document.querySelector('#sett .shb');if(sbx)ro.observe(sbx)}window.addEventListener('resize',()=>requestAnimationFrame(kfit));new MutationObserver(()=>{if(document.body.dataset.sopen==='key'){queueMicrotask(kfit)/* after the other open-page reactions (tab bar) in the same moment */;requestAnimationFrame(kfit);setTimeout(kfit,400)}}).observe(document.body,{attributes:true,attributeFilter:['data-sopen']});
  try{INFO['Outside the key']={intro:'With a key chosen, the exercise normally uses only chords whose notes all belong to the key. Switch on any of these to add the chords from outside the key that jazz uses all the time. Examples are in C major. Your chord types still decide which chord qualities appear.',items:[
   ['Secondary V7','A dominant 7th a 5th above any chord of the key, as if that chord were briefly the tonic: A7 → Dm7 (V7/ii), E7 → Am7 (V7/vi), D7 → G7 (V7/V), C7 → F (V7/IV), B7 → Em7 (V7/iii). In a minor key: C7 → Fm, D7 → Gm, E♭7 → A♭, F7 → B♭.'],
   ['Related ii','The ii chord of each of those dominants, so every chord of the key can get its own ii–V: Em7 (ii of A7 → Dm), Bm7♭5 → E7 → Am. A minor target takes a half-diminished ii (Eø–A7–Dm), a major target a minor 7th (Am7–D7–G).'],
   ['Borrowed','Chords taken from the parallel key. In C major: Fm6 and Fm7 (iv), A♭maj7 (♭VI), B♭7 (♭VII7, the backdoor dominant), E♭maj7 (♭III), Dm7♭5 (iiø). In C minor the borrowing goes the other way: chords of C major such as F7 and Cmaj7.'],
   ['Tritone subs','A dominant a half step above any chord of the key, replacing its V7: D♭7 → C (for G7), E♭7 → Dm7 (for A7), A♭7 → G7 (for D7). The bass moves down by half steps.'],
   ['Passing °7','Diminished 7th chords a half step below a chord of the key, connecting two chords chromatically: C♯°7 between C and Dm7, D♯°7 to Em7, F♯°7 to G7. Also the common-tone C°7 over C, which returns to C.'],
   ['Blues I7 · IV7','Dominant 7th chords as home chords, the sound of the blues: C7 as I and F7 as IV in C. Not explained by functional harmony, but at the heart of the jazz language.'],
   ['Already included','Sus dominants such as G7sus4 already fit the key, so they need no switch. Force chord overrides all of this: with roots forced, the key is ignored.']]}}catch(_){}
 }}
/* ---------- Voicings merged into the Chords tab: the voicing staff replaces the chord-tone staff and follows the previewed X chord (in C); the voicing types sit under the chord types; the hat opens the written manual ---------- */
{const p1=$('p1'),vv=$('vvis'),vm=$('vmx'),tw=$('tower'),xw=$('xwh'),jv=document.querySelector('#sett .jvs');
 if(p1&&vv&&vm&&xw){
  p1.insertBefore(vv,tw||xw);if(tw)tw.classList.add('jmgone');xw.after(vm);if(jv)jv.classList.add('jmgone');
  window.VLEG=null;['height','min-height','max-height'].forEach(k=>vv.style.removeProperty(k));
  /* the hat, top-right of the staff card, opens the manual */
  const HAT='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.5C10.3 5.2 7.9 4.6 4 4.8v13.4c3.9-.2 6.3.4 8 1.7 1.7-1.3 4.1-1.9 8-1.7V4.8c-3.9-.2-6.3.4-8 1.7z"/><path d="M12 6.5v13.4"/></svg>';
  let hq=vv.querySelector('.vq');if(!hq){hq=document.createElement('button');hq.type='button';hq.className='rs vq';vv.append(hq)}
  hq.innerHTML=HAT;hq.classList.add('vhat');hq.setAttribute('aria-label','Learn about voicings');hq.onclick=e=>{e.preventDefault();e.stopPropagation();openInfo('Voicing')};
  /* the old Voicings tab now lives here */
  const os=window.openSett;window.openSett=c=>{document.body.dataset.sopen=c||'';return os(c==='voicing'?'chord':c)};
  /* the manual carries what used to sit under the staff: what each voicing suits best */
  try{const BEST={'Guide tones':'X7 · Xm7 · Xmaj7 · X6 · Xm6 · X7sus4','Rootless A/B':'Xm9 · X9 · X13 · Xmaj9 · Xm7♭5 · X7♭9 · X7alt','Kenny Barron':'Xm11',Shell:'X7 · Xm7 · Xmaj7 · XmMaj7 · X6 · Xm6 · Xdim7','Drop 2':'Xmaj7 · X7 · Xm7 · Xm7♭5 · X6 · Xm6 · X9 · X13 · Xadd9','Drop 3':'Xmaj7 · X7 · Xm7 · Xm7♭5 · X6 · Xm6 · X9 · X13 · Xadd9','Drop 2&4':'Xmaj7 · X7 · Xm7 · Xm7♭5 · X6 · Xm6 · XmMaj7',Quartal:'Xm11 · Xmaj13 · X6 · X6/9 · X13 · X7sus4 · Xsus4 · Xsus2','So What':'Xm11','Upper structure':'X13♯11 · X13♭9 · X7♯9 · X7♯9♭13 · X7♯11♭9 · Xm13'};
    (INFO['Voicing']||{items:[]}).items.forEach(it=>{if(BEST[it[0]]&&!/Best with/.test(it[1]))it[1]+=' Best with: '+BEST[it[0]]+'.'})}catch(_){}
  /* the staff shows the chosen voicing on the chord type being previewed above */
  const vmg=vm.querySelector('.vmg');
  const want=()=>{const v=(document.querySelector('.vr:checked')||{}).value||'simple';const f=VKO[v]||v;const b=[...vmg.querySelectorAll('.vmi')].find(x=>(VKO[x.dataset.v]||x.dataset.v)===f);return b};
  let last='';const redraw=force=>{if(vmg.classList.contains('drag'))return;const q=window.PVQ&&T[window.PVQ]?window.PVQ:null,b=want(),cb=vmg.querySelector('.vmi.cur');
    if(b&&b!==cb){window.JM_NOPICK=1;try{b.dispatchEvent(new MouseEvent('click',{bubbles:true}))}finally{window.JM_NOPICK=0}return}
    const k=(q||'')+'|'+(b?b.dataset.v:'')+'|'+!!window.JM_RL;if(!force&&k===last)return;last=k;window.VQO=q;if(window.vuiNow)vuiNow()};
  let rq=0;const later=()=>{if(!rq)rq=requestAnimationFrame(()=>{rq=0;redraw()})};
  new MutationObserver(later).observe(xw,{subtree:true,attributes:true,attributeFilter:['class']});
  ['change','click'].forEach(ev=>document.addEventListener(ev,()=>setTimeout(later,0),true));
  /* fit the tab without scrolling: chord types keep a readable size, the staff takes the room that is left */
  const svg=vv.querySelector('.vvs');svg.setAttribute('viewBox','-4 40 306 168');let fb=0;
  window.JMFIT=()=>{const st=$('sett'),sb=document.querySelector('#sett .shb'),mg=document.querySelector('#xwh .xmg');if(fb||!st||st.hidden||!p1.offsetParent||!sb||!mg)return;fb=1;
    const set=v=>mg.style.setProperty('--xfs',v+'px'),MAXH=190,MINH=96;let f=24;set(f);svg.style.height=MAXH+'px';const wraps=()=>[...mg.querySelectorAll('.xgr:not(.xalt) .xgc')].some(c=>{const b=c.querySelectorAll('.xwi');return b.length>1&&b[b.length-1].offsetTop-b[0].offsetTop>b[0].offsetHeight*.5});while(wraps()&&f>14){f--;set(f)}
    const over=()=>sb.scrollHeight-sb.clientHeight;let o=over();if(o>0)svg.style.height=Math.max(MINH,MAXH-o)+'px';
    while(over()>0&&f>16){f--;set(f)}
    fb=0;if(window.fitBandX)fitBandX(false);window.dispatchEvent(new CustomEvent('xfitdone'))};
  /* engraving: pack the flats as close to their chord as they can go, then push chords apart only where they would still collide */
  const NS='http://www.w3.org/2000/svg';let lay=0;
  const layout=()=>{if(lay||!vv.offsetParent)return;lay=1;try{
    svg.setAttribute('viewBox','-4 40 306 168');svg.querySelectorAll('line.l[x1="-2"]').forEach(l=>l.setAttribute('x2','300'));const sr=svg.getBoundingClientRect(),vb=svg.viewBox.baseVal;if(!sr.width){lay=0;return}const k=vb.width/sr.width;
    const M=svg.getScreenCTM().inverse(),P=svg.createSVGPoint(),tp=(x,y)=>{P.x=x;P.y=y;return P.matrixTransform(M)};const box=e=>{const r=e.getBoundingClientRect(),a=tp(r.left,r.top),b=tp(r.right,r.bottom);return{l:a.x,r:b.x,t:a.y,b:b.y,w:b.x-a.x}};
    const kids=[...svg.children].filter(e=>e.tagName!=='defs'&&!(e.tagName==='line'&&e.getAttribute('x1')==='-2')&&!e.classList.contains('k')&&e.getAttribute('data-jmx')!=='0');
    kids.forEach(e=>{const t=e.getAttribute('data-jmt');if(t!==null){t?e.setAttribute('transform',t):e.removeAttribute('transform')}else e.setAttribute('data-jmt',e.getAttribute('transform')||'')});
    const cols=[...new Set([...svg.querySelectorAll('text.vab')].map(t=>+t.getAttribute('x')))];
    const notes=[...svg.querySelectorAll('ellipse.n')];if(!notes.length){lay=0;return}
    const cx0=cols.length?cols:[...new Set(notes.map(n=>Math.round(+n.getAttribute('cx'))))].sort((a,b)=>a-b).filter((x,i,A)=>!i||x-A[i-1]>32);
    const near=x=>{let bi=0,bd=1e9;cx0.forEach((c,i)=>{const d=Math.abs(c-x);if(d<bd){bd=d;bi=i}});return bi};
    const G=cx0.map(()=>({els:[],flats:[],notes:[]}));
    kids.forEach(e=>{let gi;if(e.matches('g[data-nx]')){gi=near(+e.dataset.nx);G[gi].flats.push(e)}else if(e.matches('ellipse')){gi=near(+e.getAttribute('cx'));if(e.classList.contains('n'))G[gi].notes.push(e)}else if(e.matches('text.dl')){const y=+e.getAttribute('y')-5,x=+e.getAttribute('x');const cand=notes.filter(n=>Math.abs(+n.getAttribute('cy')-y)<1&&+n.getAttribute('cx')<x).sort((a,b)=>+b.getAttribute('cx')-+a.getAttribute('cx'))[0];gi=near(cand?+cand.getAttribute('cx'):x-20)}else if(e.matches('text.vab')){gi=near(+e.getAttribute('x'))}else{const b=box(e);gi=near((b.l+b.r)/2)}G[gi].els.push(e)});
    /* 1. flats: nearest column first, a new column only when two flats would touch */
    G.forEach(g=>{if(!g.flats.length||!g.notes.length)return;const nl=Math.min(...g.notes.map(n=>+n.getAttribute('cx')));const FS=[...g.flats].sort((a,b)=>+a.dataset.ny-+b.dataset.ny),colY=[];
      FS.forEach(f=>{const y=+f.dataset.ny;const c=0;const ax=nl-19.8-c*8.5;const m=/translate\(([-\d.]+) /.exec(f.getAttribute('data-jmt')||'');const ox=m?+m[1]:ax;const dx=ax-ox;if(Math.abs(dx)>.01)f.setAttribute('transform','translate('+dx+' 0) '+(f.getAttribute('data-jmt')||''))})});
    /* flats that touch share the column: the upper one is drawn over the lower one */
    G.forEach(g=>{[...g.flats].sort((a,b)=>+b.dataset.ny-+a.dataset.ny).forEach(f=>svg.appendChild(f))});mo.takeRecords();
    /* 2. chords: push right only where they still overlap, then pull the whole row left if it runs off the staff */
    {const ext=G.map(g=>{let l=1e9,r=-1e9;g.els.forEach(e=>{if(e.matches('text.vab'))return;const b=box(e);if(!b.w)return;l=Math.min(l,b.l);r=Math.max(r,b.r)});return{l,r}});
      /* the staff always spans the card at the same length; notes are drawn a little smaller so there is room to spread out */
      const SC=.86,hpx=sr.height,wpx=sr.width,VH=168/SC,s=hpx/VH,U=Math.max(306,wpx/s),y0=40-(VH-168)/2;
      const cr=vv.getBoundingClientRect(),lpx=sr.left+2*s,rEnd=Math.min(-4+U-2,(cr.right-(lpx-cr.left)-sr.left)/s-4);const START=42,GAP=8,n=G.length,END=rEnd-4,w=ext.map(e=>e.r-e.l),free=(END-START)-w.reduce((a,b)=>a+b,0),sh=G.map(()=>0);let fin;
      if(free>=GAP*(n-1)){const g=free/n;let x=START+g/2;G.forEach((_,i)=>{sh[i]=x-ext[i].l;x+=w[i]+g});fin=END}
      else{let x=START;G.forEach((_,i)=>{sh[i]=x-ext[i].l;x+=w[i]+GAP});fin=x-GAP}
      G.forEach((g,i)=>{if(Math.abs(sh[i])<.01)return;g.els.forEach(e=>e.setAttribute('transform','translate('+sh[i]+' 0) '+(e.getAttribute('transform')||'')))});
      const W2=Math.max(U,fin+10+(U-rEnd)),e2=W2>U?-4+W2-(U+4-rEnd):rEnd;svg.querySelectorAll('line.l[x1="-2"]').forEach(l=>l.setAttribute('x2',String(e2)));svg.setAttribute('viewBox','-4 '+y0+' '+W2+' '+VH)}
  }catch(err){console.error('jmlayout',err)}lay=0};
  const mo=new MutationObserver(()=>layout());mo.observe(svg,{childList:true});
  window.addEventListener('xfitdone',()=>layout());
  window.jmVSync=()=>redraw(true);
  redraw(true);if(window.xfit)xfit()}}

/* ---------- notifications: a veil over the chord card, or a bubble at the bottom of the screen ---------- */
window.jmToast=(msg,where)=>{const st=document.getElementById('sett');if(where==='chord'&&st&&!st.hidden){/* wait until the presets sheet closes, then show it on the chord card */const mo=new MutationObserver(()=>{if(st.hidden){mo.disconnect();setTimeout(()=>jmToast(msg,where),120)}});mo.observe(st,{attributes:true,attributeFilter:['hidden']});return}
  const host=where==='chord'?Q('main .c-chord'):null;const old=document.querySelector('.jmtoast');if(old)old.remove();
  const t=document.createElement('div');t.className='jmtoast'+(host?' veil':' bub');t.setAttribute('role','status');t.innerHTML='<span class="jmtd"></span><span class="jmtt"></span><i class="jmtbar"></i>';t.querySelector('.jmtt').textContent=msg;
  (host||document.body).append(t);requestAnimationFrame(()=>t.classList.add('in'));setTimeout(()=>{t.classList.remove('in');t.classList.add('out');setTimeout(()=>t.remove(),420)},1900)};

/* ---------- start in metronome mode at 120 bpm, 4/4 (seconds mode keeps its 1 s preset) ---------- */
{const mt=$('mt'),bv=$('bv'),ts=$('ts');const sp=$('spd');if(sp.value!=='1000'){sp.value='1000';sp.dispatchEvent(new Event('change'))}if(ts.value!=='4'){ts.value='4';ts.dispatchEvent(new Event('change'))}if(!mt.checked){mt.checked=true;if(mt.onchange)mt.onchange();mt.dispatchEvent(new Event('change'))}bv.value='120';bv.dispatchEvent(new Event('change'));if(typeof bp==='function')bp()}

/* ---------- fit the whole screen to the window height ---------- */
/* ---------- phone frame: on a computer the app is drawn inside an exact iPhone screen ---------- */
const JMDEV={mini:{w:375,h:812,t:50,b:34,n:'iPhone 13 mini'},pro:{w:402,h:874,t:62,b:34,n:'iPhone 17 Pro'}};
const jmFrameOn=!window.JM_NOFRAME&&!(window.matchMedia&&matchMedia('(pointer:coarse)').matches)&&!/iPhone|iPad|iPod|Android|Mobile/i.test(navigator.userAgent)&&!(navigator.maxTouchPoints>1&&/Macintosh/.test(navigator.userAgent));
let jmDev='pro';
const jmFrameSet=()=>{if(!jmFrameOn)return;const d=JMDEV[jmDev],B=document.body;B.classList.add('frame');B.classList.toggle('dpro',jmDev==='pro');window.JM_DW=d.w;window.JM_DH=d.h;
  const k=Math.min(1,(innerWidth-24)/(d.w+46),(innerHeight-24)/(d.h+46));B.style.setProperty('--pk',k.toFixed(4));document.documentElement.style.setProperty('--jdtop',Math.max(8,Math.round((innerHeight-d.h*k)/2-23*k-40))+'px');
  document.querySelectorAll('#jmdev button').forEach(b=>b.classList.toggle('on',b.dataset.d===jmDev))};
if(jmFrameOn){jmFrameSet();addEventListener('resize',jmFrameSet)}
const app=Q('main');
const fitApp=()=>{const cs=getComputedStyle(document.documentElement),pad=(parseFloat(cs.paddingTop)||0)+(parseFloat(cs.paddingBottom)||0);const FD=jmFrameOn&&JMDEV[jmDev];
  const h=FD?FD.h-FD.t-FD.b:Math.floor((window.visualViewport?visualViewport.height:innerHeight)-pad);const vw=FD?FD.w:(window.visualViewport?visualViewport.width:innerWidth);app.style.height='';const need=app.offsetHeight,up=Math.max(1,Math.min(1.15,vw/375)),s=Math.min(up,h/need);
  if(s<.999){app.style.transform=`scale(${s.toFixed(4)})`}else if(s>1.001){app.style.transform=`scale(${s.toFixed(4)})`;app.style.height=Math.floor(h/s)+'px'}else{app.style.transform='';app.style.height=h+'px'}window.JM_S=s;app.style.setProperty('--jkbh',Math.max(52,Math.min(110,Math.round((h/Math.max(s,.01))*.145),Math.round((app.offsetWidth-16-(window.JM_KIN!=null?2*JM_KIN:80))*(window.JM_KA||3.15)/14+16)))+'px');
  /* phone layout everywhere: staff as big as the card allows, its side controls in a row underneath */
  {const vc=Q('.c-voicing');const tall=!!vc;const SIMP=document.body.classList.contains('jmsimple');if(vc&&SIMP){/* notes card = staff's largest possible extent (133 units) at the staff's original scale, plus 10px top/bottom */const vh=window.visualViewport?visualViewport.height:innerHeight,oldH=Math.max(150,138+.176*vh),Kt=Math.max(.7,Math.min(2,(vc.offsetWidth-6)/222,(oldH-58)/141));app.style.setProperty('--jnh',(Kt*133+20).toFixed(1)+'px')}const K=tall?Math.max(.7,(SIMP?Math.min(2,(vc.offsetWidth-6)/222,(vc.offsetHeight-20)/133):Math.min(1.32,(vc.offsetWidth-14)/289,(vc.offsetHeight-50-4)/190))):0;document.body.classList.toggle('jmtall',tall);const k0=window.JM_K||0;window.JM_K=K||undefined;if((K||0)!==k0&&window.jmRenderCur)window.jmRenderCur();
   if(tall){const sv=document.getElementById('svg'),sh=parseFloat(sv&&sv.style.height)||224*K;let top;if(document.body.classList.contains('jmsimple')){top=Math.round((vc.offsetHeight-sh)/2)}else{top=Math.round(50+Math.max(0,(vc.offsetHeight-50-4-sh)/2));vc.style.setProperty('--jvst','-1px')}vc.style.setProperty('--jcwt',top+'px')}}};
addEventListener('resize',fitApp);if(window.visualViewport)visualViewport.addEventListener('resize',fitApp);fitApp();
/* ---------- top card: learn (hat), drums, walking bass, about ---------- */

INFO['About Jazz Master']={intro:'Jazz Master is a practice app for jazz chords: it shows a chord, how to voice it on the piano, and the scale that goes with it, in any key, at your tempo.',items:[
['§How to use',''],
['Cards','Each card on the main screen opens its settings: key and progression, chord types, mode and voicing. The power button on a card turns that part on or off.'],
['Play','Play starts the metronome and moves through the chords at your tempo. Tap the notes on the staff to hear the chord.'],
['§Copyright',''],
['Jazz Master','© 2026 Jazz Master. All rights reserved. The app, its design and its texts may not be copied or redistributed without permission. The third-party materials below remain under their own licences.'],
['§Third-party materials and licences',''],
['Piano sound','Salamander Grand Piano by Alexander Holm, licensed under the Creative Commons Attribution 3.0 licence (CC BY 3.0): creativecommons.org/licenses/by/3.0. Changes made: a selection of notes at a single velocity, shortened and converted to MP3. The author does not endorse this app.'],
['Source Serif 4','Font by Adobe, licensed under the SIL Open Font License 1.1: openfontlicense.org.'],
['Noto Music','Font by Google, licensed under the SIL Open Font License 1.1: openfontlicense.org.'],
['§Names',''],
['Musicians and tunes','Any names of musicians or tunes are used only to identify well-known musical ideas. Jazz Master is not affiliated with or endorsed by them or their rights holders.'],
['§Privacy',''],
['Your data','Jazz Master has no accounts and collects no personal data. Your settings are saved only on this device, in the browser’s storage, and are never sent to us.'],
['Fonts from Google','The fonts are loaded from Google Fonts, so your device connects to Google’s servers, which receive your IP address. See policies.google.com/privacy.'],
['§Disclaimer',''],
['No warranty','Jazz Master is provided “as is” for learning and practice, without any warranty. The music theory in the app is simplified for practice and may not cover every style or exception.'],
['§Version',''],
['Build','Jazz Master Rebuild, December 2026.']]};
setTimeout(()=>{try{const app=document.getElementById('app');if(!app||app.querySelector('.c-top'))return;
  const c=document.createElement('section');c.className='card c-top';
  c.innerHTML='<button type="button" class="ic jmlearn" aria-label="Learn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9.5L12 5l10 4.5-10 4.5z"/><path d="M6 11.3v4.4c0 1.3 2.7 2.8 6 2.8s6-1.5 6-2.8v-4.4"/><path d="M22 9.5v5"/></svg></button><span class="cap">Jazz Master</span><span class="jtr"></span><button type="button" class="ic jminfo" aria-label="About Jazz Master"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9.3" stroke-width="1.7"/><path d="M12 10.8v6" stroke-width="2"/><circle cx="12" cy="7.6" r="1.15" fill="currentColor" stroke="none"/></svg></button>';
  app.prepend(c);const tr=c.querySelector('.jtr');['.jlb.jldrm','.jlb.jlbas'].forEach(sel=>{const b=document.querySelector('main .c-voicing '+sel);if(b){b.classList.add('jtop');tr.append(b)}});
  /* the app title opens About; the button on the right is now a piano-sound switch (keyboard icon) */
  {const cap=c.querySelector('.cap');cap.classList.add('jmabout');cap.setAttribute('role','button');cap.setAttribute('aria-label','About Jazz Master');cap.onclick=()=>openInfo('About Jazz Master');
   const pb=c.querySelector('.jminfo');pb.classList.add('jmpiano');pb.setAttribute('aria-label','Piano sound');
   pb.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="1.6"/><path d="M9 5v14M15 5v14"/><rect x="6.9" y="5" width="3.6" height="8" rx=".6" fill="currentColor"/><rect x="13.5" y="5" width="3.6" height="8" rx=".6" fill="currentColor"/></svg>';
   const au=document.getElementById('au');const sync=()=>pb.setAttribute('aria-pressed',String(!!(au&&au.checked)));
   pb.onclick=()=>{if(au){au.click();setTimeout(sync,0)}};if(au)au.addEventListener('change',sync);if(au&&!au.checked){au.checked=true;au.dispatchEvent(new Event('change',{bubbles:true}))}sync()}
  /* simple / detailed view icons next to the learn hat */
  {const SIM='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><defs><linearGradient id="jmsimg" gradientUnits="userSpaceOnUse" x1="5" y1="5" x2="19" y2="19"><stop offset="0" stop-color="#ff4d4d"/><stop offset=".25" stop-color="#ffb21e"/><stop offset=".5" stop-color="#2fd27a"/><stop offset=".75" stop-color="#3aa8ff"/><stop offset="1" stop-color="#c06bff"/></linearGradient></defs><rect x="5" y="5" width="14" height="14" rx="2"/></svg>',DET='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="4.2" y="4.2" width="6.2" height="6.2" rx="1.3"/><rect x="13.6" y="4.2" width="6.2" height="6.2" rx="1.3"/><rect x="4.2" y="13.6" width="6.2" height="6.2" rx="1.3"/><rect x="13.6" y="13.6" width="6.2" height="6.2" rx="1.3"/></svg>';
   const lr=c.querySelector('.jmlearn');const mk=(v,html,lab)=>{const b=document.createElement('button');b.type='button';b.className='ic jmview';b.dataset.v=v;b.setAttribute('aria-label',lab);b.innerHTML=html;return b};
   const bs=mk('simple',SIM,'Simple view'),bd=mk('detailed',DET,'Detailed view');const sw=document.createElement('span');sw.className='jmvsw';sw.setAttribute('role','radiogroup');sw.setAttribute('aria-label','View');const knob=document.createElement('i');knob.className='jmvk';sw.append(knob,bs,bd);lr.after(sw);
   const SNAP={};let CURV=null,VT=0,VOUT=[];const setV=v=>{const red=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,app=document.querySelector('main#app');
   if(!CURV||CURV===v||red||!app||window.JM_VBUSY){setV0(v);return}window.JM_VBUSY=1;
   const SEL=['.c-chord','.c-voicing','.c-key','.c-mode','.c-prog'],vis=()=>SEL.map(q=>app.querySelector(':scope > '+q)).filter(e=>e&&e.offsetParent);
   const outs=vis().map(e=>e.animate([{opacity:1},{opacity:0}],{duration:140,easing:'ease-in',fill:'forwards'}));VOUT=outs;
   VT=setTimeout(()=>{VT=0;VOUT=[];outs.forEach(a=>a.cancel());const ins=vis();ins.forEach(e=>e.style.opacity='0');setV0(v);requestAnimationFrame(()=>{vis().forEach(e=>{e.style.opacity='';e.animate([{opacity:0},{opacity:1}],{duration:220,easing:'ease-out'})});ins.forEach(e=>e.style.opacity='');window.JM_VBUSY=0})},140)};
  const setV0=v=>{const FL=null;if(CURV&&CURV!==v&&window.jmSnap&&window.jmApply){try{SNAP[CURV]=window.jmSnap();const d=SNAP[v]||Object.assign(JSON.parse(window.jmDEF),{pg:'none'});document.body.classList.toggle('jmsimple',v==='simple');window.jmApply(d);if(window.jmProgSet)window.jmProgSet(d.pg||'',!!d.pg)}catch(err){console.error('jmviewsnap',err)}}const FIRST=!CURV;CURV=v;document.body.classList.toggle('jmsimple',v==='simple');if(FIRST&&v==='simple')setTimeout(()=>{if(window.jmProgSet)window.jmProgSet('none',true)},200);{const sw=document.querySelector('.jmvsw');if(sw)sw.dataset.v=v}[bs,bd].forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===v)));if(window.jmRenderCur)window.jmRenderCur();try{localStorage.setItem('jm-view2',v)}catch(_){};window.dispatchEvent(new Event('resize'));if(FL)window.jmFlipRun(FL)};
   window.jmSetView=v=>{if(VT){clearTimeout(VT);VT=0}VOUT.forEach(a=>{try{a.cancel()}catch(_){}});VOUT=[];document.querySelectorAll('main#app > .card').forEach(e=>e.style.opacity='');window.JM_VBUSY=0;setV0(v)};[bs,bd].forEach(b=>b.onclick=()=>{window.JM_KMODE=null;setV(b.dataset.v)});let v0='simple';/* Compressed: simple view only */setV(v0)}
  c.querySelector('.jmlearn').onclick=()=>window.jmOpenLessons();
  document.querySelectorAll('.jlhat svg').forEach(v=>{v.setAttribute('viewBox','0 0 24 24');v.innerHTML='<path d="M12 6.5C10.3 5.2 7.9 4.6 4 4.8v13.4c3.9-.2 6.3.4 8 1.7 1.7-1.3 4.1-1.9 8-1.7V4.8c-3.9-.2-6.3.4-8 1.7z"/><path d="M12 6.5v13.4"/>'});
  window.dispatchEvent(new Event('resize'))}catch(err){console.error('jmtop',err)}},0);
/* voicing staff: every accidental next to a note is drawn at the key-signature size */
setTimeout(()=>{try{const sv=document.getElementById('svg');if(!sv)return;const order=()=>{[sv,...sv.querySelectorAll('.bnotes')].forEach(par=>{const N=[...par.children].filter(e=>e.tagName==='ellipse'&&(e.getAttribute('class')||'').split(' ')[0]==='n');const sig=N.map(e=>e.getAttribute('cx')+','+e.getAttribute('cy')).join(';');const old=[...par.children].filter(e=>e.classList&&e.classList.contains('jno'));if(par.dataset.jno===sig&&old.length===N.length)return;old.forEach(e=>e.remove());par.dataset.jno=sig;if(!N.length)return;const first=[...par.children].find(e=>e.tagName==='ellipse'&&/(^| )(nh|n|h)( |$)/.test(e.getAttribute('class')||''))||N[0];N.forEach(n=>{const c=document.createElementNS('http://www.w3.org/2000/svg','ellipse');['cx','cy','rx','ry','transform'].forEach(a=>{const v=n.getAttribute(a);if(v!=null)c.setAttribute(a,v)});c.setAttribute('class','jno');par.insertBefore(c,first)})})};
  const fix=()=>{order();{const SIMP=document.body.classList.contains('jmsimple');sv.querySelectorAll('path.k').forEach(k=>{const t=k.getAttribute('transform')||'';const m=t.match(/^translate\(([-\d.]+) ([-\d.]+)\)(.*)$/);if(!m||+m[2]>200)return;if(k.dataset.ox==null)k.dataset.ox=m[1];const x=SIMP?(+k.dataset.ox-11):+k.dataset.ox;if(Math.abs(+m[1]-x)>.01)k.setAttribute('transform','translate('+x+' '+m[2]+')'+m[3])})}sv.querySelectorAll('g[data-nx]').forEach(g=>{const t=g.getAttribute('transform')||'';if(/scale\((0?\.78)\)/.test(t))g.setAttribute('transform',t.replace(/scale\((0?\.78)\)/,'scale(.52)'))})};new MutationObserver(fix).observe(sv,{childList:true,subtree:true,attributes:true,attributeFilter:['transform']});fix()}catch(err){console.error('jmacc',err)}},0);
/* mode keyboards: a played key that is already highlighted flashes in light teal, so the press stays visible */
setTimeout(()=>{try{['kb','kbm'].forEach(id=>{const k=document.getElementById(id);if(!k)return;new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(!n.classList||!n.classList.contains('kfl'))return;const r=n.previousElementSibling;if(!r||r.tagName!=='rect')return;const f=getComputedStyle(r).fill.match(/[\d.]+/g);if(!f)return;const v=f.slice(0,3).map(Number),sc=v.every(x=>x<=1.001)&&/color\(/.test(getComputedStyle(r).fill)?255:1,[R,G,B]=v.map(x=>x*sc);if(G-R>60&&B-R>60)n.classList.add('kon')}))).observe(k,{childList:true,subtree:true})})}catch(err){console.error('jmkon',err)}},0);
/* [removed] voicing card: a tap (not a slide) on the voicing name opens the Ch */
/* sound: when a new chord sounds, every piano note already ringing is silenced (taps on the staff, comping hits, single notes);
   notes scheduled for the future, such as a comping anticipation of the next chord, are kept */
setTimeout(()=>{try{const ALL=[];const t1=window.tone1,sn=window.snd;if(!t1||!sn)return;
  window.tone1=function(a,m,t,g){const v=t1.apply(this,arguments);if(v)ALL.push({v,t:+t||0,a});if(ALL.length>400)ALL.splice(0,ALL.length-400);return v};
  window.snd=function(){try{const a=ALL.length&&ALL[ALL.length-1].a;if(a){const n=a.currentTime;for(let i=ALL.length-1;i>=0;i--){const o=ALL[i];if(o.t>n+.03)continue;try{o.v.x=1;if(o.v.o){o.v.o.gain.cancelScheduledValues(n);o.v.o.gain.setTargetAtTime(0,n,.03);o.v.s.stop(n+.25)}}catch(_){}ALL.splice(i,1)}}}catch(_){}return sn.apply(this,arguments)}}catch(err){console.error('jmcut',err)}},0);
/* [removed: rootless: no checkbox] */
/* settings: every "?" button gets one class so they can share the Force chord size */
{const mq=()=>document.querySelectorAll('#sett button').forEach(b=>{if((b.textContent||'').trim()==='?'&&!b.classList.contains('jmq'))b.classList.add('jmq')});setTimeout(mq,0);setTimeout(mq,600);const st=document.getElementById('sett');if(st)new MutationObserver(mq).observe(st,{childList:true,subtree:true})}
/* chord symbol: one fixed size for every chord, the largest at which the longest possible symbol still fits */
setTimeout(()=>{try{const sy=document.getElementById('sym'),cc=document.querySelector('main .c-chord');if(!sy||!cc)return;
  let key='',unit=0;
  /* measured on a hidden twin of the symbol itself, so every style that applies to the card applies here too */
  const longest=()=>{let Q=[];try{Q=Object.keys(T).map(q=>qh(q))}catch(_){}if(!Q.length)return 0;const cs=getComputedStyle(sy);const k=Q.join('|')+cs.fontFamily+cs.fontWeight+cs.letterSpacing;if(k===key&&unit)return unit;
   const m=sy.cloneNode(false);m.removeAttribute('style');m.setAttribute('aria-hidden','true');m.style.cssText='visibility:hidden;pointer-events:none;font-size:100px;transform:none;--jss:1;animation:none';sy.after(m);const zk=(m.getBoundingClientRect().width/m.offsetWidth)||1;
   const wOf=h=>{m.innerHTML=h.replace(/−/g,'<span class="mn">−</span>');const r=document.createRange();r.selectNodeContents(m);return r.getBoundingClientRect().width/100/zk};
   try{const c=wOf('C');let lt=0;for(const L of 'CDEFGAB')lt=Math.max(lt,wOf(L));let ac=0;for(const a of ['♭','♯']){try{ac=Math.max(ac,wOf('C<span class="ra">'+gl(a)+'</span>')-c)}catch(_){}}let qw=0;Q.forEach(h=>{qw=Math.max(qw,wOf('C'+h)-c)});unit=lt+ac+qw;key=k}finally{m.remove()}return unit};
  const fit=()=>{const u=longest();if(!u)return;if(document.body.classList.contains('jmsimple')){sy.style.fontSize='34px';const s=Math.min((cc.offsetHeight-(window.JM_CTOP||64)-(window.JM_CHEX||0))/(34*1.2),(cc.offsetWidth-20)/(u*34));sy.style.setProperty('--jss',s.toFixed(3))}else{sy.style.removeProperty('--jss');const w=sy.clientWidth;if(w)sy.style.fontSize=Math.min(48,(w-4)/u).toFixed(2)+'px'}};window.jmSymFit=fit;
  const of=window.fit;if(typeof of==='function')window.fit=function(e,b){if(e===sy){fit();return}return of.apply(this,arguments)};
  new MutationObserver(()=>requestAnimationFrame(fit)).observe(document.body,{attributes:true,attributeFilter:['class']});addEventListener('resize',()=>{key='';requestAnimationFrame(fit)});if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{key='';fit()});fit()}catch(err){console.error('jmsym',err)}},0);
/* Chords tab: the reset button sits at the bottom right of the chord types, just above the grey line */
setTimeout(()=>{try{const x=document.getElementById('xwh'),rs=x&&x.querySelector('.xrs'),alt=x&&([...x.querySelectorAll('.xmg .xalt')].find(e=>parseFloat(getComputedStyle(e).borderTopWidth)>0)||x.querySelector('.xmg .xalt'));if(!rs||!alt)return;x.style.position='relative';rs.classList.add('jrsb');const place=()=>{const xr=x.getBoundingClientRect(),ar=alt.getBoundingClientRect();if(!xr.height)return;const s=(window.JM_S&&document.getElementById('sett').contains(x))?1:1;rs.style.setProperty('--jrt',Math.round(ar.top-xr.top-36-6)+'px')};x.append(rs);const RO=new ResizeObserver(place);RO.observe(x);RO.observe(alt);RO.observe(x.querySelector('.xmg'));new MutationObserver(()=>{place();setTimeout(place,80);setTimeout(place,300)}).observe(document.getElementById('sett'),{attributes:true,attributeFilter:['hidden']});new MutationObserver(()=>{place();setTimeout(place,80)}).observe(document.body,{attributes:true,attributeFilter:['class','data-sopen']});document.getElementById('gb')&&document.getElementById('gb').addEventListener('change',()=>setTimeout(place,60));place()}catch(err){console.error('jmrs',err)}},50);
/* simple view: a two-octave keyboard at the bottom of the voicing card shows the chord being played.
   It starts on a C (else an F, else the nearest white key) so that the whole chord fits. */
setTimeout(()=>{try{const vc=document.querySelector('main .c-voicing'),sv=document.getElementById('svg');if(!vc||!sv)return;const WH=[0,2,4,5,7,9,11],isW=m=>WH.includes(((m%12)+12)%12),NW=14,W=10,H=40,BW=6.2,BH=25;
  const app=document.getElementById('app');const card=document.createElement('section');card.className='card c-kbd';
  card.innerHTML='<button type="button" class="ic pw jmkpw" aria-label="Show keyboard" aria-pressed="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 3.8v7.4"/><path d="M7.6 6.4a7.6 7.6 0 1 0 8.8 0"/></svg></button>';
  app.append(card);const wrap=document.createElement('div');wrap.className='jmkb';card.append(wrap);let last='';
  const pw=card.querySelector('.jmkpw');let kon=true;try{kon=localStorage.getItem('jm-kbd')!=='0'}catch(_){}const setK=v=>{kon=v;pw.setAttribute('aria-pressed',String(v));card.classList.toggle('koff',!v);try{localStorage.setItem('jm-kbd',v?'1':'0')}catch(_){}};pw.onclick=()=>setK(!kon);setK(kon);
  const whitesFrom=s=>{const a=[];for(let m=s;a.length<NW;m++)if(isW(m))a.push(m);return a};
  let PREV=new Set();
  const draw=(start,on)=>{const wh=whitesFrom(start),end=wh[wh.length-1],LW=2.8,LB=3.4,red=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;let h='<svg viewBox="0 0 '+(NW*W)+' '+H+'" preserveAspectRatio="none">';
   /* keys that just lit fade in, keys that just went out fade away; keys that stay lit don't move */
   const st=m=>{const o=on.has(m),p=PREV.has(m);if(red||o===p)return o?'on':'off';return o?'in':'out'};
   /* flat tiles: separate rounded keys, no bevels or shine; black keys sit in a thin card-coloured outline so they read clearly against the whites. Lit keys take the colour from apply() */
   const GAP=1.05,RX=1.5,RY=1.5*H/(NW*W*(window.JM_KA||3.15)/14),BW2=5.6,BH2=24.6,OB=.55;
   const wkey=(x,w,lit,m)=>'<rect data-m="'+m+'" class="kw'+(lit?' on':'')+'" x="'+x+'" y="0" width="'+w+'" height="'+H+'" rx="'+RX+'" ry="'+RY+'"/>';
   wh.forEach((m,i)=>{const x=i*W+GAP/2,w=W-GAP,s=st(m);h+=wkey(x,w,s==='on',m);if(s==='in'||s==='out')h+='<g class="kfade '+s+'">'+wkey(x,w,true,m)+'</g>'});
   const bl=[];for(let m=start;m<=end;m++){if(isW(m))continue;const i=wh.indexOf(m-1);if(i>=0)bl.push([m,(i+1)*W-BW2/2])}
   bl.forEach(([m,x])=>{h+='<rect class="kgap" x="'+(x-OB)+'" y="-1" width="'+(BW2+2*OB)+'" height="'+(BH2+1+OB*1.3)+'" rx="'+(RX+.4)+'" ry="'+(RY+.5)+'"/>'});
   const bkey=(m,x,lit)=>'<rect data-m="'+m+'" class="kb'+(lit?' on':'')+'" x="'+x+'" y="0" width="'+BW2+'" height="'+BH2+'" rx="'+(RX*.9)+'" ry="'+(RY*.9)+'"/>';
   bl.forEach(([m,x])=>{const s=st(m);h+=bkey(m,x,s==='on');if(s==='in'||s==='out')h+='<g class="kfade '+s+'">'+bkey(m,x,true)+'</g>'});
   PREV=new Set(on);wrap.innerHTML=h+'</svg>'};
  const upd=()=>{const ms=(window.CHN||[]).map(n=>n.m+12);if(!ms.length)return;const lo=Math.min(...ms),hi=Math.max(...ms),on=new Set(ms);
   const fits=s=>{const wh=whitesFrom(s);return s<=lo&&hi<=wh[wh.length-1]};let start=null;
   for(const pc of [0,5]){for(let s=lo;s>=lo-11;s--){if(((s%12)+12)%12===pc&&fits(s)){start=s;break}}if(start!=null)break}
   if(start==null){for(let s=lo;s>=lo-11;s--){if(isW(s)&&fits(s)){start=s;break}}}if(start==null)start=lo-((lo%12)+12)%12;
   const key=start+'|'+[...on].join(',');if(key===last)return;last=key;draw(start,on)};
  new MutationObserver(()=>requestAnimationFrame(upd)).observe(sv,{childList:true});new MutationObserver(()=>{last='';requestAnimationFrame(upd)}).observe(document.body,{attributes:true,attributeFilter:['class']});upd()}catch(err){console.error('jmkb',err)}},0);
/* start-up: the progression (ii–V–I) is on, so the first chord shown already belongs to it */
setTimeout(()=>{try{if(window.jmChg)window.jmChg()}catch(_){}},120);
/* ---------- lessons: the graduation hat, from beginner to advanced; a lesson sets up the app (view and settings) ---------- */
{const T7=['maj7','7','m7','m7♭5','dim7'],T9=['maj9','9','m9'],T13=['maj13','13','m13'];
 /* ======== curriculum ======== */
 const RO=[[0,'C'],[2,'D'],[4,'E'],[5,'F'],[7,'G'],[9,'A'],[11,'B'],[1,'D♭'],[3,'E♭'],[6,'F♯'],[8,'A♭'],[10,'B♭']];
 const TY=[['Major','maj'],['Minor','m'],['Diminished','dim'],['Augmented','aug'],['Minor sixth','m6'],['Major sixth','6'],['Major seventh','maj7'],['Major ninth','maj9'],['Major eleventh','maj9♯11'],['Major thirteenth','maj13'],['Minor seventh','m7'],['Minor ninth','m9'],['Minor eleventh','m11'],['Minor thirteenth','m13'],['Dominant seventh','7'],['Dominant ninth','9'],['Dominant eleventh','9♯11'],['Dominant thirteenth','13']];
 const TG=[['Major, minor & sus',['maj','m','sus2','sus4'],'mms'],['Diminished & augmented',['dim','aug'],'g1'],['Minor & major sixth',['m6','6'],'g2'],['Major, minor & dom 7',['maj7','m7','7'],'mmd7'],['Half-dim, dim, min-maj 7',['m7♭5','dim7','mMaj7'],'hdm'],
  ['Major 7 extensions',['maj9','maj7♯11','maj9♯11','maj13','add9','6/9','6♯11'],'M7x'],['Minor 7 extensions',['madd9','madd11','m9','m11','m13','mMaj9','m11♭5'],'m7x'],['Dominant 7 extensions',['9','9♯11','13'],'d7x'],
  ['Altered chords',['maj7♯5','7♭5','7♯5','7♭9','7♯9','7♯11','13♭9','13♯11','7alt','7♭9♭13','7♯9♭13','9♭13','7♭9♯5','7♯9♯5','7♭9♭5','7♯9♭5','7♯11♭9'],'altc']];
 const V7=['maj7','m7','7','m7♭5','dim7','6','m6'],VX=['maj7','maj9','maj13','m7','m9','m11','m13','7','9','13','m7♭5','6','m6'];
 const VO=[['Close','block',VX],['Shell','shell',V7],['Guide tones','guide',V7],['Rootless A/B','rlA',VX],['Drop 2','drop2',VX],['Drop 3','drop3',VX],['Drop 2 & 4','drop24',VX],['Quartal','quartal',VX],['So What','sowhat',VX],['Kenny Barron','kb',VX],['Upper structure','ust',VX]];
 const Q4=[0,5,10,3,8,1,6,11,4,9,2,7],UP=[0,1,2,3,4,5,6,7,8,9,10,11],DN=[0,11,10,9,8,7,6,5,4,3,2,1];
 const ORDN={q4:'Cycle of 4ths',up:'Half step up',dn:'Half step down'},ORDA={q4:Q4,up:UP,dn:DN};
 const SN={ttm:'Tritone sub',svm:'Sus V–i',chm:'ii–V chain',tum:'ii–V–i steps',ssm:'Side-step',lcm:'Min cliché',lcM:'Maj cliché',bd:'Backdoor',dv:'Dorian',sw:'So What',ss:'Side-step',rb:'Bridge',cl:'Coltrane'};
 const CV={dv:['quartal','Quartal'],sv:['quartal','Quartal'],sw:['sowhat','So What'],lcm:['drop24','Drop 2 & 4'],lcM:['drop24','Drop 2 & 4']};
 const PR=[['jA','q4'],['jC','q4','m'],['tv','q4'],['tvm','q4','m'],['jB','q4'],['jE','q4'],['jF','q4'],['jFm','q4','m'],['tv2','q4'],['tv2m','q4','m'],['t3','q4'],['dc1','q4'],['dc2','q4'],['tt','q4'],['ttm','q4','m'],['bd','q4'],['sv','q4'],['svm','q4','m'],['lcm','up','m'],['lcM','up'],['dv','up','m'],['sw','up','m'],['ch','dn'],['chm','dn','m'],['tu','dn'],['tum','dn','m'],['ss','dn'],['ssm','dn','m'],['bt','q4'],['rb','q4'],['ra','q4'],['td','q4'],['cl','up']];

 /* Levels 3 and 4: key folders (C major, A minor, G major…) › progression folders › voicing lessons; a final ALL KEYS folder cycles every progression through the keys */
 const L3I=(id,o,P)=>{const cv=CV[id]||['drop2','Upper structures',1];return [
   {id:P+':2',t:'Shells',sub:'Root, 3rds and 7ths',fn:[id,'shell'],o:o({vo:'shell'})},
   {id:P+':g',t:'Guide tones',sub:'3rds and 7ths',fn:[id,'guide'],o:o({vo:'guide'})},
   {id:P,t:'Rootless A/B',sub:'Left hand',fn:[id,'rlA'],o:o({vo:'rlA',bass:true})},
   {id:P+':d2',t:'Drop 2',sub:'Two hands',fn:[id,'drop2'],o:o({vo:'drop2'})},
   {id:P+':d3',t:'Drop 3',sub:'Two hands',fn:[id,'drop3'],o:o({vo:'drop3'})},
   {id:P+':d24',t:'Drop 2 & 4',sub:'Two hands',fn:[id,'drop24'],o:o({vo:'drop24'})}].concat(cv[0]==='drop24'?[]:[
   {id:P+':c',t:cv[1],sub:'Two hands',fn:[id,cv[0],!!cv[2]],o:o({vo:cv[0],col:!!cv[2]})}])};
 const L4I=(id,o,P)=>{const q=x=>o(Object.assign({mode:true},x));return [
   {id:P+':1',t:'Shells',sub:'Right hand free',fn:[id,'shell'],o:q({vo:'shell'})},
   {id:P+':2',t:'Rootless',sub:'Right hand free',fn:[id,'rlA'],o:q({vo:'rlA',bass:true})},
   {id:P+':4',t:'Close',sub:'Right hand free',fn:[id,'block'],o:q({vo:'block'})}]};
 const KEYS=[[0,'M','C'],[9,'m','A'],[7,'M','G'],[4,'m','E'],[5,'M','F'],[2,'m','D'],[2,'M','D'],[11,'m','B'],[10,'M','B♭'],[7,'m','G'],[9,'M','A'],[6,'m','F♯'],[3,'M','E♭'],[0,'m','C'],[4,'M','E'],[1,'m','C♯'],[8,'M','A♭'],[5,'m','F'],[11,'M','B'],[8,'m','G♯'],[1,'M','D♭'],[10,'m','B♭'],[6,'M','F♯'],[3,'m','E♭']];
 const MOVING=['ch','chm','tu','tum','cl'];
 const KEYG=(mk,sub)=>{const pre=mk===L3I?'':'i',pn=id=>SN[id]||(typeof PROG!=='undefined'&&PROG[id]?PROG[id].n:id);
  const G=KEYS.map(([r,km,nm])=>({g:nm+' '+(km==='M'?'major':'minor'),key:1,tx:1,sub:mk===L3I?'progressions':'improvisation',kids:PRS.filter(([id,,m])=>(m||'M')===km&&!MOVING.includes(id)).map(([id])=>{const n=pn(id),P=pre+'k'+r+km+':'+id;
    return {g:n,pg:1,l3:1,tx:!NUM(n),sub:nm+' '+(km==='M'?'major':'minor'),items:mk(id,x=>Object.assign({v:'detailed',key:true,km,prog:id,k0:r},x),P)}})}));
  G.unshift({g:'All keys',key:1,tx:1,sub:mk===L3I?'progressions':'improvisation',kids:PRS.map(([id,ord,m])=>{const n=pn(id),km=m||'M';return {g:n,pg:1,l3:1,tx:!NUM(n),kt:km==='m'?'MIN':'MAJ',sub:ORDS[ord],items:mk(id,x=>Object.assign({v:'detailed',key:true,km,prog:id,cycle:ord},x),pre?'i'+id:'p'+id)}})});
  return G};
 const ORDS={q4:'4ths',up:'½ up',dn:'½ down'};
 const PNM=id=>SN[id]||(typeof PROG!=='undefined'&&PROG[id]?PROG[id].n:id),NUM=n=>/^[♭♯]?[ivIV]/.test(n),PRS=PR.filter(x=>NUM(PNM(x[0]))).concat(PR.filter(x=>!NUM(PNM(x[0]))));
 const LV=[
  {h:'Level 1',groups:RO.map(([r,n])=>({g:n,r,sub:'chord types',items:TG.map(t=>({id:'c'+r+':'+t[2],t:t[0],o:{v:'simple',q:t[1].filter(x=>!window.T||T[x]),key:false,roots:[r]}})).concat([{id:'c'+r+':recap',t:'All '+n+' chords',rr:r,rk:'chords',o:{v:'simple',q:[...new Set(TG.flatMap(x=>x[1]).concat(['7sus4','7sus2','9sus4','13sus4','13sus2']))],key:false,roots:[r]}}])})).concat([{g:'All',sub:'chord types',items:TG.map(t=>({id:'ca:'+t[2],t:t[0],o:{allEnh:1,v:'simple',q:t[1],key:false,roots:[]}})).concat([{id:'call',t:'All chords · all notes',o:{allEnh:1,v:'simple',q:[...new Set(TG.flatMap(x=>x[1]).concat(['7sus4','7sus2','9sus4','13sus4','13sus2']))],key:false,roots:[]}}])}])},
  {h:'Level 2',groups:RO.map(([r,n])=>({g:n,r,sub:'voicings',items:VO.map(([t,vo,q])=>({id:'v'+r+':'+vo,t,o:{v:'detailed',q,vo,key:false,roots:[r]}})).concat([{id:'v'+r+':recap',t:'All '+n+' voicings',rr:r,rk:'voicings',o:{v:'detailed',q:VX,vo:'block',vall:VO.map(x=>x[1]),key:false,roots:[r]}}])})).concat([{g:'All',sub:'voicings',items:VO.map(([t,vo,q])=>({id:'va:'+vo,t,o:{allEnh:1,v:'detailed',q,vo,key:false,roots:[]}})).concat([{id:'vall',t:'All voicings · all notes',o:{allEnh:1,v:'detailed',q:VX,vo:'block',vall:VO.map(x=>x[1]),key:false,roots:[]}}])}])},
  {h:'Level 3',groups:KEYG(L3I,'progression')},
  {h:'Level 4',groups:KEYG(L4I,'improv')}];
 INFO['Lessons']={intro:'',items:[]};
 const press=(el,want)=>{if(el&&(el.getAttribute('aria-pressed')==='true')!==want)el.click()};
 /* progressions walk through the keys: when one pass ends, the next chord is already in the next key */
 window.jmProgWrap=()=>{const RC=window.JM_PRECAP;if(RC&&RC.length){try{let n;do{n=RC[Math.floor(Math.random()*RC.length)]}while(RC.length>1&&n===PG.on);PG.on=n;PG.al=0}catch(_){}}const C=window.JM_CYCLE;if(!C)return;const k=document.querySelector('.kr:checked');const v=k&&k.value!==''?+k.value:C[0];const i=C.indexOf(v);window.JM_PEND=C[(i+1)%C.length]};
 /* the new key takes over for the first chord of the next pass; the key card switches as that chord appears */
 window.jmProgPre=si=>{if(si===0&&window.JM_PEND!=null){window.JM_PKEY=window.JM_PEND;window.JM_PEND=null}else if(si===1&&window.JM_PKEY!=null){const n=document.querySelector('.kr[value="'+window.JM_PKEY+'"]');if(n)n.checked=true;window.JM_PKEY=null}};
 const setRoots=(rs,user)=>{const want=new Set(rs||[]);window.__jmLR=1;try{document.querySelectorAll('#rtc .rtb').forEach(b=>{const r=+b.dataset.r;if((window.ROOTS&&ROOTS.has(r))!==want.has(r))b.click()})}finally{window.__jmLR=0}try{if(!user&&want.size)localStorage.setItem('jm-roots-les','1');else localStorage.removeItem('jm-roots-les')}catch(_){}};
 const runLesson=o=>{try{window.JM_MIDC=o.v==='simple'&&!o.prog;
   window.JM_COL=false;window.JM_CYCLE=null;window.JM_PEND=null;window.JM_PKEY=null;window.JM_ENH=null;window.JM_PRECAP=null;window.JM_VROT=null;if(window.jmProgSet)window.jmProgSet('',false);
   if(window.jmSetView)window.jmSetView(o.v);
   const d=JSON.parse(window.jmDEF);const allQ=[...document.querySelectorAll('.q')].map(x=>x.value);
   d.q=o.q==='all'||!o.q?d.q:o.q.filter(x=>allQ.includes(x));if(o.prog&&o.vo){try{const k=VKO[o.vo],f=allQ.filter(x=>vok(k,x));if(f.length)d.q=f}catch(_){}}if(o.km)d.km=o.km;d.pg=o.prog||'';if(o.vo){d.vs=[o.vo];d.vr=o.vo}else{d.vs=['simple'];d.vr='simple'}
   window.jmApply(d);window.JM_PRECAP=o.precap||null;window.JM_VROT=o.vall||null;{const vb=document.querySelector('#vmx .vmi[data-v="'+(o.vo||'simple')+'"]');if(vb&&!vb.classList.contains('sel'))vb.click()}window.JM_COL=!!o.col;
   setRoots(o.roots);if(o.roots&&o.roots.length===1&&[1,3,6,8,10].includes(o.roots[0])){const r=o.roots[0],c=document.getElementById('en'+r);if(c){c.checked=!!LEN[r];c.dispatchEvent(new Event('change',{bubbles:true}))}window.JM_ENH={[r]:!!LEN[r]}}if(o.allEnh){window.JM_ENH={};[1,3,6,8,10].forEach(r=>window.JM_ENH[r]=!!LEN[r])}
   press(document.querySelector('main .pw[data-k=numk]'),!!o.key);press(document.querySelector('main .pw[data-k=notes]'),true);{const pb=document.querySelector('main .c-top .jmpiano');if(pb)press(pb,false);const au=document.getElementById('au');if(au&&au.checked){au.checked=false;au.dispatchEvent(new Event('change',{bubbles:true}))}}
   press(document.querySelector('main .pw[data-k=mode]'),o.v==='simple'?true:!!o.mode);
   document.querySelectorAll('#jmout .ob').forEach(b=>press(b,(o.out||[]).includes(b.dataset.k)));
   press(document.querySelector('.jlb.jlbas'),!!o.bass);press(document.querySelector('.jlb.jldrm'),!!o.drums);
   document.body.classList.toggle('jmdeg',!!o.deg);window.JM_KMODE=(o.key&&o.km&&o.v==='simple')?o.km:null;window.VKEY=null;
   window.JM_CYCLE=o.cycle?ORDA[o.cycle]:null;
   if(o.k0!=null&&!o.cycle){const km=document.querySelector('.km[value="'+(o.km||'M')+'"]');if(km&&!km.checked){km.checked=true;km.dispatchEvent(new Event('change',{bubbles:true}))}const kr=document.querySelector('.kr[value="'+o.k0+'"]');if(kr){kr.checked=true;kr.dispatchEvent(new Event('change',{bubbles:true}))}}
   if(o.cycle){const km=document.querySelector('.km[value="'+(o.km||'M')+'"]');if(km&&!km.checked){km.checked=true;km.dispatchEvent(new Event('change',{bubbles:true}))}const kr=document.querySelector('.kr[value="'+ORDA[o.cycle][0]+'"]');if(kr){kr.checked=true;kr.dispatchEvent(new Event('change',{bubbles:true}))}}
   const ov=document.getElementById('infoov');if(ov){const x=ov.querySelector('.ioc');if(x)x.click();else ov.hidden=true}
   /* every lesson starts playing with the timing the user already had (tempo, time signature, metronome or seconds) */
   setTimeout(()=>{try{const pl=document.getElementById('btn');if(pl&&!pl.classList.contains('act'))pl.click()}catch(err){console.error('jmles play',err)}},770);
   [300,900].forEach(t=>setTimeout(()=>{const want=o.v==='simple';if(o.v&&document.body.classList.contains('jmsimple')!==want&&window.jmSetView)window.jmSetView(o.v)},t));
   setTimeout(()=>{if(o.prog&&window.jmProgSet){window.jmProgSet(o.prog,true);try{PG.pi=0;PG.al=0}catch(_){}setTimeout(()=>{const f=document.getElementById('fw');const cur=(document.getElementById('sym')||{}).textContent;if(f)f.click()},80)}else if(window.jmChg)window.jmChg()},60)}catch(err){console.error('jmlesson',err)}};
 /* voicing recap: every new chord comes in a different voicing */
 {let lastSym='',busy=false;const sy=document.getElementById('sym');if(sy)new MutationObserver(()=>{const V=window.JM_VROT;const t=sy.textContent;if(!V||busy||t===lastSym)return;lastSym=t;const curV=(document.querySelector('#vmx .vmi.sel')||{}).dataset;let n;do{n=V[Math.floor(Math.random()*V.length)]}while(V.length>1&&curV&&n===curV.v);const b=document.querySelector('#vmx .vmi[data-v="'+n+'"]');if(b){busy=true;try{b.click()}finally{setTimeout(()=>{busy=false;lastSym=sy.textContent},0)}}}).observe(sy,{childList:true,subtree:true,characterData:true})}
 const DONE=(()=>{try{return JSON.parse(localStorage.getItem('jm-done')||'{}')}catch(_){return{}}})();
 const saveD=()=>{try{localStorage.setItem('jm-done',JSON.stringify(DONE))}catch(_){}};
 let OPEN={};/* every folder starts closed each time the lessons open */
 const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;');
 const pnm=t=>String(t).split(' ').map(w=>/^[♭♯]?[ivIV]+[ø°+]?7?(–[♭♯]?[ivIV]+[ø°+]?7?)*$/.test(w)?'<span class="rn">'+esc(w)+'</span>':'<span class="tw">'+esc(w)+'</span>').join(' ').replace(/–/g,'<span class="dsh">–</span>');
 const rnc=t=>esc(t).replace(/(^|[–\s])([♭♯]?(?:VII|VI|IV|V|III|II|I|vii|vi|iv|v|iii|ii|i)[ø°+]?7?)(?=[–\s]|$)/g,'$1<span class="rn">$2</span>');
 const nc=t=>esc(t).replace(/((?:[ivIV]+[ø°+]?[0-9]*|♭[ivIV]+[0-9]*|V[0-9]*)(?:–(?:[ivIV]+[ø°+]?[0-9]*|♭[ivIV]+[0-9]*|♯IV°))+)/g,'<span class="nc">$1</span>');
 const ttl=it=>it.rk==='voicings'?'All voicings':it.rr!=null?'All '+([1,3,6,8,10].includes(it.rr)?ENN(it.rr):it.t.split(' ')[1])+' '+it.rk:it.t;

 /* the chord functions an exercise actually uses, worked out from the progression and the voicing (mirrors the engine's choices) */
 const FNC={},RNM=['I','♭II','II','♭III','III','IV','♭V','V','♭VI','VI','♭VII','VII'];
 const FNL=([P,vo,col])=>{const key=P+'|'+vo+'|'+!!col;if(FNC[key]!=null)return FNC[key];let out='';try{const pr=PROG[P];if(pr){const k=VKO[vo],okq=x=>!!T[x]&&(!k||k==='simple'||vok(k,x)),dom=x=>/^(7|9|13)/.test(x)&&!/sus/.test(x),
   base=x=>dom(x)?'7':/^m7♭5|^m11♭5/.test(x)?'m7♭5':/^mMaj/.test(x)?'mMaj7':/^m6/.test(x)?'m6':/^m(?!aj)/.test(x)&&x!=='m'?'m7':/^(maj|6)/.test(x)?'maj7':x,
   mi=q=>/^m(?!aj)/.test(q)||q==='dim7',fam=q=>/sus/.test(q)?'7sus4':/^(7|9|13)(?!.*[♭♯]|alt)/.test(q)||q==='7♯11'?'7':/^7(♭9|♯9|alt)|^13♭9$/.test(q)?(q==='13♭9'?'13♭9':q==='7♯9♭13'?'7♯9♭13':'7♭9'):q==='13♯11'?'13♯11':/^(maj7|maj9|6|6\/9)$/.test(q)?(col&&q!=='maj7'?q:'maj7'):q,sfx=(q,mul)=>{if(mul)q=fam(q);return /^m7♭5/.test(q)?'ø7':q==='dim7'?'°7':q==='m'||q==='maj'?'':/^mMaj/.test(q)?'(maj'+q.slice(4)+')':/^m(?!aj)/.test(q)?(/^m(9|11)$/.test(q)&&mul&&!col?'7':q.slice(1)):q==='aug'?'+':q},
   lab=(r,qs)=>{const g=[qs.filter(mi),qs.filter(q=>!mi(q))].filter(a=>a.length);return g.map(a=>{let n=a[0]==='dim7'&&r===6?'♯IV':RNM[r];if(mi(a[0]))n=n.toLowerCase();return n+[...new Set(a.map(q=>sfx(q,qs.length>1)))].join('/')}).join(' / ')};
   const L=[];pr.s.forEach((st,si)=>{const nx=pr.s[(si+1)%pr.s.length],iv=((nx[0]-st[0])%12+12)%12,toMin=(iv===5||iv===11)&&nx[1].every(x=>/^m(?!aj)/.test(x)),C=new Set();
    st[1].forEach(q0=>{let q=q0;
     if(col){if(dom(q)){const A=(toMin?['7♯9♭13','7♯9']:['13♯11','13♭9']).filter(x=>T[x]&&vok('ust',x));if(A.length){A.forEach(a=>C.add(a));return}}const up={m7:'m9',m11:'m11',maj7:'maj9','6':'6/9'}[q];C.add(up&&T[up]?up:q);return}
     if(dom(q)&&toMin){const A=['7♭9','7♭9♭13'].filter(okq);if(A.length){A.forEach(a=>C.add(a));return}q='7'}
     if(!okq(q)){const CC=st[1].filter(x=>okq(x)&&!(toMin&&dom(x)&&!/♭9/.test(x)));if(CC.length){CC.forEach(a=>C.add(a));return}if(okq(base(q)))q=base(q);}
     C.add(q)});
    const t=lab(((st[0]%12)+12)%12,[...C]);if(!L.includes(t))L.push(t)});out=L.join('  ·  ')}}catch(_){}FNC[key]=out;return out};
 const row=(it,n)=>'<div class="jmrow jmles'+(DONE[it.id]?' done':'')+'" data-id="'+it.id+'"><span class="jmrt"><b>'+n+'</b><span class="jmrtx"><span class="jmtt">'+(/^(Major|Minor|Dominant) (9|6\/9|♭9)/.test(ttl(it))?ttl(it).replace(/^(\w+) (.*)$/,'<span class="tq">$1</span>$2'):nc(ttl(it)))+'</span>'+(it.sub?'<i class="jmsub">'+esc(it.sub)+'</i>':'')+(it.fn?'<i class="jmfn">'+esc(FNL(it.fn))+'</i>':'')+'</span></span><span class="jmchev">›</span><button type="button" class="jmck" role="checkbox" aria-checked="'+!!DONE[it.id]+'" aria-label="Done"></button></div>';
 const ALL={},addG=g=>{(g.items||[]).forEach(it=>ALL[it.id]=it);(g.kids||[]).forEach(addG)};LV.forEach(L=>{(L.items||[]).forEach(it=>ALL[it.id]=it);(L.groups||[]).forEach(addG)});
 /* lessons are chosen in the list and start when the list is closed; closing with nothing chosen puts back the settings from before the lesson */
 {let SNAP=null;const q=s=>document.querySelector(s),pr=s=>{const e=q(s);return e?e.getAttribute('aria-pressed')==='true':null};
  const PSEL=()=>['main .pw[data-k=numk]','main .pw[data-k=notes]','main .pw[data-k=mode]','main .c-top .jmpiano','.jlb.jlbas','.jlb.jldrm',...[...document.querySelectorAll('#jmout .ob')].map(b=>'#jmout .ob[data-k="'+b.dataset.k+'"]')];
  const cap=()=>({d:window.jmSnap(),simple:document.body.classList.contains('jmsimple'),pg:window.jmProgCur?window.jmProgCur():'',bv:$('bv').value,ts:$('ts').value,spd:$('spd').value,mt:$('mt').checked,roots:window.ROOTS?[...window.ROOTS]:[],kr:(q('.kr:checked')||{}).value,km:(q('.km:checked')||{}).value,en:[1,3,6,8,10].map(r=>{const c=$('en'+r);return c?c.checked:null}),au:$('au')?$('au').checked:null,deg:document.body.classList.contains('jmdeg'),P:PSEL().map(s=>[s,pr(s)]),vsel:(q('#vmx .vmi.sel')||{dataset:{}}).dataset.v});
  const chg=(el,v)=>{if(el&&el.value!==String(v)){el.value=String(v);el.dispatchEvent(new Event('change',{bubbles:true}))}};
  const rest=S=>{try{const st=$('stp'),pl=$('btn');if(pl&&pl.classList.contains('act')&&st)st.click();
    Object.assign(window,{JM_MIDC:false,JM_COL:false,JM_CYCLE:null,JM_PEND:null,JM_PKEY:null,JM_ENH:null,JM_PRECAP:null,JM_VROT:null,JM_KMODE:null});
    if(window.jmSetView)window.jmSetView(S.simple?'simple':'detailed');
    setTimeout(()=>{try{window.jmApply(S.d);if(window.jmProgSet)window.jmProgSet(S.pg||'',!!S.pg);setRoots(S.roots,true);
     const km=S.km&&q('.km[value="'+S.km+'"]');if(km&&!km.checked){km.checked=true;km.dispatchEvent(new Event('change',{bubbles:true}))}const kr=S.kr!=null&&q('.kr[value="'+S.kr+'"]');if(kr&&!kr.checked){kr.checked=true;kr.dispatchEvent(new Event('change',{bubbles:true}))}
     [1,3,6,8,10].forEach((r,i)=>{const c=$('en'+r);if(c&&S.en[i]!=null&&c.checked!==S.en[i]){c.checked=S.en[i];c.dispatchEvent(new Event('change',{bubbles:true}))}});
     const au=$('au');if(au&&S.au!=null&&au.checked!==S.au){au.checked=S.au;au.dispatchEvent(new Event('change',{bubbles:true}))}
     S.P.forEach(([s,v])=>{if(v!=null)press(q(s),v)});document.body.classList.toggle('jmdeg',!!S.deg);
     if(S.vsel){const vb=q('#vmx .vmi[data-v="'+S.vsel+'"]');if(vb&&!vb.classList.contains('sel'))vb.click()}
     if($('mt').checked!==S.mt){const c=q('main .tcy');if(c)c.click()}chg($('ts'),S.ts);chg($('spd'),S.spd);chg($('bv'),S.bv);
     if(window.jmChg)window.jmChg()}catch(err){console.error('jmles restore',err)}},400)}catch(err){console.error('jmles restore',err)}};
  new MutationObserver(ms=>{for(const m of ms)for(const n of m.removedNodes){if(n.id!=='infoov'||!n.classList||!n.classList.contains('jmlesov'))continue;const sel=window.JM_LSEL;window.JM_LSEL=undefined;if(sel===undefined)continue;const act=window.JM_LACT||'';
    if(sel&&sel!==act&&ALL[sel]){if(!act)SNAP=cap();window.JM_LACT=sel;try{localStorage.setItem('jm-llast',sel)}catch(_){}runLesson(ALL[sel].o)}
    else if(!sel&&act){window.JM_LACT='';if(SNAP){const s=SNAP;SNAP=null;rest(s)}}}}).observe(document.body,{childList:true})}
 let LEN=(()=>{try{return JSON.parse(localStorage.getItem('jm-lenh')||'{}')}catch(_){return{}}})();
 if(LEN[6]===undefined)LEN[6]=true;const ENF={1:'D♭',3:'E♭',6:'G♭',8:'A♭',10:'B♭'},ENS={1:'C♯',3:'D♯',6:'F♯',8:'G♯',10:'A♯'},ENN=r=>LEN[r]?ENS[r]:ENF[r];
 window.jmOpenLessons=()=>{openInfo('Lessons');window.JM_LSEL=window.JM_LACT||'';const ov=document.getElementById('infoov');if(!ov)return;ov.classList.add('jmlesov');const bd=ov.querySelector('.iob');if(!bd)return;
  let h='',F=0;LV.forEach((L,li)=>{h+='<h3>'+esc(L.h)+'</h3>';
   if(L.items)L.items.forEach((it,i)=>h+=row(it,(li+1)+'.'+(i+1)));
   const GH=(g,gid,no,top)=>{const its=[];const col=x=>{(x.items||[]).forEach(t=>its.push(t));(x.kids||[]).forEach(col)};col(g);const dn=its.filter(it=>DONE[it.id]).length,bk=top&&g.r!=null&&[1,3,6,8,10].includes(g.r);
    const nm=bk?ENN(g.r):g.g==='All'?'ALL':g.g;
    return '<div class="jmgrp'+(g.pg?' pg':'')+(g.l3?' l3':'')+(g.tx?' tx':'')+(g.key?' key':'')+(top?'':' sub')+(OPEN[gid]?' open':'')+(its.length&&dn===its.length?' alldone':'')+'" data-g="'+gid+'"'+(bk?' data-r="'+g.r+'"':'')+'><div class="jmgh" role="button" tabindex="0"><b class="jmgno">'+no+'</b><span class="jmgn"><span class="jmgnt">'+(g.pg||g.key?pnm(nm):esc(nm))+'</span>'+(g.g==='All'&&!g.pg?'<span class="jmup" title="Uses the ♭ / ♯ choices above" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg></span>':'')+(bk?'<button type="button" class="jmlen'+(LEN[g.r]?' sharp':'')+'" aria-label="Flat or sharp name"><span class="f">♭</span><span class="s">♯</span></button>':'')+'</span>'+(g.kt?'<span class="jmkt"><i>'+g.kt+'</i></span>':'')+'<span class="jmgs">'+esc(g.sub)+'</span><span class="jmgc">'+dn+'/'+its.length+'</span><span class="jmgok" aria-label="All done"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><span class="jmgv">›</span></div><div class="jmgb">'+
     (g.kids?g.kids.map((k,ki)=>GH(k,gid+'.'+ki,no.replace(/\.0$/,'')+'.'+(ki+1),false)).join(''):g.items.map((it,i)=>row(it,no.replace(/\.0$/,'')+'.'+(i+1))).join(''))+'</div></div>'};
   if(L.groups)L.groups.forEach((g,gi)=>{F++;h+=GH(g,'g'+li+'.'+gi,F+'.0',true)})});
  bd.innerHTML=h;
  /* ticking: tap a box, or press and slide down/up the column to tick (or untick) several in one go */
  const setDn=(r,v)=>{const id=r.dataset.id;if(!!DONE[id]===v)return;if(v)DONE[id]=true;else delete DONE[id];saveD();const ck=r.querySelector('.jmck');if(ck)ck.setAttribute('aria-checked',String(v));r.classList.toggle('done',v);let gq=r.closest('.jmgrp');while(gq){const rs=[...gq.querySelectorAll('.jmrow')];gq.classList.toggle('alldone',rs.length>0&&rs.every(x=>DONE[x.dataset.id]));gq=gq.parentElement&&gq.parentElement.closest('.jmgrp')}};
  if(!bd.dataset.slide){bd.dataset.slide=1;let sl=null;
   bd.addEventListener('pointerdown',e=>{const ck=e.target.closest('.jmck');if(!ck||e.button>0)return;e.preventDefault();const r=ck.closest('.jmrow'),cb=ck.getBoundingClientRect();sl={v:!DONE[r.dataset.id],x:cb.left+cb.width/2,id:e.pointerId};setDn(r,sl.v);try{bd.setPointerCapture(e.pointerId)}catch(_){}});
   bd.addEventListener('pointermove',e=>{if(!sl||e.pointerId!==sl.id)return;e.preventDefault();const el=document.elementFromPoint(sl.x,e.clientY),r=el&&el.closest&&el.closest('.jmrow');if(r&&bd.contains(r)&&r.offsetParent)setDn(r,sl.v)});
   const end=e=>{if(sl&&e.pointerId===sl.id){sl=null;try{bd.releasePointerCapture(e.pointerId)}catch(_){}}};bd.addEventListener('pointerup',end);bd.addEventListener('pointercancel',end)}
  /* back to the lesson that was loaded last: its folders open, the row centred and marked */
  {let last=null;try{last=localStorage.getItem('jm-llast')}catch(_){}const cr=last&&[...bd.querySelectorAll('.jmrow')].find(x=>x.dataset.id===last);
   if(cr){if(window.JM_LACT&&window.JM_LACT===last)cr.classList.add('cur');let g=null;while(g){g.classList.add('open');OPEN[g.dataset.g]=true;g=g.parentElement&&g.parentElement.closest('.jmgrp')}try{localStorage.setItem('jm-lopen',JSON.stringify(OPEN))}catch(_){}
    requestAnimationFrame(()=>{const top=ov.querySelector('.iot'),hb=top?top.getBoundingClientRect().height:0,rr=cr.getBoundingClientRect(),orc=ov.getBoundingClientRect();ov.scrollTop+=rr.top-orc.top-hb-(ov.clientHeight-hb)/2+rr.height/2})}}
  bd.addEventListener('click',e=>{const ck=e.target.closest('.jmck');if(ck){e.stopPropagation();if(e.detail!==0)return;const r=ck.closest('.jmrow');setDn(r,!DONE[r.dataset.id]);return}if(0){const r=ck.closest('.jmrow'),id=r.dataset.id;ck.setAttribute('aria-checked',String(!!DONE[id]));r.classList.toggle('done',!!DONE[id]);{let gq=r.closest('.jmgrp');while(gq){const rs=[...gq.querySelectorAll('.jmrow')];gq.classList.toggle('alldone',rs.length>0&&rs.every(x=>DONE[x.dataset.id]));gq=gq.parentElement&&gq.parentElement.closest('.jmgrp')}}const gp=r.closest('.jmgrp');if(gp){const its=[...gp.querySelectorAll('.jmrow')];gp.querySelector('.jmgc').textContent=its.filter(x=>DONE[x.dataset.id]).length+'/'+its.length}return}
   const sw=e.target.closest('.jmlen');if(sw){e.stopPropagation();const gp=sw.closest('.jmgrp'),r=+gp.dataset.r;LEN[r]=!LEN[r];try{localStorage.setItem('jm-lenh',JSON.stringify(LEN))}catch(_){}sw.classList.toggle('sharp',!!LEN[r]);gp.querySelector('.jmgnt').textContent=ENN(r);gp.querySelectorAll('.jmrow').forEach(rw=>{const it=ALL[rw.dataset.id];if(it&&it.rr!=null){const tt=rw.querySelector('.jmtt');if(tt)tt.textContent=ttl(it)}});return}
   const gh=e.target.closest('.jmgh');if(gh){const gp=gh.parentNode,g=gp.dataset.g,bdy=gp.querySelector('.jmgb'),red=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;if(gp._anim)return;
    if(!gp.classList.contains('open')){gp.classList.add('open');OPEN[g]=true;if(!red){const h=bdy.scrollHeight;gp._anim=bdy.animate([{height:'0px',opacity:.4},{height:h+'px',opacity:1}],{duration:320,easing:'cubic-bezier(.25,.9,.3,1)'});gp._anim.onfinish=gp._anim.oncancel=()=>{gp._anim=null};[...bdy.children].slice(0,20).forEach((c,i)=>c.animate([{opacity:0,scale:'.96',translate:'0 -6px'},{opacity:1,scale:'1',translate:'0 0'}],{duration:260,delay:40+i*22,easing:'cubic-bezier(.3,1.2,.5,1)',fill:'backwards'}))}}
    else{delete OPEN[g];if(red)gp.classList.remove('open');else{const h=bdy.scrollHeight;gp._anim=bdy.animate([{height:h+'px',opacity:1},{height:'0px',opacity:.2}],{duration:280,easing:'cubic-bezier(.5,0,.75,.4)'});gp._anim.onfinish=()=>{gp.classList.remove('open');gp._anim=null}}}
try{localStorage.setItem('jm-lopen',JSON.stringify(OPEN))}catch(_){}return}
   const r=e.target.closest('.jmrow');if(r&&ALL[r.dataset.id]){const on=!r.classList.contains('cur');bd.querySelectorAll('.jmrow.cur').forEach(x=>x.classList.remove('cur'));if(on){r.classList.add('cur');window.JM_LSEL=r.dataset.id}else window.JM_LSEL=''}})
  /* reset: top-right of the bar, level with the X — collapses every folder and clears the ticks */
  const top=ov.querySelector('.iot');if(top&&!top.querySelector('.jmlrb')){const rb=document.createElement('button');rb.type='button';rb.className='jmlrb';rb.setAttribute('aria-label','Reset lessons');
   rb.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5A7 7 0 1 0 7.1 7.1"/><path d="M5.2 4.3v3.6h3.6"/></svg>';top.append(rb);
   rb.onclick=e=>{e.stopPropagation();let d=document.getElementById('jmlrst');if(!d){d=document.createElement('div');d.id='jmlrst';d.innerHTML='<div class="rb"><b>Reset lessons?</b><div class="ra"><button type="button" class="rc">Cancel</button><button type="button" class="ro">Reset</button></div></div>';document.body.append(d);
     d.querySelector('.rc').onclick=()=>{d.hidden=true};d.addEventListener('click',ev=>{if(ev.target===d)d.hidden=true});
     d.querySelector('.ro').onclick=()=>{d.hidden=true;Object.keys(DONE).forEach(k=>delete DONE[k]);saveD();OPEN={};try{localStorage.setItem('jm-lopen','{}')}catch(_){}
      const o=document.getElementById('infoov');if(!o)return;o.querySelectorAll('.jmrow.done').forEach(r=>r.classList.remove('done'));o.querySelectorAll('.jmgrp.alldone').forEach(g=>g.classList.remove('alldone'));o.querySelectorAll('.jmck').forEach(c=>c.setAttribute('aria-checked','false'));
      const red=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;o.querySelectorAll('.jmgrp.open').forEach(gp=>{const bdy=gp.querySelector('.jmgb');if(red||!bdy){gp.classList.remove('open');return}const h=bdy.scrollHeight;const a=bdy.animate([{height:h+'px',opacity:1},{height:'0px',opacity:.2}],{duration:280,easing:'cubic-bezier(.5,0,.75,.4)'});a.onfinish=()=>gp.classList.remove('open')});
      o.scrollTo({top:0,behavior:red?'auto':'smooth'})}}
    d.hidden=false;if(!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)){d.animate([{opacity:0},{opacity:1}],{duration:200});d.querySelector('.rb').animate([{opacity:0,scale:'.9'},{opacity:1,scale:'1'}],{duration:260,easing:'cubic-bezier(.3,1.3,.5,1)'})}}}}}
/* lit piano keys: a teal gradient instead of one flat colour */
{const g=document.createElementNS('http://www.w3.org/2000/svg','svg');g.setAttribute('aria-hidden','true');g.style.cssText='position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
 g.innerHTML='<defs><linearGradient id="jgw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:color-mix(in srgb,var(--ac) 94%,#000)"/><stop offset="1" style="stop-color:color-mix(in srgb,var(--ac2) 94%,#000)"/></linearGradient><linearGradient id="jgb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:color-mix(in srgb,var(--ac) 90%,#000)"/><stop offset="1" style="stop-color:color-mix(in srgb,var(--ac2) 90%,#000)"/></linearGradient><linearGradient id="j3w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9e9e9"/><stop offset=".12" stop-color="#fdfdfd"/><stop offset=".8" stop-color="#f4f4f4"/><stop offset="1" stop-color="#dcdcdc"/></linearGradient><linearGradient id="j3wl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfcfcf"/><stop offset="1" stop-color="#a9a9a9"/></linearGradient><linearGradient id="j3b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#151515"/><stop offset=".7" stop-color="#262626"/><stop offset="1" stop-color="#1b1b1b"/></linearGradient><linearGradient id="j3bl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#444"/><stop offset="1" stop-color="#262626"/></linearGradient><linearGradient id="j3bs" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".35" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><linearGradient id="j3sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient><linearGradient id="j3ls" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:color-mix(in srgb,var(--ac) 70%,#000)"/><stop offset="1" style="stop-color:color-mix(in srgb,var(--ac) 50%,#000)"/></linearGradient></defs>';
 document.body.prepend(g);
 const tag=()=>{const kb=document.querySelector('main #kb');if(!kb)return;const rs=[...kb.querySelectorAll('rect')];const mx=Math.max(0,...rs.map(r=>+r.getAttribute('width')||0));rs.forEach(r=>{const lit=(r.getAttribute('fill')||'').startsWith('color-mix(in srgb,var(--ac)');const w=+r.getAttribute('width')||0;r.classList.toggle('jgW',lit&&w>mx*.8);r.classList.toggle('jgB',lit&&w<=mx*.8)})};
 const kb=document.querySelector('main #kb');if(kb)new MutationObserver(tag).observe(kb,{childList:true,subtree:true,attributes:true,attributeFilter:['fill']});tag()}
/* keys tab: reset sits top-right, level with the X */
{const st=document.getElementById('sett');if(st){let q=0,rb=null;const upd=()=>{q=0;const sht=st.querySelector('.sht'),p3=document.getElementById('p3');if(!sht||!p3)return;
  if(!rb){rb=p3.querySelector('.gh.gr .rs[aria-label="Reset"]');if(!rb)return;sht.append(rb);rb.classList.add('jrtop')}
  const on=!st.hidden&&!!p3.offsetParent;if(rb.style.display!==(on?'':'none'))rb.style.display=on?'':'none'};
  new MutationObserver(()=>{if(!q)q=requestAnimationFrame(upd)}).observe(st,{attributes:true,childList:true,subtree:true,attributeFilter:['hidden','class','style']});upd()}}
/* switching views: the cards that change cross-fade — the old layout dissolves, then the new one fades up */
{const SEL=['.c-chord','.c-voicing','.c-key','.c-mode','.c-prog'],red=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 window.jmFlipPre=()=>{if(red)return null;const app=document.querySelector('main#app');const m=[];SEL.forEach(s=>{const e=app&&app.querySelector(':scope > '+s);if(e&&e.offsetParent)m.push({r:e.getBoundingClientRect(),cl:e.cloneNode(true)})});return m};
 window.jmFlipRun=pre=>{const app=document.querySelector('main#app');if(!app||!pre)return;const ar=app.getBoundingClientRect(),S=(ar.width/app.offsetWidth)||1;
  pre.forEach(({r,cl})=>{const P={position:'absolute',margin:'0',left:(r.left-ar.left)/S+'px',top:(r.top-ar.top)/S+'px',width:r.width/S+'px',height:r.height/S+'px','pointer-events':'none','z-index':'4','grid-area':'auto',transform:'none',translate:'none',scale:'none'};
   Object.entries(P).forEach(([k,v])=>cl.style.setProperty(k,v,'important'));cl.classList.add('jmxf');cl.setAttribute('aria-hidden','true');app.append(cl);
   cl.animate([{opacity:1},{opacity:0}],{duration:170,easing:'ease-in',fill:'forwards'}).onfinish=()=>cl.remove()});
  SEL.forEach(s=>{const e=app.querySelector(':scope > '+s);if(e&&e.offsetParent)e.animate([{opacity:0},{opacity:0,offset:.36},{opacity:1}],{duration:330,easing:'ease-out'})})}}
/* voicing card: piano-sound speaker between the clefs; drums and bass under 7/3 */
setTimeout(()=>{try{const vc=document.querySelector('main .c-voicing'),top=document.querySelector('main .c-top'),pb=top&&top.querySelector('.jmpiano'),tr=top&&top.querySelector('.jtr');if(!vc||!pb)return;
  pb.classList.add('jmgonepb');
  const sp=document.createElement('button');sp.type='button';sp.className='jmspk';sp.setAttribute('aria-label','Piano sound');
  sp.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" fill="currentColor"/><path class="w1" d="M15.5 9.2a4 4 0 0 1 0 5.6"/><path class="w2" d="M18.2 6.8a7.4 7.4 0 0 1 0 10.4"/><path class="mx" d="M16 9.5l5 5M21 9.5l-5 5"/></svg>';
  (document.querySelector('main#app > .c-kbd')||vc).append(sp);const sync=()=>sp.setAttribute('aria-pressed',pb.getAttribute('aria-pressed')||'false');sp.onclick=e=>{e.stopPropagation();pb.click();sync()};new MutationObserver(sync).observe(pb,{attributes:true,attributeFilter:['aria-pressed']});sync();
  if(tr){tr.classList.add('jtrv');vc.append(tr)}
  const place=()=>{try{const sv=document.getElementById('svg');if(!sv)return;const cr=vc.getBoundingClientRect(),S=(cr.width/vc.offsetWidth)||1;const ks=[...sv.querySelectorAll('path.k')].map(k=>k.getBoundingClientRect()).filter(r=>r.width);
   const ys=[...sv.querySelectorAll('line.l:not(.bbar)')].map(l=>l.getBoundingClientRect()).filter(r=>r.width>40).map(r=>r.top).sort((a,b)=>a-b);if(!ys.length)return;
   let y,x;if(ks.length>=2){const k2=[...ks].sort((p,q)=>p.top-q.top);y=(k2[0].bottom+k2[1].top)/2;x=((k2[0].left+k2[0].right)/2+(k2[1].left+k2[1].right)/2)/2}else{y=ys[ys.length-1]+30;x=ks.length?(ks[0].left+ks[0].right)/2:cr.left+40}vc.style.setProperty('--jspx',((x-cr.left)/S)+'px');vc.style.setProperty('--jspy',((y-cr.top)/S)+'px')}catch(_){}};
  const sv=document.getElementById('svg');if(sv)new MutationObserver(()=>requestAnimationFrame(place)).observe(sv,{childList:true,attributes:true});addEventListener('resize',()=>requestAnimationFrame(place));new MutationObserver(()=>requestAnimationFrame(place)).observe(document.body,{attributes:true,attributeFilter:['class']});place();setTimeout(place,300)
 }catch(err){console.error('jmspk',err)}},60);
/* accent colour: palette button in the top bar's right corner */
{const COLS=[['Red','#ff4f4f'],['Orange','#ff8c2e'],['Yellow','#f2c92b'],['Green','#3dcf6c'],['Teal','#18c4c9'],['Blue','#4d8dff'],['Purple','#9f7bff'],['Pink','#ff5fae']];/* eight main colours, evenly spread round the wheel; teal is the default */
 const H=document.documentElement,setAc=c=>{const rb=c==='rainbow';/* the colourful look always stays; a picked colour only replaces the highlight colour */document.body.classList.add('jmrainbow');document.body.classList.toggle('jmsolo',!rb);const hl=rb?'#18c4c9':c;H.style.setProperty('--jhl',hl);H.style.setProperty('--jhl2',rb?'#13abb0':'color-mix(in oklab,'+hl+' 88%,#000)');H.style.setProperty('--jhl3',rb?'#0e9a9e':'color-mix(in oklab,'+hl+' 76%,#000)');H.style.setProperty('--jhl4',rb?'#0b7f8c':'color-mix(in oklab,'+hl+' 64%,#000)');if(rb){H.style.setProperty('--ac','#a07bff');H.style.setProperty('--ac0','#a07bff')}else{H.style.setProperty('--ac',c);H.style.setProperty('--ac0',c)}try{localStorage.setItem('jm-ac',c)}catch(_){}document.querySelectorAll('#jmpal .jmsw').forEach(b=>b.classList.toggle('on',b.dataset.c===c))};
 let cur=null;try{cur=localStorage.getItem('jm-ac')}catch(_){}if(!cur||cur==='rainbow')cur='#18c4c9';setTimeout(()=>document.body.classList.add('jmrainbow'),0);if(cur==='rainbow'){H.style.setProperty('--ac','#a07bff');H.style.setProperty('--ac0','#a07bff')}else if(cur&&cur!=='#18c4c9'){H.style.setProperty('--ac',cur);H.style.setProperty('--ac0',cur)}
 setTimeout(()=>{const top=document.querySelector('main .c-top');if(!top)return;const b=document.createElement('button');b.type='button';b.className='jmpalb';b.setAttribute('aria-label','Colour');
  b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 0 18c1.3 0 2-.8 2-1.8 0-.5-.2-.9-.5-1.3-.3-.3-.5-.8-.5-1.3 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4C21 6.4 17 3 12 3z"/><circle cx="7.5" cy="11" r="1.3" fill="currentColor" stroke="none"/><circle cx="10" cy="7" r="1.3" fill="currentColor" stroke="none"/><circle cx="14.5" cy="7" r="1.3" fill="currentColor" stroke="none"/><circle cx="17" cy="10.5" r="1.3" fill="currentColor" stroke="none"/></svg>';
  top.append(b);const pop=document.createElement('div');pop.id='jmpal';pop.hidden=true;pop.innerHTML=COLS.map(([n,c])=>'<button type="button" class="jmsw" data-c="'+c+'" aria-label="'+n+'" style="--c:'+c+'"></button>').join('');document.body.append(pop);
  const close=()=>{if(pop.hidden)return;b.classList.remove('open');if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches){pop.hidden=true;return}pop.animate([{opacity:1,scale:'1'},{opacity:0,scale:'.6'}],{duration:150,easing:'ease-in'}).onfinish=()=>{pop.hidden=true}};
  b.addEventListener('click',e=>{e.stopPropagation();if(!pop.hidden){close();return}const r=b.getBoundingClientRect(),br=document.body.getBoundingClientRect(),k=(br.width/document.body.offsetWidth)||1;pop.hidden=false;b.classList.add('open');/* the menu covers exactly the play and time cards, one row of swatches */const cs=['main .c-play','main .c-time'].map(q=>document.querySelector(q)).filter(Boolean).map(e=>e.getBoundingClientRect());const tc=cs.length?{left:Math.min(...cs.map(r=>r.left)),top:Math.min(...cs.map(r=>r.top)),right:Math.max(...cs.map(r=>r.right)),bottom:Math.max(...cs.map(r=>r.bottom))}:top.getBoundingClientRect();tc.width=tc.right-tc.left;tc.height=tc.bottom-tc.top;pop.classList.add('jmrow');pop.style.top=((tc.top-br.top)/k)+'px';pop.style.left=((tc.left-br.left)/k)+'px';pop.style.right='auto';pop.style.width=(tc.width/k)+'px';pop.style.height=(tc.height/k)+'px';pop.style.setProperty('--sw',Math.min(34,tc.height/k-16)+'px');pop.style.transformOrigin=((r.left+r.width/2-tc.left)/k)+'px 0';pop.animate([{opacity:0,scale:'.6'},{opacity:1,scale:'1'}],{duration:220,easing:'cubic-bezier(.3,1.3,.5,1)'})});
  pop.addEventListener('click',e=>{const s=e.target.closest('.jmsw');if(!s){e.stopPropagation();close();return}e.stopPropagation();setAc(s.dataset.c);setTimeout(close,180)});
  document.addEventListener('pointerdown',e=>{if(!pop.hidden&&!pop.contains(e.target)&&!b.contains(e.target))close()},true);
  setAc((()=>{try{const v=localStorage.getItem('jm-ac');if(!v||v==='rainbow'||!/^#[0-9a-f]{6}$/i.test(v))return '#18c4c9';if(COLS.some(c=>c[1]===v))return v;const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),a=rgb(v);let best='#18c4c9',bd=1e9;COLS.forEach(([,c])=>{const q=rgb(c),d=q.reduce((t,x,i)=>t+(x-a[i])**2,0);if(d<bd){bd=d;best=c}});return best}catch(_){return '#18c4c9'}})())/* an old saved colour moves to the nearest of the eight */},80)}
/* ---------- mixer: level and sound for metronome, piano, bass and drums ---------- */
{const CH=[['met','Metronome',[['beep','Beep'],['wood','Wood block'],['click','Click']]],['pno','Piano',[['grand','Grand'],['rhodes','Rhodes'],['organ','Organ']]],['bas','Bass',[['upright','Upright'],['electric','Electric'],['synth','Synth']]],['drm','Drums',[['sticks','Sticks'],['brushes','Brushes'],['cajon','Cajón']]]];
 const DEF={vol:{mst:75,met:75,pno:75,bas:75,drm:75},mm:false,snd:{met:'beep',pno:'grand',bas:'upright',drm:'sticks'}};let MX=JSON.parse(JSON.stringify(DEF));try{const j=JSON.parse(localStorage.getItem('jm-mix')||'null');if(j){Object.assign(MX.vol,j.vol||{});Object.assign(MX.snd,j.snd||{});MX.mm=false}if(MX.snd.met==='bell')MX.snd.met='beep';}catch(_){}
  /* fixed sounds: click metronome, grand piano, upright bass, brushes — the mixer only sets levels */
  MX.snd={met:'click',pno:'grand',bas:'upright',drm:'brushes'};
  /* one-time: every instrument on, every level at 75 */
  try{if(!localStorage.getItem('jm-mix-mig2')){localStorage.setItem('jm-mix-mig2','1');MX.vol={mst:75,met:75,pno:75,bas:75,drm:75};localStorage.setItem('jm-mix',JSON.stringify(MX));localStorage.setItem('jm-msnd','1');window.metSnd=true;
   setTimeout(()=>{try{const au=document.getElementById('au');if(au&&!au.checked)au.click();[['dr','.jldrm'],['wb','.jlbas']].forEach(([id,q])=>{const i=document.getElementById(id),b=document.querySelector('main .jlb'+q);if(i&&!i.checked){if(b)b.click();else i.click()}})}catch(_){}},400)}}catch(_){}
 const save=()=>{try{localStorage.setItem('jm-mix',JSON.stringify(MX))}catch(_){}};const CTXS=new Set();const BASE={met:1,pno:1.25,bas:.50625,drm:1.7578125};
 /* master level and mute scale everything; solo (this session only) silences every channel that isn't soloed */
 const SOLO=new Set();const mstF=()=>MX.mm?0:Math.pow((MX.vol.mst==null?75:MX.vol.mst)/75,1.6);
 const gv=ch=>BASE[ch]*Math.pow(MX.vol[ch]/80,1.6)*mstF()*(SOLO.size&&!SOLO.has(ch)?0:1);
 const regain=()=>CTXS.forEach(a=>Object.keys(a._jb||{}).forEach(ch=>{try{a._jb[ch].gain.setTargetAtTime(gv(ch),a.currentTime,.03)}catch(_){}}));
 window.jmBus=(a,ch)=>{a._jb=a._jb||{};
  /* every instrument goes through one shared delay, so the sound arrives just as the visual change settles (timing between instruments is unchanged) */
  if(!a._jd){a._jd={};a._jdv=-1}const lead=Math.round((window.jmLeadSec?jmLeadSec():0)*1000)/1000;
  if(!a._jb[ch]){const g=a.createGain(),out=ch==='met'?a.destination:pbus(a);g.gain.value=gv(ch);if(a.createDelay){const d=a.createDelay(1);g.connect(d);d.connect(out);a._jd[ch]=d}else g.connect(out);a._jb[ch]=g;CTXS.add(a)}
  if(a._jdv!==lead){a._jdv=lead;Object.values(a._jd).forEach(d=>{try{d.delayTime.setValueAtTime(lead,a.currentTime)}catch(_){}})}
  else{const d=a._jd[ch];if(d&&Math.abs(d.delayTime.value-lead)>.001)try{d.delayTime.setValueAtTime(lead,a.currentTime)}catch(_){}}
  return a._jb[ch]};
 const setVol=(ch,v)=>{MX.vol[ch]=v;CTXS.forEach(a=>{const g=a._jb&&a._jb[ch];if(g)g.gain.setTargetAtTime(gv(ch),a.currentTime,.03)});save()};
 const env=(a,t,peak,atk,dec,dest)=>{const g=a.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+atk);g.gain.exponentialRampToValueAtTime(.0001,t+atk+dec);g.connect(dest);return g};
 const noise=a=>{if(a._jn)return a._jn;const n=a.createBuffer(1,Math.floor(a.sampleRate*.5),a.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return a._jn=n};
 /* metronome */
 window.jmClick=(a,first)=>{const s=MX.snd.met;if(s==='beep')return false;const t=a.currentTime+.01,D=jmBus(a,'met');
  if(s==='wood'){const g=env(a,t,first?.7:.5,.002,.06,D),o=a.createOscillator(),bp=a.createBiquadFilter();o.type='triangle';o.frequency.value=first?1320:960;bp.type='bandpass';bp.frequency.value=first?1320:960;bp.Q.value=4;o.connect(bp);bp.connect(g);o.start(t);o.stop(t+.1)}
  else if(s==='click'){const g=env(a,t,first?.9:.6,.001,.03,D),hp=a.createBiquadFilter(),n=a.createBufferSource();hp.type='highpass';hp.frequency.value=first?2600:1800;n.buffer=noise(a);n.connect(hp);hp.connect(g);n.start(t);n.stop(t+.05);
   /* beat one: a short high tone on top of the click (the pitch the old beep used), so the bar start stands out */
   if(first){const o=a.createOscillator(),gg=env(a,t,.35,.002,.07,D);o.type='sine';o.frequency.value=1760;o.connect(gg);o.start(t);o.stop(t+.1)}}
  else if(s==='bell'){const g=env(a,t,first?.45:.3,.002,.22,D),bp=a.createBiquadFilter();bp.type='bandpass';bp.frequency.value=800;bp.Q.value=2.5;bp.connect(g);[587,845].forEach(f=>{const o=a.createOscillator();o.type='square';o.frequency.value=first?f*1.12:f;o.connect(bp);o.start(t);o.stop(t+.3)})}
  return true};
 /* piano */
 window.jmPianoAlt=(a,m,t,g)=>{const s=MX.snd.pno;if(s==='grand')return null;const f=440*Math.pow(2,(m-69)/12),o=a.createGain(),os=[];o.connect(jmBus(a,'pno'));
  if(s==='rhodes'){const c=a.createOscillator(),md=a.createOscillator(),mg=a.createGain();c.type='sine';md.type='sine';c.frequency.value=f;md.frequency.value=f;mg.gain.setValueAtTime(f*1.4,t);mg.gain.setTargetAtTime(f*.15,t,.25);md.connect(mg);mg.connect(c.frequency);c.connect(o);o.gain.setValueAtTime(0,t);o.gain.linearRampToValueAtTime(g*2.2,t+.006);o.gain.setTargetAtTime(g*.9,t+.01,.3);o.gain.setTargetAtTime(0,t+1.2,1.6);os.push(c,md)}
  else{[[1,1],[2,.55],[3,.3],[4,.18]].forEach(([h,v])=>{const x=a.createOscillator();x.type='sine';x.frequency.value=f*h;const xg=a.createGain();xg.gain.value=v;x.connect(xg);xg.connect(o);os.push(x)});o.gain.setValueAtTime(0,t);o.gain.linearRampToValueAtTime(g*1.1,t+.02);o.gain.setTargetAtTime(0,t+2.5,1.2)}
  os.forEach(x=>{x.start(t);x.stop(t+9)});return{o,s:{stop:w=>os.forEach(x=>{try{x.stop(w)}catch(_){}})},x:0}};
 /* recorded samples (CC0 / public domain): upright bass = D. Smolken 1958 Otto Rubner double bass, pizzicato. Bundled in snd/. */
 const SM={a:null,bass:{},br:[],sw:[],hh:[],busy:false};window.JM_SM=SM;const BK=[24,27,31,34,38,41,45,48,52,55,57];
 const smLoad=a=>{if(!a||SM.a===a||SM.busy)return;SM.busy=true;const get=(u)=>fetch(u).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((ok,no)=>a.decodeAudioData(b,ok,no))).then(buf=>{if(!buf||!buf.duration)return null;const d=buf.getChannelData(0);let pk=0;for(let j=0;j<d.length;j++){const x=Math.abs(d[j]);if(x>pk)pk=x}const th=Math.max(1e-4,pk*.06);let i=0;while(i<d.length&&Math.abs(d[i])<th)i++;if(i>=d.length)i=0;buf._on=Math.max(0,i/buf.sampleRate-.002);return buf}).catch(()=>null);
  Promise.all([...BK.map(k=>get('snd/bass_'+k+'.mp3').then(b=>{if(b)SM.bass[k]=b}))]).then(()=>{SM.a=a;SM.busy=false}).catch(()=>{SM.busy=false})};
 window.jmSamples=SM;
 document.addEventListener('pointerdown',()=>{try{const a=ctx();a&&smLoad(a)}catch(_){}},{capture:true});
 const pick=arr=>arr[Math.floor(Math.random()*arr.length)];
 window.JM_SML=smLoad;
 const playBuf=(a,buf,t,gain,dest,rate,dur)=>{const s=a.createBufferSource(),g=a.createGain();s.buffer=buf;if(rate)s.playbackRate.value=rate;g.gain.setValueAtTime(gain,t);if(dur){g.gain.setValueAtTime(gain,t+Math.max(.02,dur-.08));g.gain.linearRampToValueAtTime(.0001,t+dur)}s.connect(g);g.connect(dest);const off=buf._on||0;s.start(t,off);s.stop(t+(dur||buf.duration-off)+.02);return s};
 /* bass */
 window.jmBassAlt=(a,t,m,spb,dest,v)=>{const s=MX.snd.bas;if(s==='upright'){if(SM.a!==a){smLoad(a);return false}const ks=BK.filter(k=>SM.bass[k]);if(!ks.length)return false;let k=ks[0];ks.forEach(x=>{if(Math.abs(x-m)<Math.abs(k-m)||(Math.abs(x-m)===Math.abs(k-m)&&x>k))k=x});
   const rate=Math.pow(2,(m-k)/12),dur=Math.min(spb*.95,1.6);playBuf(a,SM.bass[k],t,1.25*v*(1+(Math.random()-.5)*.08),dest,rate,dur);return true}const f=440*Math.pow(2,(m-69)/12),dur=spb*.92,g=a.createGain(),lp=a.createBiquadFilter();lp.type='lowpass';lp.connect(g);g.connect(dest);
  if(s==='electric'){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.42*v,t+.004);g.gain.setTargetAtTime(.3*v,t+.01,.15);g.gain.setValueAtTime(.3*v,t+dur*.85);g.gain.exponentialRampToValueAtTime(.0001,t+dur);lp.frequency.setValueAtTime(1100,t);lp.frequency.exponentialRampToValueAtTime(520,t+.2);const o=a.createOscillator();o.type='sawtooth';o.frequency.value=f;o.connect(lp);o.start(t);o.stop(t+dur+.02)}
  else{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.5*v,t+.003);g.gain.exponentialRampToValueAtTime(.0001,t+Math.min(dur,.45));lp.frequency.value=700;const o=a.createOscillator(),sb=a.createOscillator(),sg=a.createGain();o.type='square';sb.type='sine';o.frequency.value=f;sb.frequency.value=f/2;sg.gain.value=.9;sb.connect(sg);sg.connect(lp);o.connect(lp);[o,sb].forEach(x=>{x.start(t);x.stop(t+dur+.02)})}
  return true};
 /* drums: brushes swap the ride for a swish */
 window.jmRideAlt=(a,t,v)=>{if(MX.snd.drm==='cajon'){const D=jmBus(a,'drm'),acc=v>.8;const g=env(a,t,(acc?.55:.32)*v,.002,acc?.09:.06,D),bp=a.createBiquadFilter(),n=a.createBufferSource();bp.type='bandpass';bp.frequency.value=acc?1900:2600;bp.Q.value=1.1;n.buffer=noise(a);n.connect(bp);bp.connect(g);n.start(t);n.stop(t+.12);if(acc){const o=a.createOscillator(),og=env(a,t,.5*v,.003,.16,D);o.type='sine';o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(70,t+.12);o.connect(og);o.start(t);o.stop(t+.2)}return true}if(MX.snd.drm!=='brushes')return false;smLoad(a);const g=env(a,t,.09*v,.03,.3,jmBus(a,'drm')),bp=a.createBiquadFilter(),n=a.createBufferSource();bp.type='bandpass';bp.frequency.value=3200;bp.Q.value=.6;n.buffer=noise(a);n.connect(bp);bp.connect(g);n.start(t);n.stop(t+.4);return true};
 /* brushes: hi-hat foot on 2 and 4 plus a soft brush tap on the snare */
 window.jmHatAlt=()=>false;
 /* previews */
 const preview=ch=>{try{const a=ctx();if(!a)return;const t=a.currentTime+.03;if(ch==='met'){click(true);setTimeout(()=>click(false),380);setTimeout(()=>click(false),760)}else if(ch==='pno'){[60,64,67,71].forEach(m=>tone1(a,m,t,.12))}else if(ch==='bas'){window.jmBassPrev&&jmBassPrev(a,t)}else if(ch==='drm'){window.jmDrumPrev&&jmDrumPrev(a,t)}}catch(err){console.error('jmmix',err)}};
 /* the page */
 window.jmOpenMixer=()=>{let pg=document.getElementById('jmmix');const RED=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,mb=document.querySelector('.jmmixb');
  const closeMx=()=>{if(!pg||pg.hidden)return;mb&&mb.classList.remove('open');if(RED){pg.hidden=true;return}[...pg.querySelectorAll('.mxc')].reverse().forEach((c,i)=>c.animate([{opacity:1,translate:'0 0'},{opacity:0,translate:'0 -8px'}],{duration:200,delay:i*30,easing:'ease-in',fill:'forwards'}));pg.animate([{opacity:1,scale:'1'},{opacity:1,scale:'1',offset:.25},{opacity:0,scale:'.6'}],{duration:320,easing:'cubic-bezier(.5,0,.75,.6)'}).onfinish=()=>{pg.hidden=true;pg.querySelectorAll('.mxc').forEach(c=>c.getAnimations().forEach(a=>a.cancel()))}};
  if(pg&&!pg.hidden){closeMx();return}
  if(!pg){pg=document.createElement('div');pg.id='jmmix';document.body.append(pg);document.addEventListener('pointerdown',e=>{if(!pg.hidden&&!pg.contains(e.target)&&!(mb&&mb.contains(e.target)))closeMx()},true)}
  const IC={met:'<path d="M9 3h6l3.5 18h-13z"/><path d="M12 15l4.5-9"/><path d="M8 17h8"/>',pno:'<rect x="3" y="5" width="18" height="14" rx="1.6"/><path d="M9 5v14M15 5v14"/><rect x="6.9" y="5" width="3.6" height="8" rx=".6" fill="currentColor"/><rect x="13.5" y="5" width="3.6" height="8" rx=".6" fill="currentColor"/>',bas:'<circle cx="12" cy="2.6" r="1.1"/><path d="M12 3.7v4.6"/><path d="M12 8.3c-2.3 0-3.3 1.4-2.9 3 .2.8-.8 1.2-1.5 2-1.5 1.7-1 4.6 1.2 5.7 1.2.6 2.3.8 3.2.8s2-.2 3.2-.8c2.2-1.1 2.7-4 1.2-5.7-.7-.8-1.7-1.2-1.5-2 .4-1.6-.6-3-2.9-3z"/><path d="M12 12v9"/>',drm:'<ellipse cx="12" cy="10" rx="8" ry="3"/><path d="M4 10v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/><path d="M7 4l4 5M17 4l-4 5"/>'};
  pg.innerHTML='<div class="mxh"><b>MIXER</b></div><div class="mxb"><div class="mxc mxmst" data-ch="mst"><div class="mxt"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z"/><path d="M15.5 9.2a4 4 0 0 1 0 5.6"/><path d="M18 6.8a7.4 7.4 0 0 1 0 10.4"/></svg><span>Master</span></div><div class="mxv"><input type="range" min="0" max="100" step="1" value="'+MX.vol.mst+'" aria-label="Master volume"><i>'+MX.vol.mst+'</i></div></div>'+CH.map(([ch,nm,ops])=>'<div class="mxc" data-ch="'+ch+'"><div class="mxt"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+IC[ch]+'</svg><span>'+nm+'</span><button type="button" class="mxp mxM" aria-label="Mute '+nm+'">M</button><button type="button" class="mxp mxS" aria-label="Solo '+nm+'" aria-pressed="false">S</button></div><div class="mxs">'+ops.map(([k,l])=>'<button type="button" data-s="'+k+'" class="'+(MX.snd[ch]===k?'on':'')+'">'+l+'</button>').join('')+'</div><div class="mxv"><input type="range" min="0" max="100" step="1" value="'+MX.vol[ch]+'" aria-label="'+nm+' volume"><i>'+MX.vol[ch]+'</i></div></div>').join('')+'</div>';
  
  {const c=pg.querySelector('.mxmst'),r=c.querySelector('input'),n=c.querySelector('i');const fill=()=>r.style.setProperty('--p',r.value+'%');fill();
   r.addEventListener('input',()=>{n.textContent=r.value;fill();MX.vol.mst=+r.value;regain();save()});
   /* master mute: its own M button, and tapping the master icon does the same */
   {const t=c.querySelector('.mxt');const mb=document.createElement('button');mb.type='button';mb.className='mxp mxM';mb.textContent='M';t.appendChild(mb);const paint=()=>{mb.setAttribute('aria-pressed',String(!!MX.mm));mb.setAttribute('aria-label',MX.mm?'Unmute Master':'Mute Master');c.classList.toggle('muted',!!MX.mm)};const tog=e=>{if(e)e.stopPropagation();MX.mm=!MX.mm;regain();paint()};mb.onclick=tog;const ic=t.querySelector('svg');if(ic){ic.setAttribute('role','button');ic.addEventListener('click',tog)}paint()}
   }
  const soloPaint=()=>pg.querySelectorAll('.mxc:not(.mxmst)').forEach(c=>{const on=SOLO.has(c.dataset.ch),b=c.querySelector('.mxS');b.setAttribute('aria-pressed',String(on));c.classList.toggle('soloed',on);c.classList.toggle('solooff',SOLO.size>0&&!on)});
  pg.querySelectorAll('.mxc:not(.mxmst)').forEach(c=>{const ch=c.dataset.ch,r=c.querySelector('input'),n=c.querySelector('i');
   c.querySelector('.mxS').onclick=()=>{SOLO.has(ch)?SOLO.delete(ch):SOLO.add(ch);regain();soloPaint()};const ic=c.querySelector('.mxt>svg');if(ic){ic.setAttribute('role','button');ic.setAttribute('aria-label','Mute '+c.querySelector('.mxt span').textContent);ic.addEventListener('click',e=>{e.stopPropagation();const m=c.querySelector('.mxM');m&&m.click()})}/* the icon tile mutes too */const fill=()=>r.style.setProperty('--p',r.value+'%');fill();
   r.addEventListener('input',()=>{n.textContent=r.value;fill();setVol(ch,+r.value)});
   c.querySelectorAll('.mxs button').forEach(b=>b.onclick=()=>{MX.snd[ch]=b.dataset.s;save();c.querySelectorAll('.mxs button').forEach(x=>x.classList.toggle('on',x===b));preview(ch)});
   /* mute: drives the instrument's own on/off, so the mixer, the cards and the lessons always agree */
   const mb2=c.querySelector('.mxM'),isOn=()=>{if(ch==='met')return !!window.metSnd;if(ch==='pno'){const au=document.getElementById('au');return !!(au&&au.checked)}const b=document.querySelector('main .jlb.'+(ch==='bas'?'jlbas':'jldrm'));return !!(b&&b.getAttribute('aria-pressed')==='true')};
   const paint=()=>{const on=isOn();mb2.setAttribute('aria-pressed',String(!on));mb2.setAttribute('aria-label',(on?'Mute ':'Unmute ')+c.querySelector('.mxt span').textContent);c.classList.toggle('muted',!on)};
   mb2.onclick=()=>{if(ch==='met'){window.metSnd=!window.metSnd;try{localStorage.setItem('jm-msnd',window.metSnd?'1':'0')}catch(_){}const tp=document.querySelector('main .tps'),mt=document.getElementById('mt');if(tp){tp.classList.toggle('muted',!window.metSnd);tp.setAttribute('aria-pressed',String(!!window.metSnd&&!!(mt&&mt.checked)))}}
    else if(ch==='pno'){const au=document.getElementById('au');if(au)au.click()}
    else{const b=document.querySelector('main .jlb.'+(ch==='bas'?'jlbas':'jldrm'));if(b)b.click()}
    setTimeout(paint,30)};paint()});soloPaint();
  {const top=document.querySelector('main .c-top'),app=document.querySelector('main#app'),br=document.body.getBoundingClientRect(),k=(br.width/document.body.offsetWidth)||1,tc=top.getBoundingClientRect(),ar=app.getBoundingClientRect(),r=mb?mb.getBoundingClientRect():tc;
   pg.style.top=((tc.bottom-br.top)/k+6)+'px';pg.style.left=((tc.left-br.left)/k)+'px';pg.style.width=(tc.width/k)+'px';pg.style.height=((ar.bottom-tc.bottom)/k-10)+'px';pg.style.transformOrigin=((r.left+r.width/2-tc.left)/k)+'px 0'}
  pg.hidden=false;mb&&mb.classList.add('open');if(!RED){pg.animate([{opacity:0,scale:'.6'},{opacity:1,scale:'1'}],{duration:240,easing:'cubic-bezier(.3,1.25,.5,1)'});[...pg.querySelectorAll('.mxc')].forEach((c,i)=>c.animate([{opacity:0,translate:'0 -8px'},{opacity:1,translate:'0 0'}],{duration:260,delay:60+i*40,easing:'ease-out',fill:'backwards'}))}}}

/* ---------- reset everything (keeps the lessons you ticked) ---------- */
window.jmAskReset=()=>{let d=document.getElementById('jmrst');if(!d){d=document.createElement('div');d.id='jmrst';d.innerHTML='<div class="rb"><b>Reset preset?</b><p>Lessons remain unaffected.</p><div class="ra"><button type="button" class="rc">Cancel</button><button type="button" class="ro">Reset</button></div></div>';document.body.append(d);
  d.querySelector('.rc').onclick=()=>{d.hidden=true};d.addEventListener('click',e=>{if(e.target===d)d.hidden=true});
  d.querySelector('.ro').onclick=()=>{try{const ks=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k!=='jm-done')ks.push(k)}ks.forEach(k=>localStorage.removeItem(k))}catch(_){}location.reload()}}d.hidden=false;if(!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)){d.animate([{opacity:0},{opacity:1}],{duration:200});d.querySelector('.rb').animate([{opacity:0,scale:'.9'},{opacity:1,scale:'1'}],{duration:260,easing:'cubic-bezier(.3,1.3,.5,1)'})}};

/* ---------- top bar, right side: colour · mixer · reset ---------- */
setTimeout(()=>{const top=document.querySelector('main .c-top');if(!top)return;const mk=(cls,lab,svg,fn)=>{const b=document.createElement('button');b.type='button';b.className='jmtb '+cls;b.setAttribute('aria-label',lab);b.innerHTML=svg;b.onclick=e=>{e.stopPropagation();fn()};top.append(b);return b};
 mk('jmmixb','Mixer','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M6 4v16M12 4v16M18 4v16"/><rect x="3.8" y="13" width="4.4" height="3" rx="1" fill="currentColor"/><rect x="9.8" y="7" width="4.4" height="3" rx="1" fill="currentColor"/><rect x="15.8" y="11" width="4.4" height="3" rx="1" fill="currentColor"/></svg>',()=>jmOpenMixer());
 mk('jmrstb','Reset everything','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5A7 7 0 1 0 7.1 7.1"/><path d="M5.2 4.3v3.6h3.6"/></svg>',()=>jmAskReset());
 const spread=()=>{try{const t=top.querySelector('.cap.jmabout'),ic=[top.querySelector('.jmpalb'),top.querySelector('.jmmixb'),top.querySelector('.jmrstb')];if(!t||ic.some(x=>!x))return;const cr=top.getBoundingClientRect(),k=(cr.width/top.offsetWidth)||1,tr=t.getBoundingClientRect(),hat=top.querySelector('.jmlearn'),hr=hat?hat.getBoundingClientRect():null;
  const pad=hr?(hr.left-cr.left)/k:10,L=(tr.right-cr.left)/k,R=top.offsetWidth-pad,w=25,g=(R-L-3*w)/3;ic.forEach((b,i)=>{b.style.setProperty('right','auto','important');b.style.setProperty('left',(L+g*(i+1)+w*i-(i===2?0:0))+'px','important')})
  /* last icon flush with the same inset as the hat on the left */ ;const last=ic[2];last.style.setProperty('left',(R-w)+'px','important');const sp=(R-w-L-2*w)/3;ic[0].style.setProperty('left',(L+sp)+'px','important');ic[1].style.setProperty('left',(L+2*sp+w)+'px','important');
  /* Compressed: mixer then palette right after the hat; metronome/time switch takes their old place, next to reset */
  {const B=30,G=8,hL=pad;ic[1].style.setProperty('left',(hL+B+G)+'px','important');ic[0].style.setProperty('left',(hL+2*(B+G))+'px','important');ic[2].style.setProperty('left',(R-B)+'px','important');const sw=top.querySelector('.jmvsw'),swW=(sw&&sw.offsetWidth)||72,cb=sw&&sw.querySelectorAll('button')[1],cW=(cb&&cb.offsetWidth)||34,swL=(R-B/2)-(B+G)-(swW-2-cW/2)/* clock centre sits one icon-step (same as hat→mixer→palette) from the reset centre */;if(sw)sw.style.setProperty('left',swL+'px','important');
   /* title centred in the space between the palette and the switch */const pE=hL+3*B+2*G;t.style.setProperty('left',((pE+swL)/2)+'px','important');t.style.setProperty('right','auto','important');t.classList.add('jmtc')}}catch(_){}};
 spread();addEventListener('resize',()=>requestAnimationFrame(spread));setTimeout(spread,400);{const sw=top.querySelector('.jmvsw');if(sw)new ResizeObserver(()=>requestAnimationFrame(spread)).observe(sw)}},120);
/* ---------- life: press feedback, cards powering on/off, sheets and pop-ups that move ---------- */
{const RED=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,E='cubic-bezier(.2,.8,.2,1)';
 document.addEventListener('touchstart',()=>{},{passive:true});
 /* 2. a card turning off lets its contents fade away first; turning on brings them in */
 let pwPass=false;document.addEventListener('click',e=>{if(pwPass)return;const b=e.target.closest&&e.target.closest('main#app .card > .ic.pw, main#app .c-kbd > .jmkpw');if(!b||RED())return;if(b.querySelector('svg.jmeye'))return;/* eye buttons open their panel instead */const card=b.closest('.card');if(!card)return;
  const kids=()=>[...card.children].filter(c=>c!==b&&c.offsetParent&&getComputedStyle(c).visibility!=='hidden'&&c.getBoundingClientRect().height>0&&!c.classList.contains('jtr'));
  const wasOn=b.getAttribute('aria-pressed')!=='false'&&!card.classList.contains('koff');
  if(wasOn){const ks=kids();if(!ks.length)return;e.preventDefault();e.stopImmediatePropagation();if(card._pwBusy)return;card._pwBusy=1;
   const as=ks.map(c=>c.animate([{opacity:1,scale:'1'},{opacity:0,scale:'.97'}],{duration:170,easing:'ease-in',fill:'forwards'}));
   as[0].onfinish=()=>{pwPass=true;try{b.click()}finally{pwPass=false}as.forEach(a=>a.cancel());card._pwBusy=0};return}
  setTimeout(()=>kids().forEach((c,i)=>c.animate([{opacity:0,scale:'.96'},{opacity:1,scale:'1'}],{duration:260,easing:E,delay:i*25,fill:'backwards'})),0)},true);
 /* 4/5. sheets drop down from the top; their cards arrive one after another */
 const dropIn=(el,items)=>{if(RED()||!el)return;el.animate([{translate:'0 -28px',opacity:0},{translate:'0 0',opacity:1}],{duration:280,easing:E});(items||[]).slice(0,14).forEach((c,i)=>c.animate([{translate:'0 -10px',opacity:0},{translate:'0 0',opacity:1}],{duration:300,easing:E,delay:60+i*40,fill:'backwards'}))};
 const liftOut=(el,done)=>{if(RED()||!el){done();return}const a=el.animate([{translate:'0 0',opacity:1},{translate:'0 -28px',opacity:0}],{duration:190,easing:'ease-in',fill:'forwards'});a.onfinish=()=>{done();a.cancel()}};
 const st=document.getElementById('sett');
 if(st){let was=st.hidden;new MutationObserver(()=>{if(was&&!st.hidden){/* start in the same moment the sheet appears (not a frame later), so it never flashes fully drawn first */dropIn(st,[...st.querySelectorAll('.cmp,#pm,#vvis,#tower,#xwh,#vmx,#rtc,#jmout,#kw,.gh.gr')].filter(x=>x.offsetParent&&!x.closest('.cmp .cmp')))}was=st.hidden}).observe(st,{attributes:true,attributeFilter:['hidden']})}
 new MutationObserver(ms=>{ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.id==='infoov')dropIn(n,[...n.querySelectorAll('.iob > *, .iob dt')].filter(x=>x.offsetParent).slice(0,14))}))}).observe(document.body,{childList:true});
 let pass=false;document.addEventListener('click',e=>{if(pass)return;const x=e.target.closest&&e.target.closest('#sett .shc, #sett .jmx, #infoov .ioc');if(!x)return;const el=x.closest('#sett,#infoov');if(!el||RED())return;e.preventDefault();e.stopImmediatePropagation();liftOut(el,()=>{pass=true;try{x.click()}finally{pass=false}})},true);
 window.jmDropIn=dropIn;window.jmLiftOut=liftOut;
 /* 7. the tempo / time pickers grow out of the number you tapped */
 const spm=document.getElementById('spm');if(spm){let was=spm.hidden;new MutationObserver(ms=>{/* tapping another value in the time card while a picker is open closes and reopens it in the same moment: treat that as a fresh open too */if((was||ms.length>1)&&!spm.hidden&&!RED()){spm.getAnimations().forEach(x=>x.cancel());/* the picker's list is built in the same moment it opens (the tempo one has 300 numbers): keep it invisible for that frame, then start the grow on a fresh clock so none of it is skipped */spm.style.opacity='0';spm.style.willChange='transform,opacity';requestAnimationFrame(()=>{spm.style.opacity='';const a=spm.animate([{opacity:0,scale:'.9',translate:'0 -8px'},{opacity:1,scale:'1',translate:'0 0'}],{duration:240,easing:'cubic-bezier(.2,.9,.3,1)'});a.onfinish=a.oncancel=()=>{spm.style.willChange=''}})}
   else if(!was&&spm.hidden&&!RED()){const c=spm.cloneNode(true);c.hidden=false;c.classList.add('jmspmx');c.style.pointerEvents='none';spm.after(c);c.animate([{opacity:1,scale:'1'},{opacity:0,scale:'.9'}],{duration:150,easing:'ease-in',fill:'forwards'}).onfinish=()=>c.remove()}
   was=spm.hidden}).observe(spm,{attributes:true,attributeFilter:['hidden']})}
}
/* ---------- values that change inside the cards fade instead of jumping ----------
   The old picture of the card is held over it. What changed fades OUT first, then the new values fade IN
   (never both at once, so you never see two chords on top of each other). What did not change stays put.
   Keyboard keys blend in place, like the bottom keyboard. */
setTimeout(()=>{try{/* Compressed: one fixed layer — a new chord replaces the old one in a single frame, everywhere at once (no held-over picture, no staggered fades), so the picture and the sound need no lead */const RED=()=>true,app=document.querySelector('main#app');let OUT=120,IN=160;
 /* how long each chord lasts right now: fast changes (about 1 s) snap with no fade; 2 s and slower fade a little slower */
 const chordMs=()=>{try{const g=id=>document.getElementById(id);const playing=g('stp')&&document.querySelector('#btn.on,#btn[aria-pressed=true],body.playing')||window.JM_RUN;if(g('mt')&&g('mt').checked){const bpm=+g('bv').value||120,b=+g('ts').value||4;return 60000/bpm*b}const v=g('spd')&&g('spd').value;return v==='inf'?1e9:(+v||1000)}catch(_){return 1e9}};
 const timing=()=>{const ms=chordMs();if(ms<1500)return null;if(ms>=2750){OUT=150;IN=200}else{OUT=130;IN=175}return true};
 /* how far the picture should run ahead of the sound so the fade lands as the chord sounds */
 window.jmLeadSec=()=>{if(RED())return 0;const ms=chordMs();if(ms<1500)return .2;return ms>=2750?.35:.305};
 const TXT='#sym,#kdk,#sc,.val,.jmrl',LEAF='ellipse,path,text,rect,line,use,circle,polygon,polyline';
 const raf2=f=>requestAnimationFrame(()=>requestAnimationFrame(f));
 ['.c-chord','.c-voicing','.c-mode','.c-key'].forEach(sel=>{const card=app.querySelector(':scope > '+sel);if(!card)return;let snap=null,snapR=null,t=0,busy=false,live=false;
  const take=()=>{if(busy||!card.offsetParent||card.classList.contains('jmmorph'))return;snap=card.cloneNode(true);snapR=card.getBoundingClientRect()};
  const hideLive=on=>{card.querySelectorAll(TXT).forEach(e=>e.style.visibility=on?'hidden':'');const sv=card.querySelector('#svg');if(sv)sv.style.visibility=on?'hidden':''};
  const fire=()=>{if(!busy&&snap&&!timing()){snap=null;return}if(busy||RED()||!snap||!card.offsetParent||card.classList.contains('jmmorph')||document.querySelector('.jmghost'))return;const r=card.getBoundingClientRect();if(!snapR||Math.abs(r.width-snapR.width)>1||Math.abs(r.height-snapR.height)>1||Math.abs(r.top-snapR.top)>1)return;
   busy=true;const ar=app.getBoundingClientRect(),S=(ar.width/app.offsetWidth)||1,cl=snap;snap=null;
   const P={position:'absolute',margin:'0',left:(r.left-ar.left)/S+'px',top:(r.top-ar.top)/S+'px',width:r.width/S+'px',height:r.height/S+'px',background:'transparent','box-shadow':'none','pointer-events':'none','z-index':'3','grid-area':'auto',transform:'none',translate:'none',scale:'none'};
   Object.entries(P).forEach(([k,v])=>cl.style.setProperty(k,v,'important'));cl.classList.add('jmxf');cl.setAttribute('aria-hidden','true');app.append(cl);hideLive(true);
   /* keyboards in the card blend in place */
   const okb=cl.querySelector('#kb');if(okb)okb.animate([{opacity:1},{opacity:0}],{duration:OUT+IN,easing:'ease-in-out',fill:'forwards'});
   raf2(()=>{try{
    /* staff: which drawn pieces changed? */
    const osv=cl.querySelector('#svg'),nsv=card.querySelector('#svg');const oldBag=new Map(),newBag=new Map(),fo=[],fn=[];
    if(osv&&nsv){const ol=[...osv.querySelectorAll(LEAF)],nl=[...nsv.querySelectorAll(LEAF)];nl.forEach(n=>{const h=n.outerHTML;newBag.set(h,(newBag.get(h)||0)+1)});ol.forEach(n=>{const h=n.outerHTML;oldBag.set(h,(oldBag.get(h)||0)+1)});
     const nb=new Map(newBag);ol.forEach(n=>{const h=n.outerHTML,c=nb.get(h)||0;if(c)nb.set(h,c-1);else fo.push(n)});const ob=new Map(oldBag);nl.forEach(n=>{const h=n.outerHTML,c=ob.get(h)||0;if(c)ob.set(h,c-1);else fn.push(n)})}
    const ot=[...cl.querySelectorAll(TXT)],nt=[...card.querySelectorAll(TXT)],to=[],tn=[];ot.forEach((o,i)=>{const n=nt[i];if(n&&o.textContent!==n.textContent){to.push(o);tn.push(n)}});
    [...fo,...to].forEach(e=>e.animate([{opacity:1},{opacity:0}],{duration:OUT,easing:'ease-in',fill:'forwards'}));
    setTimeout(()=>{hideLive(false);[...fn,...tn].forEach(e=>e.animate([{opacity:0},{opacity:1}],{duration:IN,easing:'ease-out'}));if(osv)osv.style.visibility='hidden';ot.forEach(e=>e.style.visibility='hidden');
     setTimeout(()=>{cl.remove();busy=false;take()},okb?IN+10:0)},(fo.length||to.length)?OUT:0)}catch(err){hideLive(false);cl.remove();busy=false}})};
  new MutationObserver(ms=>{if(busy)return;if(!live){live=true;fire()}clearTimeout(t);t=setTimeout(()=>{live=false;take()},140)}).observe(card,{subtree:true,childList:true,characterData:true});
  addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(()=>{live=false;take()},300)});new MutationObserver(()=>{snap=null;clearTimeout(t);t=setTimeout(()=>{live=false;take()},600)}).observe(document.body,{attributes:true,attributeFilter:['class']});
  take()});
}catch(err){console.error('jmfade',err)}},900);
/* [removed: ---------- progression tab] */
/* ---------- settings layout: Chords tab = voicing types, staff, chord types, force chord. Keys tab = circle, outside the key, spelling ---------- */
try{window.JM_DBL=localStorage.getItem('jm-dbl')==='1'}catch(_){}
setTimeout(()=>{try{const p1=document.getElementById('p1'),p3=document.getElementById('p3'),vmx=document.getElementById('vmx'),rtc=document.getElementById('rtc'),out=document.getElementById('jmout');
 if(p1&&vmx){p1.prepend(vmx);const x=document.querySelector('#vvis > .jmx');if(x){vmx.classList.add('jmxh');vmx.prepend(x)}}if(p1&&rtc)p1.append(rtc);
 /* enharmonic: one button on the left of the Force chord card flips every black key between ♭ and ♯ */
 if(rtc&&!rtc.querySelector('.jmenh')){const R=[1,3,6,8,10],FL={1:'D',3:'E',6:'G',8:'A',10:'B'},SH={1:'C',3:'D',6:'F',8:'G',10:'A'};const hd=rtc.querySelector('.rth');
  const b=document.createElement('button');b.type='button';b.className='jmenh';b.setAttribute('aria-label','Enharmonic spelling: flats or sharps');b.innerHTML='<span class="f">♭</span><span class="s">♯</span>';hd.prepend(b);
  const sharp=()=>window.JM_ENH?!!window.JM_ENH[1]:R.filter(r=>{const c=document.getElementById('en'+r);return c&&c.checked}).length>=3;
  const show=()=>{const sh=sharp();b.classList.toggle('sharp',sh);rtc.querySelectorAll('.rtb').forEach(x=>{const r=+x.dataset.r;if(!R.includes(r))return;x.innerHTML='<span class="rl">'+(sh?SH[r]:FL[r])+'</span><i class="'+(sh?'sh':'fl')+'"></i>'})};
  b.onclick=e=>{e.stopPropagation();const to=!sharp();window.JM_ENH={};R.forEach(r=>window.JM_ENH[r]=to);R.forEach(r=>{const c=document.getElementById('en'+r);if(c&&c.checked!==to){c.checked=to;c.dispatchEvent(new Event('change',{bubbles:true}))}});try{window.jmRenderCur&&jmRenderCur()}catch(_){}show()};
  document.addEventListener('change',e=>{if(e.target&&e.target.matches&&e.target.matches('.kr,.km')&&e.isTrusted!==false){window.JM_ENH=null;setTimeout(show,40)}},true);setTimeout(show,100)}
 /* double accidentals: a small on/off button in the bottom-right corner of the notes card (Detailed view) */
 {const vc=document.querySelector('main#app > .c-voicing');if(vc&&!vc.querySelector('.jmdbl')){const d=document.createElement('button');d.type='button';d.className='jmdbl';d.setAttribute('aria-label','Double accidentals');d.innerHTML='<span class="a">♭♭</span><span class="b">×</span>';vc.append(d);
  const sync=()=>d.setAttribute('aria-pressed',window.JM_DBL?'true':'false');d.onclick=e=>{e.stopPropagation();window.JM_DBL=!window.JM_DBL;try{localStorage.setItem('jm-dbl',window.JM_DBL?'1':'0')}catch(_){}sync();try{window.jmRenderCur&&jmRenderCur()}catch(_){}};sync()}}
}catch(err){console.error('jmlayout',err)}},350);
/* the beat bar lights with the click you hear, not ahead of it */
setTimeout(()=>{const f=window.metFlash;if(!f||f._jm)return;const w=i=>{const L=(window.jmLeadSec?jmLeadSec():0)*1000;if(L>5)setTimeout(()=>f(i),L);else f(i)};w._jm=1;window.metFlash=w},500);
/* tempo card numbers drawn in the same rounded line style as the 7/3 button */
setTimeout(()=>{try{const G={'0':'M5 2.5c-2.6 0-4 2.6-4 9.5s1.4 9.5 4 9.5 4-2.6 4-9.5-1.4-9.5-4-9.5z','1':'M2.4 5.4L5.8 2.5v19','2':'M1.3 6.3C1.7 3.9 3.2 2.5 5.1 2.5c2.2 0 3.7 1.5 3.7 3.8 0 1.9-1 3.4-2.6 5.2L1.2 21.5h7.8','3':'M1.5 2.5h7.2l-4 7.4c2.9-.3 4.6 2 4.6 5.6 0 3.7-1.8 6-4.3 6-1.6 0-2.9-.8-3.6-2.1','4':'M6.8 21.5V2.5L1 15.6h8.4','5':'M8.6 2.5H2.4l-.8 8c.9-.9 2-1.3 3.3-1.3 2.4 0 4 2.2 4 6s-1.7 6.3-4.2 6.3c-1.6 0-2.8-.8-3.5-2.1','6':'M8.2 3.8C7.4 2.9 6.4 2.5 5.3 2.5 2.6 2.5 1.2 6.2 1.2 12.4c0 6 1.4 9.1 4 9.1 2.4 0 3.9-2.4 3.9-5.9 0-3.4-1.5-5.6-3.8-5.6-1.9 0-3.4 1.4-4.1 3.6','7':'M1.2 2.5h7.8L4 21.5','8':'M5 11.6c-2.1 0-3.4-1.9-3.4-4.5S2.9 2.5 5 2.5s3.4 2 3.4 4.6-1.3 4.5-3.4 4.5zm0 0c-2.4 0-3.9 2.2-3.9 5s1.5 4.9 3.9 4.9 3.9-2.1 3.9-4.9-1.5-5-3.9-5z','9':'M8.8 11.6c-.7 2.2-2.2 3.4-4.1 3.4-2.3 0-3.8-2.2-3.8-5.6 0-4.1 1.5-6.9 4-6.9 2.6 0 3.9 3.1 3.9 9.1 0 6.2-1.4 9.9-4.1 9.9-1.1 0-2-.4-2.8-1.2','/':'M7.6 2.5L2.4 21.5','–':'M2.2 12h5.6'};
 const W=10,GAP=2.4;const draw=el=>{const t=(el.dataset.jv!=null&&el.querySelector('svg.jnum'))?el.dataset.jv:el.textContent.trim();if(el.dataset.jv===t&&el.querySelector('svg.jnum'))return;if(![...t].every(c=>G[c])){el.dataset.jv=t;return}
  let x=0,p='';[...t].forEach(c=>{p+='<g transform="translate('+x+' 0)"><path class="u" d="'+G[c]+'"/><path class="v" d="'+G[c]+'"/></g>';x+=W+GAP});const w=x-GAP;
  el.dataset.jv=t;el.setAttribute('aria-label',t);el.innerHTML='<svg class="jnum" viewBox="-1.6 0 '+(w+3.2)+' 24" preserveAspectRatio="none" style="width:'+((w+3.2)/24*19).toFixed(1)+'px;height:13.5px">'+p+'</svg>'};
 /* the same digits for the tempo / time / seconds pickers */
 window.jmNum=(t,h)=>{if(!t||![...t].every(c=>G[c]))return null;let x=0,p='';[...t].forEach(c=>{p+='<g transform="translate('+x+' 0)"><path class="v" d="'+G[c]+'"/></g>';x+=W+GAP});const w=x-GAP;return '<svg class="jnum" viewBox="-1.6 0 '+(w+3.2)+' 24" preserveAspectRatio="none" style="width:'+((w+3.2)/24*h*1.407).toFixed(1)+'px;height:'+h+'px">'+p+'</svg>'};
 /* (pickers keep plain text too) */
 /* Compressed: the tempo card keeps plain text in the rounded digit font (no drawn SVG digits — on iPhone those scaled oddly and flickered when a value changed) */}catch(err){console.error('jmnum',err)}},300);
/* [removed] a voicing the user picks by hand ends the lesson's colour mode  */
/* random chords never repeat the chord just before (progressions keep their own order) */
try{if(typeof gen==='function'&&!window.JM_NOREP){window.JM_NOREP=1;const g0=gen;let last='';
 gen=function(){const pg=typeof PG!=='undefined'&&PG.on;let it,ln=typeof LASTN!=='undefined'?LASTN:null;for(let i=0;i<14;i++){if(i&&typeof LASTN!=='undefined')LASTN=ln;it=g0.apply(this,arguments);if(pg||!it||!it.c)break;const k=it.c[0]+'|'+it.c[1];if(k!==last)break}if(it&&it.c)last=it.c[0]+'|'+it.c[1];return it}}}catch(err){console.error('jmnorep',err)}
/* [removed] progressions: the home chord (I / i) is always a 7th chord, never  */
/* palette icon: the outline runs through the spectrum too (static gradient, no animation) */
setTimeout(()=>{try{const sv=document.querySelector('main .jmpalb svg');if(!sv||sv.querySelector('#jmpalg'))return;const d=document.createElementNS('http://www.w3.org/2000/svg','defs');d.innerHTML='<linearGradient id="jmpalg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff4d4d"/><stop offset=".25" stop-color="#ffb21e"/><stop offset=".5" stop-color="#2fd27a"/><stop offset=".75" stop-color="#3aa8ff"/><stop offset="1" stop-color="#c06bff"/></linearGradient>';sv.prepend(d);}catch(_){}},400);
/* mixer button: three separate strips, so when the mixer is open each strip takes its channel colour */
setTimeout(()=>{try{const sv=document.querySelector('main .jmmixb svg');if(!sv||sv.querySelector('.s1'))return;const pa=sv.querySelector('path');if(pa){pa.outerHTML='<path class="s1" d="M6 4v16"/><path class="s2" d="M12 4v16"/><path class="s3" d="M18 4v16"/>'}const r=sv.querySelectorAll('rect');r.forEach((x,i)=>x.classList.add('k'+(i+1)))}catch(_){}},400);
/* time card progress: each bar segment carries its slice of a bright-yellow → dark-orange gradient */
setTimeout(()=>{try{const pg=document.getElementById('pgb');if(!pg)return;const col=t=>t<=.5?'color-mix(in oklab,#ffe14a '+Math.round(t*200)+'%,#2fd27a)':'color-mix(in oklab,#e8590c '+Math.round((t-.5)*200)+'%,#ffe14a)';const upd=()=>{const is=[...pg.children],n=is.length;is.forEach((e,k)=>{e.style.setProperty('--g0',col(k/n));e.style.setProperty('--gm',col((k+.5)/n));e.style.setProperty('--g1',col((k+1)/n))})};new MutationObserver(upd).observe(pg,{childList:true});upd()}catch(_){}},300);
/* shared gradient for the time card icons' outer frame (green → yellow → dark orange, like the progress bars) */
{const g=document.createElementNS('http://www.w3.org/2000/svg','svg');g.setAttribute('aria-hidden','true');g.style.cssText='position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';g.innerHTML='<defs><linearGradient id="jmtg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2fd27a"/><stop offset=".5" stop-color="#ffe14a"/><stop offset="1" stop-color="#e8590c"/></linearGradient><linearGradient id="jmg-mst" gradientUnits="userSpaceOnUse" x1="3" y1="3" x2="21" y2="21"><stop offset="0" stop-color="#ff3d9a"/><stop offset=".5" stop-color="#ff4d4d"/><stop offset="1" stop-color="#ff9a1a"/></linearGradient><linearGradient id="jmg-met" gradientUnits="userSpaceOnUse" x1="3" y1="3" x2="21" y2="21"><stop offset="0" stop-color="#fff04a"/><stop offset=".5" stop-color="#f5c62a"/><stop offset="1" stop-color="#ff9a1a"/></linearGradient><linearGradient id="jmg-pno" gradientUnits="userSpaceOnUse" x1="3" y1="3" x2="21" y2="21"><stop offset="0" stop-color="#2b8cff"/><stop offset=".5" stop-color="#18c4c9"/><stop offset="1" stop-color="#3ddc97"/></linearGradient><linearGradient id="jmg-bas" gradientUnits="userSpaceOnUse" x1="3" y1="3" x2="21" y2="21"><stop offset="0" stop-color="#0f9e6a"/><stop offset=".5" stop-color="#2fd27a"/><stop offset="1" stop-color="#b5e83a"/></linearGradient><linearGradient id="jmkspw" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="140" y2="0"><stop offset="0.000" stop-color="#ff4d4d"/><stop offset="0.100" stop-color="#ff7a2e"/><stop offset="0.200" stop-color="#ffb21e"/><stop offset="0.300" stop-color="#e8e23a"/><stop offset="0.400" stop-color="#9bdc3a"/><stop offset="0.500" stop-color="#2fd27a"/><stop offset="0.600" stop-color="#18c4c9"/><stop offset="0.700" stop-color="#3aa8ff"/><stop offset="0.800" stop-color="#7d8cff"/><stop offset="0.900" stop-color="#a07bff"/><stop offset="1.000" stop-color="#d46bff"/></linearGradient><linearGradient id="jmkspb" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="140" y2="0"><stop offset="0.000" stop-color="#ff4d4d" stop-opacity="1"/><stop offset="0.100" stop-color="#ff7a2e" stop-opacity="1"/><stop offset="0.200" stop-color="#ffb21e" stop-opacity="1"/><stop offset="0.300" stop-color="#e8e23a" stop-opacity="1"/><stop offset="0.400" stop-color="#9bdc3a" stop-opacity="1"/><stop offset="0.500" stop-color="#2fd27a" stop-opacity="1"/><stop offset="0.600" stop-color="#18c4c9" stop-opacity="1"/><stop offset="0.700" stop-color="#3aa8ff" stop-opacity="1"/><stop offset="0.800" stop-color="#7d8cff" stop-opacity="1"/><stop offset="0.900" stop-color="#a07bff" stop-opacity="1"/><stop offset="1.000" stop-color="#d46bff" stop-opacity="1"/></linearGradient><linearGradient id="jmg-drm" gradientUnits="userSpaceOnUse" x1="3" y1="3" x2="21" y2="21"><stop offset="0" stop-color="#4d7bff"/><stop offset=".5" stop-color="#a77bff"/><stop offset="1" stop-color="#ff5fd2"/></linearGradient><linearGradient id="jmpg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1ed6b0"/><stop offset=".5" stop-color="#2fd27a"/><stop offset="1" stop-color="#8fd63a"/></linearGradient><linearGradient id="jmsg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff4d8f"/><stop offset=".5" stop-color="#ff4d4d"/><stop offset="1" stop-color="#ff7a2a"/></linearGradient></defs>';document.body.prepend(g)}
/* [removed] progression card: the numeral of the chord now playing lights up;  */
/* seconds menu (rainbow preset): every duration has its own colour (short = hot, long = cool, like the tempo ranges);
   the colour follows the finger and the scroll position live, the chosen value drifts within its colour family,
   and after a choice the seconds number in the time card fades from that colour back to white */
setTimeout(()=>{try{const PAL=['#ff4d4d','#ff7a2e','#ffb21e','#e8e23a','#9bdc3a','#2fd27a','#18c4c9','#3aa8ff','#7d8cff','#a07bff'];
 const mixc=(f)=>{f=Math.max(0,Math.min(1,f))*(PAL.length-1);const i=Math.min(PAL.length-2,Math.floor(f)),t=f-i;const h=x=>[1,3,5].map(k=>parseInt(x.substr(k,2),16));const a=h(PAL[i]),b=h(PAL[i+1]);return'rgb('+a.map((v,k)=>Math.round(v+(b[k]-v)*t)).join(',')+')'};
 const opts=m=>[...m.querySelectorAll('button[role=option]')];
 const isSec=bs=>bs.length&&bs.every(b=>/^\d+ s$/.test(b.getAttribute('aria-label')||''));
 /* the same menu element is reused for BPM, seconds and time signature: decide on every redraw */
 const setup=m=>{const bs=opts(m),sec=isSec(bs);m.classList.toggle('jmsec',!!sec);if(!sec){m.style.removeProperty('--lc');return}
  const n=bs.length;bs.forEach((b,i)=>{if(b.style.getPropertyValue('--oc'))return;b.style.setProperty('--oc',mixc(i/(n-1)));b.style.setProperty('--oc2',mixc(Math.min(1,(i+1.4)/(n-1))))});
  const cur=m.querySelector('button.cur');if(cur&&!m.matches(':hover'))m.style.setProperty('--lc',cur.style.getPropertyValue('--oc'));
  if(m.dataset.jsec)return;m.dataset.jsec=1;
  const lens=b=>{opts(m).forEach(x=>x.classList.toggle('jhv',x===b));m.style.setProperty('--lc',b.style.getPropertyValue('--oc'))};
  m.addEventListener('pointermove',e=>{if(!m.classList.contains('jmsec'))return;const b=e.target.closest&&e.target.closest('button[role=option]');if(b)lens(b)},{passive:true});
  m.addEventListener('pointerleave',()=>{opts(m).forEach(x=>x.classList.remove('jhv'));const c=m.querySelector('button.cur');if(c&&m.classList.contains('jmsec'))m.style.setProperty('--lc',c.style.getPropertyValue('--oc'))});
  m.addEventListener('scroll',()=>requestAnimationFrame(()=>{if(!m.classList.contains('jmsec')||m.scrollHeight<=m.clientHeight+4)return;const r=m.getBoundingClientRect(),y=(r.top+r.bottom)/2;let best=null,bd=1e9;opts(m).forEach(b=>{const q=b.getBoundingClientRect(),d=Math.abs((q.top+q.bottom)/2-y);if(d<bd){bd=d;best=b}});if(best)m.style.setProperty('--lc',best.style.getPropertyValue('--oc'))}),{passive:true});
  m.addEventListener('click',e=>{if(!m.classList.contains('jmsec')||!document.body.classList.contains('jmrainbow'))return;const b=e.target.closest&&e.target.closest('button[role=option]');if(!b)return;const c=b.style.getPropertyValue('--oc'),t=document.querySelector('main .c-time .tsec');if(!t||!c)return;t.style.setProperty('--jsc',c);t.classList.add('jsecc');setTimeout(()=>t.classList.remove('jsecc'),700)},true)};
 /* watches only the picker and the page's colour preset (it used to wake on every class change anywhere, e.g. each key flash) */{const m=document.getElementById('spm');let q=0;const go=()=>{if(q)return;q=1;queueMicrotask(()=>{q=0;if(m)setup(m)})};if(m){new MutationObserver(go).observe(m,{childList:true,attributes:true,attributeFilter:['class','hidden']});setup(m)}new MutationObserver(go).observe(document.body,{attributes:true,attributeFilter:['class']})}}catch(err){console.error('jmsec',err)}},0);
/* lessons (rainbow preset): the four levels take the four mixer gradients (metronome, piano, bass, drums);
   inside a level each folder steps along its gradient, top to bottom, and everything in it uses that colour */
setTimeout(()=>{try{const G=[['#ff3d9a','#ff4d4d','#ff9a1a'],['#4d7bff','#a77bff','#ff5fd2'],['#0a6fbf','#119c8f','#6fd13a'],['#fff04a','#f5c62a','#ff7a1a']];
 const h=x=>[1,3,5].map(k=>parseInt(x.substr(k,2),16)),lerp=(a,b,t)=>'rgb('+h(a).map((v,k)=>Math.round(v+(h(b)[k]-v)*t)).join(',')+')';
 const at=(g,f)=>f<=.5?lerp(g[0],g[1],f*2):lerp(g[1],g[2],(f-.5)*2);
 const paint=()=>{const ob=document.querySelector('#infoov .iob');if(!ob)return;let L=-1,grs=[];const flush=()=>{if(L<0)return;const g=G[L%4];grs.forEach((e,i)=>{const c=at(g,grs.length>1?i/(grs.length-1):.5);if(e.style.getPropertyValue('--jlc')!==c){e.style.setProperty('--jlc',c)}})};
  [...ob.children].forEach(e=>{if(e.tagName==='H3'){flush();L++;grs=[];e.style.setProperty('--jl0',G[L%4][0]);e.style.setProperty('--jl1',G[L%4][1]);e.style.setProperty('--jl2',G[L%4][2]);e.classList.add('jmlvh')}else if(e.classList.contains('jmgrp'))grs.push(e)});flush()};
 let ovw=null,q=0;const hook=()=>{const ov=document.getElementById('infoov');if(ov&&ov!==ovw){ovw=ov;new MutationObserver(()=>{if(!q){q=1;requestAnimationFrame(()=>{q=0;paint()})}}).observe(ov,{childList:true,subtree:true});paint()}};
 new MutationObserver(hook).observe(document.body,{childList:true});hook()}catch(err){console.error('jmlvc',err)}},0);
/* voicing card: the 7/3 button lives in the card's top-right corner */
setTimeout(()=>{try{const n=document.querySelector('#cw .cwnum'),vc=document.querySelector('main .c-voicing');if(n&&vc){n.classList.add('jm73');vc.append(n)}}catch(err){console.error('jm73',err)}},0);
/* ---------- settings panel: no top row; a close X sits at the left of each tab's first header, the title is centred ---------- */
setTimeout(()=>{try{const shc=document.querySelector('#sett .shc');if(!shc)return;shc.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const HD=['#rtc .rth','#vvis','#pm .pmh','#jmprog > .gh'];
  ['#jmprog > .gh','#pm .pmh','#vvis','#tower'].forEach(sel=>{const h=document.querySelector(sel);if(h&&!h.querySelector('.jmx')){const x=document.createElement('button');x.type='button';x.className='rs jmx';x.setAttribute('aria-label','Close');x.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';x.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();shc.click()});h.prepend(x)}});
  {const w=document.getElementById('jmprog');if(w){w.classList.add('cmp');const g=w.querySelector('.pgg');const first=g&&[...g.querySelectorAll('.pgo')].find(b=>b.dataset.p!=='none'&&!/^[\u266d\u266f]?[ivIV]/.test(b.textContent));if(first&&!g.querySelector('.pgsep')){const d=document.createElement('div');d.className='pgsep';first.before(d)}
    /* slide over the choices: the pill follows the finger, the progression is chosen on release (tap still works as before) */
    if(g&&!g.dataset.slide){g.dataset.slide=1;let dn=null,eat=false;const at=e=>{const el=document.elementFromPoint(e.clientX,e.clientY);const b=el&&el.closest&&el.closest('.pgo');return b&&g.contains(b)?b:null};
      const show=b=>g.querySelectorAll('.pgo').forEach(x=>x.classList.toggle('on',x===b));
      g.addEventListener('pointerdown',e=>{if(e.button>0)return;dn={x:e.clientX,y:e.clientY,mv:false,prev:g.querySelector('.pgo.on'),last:at(e)}});
      g.addEventListener('pointermove',e=>{if(!dn)return;if(!dn.mv&&Math.hypot(e.clientX-dn.x,e.clientY-dn.y)<6)return;if(!dn.mv){try{g.setPointerCapture(e.pointerId)}catch(_){}}dn.mv=true;g.classList.add('sliding');const b=at(e);if(b&&b!==dn.last){dn.last=b;show(b)}});
      const end=e=>{if(!dn)return;const d=dn;dn=null;g.classList.remove('sliding');if(!d.mv)return;eat=true;setTimeout(()=>eat=false,80);const b=e.type==='pointerup'?at(e)||d.last:null;if(b){b.dispatchEvent(new MouseEvent('click',{bubbles:true}))}else show(d.prev)};
      g.addEventListener('pointerup',end);g.addEventListener('pointercancel',end);
      g.addEventListener('click',e=>{if(eat&&e.isTrusted){e.stopPropagation();e.preventDefault()}},true)}}}
  HD.forEach(sel=>{const h=document.querySelector(sel);if(!h)return;const x=document.createElement('button');x.type='button';x.className='rs jmx';x.setAttribute('aria-label','Close');
    x.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    h.classList.add('jmxh')})}catch(err){console.error('jmx',err)}},0);

})();;

/* voicing / notes card: settings button in the top-right corner opens the voicings tab (voicing choice only) */
setTimeout(()=>{try{const c=document.querySelector('main .c-voicing');if(!c||c.querySelector('.jmvst'))return;const b=document.createElement('button');b.type='button';b.className='ic st jmvst';b.setAttribute('aria-label','Voicing settings');
 b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 5H5.6M10.4 5H21M3 12H13.6M18.4 12H21M3 19H7.1M11.9 19H21"/><circle cx="8" cy="5" r="2.4"/><circle cx="16" cy="12" r="2.4"/><circle cx="9.5" cy="19" r="2.4"/></svg>';
 b.addEventListener('click',e=>{e.stopPropagation();b.classList.remove('flash');void b.offsetWidth;b.classList.add('flash');{const D={simple:'Chord as spelled',block:'Close position',guide:'3rds and 7ths',shell:'Root, 3rd and 7th',rlA:'Left hand, no root',drop2:'Spread, 2nd voice down',drop3:'Spread, 3rd voice down',drop24:'Spread, two voices down',quartal:'Stacked 4ths',sowhat:'Bill Evans, modal',kb:'Two-hand minor 11',ust:'Shell plus triad'};document.querySelectorAll('#vmx .vmi').forEach(x=>{if(D[x.dataset.v]&&!x.dataset.d)x.dataset.d=D[x.dataset.v];if(!x.querySelector(':scope > .vml')){const w=document.createElement('span');w.className='vml';while(x.firstChild)w.append(x.firstChild);x.append(w)}})}{const vx=document.querySelector('#vmx > .jmx'),vv=document.getElementById('vvis'),vm=document.getElementById('vmx');if(vx&&vv)vv.prepend(vx);if(vv&&vm&&vv.compareDocumentPosition(vm)&Node.DOCUMENT_POSITION_PRECEDING)vm.before(vv)}openSett('voicing');setTimeout(()=>{if(window.jmDispPaint)jmDispPaint();try{const cur=document.querySelector('#vmx .vmi.cur')||document.querySelector('#vmx .vmi');if(cur&&window.vuiNow)vuiNow()}catch(_){}},60)});c.append(b)}catch(err){console.error('jmvst',err)}},120);

/* [removed] progressions are written without dashes: a dash between two roman  */
/* chord tab: the manual button in Chord types is a book (like the progression tab) */
setTimeout(()=>{try{const q=document.querySelector('#xwh .jmq');if(q&&!q.dataset.book){q.dataset.book=1;q.classList.add('jmbook');q.setAttribute('aria-label','Learn about chord types');q.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.5C10.3 5.2 7.9 4.6 4 4.8v13.4c3.9-.2 6.3.4 8 1.7 1.7-1.3 4.1-1.9 8-1.7V4.8c-3.9-.2-6.3.4-8 1.7z"/><path d="M12 6.5v13.4"/></svg>';q.onclick=null;q.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();openInfo('Chord types')},true);const tw=document.getElementById('tower');if(tw)tw.append(q)}}catch(err){console.error('jmbook',err)}},700);

/* notes card settings: the function-label (7/3) and double-accidental switches live in its tab, not on the card */
setTimeout(()=>{try{const p1=document.getElementById('p1');if(!p1||document.getElementById('jmdisp'))return;const box=document.createElement('div');box.id='jmdisp';box.className='cmp';
 box.innerHTML='<div class="dh"><b>Display</b></div>'+
  '<button type="button" class="jdt" data-t="fnum" role="switch"><span class="dn">Function labels</span><span class="dd">On the staff</span><i class="sw"></i></button>'+
  '<button type="button" class="jdt" data-t="ksig" role="switch"><span class="dn">Key signature</span><span class="dd">After the clef</span><i class="sw"></i></button>'+
  '<button type="button" class="jdt" data-t="dbl" role="switch"><span class="dn">Double accidentals</span><span class="dd">Show ♭♭ and ×</span><i class="sw"></i></button>';
 p1.append(box);
 const on={ksig:()=>document.body.classList.contains('jmksig'),fnum:()=>{const i=document.getElementById('fnum');return !!(i&&i.checked)},dbl:()=>{const d=document.querySelector('main .c-voicing .jmdbl');return !!(d&&d.getAttribute('aria-pressed')==='true')}};
 const paint=()=>box.querySelectorAll('.jdt').forEach(b=>{const v=on[b.dataset.t]();b.classList.toggle('on',v);b.setAttribute('aria-checked',String(v))});
 box.addEventListener('click',e=>{const b=e.target.closest('.jdt');if(!b)return;if(b.dataset.t==='ksig'){if(window.jmKsigSet)jmKsigSet(!document.body.classList.contains('jmksig'))}else if(b.dataset.t==='fnum'){const i=document.getElementById('fnum');if(i)i.click()}else{const d=document.querySelector('main .c-voicing .jmdbl');if(d)d.click()}setTimeout(paint,40)});
 const st=document.getElementById('sett');if(st)new MutationObserver(()=>{if(!st.hidden)paint()}).observe(st,{attributes:true,attributeFilter:['hidden']});paint();window.jmDispPaint=paint}catch(err){console.error('jmdisp',err)}},800);

/* Chord types: the reset button sits on the right, just above the line over the alterations */
setTimeout(()=>{try{const x=document.getElementById('xwh'),r=x&&x.querySelector('.xrs'),al=x&&[...x.querySelectorAll('.xgr.xalt')].find(e=>parseFloat(getComputedStyle(e).borderTopWidth)>0)||(x&&[...x.querySelectorAll('.xgr.xalt')].pop());if(r&&al&&r.parentElement!==al){al.classList.add('jmline');al.append(r)}}catch(err){console.error('jmxrs',err)}},750);

/* ---------- keyboard card: settings (key labels, two hand colours with a colour per hand) ---------- */
setTimeout(()=>{try{const card=document.querySelector('main .c-kbd'),wrap=card&&card.querySelector('.jmkb');if(!card||!wrap||document.querySelector('.jmkst'))return;
 const LS=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:v}catch(_){return d}},SS=(k,v)=>{try{localStorage.setItem(k,v)}catch(_){}};
 const SW=['#13abb0','#0b6f78','#3aa8ff','#7d8cff','#a07bff','#ff5fa8','#ff8a2a','#f5c62a','#2fd27a'];
 const S={lab:'none',/* key labels setting removed: keys are never labelled */col:LS('jm-khc','1')!=='0',dot:LS('jm-khd','0')==='1',two:false,rh:'var(--jhl2)',lh:'var(--jhl4)'};/* one colour for all lit keys */
 /* which hand plays each note (treble staff = right, bass staff = left) and its degree, read from the staff */
 const info=()=>{const M=new Map(),sv=document.getElementById('svg');const ns=window.CHN||[];if(!sv||!ns.length)return M;
  let thr=Infinity;if(!document.body.classList.contains('jmsimple')){const ys=[...new Set([...sv.querySelectorAll('line.l')].map(l=>+l.getAttribute('y1')))].sort((a,b)=>a-b);let g=0;for(let i=1;i<ys.length;i++)if(ys[i]-ys[i-1]>g){g=ys[i]-ys[i-1];thr=(ys[i]+ys[i-1])/2}if(g<30)thr=Infinity}
  const dl=[...sv.querySelectorAll('text.dl')].map(t=>({y:+t.getAttribute('y'),t:t.textContent.trim()}));
  ns.forEach(n=>{const d=dl.find(t=>Math.abs(t.y-(n.y+5))<3);M.set(n.m+12,{h:n.y>thr?'L':'R',d:d?(d.t==='1'?'R':d.t):''})});return M};
 const SH=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'],FL=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];
 const sharpKey=()=>{const t=(document.querySelector('main .c-key .val')||{}).textContent||'';return /♯/.test(t)||/^(G|D|A|E|B) major|^(E|B) minor/.test(t.trim())};
 /* note names spelled from the chord: root letter + the degree's letter step, then the accidental that makes the pitch */
 const spell=(m,d)=>{try{if(!d)return'';const sy=(document.getElementById('sym')||{}).textContent||'';const L='CDEFGAB',NAT=[0,2,4,5,7,9,11];const ri=L.indexOf(sy.trim()[0]);if(ri<0)return'';const n=d==='R'?1:parseInt(d.replace(/[^0-9]/g,''),10);const ST={1:0,2:1,3:2,4:3,5:4,6:5,7:6,9:1,11:3,13:5};if(!(n in ST))return'';const li=(ri+ST[n])%7,pc=((m%12)+12)%12,df=((pc-NAT[li])%12+12)%12;const A={0:'',1:'♯',2:'𝄪',11:'♭',10:'𝄫'};if(!(df in A))return'';return L[li]+A[df]}catch(_){return''}};
 let busy=0;const apply=()=>{if(busy)return;busy=1;try{document.body.classList.toggle('jmklab',S.lab!=='none');const M=info(),names=sharpKey()?SH:FL;
  wrap.querySelectorAll('rect[data-m]').forEach(r=>{const lit=r.classList.contains('on');if(!lit){r.style.removeProperty('fill');return}const i=M.get(+r.dataset.m);const c=!S.col?(r.classList.contains('kb')?'#2b2b2b':'#f2f2f2'):S.two&&i&&i.h==='L'?S.lh:S.rh;r.style.setProperty('fill',r.classList.contains('kwl')||r.classList.contains('kbl')?'color-mix(in srgb,'+c+' 58%,#000)':c,'important')});
  /* dot highlight: a dot near the front of each lit key (dark on white keys, white on black keys); fades with its key */
  {const sv=wrap.querySelector('svg');if(sv){sv.querySelectorAll('.kdot').forEach(d=>d.remove());if(S.dot){const NS='http://www.w3.org/2000/svg',K=(40/140)/((window.JM_KA||3.15)/14);/* keeps the dots round whatever the keyboard's proportions */
   sv.querySelectorAll('rect.kw.on[data-m],rect.kb.on[data-m]').forEach(r=>{const bk=r.classList.contains('kb'),x=+r.getAttribute('x'),w=+r.getAttribute('width'),h=+r.getAttribute('height'),rr=bk?1.05:1.3;
    const e=document.createElementNS(NS,'ellipse');e.setAttribute('cx',x+w/2);e.setAttribute('cy',bk?h*.76:h*.84);e.setAttribute('rx',rr);e.setAttribute('ry',rr*K);e.setAttribute('fill',bk?'#fff':'#1d1d1d');
    const g=r.closest('.kfade');let n=e;if(g){n=document.createElementNS(NS,'g');n.setAttribute('class',g.getAttribute('class'));n.append(e)}n.classList.add('kdot');sv.append(n)})}}}
  let ov=wrap.querySelector('.jmkl');if(ov)ov.remove();
  if(S.lab!=='none'){ov=document.createElement('div');ov.className='jmkl';const sv=wrap.querySelector('svg'),vb=sv?(sv.getAttribute('viewBox')||'0 0 140 40').split(' ').map(Number):[0,0,140,40];
   const seen=new Set();wrap.querySelectorAll('rect.kw.on[data-m],rect.kb.on[data-m]').forEach(r=>{if(r.closest('.kfade.out'))return;if(seen.has(r.dataset.m))return;seen.add(r.dataset.m);const m=+r.dataset.m,x=+r.getAttribute('x'),w=+r.getAttribute('width'),h=+r.getAttribute('height');const i=M.get(m);const t=S.lab==='deg'?(i&&i.d)||'':spell(m,i&&i.d)||names[((m%12)+12)%12];if(!t)return;
    const s=document.createElement('span');s.textContent=t;s.className=r.classList.contains('kb')?'b':'w';s.style.left=((x+w/2)/vb[2]*100)+'%';ov.append(s)});wrap.append(ov)}
 }finally{busy=0}};
 new MutationObserver(ms=>{if(busy)return;if(ms.some(m=>[...m.addedNodes].some(n=>n.nodeName==='svg'||n.nodeName==='SVG')))requestAnimationFrame(apply)}).observe(wrap,{childList:true});
 /* settings button, right of the keyboard */
 const b=document.createElement('button');b.type='button';b.className='ic st jmkst';b.setAttribute('aria-label','Keyboard settings');b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 5H5.6M10.4 5H21M3 12H13.6M18.4 12H21M3 19H7.1M11.9 19H21"/><circle cx="8" cy="5" r="2.4"/><circle cx="16" cy="12" r="2.4"/><circle cx="9.5" cy="19" r="2.4"/></svg>';
 const spk=card.querySelector('.jmspk');if(spk)spk.after(b);else card.append(b);
 /* the page inside the settings sheet */
 const shb=document.querySelector('#sett .shb');const pg=document.createElement('div');pg.id='jmkset';
 const sw=(k)=>'<div class="ksw" data-k="'+k+'">'+SW.map(c=>'<button type="button" class="kc" data-c="'+c+'" style="--c:'+c+'" aria-label="'+c+'"></button>').join('')+'</div>';
 pg.innerHTML='<div class="cmp kcard khl"><button type="button" class="rs jmx kx" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="dh"><b>Highlight</b></div>'+[['col','Colour','Keys light up'],['dot','Dots','Dot per key']].map(([v,n,d])=>'<button type="button" class="jdt" data-h="'+v+'" role="switch"><span class="dn">'+n+'</span><span class="dd">'+d+'</span><span class="sw"></span></button>').join('')+'</div>'+
  '';
 if(shb)shb.append(pg);
 const ui=()=>{pg.querySelectorAll('.krow').forEach(r=>r.classList.toggle('cur',r.dataset.l===S.lab));
  pg.querySelectorAll('.jdt[data-h]').forEach(r=>{r.classList.toggle('on',!!S[r.dataset.h]);r.setAttribute('aria-checked',String(!!S[r.dataset.h]))});
  pg.querySelectorAll('.ksw').forEach(w=>w.querySelectorAll('.kc').forEach(c=>c.classList.toggle('on',c.dataset.c===S[w.dataset.k])))};
 pg.addEventListener('click',e=>{const t=e.target;const x=t.closest('.kx');if(x){const c=[...document.querySelectorAll('#sett .jmx')].find(z=>z!==x);if(c)c.click();return}
  const r=t.closest('.krow');if(r){S.lab=r.dataset.l;SS('jm-kbl',S.lab)}
  const hl=t.closest('.jdt[data-h]');if(hl){const k=hl.dataset.h,o=k==='col'?'dot':'col';S[k]=!S[k];if(!S[k]&&!S[o])S[o]=true;/* keys must always show something */SS('jm-khc',S.col?'1':'0');SS('jm-khd',S.dot?'1':'0')}
  if(t.closest('.k2h')){S.two=!S.two;SS('jm-k2h',S.two?'1':'0')}
  const c=t.closest('.kc');if(c){const k=c.closest('.ksw').dataset.k;S[k]=c.dataset.c;SS(k==='rh'?'jm-krh':'jm-klh',S[k])}
  ui();apply()});
 b.addEventListener('click',e=>{e.stopPropagation();b.classList.remove('flash');void b.offsetWidth;b.classList.add('flash');openSett('kbd');ui()});
 ui();apply();window.jmKbApply=apply}catch(err){console.error('jmkset',err)}},300);

/* settings polish: every remaining "?" becomes the book icon; the key tab gets its close button inside its first card */
setTimeout(()=>{try{const BOOK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.5C10.3 5.2 7.9 4.6 4 4.8v13.4c3.9-.2 6.3.4 8 1.7 1.7-1.3 4.1-1.9 8-1.7V4.8c-3.9-.2-6.3.4-8 1.7z"/><path d="M12 6.5v13.4"/></svg>';
 const conv=()=>document.querySelectorAll('#sett button.jmq').forEach(b=>{if(b.dataset.book)return;if((b.textContent||'').trim()!=='?')return;b.dataset.book=1;b.classList.add('jmbook');b.innerHTML=BOOK});conv();const st=document.getElementById('sett');if(st)new MutationObserver(conv).observe(st,{childList:true,subtree:true});
 const hd=document.querySelector('#p3 > .gh.gr');if(hd&&!hd.querySelector('.jmkeyx')){const x=document.createElement('button');x.type='button';x.className='rs jmkeyx';x.setAttribute('aria-label','Close');x.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';x.onclick=e=>{e.preventDefault();e.stopPropagation();const c=document.querySelector('#sett .shc');if(c)c.click()};hd.prepend(x)}
}catch(err){console.error('jmpolish',err)}},900);



/* Modes tab: the card fills the page (header in place), the list is 90% of the space below the header, centred in it; the 17 rows share that height, and the text grows as large as the narrowest row allows */
setTimeout(()=>{try{const pm=document.getElementById('pm'),st=document.getElementById('sett');if(!pm||!st)return;let busy=false;
  const lay=()=>{if(busy)return;const box=pm.querySelector('.pmrp');if(!box||document.body.dataset.sopen!=='mode'||!pm.offsetHeight)return;busy=true;try{
    pm.classList.add('jmpmfill');const z=(st.getBoundingClientRect().height/st.offsetHeight)||1;pm.style.setProperty('margin-top','4px','important');const top=(pm.getBoundingClientRect().top-st.getBoundingClientRect().top)/z;pm.style.setProperty('height',Math.max(300,st.clientHeight-top-12)+'px','important');pm.querySelectorAll('.pmh .jmx,.pmh .pmq,.pmh .rs:not(.jmx)').forEach(b=>b.style.removeProperty('top'));box.style.removeProperty('margin');box.style.setProperty('flex','1 1 auto','important');const bh=box.getBoundingClientRect().height/z,bh2=Math.round(bh*.9);box.style.setProperty('flex','0 0 '+bh2+'px','important');box.style.setProperty('margin',Math.floor((bh-bh2)/2)+'px 0 0','important');
    const rows=[...box.querySelectorAll('.pmrr')],ls=[...box.querySelectorAll('.pmrl')];
    const set=(kn,kc)=>{pm.style.setProperty('--pmk',kc);const nf=12.5*kn;ls.forEach(l=>l.style.setProperty('font-size',nf.toFixed(2)+'px','important'));const nw=Math.max(...ls.map(l=>{const r=document.createRange();r.selectNodeContents(l);return r.getBoundingClientRect().width/z}));pm.style.setProperty('--pmw',Math.ceil(nw+12)+'px')};
    const ok=()=>{const rh=rows[0].getBoundingClientRect().height;return rows.every(r=>{const rr=r.getBoundingClientRect();if(r.scrollWidth>r.clientWidth+.5)return false;for(const b of r.querySelectorAll('.pms')){const br=b.getBoundingClientRect();if(br.right>rr.right-2||br.height>rh*.92)return false}const l=r.querySelector('.pmrl');return l.scrollWidth<=l.clientWidth+.5&&l.getBoundingClientRect().height<=rh*.62})};
    const best=(f,lo,hi)=>{f(lo);if(!ok())return null;for(let i=0;i<12;i++){const m=(lo+hi)/2;f(m);if(ok())lo=m;else hi=m}return lo};
    /* everything grows together first; then the mode names take whatever width is left */
    let kc=best(k=>set(k,k),1,3);if(kc==null)kc=1;let kn=best(k=>set(k,kc),kc,3);if(kn==null)kn=kc;set(kn,kc);
    const sh=st.querySelector('.shb'),ov=sh?sh.scrollHeight-sh.clientHeight:0;if(ov>0){pm.style.setProperty('height',(parseFloat(pm.style.height)-ov)+'px','important');let k2=best(k=>set(k,kc),Math.min(1,kn),kn);set(k2==null?1:k2,kc)}}finally{busy=false}/* the card then hugs its last row straight away, in the same frame */try{if(window.jmPmHug)jmPmHug()}catch(_){}};
  window.jmPmFit=lay;const go=()=>requestAnimationFrame(()=>requestAnimationFrame(lay));
  /* laid out in the same moment the page opens (before it is drawn), then checked once more */new MutationObserver(()=>{queueMicrotask(lay);go()}).observe(document.body,{attributes:true,attributeFilter:['data-sopen','class']});addEventListener('resize',go);const box=pm.querySelector('.pmrp');if(box)new ResizeObserver(()=>lay()).observe(box);go()}catch(err){console.error('jmpm',err)}},50);

/* roots forced by a lesson are not kept for the next launch (they greyed out the key wheel); roots the user picks by hand are kept */
setTimeout(()=>{try{const rt=document.getElementById('rtc');if(!rt)return;rt.addEventListener('click',e=>{if(!window.__jmLR&&e.target.closest('.rtb'))try{localStorage.removeItem('jm-roots-les')}catch(_){}},true);
  let les=false,mig=false;try{les=localStorage.getItem('jm-roots-les')==='1';mig=localStorage.getItem('jm-roots-mig1')!=='1';localStorage.setItem('jm-roots-mig1','1')}catch(_){}
  if((les||mig)&&window.ROOTS&&ROOTS.size){window.__jmLR=1;try{rt.querySelectorAll('.rtb.on').forEach(b=>b.click())}finally{window.__jmLR=0}document.body.classList.remove('fcon');try{localStorage.removeItem('jm-roots-les')}catch(_){}}}catch(err){console.error('jmroots',err)}},0);

/* [removed] detailed view: the voicing name is plain text (no sliding wheel),  */
/* the chosen octave of a voicing (from the planner) is used when that chord is shown and played */
{const d0=window.disp;if(typeof d0==='function')window.disp=function(it){try{window.JM_VOCT=it&&it.oct||0;window.JM_VOCTV=it&&it.v;window.JM_VOCTC=it&&it.c}catch(_){}return d0.apply(this,arguments)}}

/* [removed] Chords tab: a short note under Force chord about which notes a cho */
/* mode card keyboard: same flat-tile look as the bottom keyboard (separate rounded keys, black keys in a card-coloured outline); dots and highlight system unchanged */
setTimeout(()=>{try{const card=document.querySelector('main .c-mode');if(!card)return;const NS='http://www.w3.org/2000/svg';
 const flat=()=>{const kb=card.querySelector('#kb');if(!kb)return;const r0=kb.querySelector('rect[data-m]');if(!r0||r0.dataset.f)return;const G=5;
  kb.querySelectorAll('rect[data-m]').forEach(r=>{r.dataset.f='1';const h=+r.getAttribute('height'),x=+r.getAttribute('x'),w=+r.getAttribute('width');r.removeAttribute('stroke');r.removeAttribute('stroke-width');
   if(h>60){r.setAttribute('x',x+G/2);r.setAttribute('width',w-G);r.setAttribute('rx','6');if(r.getAttribute('fill')==='#fff')r.setAttribute('fill','#f2f2f2')}
   else{const o=2.6,gp=document.createElementNS(NS,'rect');gp.setAttribute('class','kgap');gp.setAttribute('x',x-o);gp.setAttribute('y',+r.getAttribute('y')-2);gp.setAttribute('width',w+2*o);gp.setAttribute('height',h+2+o);gp.setAttribute('rx','6');r.before(gp);r.setAttribute('rx','4.5');if(r.getAttribute('fill')==='#111')r.setAttribute('fill','#2b2b2b')}})};
 new MutationObserver(()=>flat()).observe(card,{childList:true,subtree:true});flat()}catch(e){console.error('jmmodekb',e)}},0);


/* lessons always open with every folder closed (the chosen lesson stays marked) */
document.addEventListener('click',e=>{if(!e.target.closest||!e.target.closest('.jmlearn'))return;const sh=()=>{const o=document.getElementById('infoov');if(!o||!o.classList.contains('jmlesov'))return false;o.querySelectorAll('.jmgrp.open').forEach(g=>{g.classList.remove('open');if(g._anim){try{g._anim.cancel()}catch(_){}g._anim=null}});try{localStorage.setItem('jm-lopen','{}')}catch(_){}o.scrollTop=0;return true};
 let n=0;const t=()=>{if(sh()||++n>10)return;setTimeout(t,30)};setTimeout(t,0)},true);

/* "Outside the key": two-line labels in the Modes-list style (small grey word over a bold one) */
setTimeout(()=>{try{const R=n=>'<span class="rnd">'+n+'</span>',L={sec:['Secondary','V'+R(7)],rel:['Related','ii'],bor:['Borrowed','Chords'],tri:['Tritone','Subs'],dim:['Passing','°'+R(7)],blu:['Blues','I'+R(7)+' · IV'+R(7)]};
 document.querySelectorAll('#jmout .ob[data-k]').forEach(b=>{const l=L[b.dataset.k];if(!l||b.dataset.two)return;b.dataset.two=1;b.setAttribute('aria-label',b.textContent.trim());b.innerHTML='<small>'+l[0]+'</small><b>'+l[1]+'</b>'})}catch(e){console.error('jmout2',e)}},400);

/* bottom keyboard is playable: tap or slide across it; only the lit keys of the current chord sound */
setTimeout(()=>{try{const card=document.querySelector('main#app > .c-kbd'),wrap=card&&card.querySelector('.jmkb');if(!wrap)return;wrap.style.touchAction='none';
 let d=null;const litAt=(x,y)=>{const els=document.elementsFromPoint(x,y);for(const e of els){if(!wrap.contains(e))continue;const r=e.closest&&e.closest('rect[data-m]');if(!r)continue;const m=r.dataset.m;const lit=[...wrap.querySelectorAll('rect.on[data-m="'+m+'"]')].some(k=>!k.closest('.kfade.out'));return lit?r:null}return null};
 const press=r=>{const m=+r.dataset.m;const a=window.ctx&&ctx();if(!a)return;try{if(a.state==='suspended')a.resume()}catch(_){}window.tone1(a,m,a.currentTime+.01,.34);
  try{const n=(window.CHN||[]).find(q=>q.m===m),sv=document.getElementById('svg');if(n&&sv&&window.flashN)flashN(sv,n)}catch(_){}
  wrap.querySelectorAll('rect[data-m="'+m+'"]').forEach(k=>{k.classList.remove('kprs');void k.getBBox();k.classList.add('kprs');setTimeout(()=>k.classList.remove('kprs'),180)})};
 wrap.addEventListener('pointerdown',e=>{if(e.button>0)return;const r=litAt(e.clientX,e.clientY);d={last:r?r.dataset.m:null};try{wrap.setPointerCapture(e.pointerId)}catch(_){}if(r){e.preventDefault();press(r)}});
 wrap.addEventListener('pointermove',e=>{if(!d)return;const r=litAt(e.clientX,e.clientY),m=r?r.dataset.m:null;if(m!==d.last){d.last=m;if(r)press(r)}});
 const up=()=>{d=null};wrap.addEventListener('pointerup',up);wrap.addEventListener('pointercancel',up)}catch(e){console.error('jmkbplay',e)}},500);

/* lessons: the current level title sticks under the top bar — Level 1 sits still from the very start; the next level's title pushes it up and takes its place */
{let stk=null,curH=null;const PROPS=['font','font-family','font-size','font-weight','letter-spacing','text-transform','text-align','line-height','background-image','-webkit-background-clip','background-clip','-webkit-text-fill-color','color','padding','text-shadow'];
 const upd=()=>{const o=document.getElementById('infoov');if(!o||!o.classList.contains('jmlesov'))return;const iob=o.querySelector('.iob'),iot=o.querySelector('.iot');if(!iob)return;
  if(!stk||!o.contains(stk)){stk=document.createElement('div');stk.className='jmstk';stk.innerHTML='<div class="jmstkb"><div class="jmpill"><h3></h3></div></div>';iob.prepend(stk);curH=null}
  const HS=[...iob.querySelectorAll(':scope > h3.jmlvh')];if(!HS.length)return;const top=iot?iot.getBoundingClientRect().bottom:o.getBoundingClientRect().top,pad=parseFloat(getComputedStyle(iob).paddingTop)||0;
  stk.style.top=((iot?iot.offsetHeight:0)+pad)+'px';
  const ms=h=>{const c=getComputedStyle(h);return[parseFloat(c.marginTop)||0,parseFloat(c.marginBottom)||0]};
  const mt0=ms(HS[0])[0],pinT=top+pad+mt0;/* every level pins where Level 1 sits */
  let ci=0;HS.forEach((h,i)=>{if(h.getBoundingClientRect().top<=pinT+.5)ci=i});
  const box=stk.firstChild,pill=box.firstChild,h3=pill.firstChild,H=HS[ci],[,mb]=ms(H),mt=mt0,hr=H.getBoundingClientRect(),body=mt+hr.height+mb;
  if(curH!==H){curH=H;const c=getComputedStyle(H);h3.textContent=H.textContent;h3.style.cssText='';PROPS.forEach(p=>h3.style.setProperty(p,c.getPropertyValue(p)));['--jl0','--jl1','--jl2'].forEach(v=>h3.style.setProperty(v,H.style.getPropertyValue(v)));h3.style.setProperty('margin','0','important');pill.style.marginTop=Math.max(0,mt-7)+'px';pill.style.boxSizing='border-box';pill.style.padding='0';pill.style.width=(H.getBoundingClientRect().width+48)+'px';pill.style.height=(H.getBoundingClientRect().height+14)+'px'}
  box.style.top=(-pad-3)+'px';box.style.paddingTop=(pad+3)+'px';box.style.height=(pad+3+mt+hr.height+8)+'px';/* solid only down to the pill; the fade continues below */
  let off=0;const N=HS[ci+1];if(N){off=Math.min(0,(N.getBoundingClientRect().top-7)-(pinT+hr.height+7)-10)}
  box.style.transform='translateY('+off+'px)';box.style.visibility='visible';HS.forEach((h,i)=>h.style.visibility=i===ci?'hidden':'');box.style.setProperty('--fdo',String(Math.min(1,o.scrollTop/24)));/* the pinned copy stands in for the real title, so it never shows twice */box.classList.toggle('sc',o.scrollTop>2)};
 document.addEventListener('scroll',e=>{if(e.target&&e.target.id==='infoov')upd()},true);
 new MutationObserver(()=>{const o=document.getElementById('infoov');if(o&&o.classList.contains('jmlesov'))requestAnimationFrame(upd)}).observe(document.body,{childList:true,subtree:false,attributes:true,attributeFilter:['class']});
 addEventListener('resize',()=>requestAnimationFrame(upd))}

/* Compressed: one settings place — a tab bar under the settings page switches between every card's settings (Key, Progressions, Chords, Modes, Voicings, Keyboard) */
setTimeout(()=>{try{const TABS=[['key','Key'],['chord','Chords'],['mode','Modes']];/* Compressed: no progressions, no voicings *//* keyboard settings stay on the keyboard card's own button */
 const bar=document.createElement('nav');bar.id='jmstabs';bar.setAttribute('aria-label','Settings pages');bar.hidden=true;
 bar.innerHTML=TABS.map(([c,n])=>'<button type="button" data-c="'+c+'">'+n+'</button>').join('');document.body.appendChild(bar);
 const open=()=>{const s=document.getElementById('sett');return !!s&&!s.hidden&&getComputedStyle(s).display!=='none'};
 let was=false;const paint=()=>{const on=open()&&TABS.some(t=>t[0]===document.body.dataset.sopen);bar.hidden=!on;document.body.classList.toggle('jmstb',on);if(on!==was){was=on;window.dispatchEvent(new Event('resize'))}/* pages re-fit to the shorter panel */if(!on)return;const cur=document.body.dataset.sopen||'';bar.querySelectorAll('button').forEach(b=>{const a=b.dataset.c===cur;b.classList.toggle('on',a);b.setAttribute('aria-current',a?'page':'false')})};
 bar.addEventListener('click',e=>{const b=e.target.closest('button[data-c]');if(!b||b.dataset.c===document.body.dataset.sopen)return;
  window.openSett(b.dataset.c);setTimeout(()=>{paint();window.dispatchEvent(new Event('resize'))},30)});
 const mo=new MutationObserver(()=>requestAnimationFrame(paint));const s=document.getElementById('sett');if(s)mo.observe(s,{attributes:true,attributeFilter:['hidden','style','class']});
 new MutationObserver(()=>paint()/* same moment as the page opens, so the page is sized with the tab bar already in place */).observe(document.body,{attributes:true,attributeFilter:['data-sopen']});paint()}catch(e){console.error('jmstabs',e)}},600);


/* Compressed: progressions and voicings are switched off for good — always plain chords, simple voicing */
setTimeout(()=>{try{const off=()=>{try{if(window.jmProgSet)window.jmProgSet('none',true)}catch(_){}
  const r=document.querySelector('.vr[value=simple]');if(r&&!r.checked){r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}))}};off();setTimeout(off,400)}catch(e){console.error('jmnoprog',e)}},900);

/* Compressed: the header switch (where Simple/Detailed was) now picks Metronome (left) or Seconds (right) */
setTimeout(()=>{try{const sw=document.querySelector('.jmvsw');const mt=document.getElementById('mt'),tc=document.getElementById('ctime'),tcy=tc&&tc.querySelector('.tcy');if(!sw||!mt||!tcy)return;
 const [bm,bc]=sw.querySelectorAll('button');if(!bm||!bc)return;sw.setAttribute('aria-label','Timing');sw.classList.add('jmtsw');
 bm.innerHTML='<svg viewBox="0 0 24 24"><defs><linearGradient id="jmrbw" gradientUnits="userSpaceOnUse" x1="3.5" y1="9" x2="12" y2="17.5"><stop offset="0" stop-color="#ff4d4d"/><stop offset=".25" stop-color="#ffb21e"/><stop offset=".5" stop-color="#2fd27a"/><stop offset=".75" stop-color="#3aa8ff"/><stop offset="1" stop-color="#c06bff"/></linearGradient></defs><path d="M8 21.5L10.3 3h3.4L16 21.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 17.5L3.5 9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="6.8" cy="12.3" r="1.7" fill="currentColor"/></svg>';
 bc.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><defs><linearGradient id="jmrbm" gradientUnits="userSpaceOnUse" x1="12" y1="6.6" x2="12" y2="12"><stop offset="0" stop-color="#ff4d4d"/><stop offset=".25" stop-color="#ffb21e"/><stop offset=".5" stop-color="#2fd27a"/><stop offset=".75" stop-color="#3aa8ff"/><stop offset="1" stop-color="#c06bff"/></linearGradient><linearGradient id="jmrbh" gradientUnits="userSpaceOnUse" x1="15.2" y1="14" x2="12" y2="12"><stop offset="0" stop-color="#ff4d4d"/><stop offset=".25" stop-color="#ffb21e"/><stop offset=".5" stop-color="#2fd27a"/><stop offset=".75" stop-color="#3aa8ff"/><stop offset="1" stop-color="#c06bff"/></linearGradient></defs><circle cx="12" cy="12" r="8.5"/><path class="hh" d="M12 12l3.2 2"/><path class="mh" d="M12 12V6.6"/></svg>';
 bm.setAttribute('aria-label','Metronome');bc.setAttribute('aria-label','Seconds');
 const sync=()=>{const on=mt.checked;sw.dataset.v=on?'simple':'detailed';bm.setAttribute('aria-pressed',String(on));bc.setAttribute('aria-pressed',String(!on))};
 const want=m=>{if(mt.checked!==m)tcy.click();setTimeout(sync,0)};
 bm.onclick=e=>{e.stopPropagation();want(true)};bc.onclick=e=>{e.stopPropagation();want(false)};
 new MutationObserver(sync).observe(tc,{attributes:true,attributeFilter:['class']});mt.addEventListener('change',sync);sync();
 /* same animation as the time card's icon: the metronome swings on every beat, the clock's minute hand turns once per chord */
 new MutationObserver(recs=>{sw.classList.toggle('flip',tcy.classList.contains('flip'));const cm=tcy.querySelector('.mh'),sm=bc.querySelector('.mh');if(!sm)return;
  if(!cm||!cm.classList.contains('spin')){sm.classList.remove('spin');return}
  if(recs.some(r=>r.target===cm)||!sm.classList.contains('spin')){sm.classList.remove('spin');sm.style.animationDuration=cm.style.animationDuration;void sm.getBoundingClientRect();sm.classList.add('spin')}
 }).observe(tcy,{attributes:true,subtree:true,childList:true,attributeFilter:['class','style']})}catch(e){console.error('jmtsw',e)}},700);

/* Compressed: no speaker toggle on the time card, so the click is always on (mute it in the mixer) */
setTimeout(()=>{window.metSnd=true;try{localStorage.setItem('jm-msnd','1')}catch(_){}},800);


/* Compressed: chord card shows the key and the chord's numeral under the symbol, and the mode (name + keys) at the bottom */
setTimeout(()=>{try{const cc=document.querySelector('main .c-chord'),sy=document.getElementById('sym');if(!cc||!sy)return;
 window.JM_CHEX=80;window.JM_CTOP=40;/* no card title now */document.documentElement.style.setProperty('--chex','92px');
 const kl=document.createElement('div');kl.className='jmcx';kl.innerHTML='<span class="jmck"></span><span class="jmcn"></span>';
 const ft=document.createElement('div');ft.className='jmcm';ft.innerHTML='<span class="jmcmn"></span><div class="jmcmk"></div>';cc.append(kl,ft);
 /* the key line sits right under the symbol's letters, whatever the card height */
 const place=()=>{const c=cc.getBoundingClientRect();if(!c.height)return;const z=c.height/cc.offsetHeight||1;const r=document.createRange();r.selectNodeContents(sy);const rs=[...r.getClientRects()].filter(x=>x.width>0&&x.height>0);if(!rs.length)return;
  /* key line in the top row (between the power and settings buttons); the symbol centred between it and the mode row */
  const kb=kl.getBoundingClientRect(),mt=ft.getBoundingClientRect();const t0=parseFloat(sy.dataset.ty||'0');const top=Math.min(...rs.map(x=>x.top)),bot=Math.max(...rs.map(x=>x.bottom));
  /* symbol + mode row kept close together, and the pair centred in the space under the key line */
  const gap=Math.max(6,Math.min(14,(cc.offsetHeight-170)/6)),symH=(bot-top)/z,grpH=symH+gap+ft.offsetHeight,area0=(kb.bottom-c.top)/z,area1=cc.offsetHeight-12;
  /* group sits low: the mode keyboard ends 12px above the card's bottom edge, like the other cards' insets */const spare=area1-area0-grpH,below=spare>40?(spare-40)/2:0;/* on tall screens the leftover is shared above and below */const ftTop=area1-ft.offsetHeight-below;/* the symbol sits exactly midway between the key line and the mode title */const gTop=area0+Math.max(2,(ftTop-area0-symH)/2);const want=(gTop-(top-c.top)/z)+t0;
  sy.dataset.ty=String(want);sy.style.setProperty('translate','0 '+want.toFixed(1)+'px','important');
  ft.style.setProperty('top',ftTop.toFixed(1)+'px','important');ft.style.setProperty('bottom','auto','important')};
 {const ro=new ResizeObserver(()=>requestAnimationFrame(place));ro.observe(cc);ro.observe(sy)}addEventListener('resize',()=>requestAnimationFrame(place));
 const upd=()=>{const kd=document.getElementById('kdk'),rn=sy.querySelector('.rn'),sk=document.querySelector('#sc .sck'),sn=document.querySelector('#sc .scn'),kb=document.getElementById('kb');
  const tx=n=>{if(!n)return'';const c=n.cloneNode(true);c.querySelectorAll('i.sh').forEach(i=>i.replaceWith('♯'));c.querySelectorAll('i.fl').forEach(i=>i.replaceWith('♭'));return c.textContent.replace(/\s+/g,' ').trim()};
  kl.querySelector('.jmck').textContent=(kd&&kd.classList.contains('kdo')&&window.keyName)?String(keyName()||'C major').replace(/b(?=\s|$)/,'♭').replace(/#/,'♯'):tx(kd);kl.querySelector('.jmcn').innerHTML=rn?rn.innerHTML:'';kl.classList.toggle('nonum',!rn||!rn.textContent.trim());
  ft.querySelector('.jmcmn').textContent=tx(sn);/* mode name only, as in the detailed-view Modes card */
  const mk=ft.querySelector('.jmcmk');if(kb){const c=kb.cloneNode(true);c.removeAttribute('id');c.querySelectorAll('.kfl').forEach(x=>x.remove());c.setAttribute('aria-hidden','true');mk.replaceChildren(c)};place()};
 let q=0;const sch=()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;upd()})};
 const isFl=n=>n.nodeType===1&&n.classList&&(n.classList.contains('kfl')||n.classList.contains('kseq'));
 [sy,document.getElementById('kdk'),document.getElementById('sc'),document.getElementById('kbm')].forEach(n=>{if(n)new MutationObserver(ms=>{/* key flashes are mirrored straight into the copy (below), so they don't trigger a full re-copy */if(ms.every(m=>(m.type==='childList'&&[...m.addedNodes,...m.removedNodes].every(isFl))||(m.type==='attributes'&&isFl(m.target))||(m.type==='attributes'&&m.target===sy&&(m.attributeName==='style'||m.attributeName==='data-ty'))))return;/* the symbol's own sizing (style / data-ty on #sym) is not a content change — re-copying on it looped and wiped the key flashes */sch()}).observe(n,{childList:true,subtree:true,characterData:true,attributes:true})});
 {const kf=window.kbFl;if(kf&&!kf.jmMir){const w=function(m){kf.apply(this,arguments);/* the sound goes through the shared output delay, so the key lights when the note is heard */const L=Math.round((window.jmLeadSec?jmLeadSec():0)*1000);if(L>5){setTimeout(()=>mir(m),L);return}mir(m)};const mir=function(m){try{const r=ft.querySelector('.jmcmk rect[data-m="'+m+'"]:not(.kfl)');if(!r)return;const o=document.createElementNS('http://www.w3.org/2000/svg','rect');['x','y','width','height','rx'].forEach(k=>{const v=r.getAttribute(k);if(v!=null)o.setAttribute(k,v)});o.setAttribute('class','kfl kseq');r.after(o);setTimeout(()=>{o.classList.add('kout');setTimeout(()=>o.remove(),160)},300)}catch(_){}};w.jmMir=1;window.kbFl=w}}
 upd();if(window.jmSymFit)window.jmSymFit()}catch(e){console.error('jmchordx',e)}},900);

/* Compressed: while playing, the header switch's metronome needle takes the colour of the beat segment now lit,
   and the clock hands take the colour at the time bar's filling edge (green → yellow → orange, as in the bar) */
setTimeout(()=>{try{const pg=document.getElementById('pgb'),sw=document.querySelector('main#app > .c-top .jmvsw.jmtsw'),mt=document.getElementById('mt');if(!pg||!sw||!mt)return;
 const col=t=>t<=.5?'color-mix(in oklab,#ffe14a '+Math.round(t*200)+'%,#2fd27a)':'color-mix(in oklab,#e8590c '+Math.round((t-.5)*200)+'%,#ffe14a)';
 let last='';const upd=()=>{const is=[...pg.children],n=is.length||1,sf=is.map(e=>parseFloat(e.style.getPropertyValue('--sf'))||0),tot=sf.reduce((a,b)=>a+b,0);
  let c='';if(tot>0){if(mt.checked){const k=Math.max(0,sf.filter(v=>v>=99.9).length-1);c=col((k+.5)/n)}else c=col(Math.min(1,tot/(100*n)))}
  if(c===last)return;last=c;if(c){sw.style.setProperty('--jmnc',c);sw.classList.add('jmlive')}else sw.classList.remove('jmlive')};
 new MutationObserver(upd).observe(pg,{subtree:true,childList:true,attributes:true,attributeFilter:['style']});upd()}catch(_){}},1100);

/* Compressed: lessons fill the page (row height and type scale to the space), and the 13 key folders run through the colour spectrum */
setTimeout(()=>{try{const SP=['#ff4d4d','#ff7a2e','#ffb21e','#e8e23a','#9bdc3a','#2fd27a','#18c4c9','#3aa8ff','#5f86ff','#7d8cff','#a07bff','#d46bff','#ff5fae'];
 let busy=0;const fit=()=>{const ov=document.getElementById('infoov');if(!ov||!ov.classList.contains('jmlesov')||busy)return;const iob=ov.querySelector('.iob');if(!iob)return;
  const gs=[...iob.querySelectorAll(':scope > .jmgrp[data-g^="g0."]')].filter(g=>g.offsetHeight);if(!gs.length)return;busy=1;
  gs.forEach((g,i)=>{const c=SP[Math.round(i*(SP.length-1)/Math.max(1,gs.length-1))];if(g.style.getPropertyValue('--jlc')!==c)g.style.setProperty('--jlc',c)});
  /* the list keeps its place when a key opens: the top space is only worked out while everything is closed */if(!gs.some(g=>g.classList.contains('open'))){iob.style.setProperty('padding-top','0px','important');const set=h=>{ov.style.setProperty('--jmrh',h.toFixed(1)+'px');ov.style.setProperty('--jmfn',Math.max(12,Math.min(21.25,h*.3)).toFixed(1)+'px');ov.style.setProperty('--jmfl',Math.min(37.5,h*.46).toFixed(1)+'px');ov.style.setProperty('--jmfv',Math.min(35,h*.44).toFixed(1)+'px');ov.style.setProperty('--jmsc',Math.min(1.69,h/44).toFixed(3));ov.style.setProperty('--jmgp',Math.max(4.5,Math.min(11.25,h*.19)).toFixed(1)+'px')/* a little more air between the lessons */};
   /* the visible bottom: the smallest of the window, the visual viewport (iOS bars / app banner) and the overlay's own box */const vv=window.visualViewport,visB=()=>Math.min(innerHeight,document.documentElement.clientHeight||1e9,vv?vv.height+vv.offsetTop:1e9);/* measured in layout units inside the overlay (its opening slide can't change the result) and always from the same start, so every fit gives the same answer and nothing shifts afterwards */const L=el=>{let y=0,e=el;while(e&&e!==ov){y+=e.offsetTop;e=e.offsetParent}return y},oT=ov.offsetTop;let cur=44;set(cur);
   for(let k=0;k<12;k++){const cs=getComputedStyle(ov),lg=gs[gs.length-1],lb=L(lg)+lg.offsetHeight,tail=(L(iob)+iob.offsetHeight-lb)+(parseFloat(cs.paddingBottom)||0)+(parseFloat(getComputedStyle(iob).marginBottom)||0),lim=Math.min(visB()-oT,ov.clientHeight)-8;let over=(lb+tail)-lim;const sov=ov.scrollHeight-ov.clientHeight;if(sov>0)over=Math.max(over,sov+2);const h=Math.max(26,Math.min(112,cur-over/gs.length*1.6));if(Math.abs(h-cur)<.3&&ov.style.getPropertyValue('--jmrh'))break;set(h);cur=h}ov.dataset.jmh=String(cur);/* lessons drawn a little under the size that would fill the page */set(cur*.9375);
   /* and the list centred vertically: equal space above the first row and below the last */{const lg=gs[gs.length-1],ft=L(gs[0]),lb=L(lg)+lg.offsetHeight,lim=Math.min(visB()-oT,ov.clientHeight),bot=lim-lb,topG=ft-L(iob),pad=Math.max(0,(bot-topG)/2*.35)/* sits in the upper part of the free space */;iob.style.setProperty('padding-top',pad.toFixed(1)+'px','important')}}
  /* key letters in one column, centred between the numbers (widest one) and the word CHORDS */
  {const tr=e=>{const r=document.createRange();r.selectNodeContents(e);const q=[...r.getClientRects()].filter(x=>x.width);return q.length?Math.max(...q.map(x=>x.right)):e.getBoundingClientRect().right};let A=0,B=1e9;const rows=gs.map(g=>g.querySelector(':scope > .jmgh')).filter(Boolean);rows.forEach(h=>{const no=h.querySelector('.jmgno'),ch=h.querySelector('.jmgs');if(no)A=Math.max(A,tr(no));if(ch)B=Math.min(B,ch.getBoundingClientRect().left)});
   if(B>A&&B<1e9)rows.forEach(h=>{const hr=h.getBoundingClientRect(),k=(hr.width/h.offsetWidth)||1;h.style.setProperty('--jmlx',(((A+B)/2-hr.left)/k).toFixed(1)+'px')})}
  requestAnimationFrame(()=>{busy=0})};
 let ovw=null;const hook=()=>{const ov=document.getElementById('infoov');if(ov&&ov!==ovw){ovw=ov;let q=0;let tt=0;const later=()=>{clearTimeout(tt);tt=setTimeout(()=>{fit();setTimeout(fit,500)},450)};new MutationObserver(()=>{if(!q){q=1;requestAnimationFrame(()=>{q=0;fit();requestAnimationFrame(fit);later()})}}).observe(ov,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});fit();later()}};
 new MutationObserver(hook).observe(document.body,{childList:true});hook();addEventListener('resize',()=>requestAnimationFrame(fit));window.jmLFit=fit;if(window.visualViewport)visualViewport.addEventListener('resize',()=>requestAnimationFrame(fit))}catch(e){console.error('jmlfit',e)}},0);

/* Compressed: rainbow gradient for the ALL lesson's ↑ arrow */
{const g=document.createElementNS('http://www.w3.org/2000/svg','svg');g.setAttribute('aria-hidden','true');g.style.cssText='position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';g.innerHTML='<defs><linearGradient id="jmlall" gradientUnits="userSpaceOnUse" x1="12" y1="19" x2="12" y2="5"><stop offset="0" stop-color="#ff4d4d"/><stop offset=".25" stop-color="#ffb21e"/><stop offset=".5" stop-color="#2fd27a"/><stop offset=".75" stop-color="#3aa8ff"/><stop offset="1" stop-color="#c06bff"/></linearGradient></defs>';document.body.prepend(g)}

/* Compressed: explanatory sentences in pop-ups go to capitals unless they hold chord symbols, numerals or note names that caps would change */
setTimeout(()=>{try{const MUS=/(^|[^A-Za-z])([A-G][♭♯#b]?(m|maj|min|dim|aug|sus|add|alt|ø|°|[0-9])|[A-G][♭♯](?![A-Za-z])|(i|ii|iii|iv|vi|vii)(?![A-Za-z])|[A-G]m(?![a-z]))/;
 const run=()=>{const ov=document.getElementById('infoov');if(!ov)return;ov.querySelectorAll('p,dd,li,.ioi').forEach(e=>{if(e.closest('.jmgh,.jmrow'))return;const t=e.textContent;e.classList.toggle('jmuc',!!t.trim()&&!MUS.test(t))})};
 /* styled in the same moment the text appears (no reflow a frame later), and only when the pop-up itself changes */let q=0;const inOv=n=>n&&n.nodeType===1&&(n.id==='infoov'||(n.closest&&n.closest('#infoov')));new MutationObserver(ms=>{if(q)return;if(ms.some(m=>inOv(m.target)||[...m.addedNodes].some(inOv))){q=1;queueMicrotask(()=>{q=0;run()})}}).observe(document.body,{childList:true,subtree:true});run()}catch(e){console.error('jmuc',e)}},0);


/* Compressed: chord card mode block — a tap plays the mode up and down; sliding across its keyboard plays the mode's keys one by one, either direction */
setTimeout(()=>{try{const ft=document.querySelector('main#app > .c-chord > .jmcm');if(!ft)return;ft.style.touchAction='none';ft.style.cursor='pointer';
 const pcs=()=>new Set((window.MSN||[]).map(o=>((o.m%12)+12)%12));
 const keyAt=(x,y)=>{for(const e of document.elementsFromPoint(x,y)){if(!ft.contains(e))continue;const r=e.closest&&e.closest('rect[data-m]');if(r&&pcs().has(((+r.dataset.m%12)+12)%12))return r}return null};
 let lp=null,lt=0;const press=r=>{const m=+r.dataset.m,now=performance.now();if(m===lp&&now-lt<150)return;lp=m;lt=now;const a=window.ctx&&ctx();if(!a)return;try{if(a.state==='suspended')a.resume()}catch(_){}window.tone1(a,m,a.currentTime+.01,.34);if(window.kbFl)kbFl(m);
  try{const n=(window.MSN||[]).find(q=>(((q.m-m)%12)+12)%12===0),ms=document.getElementById('ms');if(n&&ms&&window.flashN)flashN(ms,n)}catch(_){}};
 let d=null;
 ft.addEventListener('pointerdown',e=>{if(e.button>0)return;e.preventDefault();const r=keyAt(e.clientX,e.clientY);d={x:e.clientX,y:e.clientY,first:r,last:r?r.dataset.m:null,slid:false};try{ft.setPointerCapture(e.pointerId)}catch(_){}});
 ft.addEventListener('pointermove',e=>{if(!d)return;if(!d.slid&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<6)return;const r=keyAt(e.clientX,e.clientY),m=r?r.dataset.m:null;
  if(!d.slid){d.slid=true;if(d.first){press(d.first)}}
  if(m!==d.last){d.last=m;if(r)press(r)}});
 const up=()=>{if(d&&!d.slid){try{const a=window.ctx&&ctx();if(a&&a.state==='suspended')a.resume()}catch(_){}if(window.playMode)playMode()}d=null};
 ft.addEventListener('pointerup',up);ft.addEventListener('pointercancel',()=>{d=null})}catch(e){console.error('jmmodeplay',e)}},1200);

/* Compressed: the chord and notes cards' power buttons become an eye that opens a small "Show" window,
   where each part of the card can be shown or hidden (for quizzing yourself) */
setTimeout(()=>{try{const NS='http://www.w3.org/2000/svg';
 const EYE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="jmeye"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/><path class="sl" d="M4 4l16 16"/></svg>';
 const CARDS={chord:{sel:'main#app > .c-chord',title:'Chord card',items:[['key','Key'],['deg','Degree'],['sym','Chord symbol'],['mode','Mode title'],['modek','Mode keys']]},
              notes:{sel:'main#app > .c-voicing',title:'Notes card',items:[['notes','Notes'],['lab','Function'],['kbd','Keyboard']]}};/* the keyboard now lives in the notes card */
 /* double accidentals is the notes card's own setting (also in its settings page) */const EXT={kbd:{slash:1,get:()=>{const b=document.querySelector('main#app > .c-kbd > .jmkpw');return !b||b.getAttribute('aria-pressed')!=='false'},flip:()=>{const b=document.querySelector('main#app > .c-kbd > .jmkpw');if(b&&b.onclick)b.onclick()}},dbl:{get:()=>{const d=document.querySelector('main .c-voicing .jmdbl');return !!(d&&d.getAttribute('aria-pressed')==='true')},flip:()=>{const d=document.querySelector('main .c-voicing .jmdbl');if(d)d.click();if(window.jmDispPaint)setTimeout(jmDispPaint,40)}}};
 /* the key signature is off unless switched on (stored as 'shown') */const SHOWN={ksig:1};const KSIG_ITEM=[['ksig','Key signature']];
 let H={};try{H=JSON.parse(localStorage.getItem('jm-eye')||'{}')||{}}catch(_){H={}}if(H.notes&&!H.lab)H.lab=true;
 const save=()=>{try{localStorage.setItem('jm-eye',JSON.stringify(H))}catch(_){}};
 /* the default is the full view: everything in both Show menus switched on — applied once to existing setups, and again by Reset */
 const fullView=()=>{H={};save();try{const kb=document.querySelector('main#app > .c-kbd > .jmkpw');if(kb&&kb.getAttribute('aria-pressed')==='false'&&kb.onclick)kb.onclick()}catch(_){}};
 try{if(localStorage.getItem('jm-eye-full1')!=='1'){localStorage.setItem('jm-eye-full1','1');fullView()}}catch(_){}
 document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#jmrst .ro')){fullView();setTimeout(()=>{try{apply();if(typeof mark==='function')mark()}catch(_){}},0)}},true);
 const hid=k=>EXT[k]?!EXT[k].get():SHOWN[k]?!H[k]:!!H[k];const apply=()=>{const B=document.body;const ks0=B.classList.contains('jmksig');B.classList.toggle('jmksig',!!H.ksig);B.classList.toggle('jmh-nstaff',!!H.notes&&!!H.lab);Object.values(CARDS).forEach(c=>c.items.forEach(([k])=>{if(EXT[k])return;if(SHOWN[k])B.classList.toggle('jmksig',!!H[k]);else B.classList.toggle('jmh-'+k,!!H[k])}));if(ks0!==B.classList.contains('jmksig')&&window.jmRenderCur)jmRenderCur();
  Object.entries(CARDS).forEach(([id,c])=>{const b=document.querySelector(c.sel+' > .ic.pw');if(b)b.classList.toggle('jmpart',c.items.some(([k])=>!SHOWN[k]&&(!EXT[k]||EXT[k].slash)&&hid(k)))})};
 /* short ledger lines belong to the notes */
 const sv=document.getElementById('svg');const led=()=>{if(!sv)return;sv.querySelectorAll('line.l').forEach(l=>{const w=(+l.getAttribute('x2'))-(+l.getAttribute('x1'));l.classList.toggle('jled',w<=100)})};
 if(sv){new MutationObserver(()=>led()).observe(sv,{childList:true});led()}
 const pop=document.createElement('div');pop.id='jmeyep';pop.hidden=true;let cur=null;
 const RM=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const close=()=>{if(pop.hidden)return;cur=null;document.querySelectorAll('.ic.pw.jmeyeon').forEach(b=>b.classList.remove('jmeyeon'));if(RM()){pop.hidden=true;return}pop.animate([{opacity:1,scale:'1'},{opacity:0,scale:'.6'}],{duration:150,easing:'ease-in'}).onfinish=()=>{if(!cur)pop.hidden=true}};
 const open=(id,btn)=>{const c=CARDS[id],card=document.querySelector(c.sel);if(!card)return;cur=id;btn.classList.add('jmeyeon');card.append(pop);if(window.jmCover)jmCover(pop,card);
  pop.innerHTML='<div class="jmeh">Show</div><div class="jmel">'+c.items.map(([k,l])=>'<button type="button" class="jmer" data-k="'+k+'" aria-pressed="'+(!hid(k))+'"><span>'+l+'</span><i class="jmsw"><b></b></i></button>').join('')+'</div>';
  pop.hidden=false;/* grows out of the eye, like the colour menu */const cr=card.getBoundingClientRect(),r=btn.getBoundingClientRect(),k=(cr.width/card.offsetWidth)||1;pop.style.transformOrigin=((r.left+r.width/2-cr.left)/k)+'px '+((r.top+r.height/2-cr.top)/k)+'px';
  if(!RM())pop.animate([{opacity:0,scale:'.6'},{opacity:1,scale:'1'}],{duration:220,easing:'cubic-bezier(.3,1.3,.5,1)'})};
 pop.addEventListener('click',e=>{const b=e.target.closest('.jmer');if(!b)return;const k=b.dataset.k;if(EXT[k]){EXT[k].flip();setTimeout(()=>{b.setAttribute('aria-pressed',String(!hid(k)));apply()},30);return}H[k]=!H[k];/* labels need the notes: showing labels brings the notes back, hiding the notes hides the labels */if(k==='lab'&&!H.lab)H.notes=false;if(k==='notes'&&H.notes)H.lab=true;pop.querySelectorAll('.jmer').forEach(x=>x.setAttribute('aria-pressed',String(!hid(x.dataset.k))));save();apply()});
 document.addEventListener('pointerdown',e=>{if(pop.hidden)return;if(pop.contains(e.target)||e.target.closest('.ic.pw.jmeyeon'))return;close()},true);
 addEventListener('resize',close);window.jmEyeClose=close;
 Object.entries(CARDS).forEach(([id,c])=>{const b=document.querySelector(c.sel+' > .ic.pw');if(!b)return;
  if(!c.keep&&b.getAttribute('aria-pressed')==='false')b.click();/* the chord and notes cards always stay on now */
  const put=()=>{if(!b.querySelector('svg.jmeye'))b.innerHTML=EYE};put();new MutationObserver(put).observe(b,{childList:true});
  b.setAttribute('aria-label','Show or hide parts of the '+c.title.toLowerCase());
  b.addEventListener('click',e=>{if(window.__jmEyePass)return;e.preventDefault();e.stopImmediatePropagation();if(cur===id)close();else{close();open(id,b)}},true)});
 window.jmKsigSet=v=>{H.ksig=!!v;save();apply();if(window.jmDispPaint)setTimeout(jmDispPaint,30)};
 apply();if(window.jmDispPaint)jmDispPaint()}catch(e){console.error('jmeye',e)}},1300);

/* Compressed: cards that have no on/off button here (key/numeral, mode) are always on, so the key never turns into a dash */
setTimeout(()=>{try{document.querySelectorAll('main .pw[data-k]').forEach(b=>{if(['numk','mode'].includes(b.dataset.k)&&b.getAttribute('aria-pressed')==='false'){b.dispatchEvent(new MouseEvent('click',{bubbles:false}))}})}catch(_){}},1500);

/* [removed: Compressed: the keyboard card's settings button opens] */
/* Compressed: the notes card's settings button opens an in-card "Display" panel (key signature, double accidentals), like the eye */
setTimeout(()=>{try{const card=document.querySelector('main#app > .c-voicing'),b=card&&card.querySelector('.jmvst');if(!card||!b)return;
 const dbl=()=>card.querySelector('.jmdbl');
 const IT=[['ksig','Key signature',()=>document.body.classList.contains('jmksig'),()=>{if(window.jmKsigSet)jmKsigSet(!document.body.classList.contains('jmksig'))}],
           ['dbl','Double accidentals',()=>{const d=dbl();return !!(d&&d.getAttribute('aria-pressed')==='true')},()=>{const d=dbl();if(d)d.click();if(window.jmDispPaint)setTimeout(jmDispPaint,40)}],
           ['col','Keyboard colour',()=>{const r=document.querySelector('#jmkset .jdt[data-h=col]');return !!(r&&r.classList.contains('on'))},()=>{const r=document.querySelector('#jmkset .jdt[data-h=col]');if(r)r.click()}],
           ['dot','Keyboard dots',()=>{const r=document.querySelector('#jmkset .jdt[data-h=dot]');return !!(r&&r.classList.contains('on'))},()=>{const r=document.querySelector('#jmkset .jdt[data-h=dot]');if(r)r.click()}]];
 const pop=document.createElement('div');pop.id='jmvpop';pop.hidden=true;let on=false;
 const RM=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const paint=()=>pop.querySelectorAll('.jmer').forEach(x=>{const it=IT.find(i=>i[0]===x.dataset.k);x.setAttribute('aria-pressed',String(it[2]()))});
 const close=()=>{if(pop.hidden)return;on=false;b.classList.remove('jmkon');if(RM()){pop.hidden=true;return}pop.animate([{opacity:1,scale:'1'},{opacity:0,scale:'.6'}],{duration:150,easing:'ease-in'}).onfinish=()=>{if(!on)pop.hidden=true}};
 const open=()=>{const ep=document.getElementById('jmeyep');if(ep&&!ep.hidden){const eb=document.querySelector('.ic.pw.jmeyeon');if(eb)eb.click()}
  on=true;b.classList.add('jmkon');card.append(pop);if(window.jmCover)jmCover(pop,card);
  pop.innerHTML='<div class="jmeh">Display</div><div class="jmel">'+IT.map(([k,l])=>'<button type="button" class="jmer" data-k="'+k+'"><span>'+l+'</span><i class="jmsw"><b></b></i></button>').join('')+'</div>';paint();
  pop.hidden=false;const cr=card.getBoundingClientRect(),r=b.getBoundingClientRect(),k=(cr.width/card.offsetWidth)||1;pop.style.transformOrigin=((r.left+r.width/2-cr.left)/k)+'px '+((r.top+r.height/2-cr.top)/k)+'px';
  if(!RM())pop.animate([{opacity:0,scale:'.6'},{opacity:1,scale:'1'}],{duration:220,easing:'cubic-bezier(.3,1.3,.5,1)'})};
 pop.addEventListener('click',e=>{const x=e.target.closest('.jmer');if(!x)return;const it=IT.find(i=>i[0]===x.dataset.k);it[3]();setTimeout(paint,60)});
 b.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();if(on)close();else open()},true);
 document.addEventListener('pointerdown',e=>{if(pop.hidden)return;if(pop.contains(e.target)||b.contains(e.target))return;close()},true);
 /* opening the eye closes this panel */document.addEventListener('click',e=>{if(on&&e.target.closest&&e.target.closest('main#app > .c-voicing > .ic.pw'))close()},true);
 addEventListener('resize',close)}catch(e){console.error('jmvpop',e)}},1400);

/* Compressed: the settings tab bar's sliding thumb follows the open page */
setTimeout(()=>{try{const n=document.getElementById('jmstabs');if(!n)return;const up=()=>{const bs=[...n.querySelectorAll('button')],i=bs.findIndex(b=>b.classList.contains('on'));n.style.setProperty('--ti',String(Math.max(0,i)))};new MutationObserver(up).observe(n,{subtree:true,attributes:true,attributeFilter:['class']});up()}catch(_){}},900);

/* Compressed: settings stay silent — while a settings page is open (and nothing is playing), no piano note sounds */
setTimeout(()=>{try{const o=window.tone1;if(!o||o.jmMute)return;const DUMMY=()=>({o:{gain:{setTargetAtTime(){},setValueAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){}}},s:{stop(){}},x:1});
 const w=function(){const sp=document.body.dataset.sopen;let playing=false;try{playing=typeof run!=='undefined'&&!!run}catch(_){}if(sp&&!playing)return DUMMY();return o.apply(this,arguments)};w.jmMute=1;window.tone1=w}catch(e){console.error('jmmute',e)}},2500);

/* Compressed: the chord types (X, Xm, X7 …) run through the colour spectrum, in order */
setTimeout(()=>{try{const SP=['#ff4d4d','#ff7a2e','#ffb21e','#e8e23a','#9bdc3a','#2fd27a','#18c4c9','#3aa8ff','#5f86ff','#7d8cff','#a07bff','#d46bff','#ff5fae'];
 const lerp=(a,b,t)=>{const h=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)),A=h(a),B=h(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
 const col=t=>{const x=t*(SP.length-1),i=Math.min(SP.length-2,Math.floor(x));return lerp(SP[i],SP[i+1],x-i)};
 const paint=()=>{const bs=[...document.querySelectorAll('#xwh .xwi[data-q]')];bs.forEach((b,i)=>{const c=col(bs.length>1?i/(bs.length-1):0);if(b.style.getPropertyValue('--ac')!==c){b.style.setProperty('--ac',c);b.style.setProperty('--jhl',c)}});/* nearby controls follow: each row's tick box takes the row's middle colour, add9/add11 take the triads' colour, the alteration chips run through the spectrum */
  const setC=(e,c)=>{if(e&&e.style.getPropertyValue('--ac')!==c){e.style.setProperty('--ac',c);e.style.setProperty('--jhl',c)}};let prev=null;
  document.querySelectorAll('#xwh .xmg > .xgr').forEach(r=>{const ws=[...r.querySelectorAll('.xwi[data-q]')];if(ws.length){const c=ws[Math.floor((ws.length-1)/2)].style.getPropertyValue('--ac');if(c){setC(r.querySelector('.xgk'),c);prev=c}return}
   const ch=[...r.querySelectorAll('.xai')];if(r.classList.contains('xadr')&&prev){setC(r.querySelector('.xgk'),prev);ch.forEach(x=>setC(x,prev));return}
   ch.forEach((x,i)=>setC(x,col(ch.length>1?i/(ch.length-1):0)));setC(r.querySelector('.xgk'),col(.5))});
  /* the sliding bubble takes the colour of the chord it sits on */const cu=document.querySelector('#xwh .xwi.cur'),mp=document.querySelector('#xwh .xmp');if(cu&&mp)mp.classList.toggle('jmoff',!cu.classList.contains('inp'));/* a chord that is switched off gets an outline bubble, not a filled one */if(cu&&mp){const c=cu.style.getPropertyValue('--ac');if(c&&(mp.style.getPropertyValue('--ac')!==c||mp.classList.contains('jmoff')===!!mp.style.getPropertyValue('background-color'))){mp.style.setProperty('--ac',c);mp.style.setProperty('--jhl',c);if(mp.classList.contains('jmoff'))mp.style.removeProperty('background-color');else mp.style.setProperty('background-color',c,'important')}}};
 paint();const x=document.getElementById('xwh');if(x)new MutationObserver(()=>requestAnimationFrame(paint)).observe(x,{childList:true,subtree:true,attributes:true,attributeFilter:['class']})}catch(e){console.error('jmxspec',e)}},1200);

/* Compressed: the Modes card ends just below its last row (Whole tone) instead of stretching to the bottom */
setTimeout(()=>{try{const pm=document.getElementById('pm');if(!pm)return;let busy=0;const fit=()=>{if(busy||!pm.offsetParent)return;const rows=pm.querySelectorAll('.pmrr');if(!rows.length)return;busy=1;
  const z=(pm.getBoundingClientRect().height/pm.offsetHeight)||1,last=rows[rows.length-1].getBoundingClientRect().bottom,h=Math.ceil((last-pm.getBoundingClientRect().top)/z+14);
  if(pm.style.getPropertyValue('margin-top')!=='0px')pm.style.setProperty('margin-top','0px','important');if(Math.abs((parseFloat(pm.style.getPropertyValue('height'))||0)-h)>1)pm.style.setProperty('height',h+'px','important');requestAnimationFrame(()=>{busy=0})};window.jmPmHug=()=>{busy=0;fit()};
 new MutationObserver(()=>requestAnimationFrame(fit)).observe(pm,{attributes:true,attributeFilter:['style','class']});new MutationObserver(()=>{if(document.body.dataset.sopen==='mode'){queueMicrotask(fit);setTimeout(fit,400)}}).observe(document.body,{attributes:true,attributeFilter:['data-sopen']});fit()}catch(e){console.error('jmpmh',e)}},1500);

/* Compressed: the About pop-up (tap JAZZ MASTER) starts at the copyright notice */
{const tag=()=>{const o=document.getElementById('infoov');if(!o)return;const t=o.querySelector('.iot b');const ab=!!t&&/^about jazz master$/i.test(t.textContent.trim());o.classList.toggle('jmabt',ab);if(!ab)return;
  const b=o.querySelector('.iob');if(!b)return;let pre=true;const walk=el=>{[...el.children].forEach(c=>{if(c.tagName==='DL'){walk(c);return}if(c.tagName==='H3'&&/copyright/i.test(c.textContent))pre=false;c.classList.toggle('jmpre',pre)})};walk(b)};
 new MutationObserver(()=>tag()).observe(document.body,{childList:true,subtree:false});setTimeout(()=>{const o=document.getElementById('infoov');if(o)new MutationObserver(tag).observe(o,{childList:true,subtree:true})},0);
 document.addEventListener('click',()=>setTimeout(tag,0),true)}

/* Compressed: the Chords page fills the same height as the Keys page, so switching tabs feels even —
   spare height goes mostly between the chord-type rows, some to the preview and to Force chord */
setTimeout(()=>{try{let busy=0;const fit=()=>{if(busy||document.body.dataset.sopen!=='chord')return;const tw=document.getElementById('tower'),xw=document.getElementById('xwh'),rt=document.getElementById('rtc'),sb=document.querySelector('#sett .shb');if(!xw||!sb||!xw.offsetParent)return;busy=1;
  const rows=[...xw.querySelectorAll(':scope .xgr')].filter(r=>r.offsetHeight&&!r.parentElement.closest('.xgr'));
  const clear=()=>{rows.forEach(r=>{r.style.removeProperty('padding-top');r.style.removeProperty('padding-bottom')});if(tw)tw.style.removeProperty('min-height');if(rt){rt.style.removeProperty('padding-top');rt.style.removeProperty('padding-bottom');const g=rt.querySelector('.rtg');if(g)g.style.removeProperty('margin-top')}};clear();
  const cards=[tw,xw,rt].filter(c=>c&&c.offsetParent),last=cards[cards.length-1];const vv=window.visualViewport,z=(sb.getBoundingClientRect().height/sb.offsetHeight)||1;
  const lim=()=>Math.min(sb.getBoundingClientRect().bottom,innerHeight,vv?vv.height+vv.offsetTop:1e9)-18;
  const twH=tw?tw.offsetHeight:0,rtPT=rt?parseFloat(getComputedStyle(rt).paddingTop):0,rtPB=rt?parseFloat(getComputedStyle(rt).paddingBottom):0;const rtG=rt&&rt.querySelector('.rtg'),rtGM=rtG?parseFloat(getComputedStyle(rtG).marginTop):0;
  const put=x=>{const toRows=x*.45,toTw=x*.4,toRt=x-toRows-toTw;if(rows.length){const e=toRows/rows.length/2;rows.forEach(r=>{r.style.setProperty('padding-top',e.toFixed(2)+'px','important');r.style.setProperty('padding-bottom',e.toFixed(2)+'px','important')})}
   if(tw)tw.style.setProperty('min-height',(twH+toTw).toFixed(2)+'px','important');/* Force chord: the header stays at the top like Chord types; the spare height centres the keys below it */if(rt){rt.style.setProperty('padding-top',rtPT.toFixed(2)+'px','important');rt.style.setProperty('padding-bottom',(rtPB+toRt/2).toFixed(2)+'px','important');if(rtG)rtG.style.setProperty('margin-top',(rtGM+toRt/2).toFixed(2)+'px','important')}};
  const b0=last.getBoundingClientRect().bottom,slack=(lim()-b0)/z;
  if(tw)tw.style.removeProperty('--jmtwh');if(slack>2&&sb.scrollHeight<=sb.clientHeight+1){let x=slack;for(let k=0;k<4;k++){put(x);const got=(last.getBoundingClientRect().bottom-b0)/z;if(got<=0)break;const err=(lim()-last.getBoundingClientRect().bottom)/z;if(Math.abs(err)<1)break;x=Math.max(0,x*slack/got)}}
  /* the preview staff grows into its card */if(tw){/* the staff's empty top band (about a fifth of its box) is tucked under the card's top edge, so the drawing itself fills the card */const th=Math.max(tw.clientHeight,114),av=th-50,W=tw.clientWidth-20,H=Math.min(W*153.5/339,av/0.79);tw.style.setProperty('--jmtwh',H.toFixed(1)+'px');/* the drawing (not its empty top band) is centred in the space under the close/book row */tw.style.setProperty('--jmtwm',(44+(av-H*0.79)/2-H*0.19).toFixed(1)+'px')}
  requestAnimationFrame(()=>{busy=0})};
 new MutationObserver(()=>{if(document.body.dataset.sopen==='chord'){queueMicrotask(fit)/* sized before the page is first drawn */;requestAnimationFrame(()=>requestAnimationFrame(fit))}}).observe(document.body,{attributes:true,attributeFilter:['data-sopen']});addEventListener('resize',()=>setTimeout(fit,60))}catch(e){console.error('jmchfit',e)}},1500);

/* Compressed: a panel opened in the notes card covers the keyboard part of the merged card too */
window.jmCover=(pop,card)=>{try{pop.style.removeProperty('bottom');if(!card.classList.contains('c-voicing'))return;const k=document.querySelector('main#app > .c-kbd');if(!k||!k.offsetParent)return;const cr=card.getBoundingClientRect(),z=(cr.height/card.offsetHeight)||1,ext=(k.getBoundingClientRect().bottom-cr.bottom)/z;pop.style.setProperty('bottom',(-ext).toFixed(1)+'px','important')}catch(_){}};

/* Compressed: Force chord buttons give a little click-pop */
document.addEventListener('pointerup',e=>{const b=e.target.closest&&e.target.closest('#rtc .rtb');if(!b)return;b.classList.remove('jmpop');void b.offsetWidth;b.classList.add('jmpop');setTimeout(()=>b.classList.remove('jmpop'),400)},true);

/* Compressed: shades of the highlight colour worked out here (not with color-mix, which older iPhones ignore) */
{const hx=c=>{c=String(c||'').trim();let m=c.match(/^#([0-9a-f]{6})$/i);if(m)return [0,2,4].map(i=>parseInt(m[1].slice(i,i+2),16));m=c.match(/rgba?\(([^)]+)\)/);if(m)return m[1].split(',').slice(0,3).map(x=>parseFloat(x));return null};
 const mix=(a,b,t)=>'#'+a.map((v,i)=>Math.round(v*t+b[i]*(1-t)).toString(16).padStart(2,'0')).join('');
 let last='';const run=()=>{const B=document.body;if(!B)return;const c=getComputedStyle(B).getPropertyValue('--jhl').trim()||'#18c4c9';if(c===last)return;last=c;const a=hx(c);if(!a)return;
  B.style.setProperty('--jhlD',mix(a,[0,0,0],.72));B.style.setProperty('--jhlS',mix(a,[0,0,0],.9));B.style.setProperty('--jmkh',mix(a,[11,79,156],.78))};
 run();[document.documentElement,document.body].forEach(n=>new MutationObserver(()=>{last='';run()}).observe(n,{attributes:true,attributeFilter:['style','class']}));setTimeout(run,500);setTimeout(run,1500)}

/* Compressed: "Outside the key" has no book of its own — its explanation is added to the Key page's book (top card) */
setTimeout(()=>{try{const K=INFO['Key'],O=INFO['Outside the key'];if(K&&O&&!K.jmOut){K.jmOut=1;K.items=(K.items||[]).concat([['Outside the key',O.intro]],O.items||[])}}catch(e){console.error('jmoutinfo',e)}},1600);

/* Compressed: dice pips sit further in from the edges (both dice) */
{const M={"172.9,184.3": [173.99, 186.21], "180.9,198.2": [179.81, 196.29], "199.7,183.4": [198.74, 184.95], "195.1,191.3": [195.1, 191.25], "190.6,199.1": [191.46, 197.55]};const fix=()=>document.querySelectorAll('#sett svg circle[cx]').forEach(c=>{const k=(+c.getAttribute('cx'))+','+(+c.getAttribute('cy'));if(M[k]){c.setAttribute('cx',M[k][0]);c.setAttribute('cy',M[k][1]);c.setAttribute('r','1.95')}else if(k==='186,175.5'&&c.getAttribute('r')==='2.4'){c.setAttribute('r','2.15')}});fix();let q=0;const st=document.getElementById('sett');if(st)new MutationObserver(()=>{if(!q){q=1;requestAnimationFrame(()=>{q=0;fix()})}}).observe(st,{childList:true,subtree:true})}

/* Compressed: tapping a greyed-out main mode brings it back (clears that row's substitute) */
{const pm=document.getElementById('pm');if(pm)pm.addEventListener('pointerdown',e=>{const l=e.target.closest&&e.target.closest('.pmrr.rep .pmrl');if(!l)return;const r=l.closest('.pmrr'),m=r.dataset.m;const S=JSON.parse(JSON.stringify(jmSCL()));S[m]=[];jmSCLset(S);r.classList.remove('rep');r.querySelectorAll('.pms.on').forEach(b=>b.classList.remove('on'));l.classList.remove('jmpopx');void l.offsetWidth;l.classList.add('jmpopx');try{if(typeof cur!=='undefined'&&cur)render(cur)}catch(_){}},true)}

/* Compressed: lit keys get a brushed, worn texture over the highlight colour (Ape Out-style) — a small pre-drawn image, not live noise, so it costs almost nothing to redraw */
{const NS='http://www.w3.org/2000/svg';const s=document.createElementNS(NS,'svg');s.setAttribute('aria-hidden','true');s.setAttribute('width','0');s.setAttribute('height','0');s.style.cssText='position:absolute;width:0;height:0;overflow:hidden';s.innerHTML='<defs><filter id="jmkf" x="0" y="0" width="1" height="1" primitiveUnits="objectBoundingBox" color-interpolation-filters="sRGB"><feImage href="data:image/png;base64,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" x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="t"/><feComposite in="t" in2="SourceAlpha" operator="in" result="dm"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="dm"/></feMerge></filter><filter id="jmkf2" x="0" y="0" width="1" height="1" primitiveUnits="objectBoundingBox" color-interpolation-filters="sRGB"><feImage href="data:image/png;base64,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" x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="t"/><feComposite in="t" in2="SourceAlpha" operator="in" result="dm"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="dm"/></feMerge></filter></defs>';document.body.appendChild(s)}

/* Compressed: "hide everything" in the eye panel — an eye with an X over it, top right. Tapping it switches every Show item off
   (tapping again when all are off brings them all back). When everything on a card is hidden, the card's eye shows that X eye
   instead of the single-line (partial) eye. */
setTimeout(()=>{try{

 const CARDS=[['main#app > .c-chord',['key','deg','sym','mode','modek']],['main#app > .c-voicing',['notes','lab'],1]];
 const kbdOff=()=>{const b=document.querySelector('main#app > .c-kbd > .jmkpw');return !!(b&&b.getAttribute('aria-pressed')==='false')};
 const allOff=([sel,ks,kb])=>ks.every(k=>document.body.classList.contains('jmh-'+k))&&(!kb||kbdOff());
 const mark=()=>CARDS.forEach(c=>{const b=document.querySelector(c[0]+' > .ic.pw');if(!b)return;const sv=b.querySelector('svg.jmeye');if(sv&&!sv.querySelector('.xo')){const g=document.createElementNS('http://www.w3.org/2000/svg','path');g.setAttribute('class','xo');g.setAttribute('d','M8.6 8.6l6.8 6.8M15.4 8.6l-6.8 6.8');sv.appendChild(g)}if(sv&&!sv.querySelector('.xc')){const g=document.createElementNS('http://www.w3.org/2000/svg','path');g.setAttribute('class','xc');g.setAttribute('d','M6 6l12 12M18 6L6 18');sv.appendChild(g)}b.classList.toggle('jmalloff',allOff(c))});
 new MutationObserver(()=>requestAnimationFrame(mark)).observe(document.body,{attributes:true,attributeFilter:['class']});
 const kp=document.querySelector('main#app > .c-kbd > .jmkpw');if(kp)new MutationObserver(()=>requestAnimationFrame(mark)).observe(kp,{attributes:true,attributeFilter:['aria-pressed']});
 mark();setTimeout(mark,400);setTimeout(mark,1500);document.addEventListener('pointerdown',()=>mark(),true);
 let pop=null;
 const paintBtn=x=>{const any=[...pop.querySelectorAll('.jmer')].some(r=>r.getAttribute('aria-pressed')==='true');if(x.getAttribute('aria-pressed')!==String(any)){x.setAttribute('aria-pressed',String(any));x.setAttribute('aria-label',any?'Hide everything':'Show everything')}};
 const add=()=>{if(pop.hidden||pop.querySelector('.jmeall')||!pop.querySelector('.jmer'))return;const x=document.createElement('button');x.type='button';x.className='jmeall';x.innerHTML='<i class="jmsw"><b></b></i>';
  /* a master switch: level with the Show title, in the same column as the item switches */
  pop.appendChild(x);const place=()=>{const pr=pop.getBoundingClientRect(),k=(pr.width/pop.offsetWidth)||1,sw=pop.querySelector('.jmer .jmsw'),hd=pop.querySelector('.jmeh');if(!sw||!hd)return;const sr=sw.getBoundingClientRect(),hr=hd.getBoundingClientRect();x.style.right=((pr.right-sr.right)/k)+'px';x.style.top=((hr.top+hr.height/2-pr.top)/k)+'px'};place();requestAnimationFrame(place);setTimeout(place,250);paintBtn(x);
  let lastT=0;x.addEventListener('pointerup',e=>{if(e.pointerType==='mouse')return;e.preventDefault();lastT=Date.now();run(e)});x.addEventListener('click',e=>{if(Date.now()-lastT<600){e.stopPropagation();return}run(e)});const run=e=>{e.stopPropagation();const any=[...pop.querySelectorAll('.jmer')].some(r=>r.getAttribute('aria-pressed')==='true');const want=any?'true':'false';let n=0;
   const step=()=>{const r=[...pop.querySelectorAll('.jmer')].find(r=>r.getAttribute('aria-pressed')===want);if(!r||n++>10){paintBtn(x);mark();/* the Show window stays open after the main switch (close it with the X) */return}r.click();setTimeout(step,70)};step()};};
 const hook=()=>{const q=document.getElementById('jmeyep');if(!q||q===pop)return;pop=q;new MutationObserver(()=>{add();const x=pop.querySelector('.jmeall');if(x)paintBtn(x)}).observe(pop,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','aria-pressed']});add()};
 document.addEventListener('click',()=>setTimeout(hook,0),true);hook();
}catch(err){console.error('jmeall',err)}},1200);

/* Compressed: with no chords selected, Play / next / previous don't start — the play button shakes and a note points to the chord settings */
(()=>{const none=()=>{const q=document.querySelectorAll('#ch .q');return q.length>0&&!document.querySelector('#ch .q:checked')};let tip=null,tt=0;
 const warn=src=>{const pb=document.getElementById('btn');if(pb){pb.classList.remove('jmshake');void pb.offsetWidth;pb.classList.add('jmshake')}
  const st=document.querySelector('main#app > .c-chord .ic.st');if(!st)return;if(!tip){tip=document.createElement('div');tip.id='jmnochd';tip.setAttribute('role','status');tip.innerHTML='<span>Select chords first</span><i></i>';tip.addEventListener('click',()=>{hide();st.click()});document.documentElement.appendChild(tip)}
  const r=st.getBoundingClientRect();tip.style.top=(r.bottom+10)+'px';tip.style.right=Math.max(8,innerWidth-r.right-4)+'px';tip.style.setProperty('--ax',Math.max(10,innerWidth-(r.left+r.width/2)-Math.max(8,innerWidth-r.right-4)-6)+'px');
  tip.classList.remove('on');void tip.offsetWidth;tip.classList.add('on');st.classList.remove('jmnudge');void st.offsetWidth;st.classList.add('jmnudge');clearTimeout(tt);tt=setTimeout(hide,2800)};
 const hide=()=>{if(tip)tip.classList.remove('on')};
 const guard=e=>{const b=e.target.closest&&e.target.closest('#btn,#fw,#bk');if(!b||!none())return;if(b.id==='btn'&&b.classList.contains('act'))return;e.preventDefault();e.stopImmediatePropagation();if(e.type==='click')warn(b.id)};
 ['pointerdown','pointerup','mousedown','touchstart','click'].forEach(t=>document.addEventListener(t,guard,{capture:true,passive:false}));
 /* if every chord is switched off while playing, stop */
 document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#sett')&&none())setTimeout(()=>{const pb=document.getElementById('btn');if(none()&&pb&&pb.classList.contains('act')){const s=document.getElementById('stp');s&&s.click()}},50)},true);
 window.jmNoChords=none})();

/* Compressed: the Modes page runs through the same colour spectrum as the chord types and lessons */
{const SPM=['#ff4d4d','#ff7a2e','#ffb21e','#e8e23a','#9bdc3a','#2fd27a','#18c4c9','#3aa8ff','#5f86ff','#7d8cff','#a07bff','#d46bff','#ff5fae'];
 const paint=()=>{const rs=[...document.querySelectorAll('#pm .pmrr')];rs.forEach((r,i)=>{const c=SPM[Math.round(i*(SPM.length-1)/Math.max(1,rs.length-1))];if(r.style.getPropertyValue('--jmc')!==c)r.style.setProperty('--jmc',c)})};
 paint();setTimeout(paint,500);const pm=document.getElementById('pm');if(pm)new MutationObserver(()=>{if(document.querySelector('#pm .pmrr:not([style*="--jmc"])'))paint()}).observe(pm,{childList:true,subtree:true})}

/* Compressed: mixer — Solo on the left, Mute on the right */
{const sw=()=>document.querySelectorAll('#jmmix .mxt').forEach(t=>{const m=t.querySelector('.mxM'),s=t.querySelector('.mxS');if(m&&s&&m.nextElementSibling===s)t.insertBefore(s,m)});sw();setTimeout(sw,800);setTimeout(sw,2500);document.addEventListener('click',()=>setTimeout(sw,0),true)}

/* Compressed: snappier feel on iPhone
   — iOS only shows :active press styles when the page listens for touches, so buttons now react the instant a finger lands
   — scripted panel animations are trimmed to about a quarter second */
document.addEventListener('touchstart',()=>{},{passive:true});
{const A=Element.prototype.animate;if(A&&!A.jmFast){const f=function(k,o){try{if(typeof o==='number'){if(o>200)o=Math.max(200,Math.round(o*.72))}else if(o&&typeof o.duration==='number'&&o.duration>200&&o.iterations!==Infinity){o=Object.assign({},o,{duration:Math.max(200,Math.round(o.duration*.72))})}}catch(_){}return A.call(this,k,o)};f.jmFast=1;Element.prototype.animate=f}}

/* Compressed: chord symbol accidentals (♯ ♭ ♮ …, drawn as shapes) sit in a small wrapper so they get the same black outline as the letters */
/* round black outline for sharps/flats in the chord symbol: 16 directions like the letters' outline, drawn in one pass with room around the glyph so it is never cut off */{const d=document.createElement('div');d.innerHTML='<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="jmaccout" x="-60%" y="-30%" width="220%" height="160%" color-interpolation-filters="sRGB"><feOffset in="SourceAlpha" dx="1.60" dy="0.00" result="o0"/><feOffset in="SourceAlpha" dx="1.48" dy="0.61" result="o1"/><feOffset in="SourceAlpha" dx="1.13" dy="1.13" result="o2"/><feOffset in="SourceAlpha" dx="0.61" dy="1.48" result="o3"/><feOffset in="SourceAlpha" dx="0.00" dy="1.60" result="o4"/><feOffset in="SourceAlpha" dx="-0.61" dy="1.48" result="o5"/><feOffset in="SourceAlpha" dx="-1.13" dy="1.13" result="o6"/><feOffset in="SourceAlpha" dx="-1.48" dy="0.61" result="o7"/><feOffset in="SourceAlpha" dx="-1.60" dy="0.00" result="o8"/><feOffset in="SourceAlpha" dx="-1.48" dy="-0.61" result="o9"/><feOffset in="SourceAlpha" dx="-1.13" dy="-1.13" result="o10"/><feOffset in="SourceAlpha" dx="-0.61" dy="-1.48" result="o11"/><feOffset in="SourceAlpha" dx="-0.00" dy="-1.60" result="o12"/><feOffset in="SourceAlpha" dx="0.61" dy="-1.48" result="o13"/><feOffset in="SourceAlpha" dx="1.13" dy="-1.13" result="o14"/><feOffset in="SourceAlpha" dx="1.48" dy="-0.61" result="o15"/><feMerge result="m"><feMergeNode in="o0"/><feMergeNode in="o1"/><feMergeNode in="o2"/><feMergeNode in="o3"/><feMergeNode in="o4"/><feMergeNode in="o5"/><feMergeNode in="o6"/><feMergeNode in="o7"/><feMergeNode in="o8"/><feMergeNode in="o9"/><feMergeNode in="o10"/><feMergeNode in="o11"/><feMergeNode in="o12"/><feMergeNode in="o13"/><feMergeNode in="o14"/><feMergeNode in="o15"/></feMerge><feFlood flood-color="#000"/><feComposite in2="m" operator="in" result="ol"/><feMerge><feMergeNode in="ol"/><feMergeNode in="SourceGraphic"/></feMerge></filter></svg>';document.body.appendChild(d.firstChild)}{const sy=document.getElementById('sym');if(sy){const wrap=()=>{sy.querySelectorAll('i[class]:not(.jmaccw)').forEach(i=>{if(i.parentElement&&i.parentElement.classList.contains('jmacc'))return;const w=document.createElement('span');w.className='jmacc';i.classList.add('jmaccw');i.replaceWith(w);w.appendChild(i)})};wrap();new MutationObserver(m=>{if(sy.querySelector('i[class]:not(.jmaccw)'))wrap()}).observe(sy,{childList:true,subtree:true})}}

/* Compressed: load every bundled font at start, so no page changes size later when its font first arrives */
try{['400 16px "Source Serif 4"','600 16px "Source Serif 4"','400 16px "Noto Music"'].forEach(f=>document.fonts&&document.fonts.load(f))}catch(_){}

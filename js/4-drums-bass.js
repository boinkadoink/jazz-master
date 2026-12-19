/* ======================= Drums ======================= */
/* one-time: everyone starts with bass and drums on after this update (later choices are kept) */
try{if(localStorage.getItem('jm-inst-on')!=='1'){localStorage.setItem('jm-drum','1');localStorage.setItem('jm-bass','1');localStorage.setItem('jm-inst-on','1')}}catch(e){}
(()=>{
const cb=document.getElementById('dr');try{cb.checked=localStorage.getItem('jm-drum')!=='0'/* default on */}catch(e){}
cb.addEventListener('change',()=>{try{localStorage.setItem('jm-drum',cb.checked?'1':'0')}catch(e){}if(cb.checked){try{ctx()}catch(e){}}});
let NB=null;const nb=a=>{if(NB&&NB.sampleRate===a.sampleRate)return NB;const n=a.createBuffer(1,a.sampleRate*1.2,a.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return NB=n};
let OUT=null;const out=a=>{if(OUT&&OUT.context===a)return OUT;OUT=a.createGain();OUT.gain.value=.9;OUT.connect(typeof pbus==='function'?pbus(a):a.destination);return OUT};
const env=(a,t,v,dec)=>{const g=a.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+dec);g.connect(window.jmBus?jmBus(a,'drm'):out(a));return g};
const ride=(a,t,v)=>{if(window.jmRideAlt&&jmRideAlt(a,t,v))return;const g=env(a,t,.11*v,.9);const hp=a.createBiquadFilter();hp.type='highpass';hp.frequency.value=5200;hp.connect(g);const s=a.createBufferSource();s.buffer=nb(a);s.connect(hp);s.start(t);s.stop(t+1);
const g2=env(a,t,.035*v,1.1);[3150,4470,5290,6730].forEach(f=>{const o=a.createOscillator();o.type='square';o.frequency.value=f;const bp=a.createBiquadFilter();bp.type='bandpass';bp.frequency.value=f;bp.Q.value=6;o.connect(bp);bp.connect(g2);o.start(t);o.stop(t+1.2)})};
const hat=(a,t)=>{if(window.jmHatAlt&&jmHatAlt(a,t))return;const g=env(a,t,.16,.06);const hp=a.createBiquadFilter();hp.type='highpass';hp.frequency.value=7500;hp.connect(g);const s=a.createBufferSource();s.buffer=nb(a);s.connect(hp);s.start(t);s.stop(t+.1)};
const kick=(a,t,v)=>{const g=env(a,t,.5*v,.28);const o=a.createOscillator();o.type='sine';o.frequency.setValueAtTime(115,t);o.frequency.exponentialRampToValueAtTime(48,t+.14);o.connect(g);o.start(t);o.stop(t+.3)};window.jmDrumPrev=(a,t)=>{ride(a,t,1);kick(a,t,.5);hat(a,t+.5);ride(a,t+.5,.7)};
let last=-1;const beat=(a,t,b,bpb,spb,k,BO,fut)=>{if(cb.checked){const acc=b===0?1:(b%2===1?.8:.88);ride(a,t,acc);kick(a,t,b===0?.55:.26);if(bpb===3){if(b===1)hat(a,t);if(b===2)ride(a,t-spb/3,.5)}else if(b%2===1){hat(a,t);ride(a,t+spb*2/3,.55)}}if(window.compBeat)try{compBeat(a,t,b,bpb,spb,k,fut)}catch(e){}if(BO&&window.bassBeat)try{let C=cur,Nn=NX&&NX.c;bassBeat(a,t,b,bpb,spb,window.jmBus?jmBus(a,'bas'):out(a),k,k===0&&fut&&Nn?Nn:C,k===0&&fut?null:Nn)}catch(e){}};
let BL=null;const loop=(()=>{let r=false;try{r=!!run}catch(e){}const BO=!!(window.bassOn&&bassOn());if(!(cb.checked||BO||(window.compOn&&compOn()))||!r){last=-1;return}let a;try{a=ctx()}catch(e){}if(!a||a.state!=='running')return;
let MT=false,IV=1000,TS=4,BT=0,NXT=0;try{MT=$('mt').checked||$('bm').checked;IV=iv;TS=+$('ts').value||4;BT=bt;NXT=nxt}catch(e){return}if(IV>=1e6)return;
const now=a.currentTime,tn=now+(NXT-performance.now())/1000,ivs=IV/1000;
if(MT){/* each app tick is a beat; tick at tn has index BT%TS, chord changes on index 0 */
 for(let d=-1;d<=0;d++){const t=tn+d*ivs;if(t<now-.02||t>now+.16||t<=last+.01)continue;const b=((BT+d)%TS+TS)%TS;beat(a,t,b,TS,ivs,b===0?0:TS-b,BO,d===0);last=t}}
else{/* each tick is a chord change; split the chord into beats */
 const bpc=Math.max(1,Math.round(IV/500)),spb=ivs/bpc,base=tn-ivs;for(let j=0;j<=bpc;j++){const t=base+j*spb;if(t<now-.02||t>now+.16||t<=last+.01)continue;const b=j%bpc;beat(a,t,b,bpc,spb,b===0?0:bpc-b,BO,j===bpc);last=t}}});
/* the beat scheduler only runs while playing */
window.beatLoop=on=>{if(on&&!BL)BL=setInterval(loop,20);else if(!on&&BL){clearInterval(BL);BL=null;last=-1}}})();;
/* ======================= Walking bass ======================= */
(()=>{
const cb=document.getElementById('wb');try{cb.checked=localStorage.getItem('jm-bass')!=='0'/* default on */}catch(e){}
cb.addEventListener('change',()=>{try{localStorage.setItem('jm-bass',cb.checked?'1':'0')}catch(e){}if(cb.checked){try{ctx()}catch(e){}}});window.bassOn=()=>cb.checked;
const ivq=q=>{q=String(q);const mi=/^m(?!aj)|^dim|m7♭5/.test(q),su4=/sus4/.test(q),su2=/sus2/.test(q);const t=su4?5:su2?2:mi?3:4;const f=/dim|♭5|m7♭5/.test(q)?6:/aug|♯5|^\+/.test(q)?8:7;const s7=/dim7/.test(q)?9:/maj|Maj/.test(q)?11:/^m?6|6\/9|^6/.test(q)?9:/7|9|11|13/.test(q)?10:null;return{t,f,s:s7}};
const LO=28,HI=50;let pm=36,ck='',mode=0,mi=0;
const near=(pc,ref,lo=LO,hi=HI)=>{let best=null;for(let m=lo;m<=hi;m++)if(((m-pc)%12+12)%12===0&&(best==null||Math.abs(m-ref)<Math.abs(best-ref)))best=m;return best==null?36:best};
const scaleOf=q=>{const I=ivq(q);const s=new Set([0,2,I.t,/sus4/.test(q)?5:(I.t===3||I.f===6?5:5),I.f,/dim7/.test(q)?9:(I.f===6?8:9),I.s!=null&&I.s!==9?I.s:10]);if(/♭9/.test(q)){s.delete(2);s.add(1)}if(/♯11|♭5/.test(q)){s.delete(5);s.add(6)}if(/♭13/.test(q)){s.delete(9);s.add(8)}return[...s].sort((a,b)=>a-b)};
const timeToChange=()=>{try{const mt=$('mt').checked||$('bm').checked,ts=+$('ts').value||4;const base=nxt-performance.now();if(iv>=1e6)return 1e9;return mt?base+((ts-bt%ts)%ts)*iv:base}catch(e){return 1e9}};
const play=(a,t,m,spb,dest,v=1)=>{if(window.jmBassAlt&&jmBassAlt(a,t,m,spb,dest,v))return;const f=440*Math.pow(2,(m-69)/12);const dur=spb*.92;const g=a.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.55*v,t+.006);g.gain.exponentialRampToValueAtTime(.22,t+.18);g.gain.setValueAtTime(.22,t+dur*.8);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
const lp=a.createBiquadFilter();lp.type='lowpass';lp.Q.value=1.2;lp.frequency.setValueAtTime(1400,t);lp.frequency.exponentialRampToValueAtTime(380,t+.25);lp.connect(g);g.connect(dest);
const o1=a.createOscillator();o1.type='triangle';o1.frequency.value=f;const o2=a.createOscillator();o2.type='sine';o2.frequency.value=f;const g2=a.createGain();g2.gain.value=.8;o2.connect(g2);g2.connect(lp);o1.connect(lp);o1.start(t);o2.start(t);o1.stop(t+dur+.02);o2.stop(t+dur+.02)};
window.bassLog=[];window.jmBassPrev=(a,t)=>{[40,43,45,47].forEach((m,i)=>play(a,t+i*.42,m,.42,window.jmBus?jmBus(a,'bas'):a.destination))};
/* Walking bass, built on Ed Friedland's "Building Walking Bass Lines":
   - beat 1 of a chord is the TARGET: mostly the root, sometimes the 3rd or 5th (never the 7th)
   - the last beat(s) before the next chord APPROACH the next target:
       chromatic (½ step above/below), dominant (5th above / 4th below), scale (neighbouring scale tone),
       double chromatic (two ½ steps from one side) and the five indirect resolutions (enclosures)
   - the beats in between MOVE: scalewise (chord scale), arpeggiation (chord tones), R-5-8 framework,
       or chromatic motion; the line is chosen so it "times out" into the approach
   - the octave is used to change register; the line stays in the bass's middle range and never repeats a note */
window.bassBeat=(a,t,b,bpb,spb,dest,k,chord,next)=>{if(!chord)return;
const W=window.JMW||(window.JMW={pm:38,ck:'',plan:null,tgt:null,chain:null});
const L=28,H=52,CEN=39,pc=x=>((x%12)+12)%12,rnd=Math.random;
const tones=q=>{const I=ivq(q);return{t:I.t,f:I.f,s:I.s}};
const scl=q=>{q=String(q);
 if(/alt/.test(q))return[0,1,3,4,6,8,10];
 if(/dim7|^dim$|^o/.test(q))return[0,2,3,5,6,8,9,11];
 if(/m7♭5|ø|m11♭5/.test(q))return[0,1,3,5,6,8,10];
 if(/^m(?!aj)/.test(q)){if(/Maj|maj|^m6/.test(q))return[0,2,3,5,7,9,11];return[0,2,3,5,7,9,10]}
 if(/^aug|^\+/.test(q))return[0,2,4,6,8,10];
 const dom=/7|9|11|13/.test(q)&&!/maj|Maj|6/.test(q);
 if(!dom){if(/♯5/.test(q))return[0,2,4,6,8,9,11];if(/♯11|♭5/.test(q))return[0,2,4,6,7,9,11];return[0,2,4,5,7,9,11]}
 if(/♯5|♭5/.test(q)&&!/♭9|♯9/.test(q))return[0,2,4,6,8,10];
 if(/♭9|♯9/.test(q))return/♭13/.test(q)?[0,1,3,4,5,7,8,10]:[0,1,3,4,6,7,9,10];
 if(/♭13/.test(q))return[0,2,4,5,7,8,10];
 if(/♯11/.test(q))return[0,2,4,6,7,9,10];
 return[0,2,4,5,7,9,10]};
const oct=(p,ref,avoid)=>{let best=null,bs=1e9;for(let m=L;m<=H;m++){if(pc(m)!==pc(p)||m===avoid)continue;const s=Math.abs(m-ref)+.35*Math.abs(m-CEN)+rnd()*2;if(s<bs){bs=s;best=m}}return best==null?near(p,ref):best};
const pick=o=>{let s=0;o.forEach(x=>s+=x[2]);let r=rnd()*s;for(const x of o){r-=x[2];if(r<=0)return x}return o[o.length-1]};
/* think ahead: choose the target notes of the next chords together (best route through all of them),
   so the line has a shape: steady motion, room to walk between targets, no dead ends in the register */
const chain=(P0,n,list,bpb)=>{const cands=list.map((c,j)=>{const NT=tones(c[1]),out=[];const span=j+1<list.length?bpb:bpb;
  [['R',0,0]].forEach(/* the downbeat of every chord lands on its root */([d,iv,dc])=>{if(d!=='R'&&(n<3&&j===0||bpb<3))return;for(let m=L;m<=H;m++)if(pc(m)===pc(c[0]+iv)){const prev=W.chain&&W.chain[c[0]+'|'+c[1]];out.push({m,d,c:dc+.05*Math.abs(m-CEN)+(prev===m?-.5:0)+rnd()*.7})}});return out});
 const tc=(x,y,b)=>{const d=Math.abs(y-x),ideal=Math.max(2,Math.min(9,b*1.7));let c=Math.abs(d-ideal)*.35;if(d===0)c+=4;if(d>12)c+=(d-12)*.9;return c};
 let row=cands[0].map(z=>({z,cost:z.c+tc(P0,z.m,n),back:null}));
 for(let j=1;j<cands.length;j++)row=cands[j].map(z=>{let best=null;row.forEach(r=>{const c=r.cost+tc(r.z.m,z.m,bpb)+z.c;if(!best||c<best.cost)best={z,cost:c,back:r}});return best});
 let e=row.reduce((a,b)=>b.cost<a.cost?b:a);const path=[];while(e){path.unshift(e.z);e=e.back}
 W.chain={};list.forEach((c,j)=>{if(path[j])W.chain[c[0]+'|'+c[1]]=path[j].m});return path};
const plan=(P0,n,ch,nx,bpb)=>{const R0=ch[0],q=String(ch[1]),S=scl(q),CT=tones(q),inS=x=>S.includes(pc(x-R0));
 const ahead=(window.jmBassAhead?jmBassAhead(3):[]).filter(Boolean);
 const path=chain(P0,n,[nx,...ahead],bpb||4);const T=path.length?path[0].m:oct(nx[0],P0),deg=path.length?path[0].d:'R';
 const up=[1,2].map(d=>T+d).find(inS),lo=[1,2].map(d=>T-d).find(inS);
 /* the note before the target is always a half step or a whole step away from it (no dominant leaps) */
 const O=[['chr',[T+1],3],['chr',[T-1],3]];
 if(up!=null)O.push(['sc',[up],2.4]);if(lo!=null)O.push(['sc',[lo],1.4]);
 if(n>=3){O.push(['dchr',[T+2,T+1],.45],['dchr',[T-2,T-1],.45],['ind',[T-1,T+1],.22],['ind',[T+1,T-1],.22]);
  if(up!=null)O.push(['ind',[T-1,up],.22],['ind',[up,T-1],.22]);if(lo!=null)O.push(['ind',[lo,T+1],.22])}
 const ok=O.filter(o=>o[1].every(x=>x>=L&&x<=H)&&o[1][0]!==P0&&o[1].length<n+(n===1?1:0));
 const ok2=ok.filter(o=>{const z=Math.abs(o[1][o[1].length-1]-T);return z===1||z===2});const ap=pick(ok2.length?ok2:[['chr',[T+(P0<T?-1:1)],1]]);const tail=ap[1].slice(0,n),mc=n-tail.length;
 /* the middle of the bar: one kind of motion per chord */
 let fits=false;if(mc>0){const dir=Math.sign(tail[0]-P0);if(dir){let x=P0,st=0;while(x!==tail[0]&&st<=mc+1){x+=dir;if(inS(x)||x===tail[0])st++}fits=st===mc+1}}
 const sty=pick([['scale',0,fits?9:4],['arp',0,3],['frame',0,1.5],['chrom',0,mc<=3?1.2:0]])[0];
 const ct=[0,CT.t,CT.f,CT.s==null?12:CT.s].map(x=>pc(x));
 const okN=x=>sty==='chrom'?true:sty==='scale'?inS(x):sty==='frame'?[0,pc(CT.f)].includes(pc(x-R0)):ct.includes(pc(x-R0));
 const cost=seq=>{let c=0,dir=0;for(let i=1;i<seq.length;i++){const d=seq[i]-seq[i-1],ad=Math.abs(d),last=i===seq.length-1;
   if(d===0)c+=8;if(ad>9)c+=(ad-9)*1.5;
   const sd=Math.sign(d);if(dir&&sd&&sd!==dir)c+=sty==='arp'?.4:sty==='chrom'?2:1;if(sd)dir=sd;
   if(!last){if(sty==='scale')c+=ad>2?(ad-2)*1.4:0;else if(sty==='arp')c+=ad<3?2:0;else if(sty==='chrom')c+=ad!==1?3:0}
   else if(ap[0]!=='dom'&&ad>5)c+=(ad-5)*.8}
  seq.slice(1).forEach(x=>c+=.06*Math.abs(x-CEN));return c+rnd()*1.3};
 const cand=[];for(let x=Math.max(L,P0-12);x<=Math.min(H,P0+12);x++)if(okN(x))cand.push(x);
 let mid=[];if(mc>0&&cand.length){
  if(mc<=3){let best=null,bc=1e9;const rec=(acc)=>{if(acc.length===mc){const c=cost([P0,...acc,tail[0]]);if(c<bc){bc=c;best=acc.slice()}return}for(const x of cand){acc.push(x);rec(acc);acc.pop()}};rec([]);mid=best||[]}
  else{let p=P0;for(let i=0;i<mc;i++){let best=null,bc=1e9;const left=mc-i;for(const x of cand){if(x===p)continue;const c=cost([p,x])+Math.max(0,Math.abs(x-tail[0])-2.5*left)*1.5;if(c<bc){bc=c;best=x}}mid.push(best);p=best}}}
 while(mid.length<mc)mid.push(mid.length?mid[mid.length-1]+2:P0+2);
 return{ns:[...mid,...tail],ws:[...mid.map(()=>sty),...tail.map(()=>ap[0])],tgt:{key:nx[0]+'|'+nx[1],m:T,why:deg}}};
const key=chord[0]+'|'+chord[1];let m,why;
if(k===0||key!==W.ck||(!W.plan&&k<=0)){W.ck=key;W.plan=null;W.down=1;
 /* the downbeat always lands on the root: the planned target (reached by the approach) when there was one, otherwise the nearest root */
 if(W.tgt&&W.tgt.key===key&&W.tgt.m!==W.pm&&pc(W.tgt.m-chord[0])===0){m=W.tgt.m;why='T'+W.tgt.why}else{m=oct(chord[0],W.pm,W.pm);why='TR'}W.tgt=null}
else{W.down=0;if(!W.plan||!W.plan.ns.length){const P=plan(W.pm,Math.max(1,k),chord,next||chord,bpb);W.plan=P;W.tgt=P.tgt}
 m=W.plan.ns.shift();why=W.plan.ws.shift()}
if(m==null||!isFinite(m)){m=oct(chord[0],W.pm,W.pm);why='R'}
m=Math.max(L,Math.min(H,m));if(m===W.pm)m=W.down?(m+12<=H?m+12:m-12):m+(m>=H-1?-2:2);W.pm=m;pm=m;
try{bassLog.push(key+' '+why+':'+m);if(bassLog.length>64)bassLog.shift()}catch(e){}
/* swing eighths: now and then a beat is split long-short (2/3 + 1/3) and the short note leads into the next one:
   a chromatic step into it, a ghosted repeat, or an octave skip. Never twice in a row, not on very fast tempos */
const v=b===0?1.1:(b%2?.95:.88);let nx2=null;if(W.plan&&W.plan.ns.length&&k>1)nx2=W.plan.ns[0];else if(W.tgt)nx2=W.tgt.m;
const pr=k===1?.5:(b%2===1?.38:.2);
if(spb>=.3&&!W.sw&&nx2!=null&&rnd()<pr){const r=rnd();let e,ev=.62;
 const intoT=k===1;if(r<.5){e=nx2+(m<nx2?-1:1);if(e===m)e=nx2+(m<nx2?1:-1)}else if(r<.78||intoT){e=m;ev=.42}else{e=m+(m+12<=H?12:-12)}
 e=Math.max(L,Math.min(H,e));W.sw=1;try{bassLog.push(key+' 8th:'+e)}catch(_){}
 const s1=spb*2/3;play(a,t,m,s1,dest,v);play(a,t+s1,e,spb-s1,dest,ev)}
else{W.sw=0;play(a,t,m,spb,dest,v)}};})();;

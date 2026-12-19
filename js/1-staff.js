/* ======================= Staff finishing pass (runs inside render) ======================= */
/* ---------- after every chord render: finish the staff in one synchronous pass ---------- */
function afterRender(){if(window.pmUpd)setTimeout(pmUpd,0);if(window.jmFitNames)setTimeout(jmFitNames,0);
  const sv=document.getElementById('svg'),NS='http://www.w3.org/2000/svg';
  /* bass staff under the treble staff, with the key signature repeated */
  const L=[...sv.querySelectorAll(':scope>line.l')].filter(l=>+l.getAttribute('x2')-+l.getAttribute('x1')>100);
  let t0=106,bt=202,sp=12;
  if(L.length>=5){const ys=L.map(l=>+l.getAttribute('y1')).sort((a,b)=>a-b);sp=ys[1]-ys[0];t0=ys[0];const tb=ys[4],x1=L[0].getAttribute('x1'),x2=L[0].getAttribute('x2');
    const NE=[...sv.querySelectorAll('ellipse.n')].map(e=>+e.getAttribute('cy'));bt=Math.max(214,tb+4*sp,Math.max(tb,...NE)+2.5*sp);
    let h='';for(let i=0;i<5;i++)h+=`<line class="l" x1="${x1}" x2="${x2}" y1="${bt+i*sp}" y2="${bt+i*sp}"/>`;
    h+=`<line class="l bbar" x1="${x1}" x2="${x1}" y1="${t0}" y2="${bt+4*sp}"/>`+bassSVG(30,bt+sp);
    const g=document.createElementNS(NS,'g');g.setAttribute('class','bst');g.innerHTML=h;
    sv.querySelectorAll(':scope>g:not([class]):not([data-nx])').forEach(k=>{const w=document.createElementNS(NS,'g');w.setAttribute('transform',`translate(7 ${bt-t0+sp})`);w.append(k.cloneNode(true));g.append(w)});
    sv.prepend(g);
    /* left-hand notes of the voicing on the bass staff */
    {const JB=window.JMBASS;if(JB&&JB.ns.length){const yb=k=>bt+(26-k)*sp/2;let hh='',la=null;
      JB.ns.forEach(n=>{const x=JB.X+n.sh,y=yb(n.idx);
        for(let k=28;k<=n.idx;k+=2)hh+=`<line class="l" x1="${x-14}" x2="${x+14}" y1="${yb(k)}" y2="${yb(k)}"/>`;
        for(let k=16;k>=n.idx;k-=2)hh+=`<line class="l" x1="${x-14}" x2="${x+14}" y1="${yb(k)}" y2="${yb(k)}"/>`;
        hh+=`<ellipse class="nh" cx="${x}" cy="${y}" rx="9.5" ry="6"/><ellipse class="n" cx="${x}" cy="${y}" rx="9.5" ry="6"/><ellipse class="h" cx="${x}" cy="${y}" rx="4.6" ry="3" transform="rotate(-35 ${x} ${y})"/>`;
        if(n.a!=(JB.kmap[n.idx%7]||0)){let ax=JB.X-22;if(la&&Math.abs(la.y-y)<30)ax=la.x-11;la={x:ax,y};hh+=`<g data-nx="${x}" data-ny="${y}" transform="translate(${ax} ${y}) scale(.78) translate(${-ax} ${-y})">${acc(n.a==0?3:n.a,ax,y)}</g>`}
        hh+=`<text class="dl rh" x="${x+20}" y="${y+5}">${lab(n,JB.q).replace(/[♭♯]/g,'')}</text>`;
        window.CHN.push({x,y,m:mi(n)-12})});
      const gb=document.createElementNS(NS,'g');gb.setAttribute('class','bnotes');gb.innerHTML=hh;sv.append(gb)}}
    const vb=sv.getAttribute('viewBox').split(/\s+/).map(Number);sv.setAttribute('viewBox',`${vb[0]} ${vb[1]} ${vb[2]} ${Math.max(vb[3],bt+4*sp+16-vb[1])}`)}
  /* function labels: one fixed pill look beside the notes */
  {const SUF={1:'ROOT',2:'2ND',3:'3RD',4:'4TH',5:'5TH',6:'6TH',7:'7TH',9:'9TH',11:'11TH',13:'13TH'};
   const lab=t=>{const m=String(t).trim().match(/^([♭♯]*)(\d+)$/);return m?m[1]+(SUF[m[2]]||m[2]+'TH'):String(t).toUpperCase()};
   const seen=new Set(),D=[...sv.querySelectorAll('text.dl')].filter(t=>{const k=lab(t.textContent)+'@'+Math.round(+t.getAttribute('y'));if(seen.has(k))return false;seen.add(k);return true});
   const N=[...sv.querySelectorAll('ellipse.n')].map(e=>({x:+e.getAttribute('cx'),y:+e.getAttribute('cy'),r:+e.getAttribute('rx')||9}));
   if(D.length&&N.length){const left=Math.max(...N.map(o=>o.x+o.r))+4,mx=Math.min(...N.map(o=>o.x));
    const LB=D.map(t=>({t:lab(t.textContent),y:+t.getAttribute('y')-5})).filter(l=>N.some(o=>Math.abs(o.y-l.y)<2)).sort((a,b)=>b.y-a.y);
    if(LB.length){const SIMPL=sv.id==='svg'&&document.body.classList.contains('jmsimple');const W=SIMPL?32+Math.max(0,Math.max(...LB.map(l=>l.t.length))-4)*4.8:40+Math.max(0,Math.max(...LB.map(l=>l.t.length))-4)*6,P=SIMPL?W:W+4,H=11,COL=[];
     LB.forEach(l=>{const n=N.find(o=>Math.abs(o.y-l.y)<2);let c=(!SIMPL&&n&&n.x>mx+2)?1:0;while(COL[c]&&COL[c].some(y=>Math.abs(y-l.y)<(SIMPL?H-.01:H+.9)))c++;(COL[c]=COL[c]||[]).push(l.y);l.c=c});
     let right=0,h='';LB.forEach(l=>{const x=left+l.c*P;right=Math.max(right,x+W);
      h+=`<rect class="vtbg" x="${x.toFixed(2)}" y="${(l.y-(SIMPL?H-2.2:H)/2).toFixed(2)}" width="${W}" height="${SIMPL?H-2.2:H}" rx="${SIMPL?2.6:3}"/><text class="vtl" x="${(x+W/2+.44).toFixed(2)}" y="${l.y.toFixed(2)}" dy=".37em" text-anchor="middle">${l.t.replace(/\d+/g,'<tspan class="rnd">$&</tspan>')}</text>`});
     sv.insertAdjacentHTML('beforeend',h);
     /* each box hugs its own label: measured in the label's own font, columns packed by their widest box */
     try{const R=[...sv.querySelectorAll('rect.vtbg')].slice(-LB.length),Tx=[...sv.querySelectorAll('text.vtl')].slice(-LB.length);const cs=getComputedStyle(Tx[0]);const cv=window.__jmvtc||(window.__jmvtc=document.createElement('canvas').getContext('2d'));cv.font=`${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;const ls=parseFloat(cs.letterSpacing)||0,PAD=SIMPL?2.4:3.6;
      const bw=LB.map(l=>cv.measureText(l.t).width+ls*(l.t.length-1)+2*PAD);if(bw.every(v=>v>2*PAD)){const CW=[];LB.forEach((l,i)=>CW[l.c]=Math.max(CW[l.c]||0,bw[i]));const CX=[];CW.forEach((w,c)=>CX[c]=c?CX[c-1]+(CW[c-1]||0)+(SIMPL?0:4):left);right=0;
       LB.forEach((l,i)=>{const x=CX[l.c],w=bw[i];R[i].setAttribute('x',x.toFixed(2));R[i].setAttribute('width',w.toFixed(2));Tx[i].setAttribute('x',(x+w/2).toFixed(2));right=Math.max(right,x+w)})}}catch(_){}
     const vb=sv.getAttribute('viewBox').split(/\s+/).map(Number),ov=right+1-(vb[0]+vb[2]);if(ov>0)sv.setAttribute('viewBox',[vb[0],vb[1],vb[2]+ov,vb[3]].join(' '))}}}
  /* size: one fixed scale for every chord, so the staff never jumps */
  {const K=(sv.id==='svg'&&window.JM_K)||0.8748,vb=sv.getAttribute('viewBox').split(/\s+/).map(Number);vb[2]=(sv.id==='svg'&&document.body.classList.contains('jmsimple'))?(vb[0]=-9,222):Math.max(vb[2],289);vb[3]=(sv.id==='svg'&&document.body.classList.contains('jmsimple'))?(vb[1]=63,133):(sv.id==='svg'?(vb[1]=80,190):Math.max(vb[3],224));sv.setAttribute('viewBox',vb.join(' '));sv.querySelectorAll('line.l').forEach(l=>{if(l.getAttribute('y1')===l.getAttribute('y2')&&(+l.getAttribute('x2'))-(+l.getAttribute('x1'))>100)l.setAttribute('x2',vb[0]+vb[2]-8)});sv.style.width=(vb[2]*K).toFixed(1)+'px';sv.style.height=(vb[3]*K).toFixed(1)+'px';
   sv.parentNode.style.setProperty('--mid',(((t0+bt+4*sp)/2-vb[1])*K).toFixed(1)+'px');sv.parentNode.style.setProperty('--tm',((t0+2*sp-vb[1])*K).toFixed(1)+'px');sv.parentNode.style.setProperty('--bm',((bt+2*sp-vb[1])*K).toFixed(1)+'px')}
  /* mode name: shorter forms; the symmetric scales get no highlight */
  {const n=document.querySelector('#sc .scn');if(n){const t=n.textContent,sym=/^(whole.half|half.whole)/i.test(t);document.body.classList.toggle('nohl',sym||/^altered/i.test(t));
    const t2=t.replace(/\s+diminished$/i,'');if(t2!==t)n.textContent=t2}}
  /* key name */
  {const kk=document.querySelector('.kr:checked');if((!kk||kk.value==='')&&!window.VKEY&&cur&&window.pickKey&&!afterRender.busy){window.VKEY=pickKey(cur);afterRender.busy=1;window.QUIET=1;try{render(cur)}finally{window.QUIET=0;afterRender.busy=0}return}
   const k=document.getElementById('kdk'),hk=document.body.classList.contains('hnumk');k.classList.toggle('kdo',hk);k.innerHTML=hk?'–':gl(keyName()||'C major')}
  if(window.vShow)vShow();
};

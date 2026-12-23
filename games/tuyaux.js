/* Playza : jeu « tuyaux » : tourner les tuyaux pour arroser toutes les fleurs du jardin. Jardins créés à l'infini. */
PZG.tuyaux=function(root,ctx){
  const FL=['🌷','🌻','🌹','🌼','🌸','🪻','🍅','🍓','🥕','🎃','🌵','🍄'];
  let S=ctx.saved,over=false;
  const niv=()=>PZ.store.get('tuyaux_niv',1);
  /* côtés : 1 haut, 2 droite, 4 bas, 8 gauche */
  const tourne=(m,k)=>{for(let i=0;i<k;i++)m=((m<<1)|(m>>3))&15;return m};
  const vois=(i,b)=>{const r=Math.floor(i/S.c),c=i%S.c;return b===1?(r?i-S.c:-1):b===2?(c<S.c-1?i+1:-1):b===4?(r<S.l-1?i+S.c:-1):(c?i-1:-1)};
  const opp=b=>b<4?b*4:b/4;
  function mouille(){const vu=new Set([S.src]),p=[S.src];while(p.length){const a=p.pop();for(const b of[1,2,4,8])if(S.t[a]&b){const v=vois(a,b);if(v>=0&&S.t[v]&opp(b)&&!vu.has(v)){vu.add(v);p.push(v)}}}return vu}
  function neuf(){
    const n=niv(),c=Math.min(8,4+Math.floor((n+1)/3)),l=Math.min(10,5+Math.floor((n+1)/3));S={n,c,l,k:0,e:PZ.shuffle(FL.slice()).slice(0,3)};
    const N=c*l,t=Array(N).fill(0);S.src=PZ.ri(N);const vu=new Set([S.src]),act=[S.src];
    while(act.length){const q=Math.random()<.65?act.length-1:PZ.ri(act.length),a=act[q],o=PZ.shuffle([1,2,4,8]).filter(b=>{const v=vois(a,b);return v>=0&&!vu.has(v)});
      const nb=[1,2,4,8].filter(b=>t[a]&b).length;if(!o.length||nb>=3){act.splice(q,1);continue}const b=o[0],v=vois(a,b);t[a]|=b;t[v]|=opp(b);vu.add(v);act.push(v)}
    if(vu.size<N)return neuf();
    S.mini=0;S.f=t.map((m,i)=>i!==S.src&&[1,2,4,8].includes(m)?PZ.ri(3)+1:0);
    S.t=t.map(m=>{const k=PZ.ri(4);let x=tourne(m,k),j=0;while(tourne(x,j)!==m)j++;S.mini+=j;return x});
    if(mouille().size===N||S.mini<4)neuf();
  }
  if(!S)neuf();
  const save=()=>{if(!over)ctx.save(S)};
  function trace(m,eau,i){const s=eau?'#3fa9f5':'#93a1ad',b=(x,y)=>`M20 20L${x} ${y}`;
    const d=(m&1?b(20,0):'')+(m&2?b(40,20):'')+(m&4?b(20,40):'')+(m&8?b(0,20):'');
    return `<svg viewBox="0 0 40 40"><path d="${d}" stroke="#10243a" stroke-opacity=".35" stroke-width="15" stroke-linecap="butt" fill="none"/><circle cx="20" cy="20" r="7.5" fill="#10243a" fill-opacity=".35"/><path d="${d}" stroke="${s}" stroke-width="10" fill="none"/><circle cx="20" cy="20" r="5" fill="${s}"/>${i===S.src?'<circle cx="20" cy="20" r="12" fill="#ff5a4e" stroke="#fff" stroke-width="2.5"/><path d="M20 12c4 6 6 8 6 11a6 6 0 0 1-12 0c0-3 2-5 6-11z" fill="#fff"/>':''}</svg>`}
  function draw(){
    const w=mouille(),nf=S.f.filter(x=>x).length,ok=S.f.filter((x,i)=>x&&w.has(i)).length;ctx.score(S.k);
    root.innerHTML=`<p class="hint">Jardin <b>${S.n}</b> · Fleurs arrosées : <b>${ok}</b>/${nf}</p>
    <div class="tuy ${over?'fini':''}" style="grid-template-columns:repeat(${S.c},minmax(0,1fr));max-width:${S.c*60}px">${S.t.map((m,i)=>`<button data-i="${i}" class="${w.has(i)?'eau':''}" aria-label="Tuyau">${trace(m,w.has(i),i)}${S.f[i]?`<span class="${w.has(i)?'ok':''}">${w.has(i)?S.e[S.f[i]-1]:'🌱'}</span>`:''}</button>`).join('')}</div>
    <p class="help">Touche un tuyau pour le tourner. L'eau part de la goutte rouge et doit atteindre tout le jardin.</p>`;
  }
  root.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b||over)return;const i=+b.dataset.i;S.t[i]=tourne(S.t[i],1);S.k++;save();
    if(mouille().size===S.c*S.l){over=true;PZ.store.set('tuyaux_niv',S.n+1);const x=S.k-S.mini;setTimeout(()=>ctx.end('Tout le jardin fleurit !',`Jardin ${S.n} arrosé en ${S.k} tours de tuyau (le mieux : ${S.mini}).`,x<=S.mini*.15?5:x<=S.mini*.5?4:x<=S.mini?3:2,'Jardin suivant'),1100)}
    draw()});
  root._dbg=()=>({S,over,mouille,tourne,vois});
  save();draw();
};
PZG.tuyaux.resumable=true;

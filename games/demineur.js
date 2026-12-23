/* Playza : jeu « demineur » (des taupes au lieu des mines ; chaque terrain se résout sans jamais deviner) */
PZG.demineur=function(root,ctx){
  const NIV={1:[8,9,10],2:[9,12,20],3:[10,15,32]};/* colonnes, lignes, taupes */
  let S=null,pose=false,over=false,tic=0,appui=0,long=false;
  const save=()=>{if(!over)ctx.save(S)};
  const vois=i=>{const r=Math.floor(i/S.c),k=i%S.c,o=[];for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if((a||b)&&r+a>=0&&r+a<S.l&&k+b>=0&&k+b<S.c)o.push((r+a)*S.c+k+b);return o};
  /* résolution logique : cases sûres et taupes certaines, comparaison des nombres deux à deux, puis compte des taupes */
  function logique(m,dep,V){
    const N=S.c*S.l,n=m.map((x,i)=>x?-1:V[i].filter(j=>m[j]).length),vu=Array(N).fill(0),mk=Array(N).fill(0);let nv=0,nm=0;
    const ouvre=i=>{const p=[i];while(p.length){const x=p.pop();if(vu[x])continue;vu[x]=1;nv++;if(!n[x])for(const j of V[x])if(!vu[j])p.push(j)}};
    ouvre(dep);
    for(let g=0;g<400;g++){
      if(nv===N-S.t)return true;let av=false;const C=[];
      for(let i=0;i<N;i++)if(vu[i]&&n[i]>0){const h=V[i].filter(j=>!vu[j]&&!mk[j]);if(!h.length)continue;const r=n[i]-V[i].filter(j=>mk[j]).length;
        if(r===0){h.forEach(ouvre);av=true}else if(r===h.length){h.forEach(j=>{mk[j]=1;nm++});av=true}else C.push([h,r])}
      if(av)continue;
      for(let a=0;a<C.length&&!av;a++)for(let b=0;b<C.length;b++){if(a===b)continue;const [A,x]=C[a],[Bb,y]=C[b];if(!Bb.some(j=>A.includes(j)))continue;
        const d=Bb.filter(j=>!A.includes(j));if(!d.length)continue;
        const inc=A.every(j=>Bb.includes(j));
        if(y-x===d.length){d.forEach(j=>{if(!mk[j]){mk[j]=1;nm++}});av=true;break}/* même si A n'est pas inclus dans B */
        if(inc&&y===x){d.forEach(ouvre);av=true;break}}
      if(av)continue;
      if(nm===S.t){for(let i=0;i<N;i++)if(!vu[i]&&!mk[i])ouvre(i);continue}
      return false;
    }
    return false;
  }
  function plante(dep){
    const N=S.c*S.l,V=[...Array(N).keys()].map(vois),z=new Set([dep,...V[dep]]),lib=[...Array(N).keys()].filter(i=>!z.has(i));
    let m;const t0=performance.now();S.sur=1;
    do{m=Array(N).fill(0);PZ.shuffle(lib).slice(0,S.t).forEach(i=>m[i]=1);if(logique(m,dep,V))break;
      if(performance.now()-t0>2500){S.t=Math.max(5,S.t-1)}/* appareil très lent : une taupe de moins */
    }while(true);
    S.m=m;
  }
  const nbr=i=>vois(i).filter(j=>S.m[j]).length;
  function ouvre(i){const p=[i];while(p.length){const x=p.pop();if(S.v[x]||S.d[x])continue;S.v[x]=1;if(!nbr(x))p.push(...vois(x))}}
  function drapeau(i){if(over||S.v[i]||!S.m)return;S.d[i]=S.d[i]?0:1;save();draw()}
  function creuse(i){
    if(over||S.d[i])return;
    if(!S.m)plante(i);
    let l=[i];
    if(S.v[i]){const V=vois(i);if(!nbr(i)||V.filter(j=>S.d[j]).length!==nbr(i))return;l=V.filter(j=>!S.d[j]&&!S.v[j])}
    const boum=l.filter(j=>S.m[j]);
    if(boum.length){over=true;clearInterval(tic);boum.forEach(j=>S.v[j]=2);draw();return setTimeout(()=>ctx.end('Une taupe !','Tu as réveillé une taupe. Les autres sont affichées sur le terrain.',0,'Nouveau terrain'),1300)}
    l.forEach(ouvre);
    if(S.v.filter(x=>x).length===S.c*S.l-S.t){over=true;clearInterval(tic);draw();return setTimeout(()=>ctx.end('Jardin sauvé !',`${S.t} taupes évitées en ${temps(S.s)}.`,S.niv+2,'Nouveau terrain'),700)}
    save();draw();
  }
  const temps=s=>s<60?`${s} s`:`${Math.floor(s/60)} min ${String(s%60).padStart(2,'0')}`;
  function draw(){
    const nd=S.d.filter(x=>x).length;ctx.score(S.t-nd);
    root.innerHTML=`<div class="dmb"><button class="btn ${pose?'':'p'}" data-m="0">⛏️ Creuser</button><button class="btn ${pose?'p':''}" data-m="1">🚩 Drapeau</button><span id="dt">${temps(S.s)}</span></div>
    <div class="dem" style="grid-template-columns:repeat(${S.c},minmax(0,1fr))">${S.v.map((v,i)=>{const n=v===1&&S.m?nbr(i):0,t=over&&S.m&&S.m[i];return `<button data-i="${i}" class="${v===2?'boum':v?'v n'+n:''}" aria-label="Case">${v===2||(t&&!S.d[i])?'🐹':S.d[i]?'🚩':n||''}</button>`}).join('')}</div>
    <p class="help">${S.m?'Chaque chiffre compte les taupes cachées autour. Appui long : drapeau.':'Touche une case pour commencer : la première est toujours sans danger.'}</p>`;
  }
  function pret(){
    root.addEventListener('contextmenu',e=>{const b=e.target.closest('[data-i]');if(b){e.preventDefault();if(!long)drapeau(+b.dataset.i)}});
    root.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-i]');clearTimeout(appui);long=false;if(b&&e.button===0)appui=setTimeout(()=>{long=true;drapeau(+b.dataset.i)},420)});
    for(const n of['pointerup','pointercancel','pointerleave'])root.addEventListener(n,()=>clearTimeout(appui));
    root.addEventListener('pointermove',e=>{if(Math.abs(e.movementX)+Math.abs(e.movementY)>12)clearTimeout(appui)});
    root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
      if(b.dataset.m!=null){pose=b.dataset.m==='1';return draw()}
      if(b.dataset.i==null)return;if(long){long=false;return}
      const i=+b.dataset.i;pose&&!S.v[i]?drapeau(i):creuse(i)});
    tic=setInterval(()=>{if(!ctx.active())return clearInterval(tic);if(!S.m||over||document.hidden||PZ.fenetre())return;S.s++;const t=root.querySelector('#dt');if(t)t.textContent=temps(S.s);if(S.s%5===0)save()},1000);
    draw();
  }
  root._dbg=()=>({S,over,logique,vois,nbr});
  if(ctx.saved){S=ctx.saved;pret()}
  else PZ.choix(root,'demineur',[{id:'niv',t:'Taille du terrain',def:1,opts:[[1,'Potager','10 taupes'],[2,'Verger','20 taupes'],[3,'Grand parc','32 taupes']]}],v=>{
    const [c,l,t]=NIV[v.niv];S={niv:v.niv,c,l,t,m:null,v:Array(c*l).fill(0),d:Array(c*l).fill(0),s:0};pret()});
};
PZG.demineur.resumable=true;

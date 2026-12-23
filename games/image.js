/* Playza : jeu « image » cachée (logique). Un pictogramme du téléphone est transformé en grille ;
   on ne garde que les grilles qui se résolvent par la logique, sans deviner. */
PZG.image=function(root,ctx){
  const MOTIFS='🍎🍐🍋🍌🍉🍇🍓🍒🍑🍍🥝🥑🍆🥕🌽🌶️🍄🥐🍞🧀🍔🍟🍕🌭🍦🍩🍪🎂🍰🧁🍭🍬☕🍵🍺🍷🐶🐱🐭🐹🐰🦊🐻🐼🐨🐯🦁🐮🐷🐸🐵🐔🐧🐦🐤🦆🦅🦉🐺🐴🦄🐝🐛🦋🐌🐞🐢🐍🐙🦑🦀🐟🐬🐳🦈🐘🐪🐑🐐🐓🦃🐇🌵🎄🌲🌳🌴🌱🍀🍁🌷🌹🌻🌙⭐⚡🔥🌈☂️⛄🚗🚕🚌🚓🚑🚒🚜🚲🛵🚂✈️🚀🚁⛵🚢⚓🏠🏰⛺🗼⚽🏀🏈⚾🎾🎳🎯🎲🎸🎺🎻🥁🎹🎧🎤🎁🎈🎀🏆👑💎💍👓👕👖👗👟👠🎩🧢⏰💡🔑🔨✂️📞📷📺💻📚✏️🔔❤️🌍🧲🪁🧸🎃👻🤖👽💀'.trim();
  const seg=t=>{try{return [...new Intl.Segmenter('fr',{granularity:'grapheme'}).segment(t)].map(x=>x.segment)}catch(e){return [...t].filter(c=>c!=='\uFE0F')}};
  const L=seg(MOTIFS);
  let S=ctx.saved||null,over=false,mode=1,peint=null;
  const indices=l=>{const o=[];let n=0;for(const v of l){if(v===1)n++;else if(n){o.push(n);n=0}}if(n)o.push(n);return o};
  /* cases certaines d'une ligne : intersection de tous les placements possibles */
  function ligne(ind,etat){
    const n=etat.length,ou=Array(n).fill(0),non=Array(n).fill(0);let tot=0;const cur=Array(n).fill(0);
    const f=(k,p)=>{if(k===ind.length){for(let i=p;i<n;i++)if(etat[i]===1)return;tot++;for(let i=0;i<n;i++)cur[i]?ou[i]++:non[i]++;return}
      const r=ind.slice(k).reduce((a,b)=>a+b+1,-1);
      for(let s=p;s+r<=n;s++){if(s>p&&etat[s-1]===1)break;let ok=true;for(let i=s;i<s+ind[k];i++)if(etat[i]===2){ok=false;break}
        if(ok&&s+ind[k]<n&&etat[s+ind[k]]===1)ok=false;if(!ok)continue;for(let i=s;i<s+ind[k];i++)cur[i]=1;f(k+1,s+ind[k]+(s+ind[k]<n?1:0));for(let i=s;i<s+ind[k];i++)cur[i]=0}};
    f(0,0);return tot?etat.map((v,i)=>v||(ou[i]===tot?1:non[i]===tot?2:0)):null;
  }
  function faisable(m,n){
    const R=[...Array(n).keys()].map(r=>indices(m.slice(r*n,r*n+n))),K=[...Array(n).keys()].map(c=>indices(m.filter((_,i)=>i%n===c)));
    const g=Array(n*n).fill(0);let av=true;
    while(av){av=false;for(let q=0;q<2*n;q++){const id=[...Array(n).keys()].map(k=>q<n?q*n+k:k*n+q-n),e=id.map(i=>g[i]);if(!e.includes(0))continue;const o=ligne(q<n?R[q]:K[q-n],e);if(!o)return false;o.forEach((v,k)=>{if(v&&!g[id[k]]){g[id[k]]=v;av=true}})}}
    return !g.includes(0);
  }
  function pixels(em,n,mir){
    const T=n*8,c=document.createElement('canvas');c.width=c.height=T*2;const x=c.getContext('2d',{willReadFrequently:true});
    x.font=`${T}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;x.textAlign='center';x.textBaseline='middle';if(mir){x.translate(T*2,0);x.scale(-1,1)}x.fillText(em,T,T);
    const d=x.getImageData(0,0,T*2,T*2).data;let a=T*2,b=0,e=T*2,f=0;
    for(let i=0;i<T*T*4;i++)if(d[i*4+3]>100){const X=i%(T*2),Y=Math.floor(i/(T*2));a=Math.min(a,X);b=Math.max(b,X);e=Math.min(e,Y);f=Math.max(f,Y)}
    if(b<=a)return null;const s=Math.max(b-a,f-e)+1,ox=(a+b+1-s)/2,oy=(e+f+1-s)/2,o=[];
    for(let r=0;r<n;r++)for(let k=0;k<n;k++){let R=0,G=0,B=0,A=0,q=0;for(let y=0;y<4;y++)for(let z=0;z<4;z++){const X=Math.round(ox+(k+(z+.5)/4)*s/n),Y=Math.round(oy+(r+(y+.5)/4)*s/n);q++;if(X<0||Y<0||X>=T*2||Y>=T*2)continue;const i=(Y*T*2+X)*4,al=d[i+3]/255;R+=d[i]*al;G+=d[i+1]*al;B+=d[i+2]*al;A+=al}
      o.push(A?{a:A/q,c:[R/A,G/A,B/A].map(Math.round)}:{a:0,c:[0,0,0]})}
    return o;
  }
  /* rend une grille à partir d'un motif : silhouette, ou parties sombres et vives, selon ce qui est résoluble */
  function grille(em,n){
    const p=pixels(em,n,PZ.ri(2));if(!p)return null;
    const lum=q=>.3*q.c[0]+.59*q.c[1]+.11*q.c[2],ls=p.filter(q=>q.a>.5).map(lum).sort((a,b)=>a-b);if(ls.length<n*n*.25)return null;
    const essais=[.6,.7,.5,.8,1,.4].map(t=>ls[Math.min(ls.length-1,Math.floor(ls.length*t))]);
    for(const t of essais){const m=p.map(q=>q.a>.5&&lum(q)<=t+.01?1:0),k=m.reduce((a,b)=>a+b,0)/(n*n);if(k<.28||k>.74)continue;
      if(new Set([...Array(n).keys()].map(r=>m.slice(r*n,r*n+n).join(''))).size<n*.6)continue;/* trop répétitif */
      if(faisable(m,n))return {sol:m,col:p.map(q=>q.a>.35?`rgb(${q.c.join()})`:'')}}
    return null;
  }
  /* secours si l'appareil n'a pas de pictogrammes : un masque symétrique au hasard */
  function hasard(n){let m;do{m=Array(n*n).fill(0);for(let r=0;r<n;r++)for(let c=0;c<Math.ceil(n/2);c++)m[r*n+c]=m[r*n+n-1-c]=Math.random()<.62?1:0}while(!faisable(m,n));const h=PZ.ri(360);return {sol:m,col:m.map((v,i)=>v?`hsl(${h+Math.floor(i/n)*12},70%,52%)`:'')}}
  function neuf(n){for(let k=0;k<30;k++){const i=PZ.fresh('image'+n,L.length),g=grille(L[i],n);if(g)return {...g,em:L[i]}}return {...hasard(n),em:''}}
  const lig=r=>S.g.slice(r*S.n,r*S.n+S.n),col=c=>S.g.filter((_,i)=>i%S.n===c),eg=(a,b)=>a.join()===b.join();
  function draw(){
    const n=S.n,R=[...Array(n).keys()];ctx.score(S.g.filter((v,i)=>v===1).length);
    if(over){root.innerHTML=`<p class="status">Image trouvée ! ${S.em}</p><div class="img fin" style="grid-template-columns:repeat(${n},minmax(0,1fr))">${S.col.map(c=>`<span style="background:${c||'transparent'}"></span>`).join('')}</div>`;return}
    root.innerHTML=`<div class="dmb"><button class="btn ${mode===1?'p':''}" data-m="1">■ Noircir</button><button class="btn ${mode===2?'p':''}" data-m="2">✕ Croix</button></div>
    <div class="img" style="--n:${n};grid-template-columns:${n>10?'15%':'17%'} repeat(${n},minmax(0,1fr))"><span></span>${R.map(c=>{const a=S.ic[c];return `<span class="ic ${eg(indices(col(c)),a)?'ok':''}">${(a.length?a:[0]).join('<br>')}</span>`}).join('')}
    ${R.map(r=>`<span class="ir ${eg(indices(lig(r)),S.ir[r])?'ok':''}">${(S.ir[r].length?S.ir[r]:[0]).join(' ')}</span>${R.map(c=>{const i=r*n+c,v=S.g[i];return `<button data-i="${i}" class="${v===1?'n':''} ${c%5===0&&c?'gx':''} ${r%5===0&&r?'gy':''}" aria-label="Case">${v===2?'✕':''}</button>`}).join('')}`).join('')}</div>
    <div class="row2 mt"><button class="btn" data-v="1">Vérifier</button></div>
    <p class="help">Les nombres donnent la longueur des groupes de cases noires, dans l'ordre. Glisse le doigt pour en remplir plusieurs.</p>`;
  }
  function fini(){
    if(over||!S.ir.every((a,r)=>eg(indices(lig(r)),a))||!S.ic.every((a,c)=>eg(indices(col(c)),a)))return false;
    over=true;draw();setTimeout(()=>ctx.end('Image trouvée !',`Grille ${S.n} × ${S.n}${S.em?' : '+S.em:''}${S.err?`, avec ${S.err} vérification${S.err>1?'s':''}`:''}.`,Math.max(1,(S.n===8?3:S.n===10?4:5)-S.err),'Nouvelle image'),1900);return true;
  }
  function met(i,v){if(S.g[i]===v)return;S.g[i]=v;ctx.save(S);if(!fini())draw()}
  function pret(){
    const cible=e=>{const x=document.elementFromPoint(e.clientX,e.clientY),b=x&&x.closest('.img [data-i]');return b&&root.contains(b)?+b.dataset.i:-1};
    root.addEventListener('pointerdown',e=>{const b=e.target.closest('.img [data-i]');if(!b||over)return;e.preventDefault();const i=+b.dataset.i;if(b.hasPointerCapture&&b.hasPointerCapture(e.pointerId))b.releasePointerCapture(e.pointerId);peint=S.g[i]===mode?0:mode;met(i,peint)});
    root.addEventListener('pointermove',e=>{if(peint===null||over)return;const i=cible(e);if(i>=0&&(peint===0||S.g[i]===0))met(i,peint)});
    for(const n of['pointerup','pointercancel','pointerleave'])root.addEventListener(n,()=>{peint=null});
    root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||over)return;
      if(b.dataset.m){mode=+b.dataset.m;return draw()}
      if(b.dataset.v){const f=S.g.map((v,i)=>v===1&&!S.sol[i]||v===2&&S.sol[i]?i:-1).filter(i=>i>=0);if(!f.length)return ctx.toast('Aucune erreur !');S.err++;f.forEach(i=>S.g[i]=0);ctx.save(S);ctx.toast(`${f.length} erreur${f.length>1?'s':''} effacée${f.length>1?'s':''}`);draw()}});
    ctx.save(S);draw();
  }
  root._dbg=()=>({S,over,met,L,grille,faisable});
  if(S)pret();
  else PZ.choix(root,'image',[{id:'n',t:'Taille de l\'image',def:8,opts:[[8,'8 × 8','facile'],[10,'10 × 10','normal'],[12,'12 × 12','costaud']]}],v=>{
    const g=neuf(v.n),n=v.n;S={n,...g,g:Array(n*n).fill(0),err:0,ir:[...Array(n).keys()].map(r=>indices(g.sol.slice(r*n,r*n+n))),ic:[...Array(n).keys()].map(c=>indices(g.sol.filter((_,i)=>i%n===c)))};pret()});
};
PZG.image.resumable=true;

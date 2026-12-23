/* Playza : jeu « caisses » : pousser les tonneaux de cidre sur leurs emplacements. Niveaux créés à l'infini,
   obtenus en jouant à l'envers depuis la solution : ils sont donc toujours faisables. */
PZG.caisses=function(root,ctx){
  let S=ctx.saved,over=false,regard=0;
  const niv=()=>PZ.store.get('caisses_niv',1);
  function salle(w,h,cible){/* mur partout, puis on creuse un couloir au hasard avec des élargissements */
    const m=Array(w*h).fill(1);let x=1+PZ.ri(w-2),y=1+PZ.ri(h-2),n=0,g=0;
    while(n<cible&&g++<900){for(const [a,b] of Math.random()<.35?[[0,0],[1,0],[0,1],[1,1]]:[[0,0]]){const X=x+a,Y=y+b;if(X>0&&Y>0&&X<w-1&&Y<h-1&&m[Y*w+X]){m[Y*w+X]=0;n++}}
      const [dx,dy]=[[1,0],[-1,0],[0,1],[0,-1]][PZ.ri(4)];if(x+dx>0&&x+dx<w-1&&y+dy>0&&y+dy<h-1){x+=dx;y+=dy}}
    return m;
  }
  function zone(m,w,cs,dep){const vu=new Set([dep]),p=[dep];while(p.length){const a=p.pop();for(const d of[1,-1,w,-w]){const b=a+d;if(!m[b]&&!cs.includes(b)&&!vu.has(b)){vu.add(b);p.push(b)}}}return vu}
  /* recherche complète à l'envers : la profondeur trouvée est le vrai nombre minimum de poussées */
  function cree(n){
    const but=Math.min(45,4+Math.round(n*1.2)),t0=performance.now();let best=null;
    while(performance.now()-t0<(best?500:4000)){
      const nc=n<5?2:n<14||PZ.ri(3)?3:4,w=nc===2?7:7+PZ.ri(2),h=7+PZ.ri(2);
      const m=salle(w,h,nc===2?19:nc===3?21+PZ.ri(5):23),N=w*h,sol=[...m.keys()].filter(i=>!m[i]),D=[1,-1,w,-w];
      const buts=PZ.shuffle(sol.slice()).slice(0,nc).sort((a,b)=>a-b),marque=new Int32Array(N),pile=new Int32Array(N);let tag=0;
      /* zone accessible : marquée dans « marque », renvoie sa plus petite case */
      const remplit=(c,dep)=>{tag++;for(const x of c)marque[x]=-tag;let k=0,mi=dep;pile[k++]=dep;marque[dep]=tag;while(k){const a=pile[--k];if(a<mi)mi=a;for(const d of D){const b=a+d;if(!m[b]&&marque[b]!==tag&&marque[b]!==-tag){marque[b]=tag;pile[k++]=b}}}return mi};
      const vus=new Set(),cl=(c,z)=>c.join()+'/'+z;let f=[];
      for(const i of sol)if(!buts.includes(i)){const z=remplit(buts,i),k=cl(buts,z);if(!vus.has(k)){vus.add(k);f.push([buts,z])}}
      let d=0,ok=null,okd=0;
      while(f.length&&d<but&&vus.size<14000&&performance.now()-t0<3800){const g=[];
        for(const [c,z] of f){remplit(c,z);const acc=[];for(let k=0;k<nc;k++)for(const q of D){const a=c[k]+q,s=a+q;if(marque[a]===tag&&!m[s]&&!c.includes(s))acc.push([k,a,s])}
          for(const [k,a,s] of acc){const e=c.slice();e[k]=a;e.sort((x,y)=>x-y);const y=remplit(e,s),u=cl(e,y);if(!vus.has(u)){vus.add(u);g.push([e,y])}}}
        if(!g.length)break;d++;f=g;const l=g.filter(e=>!e[0].some(i=>buts.includes(i)));if(l.length){ok=l[PZ.ri(l.length)];okd=d}}
      if(ok&&(!best||okd>best.d)){const z=[...zone(m,w,ok[0],ok[1])];best={w,h,m,b:buts,c:ok[0],j:z[PZ.ri(z.length)],d:okd};if(okd>=but)break}
    }
    return best;
  }
  if(!S){const n=niv(),g=cree(n);S={n,...g,dc:g.c.slice(),dj:g.j,hist:[],p:0}}
  const save=()=>{if(!over)ctx.save(S)};
  const bouge=(dx,dy)=>{if(over)return;if(dx)regard=dx;const d=dx+dy*S.w,a=S.j+d;if(S.m[a])return;
    const k=S.c.indexOf(a);if(k>=0){const b=a+d;if(S.m[b]||S.c.includes(b))return;S.hist.push([S.j,S.c.slice()]);if(S.hist.length>150)S.hist.shift();S.c[k]=b;S.p++}
    S.j=a;save();draw();
    if(S.c.every(x=>S.b.includes(x))){over=true;draw();PZ.store.set('caisses_niv',S.n+1);const e=S.p-S.d;
      setTimeout(()=>ctx.end(`Niveau ${S.n} réussi !`,`Tous les tonneaux sont rangés en ${S.p} poussées (le mieux : ${S.d}).`,e<=0?5:e<=4?4:e<=12?3:2,'Niveau suivant'),800)}};
  function draw(){
    ctx.score(S.p);const{w,h}=S;
    root.innerHTML=`<p class="hint">Niveau <b>${S.n}</b> · Rangés : <b>${S.c.filter(x=>S.b.includes(x)).length}</b>/${S.c.length}</p>
    <div class="cai" style="grid-template-columns:repeat(${w},minmax(0,1fr));max-width:${w*52}px">${S.m.map((v,i)=>{const mur=v&&[1,-1,w,-w,w+1,w-1,-w+1,-w-1].some(d=>S.m[i+d]===0),c=S.c.includes(i),b=S.b.includes(i);
      return `<button data-i="${i}" class="${v?(mur?'mur':'rien'):b?'but':'sol'}" aria-label="${v?'Mur':c?'Tonneau':b?'Emplacement':'Sol'}">${c?`<svg viewBox="0 0 40 40"><path d="M8 5h24q6 15 0 30H8Q2 20 8 5z" fill="${b?'#3f9f4a':'#b9793e'}"/><path d="M6 13h28M5 27h30" stroke="${b?'#1f5f2a':'#5d3a1a'}" stroke-width="3"/><circle cx="20" cy="20" r="3" fill="#fff" opacity=".7"/></svg>`:i===S.j?`<svg viewBox="0 0 40 40" ${regard<0?'style="transform:scaleX(-1)"':''}><circle cx="20" cy="12" r="8" fill="#ffd9b3"/><path d="M11 10q9-11 18 0z" fill="#e63946"/><path d="M27 9h8" stroke="#e63946" stroke-width="3"/><circle cx="24" cy="13" r="1.6" fill="#10243a"/><path d="M10 37q0-16 10-16t10 16z" fill="#2a6f97"/></svg>`:''}</button>`}).join('')}</div>
    <div class="crx"><button data-d="0,-1" aria-label="Haut">▲</button><button data-d="-1,0" aria-label="Gauche">◀</button><button data-d="0,1" aria-label="Bas">▼</button><button data-d="1,0" aria-label="Droite">▶</button></div>
    <div class="row2 wr2 mt"><button class="btn" data-a="u" ${S.hist.length?'':'disabled'}>Annuler</button><button class="btn" data-a="r">Recommencer</button><button class="btn" data-a="n">Autre salle</button></div>
    <p class="help">Pousse chaque tonneau sur un rond jaune. On peut pousser, jamais tirer.</p>`;
  }
  root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||over)return;
    if(b.dataset.d){const [x,y]=b.dataset.d.split(',').map(Number);return bouge(x,y)}
    if(b.dataset.a==='u'&&S.hist.length){[S.j,S.c]=S.hist.pop();S.p--;save();return draw()}
    if(b.dataset.a==='r'){S.c=S.dc.slice();S.j=S.dj;S.hist=[];S.p=0;save();return draw()}
    if(b.dataset.a==='n'){const g=cree(S.n);S={n:S.n,...g,dc:g.c.slice(),dj:g.j,hist:[],p:0};save();return draw()}
    if(b.dataset.i!=null){const i=+b.dataset.i,d=i-S.j;if([1,-1].includes(d))return bouge(d,0);if([S.w,-S.w].includes(d))return bouge(0,d/S.w);
      if(!S.m[i]&&!S.c.includes(i)&&zone(S.m,S.w,S.c,S.j).has(i)){S.j=i;save();draw()}}});
  PZ.glisse(root,ctx,(x,y)=>bouge(x,y));
  root._dbg=()=>({S,over,bouge,zone,cree});
  save();draw();
};
PZG.caisses.resumable=true;

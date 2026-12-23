/* Playza : outils communs aux séries 3 et 4 (mélange, choix de départ, glissement, cartes, jeux de plis) */
PZ.shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=PZ.ri(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
PZ.esc=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
PZ.norm=s=>String(s).replace(/[œŒ]/g,'oe').replace(/[æÆ]/g,'ae').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z]/g,'');

/* Écran de départ : groupes d'options, dernier choix retenu.
   groups : [{id,t,opts:[[valeur,libellé,détail]],def}] */
PZ.choix=function(root,cle,groups,go){
  const last=PZ.store.get('opt_'+cle,{}),v={};
  for(const g of groups)v[g.id]=g.opts.some(o=>o[0]===last[g.id])?last[g.id]:(g.def!=null?g.def:g.opts[0][0]);
  root.innerHTML='';const el=document.createElement('div');el.className='chx';root.append(el);
  const draw=()=>{el.innerHTML=groups.map((g,i)=>`<h3>${g.t}</h3><div class="cho">${g.opts.map((o,j)=>`<button data-g="${i}" data-o="${j}" aria-pressed="${v[g.id]===o[0]}" class="${v[g.id]===o[0]?'on':''}"><b>${o[1]}</b>${o[2]?`<small>${o[2]}</small>`:''}</button>`).join('')}</div>`).join('')+'<button class="big" data-go="1">C\'est parti !</button>'};
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();
    if(b.dataset.go){PZ.store.set('opt_'+cle,v);el.remove();return go(v)}
    const g=groups[b.dataset.g];v[g.id]=g.opts[b.dataset.o][0];draw()});
  draw();
};

/* Glissement du doigt et flèches du clavier : cb(dx,dy) avec -1, 0 ou 1 */
PZ.glisse=function(el,ctx,cb,direct){
  let s=null;
  const lire=e=>{if(!s)return;const dx=e.clientX-s.x,dy=e.clientY-s.y;if(Math.max(Math.abs(dx),Math.abs(dy))<22)return;
    s=null;Math.abs(dx)>Math.abs(dy)?cb(Math.sign(dx),0):cb(0,Math.sign(dy))};
  el.addEventListener('pointerdown',e=>{s={x:e.clientX,y:e.clientY}});
  if(direct)el.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='touch')lire(e)});
  el.addEventListener('pointerup',e=>{lire(e);s=null});
  el.addEventListener('pointercancel',()=>{s=null});
  ctx.key(e=>{const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(m){e.preventDefault();cb(m[0],m[1])}});
};

/* Dessin d'une carte. s : 0 pique, 1 cœur, 2 carreau, 3 trèfle, 4 atout de tarot, 5 excuse */
PZ.COUL=['♠\uFE0E','♥\uFE0E','♦\uFE0E','♣\uFE0E','★\uFE0E','☺\uFE0E'];
PZ.NOMC=['pique','cœur','carreau','trèfle','atout','excuse'];
PZ.carte=(s,l,cls,attr)=>`<button class="kc s${s} ${cls||''}" ${attr||''} aria-label="${l} ${s<5?PZ.NOMC[s]:''}"><b>${s===5?'Exc':l}</b><i>${PZ.COUL[s]}</i></button>`;
PZ.sym=s=>`<span class="ks s${s}">${PZ.COUL[s]}</span>`;

/* ---------- Jeux de plis à 4 (Belote, Tarot) ----------
   G : {coul(c), legal(main,pli,p), maitre(pli) -> joueur, val(c), camp(p), compte(pli,gagnant,dernier,acc)}
   pli : [[joueur,carte]…]. L'ordinateur ne regarde jamais les cartes des autres : il imagine des
   distributions possibles d'après ce qui a été joué, les joue jusqu'au bout et garde la meilleure carte. */
PZ.plis={
  simple(G,main,pli,p){
    const L=G.legal(main,pli,p);if(L.length===1)return L[0];
    if(!pli.length)return L[PZ.ri(L.length)];
    const ami=G.camp(G.maitre(pli))===G.camp(p);
    let best=null,bv=-1e9;
    for(const c of L){
      const gagne=G.maitre(pli.concat([[p,c]]))===p,v=G.val(c);
      const x=(ami?(gagne?-3:v):gagne?(pli.length===3?20+v:12-v*.3):-v)+Math.random();
      if(x>bv){bv=x;best=c}
    }
    return best;
  },
  /* répartit les cartes non vues entre les autres joueurs, en respectant les couleurs qu'on sait absentes */
  imagine(G,S,p,cachees){
    for(let t=0;t<12;t++){
      const m=S.mains.map((h,i)=>i===p?h.slice():[]),cap=S.mains.map((h,i)=>i===p?0:h.length);
      let ok=true;
      for(const c of PZ.shuffle(cachees.slice())){
        const s=G.coul(c),q=[0,1,2,3].filter(i=>cap[i]>0&&(t>8||!(S.vides[i]&&S.vides[i][s])));
        if(!q.length)continue;
        let tot=q.reduce((a,i)=>a+cap[i],0),r=Math.random()*tot,i=q[0];for(const k of q){r-=cap[k];if(r<0){i=k;break}}
        m[i].push(c);cap[i]--;
      }
      if(cap.some(x=>x>0))ok=false;
      if(ok)return m;
    }
    return null;
  },
  fin(G,mains,pli,p,acc){
    let t=p;
    for(;;){
      if(pli.length===4){const w=G.maitre(pli);G.compte(pli,w,!mains[w].length,acc);pli=[];t=w;if(!mains[w].length)return acc}
      const c=PZ.plis.simple(G,mains[t],pli,t),h=mains[t];h.splice(h.indexOf(c),1);pli.push([t,c]);t=(t+1)%4;
    }
  },
  choisir(G,S,p,cachees,ms){
    const L=G.legal(S.mains[p],S.pli,p);if(L.length===1)return L[0];
    const som=L.map(()=>0),t0=performance.now(),camp=G.camp(p);let n=0;
    while(n<60&&(n<4||performance.now()-t0<(ms||70))){
      const m=PZ.plis.imagine(G,S,p,cachees);if(!m)break;
      L.forEach((c,i)=>{const mm=m.map(h=>h.slice());mm[p].splice(mm[p].indexOf(c),1);
        const a=PZ.plis.fin(G,mm,S.pli.concat([[p,c]]),(p+1)%4,[0,0]);som[i]+=a[camp]-a[1-camp]});
      n++;
    }
    if(!n)return PZ.plis.simple(G,S.mains[p],S.pli,p);
    let b=0;for(let i=1;i<L.length;i++)if(som[i]>som[b]+1e-9||(Math.abs(som[i]-som[b])<1e-9&&G.val(L[i])<G.val(L[b])))b=i;
    return L[b];
  }
};
/* Table de jeu commune : noms, pli au centre */
PZ.table=(noms,pli,dessin,infos,tour)=>`<div class="tb">${[2,1,3].map(p=>`<div class="tj p${p} ${tour===p?'t':''}"><b>${noms[p]}</b><small>${infos[p]||''}</small></div>`).join('')}<div class="tp">${pli.map(([p,c])=>`<div class="tc p${p}">${dessin(c)}</div>`).join('')}</div></div>`;
/* vrai si une fenêtre (règles, fin de partie) est ouverte : les chronos se mettent en pause */
PZ.fenetre=()=>document.getElementById('modal').style.display==='grid';

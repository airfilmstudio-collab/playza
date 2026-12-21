/* Playza : jeu « reussite » (Klondike, une carte à la fois) */
PZG.reussite=function(root,ctx){
  const SU=['♠','♥','♦','♣'],RK=['','A','2','3','4','5','6','7','8','9','10','V','D','R'];
  const red=c=>c.s===1||c.s===2;
  /* 3 styles de cartes, même règle */
  const TH=[
    {id:'classique',name:'Classique',ico:'🂡',fig:['💂','👸','🤴'],ace:'⭐'},
    {id:'bonbons',name:'Bonbons',ico:'🍬',fig:['🍭','🧁','🎂'],ace:'🍒'},
    {id:'cosmos',name:'Cosmos',ico:'🚀',fig:['👾','🌟','🚀'],ace:'🪐'}];
  let th=PZ.store.get('rs_theme',0);if(!TH[th])th=0;
  root.dataset.th=TH[th].id;
  /* 3 façons de jouer */
  const MO=[
    {id:'facile',name:'Facile',ico:'🌱',d:'1 carte à la fois. N\'importe quelle carte peut aller sur une colonne vide. Pas de pénalité de pioche.',draw:1,anyEmpty:true,pen:0},
    {id:'classique',name:'Classique',ico:'🃏',d:'1 carte à la fois. Seul un Roi peut aller sur une colonne vide.',draw:1,anyEmpty:false,pen:20},
    {id:'defi',name:'Défi',ico:'🔥',d:'La pioche retourne 3 cartes d\'un coup, seule celle du dessus se joue. Seul un Roi va sur une colonne vide.',draw:3,anyEmpty:false,pen:20}];
  let mo=PZ.store.get('rs_mode',1);if(!MO[mo])mo=1;
  let started=false;
  let deck=[];for(let s=0;s<4;s++)for(let r=1;r<=13;r++)deck.push({s,r,up:false});
  for(let i=deck.length-1;i>0;i--){const j=PZ.ri(i+1);[deck[i],deck[j]]=[deck[j],deck[i]]}
  const T=[[],[],[],[],[],[],[]];
  for(let c=0;c<7;c++)for(let k=0;k<=c;k++){const card=deck.pop();card.up=k===c;T[c].push(card)}
  let stock=deck,waste=[],F=[[],[],[],[]],sel=null,score=0,won=false;
  const SV=ctx.saved;
  if(SV){stock=SV.stock;waste=SV.waste;F=SV.F;T.splice(0,7,...SV.T);score=SV.score;mo=SV.mo;started=true}
  const save=()=>{if(!won)ctx.save({stock,waste,F,T,score,mo})};
  const top=a=>a[a.length-1];
  const canT=(card,col)=>{const t=top(T[col]);return t?(t.up&&red(t)!==red(card)&&t.r===card.r+1):(MO[mo].anyEmpty||card.r===13)};
  const canF=card=>card.r===F[card.s].length+1;
  function cardsOf(x){
    if(x.w)return waste.length?[top(waste)]:[];
    if(x.f!=null)return F[x.f].length?[top(F[x.f])]:[];
    return T[x.col].slice(x.idx);
  }
  function take(x,n){
    if(x.w)waste.pop();else if(x.f!=null)F[x.f].pop();
    else{T[x.col].splice(x.idx,n);const t=top(T[x.col]);if(t&&!t.up){t.up=true;score+=5}}
  }
  // déplace la sélection vers une destination ; renvoie vrai si le coup est joué
  function moveTo(x,dest){
    const cs=cardsOf(x);if(!cs.length)return false;
    if(dest.f!=null){
      if(cs.length!==1||!canF(cs[0]))return false;
      take(x,1);F[cs[0].s].push(cs[0]);if(x.f==null)score+=10;flash=cs[0].s;return true;
    }
    if(dest.col===x.col&&!x.w&&x.f==null)return false;
    if(!x.w&&x.f==null&&x.idx===0&&!T[dest.col].length)return false;/* colonne entière vers colonne vide : inutile */
    if(!canT(cs[0],dest.col))return false;
    take(x,cs.length);T[dest.col].push(...cs);if(x.w)score+=5;if(x.f!=null)score=Math.max(0,score-15);return true;
  }
  // deuxième touche sur la même carte : envoi automatique au meilleur endroit
  function auto(x){
    const cs=cardsOf(x);if(!cs.length)return false;
    if(cs.length===1&&x.f==null&&moveTo(x,{f:cs[0].s}))return true;
    for(let c=0;c<7;c++){if(x.idx===0&&!T[c].length)continue;if(moveTo(x,{col:c}))return true}
    for(let c=0;c<7;c++)if(moveTo(x,{col:c}))return true;
    return false;
  }
  // cartes de la pioche jouables en faisant tourner la pioche (sans rien jouer)
  function reachable(){
    const n=MO[mo].draw;if(n===1)return [...stock,...waste];
    let st=stock.slice(),w=waste.slice();const out=new Set();if(w.length)out.add(top(w));
    for(let k=0;k<(stock.length+waste.length)*2+4;k++){
      if(st.length){for(let i=0;i<n&&st.length;i++)w.push(st.pop())}else if(w.length){st=w.reverse();w=[]}else break;
      if(w.length)out.add(top(w));
    }
    return [...out];
  }
  // reste-t-il un coup qui fait avancer la partie ? (sinon on tourne en rond)
  function usefulMove(){
    for(const c of reachable()){if(canF(c))return true;for(let k=0;k<7;k++)if(canT(c,k))return true}
    for(let col=0;col<7;col++){const t=T[col];
      for(let i=0;i<t.length;i++){if(!t[i].up)continue;const card=t[i];
        if(i===t.length-1&&canF(card))return true;
        for(let k=0;k<7;k++){if(k===col||!canT(card,k))continue;
          if(i>0&&!t[i-1].up)return true;                 // dévoile une carte cachée
          if(i===0&&T[k].length)return true;               // libère une colonne
          if(i>0&&t[i-1].up&&t[i-1].r===F[t[i-1].s].length+1)return true; // permet de ranger la carte du dessous
        }
      }
    }
    return false;
  }
  function check(){
    if(won||!started)return;
    if(F.every(f=>f.length===13)){won=true;party();return setTimeout(()=>ctx.end('Réussite !',`Toutes les cartes sont rangées. Score : ${score} points.`,5,'Nouvelle donne'),1600)}
    if(!usefulMove()){won=true;const n=F.reduce((a,f)=>a+f.length,0);setTimeout(()=>ctx.end('Partie bloquée',`Plus aucun coup ne permet d'avancer : la pioche tourne en rond. Tu as rangé ${n} carte${n>1?'s':''} sur 52. Score : ${score} points.`,n>=26?1:0,'Nouvelle donne'),500)}
  }
  let flash=null;/* dernière fondation remplie, pour l'animation */
  function after(){sel=null;ctx.score(score);draw();check();save()}
  const mid=c=>c.r>10?TH[th].fig[c.r-11]:c.r===1?TH[th].ace:SU[c.s];
  const face=c=>`<span class="ct ${red(c)?'rd':''}">${RK[c.r]}${SU[c.s]}</span><span class="cb ${red(c)?'rd':''}${c.r>10||c.r===1?' fig':''}">${mid(c)}</span>`;
  const isSel=(loc)=>sel&&JSON.stringify(sel)===JSON.stringify(loc);
  function draw(){
    root.dataset.cards=stock.length+waste.length+F.reduce((a,f)=>a+f.length,0)+T.reduce((a,t)=>a+t.length,0);
    const w=top(waste);
    const nF=F.reduce((a,f)=>a+f.length,0);
    let h=`<div class="rsbar"><div class="rsth"><button id="rsopt" aria-label="Changer les cartes ou la façon de jouer">${TH[th].ico} ${MO[mo].ico}<small>${MO[mo].name}</small> ⚙️</button></div><div class="rsprog" title="Cartes rangées"><b>${nF}</b>/52 rangées<i style="width:${nF/52*100}%"></i></div></div>`;
    h+=`<div class="kl ktop"><button class="cd ${stock.length?'bk':'empty'}" id="stock" aria-label="Pioche">${stock.length?'':'↻'}</button>`;
    if(MO[mo].draw===3&&waste.length>1){
      const fan=waste.slice(-3);h+=`<div class="wfan n${fan.length}">${fan.map((c,i)=>i===fan.length-1?`<button class="cd ${isSel({w:1})?'sel':''}" data-w="1" style="left:${i*28}%">${face(c)}</button>`:`<div class="cd" style="left:${i*28}%">${face(c)}</div>`).join('')}</div>`;
    }else h+=w?`<button class="cd ${isSel({w:1})?'sel':''}" data-w="1">${face(w)}</button>`:'<div class="cd empty"></div>';
    h+='<div></div>';
    for(let f=0;f<4;f++){const c=top(F[f]);h+=c?`<button class="cd ${isSel({f})?'sel':''} ${flash===f?'fl':''}" data-f="${f}">${face(c)}</button>`:`<button class="cd empty" data-f="${f}">${SU[f]}</button>`}
    h+='</div><div class="kl">';
    for(let c=0;c<7;c++){
      h+=`<div class="col" data-col="${c}">`;
      if(!T[c].length)h+=`<button class="cd empty" data-col="${c}" aria-label="Colonne vide"></button>`;
      T[c].forEach((card,i)=>{
        const prev=T[c][i-1],cls=i===0?'':prev.up?'ou':'od';
        const s=sel&&sel.col===c&&i>=sel.idx;
        h+=card.up?`<button class="cd ${cls} ${s?'sel':''}" data-col="${c}" data-idx="${i}">${face(card)}</button>`:`<div class="cd bk ${cls}"></div>`;
      });
      h+='</div>';
    }
    h+=`</div><div class="row2" style="margin-top:12px"><button class="btn" id="auto">Tout ranger</button></div><p class="help">Touche ⚙️ en haut pour changer de cartes ou de façon de jouer. Touche une carte puis l'endroit où la poser. Touche-la deux fois pour l'envoyer automatiquement. Points : +5 par carte retournée ou posée depuis la pioche, +10 par carte rangée en haut, ${MO[mo].pen?'−20 à chaque tour complet de pioche.':'pas de pénalité de pioche en mode Facile.'}</p>`;
    if(!started){
      const fresh=waste.length===0&&score===0&&F.every(f=>!f.length);
      h+=`<div class="rspop"><div class="rsbox"><h3>🃏 Prépare ta partie</h3>
      <p class="rsq">1. Choisis tes cartes</p><div class="rsopts">${TH.map((t,i)=>`<button class="${i===th?'on':''}" data-th="${i}"><span class="rsmini" data-th="${t.id}"><span class="cd"><span class="ct rd">R♥</span><span class="cb rd fig">${t.fig[2]}</span></span><span class="cd"><span class="ct">A♠</span><span class="cb fig">${t.ace}</span></span><span class="cd bk"></span></span><b>${t.name}</b></button>`).join('')}</div>
      <p class="rsq">2. Choisis ta façon de jouer</p><div class="rsmodes">${MO.map((m,i)=>`<button class="${i===mo?'on':''}" data-mo="${i}"><b>${m.ico} ${m.name}</b><small>${m.d}</small></button>`).join('')}</div>
      ${fresh?'':'<p class="rsq" style="font-size:13px">La façon de jouer choisie s\'applique tout de suite à la partie en cours.</p>'}
      <button class="btn p" id="rsgo">C'est parti !</button></div></div>`;
    }
    root.innerHTML=h;flash=null;
  }
  function party(){const z=document.createElement('div');z.className='rsconf';const E=['🎉','✨','🃏',TH[th].ace,...TH[th].fig];
    for(let i=0;i<28;i++){const e=document.createElement('span');e.textContent=E[i%E.length];e.style.left=PZ.ri(100)+'%';e.style.animationDelay=(PZ.ri(60)/100)+'s';z.appendChild(e)}
    root.appendChild(z);setTimeout(()=>z.remove(),2600)}
  root.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.th!=null){th=+b.dataset.th;PZ.store.set('rs_theme',th);root.dataset.th=TH[th].id;return draw()}
    if(b.dataset.mo!=null){mo=+b.dataset.mo;PZ.store.set('rs_mode',mo);return draw()}
    if(b.id==='rsgo'){started=true;draw();return check()}
    if(b.id==='rsopt'){started=false;return draw()}
    if(won||!started)return;
    if(b.id==='stock'){
      if(stock.length){for(let i=0;i<MO[mo].draw&&stock.length;i++){const c=stock.pop();c.up=true;waste.push(c)}}
      else if(waste.length){stock=waste.reverse().map(c=>(c.up=false,c));waste=[];score=Math.max(0,score-MO[mo].pen)}
      sel=null;ctx.score(score);draw();check();return save();
    }
    if(b.id==='auto'){
      let moved=true;
      while(moved){moved=false;
        if(waste.length&&moveTo({w:1},{f:top(waste).s}))moved=true;
        for(let c=0;c<7;c++){const t=top(T[c]);if(t&&t.up&&moveTo({col:c,idx:T[c].length-1},{f:t.s}))moved=true}
      }
      return after();
    }
    let loc=null;
    if(b.dataset.w)loc={w:1};
    else if(b.dataset.f!=null)loc={f:+b.dataset.f};
    else if(b.dataset.idx!=null)loc={col:+b.dataset.col,idx:+b.dataset.idx};
    else if(b.dataset.col!=null)loc={col:+b.dataset.col,empty:1};
    if(!loc)return;
    if(sel){
      if(isSel(loc)){if(auto(sel))return after();sel=null;return draw()}
      const dest=loc.f!=null?{f:loc.f}:loc.col!=null?{col:loc.col}:null;
      if(dest&&moveTo(sel,dest))return after();
    }
    if(loc.empty||(loc.f!=null&&!F[loc.f].length)){sel=null;return draw()}
    sel=loc;draw();
  });
  // pour les tests
  root._dbg=()=>({stock:stock.map(c=>RK[c.r]+SU[c.s]),waste:waste.map(c=>RK[c.r]+SU[c.s]),T:T.map(t=>t.map(c=>(c.up?'':'#')+RK[c.r]+SU[c.s])),F:F.map(f=>f.length),useful:usefulMove()});
  if(SV)ctx.score(score);
  draw();check();
};
PZG.reussite.resumable=true;

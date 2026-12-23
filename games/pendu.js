/* Playza : jeu « pendu », version ballons : chaque erreur fait éclater un ballon */
PZG.pendu=function(root,ctx){
  const MAX=8,NB=5,TOUCHES=['AZERTYUIOP','QSDFGHJKLM','WXCVBN'],BC=['#ff5a4e','#ffc23d','#2a9d8f','#4f7cff','#b55bd6','#e07a2f','#ff8fab','#3f8f3a'];
  /* tous les mots de 5 lettres et plus, avec leur thème ; jamais deux fois le même avant d'avoir tout vu */
  const MOTS=[];PZ.THEMES.forEach(([t,l])=>l.forEach(m=>{if(m.length>=5&&!MOTS.some(x=>x[0]===m))MOTS.push([m,t])}));
  let S=ctx.saved,fin=false;
  const neuf=()=>{const [m,t]=MOTS[PZ.fresh('pendu',MOTS.length)];S.mot=m;S.th=t;S.let=[];S.err=0;S.etat='';S.n++};
  if(!S){S={n:0,pts:0,ok:0};neuf()}
  const save=()=>ctx.save(S);save();
  const POS=[[60,46],[96,30],[132,24],[168,30],[204,46],[78,74],[132,62],[186,74]];
  function dessin(){
    const vie=MAX-S.err,y=S.err*5+(S.etat==='perdu'?26:0);
    return `<svg class="ballons" viewBox="0 0 264 190" role="img" aria-label="${vie} ballons restants"><path d="M0 178q33-12 66 0t66 0 66 0 66 0v12H0z" fill="#3f8f3a"/><g transform="translate(0 ${y})">
    ${POS.map(([x,b],i)=>i<S.err?(i===S.err-1?`<text x="${x}" y="${b+6}" text-anchor="middle" font-size="22">💥</text>`:''):`<path d="M${x} ${b+20}Q${(x+132)/2} ${b+50} 132 124" stroke="var(--soft)" fill="none" stroke-width="1.5"/><ellipse cx="${x}" cy="${b}" rx="17" ry="20" fill="${BC[i]}"/><ellipse cx="${x-6}" cy="${b-7}" rx="4" ry="6" fill="#fff" opacity=".45"/>`).join('')}
    <path d="M108 124h48l-6 26h-36z" fill="#a87b4f"/><path d="M110 132h44M112 141h40" stroke="#6b4f2a" stroke-width="2"/><circle cx="132" cy="113" r="11" fill="#ffd9b3"/><circle cx="128" cy="112" r="1.6" fill="#10243a"/><circle cx="136" cy="112" r="1.6" fill="#10243a"/><path d="${S.err>=6?'M127 119q5-4 10 0':'M127 116q5 5 10 0'}" stroke="#10243a" stroke-width="1.6" fill="none"/></g></svg>`;
  }
  function draw(){
    ctx.score(S.pts);
    root.innerHTML=`<p class="hint">Mot <b>${S.n}/${NB}</b> · Thème : <b>${S.th}</b></p>${dessin()}
    <div class="pmot" aria-label="Mot à trouver">${[...S.mot].map(c=>`<span class="${S.let.includes(c)?'ok':S.etat==='perdu'?'rate':''}">${S.let.includes(c)||S.etat==='perdu'?c:''}</span>`).join('')}</div>
    ${S.etat?`<p class="status">${S.etat==='gagne'?`Trouvé ! +${10+(MAX-S.err)*5}`:'Plus de ballons ! C\'était '+S.mot+'.'}</p><button class="big" data-n="1">${S.n<NB?'Mot suivant':'Voir le résultat'}</button>`:
    `<div class="kb">${TOUCHES.map(r=>`<div class="kr">${[...r].map(c=>`<button data-l="${c}" class="${S.let.includes(c)?(S.mot.includes(c)?'ok':'no'):''}">${c}</button>`).join('')}</div>`).join('')}</div>`}
    <p class="help">Chaque lettre absente fait éclater un ballon. Il en reste ${MAX-S.err}.</p>`;
  }
  function lettre(c){
    if(S.etat||S.let.includes(c))return;S.let.push(c);
    if(!S.mot.includes(c)){S.err++;if(S.err>=MAX)S.etat='perdu'}
    else if([...S.mot].every(x=>S.let.includes(x))){S.etat='gagne';S.ok++;S.pts+=10+(MAX-S.err)*5}
    save();draw();
  }
  function suivant(){
    if(!S.etat||fin)return;
    if(S.n>=NB){fin=true;return ctx.end(S.ok===NB?'Sans faute !':'Partie terminée',`${S.ok} mot${S.ok>1?'s':''} trouvé${S.ok>1?'s':''} sur ${NB}, ${S.pts} points.`,S.ok,'Rejouer')}
    neuf();save();draw();
  }
  root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.n)suivant();else if(b.dataset.l)lettre(b.dataset.l)});
  ctx.key(e=>{if(e.key==='Enter'&&S.etat){e.preventDefault();return suivant()}const n=PZ.norm(e.key);if(e.key.length===1&&n.length===1)lettre(n)});
  root._dbg=()=>({S,total:MOTS.length});
  draw();
};
PZG.pendu.resumable=true;

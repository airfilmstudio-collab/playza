/* Playza : jeu « huit » américain contre 1 à 3 adversaires */
PZG.huit=function(root,ctx){
  const NOMS=['Toi','Marcel','Rose','Jo'],RG=['A','2','3','4','5','6','7','8','9','10','V','D','R'];/* carte = couleur*13 + rang */
  const cs=c=>Math.floor(c/13),cr=c=>c%13,HUIT=7,DEUX=1,SEPT=6,VALET=10;
  const val=c=>({[HUIT]:20,[DEUX]:15,[SEPT]:15,[VALET]:15,[0]:11,[11]:10,[12]:10}[cr(c)]||cr(c)+1);
  let S=null,timer=0,choix=-1;
  const save=()=>ctx.save(S),des=(c,cls,at)=>PZ.carte(cs(c),RG[cr(c)],cls,at),tete=()=>S.def[S.def.length-1];
  const jouable=c=>cr(c)===HUIT||cs(c)===S.coul||cr(c)===cr(tete());
  const tri=h=>h.sort((a,b)=>(cr(a)===HUIT)-(cr(b)===HUIT)||[0,1,3,2][cs(a)]-[0,1,3,2][cs(b)]||cr(a)-cr(b));
  function donne(){
    const p=PZ.shuffle([...Array(52).keys()]);S.mains=[...Array(S.nj)].map(()=>p.splice(0,7));
    const k=p.findIndex(c=>![HUIT,DEUX,SEPT,VALET].includes(cr(c)));S.def=p.splice(k,1);S.pio=p;S.coul=cs(S.def[0]);S.sens=1;S.tour=(S.don+1)%S.nj;S.ph='jeu';S.tire=0;S.msg='';tri(S.mains[0]);S.nm++;choix=-1;save();suite();
  }
  function pioche(p,n){for(let i=0;i<n;i++){if(!S.pio.length){const t=S.def.pop();S.pio=PZ.shuffle(S.def);S.def=[t]}if(!S.pio.length)return;S.mains[p].push(S.pio.pop())}if(!p)tri(S.mains[0])}
  const suiv=(p,k)=>((p+S.sens*(k||1))%S.nj+S.nj)%S.nj;
  function joue(p,c,coul){
    S.mains[p].splice(S.mains[p].indexOf(c),1);S.def.push(c);S.coul=cr(c)===HUIT?coul:cs(c);S.tire=0;S.msg='';
    if(!S.mains[p].length)return finManche(p);
    if(S.mains[p].length===1)ctx.toast(p?`${NOMS[p]} : dernière carte !`:'Dernière carte !');
    let pas=1;const v=suiv(p);
    if(cr(c)===HUIT)S.msg=p?`${NOMS[p]} demande ${PZ.NOMC[coul]}.`:`Tu demandes ${PZ.NOMC[coul]}.`;
    if(cr(c)===DEUX){pioche(v,2);pas=2;S.msg=v?`${NOMS[v]} pioche 2 cartes et passe son tour.`:'Tu pioches 2 cartes et tu passes ton tour.'}
    if(cr(c)===SEPT){pas=2;S.msg=v?`${NOMS[v]} passe son tour.`:'Tu passes ton tour.'}
    if(cr(c)===VALET){if(S.nj===2){pas=2;S.msg=p?'Marcel rejoue.':'Tu rejoues.'}else{S.sens*=-1;S.msg='On change de sens.'}}
    S.tour=suiv(p,pas);save();suite();
  }
  function passe(p){S.tire=0;S.tour=suiv(p);save();suite()}
  function finManche(p){S.pts=S.mains.map(h=>h.reduce((a,c)=>a+val(c),0));S.pts.forEach((x,i)=>S.tot[i]+=x);S.gag=p;S.ph='bilan';save();suite()}
  function ia(p){
    const l=S.mains[p].filter(jouable);if(!l.length)return -1;
    const danger=S.mains[suiv(p)].length<=2,nb=s=>S.mains[p].filter(c=>cs(c)===s&&cr(c)!==HUIT).length;
    const n=c=>cr(c)===HUIT?(S.mains[p].length<=2?30:-20):(val(c)+nb(cs(c))*3+(danger&&[DEUX,SEPT,VALET].includes(cr(c))?40:0));
    return l.sort((a,b)=>n(b)-n(a))[0];
  }
  const mieux=p=>{const n=[0,1,2,3].map(s=>S.mains[p].filter(c=>cs(c)===s&&cr(c)!==HUIT).length);return n.indexOf(Math.max(...n))};
  function suite(){
    draw();clearTimeout(timer);if(S.ph!=='jeu'||S.tour===0)return;
    timer=setTimeout(()=>{if(!ctx.active())return;const p=S.tour;let c=ia(p);if(c<0&&!S.tire){pioche(p,1);S.tire=1;S.msg=`${NOMS[p]} pioche.`;save();return suite()}
      if(c<0)return passe(p);joue(p,c,cr(c)===HUIT?mieux(p):0)},850);
  }
  function draw(){
    ctx.score(S.tot[0]);const moi=S.tour===0&&S.ph==='jeu',l=moi?S.mains[0].filter(jouable):[];
    const adv=`<div class="hadv">${NOMS.slice(1,S.nj).map((n,i)=>`<div class="tj ${S.tour===i+1&&S.ph==='jeu'?'t':''}"><b>${n}</b><small>${S.mains[i+1].length} carte${S.mains[i+1].length>1?'s':''}</small></div>`).join('')}</div>`;
    const centre=S.ph==='bilan'?`<div class="bil"><h3>${S.gag?NOMS[S.gag]+' finit en premier':'Tu finis en premier !'}</h3><p>${S.pts.map((x,i)=>`${NOMS[i]} : <b>+${x}</b> (total ${S.tot[i]})`).join('<br>')}</p><button class="big" data-n="1">${S.nm>=S.nbm?'Voir le résultat':'Manche suivante'}</button></div>`:
      `<div>${adv}<div class="hmil"><button class="kc dos" data-pi="1" aria-label="Pioche" ${moi&&!S.tire?'':'disabled'}><b>${S.pio.length}</b></button><div class="hdef">${des(tete())}</div><div class="hcoul">Couleur<br>${PZ.sym(S.coul)}</div></div><p class="hmsg">${S.msg||(S.nj>2?(S.sens>0?'↻':'↺')+' sens du jeu':'')}</p></div>`;
    const bas=choix>=0?`<p class="hint">Tu veux quelle couleur ?</p><div class="row2">${[0,1,2,3].map(s=>`<button class="btn csu" data-s="${s}" aria-label="${PZ.NOMC[s]}">${PZ.sym(s)}</button>`).join('')}</div>`:
      S.ph==='bilan'?'':moi?(l.length?`<p class="hint"><b>À toi</b> : pose une carte${S.tire?', ou passe':''}</p>${S.tire?'<button class="big" data-pa="1">Passer</button>':''}`:S.tire?'<p class="hint">Toujours rien à poser.</p><button class="big" data-pa="1">Passer</button>':'<p class="hint">Rien à poser : <b>pioche une carte</b>.</p>'):`<p class="hint">${NOMS[S.tour]} joue…</p>`;
    root.innerHTML=`<p class="hint">Manche <b>${S.nm}/${S.nbm}</b> · le plus petit total gagne</p><div class="tapis">${centre}</div>${bas}<div class="main m8">${S.mains[0].map(c=>des(c,(moi?(l.includes(c)?'ok':'non'):'')+(c===choix?' pris':''),`data-c="${c}"`)).join('')}</div>
    <p class="help">Pose la même couleur ou la même valeur. Le 8 se pose toujours. 2 : pioche deux. 7 : saute. Valet : ${S.nj===2?'rejoue':'change de sens'}.</p>`;
  }
  function clic(e){
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.n&&S.ph==='bilan'){
      if(S.nm>=S.nbm){const r=S.tot.filter(x=>x<S.tot[0]).length;S.ph='over';return ctx.end(r===0?'Tu gagnes la partie !':r===S.nj-1?'Dernière place…':`Tu finis ${r+1}e`,S.tot.map((x,i)=>`${NOMS[i]} ${x}`).join(', ')+' (le moins possible).',r===0?3+S.nj-2:r===S.nj-1?0:2,'Nouvelle partie')}
      S.don=(S.don+1)%S.nj;return donne()}
    if(S.ph!=='jeu'||S.tour!==0)return;
    if(b.dataset.s!=null&&choix>=0){const c=choix;choix=-1;return joue(0,c,+b.dataset.s)}
    if(b.dataset.pi&&!S.tire){choix=-1;pioche(0,1);S.tire=1;save();return draw()}
    if(b.dataset.pa&&S.tire){choix=-1;return passe(0)}
    if(b.dataset.c!=null){const c=+b.dataset.c;if(!jouable(c)){choix=-1;draw();return ctx.toast('Cette carte ne va pas')}
      if(cr(c)===HUIT&&S.mains[0].length>1){choix=c;return draw()}choix=-1;joue(0,c,cs(c))}
  }
  root._dbg=()=>({S,ia,mieux,jouable,cr});
  if(ctx.saved){S=ctx.saved;root.addEventListener('click',clic);suite()}
  else PZ.choix(root,'huit',[{id:'nj',t:'Adversaires',def:3,opts:[[2,'1'],[3,'2'],[4,'3']]},{id:'nbm',t:'Manches',def:3,opts:[[1,'1','rapide'],[3,'3','normal'],[5,'5','longue partie']]}],v=>{
    S={...v,nm:0,tot:Array(v.nj).fill(0),don:PZ.ri(v.nj)};root.addEventListener('click',clic);donne()});
};
PZG.huit.resumable=true;

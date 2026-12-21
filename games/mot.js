/* Playza : jeu « mot » */
PZG.mot=function(root,ctx){
  const W=[['CIDRE','Boisson normande'],['POMME','Fruit du verger'],['VACHE','Animal du pré'],['CREME','Produit laitier'],['PLAGE','Bord de mer'],['BRUME','Météo du matin'],['MARIN','Métier de la mer'],['DISCO','Style musical'],['DANSE','Activité de soirée'],['TEMPO','Vocabulaire du DJ'],['PIANO','Instrument'],['SALSA','Danse latine'],['CHAMP','Campagne'],['ROUEN','Ville normande'],['GALET','Bord de mer'],['POIRE','Fruit du verger'],['CRABE','Fruit de mer'],['MOULE','Fruit de mer'],['VOILE','Bateau'],['PHARE','Bord de mer'],['FLUTE','Instrument'],['RADIO','Musique'],['TARTE','Dessert'],['SUCRE','Cuisine'],['FERME','Campagne'],['LAPIN','Animal'],['NUAGE','Météo'],['VERRE','À table'],['FETES','Calendrier'],['VINYL','Vocabulaire du DJ']];
  const n=new Date(),dayIdx=Math.floor(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/864e5)+PZ.dayOffset();
  let [word,hint]=W[((dayIdx%W.length)+W.length)%W.length];
  let row=0,cur='',done=false;const ks={},rank={no:1,mid:2,ok:3};
  root.innerHTML=`<p class="hint">Indice du jour : <b>${hint}</b></p><div class="wg" id="wg">${'<div class="wr">'+'<div class="tile"></div>'.repeat(5)+'</div>'}</div>
  <div class="legend"><span><i style="background:var(--sea)"></i>bien placée</span><span><i style="border:2px dashed var(--red)"></i>ailleurs dans le mot</span><span><i style="background:var(--card)"></i>absente</span></div><div class="kb" id="kb"></div>`;
  const wg=root.querySelector('#wg');wg.innerHTML=Array(6).fill('<div class="wr">'+'<div class="tile"></div>'.repeat(5)+'</div>').join('');
  const kb=root.querySelector('#kb');
  const KR=['AZERTYUIOP','QSDFGHJKLM','<WXCVBN>'];
  function drawKb(){kb.innerHTML=KR.map(r=>`<div class="kr">${[...r].map(k=>k==='<'?'<button class="w" data-k="<">Effacer</button>':k==='>'?'<button class="w" data-k=">">Valider</button>':`<button class="${ks[k]||''}" data-k="${k}">${k}</button>`).join('')}</div>`).join('')}
  const tiles=()=>wg.children[row].children;
  function show(){[...tiles()].forEach((t,i)=>t.textContent=cur[i]||'')}
  function press(k){
    if(done)return;
    if(k==='<'){cur=cur.slice(0,-1);return show()}
    if(k==='>')return submit();
    if(/^[A-Z]$/.test(k)&&cur.length<5){cur+=k;show()}
  }
  let guesses=[];
  function submit(){
    const r=wg.children[row];
    if(cur.length<5){r.classList.remove('shake');void r.offsetWidth;r.classList.add('shake');return ctx.toast('5 lettres')}
    const res=Array(5).fill('no'),cnt={};
    for(let i=0;i<5;i++){if(cur[i]===word[i])res[i]='ok';else cnt[word[i]]=(cnt[word[i]]||0)+1}
    for(let i=0;i<5;i++)if(res[i]!=='ok'&&cnt[cur[i]]>0){res[i]='mid';cnt[cur[i]]--}
    [...r.children].forEach((t,i)=>t.classList.add(res[i]));
    [...cur].forEach((c,i)=>{if(!ks[c]||rank[res[i]]>rank[ks[c]])ks[c]=res[i]});
    drawKb();
    const essai=row+1;
    if(cur===word){done=true;ctx.score(7-essai);return setTimeout(()=>ctx.end('Trouvé !',`Le mot était ${word}, trouvé en ${essai} essai${essai>1?'s':''}.`,7-essai),500)}
    row++;guesses.push(cur);cur='';if(row<6)ctx.save({word,guesses});
    if(row===6){done=true;setTimeout(()=>ctx.end('Perdu…',`Le mot était ${word}. Un nouveau mot arrive demain.`,0),500)}
  }
  kb.addEventListener('click',e=>{const b=e.target.closest('button');if(b)press(b.dataset.k)});
  ctx.key(e=>{const k=e.key;if(k==='Backspace')press('<');else if(k==='Enter')press('>');else if(k.length===1)press(k.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase())});
  drawKb();
  // reprise : on rejoue les essais enregistrés (même mot du jour seulement)
  const S=ctx.saved;
  if(S&&S.word===word)for(const g of S.guesses){cur=g;show();submit()}
  guesses=S&&S.word===word?S.guesses.slice():[];
};
PZG.mot.resumable=true;

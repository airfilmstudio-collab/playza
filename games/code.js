/* Playza : jeu « code » (2 manches)
   Manche 1 : 4 couleurs toutes différentes.
   Manche 2 (si la manche 1 est gagnée) : une couleur peut apparaître 2 fois. */
PZG.code=function(root,ctx){
  const C=['#ff5a4e','#ffc23d','#2a9d8f','#4f7cff','#b55bd6','#ffffff'],NAMES=['rouge','jaune','vert','bleu','violet','blanc'],MAX=10;
  function make(r){
    if(r===1){const p=[0,1,2,3,4,5];for(let i=5;i>0;i--){const j=PZ.ri(i+1);[p[i],p[j]]=[p[j],p[i]]}return p.slice(0,4)}
    const s=[];while(s.length<4){const c=PZ.ri(6);if(s.filter(x=>x===c).length<2)s.push(c)}
    if(new Set(s).size===4){const i=PZ.ri(4);let j=PZ.ri(3);if(j>=i)j++;s[j]=s[i]}/* au moins une couleur en double */
    return s;
  }
  const S=ctx.saved&&ctx.saved.round?ctx.saved:null;/* anciennes sauvegardes sans manche ignorées */
  let round=S?S.round:1,first=S&&S.first||0;
  let secret=S?S.secret:make(1);
  let rows=S?S.rows:[],cur=[],done=false,lost=false,between=false;
  if(S)ctx.score(rows.length);
  if(round===1&&rows.length&&rows[rows.length-1].ok===4){between=true;first=first||rows.length}/* reprise juste après la manche 1 gagnée */
  const rule=()=>round===1?'4 couleurs toutes différentes.':'une couleur peut revenir 2 fois.';
  function draw(){
    if(between){
      root.innerHTML=`<div class="crow reveal">${secret.map(c=>`<span class="peg" style="background:${C[c]}"></span>`).join('')}<span class="fb">Bravo !</span></div>
      <p class="hint">Manche 1 réussie en ${first} essai${first>1?'s':''}.<br><b>Manche 2</b> : cette fois, une même couleur peut apparaître 2 fois dans la ligne.</p>
      <div class="row2"><button class="btn p" id="next">Manche 2</button></div>`;
      return;
    }
    const past=rows.map(r=>`<div class="crow">${r.g.map(c=>`<span class="peg" style="background:${C[c]}"></span>`).join('')}<span class="fb"><b>${r.ok}</b> bien placé${r.ok>1?'s':''}<br>${r.mid} ailleurs</span></div>`).join('');
    const now=lost?`<div class="crow reveal">${secret.map(c=>`<span class="peg" style="background:${C[c]}"></span>`).join('')}<span class="fb">Le code<br>secret</span></div>`:done?'':`<div class="crow">${[0,1,2,3].map(i=>`<span class="peg" style="${cur[i]!=null?'background:'+C[cur[i]]:''}"></span>`).join('')}<span class="fb">Essai ${rows.length+1}/${MAX}</span></div>`;
    root.innerHTML=`<p class="hint"><b>Manche ${round}/2</b> : trouve le code, ${rule()}</p>${past}${now}
    <div class="pal">${C.map((c,i)=>`<button data-c="${i}" style="background:${c}" aria-label="Couleur ${NAMES[i]}"></button>`).join('')}</div>
    <div class="row2"><button class="btn" id="del">Effacer</button><button class="btn p" id="ok">Valider</button></div>`;
  }
  function save(){ctx.save({secret,rows,round,first})}
  root.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    if(between){if(b.id==='next'){between=false;round=2;secret=make(2);rows=[];cur=[];ctx.score(0);save();draw()}return}
    if(done)return;
    if(b.dataset.c!=null){
      const c=+b.dataset.c;if(cur.length>=4)return;
      const n=cur.filter(x=>x===c).length;
      if(round===1&&n>=1)return ctx.toast('Manche 1 : chaque couleur une seule fois');
      if(round===2&&n>=2)return ctx.toast('Au maximum 2 fois la même couleur');
      cur.push(c);draw();return}
    if(b.id==='del'){cur.pop();return draw()}
    if(b.id==='ok'){
      if(cur.length<4)return ctx.toast('4 couleurs');
      let ok=0;for(let i=0;i<4;i++)if(cur[i]===secret[i])ok++;
      let m=0;for(let c=0;c<6;c++)m+=Math.min(cur.filter(x=>x===c).length,secret.filter(x=>x===c).length);
      rows.push({g:cur,ok,mid:m-ok});cur=[];ctx.score(rows.length);
      if(ok===4){
        const t=rows.length;
        if(round===1){first=t;between=true;save();return draw()}
        done=true;draw();const tot=first+t;
        return setTimeout(()=>ctx.end('Les 2 codes cassés !',`Manche 1 en ${first} essai${first>1?'s':''}, manche 2 en ${t} essai${t>1?'s':''}.`,Math.max(1,Math.min(5,13-Math.ceil(tot/1.5)))),400)
      }
      if(rows.length===MAX){done=true;lost=true;draw();
        const msg=round===1?`Le code était : ${secret.map(c=>NAMES[c]).join(', ')}. Il est affiché sous tes essais.`:`Manche 1 réussie en ${first} essai${first>1?'s':''}. Le code de la manche 2 était : ${secret.map(c=>NAMES[c]).join(', ')}.`;
        return setTimeout(()=>ctx.end('Perdu…',msg,0),1800)}
      save();draw();
    }
  });
  root._dbg=()=>({secret,round,rows:rows.length,between,done});
  draw();
};
PZG.code.resumable=true;

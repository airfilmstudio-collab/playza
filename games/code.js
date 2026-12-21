/* Playza : jeu « code » */
PZG.code=function(root,ctx){
  const C=['#ff5a4e','#ffc23d','#2a9d8f','#4f7cff','#b55bd6','#ffffff'],NAMES=['rouge','jaune','vert','bleu','violet','blanc'],MAX=10;
  const S=ctx.saved;
  const secret=S?S.secret:Array.from({length:4},()=>PZ.ri(6));
  let rows=S?S.rows:[],cur=[],done=false,lost=false;
  function draw(){
    const past=rows.map(r=>`<div class="crow">${r.g.map(c=>`<span class="peg" style="background:${C[c]}"></span>`).join('')}<span class="fb"><b>${r.ok}</b> bien placé${r.ok>1?'s':''}<br>${r.mid} ailleurs</span></div>`).join('');
    const now=lost?`<div class="crow reveal">${secret.map(c=>`<span class="peg" style="background:${C[c]}"></span>`).join('')}<span class="fb">Le code<br>secret</span></div>`:done?'':`<div class="crow">${[0,1,2,3].map(i=>`<span class="peg" style="${cur[i]!=null?'background:'+C[cur[i]]:''}"></span>`).join('')}<span class="fb">Essai ${rows.length+1}/${MAX}</span></div>`;
    root.innerHTML=`<p class="hint">Trouve le code de 4 couleurs (une couleur peut revenir).</p>${past}${now}
    <div class="pal">${C.map((c,i)=>`<button data-c="${i}" style="background:${c}" aria-label="Couleur ${i+1}"></button>`).join('')}</div>
    <div class="row2"><button class="btn" id="del">Effacer</button><button class="btn p" id="ok">Valider</button></div>`;
  }
  root.addEventListener('click',e=>{
    if(done)return;const b=e.target.closest('button');if(!b)return;
    if(b.dataset.c!=null){if(cur.length<4){cur.push(+b.dataset.c);draw()}return}
    if(b.id==='del'){cur.pop();return draw()}
    if(b.id==='ok'){
      if(cur.length<4)return ctx.toast('4 couleurs');
      let ok=0;for(let i=0;i<4;i++)if(cur[i]===secret[i])ok++;
      let m=0;for(let c=0;c<6;c++)m+=Math.min(cur.filter(x=>x===c).length,secret.filter(x=>x===c).length);
      rows.push({g:cur,ok,mid:m-ok});cur=[];if(ok<4&&rows.length<MAX)ctx.save({secret,rows});
      if(ok===4){done=true;draw();const t=rows.length;ctx.score(t);return setTimeout(()=>ctx.end('Code cassé !',`Trouvé en ${t} essai${t>1?'s':''}.`,Math.max(1,Math.min(5,8-t))),400)}
      if(rows.length===MAX){done=true;lost=true;draw();return setTimeout(()=>ctx.end('Perdu…',`Le code était : ${secret.map(c=>NAMES[c]).join(', ')}. Il est affiché sous tes essais.`,0),1800)}
      draw();
    }
  });
  draw();
};
PZG.code.resumable=true;

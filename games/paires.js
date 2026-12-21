/* Playza : jeu « paires » */
PZG.paires=function(root,ctx){
  const deck=[...Array(8).keys(),...Array(8).keys()];
  for(let i=deck.length-1;i>0;i--){const j=PZ.ri(i+1);[deck[i],deck[j]]=[deck[j],deck[i]]}
  let open=[],found=new Set(),moves=0,lock=false;
  function draw(){
    root.innerHTML=`<p class="hint">Coups : <b>${moves}</b> · Paires : <b>${found.size/2}</b>/8</p><div class="mem">${deck.map((v,i)=>{const up=open.includes(i),d=found.has(i);return `<button data-i="${i}" class="${up?'up':''} ${d?'done':''}" aria-label="Carte">${up||d?PZ.SPRITES[v]:'P'}</button>`}).join('')}</div><p class="help">Retourne deux cartes à la fois et retrouve les 8 paires en un minimum de coups.</p>`;
  }
  root.addEventListener('click',e=>{
    const b=e.target.closest('[data-i]');if(!b||lock)return;const i=+b.dataset.i;
    if(found.has(i)||open.includes(i))return;open.push(i);if(open.length===2)moves++;draw();
    if(open.length===2){
      ctx.score(moves);const [a,c]=open;
      if(deck[a]===deck[c]){found.add(a);found.add(c);open=[];draw();
        if(found.size===16)setTimeout(()=>ctx.end('Toutes trouvées !',`En ${moves} coups.`,moves<=12?5:moves<=16?4:moves<=20?3:moves<=26?2:1),400)}
      else{lock=true;setTimeout(()=>{open=[];lock=false;draw()},850)}
    }
  });
  draw();
};

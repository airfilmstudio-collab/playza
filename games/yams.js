/* Playza : jeu « yams » */
PZG.yams=function(root,ctx){
  const PIP={1:[[50,50]],2:[[28,28],[72,72]],3:[[28,28],[50,50],[72,72]],4:[[28,28],[72,28],[28,72],[72,72]],5:[[28,28],[72,28],[50,50],[28,72],[72,72]],6:[[28,26],[72,26],[28,50],[72,50],[28,74],[72,74]]};
  const die=v=>`<svg viewBox="0 0 100 100">${PIP[v].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9" fill="#10243a"/>`).join('')}</svg>`;
  const cnt=d=>{const c=Array(7).fill(0);d.forEach(v=>c[v]++);return c};
  const sum=d=>d.reduce((a,b)=>a+b,0);
  const run=(d,n)=>{const st=new Set(d);for(let a=1;a<=7-n;a++){let ok=true;for(let k=0;k<n;k++)if(!st.has(a+k))ok=false;if(ok)return true}return false};
  const UP=[1,2,3,4,5,6].map(n=>['u'+n,['As','Deux','Trois','Quatre','Cinq','Six'][n-1],d=>cnt(d)[n]*n]);
  const LOW=[['br','Brelan',d=>Math.max(...cnt(d))>=3?sum(d):0],['ca','Carré',d=>Math.max(...cnt(d))>=4?sum(d):0],
    ['fu','Full (25)',d=>{const c=cnt(d).filter(x=>x).sort().join();return c==='2,3'?25:0}],
    ['ps','Petite suite (30)',d=>run(d,4)?30:0],['gs','Grande suite (40)',d=>run(d,5)?40:0],
    ['ya','Yams (50)',d=>Math.max(...cnt(d))===5?50:0],['ch','Chance',sum]];
  const S=ctx.saved;
  let dice=S?S.dice:[1,2,3,4,5],held=S?S.held:Array(5).fill(false),rolls=S?S.rolls:0,sheet=S?S.sheet:{},fresh=false;
  const keep=()=>ctx.save({dice,held,rolls,sheet});
  const upSum=()=>UP.reduce((a,[k])=>a+(sheet[k]||0),0);
  const total=()=>upSum()+(upSum()>=63?35:0)+LOW.reduce((a,[k])=>a+(sheet[k]||0),0);
  function line([k,n,f]){const v=sheet[k];return `<tr><td>${n}</td><td>${v!=null?v:rolls?`<button data-k="${k}">${f(dice)}</button>`:''}</td></tr>`}
  function draw(){
    root.innerHTML=`<div class="dice">${dice.map((v,i)=>`<button class="die ${held[i]?'held':''} ${fresh&&!held[i]?'roll':''}" data-i="${i}" aria-label="Dé ${v}">${die(v)}</button>`).join('')}</div>
    <button class="big" id="roll" ${rolls>=3?'disabled':''}>${rolls===0?'Lancer les dés':`Relancer (${3-rolls})`}</button>
    <table class="sheet">${UP.map(line).join('')}<tr class="tot"><td>Bonus si 63 ou plus (+35)</td><td>${upSum()}/63</td></tr>${LOW.map(line).join('')}<tr class="tot"><td>Total</td><td>${total()}</td></tr></table>
    <p class="help">Lance jusqu'à 3 fois par tour. Touche un dé pour le garder, puis choisis une case pour marquer tes points.</p>`;
    fresh=false;
  }
  root.addEventListener('click',e=>{
    const d=e.target.closest('.die'),r=e.target.closest('#roll'),k=e.target.closest('[data-k]');
    if(d&&rolls>0){held[+d.dataset.i]=!held[+d.dataset.i];draw()}
    else if(r&&rolls<3){dice=dice.map((v,i)=>held[i]?v:PZ.ri(6)+1);rolls++;fresh=true;draw();keep()}
    else if(k){const c=[...UP,...LOW].find(x=>x[0]===k.dataset.k);sheet[c[0]]=c[2](dice);if(c[0]==='ya'&&sheet.ya)ctx.toast('YAMS !');held.fill(false);rolls=0;ctx.score(total());draw();if(Object.keys(sheet).length<13)keep();
      if(Object.keys(sheet).length===13){const t=total();setTimeout(()=>ctx.end('Feuille complète !',`Total : ${t} points.`,Math.min(5,Math.floor(t/50))),300)}}
  });
  if(S)ctx.score(total());
  draw();
};
PZG.yams.resumable=true;

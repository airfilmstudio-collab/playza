/* Playza : jeu « sudoku » (grille générée, solution unique garantie) */
PZG.sudoku=function(root,ctx){
  const box=i=>Math.floor(Math.floor(i/9)/3)*3+Math.floor((i%9)/3);
  // solveur par retour arrière ; compte les solutions jusqu'à « limit »
  function solve(g,limit,out){
    let best=-1,bestC=null;
    for(let i=0;i<81;i++)if(!g[i]){
      const used=new Set();for(let k=0;k<81;k++)if(g[k]&&(Math.floor(k/9)===Math.floor(i/9)||k%9===i%9||box(k)===box(i)))used.add(g[k]);
      const c=[1,2,3,4,5,6,7,8,9].filter(d=>!used.has(d));
      if(!c.length)return 0;
      if(!bestC||c.length<bestC.length){best=i;bestC=c;if(c.length===1)break}
    }
    if(best<0){if(out)out.push(g.slice());return 1}
    let n=0;
    if(out)for(let i=bestC.length-1;i>0;i--){const j=PZ.ri(i+1);[bestC[i],bestC[j]]=[bestC[j],bestC[i]]}
    for(const d of bestC){g[best]=d;n+=solve(g,limit-n,out);if(n>=limit)break}
    g[best]=0;return n;
  }
  const S=ctx.saved;let sol,puz;
  if(S){sol=S.sol;puz=S.puz}else{
  const full=[];solve(Array(81).fill(0),1,full);
  sol=full[0];puz=sol.slice();const order=[...Array(81).keys()];
  for(let i=80;i>0;i--){const j=PZ.ri(i+1);[order[i],order[j]]=[order[j],order[i]]}
  let clues=81;
  for(const i of order){if(clues<=32)break;const v=puz[i];puz[i]=0;if(solve(puz.slice(),2)!==1)puz[i]=v;else clues--}
  }
  const given=puz.map(v=>!!v);let cur=S?S.cur.slice():puz.slice(),sel=-1,errors=S?S.errors:0,done=false;
  root.innerHTML=`<p class="hint">Erreurs : <b id="se">0</b></p><div class="sd" id="sd"></div><div class="np" id="np">${[1,2,3,4,5,6,7,8,9].map(d=>`<button data-d="${d}">${d}</button>`).join('')}<button data-d="0" class="w">Effacer</button></div><p class="help">Complète la grille : chaque ligne, colonne et carré de 3×3 contient les chiffres de 1 à 9 une seule fois.</p>`;
  const sd=root.querySelector('#sd');
  function draw(){
    const r=Math.floor(sel/9),c=sel%9;
    sd.innerHTML=cur.map((v,i)=>{
      const rel=sel>=0&&(Math.floor(i/9)===r||i%9===c||box(i)===box(sel));
      const bad=v&&!given[i]&&v!==sol[i],same=sel>=0&&v&&v===cur[sel];
      return `<button data-i="${i}" class="${given[i]?'g':''} ${i===sel?'s':rel?'r':''} ${bad?'x':''} ${same?'m':''} ${i%9===2||i%9===5?'br':''} ${Math.floor(i/9)===2||Math.floor(i/9)===5?'bb':''}">${v||''}</button>`;
    }).join('');
    root.querySelector('#se').textContent=errors;
  }
  function put(d){
    if(done||sel<0||given[sel])return;
    cur[sel]=d;if(d&&d!==sol[sel]){errors++;ctx.toast('Erreur')}
    ctx.score(cur.filter((v,i)=>v&&v===sol[i]).length);draw();ctx.save({sol,puz,cur,errors});
    if(cur.every((v,i)=>v===sol[i])){done=true;setTimeout(()=>ctx.end('Grille résolue !',errors?`Avec ${errors} erreur${errors>1?'s':''}.`:'Sans aucune erreur.',Math.max(1,5-errors),'Nouvelle grille'),400)}
  }
  sd.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;sel=+b.dataset.i;draw()});
  root.querySelector('#np').addEventListener('click',e=>{const b=e.target.closest('button');if(b)put(+b.dataset.d)});
  ctx.key(e=>{if(/^[1-9]$/.test(e.key))put(+e.key);else if(e.key==='Backspace'||e.key==='Delete')put(0);
    else{const m={ArrowLeft:-1,ArrowRight:1,ArrowUp:-9,ArrowDown:9}[e.key];if(m!=null){e.preventDefault();sel=sel<0?0:Math.max(0,Math.min(80,sel+m));draw()}}});
  // pour les tests : accès à la solution
  root._sol=sol;
  if(S)ctx.score(cur.filter((v,i)=>v&&v===sol[i]).length);
  draw();
};
PZG.sudoku.resumable=true;

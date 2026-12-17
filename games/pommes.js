/* Playza : jeu « pommes » */
PZG.pommes=function(root,ctx){
  const SPR=PZ.SPRITES;
  const N=7,GOAL=800;let g,sel=null,busy=false,score=0,moves=20;
  const at=i=>g[Math.floor(i/N)][i%N];
  function init(){g=[];for(let r=0;r<N;r++){g[r]=[];for(let c=0;c<N;c++){let t;do{t=PZ.ri(5)}while((c>1&&g[r][c-1]===t&&g[r][c-2]===t)||(r>1&&g[r-1][c]===t&&g[r-2][c]===t));g[r][c]=t}}if(!hasMove())init()}
  function find(){
    const m=new Set(),runs=[];
    for(let r=0;r<N;r++){let c=0;while(c<N){let e=c;while(e+1<N&&g[r][e+1]===g[r][c])e++;if(e-c>=2){runs.push(e-c+1);for(let i=c;i<=e;i++)m.add(r*N+i)}c=e+1}}
    for(let c=0;c<N;c++){let r=0;while(r<N){let e=r;while(e+1<N&&g[e+1][c]===g[r][c])e++;if(e-r>=2){runs.push(e-r+1);for(let i=r;i<=e;i++)m.add(i*N+c)}r=e+1}}
    return {m,runs};
  }
  const swap=(a,b)=>{const ar=Math.floor(a/N),ac=a%N,br=Math.floor(b/N),bc=b%N;[g[ar][ac],g[br][bc]]=[g[br][bc],g[ar][ac]]};
  function hasMove(){for(let i=0;i<N*N;i++)for(const j of[i%N<N-1?i+1:-1,i+N<N*N?i+N:-1]){if(j<0)continue;swap(i,j);const ok=find().m.size>0;swap(i,j);if(ok)return true}return false}
  root.innerHTML=`<div class="m3info"><span>Coups : <b id="mv">${moves}</b></span><span>Objectif : ${GOAL}</span></div><div class="m3" id="m3"></div><p class="help">Échange deux voisins pour aligner 3 fruits ou plus. Un alignement de 4 ou plus fait couler le cidre : +50.</p>`;
  const el=root.querySelector('#m3');
  function draw(pop=new Set(),fresh=new Set()){
    let h='';for(let i=0;i<N*N;i++){const v=at(i);h+=`<button data-i="${i}" class="${i===sel?'sel':''}${pop.has(i)?' pop':''}${fresh.has(i)?' in':''}" aria-label="Case">${v==null?'':SPR[v]}</button>`}
    el.innerHTML=h;root.querySelector('#mv').textContent=moves;
  }
  function gravity(){const fresh=new Set();for(let c=0;c<N;c++){const col=[];for(let r=N-1;r>=0;r--)if(g[r][c]!=null)col.push(g[r][c]);for(let r=N-1,k=0;r>=0;r--,k++){if(k<col.length)g[r][c]=col[k];else{g[r][c]=PZ.ri(5);fresh.add(r*N+c)}}}return fresh}
  async function act(a,b){
    busy=true;sel=null;swap(a,b);draw();await PZ.wait(140);
    let f=find();
    if(!f.m.size){swap(a,b);draw();ctx.toast('Aucun alignement');busy=false;return}
    moves--;let combo=1;
    while(f.m.size){
      score+=f.m.size*10*combo;
      if(f.runs.some(x=>x>=4)){score+=50;ctx.toast('Cidre ! +50')}else if(combo>1)ctx.toast(`Cascade ×${combo}`);
      ctx.score(score);draw(f.m);await PZ.wait(270);
      f.m.forEach(i=>g[Math.floor(i/N)][i%N]=null);
      draw(new Set(),gravity());await PZ.wait(220);combo++;f=find();
    }
    if(!hasMove()){init();draw();ctx.toast('Mélange !')}
    busy=false;
    if(moves<=0){const won=score>=GOAL;setTimeout(()=>ctx.end(won?'Bravo !':'Presque…',`Score : ${score} sur un objectif de ${GOAL}.`,won?3+Math.floor((score-GOAL)/300):Math.floor(score/300)),300)}
  }
  el.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b||busy||moves<=0)return;const i=+b.dataset.i;
    if(sel==null){sel=i;return draw()}
    if(sel===i){sel=null;return draw()}
    const adj=(Math.abs(sel-i)===1&&Math.floor(sel/N)===Math.floor(i/N))||Math.abs(sel-i)===N;
    if(adj)act(sel,i);else{sel=i;draw()}
  });
  init();draw();
};

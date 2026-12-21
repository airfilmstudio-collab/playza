/* Playza : jeu « cinq » (5 en ligne contre l'ordinateur) */
PZG.cinq=function(root,ctx){
  const N=11,b=Array(N*N).fill(0),D=[[0,1],[1,0],[1,1],[1,-1]];
  let turn=1,over=false,moves=0,last=-1,win=[];
  const inb=(r,c)=>r>=0&&r<N&&c>=0&&c<N;
  function line(i,p,dr,dc){
    const r=Math.floor(i/N),c=i%N,cells=[i];let open=0;
    for(const s of[1,-1]){let k=1;while(inb(r+dr*k*s,c+dc*k*s)&&b[(r+dr*k*s)*N+c+dc*k*s]===p){cells.push((r+dr*k*s)*N+c+dc*k*s);k++}
      if(inb(r+dr*k*s,c+dc*k*s)&&b[(r+dr*k*s)*N+c+dc*k*s]===0)open++}
    return {cells,open};
  }
  function value(i,p){
    let v=0;
    for(const [dr,dc] of D){const {cells,open}=line(i,p,dr,dc),n=cells.length;
      if(n>=5)v+=1e6;else if(n===4)v+=open===2?1e5:open?1e4:0;else if(n===3)v+=open===2?5e3:open?300:0;else if(n===2)v+=open===2?200:open?30:0;else v+=open===2?10:1}
    return v;
  }
  function winner(i){const p=b[i];for(const [dr,dc] of D){const {cells}=line(i,p,dr,dc);if(cells.length>=5)return cells}return null}
  function ai(){
    let best=-1,bv=-1;
    const any=b.some(x=>x);
    for(let i=0;i<N*N;i++){
      if(b[i])continue;
      if(any){const r=Math.floor(i/N),c=i%N;let near=false;for(let dr=-2;dr<=2&&!near;dr++)for(let dc=-2;dc<=2;dc++)if(inb(r+dr,c+dc)&&b[(r+dr)*N+c+dc]){near=true;break}if(!near)continue}
      const v=value(i,2)*1.05+value(i,1)+Math.random();
      if(v>bv){bv=v;best=i}
    }
    return best<0?Math.floor(N*N/2):best;
  }
  function play(i,p){
    b[i]=p;moves++;last=i;const w=winner(i);
    if(w){over=true;win=w;draw();const me=p===1;
      return setTimeout(()=>ctx.end(me?'Gagné !':'Perdu…',me?`Cinq pions alignés en ${Math.ceil(moves/2)} coups.`:"L'ordinateur a aligné ses cinq pions.",me?(moves<=29?5:4):0,'Revanche'),500)}
    if(b.every(x=>x)){over=true;draw();return setTimeout(()=>ctx.end('Match nul','Le plateau est plein.',1,'Revanche'),400)}
    turn=3-p;draw();
    if(turn===1)ctx.save({b,moves,last});
  }
  function draw(){
    root.innerHTML=`<p class="status">${over?'Partie terminée':turn===1?'À toi de jouer':"L'ordinateur réfléchit…"}</p><div class="go5" id="go5">${b.map((v,i)=>`<button data-i="${i}" class="${win.includes(i)?'w':''} ${i===last?'l':''}" aria-label="Case">${v?`<i class="p${v}"></i>`:''}</button>`).join('')}</div><p class="help">Aligne 5 pions de ta couleur (rouge) en ligne, colonne ou diagonale avant l'ordinateur (bleu).</p>`;
  }
  root.addEventListener('click',e=>{
    const el=e.target.closest('[data-i]');if(!el||over||turn!==1)return;const i=+el.dataset.i;if(b[i])return;
    play(i,1);if(!over)setTimeout(()=>{if(!over&&ctx.active())play(ai(),2)},350);
  });
  const SV=ctx.saved;
  if(SV){b.splice(0,b.length,...SV.b);moves=SV.moves;last=SV.last}
  draw();
};
PZG.cinq.resumable=true;

/* Playza : jeu « graine » */
PZG.graine=function(root,ctx){
  const NM=['Graine','Pousse','Brin','Fleur','Buisson','Arbuste','Arbre','Chêne','Bosquet','Bois','Forêt'];
  const EM=['🌰','🌱','🌿','🌷','🍀','🪴','🌲','🌳','🌳🌲','🌲🌳🌲','🏞️'];
  const BG=['#f6e7c8','#e3f2b8','#c6e78f','#ffc9dd','#9bc53d','#6fae3d','#3f8f3a','#2f6f35','#2a9d8f','#1d6f73','#0f3b5f'];
  const SV=ctx.saved;
  let g=SV?SV.g:Array(16).fill(0),score=SV?SV.score:0,best=SV?SV.best:1,over=false,news=new Set();
  function add(){const e=g.map((v,i)=>v?-1:i).filter(i=>i>=0);if(!e.length)return;const i=e[PZ.ri(e.length)];g[i]=Math.random()<.9?1:2;news.add(i)}
  const lines=d=>[0,1,2,3].map(k=>[0,1,2,3].map(j=>d==='l'?k*4+j:d==='r'?k*4+3-j:d==='u'?j*4+k:(3-j)*4+k));
  function move(d){
    if(over)return;let moved=false;news=new Set();
    for(const L of lines(d)){
      const v=L.map(i=>g[i]).filter(x=>x),out=[];
      for(let i=0;i<v.length;i++){if(v[i]===v[i+1]){out.push(v[i]+1);score+=2**(v[i]+1);best=Math.max(best,v[i]+1);i++}else out.push(v[i])}
      while(out.length<4)out.push(0);
      L.forEach((idx,j)=>{if(g[idx]!==out[j]){moved=true;g[idx]=out[j]}});
    }
    if(!moved)return;add();ctx.score(score);ctx.save({g,score,best});draw();
    if(best>=11){over=true;return setTimeout(()=>ctx.end('Une forêt !',`Tu as fait pousser une forêt. Score : ${score}.`,5),300)}
    const can=g.some(v=>!v)||g.some((v,i)=>(i%4<3&&v===g[i+1])||(i<12&&v===g[i+4]));
    if(!can){over=true;setTimeout(()=>ctx.end('Plus de place !',`Ta plus belle pousse : ${NM[best-1]}. Score : ${score}.`,Math.max(0,Math.min(5,best-4))),400)}
  }
  function draw(){
    root.querySelector('#g2').innerHTML=g.map((v,i)=>`<div class="${news.has(i)?'n':''}" style="${v?`background:${BG[v-1]};color:${v<5?'#2b3a1a':'#fff'}`:''}">${v?`<span class="em${v===9||v===10?' sm':''}">${EM[v-1]}</span><small>${NM[v-1]}</small>`:''}</div>`).join('');
    root.querySelector('#best').textContent=EM[best-1]+' '+NM[best-1];
    root.querySelector('#chain').innerHTML=NM.map((n,i)=>`<span class="${i<best?'ok':''}" title="${n}">${EM[i]}</span>`).join('<i>›</i>');
  }
  root.innerHTML=`<div class="grchain" id="chain"></div><p class="hint">Plus belle pousse : <b id="best"></b></p><div class="g2" id="g2"></div>
  <div class="grhelp"><p><b>Glisse le doigt</b> ⬅️ ➡️ ⬆️ ⬇️ : <b>toutes</b> les plantes partent ensemble de ce côté.</p>
  <p>🌰 + 🌰 = 🌱 &nbsp; 🌱 + 🌱 = 🌿 … Deux plantes <b>pareilles</b> qui se touchent n'en font plus qu'une, plus grande.</p>
  <p>💡 <b>Astuce</b> : garde ta plus grande plante dans un <b>coin</b> et glisse surtout vers ce coin. Range les autres en escalier à côté d'elle.</p></div>`;
  const el=root.querySelector('#g2');let sx=0,sy=0;
  el.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY});
  el.addEventListener('pointerup',e=>{const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))<25)return;move(Math.abs(dx)>Math.abs(dy)?(dx>0?'r':'l'):(dy>0?'d':'u'))});
  ctx.key(e=>{const m={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d'}[e.key];if(m){e.preventDefault();move(m)}});
  if(SV)ctx.score(score);else{add();add()}
  draw();
};
PZG.graine.resumable=true;

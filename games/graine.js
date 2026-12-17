/* Playza : jeu « graine » */
PZG.graine=function(root,ctx){
  const NM=['Graine','Pousse','Brin','Fleur','Buisson','Arbuste','Arbre','Chêne','Bosquet','Bois','Forêt'];
  const BG=['#f6e7c8','#e3f2b8','#c6e78f','#ffc9dd','#9bc53d','#6fae3d','#3f8f3a','#2f6f35','#2a9d8f','#1d6f73','#0f3b5f'];
  let g=Array(16).fill(0),score=0,best=1,over=false,news=new Set();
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
    if(!moved)return;add();ctx.score(score);draw();
    if(best>=11){over=true;return setTimeout(()=>ctx.end('Une forêt !',`Tu as fait pousser une forêt. Score : ${score}.`,5),300)}
    const can=g.some(v=>!v)||g.some((v,i)=>(i%4<3&&v===g[i+1])||(i<12&&v===g[i+4]));
    if(!can){over=true;setTimeout(()=>ctx.end('Plus de place !',`Ta plus belle pousse : ${NM[best-1]}. Score : ${score}.`,Math.max(0,Math.min(5,best-4))),400)}
  }
  function draw(){
    root.querySelector('#g2').innerHTML=g.map((v,i)=>`<div class="${news.has(i)?'n':''}" style="${v?`background:${BG[v-1]};color:${v<5?'#2b3a1a':'#fff'}`:''}">${v?NM[v-1]:''}</div>`).join('');
    root.querySelector('#best').textContent=NM[best-1];
  }
  root.innerHTML=`<p class="hint">Plus belle pousse : <b id="best"></b></p><div class="g2" id="g2"></div><p class="help">Fais glisser dans une direction (ou utilise les flèches). Deux pousses identiques fusionnent et grandissent, jusqu'à la forêt.</p>`;
  const el=root.querySelector('#g2');let sx=0,sy=0;
  el.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY});
  el.addEventListener('pointerup',e=>{const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))<25)return;move(Math.abs(dx)>Math.abs(dy)?(dx>0?'r':'l'):(dy>0?'d':'u'))});
  ctx.key(e=>{const m={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d'}[e.key];if(m){e.preventDefault();move(m)}});
  add();add();draw();
};

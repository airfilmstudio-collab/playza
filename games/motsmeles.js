/* Playza : jeu « motsmeles » (mots mêlés à thème, 8 directions) */
PZG.motsmeles=function(root,ctx){
  /* une centaine de thèmes partagés ; jamais deux fois le même avant d'avoir tout vu ; 8 mots tirés au hasard dans le thème */
  const TH=PZ.THEMES;
  const N=10,DIR=[[0,1],[1,0],[1,1],[-1,1],[0,-1],[-1,0],[-1,-1],[1,-1]];
  const HUE=['#ffc23d','#ff8fab','#9bc53d','#5bc0eb','#ffb4a2','#c9b6ff','#7ee0c8','#f7d9ca'];
  const SV=ctx.saved;
  const [theme,W0]=SV?[SV.theme,SV.words]:TH[PZ.fresh('motsmeles',TH.length)],words=[...W0].filter(w=>w.length<=10);
  if(!SV){for(let i=words.length-1;i>0;i--){const j=PZ.ri(i+1);[words[i],words[j]]=[words[j],words[i]]}words.length=Math.min(8,words.length)}
  let g,place;
  function build(){
    for(let attempt=0;attempt<200;attempt++){
      g=Array(N*N).fill('');place={};let ok=true;
      for(const w of [...words].sort((a,b)=>b.length-a.length)){
        let put=false;
        for(let t=0;t<300&&!put;t++){
          const [dr,dc]=DIR[PZ.ri(8)],r=PZ.ri(N),c=PZ.ri(N),er=r+dr*(w.length-1),ec=c+dc*(w.length-1);
          if(er<0||er>=N||ec<0||ec>=N)continue;
          let fit=true;for(let k=0;k<w.length;k++){const x=g[(r+dr*k)*N+c+dc*k];if(x&&x!==w[k]){fit=false;break}}
          if(!fit)continue;
          const cells=[];for(let k=0;k<w.length;k++){const i=(r+dr*k)*N+c+dc*k;g[i]=w[k];cells.push(i)}
          place[w]=cells;put=true;
        }
        if(!put){ok=false;break}
      }
      if(ok)break;
    }
    const FR='EEEEEAAAIIISSSNNNRRRTTTUUOOLLDCMPVGBFHQ';
    for(let i=0;i<N*N;i++)if(!g[i])g[i]=FR[PZ.ri(FR.length)];
  }
  if(SV){g=SV.g;place=SV.place}else build();
  // sécurité : on ne garde que les mots réellement placés dans la grille
  for(let k=words.length-1;k>=0;k--)if(!place[words[k]])words.splice(k,1);
  root._place=place;
  const found=SV?SV.found:{},t0=Date.now()-(SV?SV.sec*1000:0);if(SV)ctx.score(Object.keys(found).length);
  const save=()=>{if(Object.keys(found).length<words.length)ctx.save({theme,words,g,place,found,sec:Math.round((Date.now()-t0)/1000)})};let anchor=null,cur=null,done=false;
  root.innerHTML=`<p class="hint">Thème : <b>${theme}</b></p><div class="mm" id="mm">${g.map((l,i)=>`<span data-i="${i}">${l}</span>`).join('')}</div><div class="wl" id="wl"></div><p class="help">Glisse le doigt de la première à la dernière lettre d'un mot, ou touche ces deux lettres l'une après l'autre. Les mots vont dans tous les sens.</p>`;
  const mm=root.querySelector('#mm'),cellsEl=[...mm.children],wl=root.querySelector('#wl');
  function line(a,b){
    const ar=Math.floor(a/N),ac=a%N,br=Math.floor(b/N),bc=b%N,dr=Math.sign(br-ar),dc=Math.sign(bc-ac);
    const len=Math.max(Math.abs(br-ar),Math.abs(bc-ac));
    if(!(ar===br||ac===bc||Math.abs(br-ar)===Math.abs(bc-ac)))return null;
    const out=[];for(let k=0;k<=len;k++)out.push((ar+dr*k)*N+ac+dc*k);return out;
  }
  function paint(){
    cellsEl.forEach(e=>{e.style.background='';e.classList.remove('cur')});
    Object.entries(found).forEach(([w,col])=>place[w].forEach(i=>cellsEl[i].style.background=col));
    (cur||[]).forEach(i=>cellsEl[i].classList.add('cur'));
    if(anchor!=null)cellsEl[anchor].classList.add('cur');
    wl.innerHTML=words.map(w=>`<span class="${found[w]?'ok':''}">${w}</span>`).join('');
  }
  function check(cells){
    if(!cells||cells.length<2)return;
    const s=cells.map(i=>g[i]).join(''),r=[...s].reverse().join('');
    const w=words.find(x=>!found[x]&&(x===s||x===r)&&(place[x].join()===cells.join()||place[x].join()===[...cells].reverse().join()));
    if(!w)return;
    found[w]=HUE[Object.keys(found).length%HUE.length];ctx.score(Object.keys(found).length);ctx.toast(w);save();
    if(Object.keys(found).length===words.length&&!done){done=true;const sec=Math.round((Date.now()-t0)/1000);
      setTimeout(()=>ctx.end('Grille terminée !',`Les ${words.length} mots trouvés en ${Math.floor(sec/60)} min ${sec%60} s.`,sec<120?5:sec<180?4:sec<240?3:2),400)}
  }
  const at=e=>{const el=document.elementFromPoint(e.clientX,e.clientY);return el&&el.parentNode===mm?+el.dataset.i:null};
  let start=null;
  mm.addEventListener('pointerdown',e=>{if(done)return;const i=at(e);if(i==null)return;start=i;cur=[i];try{mm.setPointerCapture(e.pointerId)}catch(_){};paint()});
  mm.addEventListener('pointermove',e=>{if(start==null)return;const i=at(e);if(i==null)return;cur=line(start,i)||[start];paint()});
  mm.addEventListener('pointerup',e=>{
    if(start==null)return;const i=at(e)??start;
    if(i===start){if(anchor!=null&&anchor!==i){check(line(anchor,i));anchor=null}else anchor=i}
    else{check(line(start,i));anchor=null}
    start=null;cur=null;paint();
  });
  paint();
};
PZG.motsmeles.resumable=true;

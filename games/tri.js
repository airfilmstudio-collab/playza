/* Playza : jeu « tri » : verser les sirops pour n'avoir qu'une couleur par verre. Niveaux créés à l'infini. */
PZG.tri=function(root,ctx){
  const C=['#e63946','#ffc23d','#2a9d8f','#4f7cff','#b55bd6','#e07a2f','#ff8fab','#7a5230','#9bc53d','#10243a','#7fd8f7','#8b1e4b'],
    SY=['●','▲','■','◆','★','✚','♥','▼','○','△','□','◇'],H=4;
  let S=ctx.saved,sel=-1,fini=false;
  const niv=()=>PZ.store.get('tri_niv',1);
  const nbC=n=>Math.min(12,4+Math.floor(Math.sqrt(n-1)*1.2));
  const cle=t=>t.map(x=>x.join('.')).sort().join('|');
  const gagne=t=>t.every(x=>!x.length||(x.length===H&&x.every(c=>c===x[0])));
  function coups(t){const o=[];t.forEach((a,i)=>{if(!a.length)return;const c=a[a.length-1];let n=1;while(n<a.length&&a[a.length-1-n]===c)n++;if(n===H)return;let vide=false;
    t.forEach((b,j)=>{if(i===j||b.length>=H)return;if(!b.length){if(n===a.length||vide)return;vide=true;o.push([i,j,n])}else if(b[b.length-1]===c)o.push([i,j,Math.min(n,H-b.length),1])})});return o.sort((x,y)=>(y[3]||0)-(x[3]||0))}
  const verse=(t,[i,j,n])=>{const u=t.map(x=>x.slice());for(let k=0;k<n;k++)u[j].push(u[i].pop());return u};
  /* recherche d'une solution : sert à garantir que le niveau est faisable, et pour l'indice */
  function solution(t,max){
    const vu=new Set();let n=0;const ch=[];
    const f=t=>{if(gagne(t))return true;const k=cle(t);if(vu.has(k)||++n>max)return false;vu.add(k);for(const c of coups(t)){ch.push(c);if(f(verse(t,c)))return true;ch.pop();if(n>max)return false}return false};
    return f(t)?ch:null;
  }
  function neuf(){
    const n=niv(),k=nbC(n),cols=PZ.shuffle([...Array(12).keys()]).slice(0,k);let t,g=0;
    do{const s=PZ.shuffle(cols.flatMap(c=>Array(H).fill(c)));t=[...Array(k)].map((_,i)=>s.slice(i*H,i*H+H));t.push([],[]);if(++g>60)t.push([])}
    while(t.some(x=>x.length===H&&x.every(c=>c===x[0]))||!solution(t,6000));
    S={n,dep:t,t:t.map(x=>x.slice()),h:[],k:0,plus:0};
  }
  if(!S)neuf();
  const save=()=>ctx.save(S);save();
  function touche(i){
    if(fini)return;
    if(sel<0){if(S.t[i].length)sel=i;return draw()}
    if(sel===i){sel=-1;return draw()}
    const a=S.t[sel],b=S.t[i],c=a[a.length-1];
    if(b.length>=H||(b.length&&b[b.length-1]!==c)){sel=S.t[i].length?i:-1;return draw()}
    let n=1;while(n<a.length&&a[a.length-1-n]===c)n++;n=Math.min(n,H-b.length);
    S.h.push(S.t);if(S.h.length>60)S.h.shift();S.t=verse(S.t,[sel,i,n]);S.k++;sel=-1;save();draw();
    if(gagne(S.t)){fini=true;draw();PZ.store.set('tri_niv',S.n+1);const m=nbC(S.n)*3;
      setTimeout(()=>ctx.end(`Niveau ${S.n} réussi !`,`Tous les sirops sont triés en ${S.k} coups.`,Math.max(1,5-Math.max(0,Math.floor((S.k-m)/6))-S.plus),'Niveau suivant'),700)}
  }
  function draw(){
    ctx.score(S.k);
    root.innerHTML=`<p class="hint">Niveau <b>${S.n}</b> · ${nbC(S.n)} couleurs</p><div class="tri ${S.t.length>8?'petits':''}">${S.t.map((x,i)=>`<button data-i="${i}" class="${i===sel?'sel':''} ${x.length===H&&x.every(c=>c===x[0])?'plein':''}" aria-label="Verre ${i+1}">${x.map(c=>`<span style="background:${C[c]}"><i>${SY[c]}\uFE0E</i></span>`).join('')}</button>`).join('')}</div>
    <div class="row2 wr2 mt"><button class="btn" data-a="u" ${S.h.length?'':'disabled'}>Annuler</button><button class="btn" data-a="r">Recommencer</button><button class="btn" data-a="p" ${S.plus?'disabled':''}>+ 1 verre</button></div>
    <p class="help">Touche un verre, puis celui où verser. On ne verse que sur la même couleur ou dans un verre vide.</p>`;
  }
  root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||fini)return;
    if(b.dataset.i!=null)return touche(+b.dataset.i);
    sel=-1;const a=b.dataset.a;
    if(a==='u'&&S.h.length){S.t=S.h.pop();if(S.plus)while(S.t.length<S.dep.length)S.t.push([])}
    else if(a==='r'){S.t=S.dep.map(x=>x.slice());S.h=[];S.k=0}
    else if(a==='p'&&!S.plus){S.plus=1;S.dep.push([]);S.t=S.t.concat([[]]);ctx.toast('Un verre de plus, une étoile de moins')}
    save();draw()});
  root._dbg=()=>({S,solution,gagne,nbC,fini});
  draw();
};
PZG.tri.resumable=true;

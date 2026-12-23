/* Playza : jeu « bataille » navale contre l'ordinateur */
PZG.bataille=function(root,ctx){
  const N=10,FL=[5,4,3,3,2],NOM=['Porte-avions','Croiseur','Frégate','Sous-marin','Vedette'],MERS=[['Manche','#2a6f97'],['Pacifique','#1c7fa8'],['Mer du Nord','#4a6b80'],['Lagon','#1fa39a'],['Mer Noire','#33436e'],['Atlantique','#275d8c'],['Mer Rouge','#8a5a6b'],['Baltique','#3d7f8f']];
  let S=null,timer=0,sel=-1,over=false;
  const save=()=>{if(!over)ctx.save(S)};
  const cases=b=>[...Array(b.n).keys()].map(k=>b.v?(b.r+k)*N+b.c:b.r*N+b.c+k);
  const dedans=b=>b.r>=0&&b.c>=0&&(b.v?b.r+b.n<=N&&b.c<N:b.c+b.n<=N&&b.r<N);
  const libre=(b,l)=>{const p=new Set(l.filter(x=>x!==b).flatMap(cases));return dedans(b)&&cases(b).every(i=>!p.has(i))};
  function flotte(){const l=[];for(const n of FL){let b;do b={n,v:PZ.ri(2),r:PZ.ri(N),c:PZ.ri(N)};while(!libre(b,l));l.push(b)}return l}
  const coule=(b,t)=>cases(b).every(i=>t[i]);
  const reste=(l,t)=>l.filter(b=>!coule(b,t)).length;
  const tirs=q=>S.mode==='salve'?(q?reste(S.eux,S.mes):reste(S.moi,S.ses)):1;/* q=1 : tirs de l'ordinateur */
  /* l'ordinateur ne connaît que ses tirs : il compte les positions encore possibles des bateaux restants */
  function vise(){
    const t=S.ses,occ=new Set(S.moi.flatMap(cases)),co=new Set(S.moi.filter(b=>coule(b,t)).flatMap(cases));
    const ouv=[...Array(N*N).keys()].filter(i=>t[i]&&occ.has(i)&&!co.has(i)),lib=[...Array(N*N).keys()].filter(i=>!t[i]);
    if(S.niv===1){/* mousse : tire au hasard, puis autour d'un bateau touché */
      const v=ouv.flatMap(i=>[i%N?i-1:-1,i%N<N-1?i+1:-1,i-N,i+N]).filter(i=>i>=0&&i<N*N&&!t[i]);
      const l=v.length&&Math.random()<.8?v:lib;return l[PZ.ri(l.length)]}
    const p=Array(N*N).fill(0);
    for(const b of S.moi.filter(b=>!coule(b,t)))for(let v=0;v<2;v++)for(let r=0;r<N;r++)for(let c=0;c<N;c++){
      const q={n:b.n,v,r,c};if(!dedans(q))continue;const k=cases(q);if(k.some(i=>t[i]&&(!occ.has(i)||co.has(i))))continue;
      const h=k.filter(i=>t[i]).length;if(ouv.length&&!h)continue;const w=h?Math.pow(12,h):1;k.forEach(i=>{if(!t[i])p[i]+=w})}
    const m=Math.max(...lib.map(i=>p[i]));const l=lib.filter(i=>p[i]===m);return l[PZ.ri(l.length)];
  }
  function tire(q,i){
    const t=q?S.ses:S.mes,l=q?S.moi:S.eux;t[i]=1;S.der[q]=i;S.nb[q]++;
    const b=l.find(b=>cases(b).includes(i));
    S.txt=q?`${b?'Touché':'À l\'eau'} : tir ennemi en ${'ABCDEFGHIJ'[i%N]}${Math.floor(i/N)+1}`:b?(coule(b,t)?`Coulé ! ${NOM[l.indexOf(b)]}`:'Touché !'):'À l\'eau';
    if(b&&coule(b,t))ctx.toast(q?`${NOM[l.indexOf(b)]} perdu`:'Coulé !');
    if(!reste(l,t)){over=true;draw();return setTimeout(()=>ctx.end(q?'Ta flotte est coulée…':'Victoire !',q?`Il restait ${reste(S.eux,S.mes)} bateau${reste(S.eux,S.mes)>1?'x':''} ennemi${reste(S.eux,S.mes)>1?'s':''}.`:`Flotte ennemie coulée en ${S.nb[0]} tirs.`,q?0:Math.min(5,(S.nb[0]<=45?4:3)+(S.niv-1)),'Nouvelle bataille'),1200)}
    S.t--;if(S.t<=0){S.tour=1-q;S.t=tirs(1-q)}
    save();draw();suite();
  }
  function suite(){clearTimeout(timer);if(S.ph==='jeu'&&S.tour===1&&!over)timer=setTimeout(()=>{if(ctx.active()&&!over)tire(1,vise())},S.mode==='salve'?550:800)}
  function grille(q){/* q=0 : mer ennemie, q=1 : ma mer */
    const l=q?S.moi:S.eux,t=q?S.ses:S.mes,occ=new Map();l.forEach((b,k)=>cases(b).forEach((i,j)=>occ.set(i,[k,j,b])));
    return `<div class="mer ${q?'moi':'eux'}">${[...Array(N*N).keys()].map(i=>{const o=occ.get(i),voit=o&&(q||coule(o[2],t)||over);
      const c=[voit?'bat':'',voit?(o[2].v?'v':'h')+(o[1]===0?' d':'')+(o[1]===o[2].n-1?' f':''):'',o&&coule(o[2],t)?'cou':'',S.der&&S.der[q?1:0]===i?'der':'',S.ph==='pose'&&o&&o[0]===sel?'sel':''].join(' ');
      return `<button data-q="${q}" data-i="${i}" class="${c}" aria-label="${'ABCDEFGHIJ'[i%N]}${Math.floor(i/N)+1}">${t[i]?(o?'<i class="t"></i>':'<i class="e"></i>'):''}</button>`}).join('')}</div>`;
  }
  const liste=(l,t)=>`<div class="fl2">${l.map(b=>`<span class="${coule(b,t)?'x':''}">${'<i></i>'.repeat(b.n)}</span>`).join('')}</div>`;
  function draw(){
    const mer=`style="--mer:${MERS[S.mer][1]}"`;
    if(S.ph==='pose'){
      root.innerHTML=`<p class="hint"><b>${MERS[S.mer][0]}</b> : place ta flotte</p><div ${mer}>${grille(1)}</div>
      <div class="row2 wr2 mt"><button class="btn" data-a="h">Au hasard</button><button class="btn" data-a="t" ${sel<0?'disabled':''}>Tourner</button><button class="btn p" data-a="go">À l'attaque !</button></div>
      <p class="help">Touche un bateau, puis la case où tu veux le mettre. Touche-le encore pour le tourner.</p>`;return}
    ctx.score(S.eux.flatMap(cases).filter(i=>S.mes[i]).length);
    const mt=S.tour===0;
    root.innerHTML=`<p class="status">${over?'Bataille terminée':mt?(S.mode==='salve'?`À toi : ${S.t} tir${S.t>1?'s':''}`:'À toi de tirer'):'L\'ennemi tire…'}</p><div ${mer}>${grille(0)}</div>${liste(S.eux,S.mes)}<p class="hint">${S.txt||'Touche une case de la mer ennemie.'}</p><div ${mer} class="petite">${grille(1)}<div><b>Ta flotte</b>${liste(S.moi,S.ses)}</div></div>`;
  }
  function place(i){
    const k=S.moi.findIndex(b=>cases(b).includes(i));
    if(k>=0){if(k===sel)return tourne();sel=k;return draw()}
    if(sel<0)return;const b=S.moi[sel],n={...b,r:Math.floor(i/N),c:i%N};
    if(b.v)n.r=Math.min(n.r,N-b.n);else n.c=Math.min(n.c,N-b.n);
    const l=S.moi.filter(x=>x!==b);if(!libre(n,l))return ctx.toast('Pas la place ici');S.moi[sel]=n;save();draw();
  }
  function tourne(){
    if(sel<0)return;const b=S.moi[sel],l=S.moi.filter(x=>x!==b),n={...b,v:1-b.v};
    if(n.v)n.r=Math.min(n.r,N-n.n);else n.c=Math.min(n.c,N-n.n);
    if(!libre(n,l))return ctx.toast('Pas la place de tourner');S.moi[sel]=n;save();draw();
  }
  function clic(e){
    const b=e.target.closest('button');if(!b||over)return;
    if(S.ph==='pose'){
      if(b.dataset.a==='h'){S.moi=flotte();sel=-1;save();return draw()}
      if(b.dataset.a==='t')return tourne();
      if(b.dataset.a==='go'){S.ph='jeu';S.tour=PZ.ri(2);S.t=tirs(S.tour);sel=-1;save();draw();return suite()}
      if(b.dataset.i!=null)place(+b.dataset.i);return}
    if(S.tour!==0||b.dataset.q!=='0')return;const i=+b.dataset.i;if(S.mes[i])return;tire(0,i);
  }
  root._dbg=()=>({S,cases,vise,over});
  const pret=()=>{root.addEventListener('click',clic);draw();suite();save()};
  if(ctx.saved){S=ctx.saved;pret()}
  else PZ.choix(root,'bataille',[{id:'niv',t:'Adversaire',def:1,opts:[[1,'Mousse','débutant'],[2,'Amiral','redoutable']]},{id:'mode',t:'Règle des tirs',opts:[['un','Un tir','chacun son tour'],['salve','Salve','un tir par bateau à flot']]}],v=>{
    S={...v,mer:PZ.fresh('bataille',MERS.length),ph:'pose',moi:flotte(),eux:flotte(),mes:Array(N*N).fill(0),ses:Array(N*N).fill(0),tour:0,t:1,nb:[0,0],der:[-1,-1],txt:''};pret()});
};
PZG.bataille.resumable=true;

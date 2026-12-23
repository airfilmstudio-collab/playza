/* Playza : jeu « aligne4 » contre l'ordinateur, avec la bascule : une fois par partie, on retourne le plateau */
PZG.aligne4=function(root,ctx){
  const C=7,L=6,N=42,FEN=[],PROF={1:2,2:4,3:6};
  for(let r=0;r<L;r++)for(let c=0;c<C;c++)for(const [a,b] of[[0,1],[1,0],[1,1],[1,-1]]){const f=[0,1,2,3].map(k=>[r+a*k,c+b*k]);if(f.every(([y,x])=>y<L&&x>=0&&x<C))FEN.push(f.map(([y,x])=>y*C+x))}
  let S=null,over=false,timer=0,neuve=-1;
  const haut=(b,c)=>{let r=0;while(r<L&&b[r*C+c])r++;return r};
  function bascule(b){const o=Array(N).fill(0);for(let c=0;c<C;c++){const h=haut(b,c);for(let r=0;r<h;r++)o[r*C+c]=b[(h-1-r)*C+c]}return o}
  const lignes=(b,p)=>FEN.filter(f=>f.every(i=>b[i]===p));
  const gagne=(b,p)=>FEN.some(f=>b[f[0]]===p&&b[f[1]]===p&&b[f[2]]===p&&b[f[3]]===p);
  const plein=b=>[0,1,2,3,4,5,6].every(c=>b[(L-1)*C+c]);
  /* coup : colonne 0-6, ou 7 pour la bascule */
  function applique(b,m,p){if(m===7)return bascule(b);const o=b.slice();o[haut(b,m)*C+m]=p;return o}
  function note(b){let v=0;for(const f of FEN){let x=0,y=0,z=0;for(const i of f){if(b[i]===2)x++;else if(b[i]===1)y++;else if(b[i]===3)z++}if(z||(x&&y))continue;v+=[0,1,8,40][x]||0;v-=[0,1,8,42][y]||0}return v}
  function cherche(b,p,d,al,be,fl){
    if(plein(b)&&!fl[p])return 0;if(!d)return note(b);
    let m=p===2?-1e9:1e9;
    for(const c of[3,2,4,1,5,0,6,7]){
      if(c===7?!fl[p]:b[(L-1)*C+c])continue;
      const o=applique(b,c,p);let v;
      if(gagne(o,p))v=(p===2?1:-1)*(1e5+d);else if(c===7&&gagne(o,3-p))v=(p===2?-1:1)*(1e5+d);
      else{const f=c===7?{...fl,[p]:0}:fl;v=cherche(o,3-p,d-1,al,be,f)}
      if(p===2){if(v>m)m=v;if(v>al)al=v}else{if(v<m)m=v;if(v<be)be=v}
      if(al>=be)break;
    }
    return m;
  }
  function ia(){
    const l=[0,1,2,3,4,5,6].filter(c=>!S.b[(L-1)*C+c]);if(S.fl[2])l.push(7);let best=[],bv=-1e9;
    for(const c of l){const o=applique(S.b,c,2);let v;if(gagne(o,2))v=1e6;else if(c===7&&gagne(o,1))v=-1e6;else v=cherche(o,1,PROF[S.niv]-1,-1e9,1e9,c===7?{...S.fl,2:0}:S.fl);
      v+=c===7?-6:-Math.abs(3-c);if(S.niv===1)v+=Math.random()*30;if(v>bv+.01){bv=v;best=[c]}else if(Math.abs(v-bv)<=.01)best.push(c)}
    return best[PZ.ri(best.length)];
  }
  function joue(m,p){
    neuve=m===7?-2:haut(S.b,m)*C+m;S.b=applique(S.b,m,p);S.n++;if(m===7){S.fl[p]=0;ctx.toast(p===1?'Bascule !':'L\'ordinateur bascule !')}
    const g=gagne(S.b,p)?p:gagne(S.b,3-p)?3-p:0;
    if(g||(plein(S.b)&&!S.fl[3-p])){over=true;S.w=g?lignes(S.b,g).flat():[];draw();
      return setTimeout(()=>ctx.end(g===1?'Gagné !':g?'Perdu…':'Match nul',g===1?`Quatre jetons alignés en ${Math.ceil(S.n/2)} coups.`:g?'L\'ordinateur a aligné ses quatre jetons.':'Le plateau est plein.',g===1?S.niv+2:g?0:1,'Revanche'),1100)}
    S.tour=3-p;ctx.save(S);draw();suite();
  }
  function suite(){clearTimeout(timer);if(S.tour===2&&!over)timer=setTimeout(()=>{if(ctx.active()&&!over)joue(ia(),2)},550)}
  function draw(){
    const w=S.w||[];
    root.innerHTML=`<p class="status">${over?'Partie terminée':S.tour===1?'À toi de jouer':'L\'ordinateur réfléchit…'}</p>
    <div class="a4 ${neuve===-2?'tourne':''}">${[...Array(N).keys()].map(k=>{const r=L-1-Math.floor(k/C),c=k%C,i=r*C+c,v=S.b[i];return `<button data-c="${c}" aria-label="Colonne ${c+1}"><i class="j${v} ${i===neuve?'tombe':''} ${w.includes(i)?'w':''}" style="--h:${L-r}"></i></button>`}).join('')}</div>
    <div class="row2 mt"><button class="btn ${S.fl[1]?'p':''}" data-c="7" ${S.fl[1]&&S.tour===1&&!over?'':'disabled'}>🔄 Bascule ${S.fl[1]?'':'utilisée'}</button></div>
    <p class="help">Aligne 4 jetons rouges. La bascule retourne tout le plateau, une seule fois par joueur.${S.fl[2]?'':' L\'ordinateur a déjà utilisé la sienne.'}</p>`;
    neuve=-1;
  }
  function clic(e){const b=e.target.closest('[data-c]');if(!b||over||S.tour!==1)return;const c=+b.dataset.c;if(c===7?!S.fl[1]:S.b[(L-1)*C+c])return;joue(c,1)}
  root._dbg=()=>({S,over,ia,bascule,gagne,haut,joue});
  const pret=()=>{root.addEventListener('click',clic);ctx.key(e=>{const n=+e.key;if(n>=1&&n<=7&&!over&&S.tour===1&&!S.b[(L-1)*C+n-1])joue(n-1,1)});draw();ctx.save(S);suite()};
  if(ctx.saved){S=ctx.saved;pret()}
  else PZ.choix(root,'aligne4',[{id:'niv',t:'Adversaire',def:2,opts:[[1,'Facile'],[2,'Normal'],[3,'Costaud']]}],v=>{
    /* chaque partie démarre autrement : 1 à 3 cailloux et un jeton de chaque joueur déjà posés, jamais la même disposition */
    const vu=PZ.store.get('a4_vu',[]);let b;
    do{b=Array(N).fill(0);const l=[...Array(1+PZ.ri(3)).fill(3),1,2];for(const x of PZ.shuffle(l)){let c;do c=PZ.ri(C);while(haut(b,c)>1);b[haut(b,c)*C+c]=x}}while(vu.includes(b.slice(0,14).join('')));
    vu.unshift(b.slice(0,14).join(''));PZ.store.set('a4_vu',vu.slice(0,200));
    const t=PZ.store.get('a4_t',2)===1?2:1;PZ.store.set('a4_t',t);S={niv:v.niv,b,fl:{1:1,2:1},tour:t,n:0};pret()});
};
PZG.aligne4.resumable=true;

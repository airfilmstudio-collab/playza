/* Playza : jeu « belote » (4 joueurs, toi et Rose contre Jo et Marcel) */
PZG.belote=function(root,ctx){
  const NOMS=['Toi','Marcel','Rose','Jo'],RG=['7','8','9','V','D','R','10','A'];
  /* carte = couleur*8 + rang ; rangs dans l'ordre 7 8 9 V D R 10 A */
  const PV=[0,0,0,2,3,4,10,11],PA=[0,0,14,20,3,4,10,11],FA=[0,1,6,7,2,3,4,5];/* points hors atout, points à l'atout, force à l'atout */
  const cs=c=>c>>3,cr=c=>c&7,camp=p=>p%2;
  let S=null,timer=0;
  const force=c=>cs(c)===S.atout?100+FA[cr(c)]:cr(c);
  const G={coul:cs,camp,val:c=>cs(c)===S.atout?PA[cr(c)]:PV[cr(c)],
    maitre(pli){let b=pli[0];for(const x of pli){if(cs(x[1])===S.atout?force(x[1])>force(b[1]):cs(b[1])!==S.atout&&cs(x[1])===cs(pli[0][1])&&cr(x[1])>cr(b[1]))b=x}return b[0]},
    legal(h,pli,p){
      if(!pli.length)return h;
      const d=cs(pli[0][1]),A=S.atout,m=h.filter(c=>cs(c)===d);
      const haut=Math.max(-1,...pli.filter(x=>cs(x[1])===A).map(x=>FA[cr(x[1])]));
      const monte=l=>{const u=l.filter(c=>FA[cr(c)]>haut);return u.length?u:l};
      if(d===A)return m.length?monte(m):h;
      if(m.length)return m;
      if(camp(G.maitre(pli))===camp(p))return h;/* partenaire maître : défausse libre */
      const a=h.filter(c=>cs(c)===A);return a.length?monte(a):h;
    },
    compte(pli,w,dernier,acc){acc[camp(w)]+=pli.reduce((s,x)=>s+G.val(x[1]),0)+(dernier?10:0)}
  };
  const tri=h=>h.sort((a,b)=>{const k=c=>{const s=cs(c);return (s===S.atout?-10:[0,1,3,2][s])*20-(s===S.atout?FA[cr(c)]:cr(c))};return k(a)-k(b)});
  const save=()=>ctx.save(S);

  function donne(){
    const p=PZ.shuffle([...Array(32).keys()]);
    S.mains=[0,1,2,3].map(i=>p.slice(i*5,i*5+5));S.ret=p[20];S.talon=p.slice(21);
    Object.assign(S,{ph:'e1',tour:(S.don+1)%4,atout:-1,preneur:-1,pli:[],pts:[0,0],plis:[0,0],joues:[],vides:[{},{},{},{}],bel:-1,annonce:0,dit:{},dern:null});
    tri(S.mains[0]);save();suite();
  }
  /* valeur d'une main pour prendre à la couleur a */
  function estime(h,a){let v=0,n=0;for(const c of h){if(cs(c)===a){n++;v+=[2,3,15,22,5,6,9,10][cr(c)]}else if(cr(c)===7)v+=10;else if(cr(c)===6)v+=h.includes(cs(c)*8+7)?8:3}
    return n<2?0:v+n*5}
  function prend(p,a){
    S.atout=a;S.preneur=p;S.mains[p].push(S.ret);let k=0;
    for(let i=1;i<=4;i++){const q=(S.don+i)%4,n=q===p?2:3;S.mains[q].push(...S.talon.slice(k,k+n));k+=n}
    S.talon=[];S.dit={[p]:'prend'};S.mains.forEach(tri);
    for(let q=0;q<4;q++)if(S.mains[q].includes(a*8+4)&&S.mains[q].includes(a*8+5))S.bel=q;
    S.ph='jeu';S.tour=(S.don+1)%4;save();suite();
  }
  function parle(p,a){
    if(a!=null&&a>=0)return prend(p,a);
    S.dit[p]='passe';S.tour=(p+1)%4;
    if(p===S.don){if(S.ph==='e1'){S.ph='e2';S.dit={}}else{ctx.toast('Personne ne prend');S.don=(S.don+1)%4;return donne()}}
    save();suite();
  }
  function joue(p,c){
    const h=S.mains[p],d=S.pli.length?cs(S.pli[0][1]):-1;
    h.splice(h.indexOf(c),1);S.pli.push([p,c]);S.joues.push(c);
    if(d>=0&&cs(c)!==d){S.vides[p][d]=1;if(cs(c)!==S.atout&&camp(G.maitre(S.pli.slice(0,-1)))!==camp(p))S.vides[p][S.atout]=1}
    if(p===S.bel&&cs(c)===S.atout&&(cr(c)===4||cr(c)===5)){S.annonce++;ctx.toast(S.annonce===1?'Belote !':'Rebelote !')}
    S.tour=(p+1)%4;save();suite();
  }
  function ramasse(){
    const w=G.maitre(S.pli),der=!S.mains[w].length;
    G.compte(S.pli,w,der,S.pts);S.plis[camp(w)]++;S.dern=S.pli;S.pli=[];S.tour=w;
    if(der)bilan();save();suite();
  }
  function bilan(){
    const A=camp(S.preneur),D=1-A,b=[0,0];if(S.bel>=0)b[camp(S.bel)]=20;
    const g=[0,0],a=S.pts[A]+b[A],d=S.pts[D]+b[D];let t,lit=S.lit||0;
    if(!S.plis[D]){g[A]=252+b[A]+lit;g[D]=b[D];S.lit=0;t='Capot ! Tous les plis pour '+(A?'eux':'vous')+'.'}
    else if(!S.plis[A]){g[D]=252+b[D]+lit;g[A]=b[A];S.lit=0;t='Capot pour la défense !'}
    else if(a>d){g[A]=a;g[D]=d;g[A]+=lit;S.lit=0;t='Contrat réussi.'}
    else if(a===d){g[D]=d;S.lit=lit+a;t='Litige : '+a+' points remis en jeu à la donne suivante.'}
    else{g[D]=162+b[D]+lit;g[A]=b[A];S.lit=0;t=(A?'Ils sont':'Vous êtes')+' dedans : les points vont à la défense.'}
    S.tot[0]+=g[0];S.tot[1]+=g[1];S.gain=g;S.txt=t;S.ph='bilan';
  }
  function finie(){return Math.max(...S.tot)>=S.but&&S.tot[0]!==S.tot[1]}
  function suite(){
    draw();clearTimeout(timer);
    const apres=(f,ms)=>timer=setTimeout(()=>{if(ctx.active())f()},ms);
    if(S.ph==='bilan')return;
    if(S.ph==='jeu'&&S.pli.length===4)return apres(ramasse,1100);
    if(S.tour===0){if(S.ph==='jeu'&&S.mains[0].length===1)apres(()=>joue(0,S.mains[0][0]),500);return}
    apres(()=>{const p=S.tour;
      if(S.ph==='e1'){const a=cs(S.ret);return parle(p,estime(S.mains[p].concat(S.ret),a)>=58?a:-1)}
      if(S.ph==='e2'){let b=-1,bv=54;for(let a=0;a<4;a++)if(a!==cs(S.ret)){const v=estime(S.mains[p],a);if(v>=bv){bv=v;b=a}}return parle(p,b)}
      joue(p,ia(p));
    },S.ph==='jeu'?500:650);
  }
  function ia(p){const vu=new Set([...S.mains[p],...S.joues]);return PZ.plis.choisir(G,S,p,[...Array(32).keys()].filter(c=>!vu.has(c)),60)}
  const des=(c,cls,at)=>PZ.carte(cs(c),RG[cr(c)],cls,at);
  function draw(){
    ctx.score(S.tot[0]);
    const inf=NOMS.map((n,p)=>(p===S.don?'donneur ':'')+(S.ph==='jeu'?(p===S.preneur?'a pris':''):S.dit[p]||''));
    let bas='';
    if(S.ph==='e1'&&S.tour===0)bas=`<p class="hint">Tu prends à ${PZ.sym(cs(S.ret))} ${PZ.NOMC[cs(S.ret)]} ?</p><div class="row2"><button class="btn" data-a="-1">Passer</button><button class="btn p" data-a="${cs(S.ret)}">Je prends</button></div>`;
    else if(S.ph==='e2'&&S.tour===0)bas=`<p class="hint">Deuxième tour : choisis un autre atout, ou passe.</p><div class="row2 wr2"><button class="btn" data-a="-1">Passer</button>${[0,1,2,3].filter(a=>a!==cs(S.ret)).map(a=>`<button class="btn csu" data-a="${a}" aria-label="Prendre à ${PZ.NOMC[a]}">${PZ.sym(a)}</button>`).join('')}</div>`;
    else if(S.ph==='jeu')bas=`<p class="hint">Atout ${PZ.sym(S.atout)} · Donne : <b>${S.pts[0]}</b> à <b>${S.pts[1]}</b>${S.tour===0&&S.pli.length<4?' · <b>À toi</b>':''}</p>`;
    else if(S.ph!=='bilan')bas='<p class="hint">Les autres parlent…</p>';
    const L=S.ph==='jeu'&&S.tour===0&&S.pli.length<4?G.legal(S.mains[0],S.pli,0):null;
    const centre=S.ph==='bilan'?`<div class="bil"><h3>${S.txt}</h3><p>Vous : <b>+${S.gain[0]}</b> · Eux : <b>+${S.gain[1]}</b></p><button class="big" data-n="1">${finie()?'Voir le résultat':'Donne suivante'}</button></div>`:
      PZ.table(NOMS,S.pli,c=>des(c),inf,S.pli.length<4?S.tour:-1)+(S.ph[0]==='e'?`<div class="belret">${des(S.ret)}<small>Carte retournée</small></div>`:'');
    root.innerHTML=`<div class="tot2"><span>Vous <b>${S.tot[0]}</b></span><small>en ${S.but} points</small><span>Eux <b>${S.tot[1]}</b></span></div><div class="tapis">${centre}</div>${bas}
    <div class="main m8">${S.mains[0].map(c=>des(c,L?(L.includes(c)?'ok':'non'):'',`data-c="${c}"`)).join('')}</div>
    <p class="help">Tu joues avec Rose, en face de toi, contre Marcel et Jo.</p>`;
  }
  function clic(e){
    const b=e.target.closest('button');if(!b||!S)return;
    if(b.dataset.n&&S.ph==='bilan'){
      if(finie()){const g=S.tot[0]>S.tot[1],e1=S.tot[0]-S.tot[1];S.ph='over';return ctx.end(g?'Belote gagnée !':'Belote perdue…',`Vous ${S.tot[0]}, eux ${S.tot[1]}.`,g?(e1>=S.but/2?5:4):S.tot[0]>=S.but/2?1:0,'Nouvelle partie')}
      S.don=(S.don+1)%4;return donne()}
    if(S.tour!==0)return;
    if(b.dataset.a!=null&&S.ph[0]==='e')return parle(0,+b.dataset.a);
    if(b.dataset.c!=null&&S.ph==='jeu'&&S.pli.length<4){const c=+b.dataset.c;
      if(!G.legal(S.mains[0],S.pli,0).includes(c))return ctx.toast(S.mains[0].some(x=>cs(x)===cs(S.pli[0][1]))?(cs(S.pli[0][1])===S.atout&&cs(c)===S.atout?'Il faut monter':'Il faut fournir'):cs(c)===S.atout?'Il faut monter':'Il faut couper');
      joue(0,c)}
  }
  root._dbg=()=>({S,G,ia,estime});
  if(ctx.saved){S=ctx.saved;root.addEventListener('click',clic);suite()}
  else PZ.choix(root,'belote',[{id:'but',t:'Longueur de la partie',def:501,opts:[[301,'Courte','301 points'],[501,'Normale','501 points'],[1001,'Longue','1 001 points']]}],v=>{
    S={but:v.but,tot:[0,0],don:PZ.ri(4),lit:0};root.addEventListener('click',clic);donne()});
};
PZG.belote.resumable=true;

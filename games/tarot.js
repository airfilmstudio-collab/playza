/* Playza : jeu « tarot » (4 joueurs, un preneur contre trois) */
PZG.tarot=function(root,ctx){
  const NOMS=['Toi','Marcel','Rose','Jo'],ENCH=['Passe','Petite','Garde','Garde sans le chien','Garde contre le chien'],COURT=['passe','petite','garde','garde sans','garde contre'],MULT=[0,1,2,4,6],SEUIL=[56,51,41,36];
  /* 0-55 : 4 couleurs de 14 cartes (rang 1 à 14) ; 56-76 : atouts 1 à 21 ; 77 : excuse */
  const EXC=77,PETIT=56,V21=76;
  const cs=c=>c===EXC?5:c>=56?4:Math.floor(c/14),cr=c=>c>=56?c-55:c%14+1;
  const lab=c=>c>=56?String(c-55):({11:'V',12:'C',13:'D',14:'R'}[cr(c)]||String(cr(c)));
  const bout=c=>c===EXC||c===PETIT||c===V21;
  const val=c=>bout(c)?4.5:c>=56?.5:({11:1.5,12:2.5,13:3.5,14:4.5}[cr(c)]||.5);
  let S=null,timer=0,sel=[];
  const camp=p=>p===S.preneur?0:1;
  const demande=pli=>{const x=pli.find(x=>x[1]!==EXC);return x?cs(x[1]):-1};
  const G={coul:cs,val,camp,
    maitre(pli){const d=demande(pli);let b=null;for(const x of pli){if(x[1]===EXC)continue;if(!b){b=x;continue}const s=cs(x[1]),t=cs(b[1]);if(s===4?t!==4||x[1]>b[1]:t!==4&&s===d&&x[1]>b[1])b=x}return b?b[0]:pli[0][0]},
    legal(h,pli){
      const d=demande(pli);if(d<0)return h;
      const ex=h.filter(c=>c===EXC),m=h.filter(c=>cs(c)===d);
      if(d!==4&&m.length)return m.concat(ex);
      const a=h.filter(c=>cs(c)===4);if(!a.length)return h;
      const haut=Math.max(-1,...pli.filter(x=>cs(x[1])===4).map(x=>x[1])),u=a.filter(c=>c>haut);
      return (u.length?u:a).concat(ex);
    },
    /* l'excuse reste à son camp contre une carte basse, sauf au dernier pli */
    compte(pli,w,der,acc){for(const [p,c] of pli){if(c===EXC&&!der){acc[camp(p)]+=4;acc[camp(w)]+=.5}else acc[camp(w)]+=val(c)+(c===PETIT&&!acc.net?9:0)}}
  };
  const tri=h=>h.sort((a,b)=>{const k=c=>c===EXC?-100:c>=56?c-90:[0,1,3,2][cs(c)]*20-cr(c)+20;return k(a)-k(b)});
  const save=()=>ctx.save(S);
  const pt=x=>String(x).replace('.',',');

  function donne(){
    let p;do{p=PZ.shuffle([...Array(78).keys()]);S.mains=[0,1,2,3].map(i=>p.slice(i*18,i*18+18))}
    while(S.mains.some(h=>h.includes(PETIT)&&h.filter(c=>c>=56).length===1));/* petit sec : on redonne */
    S.chien=p.slice(72);S.mains.forEach(tri);
    Object.assign(S,{ph:'ench',tour:(S.don+1)%4,preneur:-1,ench:0,dit:{},pli:[],joues:[],vides:[{},{},{},{}],pts:[0,0],bouts:0,ecart:[],petitBout:0,nb:0});
    sel=[];save();suite();
  }
  function estime(h){
    const a=h.filter(c=>cs(c)===4),n=a.length;let v=0;
    if(h.includes(V21))v+=10;if(h.includes(EXC))v+=7;if(h.includes(PETIT))v+=n>=7?9:n===6?7:n===5?5:0;
    v+=n*2+a.filter(c=>c>=71).length*2;
    for(let s=0;s<4;s++){const l=h.filter(c=>cs(c)===s),r=l.map(cr);
      if(r.includes(14))v+=r.includes(13)?10:6;else if(r.includes(13))v+=3;if(r.includes(12))v+=2;if(r.includes(11))v+=1;
      if(l.length>=5)v+=(l.length-4)*2+3;if(!l.length)v+=4;else if(l.length===1)v+=2}
    return v;
  }
  function parle(p,e){
    if(e>S.ench){S.ench=e;S.preneur=p}
    S.dit[p]=COURT[e];S.tour=(p+1)%4;
    if(p===S.don||S.ench===4){
      if(!S.ench){ctx.toast('Tout le monde passe');S.don=(S.don+1)%4;return donne()}
      if(S.ench<=2)S.ph='chien';else commence();
    }
    save();suite();
  }
  function ecartable(h){const l=h.filter(c=>c<56&&cr(c)!==14);return l.length>=6?l:l.concat(h.filter(c=>c>=56&&!bout(c)))}
  function ecartIA(h){
    const e=[],peut=ecartable(h),co=[0,1,2,3].map(s=>({s,l:peut.filter(c=>cs(c)===s),n:h.filter(c=>cs(c)===s).length,r:h.includes(s*14+13)})).sort((a,b)=>(a.n+(a.r?5:0))-(b.n+(b.r?5:0)));
    for(const x of co)for(const c of x.l.sort((a,b)=>val(b)-val(a)||a-b))if(e.length<6)e.push(c);
    for(const c of peut)if(e.length<6&&!e.includes(c))e.push(c);
    return e;
  }
  function prendChien(){const h=S.mains[S.preneur];h.push(...S.chien);tri(h);S.ph='ecart';save();suite()}
  function faitEcart(e){const p=S.preneur;S.ecart=e;S.mains[p]=S.mains[p].filter(c=>!e.includes(c));S.pts[0]+=e.reduce((a,c)=>a+val(c),0);sel=[];commence();save();suite()}
  function commence(){S.ph='jeu';S.tour=(S.don+1)%4}
  function joue(p,c){
    const h=S.mains[p],d=demande(S.pli);
    h.splice(h.indexOf(c),1);S.pli.push([p,c]);S.joues.push(c);
    if(d>=0&&c!==EXC&&cs(c)!==d){S.vides[p][d]=1;if(cs(c)!==4)S.vides[p][4]=1}
    S.tour=(p+1)%4;save();suite();
  }
  function ramasse(){
    const w=G.maitre(S.pli),der=!S.mains[w].length,acc=S.pts;acc.net=1;
    G.compte(S.pli,w,der,acc);delete acc.net;
    for(const [p,c] of S.pli)if(bout(c)&&camp(c===EXC&&!der?p:w)===0)S.bouts++;
    if(der&&S.pli.some(x=>x[1]===PETIT))S.petitBout=camp(w)===0?1:-1;
    S.pli=[];S.tour=w;S.nb++;if(der)bilan();save();suite();
  }
  function bilan(){
    if(S.ench>=3){const c=S.ench===3?0:1;for(const k of S.chien){S.pts[c]+=val(k);if(!c&&bout(k))S.bouts++}}
    const s=SEUIL[S.bouts],d=S.pts[0]-s,m=MULT[S.ench];
    const base=((d>=0?1:-1)*(25+Math.ceil(Math.abs(d)))+10*S.petitBout)*m;
    S.gain=[0,1,2,3].map(p=>p===S.preneur?base*3:-base);S.gain.forEach((g,i)=>S.tot[i]+=g);
    const n=NOMS[S.preneur],toi=S.preneur===0;
    S.txt=`${toi?'Tu fais':n+' fait'} ${pt(S.pts[0])} points avec ${S.bouts} bout${S.bouts>1?'s':''}. Il en fallait ${s} : contrat ${d>=0?'réussi':'raté'}${S.petitBout?', petit au bout'+(S.petitBout>0?'':' pour la défense'):''}.`;
    S.ph='bilan';S.fait++;
  }
  function suite(){
    draw();clearTimeout(timer);
    const apres=(f,ms)=>timer=setTimeout(()=>{if(ctx.active())f()},ms);
    if(S.ph==='bilan')return;
    if(S.ph==='chien')return S.preneur===0?0:apres(prendChien,2200);
    if(S.ph==='ecart')return S.preneur===0?0:apres(()=>faitEcart(ecartIA(S.mains[S.preneur])),900);
    if(S.ph==='jeu'&&S.pli.length===4)return apres(ramasse,1000);
    if(S.tour===0){if(S.ph==='jeu'&&S.mains[0].length===1)apres(()=>joue(0,S.mains[0][0]),500);return}
    apres(()=>{const p=S.tour;
      if(S.ph==='ench'){const v=estime(S.mains[p]),e=v>=82?4:v>=72?3:v>=54?2:v>=42?1:0;return parle(p,e>S.ench?e:0)}
      joue(p,ia(p))},S.ph==='jeu'?450:600);
  }
  function ia(p){const vu=new Set([...S.mains[p],...S.joues,...(p===S.preneur?S.ecart:[])]);return PZ.plis.choisir(G,S,p,[...Array(78).keys()].filter(c=>!vu.has(c)),80)}
  const des=(c,cls,at)=>PZ.carte(cs(c),lab(c),cls,at);
  function draw(){
    ctx.score(S.tot[0]);
    const inf=NOMS.map((n,p)=>`${S.tot[p]} pts`+(S.ph==='ench'&&S.dit[p]?' · '+S.dit[p]:'')+(S.ph!=='ench'&&p===S.preneur?' · preneur':''));
    let centre='',bas='';
    if(S.ph==='bilan')centre=`<div class="bil"><h3>Donne ${S.fait}/${S.nbd}</h3><p>${S.txt}</p><p>${NOMS.map((n,i)=>`${n} : <b>${S.gain[i]>0?'+':''}${S.gain[i]}</b> (${S.tot[i]})`).join('<br>')}</p><button class="big" data-n="1">${S.fait>=S.nbd?'Voir le résultat':'Donne suivante'}</button></div>`;
    else if(S.ph==='chien')centre=`<div class="bil"><h3>${S.preneur===0?'Tu prends':NOMS[S.preneur]+' prend'} : ${COURT[S.ench]}</h3><p>Le chien :</p><div class="main m6">${S.chien.map(c=>des(c)).join('')}</div>${S.preneur===0?'<button class="big" data-p="1">Prendre ces cartes</button>':''}</div>`;
    else centre=PZ.table(NOMS,S.pli,c=>des(c),inf,S.pli.length<4&&S.ph!=='ecart'?S.tour:-1);
    if(S.ph==='ench')bas=S.tour===0?`<p class="hint">Regarde ta main : tu prends ?</p><div class="row2 wr2">${ENCH.map((n,i)=>i===0||i>S.ench?`<button class="btn ${i===0?'':'p'}" data-e="${i}">${n}</button>`:'').join('')}</div>`:'<p class="hint">Les autres parlent…</p>';
    else if(S.ph==='ecart')bas=S.preneur===0?`<p class="hint">Mets 6 cartes de côté : <b>${sel.length}/6</b>. Ni roi, ni atout, ni bout.</p><button class="big" data-x="1" ${sel.length===6?'':'disabled'}>Valider l'écart</button>`:`<p class="hint">${NOMS[S.preneur]} fait son écart…</p>`;
    else if(S.ph==='jeu')bas=`<p class="hint">${S.preneur===0?'Tu joues seul':'Contre '+NOMS[S.preneur]} · ${ENCH[S.ench]} · Pli ${Math.min(18,S.nb+1)}/18${S.tour===0&&S.pli.length<4?' · <b>À toi</b>':''}</p>`;
    const L=S.ph==='jeu'&&S.tour===0&&S.pli.length<4?G.legal(S.mains[0],S.pli,0):S.ph==='ecart'&&S.preneur===0?ecartable(S.mains[0]):null;
    root.innerHTML=`<div class="tapis">${centre}</div>${bas}<div class="main m9">${S.mains[0].map(c=>des(c,(L?(L.includes(c)?'ok':'non'):'')+(sel.includes(c)?' pris':''),`data-c="${c}"`)).join('')}</div>
    <p class="help">Donne ${Math.min(S.nbd,S.fait+1)} sur ${S.nbd}. Ton total : ${S.tot[0]} points.</p>`;
  }
  function clic(e){
    const b=e.target.closest('button');if(!b||!S)return;
    if(b.dataset.n&&S.ph==='bilan'){
      if(S.fait>=S.nbd){const r=S.tot.filter(x=>x>S.tot[0]).length;S.ph='over';return ctx.end(r===0?'Tu gagnes la partie !':`Tu finis ${r+1}e`,NOMS.map((n,i)=>`${n} ${S.tot[i]}`).join(', ')+'.',[5,3,1,0][r],'Nouvelle partie')}
      S.don=(S.don+1)%4;return donne()}
    if(b.dataset.p&&S.ph==='chien'&&S.preneur===0)return prendChien();
    if(b.dataset.e!=null&&S.ph==='ench'&&S.tour===0)return parle(0,+b.dataset.e);
    if(b.dataset.x&&S.ph==='ecart'&&S.preneur===0&&sel.length===6)return faitEcart(sel);
    if(b.dataset.c==null)return;const c=+b.dataset.c;
    if(S.ph==='ecart'&&S.preneur===0){
      if(sel.includes(c))sel=sel.filter(x=>x!==c);else if(!ecartable(S.mains[0]).includes(c))return ctx.toast('Cette carte ne s\'écarte pas');else if(sel.length<6)sel.push(c);
      return draw()}
    if(S.ph==='jeu'&&S.tour===0&&S.pli.length<4){
      if(!G.legal(S.mains[0],S.pli).includes(c)){const d=demande(S.pli);return ctx.toast(d!==4&&S.mains[0].some(x=>cs(x)===d)?'Il faut fournir':cs(c)===4?'Il faut monter':d===4?'Il faut jouer atout':'Il faut couper')}
      joue(0,c)}
  }
  root._dbg=()=>({S,G,ia,estime,ecartIA,val});
  if(ctx.saved){S=ctx.saved;root.addEventListener('click',clic);suite()}
  else PZ.choix(root,'tarot',[{id:'nbd',t:'Longueur de la partie',def:4,opts:[[2,'Courte','2 donnes'],[4,'Normale','4 donnes'],[8,'Longue','8 donnes']]}],v=>{
    S={nbd:v.nbd,fait:0,tot:[0,0,0,0],don:PZ.ri(4)};root.addEventListener('click',clic);donne()});
};
PZG.tarot.resumable=true;

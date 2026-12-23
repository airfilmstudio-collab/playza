/* Playza : jeu « compte » rond : atteindre le nombre demandé avec 6 plaques et les 4 opérations */
PZG.compte=function(root,ctx){
  const NB=5,NIV={1:[2,3,30,150],2:[3,4,101,600],3:[4,5,200,999]},OPS=['+','−','×','÷'];
  let S=null,a=-1,op='',over=false;
  const calc=(x,o,y)=>o==='+'?x+y:o==='×'?x*y:o==='−'?(x>y?x-y:y>x?y-x:null):(x%y===0?x/y:y%x===0?y/x:null);
  /* on fabrique le nombre à partir des plaques : il existe donc toujours une solution exacte */
  function tirage(){
    const [mi,ma,lo,hi]=NIV[S.niv];
    for(;;){
      const petites=PZ.shuffle([...Array(20).keys()].map(i=>1+i%10)),g=PZ.shuffle([25,50,75,100]),ng=S.niv===1?1:1+PZ.ri(2),pl=[...g.slice(0,ng),...petites.slice(0,6-ng)];
      const l=PZ.shuffle(pl.slice()).map(v=>({v,e:''})),et=[],k=mi+PZ.ri(ma-mi+1);let ok=true;let cur=l.pop();
      for(let i=0;i<k&&ok;i++){let y=l.pop();if(i<k-2&&l.length>k-i&&Math.random()<.25){const z=l.pop(),o=OPS[PZ.ri(2)],v=calc(y.v,o,z.v);if(v&&v>1){et.push(`${Math.max(y.v,z.v)} ${o} ${Math.min(y.v,z.v)} = ${v}`);y={v};i++}else l.push(z)}
        const o=OPS[[0,0,1,2,2,3][PZ.ri(6)]],v=calc(cur.v,o,y.v);if(!v||v>2500||v===cur.v||v===y.v||(y.v===1&&o!=='+'&&o!=='−')){ok=false;break}
        et.push(`${o==='÷'||o==='−'?Math.max(cur.v,y.v):cur.v} ${o} ${o==='÷'||o==='−'?Math.min(cur.v,y.v):y.v} = ${v}`);cur={v}}
      if(!ok||cur.v<lo||cur.v>hi||pl.includes(cur.v))continue;
      const cle=cur.v+':'+pl.slice().sort((x,y)=>x-y);if(S.vus.includes(cle))continue;S.vus.push(cle);
      S.but=cur.v;S.sol=et;S.pl=pl.sort((x,y)=>y-x).map(v=>({v}));S.dep=S.pl.map(x=>x.v);S.h=[];S.et=[];S.res=null;S.n++;a=-1;op='';return;
    }
  }
  const save=()=>{if(!over)ctx.save(S)};
  const proche=()=>S.pl.concat(S.h.flatMap(x=>x.pl)).reduce((m,x)=>Math.abs(x.v-S.but)<Math.abs(m-S.but)?x.v:m,1e9);
  function valide(v){const e=Math.abs(v-S.but),p=e===0?10:e<=5?6:e<=20?3:0;S.res={v,p};S.pts+=p;if(!e)S.ex++;a=-1;op='';save();draw()}
  function touche(i){
    if(S.res)return;if(a<0||!op){a=a===i?-1:i;return draw()}
    if(a===i){op='';a=-1;return draw()}
    const x=S.pl[a].v,y=S.pl[i].v,v=calc(x,op,y);if(!v){ctx.toast(op==='÷'?'Ça ne tombe pas juste':'Le résultat serait 0');op='';return draw()}
    S.h.push({pl:S.pl.map(p=>({...p})),et:S.et.slice()});const g=Math.max(x,y),d=Math.min(x,y);S.et.push(`${op==='−'||op==='÷'?g:x} ${op} ${op==='−'||op==='÷'?d:y} = ${v}`);
    S.pl=S.pl.filter((_,k)=>k!==a&&k!==i);S.pl.push({v,n:1});a=-1;op='';save();
    if(v===S.but)return valide(v);draw();
  }
  function draw(){
    ctx.score(S.pts);const r=S.res,p=proche();
    root.innerHTML=`<p class="hint">Compte <b>${S.n}/${NB}</b></p><div class="cbut" aria-label="Nombre à atteindre">${S.but}</div>
    <div class="cpl">${S.pl.map((x,i)=>`<button data-i="${i}" class="${i===a?'on':''} ${x.n?'neuf':''}" ${r?'disabled':''}>${x.v}</button>`).join('')}</div>
    ${r?`<p class="status">${r.p===10?'Le compte est rond ! +10':r.p?`Tu es à ${Math.abs(r.v-S.but)} près : +${r.p}`:'Trop loin cette fois.'}</p>${r.p<10?`<div class="csol"><b>Une solution</b><br>${S.sol.join('<br>')}</div>`:''}<button class="big mt" data-n="1">${S.n<NB?'Compte suivant':'Voir le résultat'}</button>`:
    `<div class="cop">${OPS.map(o=>`<button data-o="${o}" class="${op===o?'on':''}" ${a<0?'disabled':''}>${o}</button>`).join('')}</div>
    <div class="cet">${S.et.length?S.et.join('<br>'):'Tes calculs s\'affichent ici.'}</div>
    <div class="row2 wr2 mt"><button class="btn" data-u="1" ${S.h.length?'':'disabled'}>Annuler</button><button class="btn p" data-v="1">Je garde ${p}</button></div>`}
    <p class="help">Touche un nombre, une opération, puis un autre nombre. Chaque plaque ne sert qu'une fois.</p>`;
  }
  function clic(e){const b=e.target.closest('button');if(!b||over)return;
    if(b.dataset.i!=null)return touche(+b.dataset.i);
    if(b.dataset.o&&!S.res&&a>=0){op=b.dataset.o;return draw()}
    if(b.dataset.u&&S.h.length&&!S.res){const h=S.h.pop();S.pl=h.pl;S.et=h.et;a=-1;op='';save();return draw()}
    if(b.dataset.v&&!S.res)return valide(proche());
    if(b.dataset.n&&S.res){if(S.n>=NB){over=true;return ctx.end(S.ex===NB?'Cinq comptes ronds !':'Partie terminée',`${S.ex} compte${S.ex>1?'s':''} exact${S.ex>1?'s':''} sur ${NB}, ${S.pts} points.`,Math.min(5,Math.floor(S.pts/10)),'Rejouer')}tirage();save();draw()}}
  root._dbg=()=>({S,calc,tirage});
  const pret=()=>{root.addEventListener('click',clic);save();draw()};
  if(ctx.saved){S=ctx.saved;pret()}
  else PZ.choix(root,'compte',[{id:'niv',t:'Niveau',def:1,opts:[[1,'Facile','2 ou 3 calculs'],[2,'Normal','3 ou 4 calculs'],[3,'Costaud','4 ou 5 calculs']]}],v=>{S={niv:v.niv,n:0,pts:0,ex:0,vus:[]};tirage();pret()});
};
PZG.compte.resumable=true;

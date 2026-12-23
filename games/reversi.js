/* Playza : jeu « reversi » contre l'ordinateur */
PZG.reversi=function(root,ctx){
  const D=[-9,-8,-7,-1,1,7,8,9],P=[120,-25,18,6,6,18,-25,120,-25,-45,-4,-4,-4,-4,-45,-25,18,-4,12,3,3,12,-4,18,6,-4,3,2,2,3,-4,6,6,-4,3,2,2,3,-4,6,18,-4,12,3,3,12,-4,18,-25,-45,-4,-4,-4,-4,-45,-25,120,-25,18,6,6,18,-25,120];
  let S=null,over=false,timer=0,ret=[],der=-1;
  function prises(b,i,p){
    if(b[i])return [];const o=[];
    for(const d of D){let k=i,l=[];for(;;){const c=k%8,n=k+d;if(n<0||n>63||Math.abs(n%8-c)>1)break;k=n;if(b[k]===3-p)l.push(k);else{if(b[k]===p&&l.length)o.push(...l);break}}}
    return o;
  }
  const coups=(b,p)=>{const o=[];for(let i=0;i<64;i++)if(!b[i]&&prises(b,i,p).length)o.push(i);return o};
  const pose=(b,i,p)=>{const o=b.slice();for(const k of prises(b,i,p))o[k]=p;o[i]=p;return o};
  const nb=(b,p)=>b.reduce((a,x)=>a+(x===p),0);
  function note(b,vides){
    if(vides<9)return (nb(b,2)-nb(b,1))*10;let v=0;
    for(let i=0;i<64;i++)if(b[i]){let w=P[i];/* les cases voisines d'un coin déjà pris ne sont plus dangereuses */
      if(w<0){const c=(i%8>3?7:0)+(i>31?56:0);if(b[c])w=5}v+=b[i]===2?w:-w}
    return v+(coups(b,2).length-coups(b,1).length)*7;
  }
  function cherche(b,p,d,al,be,passe){
    const v=nb(b,0);if(!v)return (nb(b,2)-nb(b,1))*1000;if(!d)return note(b,v);
    const l=coups(b,p);if(!l.length)return passe?(nb(b,2)-nb(b,1))*1000:cherche(b,3-p,d-1,al,be,true);
    l.sort((x,y)=>P[y]-P[x]);let m=p===2?-1e9:1e9;
    for(const i of l){const s=cherche(pose(b,i,p),3-p,d-1,al,be,false);if(p===2){if(s>m)m=s;if(s>al)al=s}else{if(s<m)m=s;if(s<be)be=s}if(al>=be)break}
    return m;
  }
  function ia(){
    const l=coups(S.b,2);if(S.niv===1&&Math.random()<.45)return l[PZ.ri(l.length)];
    const v=nb(S.b,0),t0=performance.now();let best=l[0];const max=S.niv===1?1:S.niv===2?3:v<11?10:6;
    for(let d=1;d<=max;d++){let bv=-1e9,x=best;for(const i of l.slice().sort((a,c)=>(c===best)-(a===best))){const s=cherche(pose(S.b,i,2),1,d-1,bv,1e9,false)+Math.random()*.5;if(s>bv){bv=s;x=i}if(performance.now()-t0>700)break}
      if(performance.now()-t0>700)break;best=x}
    return best;
  }
  function joue(i,p){ret=prises(S.b,i,p);der=i;S.b=pose(S.b,i,p);S.tour=3-p;etat()}
  function etat(){
    if(!coups(S.b,S.tour).length){
      if(!coups(S.b,3-S.tour).length){over=true;draw();const a=nb(S.b,1),b=nb(S.b,2);return setTimeout(()=>ctx.end(a>b?'Gagné !':a<b?'Perdu…':'Égalité',`Toi ${a}, l'ordinateur ${b}.`,a>b?S.niv+2:a===b?1:0,'Revanche'),1100)}
      ctx.toast(S.tour===1?'Tu ne peux pas jouer : tu passes':'L\'ordinateur passe');S.tour=3-S.tour}
    ctx.save(S);draw();clearTimeout(timer);
    if(S.tour===2)timer=setTimeout(()=>{if(ctx.active()&&!over)joue(ia(),2)},650);
  }
  function draw(){
    const l=!over&&S.tour===1?coups(S.b,1):[],a=nb(S.b,1),b=nb(S.b,2);ctx.score(a);
    root.innerHTML=`<div class="rvs"><span class="${S.tour===1&&!over?'t':''}"><i class="r1"></i> Toi <b>${a}</b></span><span class="${S.tour===2&&!over?'t':''}"><i class="r2"></i> Ordinateur <b>${b}</b></span></div>
    <div class="rv">${S.b.map((v,i)=>`<button data-i="${i}" aria-label="Case ${i+1}">${v?`<i class="r${v} ${ret.includes(i)?'ret':''} ${i===der?'der':''}"></i>`:l.includes(i)?'<em></em>':''}</button>`).join('')}</div>
    <p class="help">Encadre les jetons bleu nuit entre deux des tiens : ils deviennent orange. Les points montrent où tu peux jouer.</p>`;ret=[];
  }
  function clic(e){const b=e.target.closest('[data-i]');if(!b||over||S.tour!==1)return;const i=+b.dataset.i;if(prises(S.b,i,1).length)joue(i,1);else if(!S.b[i])ctx.toast('Il faut retourner au moins un jeton')}
  root._dbg=()=>({S,over,coups,pose,prises,ia,nb});
  const pret=()=>{root.addEventListener('click',clic);etat()};
  if(ctx.saved){S=ctx.saved;pret()}
  else PZ.choix(root,'reversi',[{id:'niv',t:'Adversaire',def:2,opts:[[1,'Facile'],[2,'Normal'],[3,'Costaud']]}],v=>{
    /* ouverture tirée au hasard (4 coups équilibrés) : aucune partie ne commence comme la précédente */
    let b;do{b=Array(64).fill(0);b[27]=b[36]=2;b[28]=b[35]=1;for(let k=0;k<4;k++){const l=coups(b,1+k%2);b=pose(b,l[PZ.ri(l.length)],1+k%2)}}while(Math.abs(nb(b,1)-nb(b,2))>2);
    S={niv:v.niv,b,tour:1};pret()});
};
PZG.reversi.resumable=true;

/* Playza : jeu « chenille » : manger les feuilles, grandir et devenir papillon. Un jardin différent à chaque fois. */
PZG.chenille=function(root,ctx){
  const C=13,L=15,SOLS=[['#bfe3a0','#b2d992','#3f7f3a'],['#f6dfb0','#efd39b','#a8703a'],['#cfe6f2','#bfdcec','#4a7f9c'],['#e6d3f0','#dcc5ea','#7b4b94'],['#ffd9d0','#fbcabf','#b5493f'],['#d8ead3','#c9e0c3','#2f6f63']];
  let S=ctx.saved,pause=true,over=false,timer=0,file=[],vol=0;
  const cv=document.createElement('canvas');
  const besoin=()=>7+S.j*2,vit=()=>Math.max(125,265-S.j*16-S.m*3);
  function jardin(){
    S.j++;S.m=0;S.corps=[[6,10],[6,11],[6,12]];S.dir=[0,-1];S.sol=(S.sol+1+PZ.ri(SOLS.length-1))%SOLS.length;S.bonus=null;file=[];
    const nh=Math.min(26,3+S.j*3);let g=0;
    do{S.haies=[];g++;
      for(let k=0;k<200&&S.haies.length<nh;k++){let x=1+PZ.ri(C-2),y=1+PZ.ri(L-2);const d=PZ.ri(2),n=2+PZ.ri(3);for(let i=0;i<n;i++){const X=x+(d?i:0),Y=y+(d?0:i);if(X<C-1&&Y<L-1&&!(X>4&&X<8&&Y>4)&&!S.haies.some(h=>h[0]===X&&h[1]===Y)&&S.haies.length<nh)S.haies.push([X,Y])}}
    }while(!ouvert()&&g<300);if(g>=300)S.haies=[];
    feuille();pause=true;
  }
  const haie=(x,y)=>S.haies.some(h=>h[0]===x&&h[1]===y);
  /* tout le jardin doit être accessible, sans cul-de-sac */
  function ouvert(){const lib=(x,y)=>x>=0&&y>=0&&x<C&&y<L&&!haie(x,y);const vu=new Set(['6,10']),p=[[6,10]];
    while(p.length){const [x,y]=p.pop();let n=0;for(const [a,b] of[[1,0],[-1,0],[0,1],[0,-1]])if(lib(x+a,y+b)){n++;const k=(x+a)+','+(y+b);if(!vu.has(k)){vu.add(k);p.push([x+a,y+b])}}if(n<2)return false}
    return vu.size===C*L-S.haies.length}
  function libre(){const l=[];for(let y=0;y<L;y++)for(let x=0;x<C;x++)if(!haie(x,y)&&!S.corps.some(c=>c[0]===x&&c[1]===y)&&!(S.f&&S.f[0]===x&&S.f[1]===y))l.push([x,y]);return l[PZ.ri(l.length)]}
  function feuille(){S.f=null;S.f=libre()}
  function pas(){
    if(over||pause)return;if(file.length)S.dir=file.shift();
    const [x,y]=S.corps[0],n=[x+S.dir[0],y+S.dir[1]];
    const mange=n[0]===S.f[0]&&n[1]===S.f[1],q=mange?S.corps:S.corps.slice(0,-1);
    if(n[0]<0||n[1]<0||n[0]>=C||n[1]>=L||haie(...n)||q.some(c=>c[0]===n[0]&&c[1]===n[1])){
      over=true;clearTimeout(timer);S.ko=1;dessin();return setTimeout(()=>ctx.end('Aïe !',`Jardin ${S.j}, ${S.pts} point${S.pts>1?'s':''}, ${S.pap} papillon${S.pap>1?'s':''}.`,Math.min(5,Math.floor(S.pts/8)),'Rejouer'),900)}
    S.corps.unshift(n);
    if(mange){S.m++;S.pts++;feuille();if(!S.bonus&&Math.random()<.3)S.bonus=[...libre(),32]}else S.corps.pop();
    if(S.bonus){if(n[0]===S.bonus[0]&&n[1]===S.bonus[1]){S.pts+=3;S.bonus=null;ctx.toast('Fraise ! +3')}else if(--S.bonus[2]<=0)S.bonus=null}
    ctx.score(S.pts);
    if(S.m>=besoin()){S.pap++;S.pts+=5;ctx.score(S.pts);ctx.toast('Papillon ! +5');vol=1;const de=S.corps.map(c=>c.slice());
      jardin();ctx.save(S);infos();return anime(de)}
    ctx.save(S);infos();dessin();boucle();
  }
  function boucle(){clearTimeout(timer);if(!pause&&!over)timer=setTimeout(()=>{if(ctx.active())pas()},vit())}
  function anime(de){let k=0;const f=()=>{if(!ctx.active()||!vol)return;dessin();const x=cv.getContext('2d'),T=cv.width/C;x.font=`${T*2.4}px sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText('🦋',(de[0][0]+.5)*T+Math.sin(k/2)*T,(de[0][1]+.5)*T-k*T*.5);if(++k<26)setTimeout(f,45);else{vol=0;dessin()}};f()}
  function va(dx,dy){
    if(over||vol)return;const r=file.length?file[file.length-1]:S.dir;
    if(pause){if(dx===-S.dir[0]&&dy===-S.dir[1])return;pause=false;S.dir=[dx,dy];infos();return boucle()}
    if((dx===r[0]&&dy===r[1])||(dx===-r[0]&&dy===-r[1]))return;if(file.length<2)file.push([dx,dy]);
  }
  function dessin(){
    const T=cv.width/C,x=cv.getContext('2d'),[s1,s2,hc]=SOLS[S.sol];
    for(let r=0;r<L;r++)for(let c=0;c<C;c++){x.fillStyle=(r+c)%2?s1:s2;x.fillRect(c*T,r*T,T+1,T+1)}
    const rond=(X,Y,R,c)=>{x.fillStyle=c;x.beginPath();x.arc(X,Y,R,0,7);x.fill()};
    for(const [a,b] of S.haies){rond((a+.5)*T,(b+.5)*T,T*.52,hc);rond((a+.35)*T,(b+.35)*T,T*.17,'#ffffff40')}
    const feu=(a,b)=>{x.save();x.translate((a+.5)*T,(b+.5)*T);x.rotate(-.6);x.fillStyle='#2f8f3a';x.strokeStyle='#fff';x.lineWidth=T*.08;x.beginPath();x.moveTo(-T*.42,0);x.quadraticCurveTo(0,-T*.42,T*.42,0);x.quadraticCurveTo(0,T*.42,-T*.42,0);x.stroke();x.fill();x.beginPath();x.moveTo(-T*.4,0);x.lineTo(T*.3,0);x.lineWidth=T*.05;x.stroke();x.restore()};
    feu(S.f[0],S.f[1]);
    if(S.bonus&&(S.bonus[2]>8||S.bonus[2]%2)){x.font=`${T*.85}px sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillStyle='#000';x.fillText('🍓',(S.bonus[0]+.5)*T,(S.bonus[1]+.55)*T)}
    for(let i=S.corps.length-1;i>=0;i--){const [a,b]=S.corps[i];rond((a+.5)*T,(b+.5)*T,T*(i?.46:.52),i?(i%2?'#ffc23d':'#ff8a3d'):S.ko?'#8c8c8c':'#e63946')}
    const [a,b]=S.corps[0],[dx,dy]=S.dir;for(const s of[-1,1]){const X=(a+.5+dx*.18-dy*s*.2)*T,Y=(b+.5+dy*.18+dx*s*.2)*T;rond(X,Y,T*.13,'#fff');rond(X+dx*T*.04,Y+dy*T*.04,T*.07,'#10243a')}
  }
  root.innerHTML=`<p class="hint" id="chi"></p><div class="chw"></div><div class="crx"><button data-d="0,-1" aria-label="Haut">▲</button><button data-d="-1,0" aria-label="Gauche">◀</button><button data-d="0,1" aria-label="Bas">▼</button><button data-d="1,0" aria-label="Droite">▶</button></div><p class="help">Glisse le doigt pour tourner. Mange assez de feuilles pour devenir papillon.</p>`;
  const w=root.querySelector('.chw');cv.width=C*48;cv.height=L*48;w.append(cv);const voile=document.createElement('button');voile.className='chv';w.append(voile);
  function infos(){root.querySelector('#chi').innerHTML=`Jardin <b>${S.j}</b> · Feuilles : <b>${S.m}</b>/${besoin()} · 🦋 <b>${S.pap}</b>`;voile.style.display=pause&&!over?'':'none';voile.textContent=S.m||S.j>1?'Pause : glisse ou touche une flèche pour repartir':'Glisse ou touche une flèche pour partir'}
  const stop=()=>{if(!over&&!pause){pause=true;clearTimeout(timer);file=[];infos()}};
  const veille=setInterval(()=>{if(!ctx.active())return clearInterval(veille);if(document.hidden||PZ.fenetre())stop()},300);
  root.addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(b){const [x,y]=b.dataset.d.split(',').map(Number);va(x,y)}});
  PZ.glisse(root,ctx,va,true);ctx.key((g=>e=>{const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(m){e.preventDefault();va(...m)}else if(e.key===' '){e.preventDefault();stop()}})());
  root._dbg=()=>({S,over,pause,va,ouvert,vol});
  if(!S){S={j:0,m:0,pts:0,pap:0,sol:PZ.ri(SOLS.length)};jardin()}
  ctx.score(S.pts);ctx.save(S);infos();dessin();
};
PZG.chenille.resumable=true;

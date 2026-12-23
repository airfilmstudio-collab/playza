/* Playza : jeu « taquin » : un paysage dessiné au hasard, découpé en carreaux à remettre en ordre */
PZG.taquin=function(root,ctx){
  const DECORS=['Bord de mer','Campagne','Montagne','Village','Forêt','Désert','Nuit étoilée','Ciel de fête'];
  let S=null,fini=false;
  const save=()=>ctx.save(S);
  /* petit générateur : la même graine redonne le même dessin (pour la reprise) */
  function alea(g){let a=g>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
  function paysage(d,g){
    const R=alea(g),r=(a,b)=>a+R()*(b-a),h=Math.floor(r(0,360)),q=l=>l[Math.floor(R()*l.length)];
    const nuit=d===6||d===7,ciel=nuit?[`hsl(${230+r(-15,25)},55%,16%)`,`hsl(${260+r(-20,30)},50%,34%)`]:d===5?[`hsl(${200+r(-10,10)},70%,70%)`,`hsl(${35+r(-10,10)},90%,82%)`]:q([[`hsl(${200+r(-10,10)},75%,62%)`,'hsl(195,80%,88%)'],['hsl(20,90%,66%)','hsl(48,95%,80%)'],['hsl(280,45%,62%)','hsl(20,90%,80%)']]);
    let s=`<defs><linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ciel[0]}"/><stop offset="1" stop-color="${ciel[1]}"/></linearGradient></defs><rect width="400" height="400" fill="url(#c)"/>`;
    const rond=(x,y,z,c,o)=>`<circle cx="${x}" cy="${y}" r="${z}" fill="${c}" opacity="${o||1}"/>`;
    const sx=r(60,340),sy=r(50,110);
    if(nuit)for(let i=0;i<45;i++)s+=rond(r(0,400),r(0,260),r(1,3.4),'#fff',r(.5,1));
    s+=rond(sx,sy,r(26,42),nuit?'#fdf3c8':'#ffd84d');
    if(!nuit)for(let i=0;i<4;i++){const x=r(20,380),y=r(40,150),k=r(.7,1.4);s+=`<g fill="#fff" opacity=".9"><ellipse cx="${x}" cy="${y}" rx="${36*k}" ry="${13*k}"/><ellipse cx="${x-12*k}" cy="${y-9*k}" rx="${16*k}" ry="${13*k}"/><ellipse cx="${x+12*k}" cy="${y-7*k}" rx="${14*k}" ry="${11*k}"/></g>`}
    const vague=(y,a,c)=>{const p=r(0,6);let t=`M0 400L0 ${y}`;for(let x=0;x<=400;x+=20)t+=`L${x} ${(y+Math.sin(x/r(48,52)+p)*a).toFixed(1)}`;return `<path d="${t}L400 400Z" fill="${c}"/>`};
    const arbre=(x,y,k,c)=>R()<.5?`<rect x="${x-4*k}" y="${y-30*k}" width="${8*k}" height="${32*k}" fill="#6b4f2a"/>`+rond(x,y-48*k,24*k,c)+rond(x-9*k,y-54*k,6*k,'#fff',.2):`<rect x="${x-4*k}" y="${y-16*k}" width="${8*k}" height="${18*k}" fill="#6b4f2a"/><path d="M${x} ${y-90*k}L${x+26*k} ${y-14*k}H${x-26*k}Z" fill="${c}"/>`;
    const maison=(x,y,k)=>{const c=q(['#fff4e0','#ffe0d0','#e6f0ff','#fff']),t=q(['#c0392b','#8e44ad','#2a6f97','#d35400']);return `<rect x="${x-26*k}" y="${y-44*k}" width="${52*k}" height="${44*k}" fill="${c}"/><path d="M${x-33*k} ${y-42*k}L${x} ${y-76*k}L${x+33*k} ${y-42*k}Z" fill="${t}"/><rect x="${x-7*k}" y="${y-22*k}" width="${14*k}" height="${22*k}" fill="#6b4f2a"/><rect x="${x-20*k}" y="${y-36*k}" width="${10*k}" height="${10*k}" fill="#ffc23d"/><rect x="${x+10*k}" y="${y-36*k}" width="${10*k}" height="${10*k}" fill="#ffc23d"/>`};
    const vert=()=>`hsl(${r(85,150)},${r(38,60)}%,${r(28,48)}%)`;
    const mont=(n,y,c)=>{let t='';for(let i=0;i<n;i++){const x=r(0,400),z=r(100,190),b=r(70,130);t+=`<path d="M${x-b} ${y}L${x} ${y-z}L${x+b} ${y}Z" fill="${c()}"/><path d="M${x-b*.25} ${y-z*.75}L${x} ${y-z}L${x+b*.25} ${y-z*.75}L${x+b*.08} ${y-z*.68}L${x-b*.07} ${y-z*.78}Z" fill="#fff"/>`}return t};
    if(d===0){s+=vague(230,5,`hsl(${r(190,215)},65%,45%)`)+vague(270,6,`hsl(${r(185,205)},65%,55%)`);
      for(let i=0;i<3;i++){const x=70+i*125+r(-25,25),y=r(240,290),k=r(.8,1.4);s+=`<path d="M${x-30*k} ${y}h${60*k}l${-12*k} ${16*k}h${-36*k}Z" fill="${q(['#c0392b','#10243a','#e07a2f'])}"/><path d="M${x} ${y-4}V${y-62*k}L${x+27*k} ${y-6}Z" fill="#fff"/><path d="M${x-4} ${y-6}V${y-48*k}L${x-22*k} ${y-6}Z" fill="${q(['#ffc23d','#ff8fab','#fff4e0'])}"/>`}
      s+=vague(335,8,'#f0d9a0');for(let i=0;i<5;i++){const x=r(20,380),y=r(355,390);s+=rond(x,y,r(5,11),q(['#ff8fab','#fff','#e07a2f','#ff5a4e']))}
      const px=r(40,360);s+=`<path d="M${px-34} 330a34 34 0 0 1 68 0Z" fill="#ff5a4e"/><path d="M${px-12} 330a12 34 0 0 1 24 0Z" fill="#fff"/><rect x="${px-2}" y="326" width="4" height="50" fill="#6b4f2a"/>`}
    else if(d===2)s+=mont(6,300,()=>`hsl(${r(205,240)},${r(18,32)}%,${r(38,58)}%)`)+vague(285,12,vert())+[0,1,2,3,4,5].map(i=>arbre(30+i*68+r(-15,15),r(320,390),r(.7,1.2),vert())).join('');
    else if(d===5){s+=vague(230,18,'#e8b86a')+vague(280,16,'#dba052')+vague(335,12,'#cf8c3c');for(let i=0;i<5;i++){const x=40+i*80+r(-20,20),y=r(290,385),k=r(.7,1.3);s+=`<path d="M${x} ${y}V${y-62*k}M${x} ${y-22*k}h${-18*k}v${-18*k}M${x} ${y-32*k}h${18*k}v${-16*k}" stroke="#3f8f3a" stroke-width="${10*k}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`}}
    else{
      s+=vague(225,20,nuit?'#22305e':vert())+vague(270,14,nuit?'#1b274f':vert());
      const m=d===3?6:d===4?0:3,a=d===4?16:d===3?3:6;const o=[];
      for(let i=0;i<a;i++)o.push([r(10,390),r(285,385),1]);for(let i=0;i<m;i++)o.push([35+i*(330/Math.max(1,m-1))+r(-12,12),r(290,370),2]);
      o.sort((x,y)=>x[1]-y[1]);for(const [x,y,t] of o)s+=t===2?maison(x,y,(y-180)/140):arbre(x,y,(y-170)/140,nuit?`hsl(${r(150,200)},35%,${r(20,32)}%)`:vert());
      if(d===7)for(let i=0;i<7;i++){const x=r(40,360),y=r(40,190),c=`hsl(${h+i*55},90%,65%)`,z=r(20,38);for(let k=0;k<12;k++){const t=k*Math.PI/6;s+=`<path d="M${x+Math.cos(t)*z*.3} ${y+Math.sin(t)*z*.3}L${x+Math.cos(t)*z} ${y+Math.sin(t)*z}" stroke="${c}" stroke-width="3.5" stroke-linecap="round"/>`}}
      if(d===1)for(let i=0;i<26;i++)s+=rond(r(0,400),r(330,396),r(3,6),`hsl(${h+r(0,90)},85%,65%)`)}
    return 'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">${s}</svg>`);
  }
  let img='';
  const resolu=()=>S.p.every((v,i)=>v===(i+1)%(S.n*S.n));
  function melange(){
    const N=S.n*S.n;let p;
    const inv=a=>{let k=0;const b=a.filter(x=>x);for(let i=0;i<b.length;i++)for(let j=i+1;j<b.length;j++)if(b[i]>b[j])k++;return k};
    do{p=PZ.shuffle([...Array(N).keys()]);
      const l=S.n-Math.floor(p.indexOf(0)/S.n),ok=S.n%2?inv(p)%2===0:(inv(p)+l)%2===1;
      if(!ok){const [a,b]=[0,1,2].filter(i=>p[i]);[p[a],p[b]]=[p[b],p[a]]}/* échange de deux carreaux : la grille redevient faisable */
      S.p=p;
    }while(resolu()||p.filter((v,i)=>v&&v===i+1).length>S.n);
  }
  function bouge(i){
    if(fini)return;const z=S.p.indexOf(0),n=S.n,r=Math.floor(i/n),c=i%n,zr=Math.floor(z/n),zc=z%n;
    if(i===z||(r!==zr&&c!==zc))return;
    const d=r===zr?(c<zc?-1:1):(r<zr?-n:n);let k=z;while(k!==i){S.p[k]=S.p[k+d];k+=d}S.p[i]=0;S.k++;
    save();draw();
    if(resolu()){fini=true;draw();const s=S.n===3?[40,70,110,170]:S.n===4?[130,200,300,450]:[300,450,650,900];
      setTimeout(()=>ctx.end('Image reconstituée !',`${DECORS[S.d]}, ${S.n} × ${S.n}, en ${S.k} coups.`,5-s.filter(x=>S.k>x).length,'Nouvelle image'),1100)}
  }
  function draw(){
    ctx.score(S.k);const n=S.n;
    root.innerHTML=`<p class="hint">${DECORS[S.d]}</p><div class="taq ${fini?'fini':''}" style="grid-template-columns:repeat(${n},minmax(0,1fr))">${S.p.map((v,i)=>v||fini?(()=>{const w=v||n*n,x=(w-1)%n,y=Math.floor((w-1)/n);return `<button data-i="${i}" aria-label="Carreau ${w}" style="background-image:url(&quot;${img}&quot;);background-size:${n*100}% ${n*100}%;background-position:${x*100/(n-1)}% ${y*100/(n-1)}%">${S.num&&!fini?`<b>${w}</b>`:''}</button>`})():`<span data-vide="1"></span>`).join('')}</div>
    <div class="row2 mt"><button class="btn" data-num="1">${S.num?'Cacher les numéros':'Montrer les numéros'}</button><button class="btn" data-mod="1">Voir l'image</button></div>
    <p class="help">Touche un carreau de la ligne ou de la colonne du trou : il glisse, avec ceux qui sont entre les deux.</p>`;
  }
  function pret(){
    img=paysage(S.d,S.g);
    root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
      if(b.dataset.num){S.num=S.num?0:1;save();return draw()}
      if(b.dataset.mod){if(fini)return;const t=root.querySelector('.taq');if(!t.querySelector('.modele')){const m=document.createElement('div');m.className='modele';m.style.backgroundImage=`url("${img}")`;t.append(m);setTimeout(()=>m.remove(),1800)}return}
      if(b.dataset.i!=null)bouge(+b.dataset.i)});
    ctx.key(e=>{const n=S.n,z=S.p.indexOf(0),r=Math.floor(z/n),c=z%n,k={ArrowLeft:c<n-1?z+1:-1,ArrowRight:c>0?z-1:-1,ArrowUp:r<n-1?z+n:-1,ArrowDown:r>0?z-n:-1}[e.key];if(k!=null){e.preventDefault();if(k>=0)bouge(k)}});
    draw();save();
  }
  root._dbg=()=>({S,bouge,fini});
  if(ctx.saved){S=ctx.saved;pret()}
  else PZ.choix(root,'taquin',[{id:'n',t:'Nombre de carreaux',def:3,opts:[[3,'3 × 3','facile'],[4,'4 × 4','classique'],[5,'5 × 5','costaud']]}],v=>{
    S={n:v.n,d:PZ.fresh('taquin',DECORS.length),g:PZ.ri(2**31),k:0,num:1,p:[]};melange();pret()});
};
PZG.taquin.resumable=true;

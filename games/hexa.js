/* Playza : jeu « hexa » */
PZG.hexa=function(root,ctx){
  const R=4,S=20,SQ=Math.sqrt(3),K=(q,r)=>q+','+r;
  const cells=[];for(let q=-R;q<=R;q++)for(let r=Math.max(-R,-q-R);r<=Math.min(R,-q+R);r++)cells.push([q,r]);
  const has=new Set(cells.map(c=>K(c[0],c[1])));
  const lines=[];
  for(let a=-R;a<=R;a++){
    lines.push(cells.filter(c=>c[0]===a).map(c=>K(c[0],c[1])));
    lines.push(cells.filter(c=>c[1]===a).map(c=>K(c[0],c[1])));
    lines.push(cells.filter(c=>-c[0]-c[1]===a).map(c=>K(c[0],c[1])));
  }
  const SH=[[[0,0]],[[0,0],[1,0]],[[0,0],[0,1]],[[0,0],[1,-1]],[[0,0],[1,0],[2,0]],[[0,0],[0,1],[0,2]],[[0,0],[1,-1],[2,-2]],
    [[0,0],[1,0],[0,1]],[[0,0],[1,0],[1,-1]],[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[2,0],[3,0]],[[0,0],[1,0],[1,1]],[[0,0],[0,1],[-1,2]]];
  const COL=['#ff5a4e','#ffc23d','#2a9d8f','#4f7cff','#b55bd6'];
  const np=()=>({c:SH[PZ.ri(SH.length)],col:COL[PZ.ri(COL.length)]});
  const SV=ctx.saved;
  let board=SV?SV.board:{},tray=SV?SV.tray:[np(),np(),np()],sel=SV?Math.max(0,SV.tray.findIndex(x=>x)):0,score=SV?SV.score:0,ghost=null;
  if(SV)ctx.score(score);
  const pos=(q,r,s)=>[s*SQ*(q+r/2),s*1.5*r];
  const poly=(x,y,s)=>{let p=[];for(let i=0;i<6;i++){const a=Math.PI/180*(60*i-30);p.push((x+s*Math.cos(a)).toFixed(1)+','+(y+s*Math.sin(a)).toFixed(1))}return p.join(' ')};
  const xm=S*SQ*R+S,ym=S*1.5*R+S;
  root.innerHTML=`<div class="hexwrap"><svg id="hb" viewBox="${-xm} ${-ym} ${2*xm} ${2*ym}"></svg><div class="tray" id="tray"></div><p class="help">Choisis une pièce, puis touche la case où la poser. Une ligne pleine, dans n'importe laquelle des 3 directions, disparaît.</p></div>`;
  const svg=root.querySelector('#hb'),trayEl=root.querySelector('#tray');
  const fits=(p,q,r)=>p.c.every(([dq,dr])=>{const k=K(q+dq,r+dr);return has.has(k)&&!board[k]});
  function draw(){
    const gc=tray[sel]?tray[sel].col:'';
    svg.innerHTML=cells.map(([q,r])=>{const k=K(q,r),[x,y]=pos(q,r,S),g=ghost&&ghost.has(k);
      return `<polygon data-k="${k}" class="${g?'gh':''}" points="${poly(x,y,S-1)}" fill="${board[k]||(g?gc:'var(--hexe)')}"/>`}).join('');
    trayEl.innerHTML=tray.map((p,i)=>p?`<button class="pc ${i===sel?'on':''}" data-i="${i}" aria-label="Pièce ${i+1}">${mini(p)}</button>`:'<button class="pc" disabled></button>').join('');
  }
  function mini(p){
    const s=12,pts=p.c.map(([q,r])=>pos(q,r,s)),xs=pts.map(a=>a[0]),ys=pts.map(a=>a[1]);
    const x0=Math.min(...xs)-s,x1=Math.max(...xs)+s,y0=Math.min(...ys)-s,y1=Math.max(...ys)+s;
    return `<svg viewBox="${x0} ${y0} ${x1-x0} ${y1-y0}" width="${(x1-x0)*1.6}">${pts.map(([x,y])=>`<polygon points="${poly(x,y,s-1)}" fill="${p.col}"/>`).join('')}</svg>`;
  }
  const at=e=>{const t=e.target.closest('polygon');return t?t.dataset.k.split(',').map(Number):null};
  svg.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse')return;const c=at(e),p=tray[sel];
    const ng=c&&p&&fits(p,c[0],c[1])?new Set(p.c.map(([dq,dr])=>K(c[0]+dq,c[1]+dr))):null;
    if(String(ng&&[...ng])!==String(ghost&&[...ghost])){ghost=ng;draw()}
  });
  svg.addEventListener('pointerleave',()=>{if(ghost){ghost=null;draw()}});
  svg.addEventListener('click',e=>{
    const c=at(e),p=tray[sel];if(!c||!p)return;
    if(!fits(p,c[0],c[1]))return ctx.toast('Pas la place');
    p.c.forEach(([dq,dr])=>board[K(c[0]+dq,c[1]+dr)]=p.col);
    score+=p.c.length;tray[sel]=null;ghost=null;
    const full=lines.filter(l=>l.every(k=>board[k]));
    if(full.length){new Set(full.flat()).forEach(k=>delete board[k]);score+=full.length*full.length*10;ctx.toast(full.length>1?`Combo ×${full.length} !`:'Ligne !')}
    if(tray.every(x=>!x))tray=[np(),np(),np()];
    sel=tray.findIndex(x=>x);ctx.score(score);ctx.save({board,tray,score});draw();
    if(!tray.some(p=>p&&cells.some(([q,r])=>fits(p,q,r))))setTimeout(()=>ctx.end('Plus de place !',`Score : ${score}.`,Math.min(5,Math.floor(score/60))),400);
  });
  trayEl.addEventListener('click',e=>{const b=e.target.closest('.pc');if(b&&b.dataset.i){sel=+b.dataset.i;draw()}});
  draw();
};
PZG.hexa.resumable=true;

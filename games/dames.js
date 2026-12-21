/* Playza : jeu « dames » (8×8, prise obligatoire et majoritaire, dames volantes) */
PZG.dames=function(root,ctx){
  // 1 = pion blanc (joueur), 2 = dame blanche, -1 = pion noir, -2 = dame noire
  const b=Array(64).fill(0),DIRS=[[-1,-1],[-1,1],[1,-1],[1,1]];
  for(let r=0;r<8;r++)for(let c=0;c<8;c++)if((r+c)%2===1){if(r<3)b[r*8+c]=-1;else if(r>4)b[r*8+c]=1}
  const inb=(r,c)=>r>=0&&r<8&&c>=0&&c<8,sg=Math.sign;
  function captures(bd,side){
    const res=[];
    for(let s=0;s<64;s++){
      const p=bd[s];if(sg(p)!==side)continue;const king=Math.abs(p)===2;
      bd[s]=0;
      (function dfs(pos,path,cap){
        let ext=false;const r=Math.floor(pos/8),c=pos%8;
        for(const [dr,dc] of DIRS){
          if(!king){
            const mr=r+dr,mc=c+dc,lr=r+2*dr,lc=c+2*dc;
            if(!inb(lr,lc))continue;const m=mr*8+mc,l=lr*8+lc;
            if(sg(bd[m])===-side&&!cap.includes(m)&&bd[l]===0){ext=true;dfs(l,[...path,l],[...cap,m])}
          }else{
            let k=1;while(inb(r+dr*k,c+dc*k)&&bd[(r+dr*k)*8+c+dc*k]===0)k++;
            if(!inb(r+dr*k,c+dc*k))continue;const m=(r+dr*k)*8+c+dc*k;
            if(sg(bd[m])!==-side||cap.includes(m))continue;
            let j=k+1;while(inb(r+dr*j,c+dc*j)&&bd[(r+dr*j)*8+c+dc*j]===0){const l=(r+dr*j)*8+c+dc*j;ext=true;dfs(l,[...path,l],[...cap,m]);j++}
          }
        }
        if(!ext&&cap.length)res.push({path,cap});
      })(s,[s],[]);
      bd[s]=p;
    }
    if(!res.length)return res;
    const mx=Math.max(...res.map(m=>m.cap.length));return res.filter(m=>m.cap.length===mx);
  }
  function moves(bd,side){
    const cp=captures(bd,side);if(cp.length)return cp;
    const res=[];
    for(let s=0;s<64;s++){
      const p=bd[s];if(sg(p)!==side)continue;const r=Math.floor(s/8),c=s%8,king=Math.abs(p)===2;
      for(const [dr,dc] of DIRS){
        if(!king){if(dr!==-side)continue;if(inb(r+dr,c+dc)&&bd[(r+dr)*8+c+dc]===0)res.push({path:[s,(r+dr)*8+c+dc],cap:[]})}
        else{let k=1;while(inb(r+dr*k,c+dc*k)&&bd[(r+dr*k)*8+c+dc*k]===0){res.push({path:[s,(r+dr*k)*8+c+dc*k],cap:[]});k++}}
      }
    }
    return res;
  }
  function apply(bd,m){
    const n=bd.slice(),from=m.path[0],to=m.path[m.path.length-1],p=n[from];
    n[from]=0;m.cap.forEach(x=>n[x]=0);n[to]=p;
    const tr=Math.floor(to/8);if(p===1&&tr===0)n[to]=2;if(p===-1&&tr===7)n[to]=-2;
    return n;
  }
  const evalB=bd=>bd.reduce((a,p,i)=>a+(p===-1?10+Math.floor(i/8)*.3:p===-2?30:p===1?-(10+(7-Math.floor(i/8))*.3):p===2?-30:0),0);
  function ab(bd,depth,a,bt,side){
    const ms=moves(bd,side);
    if(!ms.length)return side===-1?-1e4-depth:1e4+depth;
    if(depth===0)return evalB(bd);
    if(side===-1){let v=-1e9;for(const m of ms){v=Math.max(v,ab(apply(bd,m),depth-1,a,bt,1));a=Math.max(a,v);if(a>=bt)break}return v}
    let v=1e9;for(const m of ms){v=Math.min(v,ab(apply(bd,m),depth-1,a,bt,-1));bt=Math.min(bt,v);if(a>=bt)break}return v;
  }
  function aiMove(){
    const ms=moves(B,-1);let best=null,bv=-1e9;
    for(const m of ms){const v=ab(apply(B,m),3,-1e9,1e9,1)+Math.random()*.5;if(v>bv){bv=v;best=m}}
    return best;
  }
  const SV=ctx.saved;
  let B=SV?SV.B:b,turn=1,sel=-1,over=false,quiet=SV?SV.quiet:0,lastMv=SV?SV.lastMv:null;
  const count=(bd,side)=>bd.filter(p=>sg(p)===side).length;
  function finish(t,m,s){over=true;draw();setTimeout(()=>ctx.end(t,m,s,'Revanche'),500)}
  function play(m){
    const before=B;B=apply(B,m);lastMv=m;
    quiet=(m.cap.length||Math.abs(B[m.path[m.path.length-1]])!==Math.abs(before[m.path[0]]))?0:quiet+1;
    ctx.score(12-count(B,-1));
    turn=-turn;sel=-1;
    if(!moves(B,turn).length)return finish(turn===-1?'Gagné !':'Perdu…',turn===-1?"L'ordinateur ne peut plus jouer.":'Tu ne peux plus jouer.',turn===-1?5:0);
    if(quiet>=60)return finish('Match nul','60 coups sans prise ni promotion.',1);
    draw();
    if(turn===1)ctx.save({B,quiet,lastMv});
    if(turn===-1)setTimeout(()=>{if(!over&&ctx.active())play(aiMove())},450);
  }
  function draw(){
    const ms=turn===1&&!over?moves(B,1):[],starts=new Set(ms.map(m=>m.path[0])),dests=new Set(ms.filter(m=>m.path[0]===sel).map(m=>m.path[m.path.length-1]));
    const lastSq=lastMv?new Set([lastMv.path[0],lastMv.path[lastMv.path.length-1]]):new Set();
    root.innerHTML=`<p class="status">${over?'Partie terminée':turn===1?(ms.some(m=>m.cap.length)?'À toi : prise obligatoire !':'À toi de jouer'):"L'ordinateur réfléchit…"}</p>
    <div class="dm">${B.map((p,i)=>{const dark=(Math.floor(i/8)+i%8)%2===1;
      return `<button data-i="${i}" class="${dark?'d':''} ${i===sel?'s':''} ${starts.has(i)&&sel<0?'c':''} ${lastSq.has(i)?'l':''}" ${dark?'':'disabled'} aria-label="Case">${p?`<i class="${p>0?'wh':'bl'} ${Math.abs(p)===2?'k':''}"></i>`:''}${dests.has(i)?'<b class="dot"></b>':''}</button>`}).join('')}</div>
    <p class="hint">Tes pions : <b>${count(B,1)}</b> · Pions adverses : <b>${count(B,-1)}</b></p><p class="help">Touche un pion puis sa case d'arrivée. La prise est obligatoire, et il faut prendre le plus de pions possible. Un pion qui atteint le bout devient une dame, qui se déplace de plusieurs cases.</p>`;
  }
  root.addEventListener('click',e=>{
    const el=e.target.closest('[data-i]');if(!el||over||turn!==1)return;const i=+el.dataset.i;
    const ms=moves(B,1);
    if(sel>=0){const m=ms.find(x=>x.path[0]===sel&&x.path[x.path.length-1]===i);if(m)return play(m)}
    sel=ms.some(m=>m.path[0]===i)?i:-1;draw();
  });
  // pour les tests
  root._api={moves:()=>moves(B,1),play,turn:()=>turn};
  root._rules={moves,apply};
  if(SV)ctx.score(12-count(B,-1));
  draw();
};
PZG.dames.resumable=true;

/* Playza : jeu « parking » (niveaux générés et vérifiés par solveur) */
PZG.parking=function(root,ctx){
  const LV=[{"opt":4,"cars":[[2,1,2,1],[1,5,3,0],[4,2,2,0],[3,1,2,0],[0,2,2,0],[1,3,2,0],[3,3,2,0],[0,0,2,0],[1,4,2,0]]},{"opt":4,"cars":[[2,2,2,1],[1,1,2,1],[2,5,3,0],[1,3,2,1],[5,2,3,1],[2,1,3,0],[2,4,2,0],[4,3,2,1],[5,0,2,1],[0,3,3,1],[0,0,3,1],[2,0,2,0]]},{"opt":5,"cars":[[2,1,2,1],[4,2,2,1],[1,0,2,1],[2,0,2,0],[5,3,3,1],[3,2,3,1],[0,2,2,1],[1,3,2,0],[0,4,2,0],[0,0,2,1]]},{"opt":5,"cars":[[2,0,2,1],[2,3,3,0],[1,5,2,0],[0,0,2,0],[5,1,3,1],[1,1,2,1],[4,0,2,1],[3,4,2,0],[0,4,2,0],[0,3,2,0],[0,1,2,1],[2,2,2,0],[4,5,2,0]]},{"opt":5,"cars":[[2,0,2,1],[4,3,2,1],[1,0,3,1],[0,1,2,1],[0,4,2,0],[4,0,2,0],[0,3,3,0],[1,5,3,0],[5,4,2,1]]},{"opt":6,"cars":[[2,1,2,1],[1,4,2,0],[0,2,3,1],[4,0,2,0],[2,5,3,0],[5,2,2,1],[2,3,3,0],[1,2,2,1],[4,1,2,1],[4,4,2,0]]},{"opt":6,"cars":[[2,0,2,1],[4,1,2,1],[1,2,2,0],[1,4,2,0],[1,5,2,0],[3,3,2,1],[4,3,2,1],[0,2,3,1],[3,5,3,0],[5,0,2,1],[5,3,2,1]]},{"opt":7,"cars":[[2,1,2,1],[5,1,3,1],[1,4,2,1],[4,0,2,1],[0,2,2,0],[4,4,2,0],[3,2,2,1],[4,5,2,0],[2,5,2,0],[0,0,2,0],[2,4,2,0]]},{"opt":7,"cars":[[2,0,2,1],[2,5,3,0],[1,4,2,1],[2,2,2,0],[1,2,2,1],[0,0,2,1],[5,2,2,1],[4,3,2,1],[0,3,3,1],[2,3,2,0],[3,0,2,0],[2,4,2,0]]},{"opt":8,"cars":[[2,1,2,1],[1,2,2,1],[0,4,2,0],[5,2,2,1],[4,1,2,0],[2,0,2,0],[4,2,2,1],[1,5,2,0],[2,4,2,0],[1,0,2,1],[5,4,2,1],[0,1,2,1],[3,1,2,1],[4,4,2,1]]},{"opt":8,"cars":[[2,1,2,1],[4,3,2,1],[0,0,3,1],[1,2,3,1],[2,3,2,0],[5,4,2,1],[4,0,2,1],[3,1,2,1],[1,5,3,0],[5,0,2,1],[0,3,2,1],[1,0,3,0]]},{"opt":9,"cars":[[2,1,2,1],[4,4,2,1],[0,0,2,0],[0,1,2,0],[2,3,2,0],[1,5,3,0],[5,0,3,1],[3,0,2,0],[4,3,2,0],[1,4,2,0],[0,3,2,1],[3,1,2,1],[0,2,2,0],[5,4,2,1]]},{"opt":9,"cars":[[2,2,2,1],[5,3,2,1],[5,1,2,1],[1,1,2,1],[0,0,3,0],[4,0,2,1],[2,4,3,0],[3,0,3,1],[0,1,2,1],[0,3,3,1],[1,5,2,0],[1,3,2,1],[4,5,2,0]]},{"opt":9,"cars":[[2,0,2,1],[2,2,2,0],[5,3,3,1],[4,0,2,0],[0,4,2,0],[4,1,2,1],[1,2,2,1],[0,5,3,0],[5,1,2,1],[3,3,2,0],[1,0,2,1],[3,0,2,1],[0,0,2,1]]},{"opt":10,"cars":[[2,1,2,1],[0,3,2,1],[0,0,2,0],[4,4,2,0],[3,1,2,1],[0,2,2,0],[2,3,2,0],[5,2,2,1],[2,5,2,0],[3,0,2,0],[4,1,2,0],[2,4,2,0],[1,3,3,1]]},{"opt":10,"cars":[[2,1,2,1],[2,4,2,0],[5,1,2,1],[0,4,2,0],[5,4,2,1],[2,5,3,0],[1,0,3,0],[3,1,2,0],[0,1,2,1],[4,3,2,1],[2,3,2,0],[3,2,2,0]]},{"opt":11,"cars":[[2,0,2,1],[0,0,2,1],[3,3,2,1],[4,4,2,1],[4,1,3,1],[4,0,2,0],[1,4,2,0],[2,5,2,0],[1,0,3,1],[0,3,2,0],[0,4,2,1],[5,3,3,1],[3,0,2,1],[5,1,2,1]]},{"opt":11,"cars":[[2,1,2,1],[0,4,2,0],[1,0,2,1],[5,3,3,1],[4,3,2,1],[2,5,3,0],[3,1,2,0],[0,2,2,1],[3,2,2,0],[1,3,2,0],[0,0,2,1],[5,1,2,1]]},{"opt":12,"cars":[[2,0,2,1],[1,3,2,1],[0,0,2,0],[0,2,3,1],[0,5,2,0],[0,1,2,0],[3,0,2,1],[2,4,3,0],[5,3,2,1],[4,0,2,1],[2,5,3,0],[4,2,2,0],[2,2,2,0]]},{"opt":12,"cars":[[2,2,2,1],[4,3,2,0],[0,3,3,1],[1,3,2,1],[4,2,2,0],[1,5,3,0],[3,1,3,0],[4,4,2,1],[5,4,2,1],[0,0,2,0],[3,0,3,0],[3,3,2,1]]},{"opt":13,"cars":[[2,0,2,1],[4,1,3,1],[1,2,3,0],[0,0,2,0],[0,3,2,0],[1,5,2,0],[2,4,2,0],[4,5,2,0],[0,4,2,1]]},{"opt":13,"cars":[[2,1,2,1],[5,3,2,1],[3,2,3,0],[4,1,2,0],[2,3,3,0],[0,4,2,1],[1,0,2,1],[2,5,3,0],[1,3,3,1],[2,0,2,0],[2,4,3,0],[0,0,2,1],[4,0,2,0]]},{"opt":13,"cars":[[2,2,2,1],[5,2,2,1],[0,1,3,1],[5,4,2,1],[3,3,2,0],[4,4,2,1],[1,2,2,1],[1,4,2,0],[1,1,2,0],[1,5,3,0],[2,0,3,0],[0,0,2,0],[3,2,2,0]]},{"opt":14,"cars":[[2,0,2,1],[3,0,3,0],[4,3,2,1],[0,2,2,1],[0,0,2,1],[3,5,3,0],[0,5,2,0],[1,2,3,0],[1,3,2,0]]},{"opt":14,"cars":[[2,1,2,1],[0,2,2,0],[5,0,2,1],[1,3,2,0],[4,4,2,0],[1,5,2,0],[3,2,2,0],[0,0,3,0],[0,4,2,1],[3,0,2,1],[2,4,2,0]]},{"opt":15,"cars":[[2,1,2,1],[1,3,2,0],[1,4,2,0],[0,5,2,0],[2,0,2,0],[0,1,2,0],[5,0,3,1],[0,2,2,0],[3,3,3,0],[3,5,2,0],[3,2,2,0],[0,3,2,1]]},{"opt":16,"cars":[[2,1,2,1],[4,1,2,0],[3,3,2,1],[4,4,2,1],[4,2,2,0],[1,0,2,0],[1,5,3,0],[5,3,3,1],[0,3,3,0]]},{"opt":18,"cars":[[2,0,2,1],[3,3,2,0],[5,1,2,1],[3,1,2,1],[4,0,2,0],[0,2,3,0],[4,4,2,1],[0,3,2,0],[1,4,3,0],[2,5,2,0],[0,5,2,0],[0,1,2,0]]},{"opt":19,"cars":[[2,0,2,1],[0,5,2,0],[1,0,2,1],[3,2,2,1],[1,2,2,0],[4,1,2,1],[2,4,2,0],[0,2,3,1],[4,4,2,1],[5,3,2,1],[4,0,2,0],[1,3,2,0],[5,1,2,1]]},{"opt":22,"cars":[[2,2,2,1],[3,0,3,0],[0,4,2,1],[0,0,2,0],[3,1,2,1],[3,5,3,0],[4,2,2,0],[0,3,2,0],[1,4,2,0],[1,1,2,0],[3,3,2,1],[4,3,2,1],[5,3,2,1]]}];
  const COL=['#e63946','#4f7cff','#2a9d8f','#ffc23d','#b55bd6','#ff8fab','#9bc53d','#e07a2f','#2a6f97','#6b4f2a','#10243a','#5bc0eb','#c0392b','#8e7cc3'];
  const SV=ctx.saved;
  let n=SV?SV.n:PZ.store.get('parking_lv',0);
  /* après les niveaux faits main, niveaux générés à l'infini (graine = numéro du niveau), vérifiés par solveur */
  const L=n<LV.length?LV[n]:pkGen(n);
  let cars=SV?SV.cars:L.cars.map(([r,c,l,h],i)=>({r,c,l,h:!!h,i})),moves=SV?SV.moves:0,done=false;if(SV)ctx.score(moves);
  root.innerHTML=`<p class="hint">Niveau <b>${n+1}</b> · Coups : <b id="pm">0</b> · Record possible : ${L.opt}</p><div class="pk" id="pk"><span class="exit"></span></div><div class="row2" style="margin-top:12px"><button class="btn" id="rst">Recommencer</button></div><p class="help">Fais glisser les véhicules pour libérer la sortie à la voiture rouge.</p>`;
  const pk=root.querySelector('#pk');
  function grid(skip){const g=Array.from({length:6},()=>Array(6).fill(-1));cars.forEach(v=>{if(v===skip)return;for(let k=0;k<v.l;k++){if(v.h)g[v.r][v.c+k]=v.i;else g[v.r+k][v.c]=v.i}});return g}
  function draw(){
    pk.querySelectorAll('.veh').forEach(e=>e.remove());
    cars.forEach(v=>{const d=document.createElement('div');d.className='veh'+(v.i===0?' red':'');d.dataset.i=v.i;
      Object.assign(d.style,{left:(v.c*100/6)+'%',top:(v.r*100/6)+'%',width:((v.h?v.l:1)*100/6)+'%',height:((v.h?1:v.l)*100/6)+'%',background:COL[v.i%COL.length]});
      pk.appendChild(d)});
    root.querySelector('#pm').textContent=moves;
  }
  let drag=null;
  pk.addEventListener('pointerdown',e=>{
    const el=e.target.closest('.veh');if(!el||done)return;const v=cars[+el.dataset.i],g=grid(v);
    let lo=0,hi=0;
    if(v.h){while(v.c-lo-1>=0&&g[v.r][v.c-lo-1]<0)lo++;while(v.c+v.l+hi<=5&&g[v.r][v.c+v.l+hi]<0)hi++}
    else{while(v.r-lo-1>=0&&g[v.r-lo-1][v.c]<0)lo++;while(v.r+v.l+hi<=5&&g[v.r+v.l+hi][v.c]<0)hi++}
    drag={v,el,x:e.clientX,y:e.clientY,lo,hi,off:0};try{el.setPointerCapture(e.pointerId)}catch(_){};el.classList.add('drag');
  });
  pk.addEventListener('pointermove',e=>{
    if(!drag)return;const cell=pk.clientWidth/6,d=(drag.v.h?e.clientX-drag.x:e.clientY-drag.y)/cell;
    drag.off=Math.max(-drag.lo,Math.min(drag.hi,d));
    drag.el.style.transform=drag.v.h?`translateX(${drag.off*cell}px)`:`translateY(${drag.off*cell}px)`;
  });
  function release(){
    if(!drag)return;const {v,el}=drag,k=Math.round(drag.off);drag=null;el.classList.remove('drag');el.style.transform='';
    if(k){if(v.h)v.c+=k;else v.r+=k;moves++;ctx.score(moves);if(cars[0].c!==4)ctx.save({n,cars,moves})}
    draw();
    if(cars[0].c===4&&!done){done=true;const st=moves<=L.opt?3:moves<=Math.ceil(L.opt*1.5)?2:1;PZ.store.set('parking_lv',n+1);
      const red=pk.querySelector('.veh.red');if(red)red.classList.add('out');
      setTimeout(()=>ctx.end('Sortie libérée !',`Niveau ${n+1} réussi en ${moves} coups (record possible : ${L.opt}).`,st,'Niveau suivant'),600)}
  }
  pk.addEventListener('pointerup',release);pk.addEventListener('pointercancel',release);
  root.querySelector('#rst').onclick=()=>{cars=L.cars.map(([r,c,l,h],i)=>({r,c,l,h:!!h,i}));moves=0;ctx.score(0);draw()};
  draw();
  root._lv=L;
};
PZG.parking.resumable=true;
/* --- générateur de niveaux (nombre illimité) --- */
function pkGen(n){
  let seed=(n*2654435761)>>>0;const rnd=()=>{seed=(seed+0x6D2B79F5)>>>0;let t=seed;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
  const want=Math.min(14,8+Math.floor((n-30)/6));
  let best=null;const t0=Date.now();
  for(let a=0;a<400&&Date.now()-t0<700;a++){
    const cars=[[2,pkRi(rnd,3),2,1]],g=Array.from({length:6},()=>Array(6).fill(0));
    const put=([r,c,l,h])=>{for(let k=0;k<l;k++){if(h)g[r][c+k]=1;else g[r+k][c]=1}};put(cars[0]);
    const nb=8+pkRi(rnd,6);
    for(let t=0;t<200&&cars.length<nb;t++){
      const h=rnd()<.5?1:0,l=rnd()<.25?3:2,r=pkRi(rnd,h?6:7-l),c=pkRi(rnd,h?7-l:6);
      if(h&&r===2)continue;/* pas d'autre voiture horizontale sur la ligne de sortie */
      let ok=true;for(let k=0;k<l;k++){if(h?g[r][c+k]:g[r+k][c]){ok=false;break}}
      if(ok){cars.push([r,c,l,h]);put([r,c,l,h])}
    }
    const opt=pkSolve(cars);
    if(opt>0&&(!best||opt>best.opt))best={opt,cars};
    if(best&&best.opt>=want)break;
  }
  return best||{"opt":4,"cars":[[2,1,2,1],[1,5,3,0],[4,2,2,0],[3,1,2,0],[0,2,2,0],[1,3,2,0],[3,3,2,0],[0,0,2,0],[1,4,2,0]]};
}
function pkRi(rnd,k){return Math.floor(rnd()*k)}
/* plus court nombre de coups (un coup = glisser un véhicule d'autant de cases qu'on veut) ; -1 si impossible */
function pkSolve(cars){
  const N=cars.length,fixed=cars.map(c=>[c[2],c[3]]),start=cars.map(c=>c[3]?c[1]:c[0]);
  const key=p=>String.fromCharCode(...p);
  const seen=new Set([key(start)]);let q=[start],d=0;
  while(q.length&&d<40){
    const nq=[];
    for(const p of q){
      if(p[0]===4)return d;
      const g=Array.from({length:6},()=>Array(6).fill(-1));
      for(let i=0;i<N;i++){const [l,h]=fixed[i];for(let k=0;k<l;k++){if(h)g[cars[i][0]][p[i]+k]=i;else g[p[i]+k][cars[i][1]]=i}}
      for(let i=0;i<N;i++){const [l,h]=fixed[i];
        for(const dir of [-1,1]){let x=p[i];
          while(true){const nx=x+dir;if(nx<0||nx+l>6)break;
            const cell=dir<0?nx:nx+l-1;if((h?g[cars[i][0]][cell]:g[cell][cars[i][1]])>=0)break;
            x=nx;const np=p.slice();np[i]=x;const k=key(np);if(!seen.has(k)){seen.add(k);if(np[0]===4)return d+1;nq.push(np)}}
        }
      }
      if(seen.size>60000)return -1;
    }
    q=nq;d++;
  }
  return -1;
}

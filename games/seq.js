/* Playza : jeu « seq » */
PZG.seq=function(root,ctx){
  const COL=['#ff5a4e','#ffc23d','#2a9d8f','#4f7cff'],F=[329.6,392,440,523.3];
  const SV=ctx.saved;
  let ac=null,seq=SV?SV.seq:[],idx=0,busy=true,over=false;if(SV)ctx.score(seq.length);
  root.innerHTML=`<p class="status" id="st">${SV?`Tu en étais à ${SV.seq.length} couleurs. La séquence va être rejouée en entier.`:'Touche « Commencer » quand tu es prêt.'}</p><div class="simon" id="pads">${COL.map((c,i)=>`<button data-p="${i}" style="background:${c}" aria-label="Couleur ${i+1}"></button>`).join('')}</div><button class="big" id="go">${SV?'Continuer':'Commencer'}</button><p class="help">Regarde la séquence, puis reproduis-la. Elle s'allonge d'une couleur à chaque tour.</p>`;
  const pads=[...root.querySelectorAll('[data-p]')],st=root.querySelector('#st');
  function tone(i){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=F[i];g.gain.setValueAtTime(.25,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.35);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+.36)}catch(e){}}
  async function flash(i,ms){pads[i].classList.add('on');tone(i);await PZ.wait(ms);pads[i].classList.remove('on')}
  async function next(){
    seq.push(PZ.ri(4));busy=true;st.textContent='Regarde bien…';await PZ.wait(600);
    const sp=Math.max(220,480-seq.length*15);
    for(const i of seq){if(!ctx.active())return;await flash(i,sp);await PZ.wait(120)}
    idx=0;busy=false;st.textContent='À toi !';
  }
  root.querySelector('#go').onclick=e=>{e.target.remove();tone(0);next()};
  root.querySelector('#pads').addEventListener('click',e=>{
    const b=e.target.closest('[data-p]');if(!b||busy||over)return;const i=+b.dataset.p;flash(i,200);
    if(i!==seq[idx]){over=true;const n=seq.length-1;st.textContent='Raté !';return setTimeout(()=>ctx.end('Fin de la séquence',`Tu as retenu ${n} couleur${n>1?'s':''} d'affilée.`,Math.min(5,Math.floor(n/3))),500)}
    idx++;if(idx===seq.length){ctx.score(seq.length);ctx.save({seq});st.textContent='Bravo !';busy=true;setTimeout(next,700)}
  });
};
PZG.seq.resumable=true;

/* Playza : jeu « paires » */
PZG.paires=function(root,ctx){
  /* 25 thèmes d'images ; un thème différent à chaque partie (sans répétition) et 8 images tirées au hasard dans le thème */
  const SETS=[
    ['Les dessins Playza',null],
    ['Les fruits','🍎🍐🍊🍋🍌🍉🍇🍓🫐🍒🍑🥭🍍🥥🥝'],
    ['Les animaux','🐶🐱🐭🐹🐰🦊🐻🐼🐨🐯🦁🐮🐷🐸🐵'],
    ['La mer','🐳🐬🐟🐠🐡🦈🐙🦀🦞🦐🐚🪸🐢⚓⛵'],
    ['Les desserts','🍰🧁🍩🍪🍫🍬🍭🍮🍦🍨🥧🎂🍯🥞🧇'],
    ['Les sports','⚽🏀🏈⚾🎾🏐🏉🎱🏓🏸🥊⛳🛹🎳🏒'],
    ['La musique','🎸🎹🎺🎷🥁🎻🪕🎤🎧🎼📻🪇🪈🎵🔔'],
    ['Les transports','🚗🚕🚌🚎🚓🚑🚒🚜🚲🛵🚂✈️🚀🚁⛵'],
    ['La nature','🌵🌲🌳🌴🌱🌿🍀🍁🍄🌾🌷🌹🌻🌼🌸'],
    ['La météo','☀️🌤️⛅🌧️⛈️🌩️❄️☃️🌈🌪️🌫️💧🌙⭐☔'],
    ['Les légumes','🥕🌽🥦🥬🥒🍆🥔🧅🧄🌶️🫑🍅🥑🫛🍄'],
    ['Les insectes','🐝🐞🦋🐛🐜🪲🦗🕷️🦂🐌🪳🦟🪰🪱🐾'],
    ['La fête','🎉🎊🎈🎁🎂🥳🪅🎆🎇✨🪩🎀🍾🥂🎶'],
    ['Les métiers','👩‍🍳👨‍🚒👮👩‍⚕️👨‍🌾👩‍🏫👨‍🔧👩‍🚀👨‍🎨👩‍✈️🧑‍💻👷💂🕵️🧑‍🔬'],
    ['La ferme','🐄🐖🐑🐐🐓🐣🦆🐎🐇🦃🐕🐈🚜🌾🥚'],
    ['Le monde','🗼🗽🏰🏯🕌⛩️🗿🎡🎢🏝️🏔️🌋🏜️🗻⛲'],
    ['Les jeux','🎲🧩♟️🃏🀄🎯🪀🪁🎮🕹️🧸🪆🎨🎭🎪'],
    ['La cuisine','🍕🍔🍟🌭🥪🌮🌯🥗🍝🍜🍣🥟🧀🥐🥖'],
    ['L’espace','🚀🛸🌍🌕🌙⭐🌟☄️🪐🌌👽🛰️🔭👩‍🚀🌞'],
    ['Les émotions','😀😂😍🥰😎🤩😴🤔😮😡😭🥶🤠🥳😇'],
    ['Les boissons','☕🍵🧃🥤🧋🥛🍼🧉🍹🍋🧊🫖🍶🥥🍯'],
    ['La maison','🏠🛋️🛏️🚪🪟🪑🛁🚿🧸🪴🕯️💡🧹🧺🔑'],
    ['Les vêtements','👕👖👗👔🧥🧣🧤🧦👒🎩🧢👟👠👢🩳'],
    ['La plage','🏖️⛱️🩱🕶️🧴🪣🐚🦀🌊🏄🍦🩴⛵🐬🌞'],
    ['Les objets','⏰📷📱💻🔦🔑✂️📌📎🖊️📚🎒🧲🔍💡']];
  const seg=t=>{try{return [...new Intl.Segmenter('fr',{granularity:'grapheme'}).segment(t)].map(x=>x.segment)}catch(e){return null}};
  const SV=ctx.saved;
  const si=SV?0:PZ.fresh('paires',SETS.length);let theme=SETS[si][0];
  let pics;
  if(SV){theme=SV.theme;pics=SV.pics}else if(SETS[si][1]===null||!seg('a'))pics=PZ.SPRITES.slice(0,8);
  else{const all=seg(SETS[si][1]).filter(x=>x.trim());for(let i=all.length-1;i>0;i--){const j=PZ.ri(i+1);[all[i],all[j]]=[all[j],all[i]]}pics=all.slice(0,8).map(e=>`<span class="emo">${e}</span>`)}
  const deck=SV?SV.deck:[...Array(8).keys(),...Array(8).keys()];
  if(!SV)for(let i=deck.length-1;i>0;i--){const j=PZ.ri(i+1);[deck[i],deck[j]]=[deck[j],deck[i]]}
  let open=[],found=new Set(SV?SV.found:[]),moves=SV?SV.moves:0,lock=false;if(SV)ctx.score(moves);
  const save=()=>{if(found.size<16)ctx.save({theme,pics,deck,found:[...found],moves})};
  function draw(){
    root.innerHTML=`<p class="hint">Thème : <b>${theme}</b> · Coups : <b>${moves}</b> · Paires : <b>${found.size/2}</b>/8</p><div class="mem">${deck.map((v,i)=>{const up=open.includes(i),d=found.has(i);return `<button data-i="${i}" class="${up?'up':''} ${d?'done':''}" aria-label="Carte">${up||d?pics[v]:'P'}</button>`}).join('')}</div><p class="help">Retourne deux cartes à la fois et retrouve les 8 paires en un minimum de coups.</p>`;
  }
  root.addEventListener('click',e=>{
    const b=e.target.closest('[data-i]');if(!b||lock)return;const i=+b.dataset.i;
    if(found.has(i)||open.includes(i))return;open.push(i);if(open.length===2)moves++;draw();
    if(open.length===2){
      ctx.score(moves);const [a,c]=open;
      if(deck[a]===deck[c]){found.add(a);found.add(c);open=[];save();draw();
        if(found.size===16)setTimeout(()=>ctx.end('Toutes trouvées !',`En ${moves} coups.`,moves<=12?5:moves<=16?4:moves<=20?3:moves<=26?2:1),400)}
      else{lock=true;save();setTimeout(()=>{open=[];lock=false;draw()},850)}
    }
  });
  draw();
};
PZG.paires.resumable=true;

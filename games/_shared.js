/* Playza : éléments partagés par les jeux */
PZ.SPRITES=[
   '<svg viewBox="0 0 40 40"><circle cx="20" cy="23" r="13" fill="#e63946"/><path d="M20 11q2-6 7-6" stroke="#6b3e1f" stroke-width="2.5" fill="none"/><ellipse cx="25" cy="9" rx="5" ry="2.6" fill="#3fa34d" transform="rotate(-25 25 9)"/><circle cx="15" cy="19" r="3" fill="#fff" opacity=".4"/></svg>',
   '<svg viewBox="0 0 40 40"><path d="M20 8c-4 0-5 5-5 8-4 3-6 7-6 11 0 6 5 9 11 9s11-3 11-9c0-4-2-8-6-11 0-3-1-8-5-8z" fill="#9bc53d"/><path d="M20 9V3" stroke="#6b3e1f" stroke-width="2.5"/><circle cx="15" cy="26" r="2.5" fill="#fff" opacity=".4"/></svg>',
   '<svg viewBox="0 0 40 40"><path d="M5 29L35 15V31H5Z" fill="#ffc23d"/><path d="M5 29L35 15L27 10Z" fill="#ffe08a"/><circle cx="27" cy="24" r="2.6" fill="#d9961a"/><circle cx="16" cy="27" r="1.8" fill="#d9961a"/></svg>',
   '<svg viewBox="0 0 40 40"><path d="M20 35L5 16Q20 1 35 16Z" fill="#ff8fab"/><path d="M20 35L12 8M20 35V5M20 35L28 8" stroke="#e05780" stroke-width="2"/></svg>',
   '<svg viewBox="0 0 40 40"><path d="M20 4C26 14 31 19 31 26a11 11 0 0 1-22 0C9 19 14 14 20 4z" fill="#4f7cff"/><ellipse cx="16" cy="25" rx="2.5" ry="4" fill="#fff" opacity=".45"/></svg>',
 '<svg viewBox="0 0 40 40"><path d="M20 4l4.7 10.2 11.1 1.2-8.3 7.5 2.3 11L20 28.3 10.2 33.9l2.3-11-8.3-7.5 11.1-1.2z" fill="#ffc23d"/></svg>',
 '<svg viewBox="0 0 40 40"><rect x="6" y="6" width="28" height="28" rx="7" fill="#4f7cff"/><g fill="#fff"><circle cx="14" cy="14" r="3"/><circle cx="26" cy="26" r="3"/><circle cx="20" cy="20" r="3"/></g></svg>',
 '<svg viewBox="0 0 40 40"><polygon points="20,4 34,12 34,28 20,36 6,28 6,12" fill="#b55bd6"/></svg>'];
/* Choix sans répétition : renvoie un index entre 0 et n-1 jamais tiré récemment (mémorisé par clé).
   Quand tout a été vu, on repart à zéro en évitant quand même le dernier. À utiliser dans chaque jeu (règle : pas de boucle). */
PZ.fresh=function(key,n){
  const k='seen_'+key;let seen=PZ.store.get(k,[]).filter(i=>i<n);
  let pool=[...Array(n).keys()].filter(i=>!seen.includes(i));
  if(!pool.length){const last=seen[seen.length-1];seen=[];pool=[...Array(n).keys()].filter(i=>i!==last||n===1)}
  const pick=pool[PZ.ri(pool.length)];seen.push(pick);PZ.store.set(k,seen);return pick;
};

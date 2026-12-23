/* Playza : règles des séries 3 et 4 (bouton « ? ») */
{
const R=(but,l)=>`<p><b>But :</b> ${but}</p><ul>${l.map(x=>`<li>${x}</li>`).join('')}</ul>`;
Object.assign(PZ.RULES,{
belote:R('marquer plus de points que l\'équipe adverse, avec Rose, ta partenaire assise en face de toi.',[
'On joue avec 32 cartes. Une carte est retournée : au premier tour, on peut prendre à sa couleur, qui devient l\'<b>atout</b>. Au deuxième tour, on peut choisir une autre couleur.',
'Celui qui prend s\'engage à faire plus de points que l\'autre équipe.',
'Il faut <b>fournir</b> la couleur demandée. Si tu n\'en as pas, il faut <b>couper</b> avec un atout, sauf si ta partenaire est en train de gagner le pli.',
'À l\'atout, il faut <b>monter</b> : jouer plus fort que le dernier atout, si tu peux.',
'Ordre et points à l\'atout : valet 20, neuf 14, as 11, dix 10, roi 4, dame 3, huit et sept 0.',
'Dans les autres couleurs : as 11, dix 10, roi 4, dame 3, valet 2, le reste 0.',
'Le dernier pli rapporte 10 points de plus. Roi et dame d\'atout dans la même main : belote et rebelote, 20 points.',
'Si l\'équipe qui a pris fait moins de points que l\'autre, elle est « dedans » et tout va à la défense. En cas d\'égalité, les points sont remis en jeu. Tous les plis pour la même équipe : capot, 252 points.',
'Les cartes que tu peux jouer sont entourées de jaune.']),
tarot:R('si tu prends, atteindre ton contrat seul contre trois. Sinon, empêcher le preneur de réussir.',[
'78 cartes : 4 couleurs (roi, dame, cavalier, valet, puis 10 à 1), 21 atouts et l\'excuse.',
'Chacun parle une fois : <b>petite</b> (points × 1), <b>garde</b> (× 2), <b>garde sans</b> le chien (× 4), <b>garde contre</b> le chien (× 6). La plus forte enchère gagne.',
'À la petite et à la garde, le preneur ramasse les 6 cartes du chien et en écarte 6 autres. On n\'écarte ni roi ni bout, ni atout sauf si on n\'a pas le choix.',
'Les trois <b>bouts</b> sont le 1, le 21 et l\'excuse. Il faut 56 points sans bout, 51 avec un bout, 41 avec deux, 36 avec trois.',
'Un roi ou un bout vaut 4,5 points, une dame 3,5, un cavalier 2,5, un valet 1,5, les autres cartes 0,5.',
'Il faut fournir la couleur, sinon couper à l\'atout, et toujours monter à l\'atout si tu peux.',
'L\'excuse se joue quand tu veux : elle ne gagne pas le pli, mais tu la gardes (sauf au dernier pli).',
'Gagner le dernier pli avec le 1 d\'atout (petit au bout) rapporte 10 points de plus, multipliés par le contrat.',
'Ici, on ne compte ni les poignées ni les chelems.']),
petitbac:R('trouver un mot pour chaque catégorie, qui commence par la lettre tirée au sort.',[
'Écris un mot par ligne avant la fin du temps, puis touche « J\'ai fini ».',
'10 points par mot juste, 5 si un autre joueur a écrit le même mot, 0 si la case est vide.',
'Les accents et les majuscules ne comptent pas. « La pomme » compte pour P.',
'Si ton mot n\'est pas dans le dictionnaire du jeu, c\'est toi qui dis s\'il compte. Sois honnête !',
'Les lettres et les catégories changent à chaque manche.']),
bataille:R('couler les 5 bateaux ennemis avant que l\'ordinateur ne coule les tiens.',[
'Place ta flotte : touche un bateau, puis une case. Touche-le encore pour le tourner, ou choisis « Au hasard ».',
'Touche ensuite une case de la grande mer pour tirer. Rond rouge : touché. Point blanc : à l\'eau.',
'Un bateau entièrement touché est coulé et apparaît en gris.',
'La flotte : un bateau de 5 cases, un de 4, deux de 3 et un de 2.',
'<b>Salve</b> : à chaque tour, on tire autant de fois qu\'il reste de bateaux à flot.',
'Astuce : tire une case sur deux, puis cherche autour dès que tu touches.']),
pendu:R('retrouver 5 mots avant que tous les ballons n\'éclatent.',[
'Le thème du mot est indiqué en haut.',
'Touche une lettre : si elle est dans le mot, elle s\'affiche partout où elle se trouve.',
'Sinon, un ballon éclate. Tu as 8 ballons par mot.',
'Plus il te reste de ballons, plus tu gagnes de points.',
'Les mots sont tirés parmi plusieurs centaines, sans revenir avant longtemps.']),
demineur:R('creuser toutes les cases sans réveiller une seule taupe.',[
'La première case touchée est toujours sans danger.',
'Un chiffre indique combien de taupes se cachent dans les 8 cases autour.',
'Pose un drapeau sur une taupe repérée : bouton « Drapeau », ou appui long sur la case.',
'Touche un chiffre dont toutes les taupes ont un drapeau : les autres cases autour s\'ouvrent d\'un coup.',
'Chaque terrain peut se résoudre par la logique : tu n\'as jamais besoin de deviner.']),
taquin:R('remettre les carreaux dans l\'ordre pour reconstituer l\'image.',[
'Il manque un carreau : touche un carreau de la même ligne ou de la même colonne que le trou, il glisse.',
'Si plusieurs carreaux sont entre les deux, ils glissent tous ensemble.',
'Les numéros t\'aident : 1 en haut à gauche, puis de gauche à droite. Tu peux les cacher pour corser le jeu.',
'Astuce : termine la première ligne et la première colonne, puis le reste.',
'L\'image est dessinée au hasard : tu n\'auras jamais deux fois la même.']),
tri:R('n\'avoir qu\'une seule couleur de sirop par verre.',[
'Touche un verre, puis celui dans lequel tu veux verser.',
'On ne peut verser que sur la même couleur, ou dans un verre vide, et s\'il reste de la place.',
'Chaque couleur porte aussi un symbole, pour bien les distinguer.',
'Bloqué ? Annule, recommence, ou ajoute un verre (cela coûte une étoile).',
'Les niveaux sont créés à l\'infini, tous vérifiés, avec de plus en plus de couleurs.']),
aligne4:R('aligner 4 jetons de ta couleur, en ligne, en colonne ou en diagonale.',[
'Touche une colonne : ton jeton tombe tout en bas.',
'<b>La bascule</b> : une seule fois par partie, au lieu de poser un jeton, tu peux retourner le plateau. Chaque colonne se retrouve à l\'envers. L\'ordinateur peut le faire aussi, une fois.',
'Si la bascule aligne 4 jetons pour les deux joueurs, c\'est celui qui a basculé qui gagne.',
'Les cailloux gris ne sont à personne. Leur nombre et leur place changent à chaque partie.',
'Astuce : occupe la colonne du milieu et garde ta bascule pour le bon moment.']),
reversi:R('avoir plus de jetons que l\'ordinateur quand plus personne ne peut jouer.',[
'Tu as les jetons orange. Pose un jeton de façon à encadrer un ou plusieurs jetons adverses, en ligne, en colonne ou en diagonale : ils changent de couleur.',
'On ne peut jouer que si on retourne au moins un jeton. Les cases possibles sont marquées d\'un point.',
'Si tu ne peux pas jouer, ton tour passe automatiquement.',
'Astuce : les coins ne peuvent jamais être repris. Évite de jouer juste à côté tant qu\'ils sont vides.',
'Les premiers coups sont tirés au hasard : chaque partie commence différemment.']),
image:R('noircir les bonnes cases pour faire apparaître une image.',[
'Les nombres à gauche d\'une ligne et en haut d\'une colonne donnent la longueur des groupes de cases noires, dans l\'ordre.',
'Exemple : « 3 1 » veut dire 3 cases noires qui se suivent, au moins une case vide, puis 1 case noire.',
'Mets une croix sur les cases dont tu es sûr qu\'elles sont vides.',
'Glisse le doigt pour remplir plusieurs cases d\'un coup.',
'« Vérifier » efface les erreurs, mais coûte une étoile.',
'Chaque image se trouve par la logique, sans deviner. Commence par les plus grands nombres.']),
caisses:R('pousser tous les tonneaux sur les ronds jaunes.',[
'Glisse le doigt, utilise les flèches, ou touche une case libre pour y aller.',
'Tu peux pousser un tonneau, mais jamais le tirer, ni en pousser deux à la fois.',
'Attention aux coins : un tonneau coincé dans un coin ne ressort plus.',
'« Annuler » revient en arrière d\'une poussée. « Autre salle » en crée une nouvelle du même niveau.',
'Un tonneau bien rangé devient vert.',
'Les salles sont créées à l\'infini, toutes faisables, de plus en plus longues.']),
tuyaux:R('amener l\'eau à toutes les fleurs du jardin.',[
'Touche un tuyau pour le tourner d\'un quart de tour.',
'L\'eau part de la goutte rouge. Les tuyaux reliés deviennent bleus.',
'Le jardin est terminé quand tous les tuyaux sont reliés.',
'Astuce : commence par les bords et les coins, où il n\'y a souvent qu\'une position possible.',
'Un nouveau jardin à chaque fois, de plus en plus grand.']),
huit:R('se débarrasser de toutes ses cartes avant les autres.',[
'Pose une carte de la même couleur (pique, cœur, carreau, trèfle) ou de la même valeur que celle du dessus.',
'Si tu ne peux pas, pioche une carte. Si elle ne va toujours pas, passe.',
'<b>8</b> : se pose à tout moment, et tu choisis la couleur suivante.',
'<b>2</b> : le joueur suivant pioche deux cartes et passe son tour.',
'<b>7</b> : le joueur suivant passe son tour.',
'<b>Valet</b> : on change de sens. À deux joueurs, tu rejoues.',
'À la fin de la manche, les cartes qui te restent comptent contre toi : 8 = 20, 2, 7 et valet = 15, as = 11, dame, roi et dix = 10, les autres leur valeur. Le plus petit total gagne.']),
compte:R('atteindre le nombre demandé avec les six plaques.',[
'Touche un nombre, une opération, puis un autre nombre : le résultat remplace les deux.',
'Chaque plaque ne sert qu\'une fois, et tu n\'es pas obligé de toutes les utiliser.',
'Pas de nombre négatif ni de division qui ne tombe pas juste.',
'Compte exact : 10 points. À 5 près : 6 points. À 20 près : 3 points.',
'« Je garde » valide le nombre le plus proche que tu as trouvé.',
'Il existe toujours une solution exacte. Elle s\'affiche si tu ne la trouves pas.']),
chenille:R('manger les feuilles pour grandir et devenir papillon.',[
'Glisse le doigt ou touche les flèches pour changer de direction.',
'Chaque feuille allonge la chenille et rapporte 1 point. Une fraise rapporte 3 points, mais elle disparaît vite.',
'Quand tu as mangé assez de feuilles, la chenille devient papillon : +5 points, et un nouveau jardin s\'ouvre.',
'Ne touche ni les bords, ni les buissons, ni ta propre queue.',
'Si tu quittes l\'appli, le jeu se met en pause.',
'Les jardins sont dessinés au hasard, avec de plus en plus de buissons.'])
});
}

/* Playza : règles des jeux, affichées par le bouton « Règles » */
PZ.RULES={
hexa:`<p><b>But :</b> marquer le plus de points en remplissant des lignes.</p><ul>
<li>Choisis une des pièces proposées, puis touche la case du plateau où la poser.</li>
<li>Quand une ligne d'hexagones est pleine, dans n'importe laquelle des 3 directions, elle disparaît et rapporte des points.</li>
<li>La partie s'arrête quand plus aucune pièce ne peut être posée.</li></ul>`,
pommes:`<p><b>But :</b> atteindre l'objectif de points avant la fin des coups.</p><ul>
<li>Fais glisser un fruit vers un fruit voisin pour les échanger, ou touche les deux l'un après l'autre.</li>
<li>L'échange compte seulement s'il aligne 3 fruits identiques ou plus, en ligne ou en colonne.</li>
<li>Les fruits alignés disparaissent et ceux du dessus tombent : ça peut créer des cascades.</li>
<li>Un alignement de 4 fruits ou plus fait couler le cidre : 50 points en plus.</li></ul>`,
mot:`<p><b>But :</b> trouver le mot mystère de 5 lettres en 6 essais.</p><ul>
<li>Tape un mot de 5 lettres et valide.</li>
<li><b>Case bleu foncé</b> : la lettre est à la bonne place.</li>
<li><b>Contour rouge en pointillés</b> : la lettre est dans le mot, mais ailleurs.</li>
<li><b>Case grise</b> : la lettre n'est pas dans le mot.</li>
<li>L'indice t'aide à démarrer.</li></ul>`,
reussite:`<p><b>But :</b> ranger les 52 cartes sur les 4 piles en haut, de l'As au Roi, une pile par couleur (cœur, carreau, trèfle, pique).</p><ul>
<li>Sur les colonnes du jeu, on pose une carte sur une carte d'une valeur juste au-dessus et de couleur opposée (rouge sur noir, noir sur rouge). Exemple : un 6 rouge sur un 7 noir.</li>
<li>Seul un Roi peut aller sur une colonne vide.</li>
<li>Touche la pioche pour retourner une nouvelle carte.</li>
<li>Touche une carte puis l'endroit où la poser. Deux touches sur une carte l'envoient seule à sa place si c'est possible.</li>
<li><b>Points</b> (en haut à droite) : +5 par carte cachée retournée ou carte posée depuis la pioche, +10 par carte rangée en haut, −20 à chaque fois qu'on refait le tour de la pioche.</li>
<li>Si plus aucun coup ne fait avancer la partie, elle s'arrête et affiche « Partie bloquée ».</li></ul>`,
yams:`<p><b>But :</b> faire le plus grand total en remplissant les 13 cases de la feuille.</p><ul>
<li>À chaque tour, tu peux lancer les 5 dés jusqu'à 3 fois.</li>
<li>Touche un dé pour le garder entre deux lancers.</li>
<li>Choisis ensuite une case libre pour marquer tes points. Chaque case ne sert qu'une fois, et on peut y marquer 0.</li>
<li><b>Haut :</b> As à Six, on additionne les dés de ce chiffre. 63 points ou plus en haut donnent un bonus de 35.</li>
<li><b>Bas :</b> brelan (3 dés pareils), carré (4 pareils), full (3 + 2 pareils, 25 points), petite suite (4 qui se suivent, 30), grande suite (5 qui se suivent, 40), Yams (5 pareils, 50), chance (la somme des dés).</li></ul>`,
sudoku:`<p><b>But :</b> remplir toute la grille de chiffres de 1 à 9.</p><ul>
<li>Chaque ligne contient les chiffres de 1 à 9, une seule fois chacun.</li>
<li>Chaque colonne aussi.</li>
<li>Chaque carré de 3 × 3 aussi.</li>
<li>Touche une case vide, puis un chiffre. Les chiffres déjà donnés ne peuvent pas changer.</li>
<li>Astuce : cherche d'abord la case où un seul chiffre est possible.</li></ul>`,
motsmeles:`<p><b>But :</b> retrouver tous les mots de la liste cachés dans la grille.</p><ul>
<li>Les mots sont écrits en ligne droite, dans les 8 directions : de gauche à droite, à l'envers, de haut en bas et en diagonale.</li>
<li>Fais glisser ton doigt de la première à la dernière lettre d'un mot, ou touche ces deux lettres l'une après l'autre.</li>
<li>Un mot trouvé est barré dans la liste.</li></ul>`,
dames:`<p><b>But :</b> prendre tous les pions de l'ordinateur, ou le bloquer pour qu'il ne puisse plus jouer.</p><ul>
<li>Tu joues les blancs, en bas. Les pions avancent d'une case en diagonale, vers l'avant.</li>
<li>Pour prendre, on saute par-dessus un pion adverse placé juste à côté en diagonale, si la case derrière est libre. On peut prendre aussi en arrière.</li>
<li>La prise est obligatoire. S'il y a plusieurs façons de prendre, il faut choisir celle qui prend le plus de pions.</li>
<li>Un pion qui arrive au bout du plateau devient une dame. Elle se déplace et prend sur toute la diagonale.</li>
<li>Touche un de tes pions, puis sa case d'arrivée.</li></ul>`,
cinq:`<p><b>But :</b> aligner 5 pions de ta couleur avant l'ordinateur.</p><ul>
<li>Tu as les pions rouges, l'ordinateur les bleus. Chacun pose un pion à son tour sur une case libre.</li>
<li>L'alignement peut être en ligne, en colonne ou en diagonale.</li>
<li>Pense à bloquer l'ordinateur quand il a déjà 3 ou 4 pions alignés.</li></ul>`,
parking:`<p><b>But :</b> faire sortir la voiture rouge par la sortie, à droite.</p><ul>
<li>Fais glisser les véhicules pour libérer le passage.</li>
<li>Un véhicule ne bouge que dans son sens : les véhicules couchés vont à gauche et à droite, les véhicules debout vont en haut et en bas.</li>
<li>On ne peut ni sauter par-dessus un véhicule, ni le tourner.</li>
<li>Moins tu fais de coups, plus tu gagnes d'étoiles. 30 niveaux, du plus facile au plus dur.</li></ul>`,
code:`<p><b>But :</b> trouver le code secret de 4 couleurs en 10 essais au maximum.</p><ul>
<li>Choisis 4 couleurs puis valide. Une même couleur peut revenir plusieurs fois dans le code.</li>
<li><b>Bien placé</b> : nombre de couleurs justes et à la bonne place.</li>
<li><b>Ailleurs</b> : nombre de couleurs présentes dans le code, mais à une autre place.</li>
<li>Sers-toi des réponses pour éliminer des couleurs à chaque essai.</li>
<li>Si tu ne trouves pas, le code s'affiche à la fin.</li></ul>`,
seq:`<p><b>But :</b> retenir la plus longue suite de couleurs.</p><ul>
<li>Regarde les touches qui s'allument, dans l'ordre.</li>
<li>Reproduis ensuite la même suite en touchant les couleurs.</li>
<li>À chaque tour réussi, la suite s'allonge d'une couleur.</li>
<li>Une erreur et la partie s'arrête.</li></ul>`,
paires:`<p><b>But :</b> retrouver les 8 paires de cartes identiques en un minimum de coups.</p><ul>
<li>Toutes les cartes sont face cachée. Retourne-en deux à la fois.</li>
<li>Si elles sont pareilles, elles restent visibles.</li>
<li>Sinon, elles se retournent : essaie de te souvenir de leur place.</li></ul>`,
graine:`<p><b>But :</b> faire pousser la plus belle plante, jusqu'à la forêt.</p><ul>
<li>Fais glisser dans une direction (ou utilise les flèches du clavier) : toutes les pousses glissent de ce côté.</li>
<li>Deux pousses identiques qui se touchent fusionnent et grandissent d'un niveau : graine, pousse, brin, fleur, buisson, arbuste, arbre, bosquet, bois… jusqu'à la forêt.</li>
<li>Après chaque mouvement, une nouvelle graine apparaît.</li>
<li>La partie s'arrête quand la grille est pleine et qu'aucune fusion n'est possible.</li></ul>`
};

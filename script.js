let cards = []; 

let flippedCards = [];

let matchedPairs = 0;

let moves = 0;

let seconds = 0;

let timerInterval = null;

let bestScore = {
  moves: Infinity,
  time: Infinity
};

const gameBoard = document.getElementById('game-board');

const timerEl = document.getElementById('timer');

const movesEl = document.getElementById('moves');

const restartBtn = document.getElementById('restart');



// =========================
// Mélanger les cartes
// =========================

function shuffle(array) { //mélange aléatoirement les cartes du jeu
  return array.sort(() => Math.random() - 0.5); //-0.5 sert a obtenir un résultat négatif ou positif pour mélanger les éléments de manière aléatoire car Math.random() génère un nombre entre 0 et 1.
}


// =========================
// Sauvegarder meilleur score
// =========================

function saveBestScore() { //Pour conserver le meilleur score même après fermeture du navigateur
  localStorage.setItem('memoryBestScore', JSON.stringify(bestScore)); // Convertit l'objet bestScore en une chaîne JSON et le stocke dans localStorage sous la clé 'memoryBestScore'.
}


// =========================
// Charger meilleur score
// =========================

function loadBestScore() { //Pour réutiliser le meilleur score lors des prochaines parties.
  const saved = localStorage.getItem('memoryBestScore');
  if (saved) {
    bestScore = JSON.parse(saved);// Convertit la chaîne JSON en objet JavaScript.
  }
}


// =========================
// Récupérer Pokémon API
// =========================

async function fetchPokemonCards() { //Récupère les données de 8 Pokémon spécifiques pour créer les cartes du jeu.

  const pokemonIds = [ // IDs de Pokémon à utiliser
    1,
    4,
    7,
    25,
    39,
    52,
    133,
    150
  ];

  let pokemonCards = []; // Tableau pour stocker les cartes Pokémon récupérées
  for (const id of pokemonIds) {
    const response = await fetch( // await est utilisé pour attendre la réponse de l'API avant de continuer l'exécution du code.
      `https://pokeapi.co/api/v2/pokemon/${id}`
    );
    if (!response.ok) {
      throw new Error('Erreur API Pokemon');
    }

    const data = await response.json(); // Convertit la réponse en format JSON pour accéder aux données du Pokémon.
    pokemonCards.push({ //push ajoute un objet contenant le nom et l'image du Pokémon dans le tableau pokemonCards.
      name: data.name,
      image:
        data.sprites.other['official-artwork'].front_default // Utilise l'image officielle du Pokémon
    });
  }

  return pokemonCards.concat(pokemonCards);// Duplique les cartes pour créer des paires
}


// =========================
// Créer le plateau
// =========================

async function createBoard() {//async car await fonctionne uniquement dans une fonc async
  gameBoard.innerHTML = ''; // Réinitialise le plateau de jeu
  matchedPairs = 0; 
  moves = 0;
  seconds = 0;
  flippedCards = [];
  updateStats();// Met à jour les statistiques affichées

  let pokemonCards = await fetchPokemonCards(); // Récupère les cartes Pokémon
  shuffle(pokemonCards); 
  pokemonCards.forEach((pokemon) => {
    const card = document.createElement('div'); // Crée un élément div pour chaque carte
    card.classList.add('card'); // Ajoute la classe 'card' à l'élément div pour le styliser
    card.dataset.name = pokemon.name; 
    card.innerHTML = `
      <div class="back">❓</div> 
      <div class="front"> 
        <img src="${pokemon.image}" alt="${pokemon.name}">
      </div>
    `;

    card.addEventListener('click',flipCard); // Ajoute un écouteur d'événement pour gérer le clic sur la carte
    gameBoard.appendChild(card); // Ajoute la carte au plateau de jeu
  });
}


// =========================
// Retourner une carte
// =========================

function flipCard() {

  if (flippedCards.length === 2) {
    return;
  }
  if (this.classList.contains('flipped') || this.classList.contains('matched')) {
    return;
  }

  this.classList.add('flipped');
  flippedCards.push(this);
  if (flippedCards.length === 2) {
    moves++;
    updateStats();  
    checkMatch();
  }
}


// =========================
// Vérifier paire
// =========================

function checkMatch() {

  const [card1, card2] = flippedCards;

  if (card1.dataset.name === card2.dataset.name) {
    card1.classList.add('matched');
    card2.classList.add('matched');
    matchedPairs++;
    flippedCards = [];
    if (matchedPairs === 8) {
      endGame();
    }

  } else {
    setTimeout(() => {
      card1.classList.remove('flipped');
      card2.classList.remove('flipped');
      flippedCards = [];
    }, 1200);// 1200 ms pour que les joueurs aient le temps de voir les cartes avant qu'elles ne soient retournées à nouveau.
  }
}


// =========================
// Fin du jeu
// =========================

function endGame() {

  clearInterval(timerInterval);

  const isNewBest = (moves < bestScore.moves)||( moves === bestScore.moves && seconds < bestScore.time);
   if (isNewBest) {
    bestScore = { moves, time: seconds};
    saveBestScore();
  }

  if (isNewBest) {

    alert( `🏆 Nouveau Meilleur Score !\n\nCoups : ${moves}\nTemps : ${seconds}s`);
  } else {
    alert( `🎉 Bravo !\n\nCoups : ${moves}\nTemps : ${seconds}s` );
  }
}


// =========================
// Mettre stats à jour
// =========================

function updateStats() {
  timerEl.textContent = seconds + 's';
  movesEl.textContent = moves;
}


// =========================
// Timer
// =========================

function startTimer() {

  if (timerInterval) {
    clearInterval(timerInterval);
  }
  timerInterval = setInterval(() => {
    seconds++;
    timerEl.textContent = seconds + 's'; 
  }, 1000);//1000 ms pour que le timer s'incrémente toutes les secondes.
}



// =========================
// Bouton Restart
// =========================

restartBtn.addEventListener('click', async () => {

    clearInterval(timerInterval);
    await createBoard();
    startTimer();
  }
);


// =========================
// Initialiser le jeu
// =========================

async function initGame() {
  loadBestScore();
  await createBoard();
  startTimer();
}

initGame();
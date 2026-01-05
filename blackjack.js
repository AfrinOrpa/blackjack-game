// =====================
// SOUND SYSTEM (FIXED)
// =====================
function playSound(src) {
  const audio = new Audio(src);
  audio.volume = 1;
  audio.play().catch(err => console.log("Sound blocked:", err));
}

// =====================
// CONFETTI SETUP
// =====================
const canvas = document.getElementById("confetti");
const ctx = canvas.getContext("2d");
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let confettiPieces = [];

function createConfetti() {
  confettiPieces = [];
  for (let i = 0; i < 150; i++) {
    confettiPieces.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height - canvas.height,
      r: Math.random() * 6 + 4,
      d: Math.random() * 5 + 2,
      color: `hsl(${Math.random() * 360}, 100%, 50%)`,
    });
  }
  animateConfetti();
}

function animateConfetti() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  confettiPieces.forEach(p => {
    ctx.beginPath();
    ctx.fillStyle = p.color;
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    p.y += p.d;
  });
  confettiPieces = confettiPieces.filter(p => p.y < canvas.height);
  if (confettiPieces.length > 0) requestAnimationFrame(animateConfetti);
}

// =====================
// GAME VARIABLES
// =====================
let dealerSum = 0, yourSum = 0;
let dealerAceCount = 0, yourAceCount = 0;
let hidden, deck;
let canHit = true;

// =====================
// GAME START
// =====================
window.onload = () => {
  buildDeck();
  shuffleDeck();
  startGame();
};

function buildDeck() {
  const values = ["A","2","3","4","5","6","7","8","9","10","J","Q","K"];
  const types = ["C","D","H","S"];
  deck = [];
  for (let t of types) {
    for (let v of values) {
      deck.push(v + "-" + t);
    }
  }
}

function shuffleDeck() {
  for (let i = 0; i < deck.length; i++) {
    let j = Math.floor(Math.random() * deck.length);
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
}

function startGame() {
  hidden = deck.pop();
  dealerSum += getValue(hidden);
  dealerAceCount += checkAce(hidden);

  document.getElementById("hidden").src = "./cards/BACK.png";

  while (dealerSum < 17) {
    let card = deck.pop();
    dealerSum += getValue(card);
    dealerAceCount += checkAce(card);

    let img = document.createElement("img");
    img.src = "./cards/" + card + ".png";
    document.getElementById("dealer-cards").append(img);
  }

  for (let i = 0; i < 2; i++) {
    let card = deck.pop();
    yourSum += getValue(card);
    yourAceCount += checkAce(card);

    let img = document.createElement("img");
    img.src = "./cards/" + card + ".png";
    document.getElementById("your-cards").append(img);
  }

  document.getElementById("hit").onclick = hit;
  document.getElementById("stay").onclick = stay;
}

// =====================
// GAME ACTIONS
// =====================
function hit() {
  if (!canHit) return;

  playSound("./sounds/hit.mp3");

  let card = deck.pop();
  yourSum += getValue(card);
  yourAceCount += checkAce(card);

  let img = document.createElement("img");
  img.src = "./cards/" + card + ".png";
  document.getElementById("your-cards").append(img);

  if (reduceAce(yourSum, yourAceCount) > 21) {
    canHit = false;
  }
}

function stay() {
  dealerSum = reduceAce(dealerSum, dealerAceCount);
  yourSum = reduceAce(yourSum, yourAceCount);
  canHit = false;

  document.getElementById("hidden").src = "./cards/" + hidden + ".png";
  document.getElementById("hit").disabled = true;
  document.getElementById("stay").disabled = true;

  const result = document.getElementById("results");

  if (yourSum > 21) {
    result.textContent = "You Lose 😞";
    result.className = "result lose";
    playSound("./sounds/lose.mp3");
  }
  else if (dealerSum > 21 || yourSum > dealerSum) {
    result.textContent = "🎉 You Win!";
    result.className = "result win";
    playSound("./sounds/win.mp3");
    createConfetti();
  }
  else if (yourSum === dealerSum) {
    result.textContent = "🤝 It's a Tie!";
    result.className = "result tie";
    playSound("./sounds/tie.mp3");
  }
  else {
    result.textContent = "You Lose 😞";
    result.className = "result lose";
    playSound("./sounds/lose.mp3");
  }

  document.getElementById("dealer-sum").textContent = dealerSum;
  document.getElementById("your-sum").textContent = yourSum;
}

// =====================
// HELPERS
// =====================
function getValue(card) {
  let value = card.split("-")[0];
  if (isNaN(value)) return value === "A" ? 11 : 10;
  return parseInt(value);
}

function checkAce(card) {
  return card[0] === "A" ? 1 : 0;
}

function reduceAce(sum, aceCount) {
  while (sum > 21 && aceCount > 0) {
    sum -= 10;
    aceCount--;
  }
  return sum;
}

function playAgain() {
  location.reload();
}

document.body.addEventListener("click", () => {
  const a = new Audio("./sounds/hit.mp3");
  a.play();
});
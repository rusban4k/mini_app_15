const tg = window.Telegram.WebApp;
tg.expand();

/* ===== УРОВНИ ===== */
const levels = [
  { size: 3, img: 'images/level1.jpg' },
  { size: 3, img: 'images/level2.jpg' },
  { size: 4, img: 'images/level3.jpg' },
  { size: 4, img: 'images/level4.jpg' },
  { size: 5, img: 'images/level5.jpg' }
];

/* ===== СЮЖЕТ ===== */
const storyTexts = [
  '💗 Иногда всё начинается очень просто…',
  '🌸 Потом появляются первые сложности',
  '💞 Главное — не сдаваться',
  '💖 Любовь — это шаг за шагом',
  '💘 Финал близко…'
];

/* ===== ФОНЫ ===== */
const backgrounds = [
  'linear-gradient(135deg, #f069a1ff, #79fa9fff)',
  'linear-gradient(135deg, #fa3e99ff, #40fa81ff)',
  'linear-gradient(135deg, #fc2a81ff, #43f5f8ff)',
  'linear-gradient(135deg, #ff2282ff, #28f863ff)',
  'linear-gradient(135deg, #ff085aff, #00ff6eff)'
];

let currentLevel = 0;
let tiles = [];
let emptyIndex = 0;
let motivationTimer = null;
let idleTimer = null;

/* ===== DOM ===== */
const game = document.getElementById('game');
const btn = document.getElementById('actionBtn');
const title = document.getElementById('title');
const motivationEl = document.getElementById('motivation');

/* ===== МОТИВАЦИЯ ===== */
const messages = [
  '💖 Ты отлично справляешься',
  '✨ Каждый шаг важен',
  '💗 Я верю в тебя',
  '🌸 Не спеши, наслаждайся',
  '💞 Любовь — это терпение'
];

btn.onclick = initLevel;

/* ===== СТАРТ УРОВНЯ ===== */
function initLevel() {
  document.body.style.background = backgrounds[currentLevel];

  title.innerText = `💗 Уровень ${currentLevel + 1} из 5`;
  btn.style.display = 'none';

  const { size, img } = levels[currentLevel];
  game.style.gridTemplateColumns = `repeat(${size}, 1fr)`;

  tiles = [...Array(size * size).keys()];
  emptyIndex = tiles.length - 1;

  shuffleByMoves(size, 200);
  render(size, img);

  startMotivation();
  resetIdleTimer();
}

/* ===== ОТРИСОВКА ===== */
function render(size, img) {
  game.innerHTML = '';
  const boardSize = Math.min(window.innerWidth - 40, 320);
  const tileSize = boardSize / size;

  tiles.forEach((tileIndex, i) => {
    const tile = document.createElement('div');
    tile.classList.add('tile');
    tile.style.width = tile.style.height = tileSize + 'px';

    if (tileIndex === tiles.length - 1) {
      tile.classList.add('empty');
    } else {
      const x = (tileIndex % size) * tileSize;
      const y = Math.floor(tileIndex / size) * tileSize;
      tile.style.backgroundImage = `url(${img})`;
      tile.style.backgroundSize = `${boardSize}px ${boardSize}px`;
      tile.style.backgroundPosition = `-${x}px -${y}px`;
    }

    tile.onclick = () => move(i, size, img);
    game.appendChild(tile);
  });
}

/* ===== ХОД ===== */
function move(index, size, img) {
  resetIdleTimer();
  const neighbors = getNeighbors(emptyIndex, size);
  if (!neighbors.includes(index)) return;

  [tiles[index], tiles[emptyIndex]] = [tiles[emptyIndex], tiles[index]];
  emptyIndex = index;

  render(size, img);

  if (checkWin()) {
    stopMotivation();
    showHearts();
    setTimeout(nextLevel, 1300);
  }
}

/* ===== СОСЕДИ ===== */
function getNeighbors(index, size) {
  const row = Math.floor(index / size);
  const col = index % size;
  const n = [];

  if (row > 0) n.push(index - size);
  if (row < size - 1) n.push(index + size);
  if (col > 0) n.push(index - 1);
  if (col < size - 1) n.push(index + 1);

  return n;
}

/* ===== ПРОВЕРКА ===== */
function checkWin() {
  return tiles.every((v, i) => v === i);
}

/* ===== СЛЕД. УРОВЕНЬ ===== */
function nextLevel() {
  game.innerHTML = `<p style="color:white;font-size:18px;">${storyTexts[currentLevel]}</p>`;

  setTimeout(() => {
    currentLevel++;
    if (currentLevel >= levels.length) {
      showSecretTest();
      return;
    }
    btn.innerText = 'Продолжить 💕';
    btn.style.display = 'inline-block';
    btn.onclick = initLevel;
  }, 1500);
}

/* ===== ПЕРЕМЕШИВАНИЕ ===== */
function shuffleByMoves(size, moves) {
  for (let i = 0; i < moves; i++) {
    const neighbors = getNeighbors(emptyIndex, size);
    const rnd = neighbors[Math.floor(Math.random() * neighbors.length)];
    [tiles[emptyIndex], tiles[rnd]] = [tiles[rnd], tiles[emptyIndex]];
    emptyIndex = rnd;
  }
}

/* ===== МОТИВАЦИЯ ===== */
function startMotivation() {
  showMotivation();
  motivationTimer = setInterval(showMotivation, 30000);
}

function stopMotivation() {
  clearInterval(motivationTimer);
}

function showMotivation() {
  const msg = messages[Math.floor(Math.random() * messages.length)];
  motivationEl.classList.remove('show');
  setTimeout(() => {
    motivationEl.innerText = msg;
    motivationEl.classList.add('show');
  }, 300);
}

/* ===== БЕЗДЕЙСТВИЕ ===== */
function resetIdleTimer() {
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => {
    motivationEl.innerText = '💞 Я рядом, попробуй ещё раз';
    motivationEl.classList.add('show');
  }, 20000);
}

/* ===== СЕРДЕЧКИ ===== */
function showHearts() {
  for (let i = 0; i < 20; i++) {
    const heart = document.createElement('div');
    heart.className = 'heart';
    heart.innerText = ['💖','💗','💞','💕'][Math.floor(Math.random()*4)];
    heart.style.left = '50%';
    heart.style.top = '50%';
    heart.style.setProperty('--x', (Math.random()-0.5)*300 + 'px');
    heart.style.setProperty('--y', (Math.random()-0.5)*300 + 'px');
    document.body.appendChild(heart);
    setTimeout(() => heart.remove(), 1500);
  }
}

/* ===== ФИНАЛ ===== */
function showSecretTest() {
  title.innerText = '🔐 Наш секрет';
  game.innerHTML = `<div id="secretText" style="color:white;font-size:16px; line-height:1.5em; text-align:center;"></div>`;
  const container = document.getElementById('secretText');

  const sentences = [
    "💖 Ты справилась с этой игрой, значит справишься со всем!",
    "🌸 Каждый шаг, который ты сделала здесь, — это шаг к твоей силе и свободе.",
    "💞 Я всегда рядом, поддержу и верю в тебя.",
    "🔥 Вместе мы сможем преодолеть любые трудности.",
    "✨ Каждый момент — это победа, и эта игра — доказательство того, что у тебя всё получится.",
    "🌷 Помни: терпение и любовь к себе делают тебя сильнее.",
    "💗 Я горжусь тобой, и мы вместе дойдем до цели!"
  ];

  let index = 0;

  function showNextSentence() {
    if (index < sentences.length) {
      const p = document.createElement('p');
      p.style.opacity = 0;
      p.style.transition = 'opacity 1s';
      p.innerHTML = sentences[index];
      container.appendChild(p);

      setTimeout(() => {
        p.style.opacity = 1;
      }, 100);

      index++;
      setTimeout(showNextSentence, 1500);
    } else {
      // После всех предложений показываем финальную надпись
      setTimeout(showFinalMessage, 1000);
    }
  }

  function showFinalMessage() {
    const finalTitle = document.createElement('h2');
    finalTitle.style.fontSize = '28px';
    finalTitle.style.marginTop = '20px';
    finalTitle.style.color = '#ff4d88';
    finalTitle.style.opacity = 0;
    finalTitle.style.transition = 'opacity 1.5s';
    finalTitle.innerHTML = "Я люблю тебя зайка 💖💖💖💖💖";
    container.appendChild(finalTitle);

    setTimeout(() => {
      finalTitle.style.opacity = 1;
    }, 100);

    const finalSubtitle = document.createElement('p');
    finalSubtitle.style.fontSize = '20px';
    finalSubtitle.style.marginTop = '10px';
    finalSubtitle.style.color = '#ff9acb';
    finalSubtitle.style.opacity = 0;
    finalSubtitle.style.transition = 'opacity 1.5s';
    finalSubtitle.innerHTML = "Твой котик 😘😘😘😘";
    container.appendChild(finalSubtitle);

    setTimeout(() => {
      finalSubtitle.style.opacity = 1;
    }, 1500);
  }

  showNextSentence();
}

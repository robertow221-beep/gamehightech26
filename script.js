const productsList = [
  'imagens/1.jpg','imagens/2.jpg','imagens/3.jpg','imagens/4.jpg',
  'imagens/5.jpg','imagens/6.jpg','imagens/7.jpg','imagens/8.jpg',
  'imagens/9.jpg','imagens/10.jpg','imagens/11.jpg','imagens/12.jpg'
];

const bubblesContainer = document.getElementById('bubbles-container');
const levelEl = document.getElementById('level');
const productsEl = document.getElementById('products');
const goalEl = document.getElementById('goal');
const discountMsg = document.getElementById('discount-msg');
const levelupMsg = document.getElementById('levelup-msg');
const timerEl = document.getElementById('timer');
const gameOverEl = document.getElementById('game-over');
const gameOverMsg = document.getElementById('game-over-msg');
const playAgainBtn = document.getElementById('playAgainBtn');
const visitSiteBtn = document.getElementById('visitSiteBtn');
const addProductBtn = document.getElementById('addProductBtn');
const startBtn = document.getElementById('startBtn');
const visitSiteCouponBtn = document.getElementById('visitSiteCouponBtn');
const continuePlayingBtn = document.getElementById('continuePlayingBtn');
const couponButtons = document.getElementById('coupon-buttons');

let level = 1;
let products = 0;
const maxLevel = 10;
const baseGoal = 10;
const timePerLevel = 30;

let timerInterval = null;
let autoBubbleTimeout = null;
let jogoAtivo = false;
let ultimoAvisoCupom = 0;
const activeBubbles = [];

// Meta aumenta +3 por nível
function getGoal(l) { return baseGoal + ((l - 1) * 3); }

// --- CORREÇÃO AQUI: Chamei updateDiscountMsg() ---
function updateUI(){
  levelEl.textContent = level;
  productsEl.textContent = products;
  goalEl.textContent = getGoal(level);
  updateDiscountMsg(); // << IMPORTANTE: Verifica o cupom a cada atualização
}

function showDiscountMsg(text){
  discountMsg.innerHTML = text;
  discountMsg.classList.add("show");
  setTimeout(()=>{
    discountMsg.classList.remove("show");
  },4000);
}

function updateDiscountMsg(){
  // Só mostra se ainda não mostrou neste nível
  if(level === 3 && ultimoAvisoCupom < 3){ showDiscountMsg('🎉 Ganhou 3% OFF: <strong>MULTIVERSO</strong>'); ultimoAvisoCupom = 3; } 
  else if(level === 5 && ultimoAvisoCupom < 5){ showDiscountMsg('🎉 Ganhou 5% OFF: <strong>MULTIVERSO5</strong>'); ultimoAvisoCupom = 5; } 
  else if(level === 10 && ultimoAvisoCupom < 10){ showDiscountMsg('🎉 Desbloqueou 10% OFF: <strong>MULTIVERSOHIGHTECH</strong>'); ultimoAvisoCupom = 10; }
}

function addBubble(){
  if(!jogoAtivo || gameOverEl.style.display === 'block' || levelupMsg.classList.contains('show')) return;

  const imgSrc = productsList[Math.floor(Math.random()*productsList.length)];
  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  const img = document.createElement('img');
  img.src = imgSrc;
  bubble.appendChild(img);

  const gameContainer = document.getElementById('game-container');
  const cw = gameContainer.offsetWidth, ch = gameContainer.offsetHeight;
  let size = window.innerWidth <= 768 ? Math.min(cw * 0.18, 110) : Math.min(cw * 0.1, 90);

  const initialLeft = Math.random() * (cw - size);
  const initialTop  = Math.random() * (ch - size);

  bubble.style.left = `${initialLeft}px`;
  bubble.style.top = `${initialTop}px`;
  bubble.style.width = `${size}px`;
  bubble.style.height = `${size}px`;

  bubblesContainer.appendChild(bubble);

  // Velocidade aumenta
  const speed = 1.2 + (level * 0.4);
  const angle = Math.random() * Math.PI * 2;
  const dx = Math.cos(angle) * speed;
  const dy = Math.sin(angle) * speed;

  activeBubbles.push({ element: bubble, x: initialLeft, y: initialTop, dx, dy, size });

  bubble.onclick = () => {
    if(levelupMsg.classList.contains('show')) return;

    products++;
    updateUI();
    
    if(products >= getGoal(level)){
      if(level < maxLevel){ 
        level++; 
        products = 0; 
        showLevelUpMsg(); 
      } 
      else endGame(true);
    }
    
    bubble.remove();
    const idx = activeBubbles.findIndex(b => b.element === bubble);
    if(idx > -1) activeBubbles.splice(idx,1);
  };
}

function animateBubbles(){
  const gameContainer = document.getElementById('game-container');
  const cw = gameContainer.offsetWidth, ch = gameContainer.offsetHeight;
  activeBubbles.forEach(b => {
    b.x += b.dx; b.y += b.dy;
    if(b.x + b.size > cw || b.x < 0) b.dx *= -1;
    if(b.y + b.size > ch || b.y < 0) b.dy *= -1;
    b.element.style.left = `${b.x}px`;
    b.element.style.top = `${b.y}px`;
  });

  if(jogoAtivo && gameOverEl.style.display !== 'block' && !levelupMsg.classList.contains('show')) {
    requestAnimationFrame(animateBubbles);
  }
}

function showLevelUpMsg(){
  clearInterval(timerInterval);
  if(autoBubbleTimeout) clearTimeout(autoBubbleTimeout);
  
  levelupMsg.classList.add('show');
  addProductBtn.style.display = 'none';

  if([3,5,10].includes(level)) { 
    couponButtons.style.display = 'flex'; 
  } else { 
    couponButtons.style.display = 'none'; 
    setTimeout(hideCouponButtons, 2000); 
  }
}

function hideCouponButtons(){
  couponButtons.style.display = 'none';
  levelupMsg.classList.remove('show');
  addProductBtn.style.display = 'block';
  
  // Atualiza a UI para mostrar o novo nível e VERIFICAR O CUPOM IMEDIATAMENTE
  updateUI();
  
  startTimer(); 
  startAutoBubbles(); 
  requestAnimationFrame(animateBubbles);
}

function startTimer(){
  clearInterval(timerInterval);
  let timeLeft = timePerLevel;
  timerEl.textContent = `Tempo: ${timeLeft}s`;
  timerEl.classList.remove('warning');
  
  timerInterval = setInterval(()=>{
    timeLeft--;
    timerEl.textContent = `Tempo: ${timeLeft}s`;
    if(timeLeft <= 10) timerEl.classList.add('warning');
    if(timeLeft <= 0){ 
      clearInterval(timerInterval); 
      endGame(false); 
    }
  },1000);
}

function resetTimer(){ startTimer(); }

function startAutoBubbles(){
  if(autoBubbleTimeout) clearTimeout(autoBubbleTimeout);
  const interval = Math.max(500, 2200 - (level * 180));
  const loop = ()=> {
    addBubble();
    if(jogoAtivo && gameOverEl.style.display !== 'block' && !levelupMsg.classList.contains('show'))
      autoBubbleTimeout = setTimeout(loop, interval);
  };
  loop();
}

function startGame(){
  jogoAtivo = true;
  startBtn.style.display = 'none'; 
  addProductBtn.style.display = 'block';
  updateUI();
  startTimer();
  startAutoBubbles();
  requestAnimationFrame(animateBubbles);
}

function endGame(won){
  clearInterval(timerInterval);
  if(autoBubbleTimeout) clearTimeout(autoBubbleTimeout);
  bubblesContainer.innerHTML = '';
  activeBubbles.length = 0;
  jogoAtivo = false;
  addProductBtn.style.display = 'none';

  if(won){
    gameOverMsg.innerHTML = `🎉 PARABÉNS! VOCÊ ZEROU!<br>Nível Final: ${level}<br>Cupom Máximo Liberado!`;
    visitSiteBtn.style.display = 'inline-block';
  } else {
    gameOverMsg.innerHTML = `⏰ TEMPO ESGOTADO!<br>Você chegou no Nível ${level}.`;
    visitSiteBtn.style.display = 'none';
  }
  gameOverEl.style.display = 'block';
}

function resetGame(){
  level = 1; products = 0; ultimoAvisoCupom = 0;
  gameOverEl.style.display = 'none';
  updateUI();
  startGame();
}

addProductBtn.onclick = addBubble;
startBtn.onclick = startGame;
playAgainBtn.onclick = resetGame;
visitSiteBtn.onclick = ()=> window.open('https://hightechtecnologias.lojavirtualnuvem.com.br/', '_blank');
visitSiteCouponBtn.onclick = ()=> window.open('https://hightechtecnologias.lojavirtualnuvem.com.br/', '_blank');
continuePlayingBtn.onclick = hideCouponButtons;

updateUI();
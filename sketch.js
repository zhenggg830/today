// 顏色設定清單
const colors = [
  '#FFB7DD', '#FFB3FF', '#E8CCFF', '#D1BBFF', 
  '#CCEEFF', '#33FFFF', '#FFFFBB', '#CCFF99'
];

const shapes = ['circle', 'star', 'triangle'];

let monsters = [];
let bullets = [];
let particles = []; 

let lastSpawnTime = 0;
let lastFireTime = 0; 

let score = 0;

// 【新增】遊戲時間與狀態變數
let gameDuration = 60; // 總時間 60 秒
let timeRemaining = gameDuration;
let startTime;
let isGameOver = false;

// 砲台位置
let turretX, turretY;
// 【新增】再玩一次按鈕
let restartButton;

function setup() {
  createCanvas(windowWidth, windowHeight);
  angleMode(DEGREES);
  
  // 初始化遊戲
  resetGame();
}

function draw() {
  background(25, 25, 35);
  
  turretX = width / 2;
  turretY = height - 20;
  
  // --- 判斷遊戲是否結束 ---
  if (!isGameOver) {
    // 1. 計算剩餘時間
    let elapsedSeconds = floor((millis() - startTime) / 1000);
    timeRemaining = gameDuration - elapsedSeconds;
    
    // 時間到，觸發遊戲結束
    if (timeRemaining <= 0) {
      timeRemaining = 0;
      isGameOver = true;
      gameOverSetup(); // 顯示再玩一次按鈕
    }
    
    // 2. 每隔 1 秒產生 1 個新怪物
    if (millis() - lastSpawnTime >= 1000) {
      monsters.push(new Monster());
      lastSpawnTime = millis();
    }
    
    // 3. 自動發射功能：每隔 0.3 秒自動發射一顆
    if (millis() - lastFireTime >= 300) {
      fireBullet();
    }
    
    // 4. 更新與顯示怪物
    for (let i = monsters.length - 1; i >= 0; i--) {
      monsters[i].update();
      monsters[i].display();
      
      if (monsters[i].size <= 25) {
        score -= 1; 
        monsters.splice(i, 1);
      }
    }
    
    // 5. 更新與顯示子彈，並進行碰撞偵測
    for (let b = bullets.length - 1; b >= 0; b--) {
      bullets[b].update();
      bullets[b].display();
      
      for (let m = monsters.length - 1; m >= 0; m--) {
        let d = dist(bullets[b].x, bullets[b].y, monsters[m].x, monsters[m].y);
        
        if (d < monsters[m].size / 2) {
          createExplosion(monsters[m].x, monsters[m].y, monsters[m].color, monsters[m].size);
          score += 3; 
          monsters.splice(m, 1);
          bullets.splice(b, 1);
          break; 
        }
      }
      
      if (bullets[b] && (bullets[b].x < 0 || bullets[b].x > width || bullets[b].y < 0 || bullets[b].y > height)) {
        bullets.splice(b, 1);
      }
    }
  } else {
    // 【遊戲結束狀態】怪物、子彈靜止，但繼續繪製牠們作為背景
    for (let monster of monsters) monster.display();
    for (let bullet of bullets) bullet.display();
  }
  
  // 6. 更新與顯示爆炸粒子（結束後仍讓它播完，比較自然）
  for (let i = particles.length - 1; i >= 0; i--) {
    particles[i].update();
    particles[i].display();
    if (particles[i].isDead()) {
      particles.splice(i, 1);
    }
  }
  
  // 7. 繪製小砲台
  drawTurret();
  
  // 8. UI 繪製
  drawScoreboard();    // 左上角得分
  drawTimer();         // 正上方倒計時
  
  if (isGameOver) {
    drawGameOverScreen(); // 顯示正中央大得分
  }
}

// 點擊滑鼠發射
function mousePressed() {
  if (!isGameOver && millis() - lastFireTime >= 300) {
    fireBullet();
  }
}

function fireBullet() {
  let angle = atan2(mouseY - turretY, mouseX - turretX);
  bullets.push(new Bullet(turretX, turretY, angle));
  lastFireTime = millis(); 
}

function createExplosion(x, y, color, size) {
  let particleCount = int(random(10, 20)); 
  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle(x, y, color, size));
  }
}

function drawTurret() {
  push();
  translate(turretX, turretY);
  let angle = atan2(mouseY - turretY, mouseX - turretX);
  
  push();
  rotate(angle);
  fill(100, 200, 100);
  rect(0, -6, 40, 12, 3); 
  pop();
  
  fill(40, 150, 40);
  rectMode(CENTER);
  rect(0, 0, 50, 30, 5);
  fill(20, 100, 20);
  ellipse(0, 0, 25, 25);
  pop();
}

function drawScoreboard() {
  push();
  fill(0, 0, 0, 100);
  noStroke();
  rect(15, 15, 160, 45, 8);
  
  fill(255); 
  textSize(22);
  textAlign(LEFT, CENTER);
  textStyle(BOLD);
  text("Score: " + score, 30, 38);
  pop();
}

// 【新增】繪製正上方倒計時
function drawTimer() {
  push();
  // 建立上方中央的半透明黑底
  fill(0, 0, 0, 100);
  noStroke();
  rectMode(CENTER);
  rect(width / 2, 37, 180, 45, 8);
  
  // 根據剩餘時間改變顏色，最後10秒變紅色警告
  if (timeRemaining <= 10) {
    fill('#FF5555');
  } else {
    fill('#33FFFF'); // 帥氣的科技藍
  }
  
  textSize(24);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  text("TIME: " + timeRemaining + "s", width / 2, 37);
  pop();
}

// 【新增】繪製遊戲結束的巨大得分面板
function drawGameOverScreen() {
  push();
  // 畫面微黑調暗效果
  fill(0, 0, 0, 150);
  rect(0, 0, width, height);
  
  // 得分彈窗底色
  fill(30, 30, 45, 230);
  stroke(255, 255, 255, 50);
  strokeWeight(2);
  rectMode(CENTER);
  rect(width / 2, height / 2 - 30, 450, 250, 15);
  
  // GAME OVER 字樣
  noStroke();
  fill('#FFB3FF');
  textSize(32);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  text("TIME'S UP!", width / 2, height / 2 - 100);
  
  // 放大版最終得分
  fill('#FFFFBB');
  textSize(56);
  text("SCORE: " + score, width / 2, height / 2 - 30);
  pop();
}

// 【新增】觸發遊戲結束，顯示 p5.dom 按鈕
function gameOverSetup() {
  restartButton = createButton('PLAY AGAIN');
  // 設定按鈕位置在巨大分數下方
  restartButton.position(width / 2 - 75, height / 2 + 40);
  restartButton.size(150, 45);
  
  // 使用 CSS 美化按鈕外觀
  restartButton.style('background-color', '#CCFF99');
  restartButton.style('color', '#232323');
  restartButton.style('font-size', '18px');
  restartButton.style('font-weight', 'bold');
  restartButton.style('border', 'none');
  restartButton.style('border-radius', '8px');
  restartButton.style('cursor', 'pointer');
  restartButton.style('box-shadow', '0px 4px 10px rgba(0,0,0,0.3)');
  
  // 點擊後執行重設
  restartButton.mousePressed(resetGame);
}

// 【新增】重設遊戲所有狀態的函式
function resetGame() {
  // 如果按鈕存在，重設時就把它移除
  if (restartButton) {
    restartButton.remove();
  }
  
  // 清空陣列
  monsters = [];
  bullets = [];
  particles = [];
  
  // 分數與時間重算
  score = 0;
  timeRemaining = gameDuration;
  startTime = millis();
  isGameOver = false;
  
  // 重新補滿開局 20 隻怪物
  for (let i = 0; i < 20; i++) {
    monsters.push(new Monster());
  }
  
  lastSpawnTime = millis();
  lastFireTime = millis();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  // 如果在遊戲結束畫面調整視窗，同步更新按鈕居中位置
  if (isGameOver && restartButton) {
    restartButton.position(width / 2 - 75, height / 2 + 40);
  }
}

// --- 以下為不變的 子彈、粒子、怪物 類別 ---
class Bullet {
  constructor(x, y, angle) {
    this.x = x;
    this.y = y;
    this.angle = angle;
    this.speed = 10; 
    this.r = 6;      
  }
  update() {
    this.x += this.speed * cos(this.angle);
    this.y += this.speed * sin(this.angle);
  }
  display() {
    push();
    noStroke();
    fill('#FFFF00'); 
    ellipse(this.x, this.y, this.r * 2);
    fill(255);
    ellipse(this.x, this.y, this.r);
    pop();
  }
}

class Particle {
  constructor(x, y, color, monsterSize) {
    this.x = x;
    this.y = y;
    this.color = color;
    let angle = random(360);
    let speed = random(1, 4);
    this.vx = speed * cos(angle);
    this.vy = speed * sin(angle);
    this.size = random(2, max(4, monsterSize * 0.12)); 
    this.alpha = 255; 
    this.fadeSpeed = random(5, 10); 
  }
  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += 0.15; 
    this.alpha -= this.fadeSpeed; 
  }
  display() {
    push();
    noStroke();
    let c = color(this.color);
    c.setAlpha(this.alpha); 
    fill(c);
    ellipse(this.x, this.y, this.size);
    pop();
  }
  isDead() { return this.alpha <= 0; }
}

class Monster {
  constructor() {
    this.x = random(width);
    this.y = random(height * 0.5); 
    this.size = random(90, 140);   
    this.color = random(colors);
    this.shapeType = random(shapes);
    this.vx = random([-1, 1]) * random(0.2, 1.2);
    this.vy = random([-1, 1]) * random(0.2, 1.2);
    this.shrinkSpeed = random(0.1, 0.18); 
  }
  update() {
    this.x += this.vx;
    this.y += this.vy;
    if (this.size > 25) { this.size -= this.shrinkSpeed; }
    if (this.x < this.size/2 || this.x > width - this.size/2) this.vx *= -1;
    if (this.y < this.size/2 || this.y > height - this.size/2) this.vy *= -1;
  }
  display() {
    push();
    translate(this.x, this.y);
    noStroke();
    fill(this.color);
    
    if (this.shapeType === 'circle') {
      beginShape();
      for (let i = 0; i < 360; i += 5) {
        let wave = sin(i * 8) * (this.size * 0.05);
        let r = (this.size / 2) + wave;
        vertex(r * cos(i), r * sin(i));
      }
      endShape(CLOSE);
    } else if (this.shapeType === 'star') {
      beginShape();
      let angleStep = 360 / 5;
      for (let i = 0; i < 360; i += angleStep) {
        let x1 = (this.size * 0.6) * cos(i - 90);
        let y1 = (this.size * 0.6) * sin(i - 90);
        vertex(x1, y1);
        let x2 = (this.size * 0.25) * cos(i - 90 + angleStep / 2);
        let y2 = (this.size * 0.25) * sin(i - 90 + angleStep / 2);
        vertex(x2, y2);
      }
      endShape(CLOSE);
    } else if (this.shapeType === 'triangle') {
      beginShape();
      for (let i = 0; i < 360; i += 120) {
        let x = (this.size * 0.6) * cos(i - 90);
        let y = (this.size * 0.6) * sin(i - 90);
        vertex(x, y);
      }
      endShape(CLOSE);
    }
    
    let angle = atan2(mouseY - this.y, mouseX - this.x);
    let eyeOffset = this.size * 0.18; 
    let eyeSize = this.size * 0.22;  
    let pupilSize = eyeSize * 0.5;   
    let pupilDist = eyeSize * 0.2;   
    
    push();
    translate(-eyeOffset, -this.size * 0.02);
    fill(255);
    ellipse(0, 0, eyeSize, eyeSize);
    rotate(angle);
    fill(0);
    ellipse(pupilDist, 0, pupilSize, pupilSize);
    pop();
    
    push();
    translate(eyeOffset, -this.size * 0.02);
    fill(255);
    ellipse(0, 0, eyeSize, eyeSize);
    rotate(angle);
    fill(0);
    ellipse(pupilDist, 0, pupilSize, pupilSize);
    pop();
    
    noFill();
    stroke(0);
    strokeWeight(this.size * 0.04);
    strokeCap(ROUND);
    arc(0, this.size * 0.12, this.size * 0.35, this.size * 0.25, 10, 170);
    pop();
  }
}
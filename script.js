/* ==========================================================================
   KAWAII CAT RUN - COMPLETE ENGINE
   ========================================================================== */

// --- Web Audio Sound Generator (No external files required) ---
class SoundController {
  constructor() {
    this.ctx = null;
    this.initialized = false;
  }

  init() {
    if (!this.initialized) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.initialized = true;
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  playJump() {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(320, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(
      700,
      this.ctx.currentTime + 0.18,
    );
    gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.18);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.18);
  }

  playCoin() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(987.77, now); // B5
    osc.frequency.setValueAtTime(1318.51, now + 0.08); // E6
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.25);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(now + 0.25);
  }

  playPowerup() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(400, now);
    osc.frequency.exponentialRampToValueAtTime(1200, now + 0.35);
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.35);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(now + 0.35);
  }

  playGameOver() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(350, now);
    osc.frequency.linearRampToValueAtTime(120, now + 0.5);
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.5);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(now + 0.5);
  }

  playClick() {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(600, this.ctx.currentTime);
    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.05);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.05);
  }
}

const audio = new SoundController();

// --- Particle System ---
class Particle {
  constructor(x, y, type = "star", color = "#ff77a9") {
    this.x = x;
    this.y = y;
    this.type = type;
    this.color = color;
    this.size = Math.random() * 8 + 4;
    this.vx = (Math.random() - 0.5) * 6;
    this.vy = (Math.random() - 0.7) * 6;
    this.life = 1.0;
    this.decay = Math.random() * 0.03 + 0.02;
    this.rotation = Math.random() * Math.PI * 2;
  }

  update(dt) {
    this.x += this.vx * dt * 60;
    this.y += this.vy * dt * 60;
    this.life -= this.decay * dt * 60;
    this.rotation += 0.05;
  }

  draw(ctx) {
    if (this.life <= 0) return;
    ctx.save();
    ctx.globalAlpha = Math.max(0, this.life);
    ctx.fillStyle = this.color;
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);

    if (this.type === "heart") {
      const s = this.size * 0.5;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.3);
      ctx.bezierCurveTo(-s, -s * 0.6, -s * 1.4, s * 0.4, 0, s * 1.4);
      ctx.bezierCurveTo(s * 1.4, s * 0.4, s, -s * 0.6, 0, s * 0.3);
      ctx.fill();
    } else {
      // Sparkle / Star shape
      ctx.beginPath();
      ctx.arc(0, 0, this.size * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

// --- Player Character ---
class Player {
  constructor(canvasHeight, groundHeight) {
    this.canvasHeight = canvasHeight;
    this.groundHeight = groundHeight;
    this.width = 54;
    this.height = 46;
    this.x = 120;
    this.y = this.canvasHeight - this.groundHeight - this.height;
    this.vy = 0;
    this.gravity = 1700;
    this.jumpForce = -620;
    this.doubleJumpForce = -520;
    this.isGrounded = true;
    this.jumpCount = 0;
    this.runAnimTimer = 0;

    // Power-up States
    this.hasShield = false;
    this.boostTimer = 0;
    this.magnetTimer = 0;
  }

  reset() {
    this.y = this.canvasHeight - this.groundHeight - this.height;
    this.vy = 0;
    this.isGrounded = true;
    this.jumpCount = 0;
    this.hasShield = false;
    this.boostTimer = 0;
    this.magnetTimer = 0;
  }

  jump() {
    if (this.isGrounded) {
      this.vy = this.jumpForce;
      this.isGrounded = false;
      this.jumpCount = 1;
      audio.playJump();
      return true;
    } else if (this.jumpCount === 1) {
      this.vy = this.doubleJumpForce;
      this.jumpCount = 2;
      audio.playJump();
      return true;
    }
    return false;
  }

  update(dt, particles) {
    // Apply powerup durations
    if (this.boostTimer > 0) this.boostTimer -= dt;
    if (this.magnetTimer > 0) this.magnetTimer -= dt;

    // Vertical Physics
    this.vy += this.gravity * dt;
    this.y += this.vy * dt;

    const groundY = this.canvasHeight - this.groundHeight - this.height;
    if (this.y >= groundY) {
      this.y = groundY;
      this.vy = 0;
      this.isGrounded = true;
      this.jumpCount = 0;
    }

    this.runAnimTimer += dt * (this.boostTimer > 0 ? 18 : 12);

    // Boost & shield particles
    if (this.boostTimer > 0 && Math.random() < 0.3) {
      particles.push(
        new Particle(this.x, this.y + this.height * 0.5, "star", "#feca57"),
      );
    }
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);

    const legBob = this.isGrounded ? Math.sin(this.runAnimTimer) * 3 : -2;

    // Heart Shield Aura
    if (this.hasShield) {
      ctx.strokeStyle = "#ff77a9";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(this.width / 2, this.height / 2, 34, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Body (White oval)
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#59405c";
    ctx.lineWidth = 3;

    // Tail
    ctx.beginPath();
    ctx.arc(-4, this.height - 12 + legBob, 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fill();

    // Feet / Paws
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(
      12,
      this.height - 2 + (this.isGrounded ? legBob : 0),
      6,
      0,
      Math.PI * 2,
    );
    ctx.arc(
      36,
      this.height - 2 - (this.isGrounded ? legBob : 0),
      6,
      0,
      Math.PI * 2,
    );
    ctx.stroke();
    ctx.fill();

    // Main Head/Body combined kawaii bean shape
    ctx.beginPath();
    ctx.roundRect(0, 0, this.width, this.height - 6, 18);
    ctx.stroke();
    ctx.fill();

    // Ears
    ctx.beginPath();
    ctx.moveTo(8, 2);
    ctx.lineTo(16, -12);
    ctx.lineTo(24, 0);
    ctx.moveTo(32, 0);
    ctx.lineTo(40, -12);
    ctx.lineTo(48, 2);
    ctx.stroke();
    ctx.fill();

    // Inner Ears (Pastel Pink)
    ctx.fillStyle = "#ffd1dc";
    ctx.beginPath();
    ctx.moveTo(11, 0);
    ctx.lineTo(16, -8);
    ctx.lineTo(21, 0);
    ctx.moveTo(35, 0);
    ctx.lineTo(40, -8);
    ctx.lineTo(45, 0);
    ctx.fill();

    // Eyes
    ctx.fillStyle = "#59405c";
    ctx.beginPath();
    ctx.arc(34, 18, 3.5, 0, Math.PI * 2);
    ctx.arc(48, 18, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Eye sparkles
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(33, 17, 1.2, 0, Math.PI * 2);
    ctx.arc(47, 17, 1.2, 0, Math.PI * 2);
    ctx.fill();

    // Nose
    ctx.fillStyle = "#ff9bbd";
    ctx.beginPath();
    ctx.arc(41, 23, 2, 0, Math.PI * 2);
    ctx.fill();

    // Kawaii Whiskers
    ctx.strokeStyle = "#59405c";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    // Left
    ctx.moveTo(28, 20);
    ctx.lineTo(22, 19);
    ctx.moveTo(28, 23);
    ctx.lineTo(21, 24);
    // Right
    ctx.moveTo(51, 20);
    ctx.lineTo(57, 19);
    ctx.moveTo(51, 23);
    ctx.lineTo(58, 24);
    ctx.stroke();

    // Cute Pink Ribbon/Bow (Front Ear base)
    ctx.fillStyle = "#ff477e";
    ctx.beginPath();
    ctx.arc(14, 2, 5, 0, Math.PI * 2);
    ctx.arc(6, 2, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ff77a9";
    ctx.beginPath();
    ctx.arc(10, 2, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  getBounds() {
    // Generous bounding box for fair collision
    return {
      x: this.x + 4,
      y: this.y + 4,
      width: this.width - 8,
      height: this.height - 6,
    };
  }
}

// --- Obstacles ---
class Obstacle {
  constructor(x, groundY, type) {
    this.x = x;
    this.type = type; // 'block', 'star', 'bush', 'gift'
    this.markedForRemoval = false;

    if (type === "bush") {
      this.width = 44;
      this.height = 36;
    } else if (type === "star") {
      this.width = 38;
      this.height = 38;
    } else if (type === "gift") {
      this.width = 40;
      this.height = 42;
    } else {
      // 'block'
      this.width = 46;
      this.height = 50;
    }
    this.y = groundY - this.height;
  }

  update(speed, dt) {
    this.x -= speed * dt;
    if (this.x + this.width < -50) {
      this.markedForRemoval = true;
    }
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);

    if (this.type === "bush") {
      ctx.fillStyle = "#a8e6cf";
      ctx.strokeStyle = "#59405c";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(14, 22, 14, 0, Math.PI * 2);
      ctx.arc(30, 22, 14, 0, Math.PI * 2);
      ctx.arc(22, 14, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Flower in bush
      ctx.fillStyle = "#ff8b94";
      ctx.beginPath();
      ctx.arc(22, 14, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.type === "star") {
      ctx.fillStyle = "#ffd3b6";
      ctx.strokeStyle = "#e84393";
      ctx.lineWidth = 3;
      ctx.beginPath();
      // Cute spiky obstacle
      for (let i = 0; i < 5; i++) {
        ctx.lineTo(
          Math.cos(((18 + i * 72) * Math.PI) / 180) * 18 + 19,
          -Math.sin(((18 + i * 72) * Math.PI) / 180) * 18 + 19,
        );
        ctx.lineTo(
          Math.cos(((54 + i * 72) * Math.PI) / 180) * 9 + 19,
          -Math.sin(((54 + i * 72) * Math.PI) / 180) * 9 + 19,
        );
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (this.type === "gift") {
      ctx.fillStyle = "#ffaaa5";
      ctx.strokeStyle = "#59405c";
      ctx.lineWidth = 2.5;
      ctx.fillRect(0, 10, this.width, this.height - 10);
      ctx.strokeRect(0, 10, this.width, this.height - 10);
      // Ribbon
      ctx.fillStyle = "#ffffba";
      ctx.fillRect(this.width / 2 - 4, 10, 8, this.height - 10);
      ctx.beginPath();
      ctx.arc(this.width / 2 - 4, 8, 5, 0, Math.PI * 2);
      ctx.arc(this.width / 2 + 4, 8, 5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Pastel Pink Block
      ctx.fillStyle = "#ffb3ba";
      ctx.strokeStyle = "#59405c";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(0, 0, this.width, this.height, 8);
      ctx.fill();
      ctx.stroke();

      // Cross ribbon pattern
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(this.width / 2, this.height / 2, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  getBounds() {
    return {
      x: this.x + 4,
      y: this.y + 4,
      width: this.width - 8,
      height: this.height - 4,
    };
  }
}

// --- Collectible Coins ---
class Coin {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = 12;
    this.animTimer = Math.random() * Math.PI * 2;
    this.markedForRemoval = false;
  }

  update(speed, dt, player) {
    this.x -= speed * dt;
    this.animTimer += dt * 6;

    // Magnet powerup attraction
    if (player.magnetTimer > 0) {
      const dx = player.x + player.width / 2 - this.x;
      const dy = player.y + player.height / 2 - this.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 220) {
        this.x += (dx / dist) * 450 * dt;
        this.y += (dy / dist) * 450 * dt;
      }
    }

    if (this.x < -30) this.markedForRemoval = true;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    const scaleX = Math.cos(this.animTimer);

    ctx.scale(scaleX, 1);
    ctx.fillStyle = "#feca57";
    ctx.strokeStyle = "#ff9f43";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner star sparkle
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  getBounds() {
    return {
      x: this.x - this.radius,
      y: this.y - this.radius,
      width: this.radius * 2,
      height: this.radius * 2,
    };
  }
}

// --- Collectible Power-ups ---
class PowerUp {
  constructor(x, y, type) {
    this.x = x;
    this.y = y;
    this.type = type; // 'shield', 'star', 'magnet'
    this.radius = 16;
    this.animTimer = 0;
    this.markedForRemoval = false;
  }

  update(speed, dt) {
    this.x -= speed * dt;
    this.animTimer += dt * 4;
    if (this.x < -40) this.markedForRemoval = true;
  }

  draw(ctx) {
    ctx.save();
    const bob = Math.sin(this.animTimer) * 5;
    ctx.translate(this.x, this.y + bob);

    // Glowing circle
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#ff77a9";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Item Icon
    ctx.font = "16px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (this.type === "shield") ctx.fillText("💖", 0, 1);
    else if (this.type === "star") ctx.fillText("⭐", 0, 1);
    else if (this.type === "magnet") ctx.fillText("🧲", 0, 1);

    ctx.restore();
  }

  getBounds() {
    return {
      x: this.x - this.radius,
      y: this.y - this.radius,
      width: this.radius * 2,
      height: this.radius * 2,
    };
  }
}

// --- Parallax Background & Scenery ---
class ParallaxBackground {
  constructor(width, height, groundHeight) {
    this.width = width;
    this.height = height;
    this.groundHeight = groundHeight;
    this.clouds = [
      { x: 50, y: 60, scale: 1.2 },
      { x: 300, y: 110, scale: 0.8 },
      { x: 620, y: 45, scale: 1.0 },
      { x: 850, y: 95, scale: 0.9 },
    ];
    this.hillsOffset = 0;
    this.decorOffset = 0;
  }

  update(speed, dt) {
    // Cloud scroll (Slow)
    for (let cloud of this.clouds) {
      cloud.x -= speed * 0.15 * dt;
      if (cloud.x < -120) cloud.x = this.width + Math.random() * 50;
    }
    // Distant hills scroll (Medium)
    this.hillsOffset = (this.hillsOffset + speed * 0.35 * dt) % 240;
    // Ground decor scroll (Full speed)
    this.decorOffset = (this.decorOffset + speed * dt) % 80;
  }

  draw(ctx) {
    // Sky Gradient
    const sky = ctx.createLinearGradient(0, 0, 0, this.height);
    sky.addColorStop(0, "#e0c3fc");
    sky.addColorStop(0.6, "#8ec5fc");
    sky.addColorStop(1, "#ffebf0");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, this.width, this.height);

    // Cute Background Clouds
    ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
    for (let c of this.clouds) {
      this.drawCloud(ctx, c.x, c.y, c.scale);
    }

    // Distant Pastel Hills
    ctx.fillStyle = "#d4bbf5";
    for (let x = -240; x < this.width + 240; x += 240) {
      ctx.beginPath();
      ctx.arc(
        x - this.hillsOffset + 120,
        this.height - this.groundHeight + 40,
        140,
        Math.PI,
        0,
      );
      ctx.fill();
    }

    // Near Grass Ground
    ctx.fillStyle = "#ffccd5";
    ctx.fillRect(
      0,
      this.height - this.groundHeight,
      this.width,
      this.groundHeight,
    );

    // Ground Edge Line
    ctx.strokeStyle = "#ff9ebb";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, this.height - this.groundHeight);
    ctx.lineTo(this.width, this.height - this.groundHeight);
    ctx.stroke();

    // Ground Kawaii Dots/Flowers
    ctx.fillStyle = "#ffffff";
    for (let x = -80; x < this.width + 80; x += 80) {
      ctx.beginPath();
      ctx.arc(
        x - this.decorOffset + 40,
        this.height - this.groundHeight + 20,
        4,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  }

  drawCloud(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.arc(18, -10, 22, 0, Math.PI * 2);
    ctx.arc(38, 0, 18, 0, Math.PI * 2);
    ctx.arc(20, 10, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// --- Main Game Master ---
class Game {
  constructor() {
    this.canvas = document.getElementById("gameCanvas");
    this.ctx = this.canvas.getContext("2d");

    // Display Canvas Dimensions
    this.width = 960;
    this.height = 540;
    this.groundHeight = 90;

    // Game Variables
    this.baseSpeed = 320;
    this.currentSpeed = this.baseSpeed;
    this.score = 0;
    this.coins = 0;
    this.highScore = parseInt(
      localStorage.getItem("kawaii_cat_high") || "0",
      10,
    );

    this.state = "START"; // START, RUNNING, PAUSED, GAMEOVER
    this.lastTime = 0;

    // Spawning timers
    this.obstacleSpawnTimer = 1.8;
    this.coinPatternTimer = 2.5;
    this.powerupSpawnTimer = 10.0;

    // Engines
    this.bg = new ParallaxBackground(
      this.width,
      this.height,
      this.groundHeight,
    );
    this.player = new Player(this.height, this.groundHeight);
    this.obstacles = [];
    this.coinsList = [];
    this.powerups = [];
    this.particles = [];

    // UI Elements
    this.uiStart = document.getElementById("screen-start");
    this.uiPause = document.getElementById("screen-pause");
    this.uiGameOver = document.getElementById("screen-gameover");
    this.uiHud = document.getElementById("hud");
    this.scoreDisplay = document.getElementById("score-display");
    this.coinDisplay = document.getElementById("coin-display");
    this.hudHighDisplay = document.getElementById("hud-high-display");
    this.finalScore = document.getElementById("final-score");
    this.finalCoins = document.getElementById("final-coins");
    this.finalBest = document.getElementById("final-best");
    this.powerupStatus = document.getElementById("powerup-status");

    this.bindEvents();
    this.updateHUD();

    // Start loop
    requestAnimationFrame(this.loop.bind(this));
  }

  bindEvents() {
    // Keyboard inputs
    window.addEventListener("keydown", (e) => {
      if (e.code === "Space" || e.key === "ArrowUp") {
        e.preventDefault();
        this.handleJump();
      } else if (e.code === "KeyP") {
        this.togglePause();
      } else if (e.code === "KeyR" && this.state === "GAMEOVER") {
        this.startNewGame();
      }
    });

    // Touch / Mouse jump on game container
    const container = document.getElementById("game-container");
    container.addEventListener("pointerdown", (e) => {
      if (e.target.tagName === "BUTTON" || e.target.closest("button")) return;
      if (this.state === "RUNNING") {
        this.handleJump();
      }
    });

    // UI Buttons
    document.getElementById("btn-start").addEventListener("click", () => {
      audio.init();
      audio.playClick();
      this.startNewGame();
    });

    document
      .getElementById("btn-pause-toggle")
      .addEventListener("click", () => {
        audio.playClick();
        this.togglePause();
      });

    document.getElementById("btn-resume").addEventListener("click", () => {
      audio.playClick();
      this.togglePause();
    });

    document
      .getElementById("btn-restart-pause")
      .addEventListener("click", () => {
        audio.playClick();
        this.startNewGame();
      });

    document.getElementById("btn-play-again").addEventListener("click", () => {
      audio.playClick();
      this.startNewGame();
    });

    document.getElementById("btn-main-menu").addEventListener("click", () => {
      audio.playClick();
      this.showMainMenu();
    });
  }

  handleJump() {
    if (this.state === "RUNNING") {
      const jumped = this.player.jump();
      if (jumped) {
        // Jump dust/sparkle particles
        for (let i = 0; i < 4; i++) {
          this.particles.push(
            new Particle(
              this.player.x + 10,
              this.player.y + this.player.height,
              "star",
              "#ffffff",
            ),
          );
        }
      }
    }
  }

  startNewGame() {
    this.score = 0;
    this.coins = 0;
    this.currentSpeed = this.baseSpeed;
    this.obstacles = [];
    this.coinsList = [];
    this.powerups = [];
    this.particles = [];
    this.player.reset();

    this.obstacleSpawnTimer = 1.8;
    this.coinPatternTimer = 2.0;
    this.powerupSpawnTimer = 12.0;

    this.uiStart.classList.add("hidden");
    this.uiPause.classList.add("hidden");
    this.uiGameOver.classList.add("hidden");
    this.uiHud.classList.remove("hidden");

    this.state = "RUNNING";
  }

  showMainMenu() {
    this.state = "START";
    this.uiGameOver.classList.add("hidden");
    this.uiPause.classList.add("hidden");
    this.uiHud.classList.add("hidden");
    this.uiStart.classList.remove("hidden");
  }

  togglePause() {
    if (this.state === "RUNNING") {
      this.state = "PAUSED";
      this.uiPause.classList.remove("hidden");
    } else if (this.state === "PAUSED") {
      this.state = "RUNNING";
      this.uiPause.classList.add("hidden");
    }
  }

  triggerGameOver() {
    this.state = "GAMEOVER";
    audio.playGameOver();

    if (this.score > this.highScore) {
      this.highScore = Math.floor(this.score);
      localStorage.setItem("kawaii_cat_high", this.highScore.toString());
    }

    this.finalScore.textContent = Math.floor(this.score);
    this.finalCoins.textContent = this.coins;
    this.finalBest.textContent = this.highScore;

    this.uiGameOver.classList.remove("hidden");
  }

  spawnObstaclePattern() {
    const types = ["bush", "star", "gift", "block"];
    const type = types[Math.floor(Math.random() * types.length)];
    const groundY = this.height - this.groundHeight;
    this.obstacles.push(new Obstacle(this.width + 30, groundY, type));
  }

  spawnCoinGroup() {
    const groundY = this.height - this.groundHeight;
    const formations = ["line", "arc", "high-line"];
    const form = formations[Math.floor(Math.random() * formations.length)];
    const startX = this.width + 40;

    if (form === "line") {
      for (let i = 0; i < 4; i++) {
        this.coinsList.push(new Coin(startX + i * 36, groundY - 35));
      }
    } else if (form === "high-line") {
      for (let i = 0; i < 4; i++) {
        this.coinsList.push(new Coin(startX + i * 36, groundY - 95));
      }
    } else if (form === "arc") {
      for (let i = 0; i < 5; i++) {
        const angle = (i / 4) * Math.PI;
        const offsetY = Math.sin(angle) * 65;
        this.coinsList.push(new Coin(startX + i * 32, groundY - 35 - offsetY));
      }
    }
  }

  spawnPowerUp() {
    const types = ["shield", "star", "magnet"];
    const type = types[Math.floor(Math.random() * types.length)];
    const groundY = this.height - this.groundHeight;
    this.powerups.push(new PowerUp(this.width + 40, groundY - 75, type));
  }

  // AABB Collision Detection Helper
  rectsIntersect(r1, r2) {
    return !(
      r2.x > r1.x + r1.width ||
      r2.x + r2.width < r1.x ||
      r2.y > r1.y + r1.height ||
      r2.y + r2.height < r1.y
    );
  }

  update(dt) {
    if (this.state !== "RUNNING") return;

    // Difficulty curve: gradually scale speed and score multiplier
    const speedMultiplier = this.player.boostTimer > 0 ? 1.45 : 1.0;
    this.currentSpeed =
      (this.baseSpeed + Math.min(this.score * 0.15, 260)) * speedMultiplier;

    // Score accumulation
    this.score += (this.player.boostTimer > 0 ? 25 : 10) * dt;

    // Background & Player Update
    this.bg.update(this.currentSpeed, dt);
    this.player.update(dt, this.particles);

    // Particle update
    for (let i = this.particles.length - 1; i >= 0; i--) {
      this.particles[i].update(dt);
      if (this.particles[i].life <= 0) this.particles.splice(i, 1);
    }

    // Spawn loops
    this.obstacleSpawnTimer -= dt;
    if (this.obstacleSpawnTimer <= 0) {
      this.spawnObstaclePattern();
      // Adjust next obstacle spawn cadence fairly
      this.obstacleSpawnTimer =
        1.3 + Math.random() * 1.5 - Math.min(this.score * 0.0008, 0.5);
    }

    this.coinPatternTimer -= dt;
    if (this.coinPatternTimer <= 0) {
      this.spawnCoinGroup();
      this.coinPatternTimer = 2.5 + Math.random() * 2.0;
    }

    this.powerupSpawnTimer -= dt;
    if (this.powerupSpawnTimer <= 0) {
      this.spawnPowerUp();
      this.powerupSpawnTimer = 14.0 + Math.random() * 8.0;
    }

    // Obstacles Lifecycle & Collision
    const pBounds = this.player.getBounds();
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obs = this.obstacles[i];
      obs.update(this.currentSpeed, dt);

      if (this.rectsIntersect(pBounds, obs.getBounds())) {
        if (this.player.hasShield) {
          // Heart shield absorbs the hit
          this.player.hasShield = false;
          obs.markedForRemoval = true;
          for (let p = 0; p < 10; p++) {
            this.particles.push(
              new Particle(
                obs.x + obs.width / 2,
                obs.y + obs.height / 2,
                "heart",
                "#ff77a9",
              ),
            );
          }
          audio.playPowerup();
        } else {
          this.triggerGameOver();
          return;
        }
      }

      if (obs.markedForRemoval) {
        this.obstacles.splice(i, 1);
      }
    }

    // Coins Lifecycle & Collision
    for (let i = this.coinsList.length - 1; i >= 0; i--) {
      const coin = this.coinsList[i];
      coin.update(this.currentSpeed, dt, this.player);

      if (this.rectsIntersect(pBounds, coin.getBounds())) {
        this.coins += 1;
        this.score += 50;
        audio.playCoin();
        for (let p = 0; p < 5; p++) {
          this.particles.push(new Particle(coin.x, coin.y, "star", "#feca57"));
        }
        coin.markedForRemoval = true;
      }

      if (coin.markedForRemoval) {
        this.coinsList.splice(i, 1);
      }
    }

    // Power-ups Lifecycle & Collision
    for (let i = this.powerups.length - 1; i >= 0; i--) {
      const pu = this.powerups[i];
      pu.update(this.currentSpeed, dt);

      if (this.rectsIntersect(pBounds, pu.getBounds())) {
        audio.playPowerup();
        if (pu.type === "shield") this.player.hasShield = true;
        if (pu.type === "star") this.player.boostTimer = 6.0;
        if (pu.type === "magnet") this.player.magnetTimer = 8.0;

        for (let p = 0; p < 8; p++) {
          this.particles.push(new Particle(pu.x, pu.y, "heart", "#ff9bbd"));
        }
        pu.markedForRemoval = true;
      }

      if (pu.markedForRemoval) {
        this.powerups.splice(i, 1);
      }
    }

    this.updateHUD();
  }

  updateHUD() {
    this.scoreDisplay.textContent = Math.floor(this.score);
    this.coinDisplay.textContent = `🪙 ${this.coins}`;
    this.hudHighDisplay.textContent = this.highScore;

    // Active power-up indicators
    let statusHtml = "";
    if (this.player.hasShield)
      statusHtml += `<div class="powerup-tag">💖 SHIELD</div>`;
    if (this.player.boostTimer > 0)
      statusHtml += `<div class="powerup-tag">⭐ BOOST ${Math.ceil(this.player.boostTimer)}s</div>`;
    if (this.player.magnetTimer > 0)
      statusHtml += `<div class="powerup-tag">🧲 MAGNET ${Math.ceil(this.player.magnetTimer)}s</div>`;
    this.powerupStatus.innerHTML = statusHtml;
  }

  draw() {
    this.ctx.clearRect(0, 0, this.width, this.height);

    // Parallax World
    this.bg.draw(this.ctx);

    // Collectibles & Obstacles
    for (let coin of this.coinsList) coin.draw(this.ctx);
    for (let pu of this.powerups) pu.draw(this.ctx);
    for (let obs of this.obstacles) obs.draw(this.ctx);

    // Player
    this.player.draw(this.ctx);

    // Particles Overlay
    for (let particle of this.particles) particle.draw(this.ctx);
  }

  loop(timestamp) {
    if (!this.lastTime) this.lastTime = timestamp;
    const dt = Math.min((timestamp - this.lastTime) / 1000, 0.1); // Cap delta time to prevent tunneling
    this.lastTime = timestamp;

    this.update(dt);
    this.draw();

    requestAnimationFrame(this.loop.bind(this));
  }
}

// Instantiate game on load
window.addEventListener("DOMContentLoaded", () => {
  new Game();
});

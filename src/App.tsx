import { useEffect, useRef, useState, useCallback } from 'react';

// Sound effects using Web Audio API
class SoundManager {
  private ctx: AudioContext | null = null;

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }

  playShoot() {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.frequency.setValueAtTime(880, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(110, this.ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.1);
  }

  playExplosion() {
    if (!this.ctx) return;
    const bufferSize = this.ctx.sampleRate * 0.2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const source = this.ctx.createBufferSource();
    const gain = this.ctx.createGain();
    source.buffer = buffer;
    source.connect(gain);
    gain.connect(this.ctx.destination);
    gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.2);
    source.start();
  }

  playMystery() {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(400, this.ctx.currentTime);
    osc.frequency.setValueAtTime(500, this.ctx.currentTime + 0.1);
    osc.frequency.setValueAtTime(400, this.ctx.currentTime + 0.2);
    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.3);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.3);
  }

  playAlienMove() {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.type = 'square';
    osc.frequency.setValueAtTime(60, this.ctx.currentTime);
    gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.05);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.05);
  }

  playPlayerDeath() {
    if (!this.ctx) return;
    const bufferSize = this.ctx.sampleRate * 0.5;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin(i / 50) * (1 - i / bufferSize);
    }
    const source = this.ctx.createBufferSource();
    const gain = this.ctx.createGain();
    source.buffer = buffer;
    source.connect(gain);
    gain.connect(this.ctx.destination);
    gain.gain.setValueAtTime(0.4, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.5);
    source.start();
  }
}

// Pixel art patterns for aliens
const ALIEN_SPRITES = {
  squid: [
    [
      [0,0,0,0,1,1,1,1,0,0,0,0],
      [0,1,1,1,1,1,1,1,1,1,1,0],
      [1,1,1,1,1,1,1,1,1,1,1,1],
      [1,1,1,0,0,1,1,0,0,1,1,1],
      [1,1,1,1,1,1,1,1,1,1,1,1],
      [0,0,0,1,1,0,0,1,1,0,0,0],
      [0,0,1,1,0,1,1,0,1,1,0,0],
      [1,1,0,0,0,0,0,0,0,0,1,1],
    ],
    [
      [0,0,0,0,1,1,1,1,0,0,0,0],
      [0,1,1,1,1,1,1,1,1,1,1,0],
      [1,1,1,1,1,1,1,1,1,1,1,1],
      [1,1,1,0,0,1,1,0,0,1,1,1],
      [1,1,1,1,1,1,1,1,1,1,1,1],
      [0,0,1,1,1,0,0,1,1,1,0,0],
      [0,1,1,0,0,1,1,0,0,1,1,0],
      [0,0,1,1,0,0,0,0,1,1,0,0],
    ]
  ],
  crab: [
    [
      [0,0,1,0,0,0,0,0,1,0,0],
      [0,0,0,1,0,0,0,1,0,0,0],
      [0,0,1,1,1,1,1,1,1,0,0],
      [0,1,1,0,1,1,1,0,1,1,0],
      [1,1,1,1,1,1,1,1,1,1,1],
      [1,0,1,1,1,1,1,1,1,0,1],
      [1,0,1,0,0,0,0,0,1,0,1],
      [0,0,0,1,1,0,1,1,0,0,0],
    ],
    [
      [0,0,1,0,0,0,0,0,1,0,0],
      [1,0,0,1,0,0,0,1,0,0,1],
      [1,0,1,1,1,1,1,1,1,0,1],
      [1,1,1,0,1,1,1,0,1,1,1],
      [1,1,1,1,1,1,1,1,1,1,1],
      [0,1,1,1,1,1,1,1,1,1,0],
      [0,0,1,0,0,0,0,0,1,0,0],
      [0,1,0,0,0,0,0,0,0,1,0],
    ]
  ],
  octopus: [
    [
      [0,0,0,0,1,1,1,1,0,0,0,0],
      [0,1,1,1,1,1,1,1,1,1,1,0],
      [1,1,1,1,1,1,1,1,1,1,1,1],
      [1,1,1,0,0,1,1,0,0,1,1,1],
      [1,1,1,1,1,1,1,1,1,1,1,1],
      [0,0,0,1,1,0,0,1,1,0,0,0],
      [0,0,1,1,0,1,1,0,1,1,0,0],
      [1,1,0,0,0,0,0,0,0,0,1,1],
    ],
    [
      [0,0,0,0,1,1,1,1,0,0,0,0],
      [0,1,1,1,1,1,1,1,1,1,1,0],
      [1,1,1,1,1,1,1,1,1,1,1,1],
      [1,1,1,0,0,1,1,0,0,1,1,1],
      [1,1,1,1,1,1,1,1,1,1,1,1],
      [0,0,1,1,0,0,0,0,1,1,0,0],
      [0,1,0,0,1,1,1,1,0,0,1,0],
      [0,0,1,1,0,0,0,0,1,1,0,0],
    ]
  ],
};

const MYSTERY_SPRITE = [
  [0,0,0,0,0,1,1,1,1,1,0,0,0,0,0],
  [0,0,0,1,1,1,1,1,1,1,1,1,0,0,0],
  [0,0,1,1,1,1,1,1,1,1,1,1,1,0,0],
  [0,1,1,0,1,1,0,1,0,1,1,0,1,1,0],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  [0,0,1,1,1,0,0,1,0,0,1,1,1,0,0],
  [0,0,0,1,0,0,0,0,0,0,0,1,0,0,0],
];

const PLAYER_SPRITE = [
  [0,0,0,0,0,0,1,0,0,0,0,0,0],
  [0,0,0,0,0,1,1,1,0,0,0,0,0],
  [0,0,0,0,0,1,1,1,0,0,0,0,0],
  [0,1,1,1,1,1,1,1,1,1,1,1,0],
  [1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1],
];

// Colors
const COLORS = {
  background: '#000000',
  player: '#00FF00',
  alien1: '#FF4444',
  alien2: '#FFFF00',
  alien3: '#00FFFF',
  bullet: '#FFFFFF',
  alienBullet: '#FF6600',
  shield: '#00FF00',
  mysteryShip: '#FF00FF',
  text: '#FFFFFF',
  score: '#00FF00',
  line: '#00FF00',
  stars: '#333333',
};

interface Alien {
  x: number;
  y: number;
  type: 'squid' | 'crab' | 'octopus';
  alive: boolean;
  row: number;
  col: number;
}

interface Bullet {
  x: number;
  y: number;
  speed: number;
  isPlayer: boolean;
}

interface Shield {
  x: number;
  y: number;
  width: number;
  height: number;
  pixels: boolean[][];
}

interface MysteryShip {
  x: number;
  y: number;
  active: boolean;
  direction: number;
}

interface Explosion {
  x: number;
  y: number;
  frame: number;
  maxFrames: number;
  size: number;
}

interface ScorePopup {
  x: number;
  y: number;
  score: number;
  frame: number;
  maxFrames: number;
}

interface Star {
  x: number;
  y: number;
  size: number;
  speed: number;
  brightness: number;
}

type GameState = 'menu' | 'playing' | 'gameover' | 'paused';

function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameLoopRef = useRef<number>(0);
  const soundRef = useRef<SoundManager>(new SoundManager());
  const containerRef = useRef<HTMLDivElement>(null);

  const [gameState, setGameState] = useState<GameState>('menu');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    return parseInt(localStorage.getItem('spaceInvadersHighScore') || '0');
  });
  const [lives, setLives] = useState(3);
  const [level, setLevel] = useState(1);

  // Dimensions ref - will be updated on resize
  const dimsRef = useRef({
    width: window.innerWidth,
    height: window.innerHeight,
    scale: 1,
    playerWidth: 50,
    playerHeight: 30,
    playerSpeed: 7,
    bulletSpeed: 9,
    alienBulletSpeed: 4,
    alienWidth: 40,
    alienHeight: 32,
    alienPadding: 16,
    alienRows: 5,
    alienCols: 11,
    shieldCount: 4,
    mysteryShipWidth: 55,
    mysteryShipHeight: 22,
    mysteryShipSpeed: 3,
    spriteScale: 3,
    hudHeight: 60,
    footerHeight: 50,
  });

  // Game state refs
  const gameStateRef = useRef<GameState>('menu');
  const scoreRef = useRef(0);
  const livesRef = useRef(3);
  const levelRef = useRef(1);
  const playerRef = useRef({ x: 0, y: 0 });
  const aliensRef = useRef<Alien[]>([]);
  const bulletsRef = useRef<Bullet[]>([]);
  const shieldsRef = useRef<Shield[]>([]);
  const mysteryShipRef = useRef<MysteryShip>({ x: -100, y: 40, active: false, direction: 1 });
  const explosionsRef = useRef<Explosion[]>([]);
  const scorePopupsRef = useRef<ScorePopup[]>([]);
  const keysRef = useRef<Set<string>>(new Set());
  const alienDirectionRef = useRef(1);
  const alienMoveTimerRef = useRef(0);
  const alienMoveIntervalRef = useRef(45);
  const alienShootTimerRef = useRef(0);
  const mysteryTimerRef = useRef(0);
  const animFrameRef = useRef(0);
  const playerInvincibleRef = useRef(0);
  const lastShootRef = useRef(0);
  const starsRef = useRef<Star[]>([]);

  // Calculate dimensions based on window size
  const updateDimensions = useCallback(() => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const scale = Math.min(w / 1200, h / 800);

    dimsRef.current = {
      width: w,
      height: h,
      scale: Math.max(scale, 0.5),
      playerWidth: Math.max(40, 50 * scale),
      playerHeight: Math.max(25, 30 * scale),
      playerSpeed: Math.max(5, 7 * scale),
      bulletSpeed: Math.max(7, 9 * scale),
      alienBulletSpeed: Math.max(3, 4 * scale),
      alienWidth: Math.max(30, 40 * scale),
      alienHeight: Math.max(24, 32 * scale),
      alienPadding: Math.max(10, 16 * scale),
      alienRows: 5,
      alienCols: 11,
      shieldCount: 4,
      mysteryShipWidth: Math.max(40, 55 * scale),
      mysteryShipHeight: Math.max(16, 22 * scale),
      mysteryShipSpeed: Math.max(2, 3 * scale),
      spriteScale: Math.max(2, 3 * scale),
      hudHeight: Math.max(45, 60 * scale),
      footerHeight: Math.max(40, 50 * scale),
    };

    // Update player position
    const d = dimsRef.current;
    playerRef.current = {
      x: w / 2 - d.playerWidth / 2,
      y: h - d.footerHeight - d.playerHeight - 15,
    };

    // Init stars
    if (starsRef.current.length === 0) {
      starsRef.current = [];
      for (let i = 0; i < 100; i++) {
        starsRef.current.push({
          x: Math.random() * w,
          y: Math.random() * h,
          size: Math.random() * 2 + 0.5,
          speed: Math.random() * 0.3 + 0.1,
          brightness: Math.random(),
        });
      }
    }
  }, []);

  const initAliens = useCallback((lvl: number) => {
    const d = dimsRef.current;
    const aliens: Alien[] = [];
    
    // Calculate total width of alien formation
    const totalWidth = d.alienCols * (d.alienWidth + d.alienPadding) - d.alienPadding;
    const startX = (d.width - totalWidth) / 2;
    const startY = d.hudHeight + 30 + Math.min((lvl - 1) * 10, 40);

    for (let row = 0; row < d.alienRows; row++) {
      for (let col = 0; col < d.alienCols; col++) {
        let type: 'squid' | 'crab' | 'octopus';
        if (row === 0) type = 'squid';
        else if (row <= 2) type = 'crab';
        else type = 'octopus';

        aliens.push({
          x: startX + col * (d.alienWidth + d.alienPadding),
          y: startY + row * (d.alienHeight + d.alienPadding),
          type,
          alive: true,
          row,
          col,
        });
      }
    }
    return aliens;
  }, []);

  const initShields = useCallback(() => {
    const d = dimsRef.current;
    const shields: Shield[] = [];
    const shieldWidth = Math.max(60, 80 * d.scale);
    const shieldHeight = Math.max(45, 55 * d.scale);
    const totalWidth = d.shieldCount * shieldWidth;
    const spacing = (d.width - totalWidth) / (d.shieldCount + 1);

    for (let i = 0; i < d.shieldCount; i++) {
      const pixels: boolean[][] = [];
      const pixelSize = 3;
      const cols = Math.floor(shieldWidth / pixelSize);
      const rows = Math.floor(shieldHeight / pixelSize);

      for (let py = 0; py < rows; py++) {
        pixels[py] = [];
        for (let px = 0; px < cols; px++) {
          const center = cols / 2;
          const dist = Math.abs(px - center);
          const normalizedY = py / rows;

          if (normalizedY < 0.3) {
            // Rounded top
            pixels[py][px] = dist < (cols / 2 - py * 0.5);
          } else if (normalizedY < 0.75) {
            // Full body
            pixels[py][px] = true;
          } else {
            // Bottom with notch
            pixels[py][px] = dist > cols * 0.15;
          }
        }
      }

      shields.push({
        x: spacing + i * (shieldWidth + spacing),
        y: d.height - d.footerHeight - shieldHeight - 80 * d.scale,
        width: shieldWidth,
        height: shieldHeight,
        pixels,
      });
    }
    return shields;
  }, []);

  const startGame = useCallback(() => {
    soundRef.current.init();
    updateDimensions();
    scoreRef.current = 0;
    livesRef.current = 3;
    levelRef.current = 1;
    setScore(0);
    setLives(3);
    setLevel(1);

    const d = dimsRef.current;
    playerRef.current = { x: d.width / 2 - d.playerWidth / 2, y: d.height - d.footerHeight - d.playerHeight - 15 };
    aliensRef.current = initAliens(1);
    bulletsRef.current = [];
    shieldsRef.current = initShields();
    mysteryShipRef.current = { x: -d.mysteryShipWidth, y: d.hudHeight * 0.5, active: false, direction: 1 };
    explosionsRef.current = [];
    scorePopupsRef.current = [];
    alienDirectionRef.current = 1;
    alienMoveTimerRef.current = 0;
    alienMoveIntervalRef.current = 45;
    alienShootTimerRef.current = 0;
    mysteryTimerRef.current = 0;
    animFrameRef.current = 0;
    playerInvincibleRef.current = 0;
    lastShootRef.current = 0;

    gameStateRef.current = 'playing';
    setGameState('playing');
  }, [initAliens, initShields, updateDimensions]);

  const nextLevel = useCallback(() => {
    levelRef.current += 1;
    setLevel(levelRef.current);
    const d = dimsRef.current;

    aliensRef.current = initAliens(levelRef.current);
    bulletsRef.current = [];
    shieldsRef.current = initShields();
    mysteryShipRef.current = { x: -d.mysteryShipWidth, y: d.hudHeight * 0.5, active: false, direction: 1 };
    alienDirectionRef.current = 1;
    alienMoveTimerRef.current = 0;
    alienMoveIntervalRef.current = Math.max(15, 45 - (levelRef.current - 1) * 5);
    alienShootTimerRef.current = 0;
    mysteryTimerRef.current = 0;
    playerRef.current = { x: d.width / 2 - d.playerWidth / 2, y: d.height - d.footerHeight - d.playerHeight - 15 };
    playerInvincibleRef.current = 60;
  }, [initAliens, initShields]);

  const drawSprite = useCallback((ctx: CanvasRenderingContext2D, sprite: number[][], x: number, y: number, color: string, scale: number) => {
    ctx.fillStyle = color;
    for (let row = 0; row < sprite.length; row++) {
      for (let col = 0; col < sprite[row].length; col++) {
        if (sprite[row][col]) {
          ctx.fillRect(x + col * scale, y + row * scale, scale, scale);
        }
      }
    }
  }, []);

  const checkCollision = useCallback((ax: number, ay: number, aw: number, ah: number, bx: number, by: number, bw: number, bh: number) => {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  }, []);

  const damageShield = useCallback((shield: Shield, bulletX: number, bulletY: number) => {
    const pixelSize = 3;
    const localX = Math.floor((bulletX - shield.x) / pixelSize);
    const localY = Math.floor((bulletY - shield.y) / pixelSize);

    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const px = localX + dx;
        const py = localY + dy;
        if (py >= 0 && py < shield.pixels.length && px >= 0 && px < shield.pixels[0].length) {
          if (Math.random() > 0.25) {
            shield.pixels[py][px] = false;
          }
        }
      }
    }
  }, []);

  const drawStars = useCallback((ctx: CanvasRenderingContext2D) => {
    const d = dimsRef.current;
    for (const star of starsRef.current) {
      star.y += star.speed;
      if (star.y > d.height) {
        star.y = 0;
        star.x = Math.random() * d.width;
      }
      const alpha = 0.3 + star.brightness * 0.5 + Math.sin(animFrameRef.current * 0.02 + star.x) * 0.2;
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0.1, alpha)})`;
      ctx.fillRect(star.x, star.y, star.size, star.size);
    }
  }, []);

  const gameLoop = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const d = dimsRef.current;

    // Clear
    ctx.fillStyle = COLORS.background;
    ctx.fillRect(0, 0, d.width, d.height);

    // Draw stars always
    drawStars(ctx);

    if (gameStateRef.current !== 'playing') {
      if (gameStateRef.current === 'menu') {
        drawMenuScreen(ctx);
      } else if (gameStateRef.current === 'gameover') {
        drawGameScreen(ctx);
        drawGameOverScreen(ctx);
      } else if (gameStateRef.current === 'paused') {
        drawGameScreen(ctx);
        drawPauseOverlay(ctx);
      }
      gameLoopRef.current = requestAnimationFrame(gameLoop);
      return;
    }

    animFrameRef.current++;

    // Handle input
    const keys = keysRef.current;
    if (keys.has('ArrowLeft') || keys.has('a')) {
      playerRef.current.x = Math.max(10, playerRef.current.x - d.playerSpeed);
    }
    if (keys.has('ArrowRight') || keys.has('d')) {
      playerRef.current.x = Math.min(d.width - d.playerWidth - 10, playerRef.current.x + d.playerSpeed);
    }
    if (keys.has(' ') || keys.has('ArrowUp')) {
      const now = Date.now();
      if (now - lastShootRef.current > 280) {
        lastShootRef.current = now;
        bulletsRef.current.push({
          x: playerRef.current.x + d.playerWidth / 2 - 2,
          y: playerRef.current.y - 5,
          speed: -d.bulletSpeed,
          isPlayer: true,
        });
        soundRef.current.playShoot();
      }
    }

    // Update invincibility
    if (playerInvincibleRef.current > 0) {
      playerInvincibleRef.current--;
    }

    // Update aliens movement
    alienMoveTimerRef.current++;
    const aliveAliens = aliensRef.current.filter(a => a.alive);
    const currentInterval = Math.max(4, alienMoveIntervalRef.current - Math.floor((55 - aliveAliens.length) * 0.7));

    if (alienMoveTimerRef.current >= currentInterval) {
      alienMoveTimerRef.current = 0;
      soundRef.current.playAlienMove();

      let shouldDrop = false;
      const moveAmount = (8 + d.scale * 2) * alienDirectionRef.current;

      for (const alien of aliveAliens) {
        if ((alienDirectionRef.current > 0 && alien.x + d.alienWidth + moveAmount > d.width - 20) ||
            (alienDirectionRef.current < 0 && alien.x + moveAmount < 20)) {
          shouldDrop = true;
          break;
        }
      }

      if (shouldDrop) {
        alienDirectionRef.current *= -1;
        for (const alien of aliensRef.current) {
          if (alien.alive) {
            alien.y += 12 + d.scale * 3;
          }
        }
      } else {
        for (const alien of aliensRef.current) {
          if (alien.alive) {
            alien.x += moveAmount;
          }
        }
      }

      // Check if aliens reached player
      for (const alien of aliveAliens) {
        if (alien.y + d.alienHeight >= playerRef.current.y) {
          gameStateRef.current = 'gameover';
          setGameState('gameover');
          if (scoreRef.current > highScore) {
            setHighScore(scoreRef.current);
            localStorage.setItem('spaceInvadersHighScore', scoreRef.current.toString());
          }
          return;
        }
      }
    }

    // Alien shooting
    alienShootTimerRef.current++;
    const shootInterval = Math.max(18, 55 - levelRef.current * 5);
    if (alienShootTimerRef.current >= shootInterval && aliveAliens.length > 0) {
      alienShootTimerRef.current = 0;

      const bottomAliens: Alien[] = [];
      for (let col = 0; col < d.alienCols; col++) {
        let bottom: Alien | null = null;
        for (const alien of aliveAliens) {
          if (alien.col === col && (!bottom || alien.row > bottom.row)) {
            bottom = alien;
          }
        }
        if (bottom) bottomAliens.push(bottom);
      }

      if (bottomAliens.length > 0) {
        const shooter = bottomAliens[Math.floor(Math.random() * bottomAliens.length)];
        bulletsRef.current.push({
          x: shooter.x + d.alienWidth / 2 - 2,
          y: shooter.y + d.alienHeight,
          speed: d.alienBulletSpeed + levelRef.current * 0.3,
          isPlayer: false,
        });
      }
    }

    // Mystery ship
    mysteryTimerRef.current++;
    if (!mysteryShipRef.current.active && mysteryTimerRef.current > 500 + Math.random() * 400) {
      mysteryTimerRef.current = 0;
      mysteryShipRef.current.active = true;
      mysteryShipRef.current.direction = Math.random() > 0.5 ? 1 : -1;
      mysteryShipRef.current.x = mysteryShipRef.current.direction > 0 ? -d.mysteryShipWidth : d.width;
      mysteryShipRef.current.y = d.hudHeight * 0.6;
      soundRef.current.playMystery();
    }

    if (mysteryShipRef.current.active) {
      mysteryShipRef.current.x += d.mysteryShipSpeed * mysteryShipRef.current.direction;
      if (mysteryShipRef.current.x > d.width + 60 || mysteryShipRef.current.x < -d.mysteryShipWidth - 60) {
        mysteryShipRef.current.active = false;
      }
    }

    // Update bullets
    bulletsRef.current = bulletsRef.current.filter(bullet => {
      bullet.y += bullet.speed;
      return bullet.y > -20 && bullet.y < d.height + 20;
    });

    // Check bullet-alien collisions
    bulletsRef.current = bulletsRef.current.filter(bullet => {
      if (!bullet.isPlayer) return true;

      for (const alien of aliensRef.current) {
        if (!alien.alive) continue;
        if (checkCollision(bullet.x, bullet.y, 4, 10, alien.x, alien.y, d.alienWidth, d.alienHeight)) {
          alien.alive = false;
          let points = 0;
          if (alien.type === 'squid') points = 30;
          else if (alien.type === 'crab') points = 20;
          else points = 10;

          scoreRef.current += points;
          setScore(scoreRef.current);

          explosionsRef.current.push({ x: alien.x, y: alien.y, frame: 0, maxFrames: 18, size: d.alienWidth });
          scorePopupsRef.current.push({ x: alien.x + d.alienWidth / 2, y: alien.y, score: points, frame: 0, maxFrames: 45 });
          soundRef.current.playExplosion();
          return false;
        }
      }

      // Check mystery ship collision
      if (mysteryShipRef.current.active) {
        if (checkCollision(bullet.x, bullet.y, 4, 10, mysteryShipRef.current.x, mysteryShipRef.current.y, d.mysteryShipWidth, d.mysteryShipHeight)) {
          const mysteryPoints = [50, 100, 150, 200, 300][Math.floor(Math.random() * 5)];
          scoreRef.current += mysteryPoints;
          setScore(scoreRef.current);
          explosionsRef.current.push({ x: mysteryShipRef.current.x, y: mysteryShipRef.current.y, frame: 0, maxFrames: 25, size: d.mysteryShipWidth });
          scorePopupsRef.current.push({ x: mysteryShipRef.current.x + d.mysteryShipWidth / 2, y: mysteryShipRef.current.y, score: mysteryPoints, frame: 0, maxFrames: 55 });
          mysteryShipRef.current.active = false;
          soundRef.current.playExplosion();
          return false;
        }
      }

      // Check shield collision
      for (const shield of shieldsRef.current) {
        if (bullet.x >= shield.x && bullet.x <= shield.x + shield.width && bullet.y >= shield.y && bullet.y <= shield.y + shield.height) {
          const pixelSize = 3;
          const localX = Math.floor((bullet.x - shield.x) / pixelSize);
          const localY = Math.floor((bullet.y - shield.y) / pixelSize);
          if (localY >= 0 && localY < shield.pixels.length && localX >= 0 && localX < shield.pixels[0].length) {
            if (shield.pixels[localY][localX]) {
              damageShield(shield, bullet.x, bullet.y);
              return false;
            }
          }
        }
      }

      return true;
    });

    // Check alien bullet - player/shield collision
    bulletsRef.current = bulletsRef.current.filter(bullet => {
      if (bullet.isPlayer) return true;

      if (playerInvincibleRef.current <= 0) {
        if (checkCollision(bullet.x, bullet.y, 4, 10, playerRef.current.x, playerRef.current.y, d.playerWidth, d.playerHeight)) {
          livesRef.current--;
          setLives(livesRef.current);
          explosionsRef.current.push({ x: playerRef.current.x, y: playerRef.current.y, frame: 0, maxFrames: 35, size: d.playerWidth });
          soundRef.current.playPlayerDeath();

          if (livesRef.current <= 0) {
            gameStateRef.current = 'gameover';
            setGameState('gameover');
            if (scoreRef.current > highScore) {
              setHighScore(scoreRef.current);
              localStorage.setItem('spaceInvadersHighScore', scoreRef.current.toString());
            }
          } else {
            playerInvincibleRef.current = 120;
            playerRef.current.x = d.width / 2 - d.playerWidth / 2;
          }
          return false;
        }
      }

      for (const shield of shieldsRef.current) {
        if (bullet.x >= shield.x && bullet.x <= shield.x + shield.width && bullet.y >= shield.y && bullet.y <= shield.y + shield.height) {
          const pixelSize = 3;
          const localX = Math.floor((bullet.x - shield.x) / pixelSize);
          const localY = Math.floor((bullet.y - shield.y) / pixelSize);
          if (localY >= 0 && localY < shield.pixels.length && localX >= 0 && localX < shield.pixels[0].length) {
            if (shield.pixels[localY][localX]) {
              damageShield(shield, bullet.x, bullet.y);
              return false;
            }
          }
        }
      }

      return true;
    });

    // Aliens destroy shields when passing through
    for (const alien of aliveAliens) {
      for (const shield of shieldsRef.current) {
        if (checkCollision(alien.x, alien.y, d.alienWidth, d.alienHeight, shield.x, shield.y, shield.width, shield.height)) {
          for (let py = 0; py < shield.pixels.length; py++) {
            for (let px = 0; px < shield.pixels[0].length; px++) {
              const worldX = shield.x + px * 3;
              const worldY = shield.y + py * 3;
              if (checkCollision(alien.x, alien.y, d.alienWidth, d.alienHeight, worldX, worldY, 3, 3)) {
                shield.pixels[py][px] = false;
              }
            }
          }
        }
      }
    }

    // Update explosions
    explosionsRef.current = explosionsRef.current.filter(exp => {
      exp.frame++;
      return exp.frame < exp.maxFrames;
    });

    // Update score popups
    scorePopupsRef.current = scorePopupsRef.current.filter(popup => {
      popup.frame++;
      popup.y -= 0.7;
      return popup.frame < popup.maxFrames;
    });

    // Check victory
    if (aliveAliens.length === 0) {
      nextLevel();
    }

    // Draw everything
    drawGameScreen(ctx);

    gameLoopRef.current = requestAnimationFrame(gameLoop);
  }, [highScore, initAliens, initShields, nextLevel, checkCollision, damageShield, drawSprite, drawStars]);

  const drawGameScreen = (ctx: CanvasRenderingContext2D) => {
    const d = dimsRef.current;

    // Draw HUD line
    ctx.strokeStyle = COLORS.line;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, d.hudHeight);
    ctx.lineTo(d.width, d.hudHeight);
    ctx.stroke();

    // Draw bottom line
    ctx.beginPath();
    ctx.moveTo(0, d.height - d.footerHeight);
    ctx.lineTo(d.width, d.height - d.footerHeight);
    ctx.stroke();

    // Draw aliens
    const frame = Math.floor(animFrameRef.current / 30) % 2;
    for (const alien of aliensRef.current) {
      if (!alien.alive) continue;
      let sprite: number[][];
      let color: string;

      if (alien.type === 'squid') {
        sprite = ALIEN_SPRITES.squid[frame];
        color = COLORS.alien1;
      } else if (alien.type === 'crab') {
        sprite = ALIEN_SPRITES.crab[frame];
        color = COLORS.alien2;
      } else {
        sprite = ALIEN_SPRITES.octopus[frame];
        color = COLORS.alien3;
      }

      drawSprite(ctx, sprite, alien.x, alien.y, color, d.spriteScale);
    }

    // Draw mystery ship
    if (mysteryShipRef.current.active) {
      // Glow effect
      const glowAlpha = 0.3 + Math.sin(animFrameRef.current * 0.1) * 0.2;
      ctx.save();
      ctx.shadowColor = COLORS.mysteryShip;
      ctx.shadowBlur = 15;
      drawSprite(ctx, MYSTERY_SPRITE, mysteryShipRef.current.x, mysteryShipRef.current.y, COLORS.mysteryShip, d.spriteScale);
      ctx.restore();
    }

    // Draw player
    if (playerInvincibleRef.current <= 0 || Math.floor(animFrameRef.current / 4) % 2 === 0) {
      ctx.save();
      ctx.shadowColor = COLORS.player;
      ctx.shadowBlur = 8;
      drawSprite(ctx, PLAYER_SPRITE, playerRef.current.x, playerRef.current.y, COLORS.player, d.playerWidth / 13);
      ctx.restore();
    }

    // Draw shields
    for (const shield of shieldsRef.current) {
      const pixelSize = 3;
      ctx.fillStyle = COLORS.shield;
      for (let py = 0; py < shield.pixels.length; py++) {
        for (let px = 0; px < shield.pixels[0].length; px++) {
          if (shield.pixels[py][px]) {
            ctx.fillRect(shield.x + px * pixelSize, shield.y + py * pixelSize, pixelSize, pixelSize);
          }
        }
      }
    }

    // Draw bullets
    for (const bullet of bulletsRef.current) {
      if (bullet.isPlayer) {
        ctx.save();
        ctx.shadowColor = '#FFFFFF';
        ctx.shadowBlur = 5;
        ctx.fillStyle = COLORS.bullet;
        ctx.fillRect(bullet.x, bullet.y, 3, 12);
        ctx.restore();
      } else {
        ctx.fillStyle = COLORS.alienBullet;
        const zigzag = Math.sin(bullet.y * 0.2) * 3;
        ctx.fillRect(bullet.x + zigzag, bullet.y, 3, 10);
        // Lightning effect
        ctx.fillStyle = '#FFAA00';
        ctx.fillRect(bullet.x + zigzag + 1, bullet.y + 2, 1, 6);
      }
    }

    // Draw explosions
    for (const exp of explosionsRef.current) {
      const progress = exp.frame / exp.maxFrames;
      const size = exp.size * (0.5 + progress * 1.5);
      const alpha = 1 - progress;

      ctx.save();
      ctx.globalAlpha = alpha;

      // Outer explosion
      ctx.fillStyle = '#FF4400';
      ctx.fillRect(exp.x + exp.size / 2 - size / 2, exp.y + exp.size / 2 - size / 2, size, size);

      // Inner explosion
      ctx.fillStyle = '#FFFF00';
      const innerSize = size * 0.6;
      ctx.fillRect(exp.x + exp.size / 2 - innerSize / 2, exp.y + exp.size / 2 - innerSize / 2, innerSize, innerSize);

      // Particles
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2 + progress * 2;
        const dist = size * 0.7 * progress;
        const px = exp.x + exp.size / 2 + Math.cos(angle) * dist;
        const py = exp.y + exp.size / 2 + Math.sin(angle) * dist;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(px - 2, py - 2, 4, 4);
      }

      ctx.restore();
    }

    // Draw score popups
    for (const popup of scorePopupsRef.current) {
      const alpha = 1 - popup.frame / popup.maxFrames;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `bold ${Math.max(14, 16 * d.scale)}px monospace`;
      ctx.textAlign = 'center';
      ctx.fillText(`+${popup.score}`, popup.x, popup.y);
      ctx.restore();
    }

    // Draw HUD
    const hudFontSize = Math.max(16, 20 * d.scale);
    ctx.fillStyle = COLORS.score;
    ctx.font = `bold ${hudFontSize}px monospace`;
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE`, 20, 25);
    ctx.fillStyle = COLORS.text;
    ctx.fillText(`${scoreRef.current}`, 20, 25 + hudFontSize);

    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.score;
    ctx.fillText(`HIGH SCORE`, d.width / 2, 25);
    ctx.fillStyle = COLORS.text;
    ctx.fillText(`${Math.max(highScore, scoreRef.current)}`, d.width / 2, 25 + hudFontSize);

    ctx.textAlign = 'right';
    ctx.fillStyle = COLORS.score;
    ctx.fillText(`LEVEL ${levelRef.current}`, d.width - 20, 25);

    // Draw lives in footer
    ctx.textAlign = 'left';
    ctx.fillStyle = COLORS.text;
    ctx.font = `${Math.max(14, 16 * d.scale)}px monospace`;
    ctx.fillText('LIVES:', 20, d.height - d.footerHeight / 2 + 5);
    for (let i = 0; i < livesRef.current; i++) {
      drawSprite(ctx, PLAYER_SPRITE, 120 + i * (d.playerWidth * 0.8), d.height - d.footerHeight / 2 - 8, COLORS.player, d.playerWidth * 0.8 / 13);
    }

    ctx.textAlign = 'left';
  };

  const drawMenuScreen = (ctx: CanvasRenderingContext2D) => {
    const d = dimsRef.current;
    const centerX = d.width / 2;

    // Title with glow
    ctx.save();
    ctx.shadowColor = '#00FF00';
    ctx.shadowBlur = 20;
    ctx.fillStyle = COLORS.text;
    ctx.font = `bold ${Math.max(40, 64 * d.scale)}px monospace`;
    ctx.textAlign = 'center';
    ctx.fillText('MARCIANITOS', centerX, d.height * 0.18);
    ctx.restore();

    // Author
    ctx.font = `bold ${Math.max(18, 26 * d.scale)}px monospace`;
    ctx.fillStyle = '#00FF00';
    ctx.fillText('Francisco Rodrigo', centerX, d.height * 0.25);

    // Decorative line
    ctx.strokeStyle = '#00FF00';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(centerX - 200 * d.scale, d.height * 0.28);
    ctx.lineTo(centerX + 200 * d.scale, d.height * 0.28);
    ctx.stroke();

    // Alien table
    const tableStartY = d.height * 0.33;
    const rowSpacing = Math.max(50, 65 * d.scale);
    const fontSize = Math.max(16, 20 * d.scale);
    ctx.font = `${fontSize}px monospace`;

    // Mystery ship
    drawSprite(ctx, MYSTERY_SPRITE, centerX - 120 * d.scale, tableStartY, COLORS.mysteryShip, d.spriteScale);
    ctx.fillStyle = COLORS.text;
    ctx.textAlign = 'left';
    ctx.fillText('= ? MYSTERY', centerX - 40 * d.scale, tableStartY + 15 * d.scale);

    // Squid
    drawSprite(ctx, ALIEN_SPRITES.squid[0], centerX - 120 * d.scale, tableStartY + rowSpacing, COLORS.alien1, d.spriteScale);
    ctx.fillStyle = COLORS.text;
    ctx.fillText('= 30 POINTS', centerX - 40 * d.scale, tableStartY + rowSpacing + 15 * d.scale);

    // Crab
    drawSprite(ctx, ALIEN_SPRITES.crab[0], centerX - 120 * d.scale, tableStartY + rowSpacing * 2, COLORS.alien2, d.spriteScale);
    ctx.fillStyle = COLORS.text;
    ctx.fillText('= 20 POINTS', centerX - 40 * d.scale, tableStartY + rowSpacing * 2 + 15 * d.scale);

    // Octopus
    drawSprite(ctx, ALIEN_SPRITES.octopus[0], centerX - 120 * d.scale, tableStartY + rowSpacing * 3, COLORS.alien3, d.spriteScale);
    ctx.fillStyle = COLORS.text;
    ctx.fillText('= 10 POINTS', centerX - 40 * d.scale, tableStartY + rowSpacing * 3 + 15 * d.scale);

    // Instructions
    const instrY = d.height * 0.72;
    ctx.textAlign = 'center';

    // Blinking start text
    if (Math.floor(animFrameRef.current / 30) % 2 === 0) {
      ctx.fillStyle = COLORS.score;
      ctx.font = `bold ${Math.max(18, 24 * d.scale)}px monospace`;
      ctx.fillText('▶ PRESS ENTER OR CLICK TO START ◀', centerX, instrY);
    }

    ctx.fillStyle = COLORS.text;
    ctx.font = `${Math.max(13, 16 * d.scale)}px monospace`;
    ctx.fillText('← → or A/D to move  |  SPACE to shoot  |  P to pause', centerX, instrY + 40 * d.scale);

    ctx.fillStyle = '#666666';
    ctx.font = `${Math.max(12, 14 * d.scale)}px monospace`;
    ctx.fillText(`HIGH SCORE: ${highScore}`, centerX, instrY + 75 * d.scale);

    ctx.textAlign = 'left';
  };

  const drawGameOverScreen = (ctx: CanvasRenderingContext2D) => {
    const d = dimsRef.current;
    const centerX = d.width / 2;

    // Overlay
    ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
    ctx.fillRect(0, 0, d.width, d.height);

    ctx.textAlign = 'center';

    // Game Over text with glow
    ctx.save();
    ctx.shadowColor = '#FF0000';
    ctx.shadowBlur = 20;
    ctx.fillStyle = '#FF4444';
    ctx.font = `bold ${Math.max(36, 56 * d.scale)}px monospace`;
    ctx.fillText('GAME OVER', centerX, d.height * 0.35);
    ctx.restore();

    ctx.fillStyle = COLORS.text;
    ctx.font = `${Math.max(20, 28 * d.scale)}px monospace`;
    ctx.fillText(`FINAL SCORE: ${scoreRef.current}`, centerX, d.height * 0.47);

    ctx.fillStyle = COLORS.score;
    ctx.font = `${Math.max(16, 22 * d.scale)}px monospace`;
    ctx.fillText(`LEVEL REACHED: ${levelRef.current}`, centerX, d.height * 0.54);

    if (scoreRef.current >= highScore && scoreRef.current > 0) {
      ctx.save();
      ctx.shadowColor = '#FFFF00';
      ctx.shadowBlur = 15;
      ctx.fillStyle = '#FFFF00';
      ctx.font = `bold ${Math.max(20, 28 * d.scale)}px monospace`;
      ctx.fillText('★ NEW HIGH SCORE! ★', centerX, d.height * 0.63);
      ctx.restore();
    }

    if (Math.floor(animFrameRef.current / 30) % 2 === 0) {
      ctx.fillStyle = COLORS.text;
      ctx.font = `${Math.max(16, 20 * d.scale)}px monospace`;
      ctx.fillText('PRESS ENTER OR CLICK TO RESTART', centerX, d.height * 0.75);
    }

    ctx.textAlign = 'left';
  };

  const drawPauseOverlay = (ctx: CanvasRenderingContext2D) => {
    const d = dimsRef.current;
    const centerX = d.width / 2;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, d.width, d.height);

    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.text;
    ctx.font = `bold ${Math.max(30, 44 * d.scale)}px monospace`;
    ctx.fillText('⏸ PAUSED', centerX, d.height / 2 - 20);
    ctx.font = `${Math.max(16, 20 * d.scale)}px monospace`;
    ctx.fillText('Press P to resume', centerX, d.height / 2 + 30);
    ctx.textAlign = 'left';
  };

  // Main game loop
  useEffect(() => {
    updateDimensions();
    gameLoopRef.current = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(gameLoopRef.current);
  }, [gameLoop, updateDimensions]);

  // Handle resize
  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }
      updateDimensions();

      // Reposition player
      const d = dimsRef.current;
      playerRef.current.y = d.height - d.footerHeight - d.playerHeight - 15;
      if (playerRef.current.x > d.width - d.playerWidth - 10) {
        playerRef.current.x = d.width - d.playerWidth - 10;
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [updateDimensions]);

  // Keyboard input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysRef.current.add(e.key);

      if (e.key === 'Enter') {
        if (gameStateRef.current === 'menu' || gameStateRef.current === 'gameover') {
          startGame();
        }
      }

      if (e.key === 'p' || e.key === 'P') {
        if (gameStateRef.current === 'playing') {
          gameStateRef.current = 'paused';
          setGameState('paused');
        } else if (gameStateRef.current === 'paused') {
          gameStateRef.current = 'playing';
          setGameState('playing');
        }
      }

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [startGame]);

  const handleCanvasClick = () => {
    if (gameStateRef.current === 'menu' || gameStateRef.current === 'gameover') {
      startGame();
    }
  };

  return (
    <div ref={containerRef} className="fixed inset-0 bg-black overflow-hidden">
      <canvas
        ref={canvasRef}
        width={typeof window !== 'undefined' ? window.innerWidth : 1200}
        height={typeof window !== 'undefined' ? window.innerHeight : 800}
        onClick={handleCanvasClick}
        className="block w-full h-full cursor-crosshair"
        style={{ imageRendering: 'pixelated' }}
      />

      {/* Mobile controls */}
      <div className="md:hidden fixed bottom-4 left-0 right-0 flex justify-center gap-3 z-10">
        <button
          onTouchStart={() => keysRef.current.add('ArrowLeft')}
          onTouchEnd={() => keysRef.current.delete('ArrowLeft')}
          className="w-16 h-16 bg-green-900/80 border-2 border-green-400 rounded-xl text-white text-3xl active:bg-green-600 flex items-center justify-center backdrop-blur-sm"
        >
          ◀
        </button>
        <button
          onTouchStart={() => keysRef.current.add(' ')}
          onTouchEnd={() => keysRef.current.delete(' ')}
          className="w-20 h-16 bg-red-900/80 border-2 border-red-400 rounded-xl text-white text-lg font-bold active:bg-red-600 flex items-center justify-center backdrop-blur-sm"
        >
          FIRE
        </button>
        <button
          onTouchStart={() => keysRef.current.add('ArrowRight')}
          onTouchEnd={() => keysRef.current.delete('ArrowRight')}
          className="w-16 h-16 bg-green-900/80 border-2 border-green-400 rounded-xl text-white text-3xl active:bg-green-600 flex items-center justify-center backdrop-blur-sm"
        >
          ▶
        </button>
      </div>
    </div>
  );
}

export default App;

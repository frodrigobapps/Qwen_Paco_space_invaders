import { useEffect, useRef, useState, useCallback } from 'react';

// Game constants
const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;
const PLAYER_WIDTH = 40;
const PLAYER_HEIGHT = 20;
const PLAYER_SPEED = 5;
const BULLET_SPEED = 7;
const ALIEN_BULLET_SPEED = 3;
const ALIEN_ROWS = 5;
const ALIEN_COLS = 11;
const ALIEN_WIDTH = 30;
const ALIEN_HEIGHT = 24;
const ALIEN_PADDING = 12;
const SHIELD_COUNT = 4;
const MYSTERY_SHIP_SPEED = 2;
const MYSTERY_SHIP_WIDTH = 40;
const MYSTERY_SHIP_HEIGHT = 16;

// Colors
const COLORS = {
  background: '#000000',
  player: '#00FF00',
  alien1: '#FF0000',
  alien2: '#FFFF00',
  alien3: '#00FFFF',
  bullet: '#FFFFFF',
  alienBullet: '#FF6600',
  shield: '#00FF00',
  mysteryShip: '#FF00FF',
  text: '#FFFFFF',
  score: '#00FF00',
  line: '#00FF00',
};

// Pixel art patterns for aliens (simplified)
const ALIEN_SPRITES = {
  // Top row - squid (30 pts)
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
  // Middle rows - crab (20 pts)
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
  // Bottom rows - octopus (10 pts)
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
}

interface ScorePopup {
  x: number;
  y: number;
  score: number;
  frame: number;
  maxFrames: number;
}

type GameState = 'menu' | 'playing' | 'gameover' | 'victory' | 'paused';

function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameLoopRef = useRef<number>(0);
  const soundRef = useRef<SoundManager>(new SoundManager());
  
  const [gameState, setGameState] = useState<GameState>('menu');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    return parseInt(localStorage.getItem('spaceInvadersHighScore') || '0');
  });
  const [lives, setLives] = useState(3);
  const [level, setLevel] = useState(1);

  // Game state refs (for animation loop)
  const gameStateRef = useRef<GameState>('menu');
  const scoreRef = useRef(0);
  const livesRef = useRef(3);
  const levelRef = useRef(1);
  const playerRef = useRef({ x: CANVAS_WIDTH / 2 - PLAYER_WIDTH / 2, y: CANVAS_HEIGHT - 60 });
  const aliensRef = useRef<Alien[]>([]);
  const bulletsRef = useRef<Bullet[]>([]);
  const shieldsRef = useRef<Shield[]>([]);
  const mysteryShipRef = useRef<MysteryShip>({ x: -MYSTERY_SHIP_WIDTH, y: 40, active: false, direction: 1 });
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

  const initAliens = useCallback((lvl: number) => {
    const aliens: Alien[] = [];
    const startX = 80;
    const startY = 80 + Math.min((lvl - 1) * 10, 40);
    
    for (let row = 0; row < ALIEN_ROWS; row++) {
      for (let col = 0; col < ALIEN_COLS; col++) {
        let type: 'squid' | 'crab' | 'octopus';
        if (row === 0) type = 'squid';
        else if (row <= 2) type = 'crab';
        else type = 'octopus';
        
        aliens.push({
          x: startX + col * (ALIEN_WIDTH + ALIEN_PADDING),
          y: startY + row * (ALIEN_HEIGHT + ALIEN_PADDING),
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
    const shields: Shield[] = [];
    const shieldWidth = 44;
    const shieldHeight = 32;
    const spacing = (CANVAS_WIDTH - SHIELD_COUNT * shieldWidth) / (SHIELD_COUNT + 1);
    
    for (let i = 0; i < SHIELD_COUNT; i++) {
      const pixels: boolean[][] = [];
      // Create shield pattern
      for (let py = 0; py < shieldHeight; py++) {
        pixels[py] = [];
        for (let px = 0; px < shieldWidth; px++) {
          // Shield shape - arch
          const isTop = py < 10;
          const isMiddle = py >= 10 && py < 24;
          const isBottom = py >= 24;
          
          if (isTop) {
            // Rounded top
            const center = shieldWidth / 2;
            const dist = Math.abs(px - center);
            pixels[py][px] = dist < (shieldWidth / 2 - py * 0.3);
          } else if (isMiddle) {
            // Full width with notch at bottom
            pixels[py][px] = true;
          } else {
            // Bottom with notch in middle
            const center = shieldWidth / 2;
            const dist = Math.abs(px - center);
            pixels[py][px] = dist > 7;
          }
        }
      }
      
      shields.push({
        x: spacing + i * (shieldWidth + spacing),
        y: CANVAS_HEIGHT - 150,
        pixels,
      });
    }
    return shields;
  }, []);

  const startGame = useCallback(() => {
    soundRef.current.init();
    scoreRef.current = 0;
    livesRef.current = 3;
    levelRef.current = 1;
    setScore(0);
    setLives(3);
    setLevel(1);
    
    playerRef.current = { x: CANVAS_WIDTH / 2 - PLAYER_WIDTH / 2, y: CANVAS_HEIGHT - 60 };
    aliensRef.current = initAliens(1);
    bulletsRef.current = [];
    shieldsRef.current = initShields();
    mysteryShipRef.current = { x: -MYSTERY_SHIP_WIDTH, y: 40, active: false, direction: 1 };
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
  }, [initAliens, initShields]);

  const nextLevel = useCallback(() => {
    levelRef.current += 1;
    setLevel(levelRef.current);
    
    aliensRef.current = initAliens(levelRef.current);
    bulletsRef.current = [];
    shieldsRef.current = initShields();
    mysteryShipRef.current = { x: -MYSTERY_SHIP_WIDTH, y: 40, active: false, direction: 1 };
    alienDirectionRef.current = 1;
    alienMoveTimerRef.current = 0;
    alienMoveIntervalRef.current = Math.max(15, 45 - (levelRef.current - 1) * 5);
    alienShootTimerRef.current = 0;
    mysteryTimerRef.current = 0;
    playerRef.current = { x: CANVAS_WIDTH / 2 - PLAYER_WIDTH / 2, y: CANVAS_HEIGHT - 60 };
    playerInvincibleRef.current = 60;
  }, [initAliens, initShields]);

  const drawSprite = useCallback((ctx: CanvasRenderingContext2D, sprite: number[][], x: number, y: number, color: string, scale: number = 2) => {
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
    const pixelSize = 2;
    const localX = Math.floor((bulletX - shield.x) / pixelSize);
    const localY = Math.floor((bulletY - shield.y) / pixelSize);
    
    // Damage area around impact
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const px = localX + dx;
        const py = localY + dy;
        if (py >= 0 && py < shield.pixels.length && px >= 0 && px < shield.pixels[0].length) {
          if (Math.random() > 0.3) {
            shield.pixels[py][px] = false;
          }
        }
      }
    }
  }, []);

  const gameLoop = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear
    ctx.fillStyle = COLORS.background;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    if (gameStateRef.current !== 'playing') {
      if (gameStateRef.current === 'menu') {
        drawMenuScreen(ctx);
      } else if (gameStateRef.current === 'gameover') {
        drawGameOverScreen(ctx);
      } else if (gameStateRef.current === 'victory') {
        drawVictoryScreen(ctx);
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
      playerRef.current.x = Math.max(10, playerRef.current.x - PLAYER_SPEED);
    }
    if (keys.has('ArrowRight') || keys.has('d')) {
      playerRef.current.x = Math.min(CANVAS_WIDTH - PLAYER_WIDTH - 10, playerRef.current.x + PLAYER_SPEED);
    }
    if (keys.has(' ') || keys.has('ArrowUp')) {
      const now = Date.now();
      if (now - lastShootRef.current > 300) {
        lastShootRef.current = now;
        bulletsRef.current.push({
          x: playerRef.current.x + PLAYER_WIDTH / 2 - 2,
          y: playerRef.current.y - 5,
          speed: -BULLET_SPEED,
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
    const currentInterval = Math.max(5, alienMoveIntervalRef.current - Math.floor((55 - aliveAliens.length) * 0.7));
    
    if (alienMoveTimerRef.current >= currentInterval) {
      alienMoveTimerRef.current = 0;
      soundRef.current.playAlienMove();
      
      let shouldDrop = false;
      const moveAmount = 8 * alienDirectionRef.current;
      
      // Check if any alien hits the edge
      for (const alien of aliveAliens) {
        if ((alienDirectionRef.current > 0 && alien.x + ALIEN_WIDTH + moveAmount > CANVAS_WIDTH - 20) ||
            (alienDirectionRef.current < 0 && alien.x + moveAmount < 20)) {
          shouldDrop = true;
          break;
        }
      }
      
      if (shouldDrop) {
        alienDirectionRef.current *= -1;
        for (const alien of aliensRef.current) {
          if (alien.alive) {
            alien.y += 12;
          }
        }
      } else {
        for (const alien of aliensRef.current) {
          if (alien.alive) {
            alien.x += moveAmount;
          }
        }
      }
      
      // Check if aliens reached bottom
      for (const alien of aliveAliens) {
        if (alien.y + ALIEN_HEIGHT >= playerRef.current.y) {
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
    const shootInterval = Math.max(20, 60 - levelRef.current * 5);
    if (alienShootTimerRef.current >= shootInterval && aliveAliens.length > 0) {
      alienShootTimerRef.current = 0;
      
      // Find bottom-most aliens in each column
      const bottomAliens: Alien[] = [];
      for (let col = 0; col < ALIEN_COLS; col++) {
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
          x: shooter.x + ALIEN_WIDTH / 2 - 2,
          y: shooter.y + ALIEN_HEIGHT,
          speed: ALIEN_BULLET_SPEED + levelRef.current * 0.3,
          isPlayer: false,
        });
      }
    }

    // Mystery ship
    mysteryTimerRef.current++;
    if (!mysteryShipRef.current.active && mysteryTimerRef.current > 600 + Math.random() * 400) {
      mysteryTimerRef.current = 0;
      mysteryShipRef.current.active = true;
      mysteryShipRef.current.direction = Math.random() > 0.5 ? 1 : -1;
      mysteryShipRef.current.x = mysteryShipRef.current.direction > 0 ? -MYSTERY_SHIP_WIDTH : CANVAS_WIDTH;
      soundRef.current.playMystery();
    }
    
    if (mysteryShipRef.current.active) {
      mysteryShipRef.current.x += MYSTERY_SHIP_SPEED * mysteryShipRef.current.direction;
      if (mysteryShipRef.current.x > CANVAS_WIDTH + 50 || mysteryShipRef.current.x < -MYSTERY_SHIP_WIDTH - 50) {
        mysteryShipRef.current.active = false;
      }
    }

    // Update bullets
    bulletsRef.current = bulletsRef.current.filter(bullet => {
      bullet.y += bullet.speed;
      return bullet.y > -10 && bullet.y < CANVAS_HEIGHT + 10;
    });

    // Check bullet-alien collisions
    bulletsRef.current = bulletsRef.current.filter(bullet => {
      if (!bullet.isPlayer) return true;
      
      for (const alien of aliensRef.current) {
        if (!alien.alive) continue;
        if (checkCollision(bullet.x, bullet.y, 4, 8, alien.x, alien.y, ALIEN_WIDTH, ALIEN_HEIGHT)) {
          alien.alive = false;
          let points = 0;
          if (alien.type === 'squid') points = 30;
          else if (alien.type === 'crab') points = 20;
          else points = 10;
          
          scoreRef.current += points;
          setScore(scoreRef.current);
          
          explosionsRef.current.push({ x: alien.x, y: alien.y, frame: 0, maxFrames: 15 });
          scorePopupsRef.current.push({ x: alien.x, y: alien.y, score: points, frame: 0, maxFrames: 40 });
          soundRef.current.playExplosion();
          return false;
        }
      }
      
      // Check mystery ship collision
      if (mysteryShipRef.current.active) {
        if (checkCollision(bullet.x, bullet.y, 4, 8, mysteryShipRef.current.x, mysteryShipRef.current.y, MYSTERY_SHIP_WIDTH, MYSTERY_SHIP_HEIGHT)) {
          const mysteryPoints = [50, 100, 150, 200, 300][Math.floor(Math.random() * 5)];
          scoreRef.current += mysteryPoints;
          setScore(scoreRef.current);
          explosionsRef.current.push({ x: mysteryShipRef.current.x, y: mysteryShipRef.current.y, frame: 0, maxFrames: 20 });
          scorePopupsRef.current.push({ x: mysteryShipRef.current.x, y: mysteryShipRef.current.y, score: mysteryPoints, frame: 0, maxFrames: 50 });
          mysteryShipRef.current.active = false;
          soundRef.current.playExplosion();
          return false;
        }
      }
      
      // Check shield collision
      for (const shield of shieldsRef.current) {
        if (bullet.x >= shield.x && bullet.x <= shield.x + 44 && bullet.y >= shield.y && bullet.y <= shield.y + 32) {
          const pixelSize = 2;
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
      
      // Check player collision
      if (playerInvincibleRef.current <= 0) {
        if (checkCollision(bullet.x, bullet.y, 4, 8, playerRef.current.x, playerRef.current.y, PLAYER_WIDTH, PLAYER_HEIGHT)) {
          livesRef.current--;
          setLives(livesRef.current);
          explosionsRef.current.push({ x: playerRef.current.x, y: playerRef.current.y, frame: 0, maxFrames: 30 });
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
            playerRef.current.x = CANVAS_WIDTH / 2 - PLAYER_WIDTH / 2;
          }
          return false;
        }
      }
      
      // Check shield collision
      for (const shield of shieldsRef.current) {
        if (bullet.x >= shield.x && bullet.x <= shield.x + 44 && bullet.y >= shield.y && bullet.y <= shield.y + 32) {
          const pixelSize = 2;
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

    // Check alien-shield collision (aliens destroy shields when passing through)
    for (const alien of aliveAliens) {
      for (const shield of shieldsRef.current) {
        if (checkCollision(alien.x, alien.y, ALIEN_WIDTH, ALIEN_HEIGHT, shield.x, shield.y, 44, 32)) {
          // Destroy shield pixels in alien's path
          const pixelSize = 2;
          for (let py = 0; py < shield.pixels.length; py++) {
            for (let px = 0; px < shield.pixels[0].length; px++) {
              const worldX = shield.x + px * pixelSize;
              const worldY = shield.y + py * pixelSize;
              if (checkCollision(alien.x, alien.y, ALIEN_WIDTH, ALIEN_HEIGHT, worldX, worldY, pixelSize, pixelSize)) {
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
      popup.y -= 0.5;
      return popup.frame < popup.maxFrames;
    });

    // Check victory
    if (aliveAliens.length === 0) {
      nextLevel();
    }

    // Draw everything
    drawGameScreen(ctx);

    gameLoopRef.current = requestAnimationFrame(gameLoop);
  }, [highScore, initAliens, initShields, nextLevel, checkCollision, damageShield, drawSprite]);

  const drawGameScreen = (ctx: CanvasRenderingContext2D) => {
    // Draw top line
    ctx.strokeStyle = COLORS.line;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, CANVAS_HEIGHT - 80);
    ctx.lineTo(CANVAS_WIDTH, CANVAS_HEIGHT - 80);
    ctx.stroke();

    // Draw bottom line
    ctx.beginPath();
    ctx.moveTo(0, CANVAS_HEIGHT - 30);
    ctx.lineTo(CANVAS_WIDTH, CANVAS_HEIGHT - 30);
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
      
      drawSprite(ctx, sprite, alien.x, alien.y, color, 2.5);
    }

    // Draw mystery ship
    if (mysteryShipRef.current.active) {
      drawSprite(ctx, MYSTERY_SPRITE, mysteryShipRef.current.x, mysteryShipRef.current.y, COLORS.mysteryShip, 2.5);
    }

    // Draw player
    if (playerInvincibleRef.current <= 0 || Math.floor(animFrameRef.current / 4) % 2 === 0) {
      drawSprite(ctx, PLAYER_SPRITE, playerRef.current.x, playerRef.current.y, COLORS.player, 3);
    }

    // Draw shields
    for (const shield of shieldsRef.current) {
      const pixelSize = 2;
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
        ctx.fillStyle = COLORS.bullet;
        ctx.fillRect(bullet.x, bullet.y, 3, 10);
      } else {
        // Zigzag alien bullet
        ctx.fillStyle = COLORS.alienBullet;
        const zigzag = Math.sin(bullet.y * 0.3) * 2;
        ctx.fillRect(bullet.x + zigzag, bullet.y, 3, 8);
      }
    }

    // Draw explosions
    for (const exp of explosionsRef.current) {
      const progress = exp.frame / exp.maxFrames;
      const size = 15 + progress * 20;
      const alpha = 1 - progress;
      
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#FFFF00';
      ctx.fillRect(exp.x + ALIEN_WIDTH/2 - size/2, exp.y + ALIEN_HEIGHT/2 - size/2, size, size);
      ctx.fillStyle = '#FF6600';
      ctx.fillRect(exp.x + ALIEN_WIDTH/2 - size/3, exp.y + ALIEN_HEIGHT/2 - size/3, size*0.66, size*0.66);
      ctx.restore();
    }

    // Draw score popups
    for (const popup of scorePopupsRef.current) {
      const alpha = 1 - popup.frame / popup.maxFrames;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '12px monospace';
      ctx.fillText(popup.score.toString(), popup.x + 10, popup.y);
      ctx.restore();
    }

    // Draw HUD
    ctx.fillStyle = COLORS.score;
    ctx.font = '16px monospace';
    ctx.fillText(`SCORE: ${scoreRef.current}`, 20, 25);
    ctx.fillText(`HIGH SCORE: ${Math.max(highScore, scoreRef.current)}`, CANVAS_WIDTH / 2 - 80, 25);
    ctx.fillText(`LEVEL: ${levelRef.current}`, CANVAS_WIDTH - 140, 25);

    // Draw lives
    ctx.fillStyle = COLORS.text;
    ctx.fillText(`LIVES:`, 20, CANVAS_HEIGHT - 12);
    for (let i = 0; i < livesRef.current - 1; i++) {
      drawSprite(ctx, PLAYER_SPRITE, 100 + i * 40, CANVAS_HEIGHT - 25, COLORS.player, 2);
    }
  };

  const drawMenuScreen = (ctx: CanvasRenderingContext2D) => {
    // Title
    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 52px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('MARCIANITOS', CANVAS_WIDTH / 2, 130);
    
    // Author
    ctx.font = 'bold 22px monospace';
    ctx.fillStyle = '#00FF00';
    ctx.fillText('Francisco Rodrigo', CANVAS_WIDTH / 2, 165);
    
    // Decorative line
    ctx.strokeStyle = '#00FF00';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(CANVAS_WIDTH / 2 - 160, 178);
    ctx.lineTo(CANVAS_WIDTH / 2 + 160, 178);
    ctx.stroke();
    
    // Draw sample aliens with points
    ctx.font = '18px monospace';
    
    drawSprite(ctx, MYSTERY_SPRITE, CANVAS_WIDTH / 2 - 80, 200, COLORS.mysteryShip, 2.5);
    ctx.fillStyle = COLORS.text;
    ctx.fillText('= ? MYSTERY', CANVAS_WIDTH / 2 + 20, 215);
    
    drawSprite(ctx, ALIEN_SPRITES.squid[0], CANVAS_WIDTH / 2 - 80, 250, COLORS.alien1, 2.5);
    ctx.fillStyle = COLORS.text;
    ctx.fillText('= 30 POINTS', CANVAS_WIDTH / 2 + 20, 265);
    
    drawSprite(ctx, ALIEN_SPRITES.crab[0], CANVAS_WIDTH / 2 - 80, 300, COLORS.alien2, 2.5);
    ctx.fillStyle = COLORS.text;
    ctx.fillText('= 20 POINTS', CANVAS_WIDTH / 2 + 20, 315);
    
    drawSprite(ctx, ALIEN_SPRITES.octopus[0], CANVAS_WIDTH / 2 - 80, 350, COLORS.alien3, 2.5);
    ctx.fillStyle = COLORS.text;
    ctx.fillText('= 10 POINTS', CANVAS_WIDTH / 2 + 20, 365);

    // Instructions
    ctx.fillStyle = COLORS.score;
    ctx.font = '20px monospace';
    ctx.fillText('PRESS ENTER OR CLICK TO START', CANVAS_WIDTH / 2, 440);
    
    ctx.fillStyle = COLORS.text;
    ctx.font = '14px monospace';
    ctx.fillText('← → or A/D to move | SPACE to shoot | P to pause', CANVAS_WIDTH / 2, 480);
    
    ctx.fillStyle = '#888888';
    ctx.font = '14px monospace';
    ctx.fillText(`HIGH SCORE: ${highScore}`, CANVAS_WIDTH / 2, 520);
    
    ctx.textAlign = 'left';
  };

  const drawGameOverScreen = (ctx: CanvasRenderingContext2D) => {
    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', CANVAS_WIDTH / 2, 200);
    
    ctx.font = '24px monospace';
    ctx.fillText(`FINAL SCORE: ${scoreRef.current}`, CANVAS_WIDTH / 2, 280);
    
    if (scoreRef.current >= highScore && scoreRef.current > 0) {
      ctx.fillStyle = COLORS.score;
      ctx.fillText('NEW HIGH SCORE!', CANVAS_WIDTH / 2, 330);
    }
    
    ctx.fillStyle = COLORS.text;
    ctx.font = '18px monospace';
    ctx.fillText('PRESS ENTER OR CLICK TO RESTART', CANVAS_WIDTH / 2, 420);
    ctx.textAlign = 'left';
  };

  const drawVictoryScreen = (ctx: CanvasRenderingContext2D) => {
    ctx.fillStyle = COLORS.score;
    ctx.font = 'bold 48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('VICTORY!', CANVAS_WIDTH / 2, 200);
    
    ctx.font = '24px monospace';
    ctx.fillStyle = COLORS.text;
    ctx.fillText(`SCORE: ${scoreRef.current}`, CANVAS_WIDTH / 2, 280);
    
    ctx.font = '18px monospace';
    ctx.fillText('PRESS ENTER OR CLICK TO CONTINUE', CANVAS_WIDTH / 2, 420);
    ctx.textAlign = 'left';
  };

  const drawPauseOverlay = (ctx: CanvasRenderingContext2D) => {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 36px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
    ctx.font = '18px monospace';
    ctx.fillText('Press P to resume', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 40);
    ctx.textAlign = 'left';
  };

  // Main game loop
  useEffect(() => {
    gameLoopRef.current = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(gameLoopRef.current);
  }, [gameLoop]);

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
      
      // Prevent scrolling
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

  // Click/touch to start
  const handleCanvasClick = () => {
    if (gameStateRef.current === 'menu' || gameStateRef.current === 'gameover') {
      startGame();
    }
  };

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center">
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          onClick={handleCanvasClick}
          className="border-2 border-green-500 cursor-crosshair"
          style={{ imageRendering: 'pixelated' }}
        />
      </div>
      
      {/* Mobile controls */}
      <div className="md:hidden mt-4 flex gap-4">
        <button
          onTouchStart={() => keysRef.current.add('ArrowLeft')}
          onTouchEnd={() => keysRef.current.delete('ArrowLeft')}
          className="w-16 h-16 bg-green-800 border-2 border-green-400 rounded-lg text-white text-2xl active:bg-green-600"
        >
          ←
        </button>
        <button
          onTouchStart={() => keysRef.current.add(' ')}
          onTouchEnd={() => keysRef.current.delete(' ')}
          className="w-16 h-16 bg-red-800 border-2 border-red-400 rounded-lg text-white text-xl active:bg-red-600"
        >
          FIRE
        </button>
        <button
          onTouchStart={() => keysRef.current.add('ArrowRight')}
          onTouchEnd={() => keysRef.current.delete('ArrowRight')}
          className="w-16 h-16 bg-green-800 border-2 border-green-400 rounded-lg text-white text-2xl active:bg-green-600"
        >
          →
        </button>
      </div>
      
      <div className="mt-4 text-green-400 text-sm font-mono text-center">
        <p>← → Move | SPACE Shoot | P Pause</p>
      </div>
    </div>
  );
}

export default App;

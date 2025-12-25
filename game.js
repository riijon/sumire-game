// キャンバスとコンテキストの設定
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
canvas.width = 800;
canvas.height = 600;

// サウンド管理
const SoundManager = {
    audioContext: null,
    bgmGain: null,
    sfxGain: null,
    bgmOscillator: null,
    bgmPlaying: false,
    
    // オーディオコンテキストの初期化
    init() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.bgmGain = this.audioContext.createGain();
            this.sfxGain = this.audioContext.createGain();
            this.bgmGain.connect(this.audioContext.destination);
            this.sfxGain.connect(this.audioContext.destination);
            this.bgmGain.gain.value = 0.3; // BGM音量
            this.sfxGain.gain.value = 0.5; // 効果音量
        } catch (e) {
            console.log('Audio not supported');
        }
    },
    
    // BGMを開始
    startBGM() {
        if (!this.audioContext || this.bgmPlaying) return;
        try {
            this.bgmPlaying = true;
            // メロディーを生成（シンプルなループ）
            this.playBGMLoop();
        } catch (e) {
            console.log('BGM error:', e);
        }
    },
    
    // BGMループ
    playBGMLoop() {
        if (!this.bgmPlaying || !this.audioContext) return;
        
        // より良いメロディー（ドレミファソラシド）
        const melody = [
            { freq: 262, duration: 200 }, // ド
            { freq: 294, duration: 200 }, // レ
            { freq: 330, duration: 200 }, // ミ
            { freq: 349, duration: 200 }, // ファ
            { freq: 392, duration: 200 }, // ソ
            { freq: 440, duration: 200 }, // ラ
            { freq: 494, duration: 200 }, // シ
            { freq: 523, duration: 400 }, // ド（高）
            { freq: 494, duration: 200 }, // シ
            { freq: 440, duration: 200 }, // ラ
            { freq: 392, duration: 200 }, // ソ
            { freq: 349, duration: 200 }, // ファ
            { freq: 330, duration: 200 }, // ミ
            { freq: 294, duration: 200 }, // レ
            { freq: 262, duration: 400 }  // ド
        ];
        
        let noteIndex = 0;
        
        const playNote = () => {
            if (!this.bgmPlaying || !this.audioContext) return;
            
            const note = melody[noteIndex];
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(note.freq, this.audioContext.currentTime);
            
            gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.06, this.audioContext.currentTime + 0.05);
            gainNode.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + note.duration / 1000);
            
            oscillator.connect(gainNode);
            gainNode.connect(this.bgmGain);
            
            oscillator.start();
            oscillator.stop(this.audioContext.currentTime + note.duration / 1000);
            
            noteIndex = (noteIndex + 1) % melody.length;
            setTimeout(playNote, note.duration);
        };
        
        playNote();
    },
    
    // BGMを停止
    stopBGM() {
        this.bgmPlaying = false;
        if (this.bgmOscillator) {
            this.bgmOscillator.stop();
            this.bgmOscillator = null;
        }
    },
    
    // 効果音を再生
    playSound(frequency, duration, type = 'sine', volume = 0.3) {
        if (!this.audioContext) return;
        
        try {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.type = type;
            oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
            
            gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(volume, this.audioContext.currentTime + 0.01);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
            
            oscillator.connect(gainNode);
            gainNode.connect(this.sfxGain);
            
            oscillator.start();
            oscillator.stop(this.audioContext.currentTime + duration);
        } catch (e) {
            console.log('Sound error:', e);
        }
    },
    
    // コイン取得音
    playCoinSound() {
        this.playSound(800, 0.1, 'sine', 0.2);
        setTimeout(() => this.playSound(1000, 0.1, 'sine', 0.2), 50);
    },
    
    // 敵を倒す音
    playEnemyDefeatSound() {
        this.playSound(400, 0.15, 'square', 0.3);
        setTimeout(() => this.playSound(600, 0.15, 'square', 0.3), 100);
    },
    
    // アイテム取得音
    playItemSound() {
        this.playSound(600, 0.1, 'sine', 0.3);
        setTimeout(() => this.playSound(800, 0.1, 'sine', 0.3), 80);
        setTimeout(() => this.playSound(1000, 0.15, 'sine', 0.3), 160);
    },
    
    // ジャンプ音
    playJumpSound() {
        this.playSound(400, 0.1, 'sine', 0.2);
    },
    
    // ダメージ音
    playDamageSound() {
        this.playSound(150, 0.2, 'sawtooth', 0.4);
        setTimeout(() => this.playSound(100, 0.2, 'sawtooth', 0.4), 100);
    },
    
    // トランポリン音
    playTrampolineSound() {
        this.playSound(300, 0.1, 'sine', 0.3);
        setTimeout(() => this.playSound(500, 0.15, 'sine', 0.3), 50);
    },
    
    // ステージクリア音
    playStageClearSound() {
        const notes = [523, 659, 784, 1047];
        notes.forEach((freq, i) => {
            setTimeout(() => {
                this.playSound(freq, 0.3, 'sine', 0.4);
            }, i * 150);
        });
    },
    
    // ゲームオーバー音
    playGameOverSound() {
        this.playSound(200, 0.3, 'sawtooth', 0.5);
        setTimeout(() => this.playSound(150, 0.4, 'sawtooth', 0.5), 300);
    }
};

// サウンドマネージャーを初期化
SoundManager.init();

// ゲーム状態
let score = 0;
let lives = 5; // 残機を増やす
let gameRunning = false; // レベル選択まで待機
let gameCleared = false;
let selectedLevel = null; // 選択されたレベル
let playerLevel = 1; // プレイヤーレベル
let selectedCharacter = { // 選択されたキャラクターのパーツ
    color: 'pink',
    shoes: 'none',
    clothes: 'none',
    accessory: 'none',
    background: 'sky', // デフォルトは空
    name: 'スミレ' // デフォルトの名前
};

// 背景色の設定
const backgroundSettings = {
    sky: { top: '#87CEEB', bottom: '#98D8C8' },
    sunset: { top: '#FF6B6B', bottom: '#FFD93D' },
    ocean: { top: '#4ECDC4', bottom: '#44A3A7' },
    forest: { top: '#98D8C8', bottom: '#7BC8A8' },
    purple: { top: '#DDA0DD', bottom: '#BA55D3' },
    night: { top: '#2C3E50', bottom: '#34495E' }
};
let currentStage = 1; // 現在のステージ
const maxStages = 4; // 最大ステージ数（隠しステージ含む）

// キャラクターの色設定
const characterColors = {
    pink: { main: '#FFB6C1', border: '#FF91A4' },
    blue: { main: '#87CEEB', border: '#6BB6FF' },
    green: { main: '#98D8C8', border: '#7BC8A8' },
    yellow: { main: '#FFD700', border: '#FFC125' },
    purple: { main: '#DDA0DD', border: '#DA70D6' },
    orange: { main: '#FFA07A', border: '#FF8C69' }
};

// パーツの設定
const partSettings = {
    shoes: {
        none: null,
        sneakers: { color: '#FFFFFF', border: '#333333' },
        boots: { color: '#8B4513', border: '#654321' },
        sandals: { color: '#FFD700', border: '#FFA500' },
        highheels: { color: '#FF1493', border: '#DC143C' }
    },
    clothes: {
        none: null,
        tshirt: { color: '#4169E1', border: '#0000CD' },
        dress: { color: '#FF69B4', border: '#FF1493' },
        jacket: { color: '#2F4F4F', border: '#000000' },
        cape: { color: '#8B0000', border: '#DC143C' }
    },
    accessory: {
        none: null,
        hat: { color: '#FFD700', border: '#FFA500', type: 'hat' },
        crown: { color: '#FFD700', border: '#FFA500', type: 'crown' },
        bow: { color: '#FF69B4', border: '#FF1493', type: 'bow' },
        glasses: { color: '#000000', border: '#333333', type: 'glasses' }
    }
};

// プレイヤー（カービー風）
const player = {
    x: 50,
    y: 300,
    width: 40,
    height: 40,
    velocityX: 0,
    velocityY: 0,
    speed: 6, // 移動速度を上げる
    jumpPower: -15, // ジャンプの高さ
    onGround: false,
    color: '#FFB6C1', // カービーのピンク色
    bitten: false, // 噛み付かれた状態
    biteTimer: 0, // 噛み付き演出のタイマー
    biteAngle: 0, // 噛み付きの角度
    crouching: false, // しゃがんでいる状態
    respawning: false, // リスポーン中
    respawnTimer: 0, // リスポーンタイマー
    invincible: false, // 無敵状態（大きな猫からのダメージ用）
    invincibleTimer: 0 // 無敵タイマー
};

// プラットフォーム（ステージごとに異なる配置）
let platforms = [];

// ステージごとのプラットフォーム配置
const stagePlatforms = {
    1: [
        { x: 0, y: 550, width: 200, height: 50, type: 'wood' },
        { x: 250, y: 500, width: 150, height: 50, type: 'brick' },
        { x: 450, y: 450, width: 150, height: 50, type: 'wood' },
        { x: 650, y: 400, width: 150, height: 50, type: 'brick' },
        { x: 200, y: 350, width: 150, height: 50, type: 'wood' },
        { x: 400, y: 300, width: 100, height: 50, type: 'sparkle', hit: false }, // キラキラ光るブロック
        { x: 600, y: 250, width: 150, height: 50, type: 'wood' },
        { x: 0, y: 200, width: 200, height: 50, type: 'brick' },
        { x: 300, y: 150, width: 250, height: 50, type: 'wood' },
        { x: 550, y: 100, width: 250, height: 50, type: 'brick' },
        { x: 500, y: 450, width: 80, height: 20, type: 'trampoline', bounceState: 0 } // トランポリン
    ],
    2: [
        { x: 0, y: 550, width: 150, height: 50, type: 'brick' },
        { x: 200, y: 480, width: 120, height: 50, type: 'wood' },
        { x: 400, y: 420, width: 100, height: 50, type: 'brick' },
        { x: 600, y: 360, width: 150, height: 50, type: 'wood' },
        { x: 100, y: 320, width: 120, height: 50, type: 'brick' },
        { x: 350, y: 280, width: 100, height: 50, type: 'sparkle', hit: false }, // キラキラ光るブロック
        { x: 550, y: 240, width: 120, height: 50, type: 'wood' },
        { x: 0, y: 180, width: 150, height: 50, type: 'brick' },
        { x: 250, y: 140, width: 120, height: 50, type: 'wood' },
        { x: 450, y: 100, width: 200, height: 50, type: 'brick' },
        { x: 700, y: 60, width: 100, height: 50, type: 'wood' },
        { x: 300, y: 400, width: 80, height: 20, type: 'trampoline', bounceState: 0 }, // トランポリン
        { x: 150, y: 250, width: 80, height: 20, type: 'trampoline', bounceState: 0 } // トランポリン
    ],
    3: [
        { x: 0, y: 550, width: 200, height: 50, type: 'wood' },
        { x: 250, y: 500, width: 150, height: 50, type: 'brick' },
        { x: 450, y: 450, width: 150, height: 50, type: 'wood' },
        { x: 650, y: 400, width: 150, height: 50, type: 'brick' },
        { x: 200, y: 350, width: 150, height: 50, type: 'wood' },
        { x: 400, y: 300, width: 100, height: 50, type: 'sparkle', hit: false }, // キラキラ光るブロック
        { x: 600, y: 250, width: 150, height: 50, type: 'wood' },
        { x: 0, y: 200, width: 200, height: 50, type: 'brick' },
        { x: 300, y: 150, width: 250, height: 50, type: 'wood' },
        { x: 550, y: 100, width: 250, height: 50, type: 'brick' },
        { x: 350, y: 450, width: 80, height: 20, type: 'trampoline', bounceState: 0 }, // トランポリン
        { x: 100, y: 300, width: 80, height: 20, type: 'trampoline', bounceState: 0 }, // トランポリン
        { x: 650, y: 150, width: 80, height: 20, type: 'trampoline', bounceState: 0 } // トランポリン
    ],
    4: [ // 隠しステージ（難易度高め）
        { x: 0, y: 550, width: 100, height: 50, type: 'brick' },
        { x: 150, y: 500, width: 100, height: 50, type: 'wood' },
        { x: 300, y: 450, width: 100, height: 50, type: 'brick' },
        { x: 500, y: 400, width: 100, height: 50, type: 'wood' },
        { x: 700, y: 350, width: 100, height: 50, type: 'brick' },
        { x: 100, y: 300, width: 100, height: 50, type: 'sparkle', hit: false }, // キラキラ光るブロック
        { x: 350, y: 250, width: 100, height: 50, type: 'wood' },
        { x: 600, y: 200, width: 100, height: 50, type: 'brick' },
        { x: 0, y: 150, width: 100, height: 50, type: 'wood' },
        { x: 250, y: 100, width: 100, height: 50, type: 'brick' },
        { x: 500, y: 50, width: 100, height: 50, type: 'wood' },
        { x: 200, y: 400, width: 80, height: 20, type: 'trampoline', bounceState: 0 }, // トランポリン
        { x: 450, y: 300, width: 80, height: 20, type: 'trampoline', bounceState: 0 }, // トランポリン
        { x: 700, y: 200, width: 80, height: 20, type: 'trampoline', bounceState: 0 }, // トランポリン
        { x: 150, y: 100, width: 80, height: 20, type: 'trampoline', bounceState: 0 } // トランポリン
    ]
};

// ステージごとのゴール位置
const stageGoals = {
    1: { x: 750, y: 20, width: 60, height: 80, flagY: 20 },
    2: { x: 720, y: 10, width: 60, height: 80, flagY: 20 },
    3: { x: 750, y: 20, width: 60, height: 80, flagY: 20 },
    4: { x: 700, y: 10, width: 60, height: 80, flagY: 20 } // 隠しステージ
};

// キラキラブロックから出るアイテム
const items = [];

// ゴール（ステージごとに異なる位置）
let goal = {
    x: 750,
    y: 20,
    width: 60,
    height: 80,
    flagY: 20 // 旗のY位置（アニメーション用）
};

// 敵（猫のデザイン用の色とアニメーション - リアルな猫の色）
const catColors = [
    { body: '#FF8C42', ear: '#D2691E', stripe: '#8B4513', type: 'tora' }, // 茶トラ猫
    { body: '#D2691E', ear: '#654321', stripe: '#000000', type: 'tora' }, // キジトラ猫
    { body: '#F5F5DC', ear: '#E0E0E0', stripe: null, type: 'white' }, // 白猫
    { body: '#2F2F2F', ear: '#1A1A1A', stripe: null, type: 'black' }, // 黒猫
    { body: '#708090', ear: '#556B2F', stripe: null, type: 'gray' }  // グレー猫（ブルー）
];
let animationFrame = 0;

// 敵（猫）- レベルに応じて動的に生成
let enemies = [];

// 大きな動かない猫（ステージごとに異なる位置）
let bigStaticCat = {
    x: 680,
    y: 50,
    width: 80,
    height: 80,
    colorIndex: 3, // 黒猫
    tailAngle: 0
};

// ステージごとの大きい猫の位置（プラットフォームの上に配置）
const stageBigCatPositions = {
    1: { x: 680, y: 20 }, // ゴール付近のプラットフォーム上（y: 100のプラットフォーム上）
    2: { x: 100, y: 430 }, // 左下のプラットフォーム上（y: 480のプラットフォーム上）
    3: { x: 400, y: 200 },  // 中央のプラットフォーム上（y: 250のプラットフォーム上）
    4: { x: 600, y: 150 }   // 隠しステージ（y: 200のプラットフォーム上）
};

// 食べた時のエフェクト
const eatEffects = [];

// 噛み付きエフェクト
const biteEffects = [];

// 画面中央の大きなエフェクト（血のエフェクト）
let centerEffect = null;
let bloodParticles = [];

// 紙吹雪エフェクト（全ステージクリア時）
let confettiParticles = [];
let confettiActive = false;

// コインの種類設定
const coinTypes = {
    gold: { color: '#FFD700', border: '#FFA500', value: 50, name: '金' },
    silver: { color: '#C0C0C0', border: '#808080', value: 30, name: '銀' },
    bronze: { color: '#CD7F32', border: '#8B4513', value: 20, name: '銅' },
    diamond: { color: '#B9F2FF', border: '#00CED1', value: 100, name: 'ダイヤ' },
    rare: { color: '#FF1493', border: '#8B008B', value: 150, name: 'レア' }
};

// コイン（種類と位置を追加、数を増やす）
let coins = [
    // ステージ1用のコイン（後でステージごとに設定）
];

// キー入力
const keys = {};

window.addEventListener('keydown', (e) => {
    keys[e.key] = true;
});

window.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// ============================================
// スマホ対応 - タッチコントロール
// ============================================

// デバイス判定
function isTouchDevice() {
    return ('ontouchstart' in window) || 
           (navigator.maxTouchPoints > 0) || 
           (navigator.msMaxTouchPoints > 0) ||
           (window.innerWidth <= 900);
}

// タッチコントローラーの設定
function setupTouchControls() {
    const touchControls = document.getElementById('touchControls');
    const btnLeft = document.getElementById('btnLeft');
    const btnRight = document.getElementById('btnRight');
    const btnJump = document.getElementById('btnJump');
    
    if (!touchControls || !btnLeft || !btnRight || !btnJump) return;
    
    // 左ボタン
    const handleLeftStart = (e) => {
        e.preventDefault();
        keys['ArrowLeft'] = true;
        btnLeft.classList.add('active');
    };
    const handleLeftEnd = (e) => {
        e.preventDefault();
        keys['ArrowLeft'] = false;
        btnLeft.classList.remove('active');
    };
    
    btnLeft.addEventListener('touchstart', handleLeftStart, { passive: false });
    btnLeft.addEventListener('touchend', handleLeftEnd, { passive: false });
    btnLeft.addEventListener('touchcancel', handleLeftEnd, { passive: false });
    btnLeft.addEventListener('mousedown', handleLeftStart);
    btnLeft.addEventListener('mouseup', handleLeftEnd);
    btnLeft.addEventListener('mouseleave', handleLeftEnd);
    
    // 右ボタン
    const handleRightStart = (e) => {
        e.preventDefault();
        keys['ArrowRight'] = true;
        btnRight.classList.add('active');
    };
    const handleRightEnd = (e) => {
        e.preventDefault();
        keys['ArrowRight'] = false;
        btnRight.classList.remove('active');
    };
    
    btnRight.addEventListener('touchstart', handleRightStart, { passive: false });
    btnRight.addEventListener('touchend', handleRightEnd, { passive: false });
    btnRight.addEventListener('touchcancel', handleRightEnd, { passive: false });
    btnRight.addEventListener('mousedown', handleRightStart);
    btnRight.addEventListener('mouseup', handleRightEnd);
    btnRight.addEventListener('mouseleave', handleRightEnd);
    
    // ジャンプボタン
    const handleJumpStart = (e) => {
        e.preventDefault();
        keys[' '] = true;
        btnJump.classList.add('active');
    };
    const handleJumpEnd = (e) => {
        e.preventDefault();
        keys[' '] = false;
        btnJump.classList.remove('active');
    };
    
    btnJump.addEventListener('touchstart', handleJumpStart, { passive: false });
    btnJump.addEventListener('touchend', handleJumpEnd, { passive: false });
    btnJump.addEventListener('touchcancel', handleJumpEnd, { passive: false });
    btnJump.addEventListener('mousedown', handleJumpStart);
    btnJump.addEventListener('mouseup', handleJumpEnd);
    btnJump.addEventListener('mouseleave', handleJumpEnd);
}

// タッチコントローラーの表示/非表示
function showTouchControls(show) {
    const touchControls = document.getElementById('touchControls');
    if (touchControls) {
        if (show && isTouchDevice()) {
            touchControls.classList.remove('hidden');
        } else {
            touchControls.classList.add('hidden');
        }
    }
}

// キャンバスサイズのレスポンシブ対応
function resizeCanvas() {
    const container = document.querySelector('.game-container');
    if (!container) return;
    
    const maxWidth = Math.min(window.innerWidth - 20, 800);
    const aspectRatio = 800 / 600;
    
    if (window.innerWidth <= 600) {
        canvas.style.width = '100%';
        canvas.style.height = 'auto';
    } else {
        canvas.style.width = Math.min(maxWidth, 800) + 'px';
        canvas.style.height = Math.min(maxWidth / aspectRatio, 600) + 'px';
    }
}

// 初期化
window.addEventListener('resize', resizeCanvas);

// タッチコントロールの初期化
document.addEventListener('DOMContentLoaded', () => {
    setupTouchControls();
    resizeCanvas();
});

// 衝突検出（AABB）
function checkCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

// プラットフォームとの衝突検出
function checkPlatformCollision() {
    player.onGround = false;
    
    // しゃがんでいる時の実際の高さを計算
    const actualHeight = player.crouching ? player.height * 0.7 : player.height;
    
    for (let platform of platforms) {
        // しゃがみを考慮した衝突判定用の矩形
        const playerRect = {
            x: player.x,
            y: player.y,
            width: player.width,
            height: actualHeight
        };
        
        if (checkCollision(playerRect, platform)) {
            // プレイヤーがプラットフォームの上にいる
            if (player.velocityY > 0 && player.y < platform.y) {
                // トランポリンの場合、高く跳ねる
                if (platform.type === 'trampoline') {
                    player.y = platform.y - actualHeight;
                    player.velocityY = -25; // 通常のジャンプより強く跳ねる
                    player.onGround = false;
                    SoundManager.playTrampolineSound();
                    // トランポリンのバウンスアニメーション
                    platform.bounceState = 1;
                    // トランポリンエフェクトを作成
                    createTrampolineEffect(platform.x + platform.width / 2, platform.y);
                } else {
                    player.y = platform.y - actualHeight;
                    player.velocityY = 0;
                    player.onGround = true;
                }
            }
            // プレイヤーがプラットフォームの下から当たった
            else if (player.velocityY < 0 && player.y > platform.y) {
                // キラキラブロックの場合、アイテムを出す
                if (platform.type === 'sparkle' && !platform.hit) {
                    platform.hit = true;
                    // アイテムを生成
                    items.push({
                        x: platform.x + platform.width / 2 - 15,
                        y: platform.y - 30,
                        width: 30,
                        height: 30,
                        velocityY: -6, // 上に飛ぶ（少しゆっくり）
                        collected: false,
                        bounce: 0
                    });
                }
                player.y = platform.y + platform.height;
                player.velocityY = 0;
            }
            // 左右の衝突
            else if (player.velocityX > 0) {
                player.x = platform.x - player.width;
            } else if (player.velocityX < 0) {
                player.x = platform.x + platform.width;
            }
        }
    }
    
    // 地面との衝突（しゃがみを考慮）
    if (player.y + actualHeight > canvas.height) {
        player.y = canvas.height - actualHeight;
        player.velocityY = 0;
        player.onGround = true;
    }
    
    // 画面外に出ないように
    if (player.x < 0) player.x = 0;
    if (player.x + player.width > canvas.width) player.x = canvas.width - player.width;
}

// エフェクトの更新
function updateEatEffects() {
    for (let i = eatEffects.length - 1; i >= 0; i--) {
        const effect = eatEffects[i];
        effect.life--;
        effect.particles.forEach(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.vy += 0.3; // 重力
            particle.vx *= 0.98; // 空気抵抗
            particle.alpha -= 0.015;
            particle.rotation += particle.rotationSpeed;
            // スケールアニメーション（拡大して縮小）
            const progress = 1 - (effect.life / 60);
            if (progress < 0.3) {
                particle.scale = 1 + progress * 2; // 拡大
            } else {
                particle.scale = Math.max(0.5, 1.6 - (progress - 0.3) * 1.5); // 縮小
            }
        });
        
        if (effect.life <= 0) {
            eatEffects.splice(i, 1);
        }
    }
}

// 食べたエフェクトを作成（猫を倒した時の派手なエフェクト）
function createEatEffect(x, y) {
    const particles = [];
    
    // 星型のパーティクルを追加
    for (let i = 0; i < 15; i++) {
        const angle = (i / 15) * Math.PI * 2;
        const speed = Math.random() * 10 + 5;
        particles.push({
            x: x,
            y: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: Math.random() * 8 + 6,
            alpha: 1,
            color: ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8'][Math.floor(Math.random() * 6)],
            type: 'star',
            rotation: Math.random() * Math.PI * 2,
            rotationSpeed: (Math.random() - 0.5) * 0.3,
            scale: 1
        });
    }
    
    // ハート型のパーティクルを追加
    for (let i = 0; i < 8; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 8 + 4;
        particles.push({
            x: x,
            y: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 3,
            size: Math.random() * 6 + 4,
            alpha: 1,
            color: '#FF69B4',
            type: 'heart',
            rotation: Math.random() * Math.PI * 2,
            rotationSpeed: (Math.random() - 0.5) * 0.2,
            scale: 1
        });
    }
    
    // 円形のパーティクル（キラキラ）
    for (let i = 0; i < 12; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 6 + 3;
        particles.push({
            x: x,
            y: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: Math.random() * 4 + 2,
            alpha: 1,
            color: '#FFFFFF',
            type: 'sparkle',
            rotation: Math.random() * Math.PI * 2,
            rotationSpeed: (Math.random() - 0.5) * 0.4,
            scale: 1
        });
    }
    
    eatEffects.push({
        particles: particles,
        life: 60 // エフェクトの持続時間を長く
    });
}

// トランポリンエフェクトを作成
function createTrampolineEffect(x, y) {
    const particles = [];
    
    // 上向きのパーティクル（跳ねる感じ）
    for (let i = 0; i < 10; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.5; // 上向き
        const speed = Math.random() * 8 + 5;
        particles.push({
            x: x + (Math.random() - 0.5) * 40,
            y: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: Math.random() * 6 + 4,
            alpha: 1,
            color: ['#87CEEB', '#4169E1', '#1E90FF', '#FFFFFF'][Math.floor(Math.random() * 4)],
            life: 30
        });
    }
    
    // 星型のパーティクル
    for (let i = 0; i < 5; i++) {
        const angle = (i / 5) * Math.PI * 2;
        const speed = Math.random() * 6 + 4;
        particles.push({
            x: x,
            y: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 3, // 上向きに
            size: Math.random() * 5 + 3,
            alpha: 1,
            color: '#FFD700',
            type: 'star',
            life: 40
        });
    }
    
    eatEffects.push({
        particles: particles,
        life: 40
    });
}

// 噛み付きエフェクトを作成
function createBiteEffect(x, y, angle) {
    const particles = [];
    // 歯型のパーティクル
    for (let i = 0; i < 8; i++) {
        const offsetAngle = angle + (Math.random() - 0.5) * 0.5;
        const distance = 15 + Math.random() * 10;
        particles.push({
            x: x + Math.cos(offsetAngle) * distance,
            y: y + Math.sin(offsetAngle) * distance,
            vx: Math.cos(offsetAngle) * 3,
            vy: Math.sin(offsetAngle) * 3,
            size: Math.random() * 4 + 2,
            alpha: 1,
            color: '#FF6B6B' // 赤い歯型
        });
    }
    biteEffects.push({
        particles: particles,
        life: 40
    });
}

// 噛み付きエフェクトの更新
function updateBiteEffects() {
    for (let i = biteEffects.length - 1; i >= 0; i--) {
        const effect = biteEffects[i];
        effect.life--;
        effect.particles.forEach(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.vy += 0.2; // 重力
            particle.alpha -= 0.025;
        });
        
        if (effect.life <= 0) {
            biteEffects.splice(i, 1);
        }
    }
    
    // 画面中央のエフェクトの更新
    if (centerEffect) {
        centerEffect.life--;
        centerEffect.rotation += 0.05;
        
        // スケールアニメーション（拡大して縮小）
        const progress = 1 - (centerEffect.life / 60);
        if (progress < 0.5) {
            centerEffect.scale = progress * 2; // 0から1まで拡大
        } else {
            centerEffect.scale = 2 - progress * 2; // 1から0まで縮小
        }
        
        // アルファアニメーション
        centerEffect.alpha = Math.max(0, centerEffect.life / 60);
        
        // 血のパーティクルの更新
        for (let i = bloodParticles.length - 1; i >= 0; i--) {
            const particle = bloodParticles[i];
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.vy += 0.4; // 重力
            particle.vx *= 0.98; // 空気抵抗
            particle.rotation += particle.rotationSpeed;
            particle.life--;
            particle.alpha = Math.max(0, particle.life / 60);
            
            if (particle.life <= 0) {
                bloodParticles.splice(i, 1);
            }
        }
        
        if (centerEffect.life <= 0) {
            centerEffect = null;
            bloodParticles = [];
        }
    }
    
    // 紙吹雪エフェクトの更新
    if (confettiActive) {
        for (let i = confettiParticles.length - 1; i >= 0; i--) {
            const particle = confettiParticles[i];
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.vy += 0.3; // 重力
            particle.vx *= 0.99; // 空気抵抗
            particle.rotation += particle.rotationSpeed;
            particle.life--;
            
            // 画面外に出たら削除
            if (particle.y > canvas.height + 50 || particle.life <= 0) {
                confettiParticles.splice(i, 1);
            }
        }
        
        // 紙吹雪が全て消えたら終了
        if (confettiParticles.length === 0) {
            confettiActive = false;
        }
    }
}

// 紙吹雪エフェクトを作成
function createConfetti() {
    confettiParticles = [];
    confettiActive = true;
    
    // カラフルな紙吹雪を生成
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2'];
    
    for (let i = 0; i < 150; i++) {
        const angle = (Math.random() * Math.PI * 2);
        const speed = Math.random() * 8 + 3;
        const x = Math.random() * canvas.width;
        const y = -20 - Math.random() * 100; // 画面上部から開始
        
        confettiParticles.push({
            x: x,
            y: y,
            vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 2,
            vy: Math.sin(angle) * speed + Math.random() * 2,
            size: Math.random() * 8 + 4,
            color: colors[Math.floor(Math.random() * colors.length)],
            rotation: Math.random() * Math.PI * 2,
            rotationSpeed: (Math.random() - 0.5) * 0.2,
            life: 300 + Math.random() * 200 // 長めに表示
        });
    }
}

// 敵の更新
function updateEnemies() {
    for (let enemy of enemies) {
        // 食べられた敵のアニメーション
        if (enemy.eaten) {
            enemy.scale -= 0.1;
            enemy.y += 2;
            if (enemy.scale <= 0) {
                enemy.x = -100;
                enemy.eaten = false;
                enemy.scale = 1;
            }
            continue;
        }
        
        // バウンスアニメーション用の更新
        enemy.bounce = Math.sin(animationFrame * 0.1 + enemy.x * 0.01);
        
        // しっぽの角度を更新
        enemy.tailAngle = Math.sin(animationFrame * 0.2 + enemy.x * 0.05) * 0.5;
        
        enemy.x += enemy.velocityX;
        
        // 敵が画面外に出たら反転
        if (enemy.x < 0 || enemy.x + enemy.width > canvas.width) {
            enemy.velocityX *= -1;
        }
        
        // 敵がプラットフォームの端に来たら反転
        for (let platform of platforms) {
            if (checkCollision(enemy, platform)) {
                enemy.velocityX *= -1;
                break;
            }
        }
        
        // プレイヤーとの衝突
        if (checkCollision(player, enemy)) {
            // プレイヤーが敵の上から踏んだ場合（食べる）
            if (player.velocityY > 0 && player.y < enemy.y) {
                enemy.eaten = true;
                player.velocityY = -8; // 少しバウンス
                createEatEffect(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);
                SoundManager.playEnemyDefeatSound();
                score += 100;
                updateScore();
            } else {
                // プレイヤーが敵に当たった（噛み付かれた）
                if (!player.bitten) {
                    player.bitten = true;
                    player.biteTimer = 60; // 60フレーム間演出
                    player.biteAngle = Math.atan2(enemy.y - player.y, enemy.x - player.x);
                    
                    // 噛み付きエフェクトを作成
                    createBiteEffect(player.x + player.width / 2, player.y + player.height / 2, player.biteAngle);
                    SoundManager.playDamageSound();
                    
                    // 画面中央の大きなエフェクトを作成（血のエフェクト）
                    centerEffect = {
                        life: 60,
                        scale: 0,
                        rotation: 0,
                        alpha: 1
                    };
                    
                    // 血のパーティクルを作成
                    bloodParticles = [];
                    for (let i = 0; i < 30; i++) {
                        const angle = (Math.random() * Math.PI * 2);
                        const speed = Math.random() * 8 + 3;
                        bloodParticles.push({
                            x: canvas.width / 2,
                            y: canvas.height / 2,
                            vx: Math.cos(angle) * speed,
                            vy: Math.sin(angle) * speed,
                            size: Math.random() * 8 + 4,
                            life: 60,
                            alpha: 1,
                            rotation: Math.random() * Math.PI * 2,
                            rotationSpeed: (Math.random() - 0.5) * 0.2
                        });
                    }
                    
                    lives--;
                    updateLives();
                    
                    if (lives <= 0) {
                        gameOver();
                    }
                }
            }
        }
    }
}

// コインの更新
function updateCoins() {
    for (let coin of coins) {
        if (!coin.collected && checkCollision(player, coin)) {
            coin.collected = true;
            const coinType = coinTypes[coin.type || 'gold'];
            SoundManager.playCoinSound();
            score += coinType.value;
            updateScore();
        }
    }
}

// アイテムの更新
function updateItems() {
    for (let i = items.length - 1; i >= 0; i--) {
        const item = items[i];
        
        if (item.collected) {
            items.splice(i, 1);
            continue;
        }
        
        // 重力（ゆっくり落下）
        item.velocityY += 0.3;
        
        // 速度の上限（落下速度を制限）
        if (item.velocityY > 5) {
            item.velocityY = 5;
        }
        
        // 位置更新
        item.y += item.velocityY;
        
        // バウンスアニメーション
        item.bounce = Math.sin(animationFrame * 0.2) * 2;
        
        // プレイヤーとの衝突（取得）
        if (checkCollision(player, item)) {
            item.collected = true;
            SoundManager.playItemSound();
            score += 200; // アイテムは高得点
            updateScore();
            // 取得エフェクト
            createEatEffect(item.x + item.width / 2, item.y + item.height / 2);
        }
        
        // 画面外に出たら削除
        if (item.y > canvas.height + 50) {
            items.splice(i, 1);
        }
    }
}

// レベル計算（スコアに基づく）
function calculateLevel(score) {
    // レベル計算式: レベル = floor(スコア / 500) + 1
    // レベル1: 0-499, レベル2: 500-999, レベル3: 1000-1499, ...
    return Math.floor(score / 500) + 1;
}

// スコア更新
function updateScore() {
    document.getElementById('score').textContent = score;
    // レベルも更新
    playerLevel = calculateLevel(score);
    updatePlayerLevel();
}

// プレイヤーレベル更新
function updatePlayerLevel() {
    const levelElement = document.getElementById('playerLevel');
    if (levelElement) {
        levelElement.textContent = playerLevel;
    }
}

// 残機更新
function updateLives() {
    document.getElementById('lives').textContent = lives;
}

// ステージ更新
function updateStage() {
    document.getElementById('stage').textContent = currentStage;
}

// プレイヤー名更新
function updatePlayerName() {
    const nameElement = document.getElementById('playerName');
    if (nameElement) {
        nameElement.textContent = selectedCharacter.name || 'スミレ';
    }
}

// ゲームオーバー
function gameOver() {
    gameRunning = false;
    SoundManager.stopBGM();
    SoundManager.playGameOverSound();
    playerLevel = calculateLevel(score);
    document.getElementById('finalScore').textContent = score;
    document.getElementById('finalLevel').textContent = playerLevel;
    document.getElementById('gameOver').querySelector('h2').textContent = 'ゲームオーバー';
    document.getElementById('nextStageBtn').classList.add('hidden');
    document.getElementById('restartBtn').textContent = 'もう一度プレイ';
    document.getElementById('gameOver').classList.remove('hidden');
    
    // タッチコントローラーを非表示
    showTouchControls(false);
}

// ゲームクリア
function gameClear() {
    gameCleared = true;
    gameRunning = false;
    playerLevel = calculateLevel(score);
    document.getElementById('finalScore').textContent = score;
    document.getElementById('finalLevel').textContent = playerLevel;
    
    // 最終ステージかどうかチェック
    if (currentStage >= maxStages) {
        SoundManager.stopBGM();
        SoundManager.playStageClearSound();
        document.getElementById('gameOver').querySelector('h2').textContent = '全ステージクリア！';
        document.getElementById('nextStageBtn').classList.add('hidden');
        document.getElementById('restartBtn').textContent = 'タイトルに戻る';
        // 紙吹雪エフェクトを生成
        createConfetti();
    } else if (currentStage === 3) {
        // ステージ3クリア時は隠しステージへの案内
        SoundManager.playStageClearSound();
        document.getElementById('gameOver').querySelector('h2').textContent = 'ステージ3 クリア！\n🎉 隠しステージが解禁されました！ 🎉';
        document.getElementById('nextStageBtn').classList.remove('hidden');
        document.getElementById('nextStageBtn').textContent = '隠しステージへ';
        document.getElementById('restartBtn').textContent = 'もう一度プレイ';
        // 紙吹雪エフェクトを生成
        createConfetti();
    } else {
        SoundManager.playStageClearSound();
        document.getElementById('gameOver').querySelector('h2').textContent = `ステージ${currentStage} クリア！`;
        document.getElementById('nextStageBtn').classList.remove('hidden');
        document.getElementById('nextStageBtn').textContent = '次のステージへ';
        document.getElementById('restartBtn').textContent = 'もう一度プレイ';
    }
    
    document.getElementById('gameOver').classList.remove('hidden');
    
    // タッチコントローラーを非表示
    showTouchControls(false);
}

// 次のステージへ進む
function nextStage() {
    currentStage++;
    document.getElementById('gameOver').classList.add('hidden');
    initStage(currentStage, selectedLevel);
    
    // タッチコントローラーを再表示（スマホ時のみ）
    showTouchControls(true);
}

// ゴールの更新
function updateGoal() {
    if (gameCleared || !gameRunning) return;
    
    // 旗のアニメーション
    goal.flagY = 50 + Math.sin(animationFrame * 0.15) * 3;
    
    // プレイヤーがゴールに触れたかチェック
    if (checkCollision(player, goal)) {
        gameClear();
    }
}

// プレイヤーの更新
function updatePlayer() {
    // リスポーン中は操作できない
    if (player.respawning) {
        // リスポーンアニメーション
        player.respawnTimer--;
        // 地面から上に移動
        const targetY = canvas.height - player.height;
        const progress = 1 - (player.respawnTimer / 30);
        player.y = canvas.height - (canvas.height - targetY) * progress;
        
        if (player.respawnTimer <= 0) {
            player.respawning = false;
            player.y = targetY;
            player.onGround = true;
        }
        return;
    }
    
    // しゃがむ（地面にいる時のみ、空中ではしゃがめない）
    const wasCrouching = player.crouching;
    player.crouching = (keys['ArrowDown'] || keys['s'] || keys['S']) && player.onGround;
    
    // しゃがみ解除時に位置を調整（上に押し上げる）
    if (wasCrouching && !player.crouching && player.onGround) {
        // しゃがみ解除時に少し上に移動して、地面に埋まらないようにする
        player.y -= 2;
    }
    
    // 左右の移動（しゃがんでいる時は速度を半分に）
    player.velocityX = 0;
    if (keys['ArrowLeft'] || keys['a'] || keys['A']) {
        player.velocityX = player.crouching ? -player.speed * 0.5 : -player.speed;
    }
    if (keys['ArrowRight'] || keys['d'] || keys['D']) {
        player.velocityX = player.crouching ? player.speed * 0.5 : player.speed;
    }
    
    // ジャンプ（しゃがんでいる時はジャンプできない）
    if ((keys[' '] || keys['ArrowUp'] || keys['w'] || keys['W']) && player.onGround && !player.crouching) {
        player.velocityY = player.jumpPower;
        player.onGround = false;
        player.crouching = false; // ジャンプ時にしゃがみを解除
        SoundManager.playJumpSound();
    }
    
    // 重力（軽くして簡単に）
    if (!player.onGround) {
        player.velocityY += 0.6; // 重力加速度を軽く
        player.crouching = false; // 空中ではしゃがめない
    }
    
    // 速度の上限
    if (player.velocityY > 15) {
        player.velocityY = 15;
    }
    
    // 位置更新
    player.x += player.velocityX;
    player.y += player.velocityY;
    
    // 噛み付きタイマーの更新
    if (player.bitten) {
        player.biteTimer--;
        if (player.biteTimer <= 0) {
            player.bitten = false;
            player.crouching = false; // 噛み付き解除時にしゃがみも解除
            // リスポーン開始（地面から出てくる）
            player.respawning = true;
            player.respawnTimer = 30; // 30フレームで地面から出てくる
            player.x = 50;
            // 地面の下から開始
            player.y = canvas.height;
            player.velocityX = 0;
            player.velocityY = 0;
        }
    }
    
    // 無敵タイマーの更新
    if (player.invincible) {
        player.invincibleTimer--;
        if (player.invincibleTimer <= 0) {
            player.invincible = false;
        }
    }
    
    // 大きな猫との衝突判定（少しだけダメージ）
    if (!player.invincible && !player.bitten && !player.respawning && checkCollision(player, bigStaticCat)) {
        // 残機を1減らす
        lives--;
        updateLives();
        
        // 無敵時間を設定（短め）
        player.invincible = true;
        player.invincibleTimer = 30; // 30フレーム間無敵
        
        // 小さなダメージエフェクト
        createBiteEffect(player.x + player.width / 2, player.y + player.height / 2, Math.atan2(bigStaticCat.y - player.y, bigStaticCat.x - player.x));
        
        // プレイヤーを少し後ろに押し出す
        const pushAngle = Math.atan2(player.y - bigStaticCat.y, player.x - bigStaticCat.x);
        player.x += Math.cos(pushAngle) * 20;
        player.y += Math.sin(pushAngle) * 20;
        
        // 画面外に出ないようにする
        if (player.x < 0) player.x = 0;
        if (player.x + player.width > canvas.width) player.x = canvas.width - player.width;
        if (player.y < 0) player.y = 0;
        
        if (lives <= 0) {
            gameOver();
        }
    }
    
    // プラットフォームとの衝突
    checkPlatformCollision();
}

// 描画関数
function draw() {
    // 背景を描画（選択した背景色）
    const bg = backgroundSettings[selectedCharacter.background];
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, bg.top);
    gradient.addColorStop(1, bg.bottom);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // プラットフォームを描画（立体的に）
    const platformDepth = 8; // 奥行きの深さ
    for (let platform of platforms) {
        const isBrick = platform.type === 'brick';
        const isSparkle = platform.type === 'sparkle';
        const isTrampoline = platform.type === 'trampoline';
        
        // トランポリンの描画（特別な処理）
        if (isTrampoline) {
            ctx.save();
            
            // バウンス状態に応じた変形
            const bounceAmount = platform.bounceState || 0;
            const bounceOffset = Math.sin(bounceAmount * Math.PI) * 5; // 最大5ピクセル下に押し下げる
            
            // トランポリンのベース（フレーム）
            ctx.fillStyle = '#4169E1'; // 青いフレーム
            ctx.fillRect(platform.x - 5, platform.y + platform.height, platform.width + 10, 8);
            
            // トランポリンの布部分（バウンスに応じて変形）
            const trampolineY = platform.y + bounceOffset;
            const trampolineHeight = platform.height - bounceOffset;
            
            // グラデーション（明るい青から濃い青へ）
            const gradient = ctx.createLinearGradient(platform.x, trampolineY, platform.x, trampolineY + trampolineHeight);
            gradient.addColorStop(0, '#87CEEB'); // 明るい青
            gradient.addColorStop(0.5, '#4169E1'); // 青
            gradient.addColorStop(1, '#1E90FF'); // 濃い青
            
            ctx.fillStyle = gradient;
            ctx.beginPath();
            // 上側のカーブ（バウンス時は下に凹む）
            ctx.moveTo(platform.x, trampolineY);
            ctx.quadraticCurveTo(
                platform.x + platform.width / 2,
                trampolineY + bounceOffset * 2,
                platform.x + platform.width,
                trampolineY
            );
            ctx.lineTo(platform.x + platform.width, trampolineY + trampolineHeight);
            ctx.lineTo(platform.x, trampolineY + trampolineHeight);
            ctx.closePath();
            ctx.fill();
            
            // トランポリンの縁取り
            ctx.strokeStyle = '#1E90FF';
            ctx.lineWidth = 2;
            ctx.stroke();
            
            // トランポリンの模様（バネのような線）
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 1;
            for (let i = 1; i < 4; i++) {
                const x = platform.x + (platform.width / 4) * i;
                ctx.beginPath();
                ctx.moveTo(x, trampolineY);
                ctx.lineTo(x, trampolineY + trampolineHeight);
                ctx.stroke();
            }
            
            // キラキラエフェクト（動いている時）
            if (bounceAmount > 0) {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
                for (let i = 0; i < 5; i++) {
                    const x = platform.x + Math.random() * platform.width;
                    const y = trampolineY + Math.random() * trampolineHeight;
                    ctx.beginPath();
                    ctx.arc(x, y, 2, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
            
            // バウンス状態をリセット（アニメーション）
            if (platform.bounceState > 0) {
                platform.bounceState -= 0.1;
                if (platform.bounceState < 0) {
                    platform.bounceState = 0;
                }
            }
            
            ctx.restore();
            continue; // トランポリンは特別な描画なので、通常のプラットフォーム描画をスキップ
        }
        
        // 側面（右側）- 暗い色
        ctx.fillStyle = isBrick ? '#654321' : isSparkle ? '#FFD700' : '#654321';
        ctx.beginPath();
        ctx.moveTo(platform.x + platform.width, platform.y);
        ctx.lineTo(platform.x + platform.width + platformDepth, platform.y - platformDepth);
        ctx.lineTo(platform.x + platform.width + platformDepth, platform.y + platform.height - platformDepth);
        ctx.lineTo(platform.x + platform.width, platform.y + platform.height);
        ctx.closePath();
        ctx.fill();
        
        // 上面 - 明るい色
        ctx.fillStyle = isBrick ? '#CD853F' : isSparkle ? '#FFE55C' : '#A0522D';
        ctx.beginPath();
        ctx.moveTo(platform.x, platform.y);
        ctx.lineTo(platform.x + platform.width, platform.y);
        ctx.lineTo(platform.x + platform.width + platformDepth, platform.y - platformDepth);
        ctx.lineTo(platform.x + platformDepth, platform.y - platformDepth);
        ctx.closePath();
        ctx.fill();
        
        // 上面のハイライト
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.beginPath();
        ctx.moveTo(platform.x + 2, platform.y - 1);
        ctx.lineTo(platform.x + platform.width - 2, platform.y - 1);
        ctx.lineTo(platform.x + platform.width + platformDepth - 2, platform.y - platformDepth - 1);
        ctx.lineTo(platform.x + platformDepth + 2, platform.y - platformDepth - 1);
        ctx.closePath();
        ctx.fill();
        
        // 前面（メインの面）
        if (isSparkle) {
            // キラキラ光るブロックの描画
            const sparkleIntensity = Math.sin(animationFrame * 0.15) * 0.3 + 0.7; // 0.4から1.0の間で変化
            
            // 基本色（金色）
            ctx.fillStyle = `rgba(255, 215, 0, ${sparkleIntensity})`;
            ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
            
            // キラキラエフェクト（星や光のパーティクル）
            ctx.save();
            ctx.globalAlpha = sparkleIntensity;
            
            // 複数のキラキラポイント
            const sparklePoints = [
                { x: platform.x + 20, y: platform.y + 15 },
                { x: platform.x + 50, y: platform.y + 25 },
                { x: platform.x + 80, y: platform.y + 15 },
                { x: platform.x + 30, y: platform.y + 35 },
                { x: platform.x + 70, y: platform.y + 35 }
            ];
            
            for (let point of sparklePoints) {
                const sparklePhase = (animationFrame * 0.2 + point.x * 0.1) % (Math.PI * 2);
                const sparkleSize = Math.sin(sparklePhase) * 3 + 4;
                
                // 星の形を描画
                ctx.fillStyle = '#FFFFFF';
                ctx.beginPath();
                for (let i = 0; i < 5; i++) {
                    const angle = (i * Math.PI * 2 / 5) - Math.PI / 2 + sparklePhase;
                    const x = point.x + Math.cos(angle) * sparkleSize;
                    const y = point.y + Math.sin(angle) * sparkleSize;
                    if (i === 0) {
                        ctx.moveTo(x, y);
                    } else {
                        ctx.lineTo(x, y);
                    }
                }
                ctx.closePath();
                ctx.fill();
                
                // 中心の光
                ctx.fillStyle = '#FFD700';
                ctx.beginPath();
                ctx.arc(point.x, point.y, sparkleSize * 0.5, 0, Math.PI * 2);
                ctx.fill();
            }
            
            ctx.restore();
            
            // 縁取り（金色）
            ctx.strokeStyle = '#FFD700';
            ctx.lineWidth = 2;
            ctx.strokeRect(platform.x, platform.y, platform.width, platform.height);
            
            // グラデーション効果
            const gradient = ctx.createLinearGradient(platform.x, platform.y, platform.x, platform.y + platform.height);
            gradient.addColorStop(0, `rgba(255, 255, 255, ${sparkleIntensity * 0.3})`);
            gradient.addColorStop(1, `rgba(255, 215, 0, ${sparkleIntensity * 0.5})`);
            ctx.fillStyle = gradient;
            ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
            
        } else if (isBrick) {
            // レンガブロックの描画
            ctx.fillStyle = '#A0522D'; // レンガの基本色（茶色）
            ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
            
            // レンガの模様（ジョイント）
            const brickWidth = 40; // 1つのレンガの幅
            const brickHeight = 20; // 1つのレンガの高さ
            const offset = 20; // 交互にずらすオフセット
            
            // レンガの縦の線（モルタル）
            ctx.strokeStyle = '#654321';
            ctx.lineWidth = 2;
            for (let x = platform.x + brickWidth; x < platform.x + platform.width; x += brickWidth) {
                ctx.beginPath();
                ctx.moveTo(x, platform.y);
                ctx.lineTo(x, platform.y + platform.height);
                ctx.stroke();
            }
            
            // レンガの横の線（モルタル）
            for (let y = platform.y + brickHeight; y < platform.y + platform.height; y += brickHeight) {
                ctx.beginPath();
                ctx.moveTo(platform.x, y);
                ctx.lineTo(platform.x + platform.width, y);
                ctx.stroke();
            }
            
            // 交互にずらしたレンガのパターン
            let rowOffset = 0;
            for (let y = platform.y; y < platform.y + platform.height; y += brickHeight) {
                for (let x = platform.x + rowOffset; x < platform.x + platform.width; x += brickWidth) {
                    // 各レンガのハイライト
                    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
                    ctx.fillRect(x + 2, y + 2, brickWidth - 4, 6);
                    
                    // 各レンガの影
                    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
                    ctx.fillRect(x + 2, y + brickHeight - 4, brickWidth - 4, 2);
                }
                // 次の行はオフセットを切り替え
                rowOffset = rowOffset === 0 ? offset : 0;
            }
            
            // レンガの縁取り
            ctx.strokeStyle = '#654321';
            ctx.lineWidth = 2;
            ctx.strokeRect(platform.x, platform.y, platform.width, platform.height);
        } else {
            // 木のブロックの描画
            ctx.fillStyle = '#8B4513';
            ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
            
            // 前面の縁取り
            ctx.strokeStyle = '#654321';
            ctx.lineWidth = 2;
            ctx.strokeRect(platform.x, platform.y, platform.width, platform.height);
        }
        
        // 前面の影（下側）
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.fillRect(platform.x, platform.y + platform.height - 3, platform.width, 3);
        
        // 側面の影（右側の暗い部分）
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.moveTo(platform.x + platform.width, platform.y);
        ctx.lineTo(platform.x + platform.width + platformDepth, platform.y - platformDepth);
        ctx.lineTo(platform.x + platform.width + platformDepth, platform.y + platform.height - platformDepth);
        ctx.lineTo(platform.x + platform.width, platform.y + platform.height);
        ctx.closePath();
        ctx.fill();
        
        // 上面と側面の境界線
        ctx.strokeStyle = isBrick ? '#654321' : isSparkle ? '#FFD700' : '#654321';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(platform.x + platform.width, platform.y);
        ctx.lineTo(platform.x + platform.width + platformDepth, platform.y - platformDepth);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(platform.x + platform.width, platform.y + platform.height);
        ctx.lineTo(platform.x + platform.width + platformDepth, platform.y + platform.height - platformDepth);
        ctx.stroke();
    }
    
    // コインを描画
    for (let coin of coins) {
        if (!coin.collected) {
            ctx.save();
            const coinType = coinTypes[coin.type || 'gold'];
            // バウンスアニメーション（各コインごとに異なる位相）
            const bounceOffset = Math.sin(animationFrame * 0.15 + coin.x * 0.01) * 3;
            const centerX = coin.x + coin.width / 2;
            const centerY = coin.y + coin.height / 2 + bounceOffset;
            const radius = coin.width / 2;
            
            // 回転アニメーション（ダイヤモンドとレアコインのみ）
            if (coin.type === 'diamond' || coin.type === 'rare') {
                ctx.translate(centerX, centerY);
                ctx.rotate(animationFrame * 0.1);
                ctx.translate(-centerX, -centerY);
            }
            
            // キラキラエフェクト（ダイヤモンドとレアコイン）
            if (coin.type === 'diamond' || coin.type === 'rare') {
                const sparkleIntensity = Math.sin(animationFrame * 0.2) * 0.3 + 0.7;
                ctx.globalAlpha = sparkleIntensity;
                
                // 外側の光るエフェクト
                const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius * 2);
                gradient.addColorStop(0, coinType.color);
                gradient.addColorStop(0.5, coinType.color + '80');
                gradient.addColorStop(1, coinType.color + '00');
                ctx.fillStyle = gradient;
                ctx.beginPath();
                ctx.arc(centerX, centerY, radius * 2, 0, Math.PI * 2);
                ctx.fill();
                ctx.globalAlpha = 1;
            }
            
            // コインの本体
            ctx.fillStyle = coinType.color;
            ctx.beginPath();
            ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
            ctx.fill();
            
            // 縁取り
            ctx.strokeStyle = coinType.border;
            ctx.lineWidth = 2;
            ctx.stroke();
            
            // ダイヤモンドコインの特別な描画
            if (coin.type === 'diamond') {
                // ダイヤモンドの形を描画
                ctx.fillStyle = '#FFFFFF';
                ctx.beginPath();
                ctx.moveTo(centerX, centerY - radius * 0.6);
                ctx.lineTo(centerX - radius * 0.4, centerY);
                ctx.lineTo(centerX, centerY + radius * 0.6);
                ctx.lineTo(centerX + radius * 0.4, centerY);
                ctx.closePath();
                ctx.fill();
                
                // キラキラの点
                ctx.fillStyle = '#FFFFFF';
                for (let i = 0; i < 4; i++) {
                    const angle = (i * Math.PI * 2 / 4) + animationFrame * 0.1;
                    const distance = radius * 0.7;
                    const x = centerX + Math.cos(angle) * distance;
                    const y = centerY + Math.sin(angle) * distance;
                    ctx.beginPath();
                    ctx.arc(x, y, 2, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
            
            // レアコインの特別な描画
            if (coin.type === 'rare') {
                // 星型を描画
                ctx.fillStyle = '#FFFFFF';
                ctx.beginPath();
                const starSize = radius * 0.6;
                for (let i = 0; i < 5; i++) {
                    const angle = (i * Math.PI * 2 / 5) - Math.PI / 2;
                    const x = centerX + Math.cos(angle) * starSize;
                    const y = centerY + Math.sin(angle) * starSize;
                    if (i === 0) {
                        ctx.moveTo(x, y);
                    } else {
                        ctx.lineTo(x, y);
                    }
                }
                ctx.closePath();
                ctx.fill();
            }
            
            // 通常コインのハイライト
            if (coin.type === 'gold' || coin.type === 'silver' || coin.type === 'bronze') {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
                ctx.beginPath();
                ctx.arc(centerX - radius * 0.3, centerY - radius * 0.3, radius * 0.3, 0, Math.PI * 2);
                ctx.fill();
            }
            
            ctx.restore();
        }
    }
    
    // アイテムを描画
    for (let item of items) {
        if (!item.collected) {
            ctx.save();
            ctx.translate(item.x + item.width / 2, item.y + item.height / 2 + item.bounce);
            ctx.rotate(animationFrame * 0.1);
            
            // 星型のアイテムを描画
            const starSize = item.width / 2;
            ctx.fillStyle = '#FFD700';
            ctx.beginPath();
            for (let i = 0; i < 5; i++) {
                const angle = (i * Math.PI * 2 / 5) - Math.PI / 2;
                const x = Math.cos(angle) * starSize;
                const y = Math.sin(angle) * starSize;
                if (i === 0) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }
            }
            ctx.closePath();
            ctx.fill();
            
            // 星の縁取り
            ctx.strokeStyle = '#FFA500';
            ctx.lineWidth = 2;
            ctx.stroke();
            
            // 中心の光
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.arc(0, 0, starSize * 0.4, 0, Math.PI * 2);
            ctx.fill();
            
            // キラキラエフェクト
            ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            for (let i = 0; i < 4; i++) {
                const angle = (i * Math.PI * 2 / 4) + animationFrame * 0.1;
                const distance = starSize * 0.7;
                const x = Math.cos(angle) * distance;
                const y = Math.sin(angle) * distance;
                ctx.beginPath();
                ctx.arc(x, y, 3, 0, Math.PI * 2);
                ctx.fill();
            }
            
            ctx.restore();
        }
    }
    
    // 敵を描画（猫のデザイン）
    animationFrame++;
    for (let enemy of enemies) {
        if (enemy.x > -50 && !enemy.eaten) {
            ctx.save();
            const centerX = enemy.x + enemy.width / 2;
            const centerY = enemy.y + enemy.height / 2;
            const catColor = catColors[enemy.colorIndex];
            
            // バウンスアニメーション
            const bounceOffset = Math.sin(animationFrame * 0.1 + enemy.x * 0.01) * 2;
            ctx.translate(centerX, centerY + bounceOffset);
            
            // しっぽの角度を更新
            enemy.tailAngle = Math.sin(animationFrame * 0.2 + enemy.x * 0.05) * 0.5;
            
            // しっぽを描画（先に描画して体の後ろに）
            ctx.save();
            ctx.translate(8, 4);
            ctx.rotate(enemy.tailAngle);
            ctx.fillStyle = catColor.body;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(8, -8, 12, -4);
            ctx.quadraticCurveTo(8, 0, 0, 0);
            ctx.fill();
            
            // しっぽの縞模様（トラ猫の場合）
            if (catColor.type === 'tora' && catColor.stripe) {
                ctx.strokeStyle = catColor.stripe;
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.moveTo(2, -2);
                ctx.lineTo(2, 2);
                ctx.moveTo(6, -4);
                ctx.lineTo(6, 0);
                ctx.stroke();
            }
            
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.restore();
            
            // 体（丸みを帯びた形状）
            ctx.fillStyle = catColor.body;
            ctx.beginPath();
            ctx.ellipse(0, 2, enemy.width / 2 - 2, enemy.height / 2 - 2, 0, 0, Math.PI * 2);
            ctx.fill();
            
            // 縞模様（トラ猫の場合）
            if (catColor.type === 'tora' && catColor.stripe) {
                ctx.strokeStyle = catColor.stripe;
                ctx.lineWidth = 2;
                // 体の縞模様
                ctx.beginPath();
                ctx.moveTo(-6, -2);
                ctx.lineTo(-6, 6);
                ctx.moveTo(-2, -2);
                ctx.lineTo(-2, 6);
                ctx.moveTo(2, -2);
                ctx.lineTo(2, 6);
                ctx.moveTo(6, -2);
                ctx.lineTo(6, 6);
                ctx.stroke();
            }
            
            // 体の縁取り
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 2;
            ctx.stroke();
            
            // 頭（少し小さめの丸）
            ctx.fillStyle = catColor.body;
            ctx.beginPath();
            ctx.ellipse(0, -6, enemy.width / 2 - 4, enemy.height / 2 - 6, 0, 0, Math.PI * 2);
            ctx.fill();
            
            // 頭の縞模様（トラ猫の場合）
            if (catColor.type === 'tora' && catColor.stripe) {
                ctx.strokeStyle = catColor.stripe;
                ctx.lineWidth = 1.5;
                // 頭の縞模様（M字型）
                ctx.beginPath();
                ctx.moveTo(-4, -10);
                ctx.lineTo(0, -8);
                ctx.lineTo(4, -10);
                ctx.stroke();
            }
            
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 2;
            ctx.stroke();
            
            // 猫の耳（三角形）
            ctx.fillStyle = catColor.ear;
            // 左耳
            ctx.beginPath();
            ctx.moveTo(-6, -12);
            ctx.lineTo(-10, -18);
            ctx.lineTo(-2, -14);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            // 右耳
            ctx.beginPath();
            ctx.moveTo(6, -12);
            ctx.lineTo(10, -18);
            ctx.lineTo(2, -14);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            
            // 耳の内側（ピンク - 白猫とグレー猫は薄いピンク、その他は濃いピンク）
            if (catColor.type === 'white' || catColor.type === 'gray') {
                ctx.fillStyle = '#FFE4E1';
            } else {
                ctx.fillStyle = '#FFB6C1';
            }
            // 左耳の内側
            ctx.beginPath();
            ctx.moveTo(-6, -12);
            ctx.lineTo(-8, -16);
            ctx.lineTo(-4, -13);
            ctx.closePath();
            ctx.fill();
            // 右耳の内側
            ctx.beginPath();
            ctx.moveTo(6, -12);
            ctx.lineTo(8, -16);
            ctx.lineTo(4, -13);
            ctx.closePath();
            ctx.fill();
            
            // 猫の目（細長い楕円形）
            const eyeY = -8;
            const eyeSpacing = 6;
            const eyeWidth = 4;
            const eyeHeight = 6;
            
            // パチパチアニメーション
            const blink = Math.sin(animationFrame * 0.15 + enemy.x * 0.02) > 0.8 ? 0.2 : 1;
            const currentEyeHeight = eyeHeight * blink;
            
            // 目の色（各猫の種類に応じた色）
            let eyeColor;
            switch(catColor.type) {
                case 'black':
                    eyeColor = '#FFD700'; // 黄色
                    break;
                case 'tora':
                    // 茶トラとキジトラは緑
                    eyeColor = enemy.colorIndex === 0 ? '#90EE90' : '#32CD32'; // 明るい緑と濃い緑
                    break;
                case 'white':
                    eyeColor = '#87CEEB'; // 青
                    break;
                case 'gray':
                    eyeColor = '#98FB98'; // 薄い緑
                    break;
                default:
                    eyeColor = '#32CD32'; // デフォルトは緑
            }
            
            // 左目
            ctx.fillStyle = eyeColor;
            ctx.beginPath();
            ctx.ellipse(-eyeSpacing / 2, eyeY, eyeWidth, currentEyeHeight, 0, 0, Math.PI * 2);
            ctx.fill();
            
            // 右目
            ctx.beginPath();
            ctx.ellipse(eyeSpacing / 2, eyeY, eyeWidth, currentEyeHeight, 0, 0, Math.PI * 2);
            ctx.fill();
            
            // 目のハイライト（黒猫は白、その他も白）
            if (blink > 0.5) {
                ctx.fillStyle = '#fff';
                ctx.beginPath();
                ctx.arc(-eyeSpacing / 2 - 1, eyeY - 1, 1.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.beginPath();
                ctx.arc(eyeSpacing / 2 - 1, eyeY - 1, 1.5, 0, Math.PI * 2);
                ctx.fill();
            }
            
            // 鼻（小さなピンクの三角形 - 黒猫は濃いピンク）
            if (catColor.type === 'black') {
                ctx.fillStyle = '#FF69B4';
            } else if (catColor.type === 'white' || catColor.type === 'gray') {
                ctx.fillStyle = '#FFE4E1';
            } else {
                ctx.fillStyle = '#FFB6C1';
            }
            ctx.beginPath();
            ctx.moveTo(0, -4);
            ctx.lineTo(-2, -2);
            ctx.lineTo(2, -2);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 1;
            ctx.stroke();
            
            // 口（小さなW字）
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(0, -2);
            ctx.lineTo(-2, 0);
            ctx.moveTo(0, -2);
            ctx.lineTo(2, 0);
            ctx.stroke();
            
            // ひげ（左右3本ずつ）
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 1;
            // 左のひげ
            ctx.beginPath();
            ctx.moveTo(-8, -2);
            ctx.lineTo(-12, -1);
            ctx.moveTo(-8, 0);
            ctx.lineTo(-12, 0);
            ctx.moveTo(-8, 2);
            ctx.lineTo(-12, 1);
            ctx.stroke();
            // 右のひげ
            ctx.beginPath();
            ctx.moveTo(8, -2);
            ctx.lineTo(12, -1);
            ctx.moveTo(8, 0);
            ctx.lineTo(12, 0);
            ctx.moveTo(8, 2);
            ctx.lineTo(12, 1);
            ctx.stroke();
            
            ctx.restore();
        } else if (enemy.eaten) {
            // 食べられている敵を小さく描画
            ctx.save();
            ctx.translate(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);
            ctx.scale(enemy.scale, enemy.scale);
            ctx.globalAlpha = enemy.scale;
            
            const catColor = catColors[enemy.colorIndex];
            // 丸い形状で描画
            ctx.fillStyle = catColor.body;
            ctx.beginPath();
            ctx.ellipse(0, 0, enemy.width / 2, enemy.height / 2, 0, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.restore();
        }
    }
    
    // 大きな動かない猫を描画（ゴール付近）
    ctx.save();
    const bigCatCenterX = bigStaticCat.x + bigStaticCat.width / 2;
    const bigCatCenterY = bigStaticCat.y + bigStaticCat.height / 2;
    const bigCatColor = catColors[bigStaticCat.colorIndex];
    
    // しっぽの角度を更新（ゆっくり動く）
    bigStaticCat.tailAngle = Math.sin(animationFrame * 0.1) * 0.3;
    
    ctx.translate(bigCatCenterX, bigCatCenterY);
    
    // しっぽを描画（大きめ）
    ctx.save();
    ctx.translate(20, 10);
    ctx.rotate(bigStaticCat.tailAngle);
    ctx.fillStyle = bigCatColor.body;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(20, -20, 30, -10);
    ctx.quadraticCurveTo(20, 0, 0, 0);
    ctx.fill();
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    
    // 体（丸みを帯びた形状、大きめ）
    ctx.fillStyle = bigCatColor.body;
    ctx.beginPath();
    ctx.ellipse(0, 5, bigStaticCat.width / 2 - 5, bigStaticCat.height / 2 - 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 3;
    ctx.stroke();
    
    // 頭（大きめ）
    ctx.fillStyle = bigCatColor.body;
    ctx.beginPath();
    ctx.ellipse(0, -15, bigStaticCat.width / 2 - 10, bigStaticCat.height / 2 - 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 3;
    ctx.stroke();
    
    // 猫の耳（大きめの三角形）
    ctx.fillStyle = bigCatColor.ear;
    // 左耳
    ctx.beginPath();
    ctx.moveTo(-15, -25);
    ctx.lineTo(-25, -45);
    ctx.lineTo(-5, -35);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // 右耳
    ctx.beginPath();
    ctx.moveTo(15, -25);
    ctx.lineTo(25, -45);
    ctx.lineTo(5, -35);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    
    // 耳の内側
    ctx.fillStyle = '#FFB6C1';
    // 左耳の内側
    ctx.beginPath();
    ctx.moveTo(-15, -25);
    ctx.lineTo(-20, -40);
    ctx.lineTo(-10, -32);
    ctx.closePath();
    ctx.fill();
    // 右耳の内側
    ctx.beginPath();
    ctx.moveTo(15, -25);
    ctx.lineTo(20, -40);
    ctx.lineTo(10, -32);
    ctx.closePath();
    ctx.fill();
    
    // 猫の目（大きめ）
    const bigEyeY = -20;
    const bigEyeSpacing = 15;
    const bigEyeWidth = 10;
    const bigEyeHeight = 15;
    
    // パチパチアニメーション
    const bigBlink = Math.sin(animationFrame * 0.1) > 0.9 ? 0.2 : 1;
    const bigCurrentEyeHeight = bigEyeHeight * bigBlink;
    
    // 目の色（黒猫は黄色）
    const bigEyeColor = '#FFD700';
    
    // 左目
    ctx.fillStyle = bigEyeColor;
    ctx.beginPath();
    ctx.ellipse(-bigEyeSpacing / 2, bigEyeY, bigEyeWidth, bigCurrentEyeHeight, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // 右目
    ctx.beginPath();
    ctx.ellipse(bigEyeSpacing / 2, bigEyeY, bigEyeWidth, bigCurrentEyeHeight, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // 目のハイライト
    if (bigBlink > 0.5) {
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(-bigEyeSpacing / 2 - 2, bigEyeY - 2, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(bigEyeSpacing / 2 - 2, bigEyeY - 2, 4, 0, Math.PI * 2);
        ctx.fill();
    }
    
    // 鼻（大きめ）
    ctx.fillStyle = '#FF69B4';
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(-5, -5);
    ctx.lineTo(5, -5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // 口（大きめのW字）
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -5);
    ctx.lineTo(-5, 0);
    ctx.moveTo(0, -5);
    ctx.lineTo(5, 0);
    ctx.stroke();
    
    // ひげ（左右3本ずつ、大きめ）
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    // 左のひげ
    ctx.beginPath();
    ctx.moveTo(-20, -5);
    ctx.lineTo(-30, -3);
    ctx.moveTo(-20, 0);
    ctx.lineTo(-30, 0);
    ctx.moveTo(-20, 5);
    ctx.lineTo(-30, 3);
    ctx.stroke();
    // 右のひげ
    ctx.beginPath();
    ctx.moveTo(20, -5);
    ctx.lineTo(30, -3);
    ctx.moveTo(20, 0);
    ctx.lineTo(30, 0);
    ctx.moveTo(20, 5);
    ctx.lineTo(30, 3);
    ctx.stroke();
    
    ctx.restore();
    
    // 食べたエフェクトを描画（猫を倒した時の派手なエフェクト）
    for (let effect of eatEffects) {
        for (let particle of effect.particles) {
            ctx.save();
            ctx.translate(particle.x, particle.y);
            ctx.rotate(particle.rotation);
            ctx.scale(particle.scale, particle.scale);
            ctx.globalAlpha = particle.alpha;
            ctx.fillStyle = particle.color;
            ctx.strokeStyle = particle.color;
            ctx.lineWidth = 2;
            
            if (particle.type === 'star') {
                // 星型を描画
                ctx.beginPath();
                const starSize = particle.size;
                for (let i = 0; i < 5; i++) {
                    const angle = (i * Math.PI * 2 / 5) - Math.PI / 2;
                    const x = Math.cos(angle) * starSize;
                    const y = Math.sin(angle) * starSize;
                    if (i === 0) {
                        ctx.moveTo(x, y);
                    } else {
                        ctx.lineTo(x, y);
                    }
                    // 内側の点
                    const innerAngle = angle + Math.PI / 5;
                    const innerX = Math.cos(innerAngle) * starSize * 0.5;
                    const innerY = Math.sin(innerAngle) * starSize * 0.5;
                    ctx.lineTo(innerX, innerY);
                }
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                
                // 星の中心に光
                ctx.fillStyle = '#FFFFFF';
                ctx.beginPath();
                ctx.arc(0, 0, starSize * 0.3, 0, Math.PI * 2);
                ctx.fill();
            } else if (particle.type === 'heart') {
                // ハート型を描画
                ctx.beginPath();
                const heartSize = particle.size;
                ctx.moveTo(0, heartSize * 0.3);
                // 左側のカーブ
                ctx.bezierCurveTo(-heartSize * 0.5, -heartSize * 0.3, -heartSize, -heartSize * 0.5, -heartSize * 0.5, -heartSize * 0.8);
                ctx.bezierCurveTo(-heartSize * 0.2, -heartSize, 0, -heartSize * 0.6, 0, -heartSize * 0.3);
                // 右側のカーブ
                ctx.bezierCurveTo(0, -heartSize * 0.6, heartSize * 0.2, -heartSize, heartSize * 0.5, -heartSize * 0.8);
                ctx.bezierCurveTo(heartSize, -heartSize * 0.5, heartSize * 0.5, -heartSize * 0.3, 0, heartSize * 0.3);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
            } else if (particle.type === 'sparkle') {
                // キラキラ（円形）
                ctx.beginPath();
                ctx.arc(0, 0, particle.size, 0, Math.PI * 2);
                ctx.fill();
                // 光の線
                ctx.strokeStyle = '#FFFFFF';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(-particle.size * 1.5, 0);
                ctx.lineTo(particle.size * 1.5, 0);
                ctx.moveTo(0, -particle.size * 1.5);
                ctx.lineTo(0, particle.size * 1.5);
                ctx.stroke();
            }
            
            ctx.restore();
        }
    }
    
    // 噛み付きエフェクトを描画
    for (let effect of biteEffects) {
        for (let particle of effect.particles) {
            ctx.save();
            ctx.globalAlpha = particle.alpha;
            ctx.fillStyle = particle.color;
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }
    
    // 画面中央の大きなエフェクトを描画（血のエフェクト）
    if (centerEffect) {
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        
        // 血のパーティクルを描画
        for (let particle of bloodParticles) {
            ctx.save();
            ctx.translate(particle.x, particle.y);
            ctx.rotate(particle.rotation);
            ctx.globalAlpha = particle.alpha;
            
            // 血のしずくの形状
            ctx.fillStyle = '#8B0000'; // 濃い赤
            ctx.beginPath();
            ctx.ellipse(0, 0, particle.size, particle.size * 1.5, 0, 0, Math.PI * 2);
            ctx.fill();
            
            // 血のハイライト
            ctx.fillStyle = 'rgba(255, 0, 0, 0.5)';
            ctx.beginPath();
            ctx.ellipse(0, -particle.size * 0.3, particle.size * 0.6, particle.size * 0.8, 0, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.restore();
        }
        
        // 中央の血のしみ
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.scale(centerEffect.scale, centerEffect.scale);
        ctx.globalAlpha = centerEffect.alpha;
        
        // 大きな血のしみ（グラデーション）
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 120);
        gradient.addColorStop(0, 'rgba(139, 0, 0, 0.9)'); // 濃い赤
        gradient.addColorStop(0.3, 'rgba(220, 20, 60, 0.7)'); // クリムゾン
        gradient.addColorStop(0.6, 'rgba(255, 0, 0, 0.5)'); // 赤
        gradient.addColorStop(1, 'rgba(139, 0, 0, 0)'); // 透明
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, 120, 0, Math.PI * 2);
        ctx.fill();
        
        // 血のしずくの形状（不規則な形）
        ctx.fillStyle = 'rgba(139, 0, 0, 0.8)';
        ctx.beginPath();
        ctx.ellipse(0, 0, 80, 100, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // 小さな血のしずく（周りに）
        ctx.fillStyle = 'rgba(220, 20, 60, 0.6)';
        for (let i = 0; i < 12; i++) {
            const angle = (i / 12) * Math.PI * 2 + centerEffect.rotation;
            const distance = 60 + Math.sin(i) * 15;
            const x = Math.cos(angle) * distance;
            const y = Math.sin(angle) * distance;
            const size = 8 + Math.sin(i * 2) * 4;
            
            ctx.beginPath();
            ctx.ellipse(x, y, size, size * 1.3, angle, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.restore();
    }
    
    // ゴールを描画
    ctx.save();
    // 旗のポール
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(goal.x + goal.width / 2 - 3, goal.y, 6, goal.height);
    
    // 旗（アニメーション付き）
    ctx.fillStyle = '#FF0000';
    ctx.beginPath();
    ctx.moveTo(goal.x + goal.width / 2, goal.y + goal.flagY);
    ctx.lineTo(goal.x + goal.width / 2 + 40, goal.y + goal.flagY + 15);
    ctx.lineTo(goal.x + goal.width / 2, goal.y + goal.flagY + 30);
    ctx.closePath();
    ctx.fill();
    
    // 旗の縁取り
    ctx.strokeStyle = '#8B0000';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // 旗の模様（白い丸）
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(goal.x + goal.width / 2 + 15, goal.y + goal.flagY + 10, 5, 0, Math.PI * 2);
    ctx.fill();
    
    // ゴールの光るエフェクト
    ctx.fillStyle = 'rgba(255, 255, 0, 0.3)';
    ctx.beginPath();
    ctx.arc(goal.x + goal.width / 2, goal.y + goal.height / 2, 30, 0, Math.PI * 2);
    ctx.fill();
    
    // ゴールの縁取り
    ctx.strokeStyle = '#FFD700';
    ctx.lineWidth = 3;
    ctx.strokeRect(goal.x, goal.y, goal.width, goal.height);
    
    ctx.restore();
    
    // プレイヤーを描画（カービー風）
    ctx.save();
    const playerCenterX = player.x + player.width / 2;
    const playerCenterY = player.y + player.height / 2;
    
    // リスポーン中の透明度
    if (player.respawning) {
        const alpha = Math.min(1, (30 - player.respawnTimer) / 10);
        ctx.globalAlpha = alpha;
    }
    
    // 無敵状態の時の点滅（大きな猫からのダメージ）
    if (player.invincible && !player.respawning) {
        const blink = Math.floor(player.invincibleTimer / 5) % 2;
        if (blink === 0) {
            ctx.globalAlpha = 0.5; // 点滅
        }
    }
    
    // 噛み付かれた時の変形
    let scaleX = 1;
    let scaleY = 1;
    let offsetX = 0;
    let offsetY = 0;
    if (player.bitten) {
        const biteProgress = 1 - (player.biteTimer / 60);
        scaleX = 1 - Math.sin(biteProgress * Math.PI) * 0.2; // 横に縮む
        scaleY = 1 + Math.sin(biteProgress * Math.PI) * 0.1; // 縦に伸びる
        offsetX = Math.cos(player.biteAngle) * Math.sin(biteProgress * Math.PI) * 5;
        offsetY = Math.sin(player.biteAngle) * Math.sin(biteProgress * Math.PI) * 5;
    }
    
    // しゃがんでいる時の変形
    if (player.crouching && !player.bitten) {
        scaleY = 0.7; // 縦に縮む
        offsetY = 6; // 少し下に移動
    }
    
    ctx.translate(playerCenterX + offsetX, playerCenterY + offsetY);
    ctx.scale(scaleX, scaleY);
    
    // カービーの体（丸い）- プレビューと同じ構造
    const charColor = characterColors[selectedCharacter.color];
    ctx.fillStyle = player.bitten ? '#FF9999' : charColor.main; // 噛み付かれた時は少し赤く
    ctx.beginPath();
    ctx.arc(0, 0, player.width / 2, 0, Math.PI * 2);
    ctx.fill();
    
    // 体の縁取り（選択したキャラクターの色）
    ctx.strokeStyle = charColor.border;
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // 服を描画（体の上に、プレビューと同じ順序）
    if (selectedCharacter.clothes !== 'none' && partSettings.clothes[selectedCharacter.clothes]) {
        const clothes = partSettings.clothes[selectedCharacter.clothes];
        ctx.save();
        ctx.fillStyle = clothes.color;
        ctx.strokeStyle = clothes.border;
        ctx.lineWidth = 2;
        
        if (selectedCharacter.clothes === 'tshirt') {
            // Tシャツ：体にピッタリ合って、顔に被らないように（頭の下から）
            ctx.beginPath();
            // 体の中央部分（頭の下、目より下から）にTシャツを描画
            ctx.ellipse(0, 8, player.width / 2 - 2, player.height / 2 - 6, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            // 袖の部分（腕の付け根）
            ctx.beginPath();
            ctx.ellipse(-15, 10, 6, 4, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.beginPath();
            ctx.ellipse(15, 10, 6, 4, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        } else {
            // その他の服：体にピッタリ合って、顔に被らないように（頭の下から）
            ctx.beginPath();
            // 体の中央部分（頭の下、目より下から）に服を描画
            ctx.ellipse(0, 8, player.width / 2 - 2, player.height / 2 - 6, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }
        ctx.restore();
    }
    
    // 頭を描画（プレビューと同じ構造）
    ctx.fillStyle = player.bitten ? '#FF9999' : charColor.main;
    ctx.beginPath();
    ctx.ellipse(0, -player.width / 2 + 5, player.width / 2 - 8, player.height / 2 - 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = charColor.border;
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // 噛み付きの痕跡（歯型）
    if (player.bitten) {
        const biteProgress = 1 - (player.biteTimer / 60);
        const biteAlpha = Math.max(0, 1 - biteProgress * 2); // 徐々に消える
        
        ctx.save();
        ctx.rotate(player.biteAngle);
        ctx.translate(player.width / 2 - 5, 0);
        ctx.globalAlpha = biteAlpha;
        
        // 歯型を描画（複数の小さな円）
        ctx.fillStyle = '#8B0000'; // 濃い赤
        for (let i = 0; i < 4; i++) {
            const angle = (i - 1.5) * 0.3;
            const x = Math.cos(angle) * 3;
            const y = Math.sin(angle) * 3;
            ctx.beginPath();
            ctx.arc(x, y, 2, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.restore();
    }
    
    // 影（立体感）
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.beginPath();
    ctx.arc(0, 0, player.width / 2 - 1, 0, Math.PI * 2);
    ctx.fill();
    
    // カービーの大きな目
    const eyeSize = 10;
    const eyeY = -player.width / 2 - 2; // プレビューと同じ位置
    const eyeSpacing = 10;
    
    // 白目
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-eyeSpacing / 2, eyeY, eyeSize, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(eyeSpacing / 2, eyeY, eyeSize, 0, Math.PI * 2);
    ctx.fill();
    
    // 黒目（動きに応じて少し動く、止まっている時はキョロキョロ）
    const isPlayerMoving = Math.abs(player.velocityX) > 0.1;
    let eyeOffsetX;
    if (isPlayerMoving) {
        // 移動中は移動方向に目を動かす
        eyeOffsetX = player.velocityX * 0.3;
    } else {
        // 止まっている時はキョロキョロ（左右に動く）
        eyeOffsetX = Math.sin(animationFrame * 0.1) * 4; // 左右に4ピクセル動く
    }
    
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(-eyeSpacing / 2 + eyeOffsetX, eyeY, eyeSize * 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(eyeSpacing / 2 + eyeOffsetX, eyeY, eyeSize * 0.6, 0, Math.PI * 2);
    ctx.fill();
    
    // 目のハイライト
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-eyeSpacing / 2 + eyeOffsetX - 2, eyeY - 2, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(eyeSpacing / 2 + eyeOffsetX - 2, eyeY - 2, 3, 0, Math.PI * 2);
    ctx.fill();
    
    // ほっぺ（選択したキャラクターの色）- プレビューと同じ位置
    ctx.fillStyle = charColor.border;
    ctx.beginPath();
    ctx.arc(-8, -player.width / 2 + 8, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(8, -player.width / 2 + 8, 4, 0, Math.PI * 2);
    ctx.fill();
    
    // 口（笑顔）- プレビューと同じ位置
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -player.width / 2 + 12, 6, 0, Math.PI);
    ctx.stroke();
    
    // 手足（カービーらしい大きな手足 - プレビューと同じ構造）
    ctx.fillStyle = player.bitten ? '#FF9999' : charColor.main;
    
    // 動きに応じた手足の位置調整（止まっている時は動かさない）
    const isMoving = Math.abs(player.velocityX) > 0.1;
    const armSwing = isMoving ? Math.sin(animationFrame * 0.2) * 3 : 0;
    const legSwing = isMoving ? Math.sin(animationFrame * 0.2 + Math.PI) * 3 : 0;
    const handSize = 9; // 手足のサイズを大きく
    const footSize = 9;
    
    // しゃがんでいる時の手足の位置調整
    const crouchOffset = player.crouching ? 8 : 0; // しゃがんでいる時は手足を下に
    
    // 左腕（体の左側、顔の下に配置）
    ctx.beginPath();
    ctx.arc(-20, 10 + armSwing + crouchOffset, handSize, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = charColor.border;
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // 右腕（体の右側、顔の下に配置）
    ctx.beginPath();
    ctx.arc(20, 10 - armSwing + crouchOffset, handSize, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    
    // 左足（体の左下、より大きく）
    ctx.beginPath();
    ctx.arc(-9, 18 + legSwing + crouchOffset, footSize, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    
    // 右足（体の右下、より大きく）
    ctx.beginPath();
    ctx.arc(9, 18 - legSwing + crouchOffset, footSize, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    
    // 靴を描画（足の上に）
    if (selectedCharacter.shoes !== 'none' && partSettings.shoes[selectedCharacter.shoes]) {
        const shoes = partSettings.shoes[selectedCharacter.shoes];
        ctx.save();
        ctx.fillStyle = shoes.color;
        ctx.strokeStyle = shoes.border;
        ctx.lineWidth = 2;
        // 左足に靴
        ctx.beginPath();
        ctx.arc(-9, 18 + legSwing + crouchOffset, footSize + 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // 右足に靴
        ctx.beginPath();
        ctx.arc(9, 18 - legSwing + crouchOffset, footSize + 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }
    
    // アクセサリーを描画（頭の上に）- プレビューと同じ構造
    if (selectedCharacter.accessory !== 'none' && partSettings.accessory[selectedCharacter.accessory]) {
        const accessory = partSettings.accessory[selectedCharacter.accessory];
        ctx.save();
        ctx.fillStyle = accessory.color;
        ctx.strokeStyle = accessory.border;
        ctx.lineWidth = 2;
        
        // アクセサリーの位置を頭の位置に合わせて調整
        const headY = -player.width / 2 + 5;
        
        if (accessory.type === 'hat') {
            // 帽子
            ctx.beginPath();
            ctx.ellipse(0, headY - 13, 18, 8, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        } else if (accessory.type === 'crown') {
            // 王冠：右側の頭にくっつけて、とげを反対に（下向き）
            ctx.translate(3, 0); // 右側に少し移動
            ctx.beginPath();
            // 王冠のベース
            ctx.ellipse(0, headY - 13, 16, 6, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            // とげを下向きに（反対向き）
            for (let i = 0; i < 5; i++) {
                const x = (i - 2) * 5;
                ctx.beginPath();
                ctx.moveTo(x, headY - 13);
                ctx.lineTo(x + 2, headY - 7); // 下向き
                ctx.lineTo(x - 2, headY - 7);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
            }
        } else if (accessory.type === 'bow') {
            // リボン
            ctx.beginPath();
            ctx.ellipse(-8, headY - 11, 6, 4, -0.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.ellipse(8, headY - 11, 6, 4, 0.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.ellipse(0, headY - 9, 4, 3, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        } else if (accessory.type === 'glasses') {
            // メガネ - 目の位置に合わせて調整
            ctx.strokeStyle = accessory.border;
            ctx.lineWidth = 3;
            // 左レンズ
            ctx.beginPath();
            ctx.arc(-6, eyeY, 6, 0, Math.PI * 2);
            ctx.stroke();
            // 右レンズ
            ctx.beginPath();
            ctx.arc(6, eyeY, 6, 0, Math.PI * 2);
            ctx.stroke();
            // つなぎ部分
            ctx.beginPath();
            ctx.moveTo(0, eyeY);
            ctx.lineTo(0, eyeY);
            ctx.stroke();
        }
        ctx.restore();
    }
    
    // 手足の影（立体感）
    ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
    // 左腕の影
    ctx.beginPath();
    ctx.arc(-20 + 1, 10 + armSwing + crouchOffset + 1, handSize - 1, 0, Math.PI * 2);
    ctx.fill();
    // 右腕の影
    ctx.beginPath();
    ctx.arc(20 + 1, 10 - armSwing + crouchOffset + 1, handSize - 1, 0, Math.PI * 2);
    ctx.fill();
    // 左足の影
    ctx.beginPath();
    ctx.arc(-9 + 1, 18 + legSwing + crouchOffset + 1, footSize - 1, 0, Math.PI * 2);
    ctx.fill();
    // 右足の影
    ctx.beginPath();
    ctx.arc(9 + 1, 18 - legSwing + crouchOffset + 1, footSize - 1, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
    
    // 紙吹雪エフェクトを描画
    if (confettiActive && confettiParticles.length > 0) {
        for (let particle of confettiParticles) {
            ctx.save();
            ctx.translate(particle.x, particle.y);
            ctx.rotate(particle.rotation);
            
            // 紙吹雪の形状（四角形）
            ctx.fillStyle = particle.color;
            ctx.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size);
            
            // 紙吹雪の縁取り（少し明るく）
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
            ctx.lineWidth = 1;
            ctx.strokeRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size);
            
            ctx.restore();
        }
    }
    
    // リスポーン中と無敵状態の透明度をリセット
    if (player.respawning || player.invincible) {
        ctx.globalAlpha = 1;
    }
}

// ゲームループ
function gameLoop() {
    if (gameRunning) {
        updatePlayer();
        updateEnemies();
        updateEatEffects();
        updateBiteEffects();
        updateCoins();
        updateItems();
        updateGoal();
        draw();
    }
    requestAnimationFrame(gameLoop);
}

// レベル設定
const levelSettings = {
    easy: {
        lives: 5,
        enemyCount: 3,
        enemySpeed: -0.8,
        enemyPositions: [
            { x: 500, y: 410, colorIndex: 0 },
            { x: 700, y: 360, colorIndex: 1 },
            { x: 600, y: 250, colorIndex: 2 }
        ]
    },
    normal: {
        lives: 4,
        enemyCount: 3,
        enemySpeed: -1,
        enemyPositions: [
            { x: 500, y: 410, colorIndex: 0 },
            { x: 700, y: 360, colorIndex: 1 },
            { x: 600, y: 250, colorIndex: 2 }
        ]
    },
    hard: {
        lives: 3,
        enemyCount: 5,
        enemySpeed: -1.5,
        enemyPositions: [
            { x: 500, y: 410, colorIndex: 0 },
            { x: 700, y: 360, colorIndex: 1 },
            { x: 600, y: 250, colorIndex: 2 },
            { x: 300, y: 450, colorIndex: 3 },
            { x: 400, y: 300, colorIndex: 4 }
        ]
    }
};

// ステージごとのコイン配置設定
const stageCoinPositions = {
    1: [
        { x: 100, y: 500, type: 'gold' },
        { x: 300, y: 450, type: 'silver' },
        { x: 500, y: 400, type: 'gold' },
        { x: 700, y: 350, type: 'bronze' },
        { x: 250, y: 300, type: 'gold' },
        { x: 450, y: 250, type: 'silver' },
        { x: 650, y: 200, type: 'gold' },
        { x: 100, y: 150, type: 'bronze' },
        { x: 400, y: 100, type: 'diamond' },
        { x: 700, y: 50, type: 'gold' },
        { x: 150, y: 400, type: 'silver' },
        { x: 550, y: 300, type: 'bronze' },
        { x: 350, y: 200, type: 'gold' },
        { x: 600, y: 150, type: 'silver' },
        { x: 200, y: 100, type: 'rare' }
    ],
    2: [
        { x: 100, y: 480, type: 'gold' },
        { x: 250, y: 430, type: 'silver' },
        { x: 450, y: 370, type: 'gold' },
        { x: 650, y: 310, type: 'bronze' },
        { x: 150, y: 270, type: 'gold' },
        { x: 400, y: 230, type: 'silver' },
        { x: 600, y: 190, type: 'gold' },
        { x: 50, y: 130, type: 'bronze' },
        { x: 300, y: 90, type: 'diamond' },
        { x: 750, y: 10, type: 'gold' },
        { x: 200, y: 350, type: 'silver' },
        { x: 500, y: 280, type: 'bronze' },
        { x: 350, y: 140, type: 'gold' },
        { x: 550, y: 240, type: 'silver' },
        { x: 100, y: 180, type: 'rare' },
        { x: 700, y: 60, type: 'gold' }
    ],
    3: [
        { x: 100, y: 500, type: 'gold' },
        { x: 300, y: 450, type: 'silver' },
        { x: 500, y: 400, type: 'gold' },
        { x: 700, y: 350, type: 'bronze' },
        { x: 250, y: 300, type: 'gold' },
        { x: 450, y: 250, type: 'silver' },
        { x: 650, y: 200, type: 'gold' },
        { x: 100, y: 150, type: 'bronze' },
        { x: 400, y: 100, type: 'diamond' },
        { x: 700, y: 50, type: 'gold' },
        { x: 150, y: 400, type: 'silver' },
        { x: 550, y: 300, type: 'bronze' },
        { x: 350, y: 200, type: 'gold' },
        { x: 600, y: 150, type: 'silver' },
        { x: 200, y: 100, type: 'rare' },
        { x: 500, y: 450, type: 'gold' },
        { x: 750, y: 20, type: 'diamond' }
    ],
    4: [ // 隠しステージ（高得点コイン多め）
        { x: 50, y: 500, type: 'gold' },
        { x: 200, y: 450, type: 'diamond' },
        { x: 350, y: 400, type: 'gold' },
        { x: 550, y: 350, type: 'rare' },
        { x: 700, y: 300, type: 'gold' },
        { x: 150, y: 250, type: 'diamond' },
        { x: 400, y: 200, type: 'gold' },
        { x: 650, y: 150, type: 'rare' },
        { x: 0, y: 100, type: 'diamond' },
        { x: 300, y: 50, type: 'gold' },
        { x: 600, y: 30, type: 'rare' },
        { x: 250, y: 350, type: 'silver' },
        { x: 500, y: 250, type: 'bronze' },
        { x: 750, y: 100, type: 'diamond' },
        { x: 100, y: 150, type: 'gold' },
        { x: 450, y: 50, type: 'rare' },
        { x: 700, y: 400, type: 'diamond' }
    ]
};

// ステージごとの敵の配置設定
const stageEnemyPositions = {
    1: {
        easy: [
            { x: 500, y: 410, colorIndex: 0 },
            { x: 700, y: 360, colorIndex: 1 },
            { x: 600, y: 250, colorIndex: 2 }
        ],
        normal: [
            { x: 500, y: 410, colorIndex: 0 },
            { x: 700, y: 360, colorIndex: 1 },
            { x: 600, y: 250, colorIndex: 2 }
        ],
        hard: [
            { x: 500, y: 410, colorIndex: 0 },
            { x: 700, y: 360, colorIndex: 1 },
            { x: 600, y: 250, colorIndex: 2 },
            { x: 300, y: 450, colorIndex: 3 },
            { x: 400, y: 300, colorIndex: 4 }
        ]
    },
    2: {
        easy: [
            { x: 450, y: 450, colorIndex: 0 },
            { x: 650, y: 400, colorIndex: 1 },
            { x: 200, y: 350, colorIndex: 2 },
            { x: 600, y: 250, colorIndex: 3 }
        ],
        normal: [
            { x: 450, y: 450, colorIndex: 0 },
            { x: 650, y: 400, colorIndex: 1 },
            { x: 200, y: 350, colorIndex: 2 },
            { x: 600, y: 250, colorIndex: 3 },
            { x: 300, y: 150, colorIndex: 4 }
        ],
        hard: [
            { x: 450, y: 450, colorIndex: 0 },
            { x: 650, y: 400, colorIndex: 1 },
            { x: 200, y: 350, colorIndex: 2 },
            { x: 600, y: 250, colorIndex: 3 },
            { x: 300, y: 150, colorIndex: 4 },
            { x: 0, y: 200, colorIndex: 0 },
            { x: 400, y: 300, colorIndex: 1 }
        ]
    },
    3: {
        easy: [
            { x: 250, y: 500, colorIndex: 0 },
            { x: 450, y: 450, colorIndex: 1 },
            { x: 650, y: 400, colorIndex: 2 },
            { x: 200, y: 350, colorIndex: 3 },
            { x: 600, y: 250, colorIndex: 4 }
        ],
        normal: [
            { x: 250, y: 500, colorIndex: 0 },
            { x: 450, y: 450, colorIndex: 1 },
            { x: 650, y: 400, colorIndex: 2 },
            { x: 200, y: 350, colorIndex: 3 },
            { x: 600, y: 250, colorIndex: 4 },
            { x: 0, y: 200, colorIndex: 0 },
            { x: 300, y: 150, colorIndex: 1 }
        ],
        hard: [
            { x: 250, y: 500, colorIndex: 0 },
            { x: 450, y: 450, colorIndex: 1 },
            { x: 650, y: 400, colorIndex: 2 },
            { x: 200, y: 350, colorIndex: 3 },
            { x: 600, y: 250, colorIndex: 4 },
            { x: 0, y: 200, colorIndex: 0 },
            { x: 300, y: 150, colorIndex: 1 },
            { x: 400, y: 300, colorIndex: 2 },
            { x: 550, y: 100, colorIndex: 3 }
        ]
    },
    4: { // 隠しステージ（敵多め、難易度高め）
        easy: [
            { x: 200, y: 450, colorIndex: 0 },
            { x: 500, y: 350, colorIndex: 1 },
            { x: 350, y: 200, colorIndex: 2 },
            { x: 600, y: 150, colorIndex: 3 },
            { x: 100, y: 50, colorIndex: 4 }
        ],
        normal: [
            { x: 200, y: 450, colorIndex: 0 },
            { x: 500, y: 350, colorIndex: 1 },
            { x: 350, y: 200, colorIndex: 2 },
            { x: 600, y: 150, colorIndex: 3 },
            { x: 100, y: 50, colorIndex: 4 },
            { x: 400, y: 300, colorIndex: 0 },
            { x: 700, y: 250, colorIndex: 1 }
        ],
        hard: [
            { x: 200, y: 450, colorIndex: 0 },
            { x: 500, y: 350, colorIndex: 1 },
            { x: 350, y: 200, colorIndex: 2 },
            { x: 600, y: 150, colorIndex: 3 },
            { x: 100, y: 50, colorIndex: 4 },
            { x: 400, y: 300, colorIndex: 0 },
            { x: 700, y: 250, colorIndex: 1 },
            { x: 250, y: 100, colorIndex: 2 },
            { x: 550, y: 400, colorIndex: 3 }
        ]
    }
};

// ステージに応じてゲームを初期化
function initStage(stage, level) {
    currentStage = stage;
    selectedLevel = level;
    const settings = levelSettings[level];
    const stagePositions = stageEnemyPositions[stage][level];
    
    // 残機を設定（最初のステージのみ、以降は引き継ぐ）
    if (stage === 1) {
        lives = settings.lives;
    }
    
    // 敵を生成
    enemies = [];
    for (let i = 0; i < stagePositions.length; i++) {
        const pos = stagePositions[i];
        enemies.push({
            x: pos.x,
            y: pos.y,
            width: 32,
            height: 32,
            velocityX: settings.enemySpeed,
            colorIndex: pos.colorIndex,
            eaten: false,
            scale: 1,
            bounce: 0,
            tailAngle: 0
        });
    }
    
    // プレイヤーをリセット
    player.x = 50;
    player.y = 300;
    player.velocityX = 0;
    player.velocityY = 0;
    player.bitten = false;
    player.biteTimer = 0;
    player.crouching = false;
    player.respawning = false;
    player.respawnTimer = 0;
    player.invincible = false;
    player.invincibleTimer = 0;
    
    // コインをステージごとに設定
    coins = [];
    const stageCoins = stageCoinPositions[stage] || [];
    for (let coinData of stageCoins) {
        coins.push({
            x: coinData.x,
            y: coinData.y,
            width: 25,
            height: 25,
            type: coinData.type || 'gold',
            collected: false
        });
    }
    
    // アイテムをリセット
    items.length = 0;
    
    // プラットフォームをステージごとに設定
    platforms = JSON.parse(JSON.stringify(stagePlatforms[stage])); // ディープコピー
    
    // ゴールをステージごとに設定
    const stageGoal = stageGoals[stage];
    goal.x = stageGoal.x;
    goal.y = stageGoal.y;
    goal.width = stageGoal.width;
    goal.height = stageGoal.height;
    goal.flagY = stageGoal.flagY;
    
    // 大きい猫の位置をステージごとに設定（プラットフォームの上に配置）
    const bigCatPos = stageBigCatPositions[stage];
    // プラットフォームの上に配置するため、適切なプラットフォームを探す
    let platformForCat = null;
    for (let platform of platforms) {
        // 猫のX座標がプラットフォームの範囲内で、プラットフォームの上に配置できるかチェック
        if (bigCatPos.x >= platform.x - 40 && bigCatPos.x <= platform.x + platform.width + 40) {
            // プラットフォームの上に配置（猫の高さ80を考慮）
            const catY = platform.y - 80;
            if (catY >= 0) { // 画面内に収まるかチェック
                platformForCat = { x: bigCatPos.x, y: catY };
                break;
            }
        }
    }
    
    if (platformForCat) {
        bigStaticCat.x = platformForCat.x;
        bigStaticCat.y = platformForCat.y;
    } else {
        // プラットフォームが見つからない場合はデフォルト位置を使用
        bigStaticCat.x = bigCatPos.x;
        bigStaticCat.y = bigCatPos.y;
    }
    bigStaticCat.tailAngle = 0; // しっぽの角度をリセット
    
    // エフェクトをリセット
    eatEffects.length = 0;
    biteEffects.length = 0;
    centerEffect = null;
    bloodParticles = [];
    
    // スコアは引き継ぐ（リセットしない）
    gameCleared = false;
    gameRunning = true;
    
    // UIを更新
    updateScore();
    updateLives();
    updateStage();
    updatePlayerName();
    updatePlayerLevel();
    
    // レベル選択画面を非表示にしてゲーム画面を表示
    document.getElementById('levelSelect').classList.add('hidden');
    document.querySelector('.ui').classList.remove('hidden');
    document.getElementById('gameCanvas').classList.remove('hidden');
    document.querySelector('.controls').classList.remove('hidden');
    
    // タッチコントローラーを表示（スマホ時のみ）
    showTouchControls(true);
    resizeCanvas();
}

// レベルに応じてゲームを初期化（最初のステージから開始）
function initGame(level) {
    currentStage = 1;
    score = 0; // 最初のステージではスコアをリセット
    playerLevel = 1; // レベルもリセット
    updatePlayerLevel();
    initStage(1, level);
}

// タブ切り替え
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        // すべてのタブとパネルを非アクティブに
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
        
        // クリックされたタブと対応するパネルをアクティブに
        const tab = btn.getAttribute('data-tab');
        btn.classList.add('active');
        document.getElementById(tab + 'Tab').classList.add('active');
    });
});

// パーツ選択ボタンのイベントリスナー
document.querySelectorAll('.character-btn').forEach(button => {
    button.addEventListener('click', () => {
        const part = button.getAttribute('data-part');
        const value = button.getAttribute('data-value');
        
        if (part && value) {
            selectedCharacter[part] = value;
            
            // 選択されたボタンをハイライト
            const partButtons = document.querySelectorAll(`[data-part="${part}"]`);
            partButtons.forEach(b => b.classList.remove('selected'));
            button.classList.add('selected');
            
            // プレビューを更新
            drawCharacterPreview();
        }
    });
});

// 名前入力のバリデーション
function validateCharacterName(name) {
    const trimmedName = name.trim();
    const nameLength = trimmedName.length;
    
    if (nameLength < 2) {
        return { valid: false, message: '名前は2文字以上入力してください' };
    }
    if (nameLength > 20) {
        return { valid: false, message: '名前は20文字以下にしてください' };
    }
    return { valid: true, message: '' };
}

// 名前入力欄のイベントリスナー
const nameInput = document.getElementById('characterName');
const nameError = document.getElementById('nameError');
const nameLength = document.getElementById('nameLength');

if (nameInput) {
    // 入力時の文字数表示更新
    nameInput.addEventListener('input', (e) => {
        const name = e.target.value;
        const nameLengthValue = name.length;
        nameLength.textContent = `${nameLengthValue} / 20文字`;
        
        // バリデーション
        const validation = validateCharacterName(name);
        if (nameLengthValue > 0) {
            if (validation.valid) {
                nameInput.classList.remove('error');
                nameError.textContent = '';
                nameError.classList.add('hidden');
                selectedCharacter.name = name.trim() || 'スミレ';
            } else {
                nameInput.classList.add('error');
                nameError.textContent = validation.message;
                nameError.classList.remove('hidden');
            }
        } else {
            nameInput.classList.remove('error');
            nameError.textContent = '';
            nameError.classList.add('hidden');
        }
    });
    
    // 初期状態の文字数表示を設定
    const initialLength = nameInput.value.length;
    nameLength.textContent = `${initialLength} / 20文字`;
}

// ゲーム開始ボタン
document.getElementById('startGameBtn').addEventListener('click', () => {
    // 名前のバリデーション
    const name = nameInput.value.trim();
    const validation = validateCharacterName(name);
    
    if (!validation.valid) {
        nameInput.classList.add('error');
        nameError.textContent = validation.message;
        nameError.classList.remove('hidden');
        nameInput.focus();
        return;
    }
    
    // 名前を保存
    selectedCharacter.name = name || 'スミレ';
    
    // キャラクター選択画面を非表示にしてレベル選択画面を表示
    document.getElementById('characterSelect').classList.add('hidden');
    document.getElementById('levelSelect').classList.remove('hidden');
});

// キャラクター選択に戻るボタン（レベル選択画面から）
document.getElementById('backToCharacterBtn').addEventListener('click', () => {
    // レベル選択画面を非表示にしてキャラクター選択画面を表示
    document.getElementById('levelSelect').classList.add('hidden');
    document.getElementById('characterSelect').classList.remove('hidden');
});

// キャラクター選択に戻る関数（ゲームオーバー画面から）
function backToCharacterSelect() {
    // ゲーム状態をリセット
    gameRunning = false;
    gameCleared = false;
    score = 0;
    currentStage = 1;
    selectedLevel = null;
    
    // すべての画面を非表示にしてキャラクター選択画面を表示
    document.getElementById('gameOver').classList.add('hidden');
    document.querySelector('.ui').classList.add('hidden');
    document.getElementById('gameCanvas').classList.add('hidden');
    document.querySelector('.controls').classList.add('hidden');
    document.getElementById('levelSelect').classList.add('hidden');
    document.getElementById('characterSelect').classList.remove('hidden');
    
    // タッチコントローラーを非表示
    showTouchControls(false);
}

// レベル選択ボタンのイベントリスナー
document.querySelectorAll('.level-btn').forEach(button => {
    button.addEventListener('click', () => {
        const level = button.getAttribute('data-level');
        initGame(level);
    });
});

// ゲームループ（レベル選択前は実行しない）
function gameLoop() {
    if (gameRunning) {
        updatePlayer();
        updateEnemies();
        updateEatEffects();
        updateBiteEffects();
        updateCoins();
        updateItems();
        updateGoal();
        draw();
    }
    requestAnimationFrame(gameLoop);
}

// キャラクタープレビューを描画
function drawCharacterPreview() {
    const previewCanvas = document.getElementById('characterPreview');
    if (!previewCanvas) return;
    
    const previewCtx = previewCanvas.getContext('2d');
    const centerX = previewCanvas.width / 2;
    const centerY = previewCanvas.height / 2;
    
    // 背景を描画（選択した背景色）
    const bg = backgroundSettings[selectedCharacter.background];
    const gradient = previewCtx.createLinearGradient(0, 0, 0, previewCanvas.height);
    gradient.addColorStop(0, bg.top);
    gradient.addColorStop(1, bg.bottom);
    previewCtx.fillStyle = gradient;
    previewCtx.fillRect(0, 0, previewCanvas.width, previewCanvas.height);
    
    previewCtx.save();
    previewCtx.translate(centerX, centerY);
    
    const charColor = characterColors[selectedCharacter.color];
    const playerSize = 60; // プレビュー用のサイズ
    
    // 体（丸い）
    previewCtx.fillStyle = charColor.main;
    previewCtx.beginPath();
    previewCtx.arc(0, 0, playerSize / 2, 0, Math.PI * 2);
    previewCtx.fill();
    previewCtx.strokeStyle = charColor.border;
    previewCtx.lineWidth = 2;
    previewCtx.stroke();
    
    // 服を描画
    if (selectedCharacter.clothes !== 'none' && partSettings.clothes[selectedCharacter.clothes]) {
        const clothes = partSettings.clothes[selectedCharacter.clothes];
        previewCtx.save();
        previewCtx.fillStyle = clothes.color;
        previewCtx.strokeStyle = clothes.border;
        previewCtx.lineWidth = 2;
        
        if (selectedCharacter.clothes === 'tshirt') {
            previewCtx.beginPath();
            // 頭の下から描画（目より下）
            previewCtx.ellipse(0, 5, playerSize / 2 - 1, playerSize / 2 - 3, 0, 0, Math.PI * 2);
            previewCtx.fill();
            previewCtx.stroke();
            // 袖
            previewCtx.beginPath();
            previewCtx.ellipse(-11, 7, 4, 2, 0, 0, Math.PI * 2);
            previewCtx.fill();
            previewCtx.stroke();
            previewCtx.beginPath();
            previewCtx.ellipse(11, 7, 4, 2, 0, 0, Math.PI * 2);
            previewCtx.fill();
            previewCtx.stroke();
        } else {
            // その他の服：頭の下から描画（目より下）
            previewCtx.beginPath();
            previewCtx.ellipse(0, 5, playerSize / 2 - 1, playerSize / 2 - 3, 0, 0, Math.PI * 2);
            previewCtx.fill();
            previewCtx.stroke();
        }
        previewCtx.restore();
    }
    
    // 頭
    previewCtx.fillStyle = charColor.main;
    previewCtx.beginPath();
    previewCtx.ellipse(0, -playerSize / 2 + 5, playerSize / 2 - 8, playerSize / 2 - 10, 0, 0, Math.PI * 2);
    previewCtx.fill();
    previewCtx.strokeStyle = charColor.border;
    previewCtx.lineWidth = 2;
    previewCtx.stroke();
    
    // 目
    const eyeSize = 6;
    const eyeY = -playerSize / 2 - 2;
    previewCtx.fillStyle = '#fff';
    previewCtx.beginPath();
    previewCtx.arc(-6, eyeY, eyeSize, 0, Math.PI * 2);
    previewCtx.fill();
    previewCtx.beginPath();
    previewCtx.arc(6, eyeY, eyeSize, 0, Math.PI * 2);
    previewCtx.fill();
    
    previewCtx.fillStyle = '#000';
    previewCtx.beginPath();
    previewCtx.arc(-6, eyeY, eyeSize * 0.6, 0, Math.PI * 2);
    previewCtx.fill();
    previewCtx.beginPath();
    previewCtx.arc(6, eyeY, eyeSize * 0.6, 0, Math.PI * 2);
    previewCtx.fill();
    
    // ほっぺ
    previewCtx.fillStyle = charColor.border;
    previewCtx.beginPath();
    previewCtx.arc(-5, -playerSize / 2 + 8, 2, 0, Math.PI * 2);
    previewCtx.fill();
    previewCtx.beginPath();
    previewCtx.arc(5, -playerSize / 2 + 8, 2, 0, Math.PI * 2);
    previewCtx.fill();
    
    // 口
    previewCtx.strokeStyle = '#000';
    previewCtx.lineWidth = 2;
    previewCtx.beginPath();
    previewCtx.arc(0, -playerSize / 2 + 12, 3, 0, Math.PI);
    previewCtx.stroke();
    
    // 手足
    previewCtx.fillStyle = charColor.main;
    const handSize = 5;
    const footSize = 5;
    
    // 左腕
    previewCtx.beginPath();
    previewCtx.arc(-12, 5, handSize, 0, Math.PI * 2);
    previewCtx.fill();
    previewCtx.stroke();
    
    // 右腕
    previewCtx.beginPath();
    previewCtx.arc(12, 5, handSize, 0, Math.PI * 2);
    previewCtx.fill();
    previewCtx.stroke();
    
    // 左足
    previewCtx.beginPath();
    previewCtx.arc(-5, 12, footSize, 0, Math.PI * 2);
    previewCtx.fill();
    previewCtx.stroke();
    
    // 右足
    previewCtx.beginPath();
    previewCtx.arc(5, 12, footSize, 0, Math.PI * 2);
    previewCtx.fill();
    previewCtx.stroke();
    
    // 靴を描画
    if (selectedCharacter.shoes !== 'none' && partSettings.shoes[selectedCharacter.shoes]) {
        const shoes = partSettings.shoes[selectedCharacter.shoes];
        previewCtx.save();
        previewCtx.fillStyle = shoes.color;
        previewCtx.strokeStyle = shoes.border;
        previewCtx.lineWidth = 2;
        previewCtx.beginPath();
        previewCtx.arc(-5, 12, footSize + 1, 0, Math.PI * 2);
        previewCtx.fill();
        previewCtx.stroke();
        previewCtx.beginPath();
        previewCtx.arc(5, 12, footSize + 1, 0, Math.PI * 2);
        previewCtx.fill();
        previewCtx.stroke();
        previewCtx.restore();
    }
    
    // アクセサリーを描画
    if (selectedCharacter.accessory !== 'none' && partSettings.accessory[selectedCharacter.accessory]) {
        const accessory = partSettings.accessory[selectedCharacter.accessory];
        previewCtx.save();
        previewCtx.fillStyle = accessory.color;
        previewCtx.strokeStyle = accessory.border;
        previewCtx.lineWidth = 2;
        
        if (accessory.type === 'hat') {
            previewCtx.beginPath();
            previewCtx.ellipse(0, -playerSize / 2 - 5, 12, 5, 0, 0, Math.PI * 2);
            previewCtx.fill();
            previewCtx.stroke();
        } else if (accessory.type === 'crown') {
            previewCtx.translate(2, 0);
            previewCtx.beginPath();
            previewCtx.ellipse(0, -playerSize / 2 - 5, 10, 4, 0, 0, Math.PI * 2);
            previewCtx.fill();
            previewCtx.stroke();
            for (let i = 0; i < 5; i++) {
                const x = (i - 2) * 4;
                previewCtx.beginPath();
                previewCtx.moveTo(x, -playerSize / 2 - 5);
                previewCtx.lineTo(x + 1.5, -playerSize / 2 + 1);
                previewCtx.lineTo(x - 1.5, -playerSize / 2 + 1);
                previewCtx.closePath();
                previewCtx.fill();
                previewCtx.stroke();
            }
        } else if (accessory.type === 'bow') {
            previewCtx.beginPath();
            previewCtx.ellipse(-5, -playerSize / 2 - 2, 4, 2, -0.3, 0, Math.PI * 2);
            previewCtx.fill();
            previewCtx.beginPath();
            previewCtx.ellipse(5, -playerSize / 2 - 2, 4, 2, 0.3, 0, Math.PI * 2);
            previewCtx.fill();
            previewCtx.beginPath();
            previewCtx.ellipse(0, -playerSize / 2, 2, 1.5, 0, 0, Math.PI * 2);
            previewCtx.fill();
            previewCtx.stroke();
        } else if (accessory.type === 'glasses') {
            previewCtx.strokeStyle = accessory.border;
            previewCtx.lineWidth = 2;
            previewCtx.beginPath();
            previewCtx.arc(-4, eyeY, 4, 0, Math.PI * 2);
            previewCtx.stroke();
            previewCtx.beginPath();
            previewCtx.arc(4, eyeY, 4, 0, Math.PI * 2);
            previewCtx.stroke();
        }
        previewCtx.restore();
    }
    
    previewCtx.restore();
}

// ゲームループを開始（レベル選択前は待機状態）
gameLoop();

// 初期状態でピンクと背景（空）を選択済みにしてプレビューを描画
window.addEventListener('DOMContentLoaded', () => {
    const pinkBtn = document.querySelector('[data-part="color"][data-value="pink"]');
    if (pinkBtn) {
        pinkBtn.classList.add('selected');
    }
    const skyBtn = document.querySelector('[data-part="background"][data-value="sky"]');
    if (skyBtn) {
        skyBtn.classList.add('selected');
    }
    
    // 名前入力欄の初期文字数表示
    const nameInput = document.getElementById('characterName');
    const nameLength = document.getElementById('nameLength');
    if (nameInput && nameLength) {
        const initialLength = nameInput.value.length;
        nameLength.textContent = `${initialLength} / 20文字`;
    }
    
    // プレビューを初期描画
    drawCharacterPreview();
});


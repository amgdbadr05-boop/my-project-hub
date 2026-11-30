/**
 * ============================================================================
 * لعبة الذاكرة العصرية (Memory Card Game) - JavaScript Logic
 * ============================================================================
 * يتضمن الملف:
 * 1. مصفوفات الأيقونات والثيمات المتنوعة.
 * 2. خوارزمية الخلط العشوائي (Fisher-Yates Shuffle Algorithm).
 * 3. منطق التحكم والقلب (Card Flip & Matching Logic).
 * 4. المؤقت والتقييم ونظام النقاط ومضاعف السلسلة (Streak Combo).
 * 5. محرك المؤثرات الصوتية (Web Audio API Synthesizer).
 * 6. احتفالية الفوز (Canvas Confetti Physics).
 * 7. حفظ أفضل الأرقام القياسية (LocalStorage Highscores).
 */

document.addEventListener('DOMContentLoaded', () => {
  // --------------------------------------------------------------------------
  // 1. مصفوفات عناصر اللعبة وثيمات الأيقونات (Themes & Icons Sets)
  // --------------------------------------------------------------------------
  const THEMES = {
    animals: ['🦁', '🐯', '🐼', '🦊', '🐨', '🦄', '🐙', '🦋', '🦉', '🐬', '🐸', '🦖', '🦩', '🐝', '🦔'],
    space: ['🛸', '🚀', '👨‍🚀', '🪐', '🌌', '☄️', '👽', '🛰️', '🌙', '☀️', '🌟', '🤖', '🔭', '🕳️', '👾'],
    food: ['🍕', '🍔', '🍟', '🌮', '🍣', '🍦', '🍩', '🍓', '🥑', '🥨', '🧋', '🍿', '🍉', '🧁', '🧀'],
    fantasy: ['⚔️', '🛡️', '💎', '👑', '🔮', '🐲', '🧙‍♂️', '🎯', '🏆', '🗝️', '📜', '🧪', '💍', '⚡', '🪄']
  };

  const DIFFICULTIES = {
    easy: { pairs: 6, cols: 4, gridClass: 'grid-easy', maxMovesFor3Stars: 10, maxMovesFor2Stars: 16 },
    medium: { pairs: 8, cols: 4, gridClass: 'grid-medium', maxMovesFor3Stars: 14, maxMovesFor2Stars: 22 },
    hard: { pairs: 12, cols: 6, gridClass: 'grid-hard', maxMovesFor3Stars: 20, maxMovesFor2Stars: 32 }
  };

  // --------------------------------------------------------------------------
  // 2. حالة اللعبة والمتغيرات الرئيسية (Game State Variables)
  // --------------------------------------------------------------------------
  let currentDifficulty = 'medium';
  let currentTheme = 'animals';
  
  let cardsArray = [];
  let firstCard = null;
  let secondCard = null;
  let lockBoard = false; // لمنع النقر أثناء مقارنة بطاقتين أو تأخير الإرجاع
  
  let moves = 0;
  let matchedPairs = 0;
  let streak = 0;
  let totalPairs = 8;
  
  let timerInterval = null;
  let secondsElapsed = 0;
  let gameStarted = false;
  let soundEnabled = true;

  // --------------------------------------------------------------------------
  // 3. ربط عناصر الواجهة (DOM Elements)
  // --------------------------------------------------------------------------
  const gameBoard = document.getElementById('game-board');
  const timerDisplay = document.getElementById('timer-display');
  const movesDisplay = document.getElementById('moves-display');
  const streakDisplay = document.getElementById('streak-display');
  const bestScoreDisplay = document.getElementById('best-score-display');
  const starsDisplay = document.getElementById('stars-display');
  
  const difficultySelect = document.getElementById('difficulty-select');
  const themeSelect = document.getElementById('theme-select');
  const restartBtn = document.getElementById('restart-btn');
  const soundBtn = document.getElementById('sound-btn');
  const soundIcon = document.getElementById('sound-icon');
  
  const winModal = document.getElementById('win-modal');
  const modalTime = document.getElementById('modal-time');
  const modalMoves = document.getElementById('modal-moves');
  const modalStars = document.getElementById('modal-stars');
  const modalRestartBtn = document.getElementById('modal-restart-btn');
  const newRecordBadge = document.getElementById('new-record-badge');
  const confettiCanvas = document.getElementById('confetti-canvas');

  // --------------------------------------------------------------------------
  // 4. خوارزمية الخلط العشوائي (Fisher-Yates Shuffle Algorithm)
  // --------------------------------------------------------------------------
  /**
   * تقنية خلط العناصر عشوائياً لضمان توزيع عادل ومختلف للبطاقات في كل دورة لعب.
   * تقوم الخوارزمية بالمرور على العناصر من النهاية وتستبدل كل عنصر بصنع دليل عشوائي سابق.
   */
  function fisherYatesShuffle(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  // --------------------------------------------------------------------------
  // 5. محرك الصوت توليدي (Web Audio API Synthesizer)
  // --------------------------------------------------------------------------
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  let audioCtx = null;

  function initAudio() {
    if (!audioCtx && AudioCtx) {
      audioCtx = new AudioCtx();
    }
  }

  function playTone(freq, type = 'sine', duration = 0.15, gainVal = 0.1) {
    if (!soundEnabled) return;
    initAudio();
    if (!audioCtx) return;

    try {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      
      gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {
      console.warn('Audio play error:', e);
    }
  }

  function playFlipSound() {
    playTone(420, 'sine', 0.1, 0.08);
  }

  function playMatchSound() {
    if (!soundEnabled) return;
    // نغمة مزدوجة مبهجة عند المطابقة
    playTone(523.25, 'triangle', 0.15, 0.12); // C5
    setTimeout(() => playTone(659.25, 'triangle', 0.25, 0.12), 100); // E5
  }

  function playErrorSound() {
    if (!soundEnabled) return;
    // نغمة الخطأ عند عدم تطابق البطاقتين
    playTone(220, 'sawtooth', 0.2, 0.08);
  }

  function playWinSound() {
    if (!soundEnabled) return;
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    notes.forEach((freq, idx) => {
      setTimeout(() => playTone(freq, 'sine', 0.3, 0.15), idx * 120);
    });
  }

  // --------------------------------------------------------------------------
  // 6. تهيئة وبدء اللعبة (Initialize & Reset Game)
  // --------------------------------------------------------------------------
  function initGame() {
    // إعادة تعيين المتغيرات
    stopTimer();
    secondsElapsed = 0;
    moves = 0;
    matchedPairs = 0;
    streak = 0;
    gameStarted = false;
    firstCard = null;
    secondCard = null;
    lockBoard = false;

    // تحديث الواجهة
    timerDisplay.textContent = '00:00';
    movesDisplay.textContent = '0';
    streakDisplay.textContent = '0x';
    updateStarsRating();
    loadBestScore();

    // اختيار الأيقونات حسب المستوى والثيم المحدد
    const config = DIFFICULTIES[currentDifficulty];
    totalPairs = config.pairs;

    const availableIcons = THEMES[currentTheme];
    const selectedIcons = availableIcons.slice(0, totalPairs);
    
    // تكرار الأيقونات لإنشاء أزواج متطابقة (2 من كل أيقونة)
    const deck = [...selectedIcons, ...selectedIcons];
    
    // خلط البطاقات عشوائياً
    cardsArray = fisherYatesShuffle(deck);

    // بناء شبكة البطاقات في HTML
    renderBoard(config);

    // إخفاء نافذة الفوز
    winModal.classList.add('hidden');
  }

  // --------------------------------------------------------------------------
  // 7. بناء لوحة اللعبة في HTML (Render Cards Grid)
  // --------------------------------------------------------------------------
  function renderBoard(config) {
    gameBoard.innerHTML = '';
    gameBoard.className = `game-board ${config.gridClass}`;

    cardsArray.forEach((icon, index) => {
      const cardEl = document.createElement('div');
      cardEl.classList.add('card');
      cardEl.dataset.icon = icon;
      cardEl.dataset.index = index;

      cardEl.innerHTML = `
        <div class="card-inner">
          <div class="card-face card-front">
            <span class="card-front-pattern">✨</span>
          </div>
          <div class="card-face card-back">
            <span>${icon}</span>
          </div>
        </div>
      `;

      cardEl.addEventListener('click', () => handleCardClick(cardEl));
      gameBoard.appendChild(cardEl);
    });
  }

  // --------------------------------------------------------------------------
  // 8. منطق قلب البطاقات والمطابقة (Flip & Matching Logic)
  // --------------------------------------------------------------------------
  function handleCardClick(card) {
    // شروط التجاهل: اللوحة مقفلة، البطاقة مقلوبة مسبقاً، أو تم النقر على نفس البطاقة مرتين
    if (lockBoard) return;
    if (card.classList.contains('flipped') || card.classList.contains('matched')) return;

    // بدء المؤقت عند أول حركة
    if (!gameStarted) {
      startTimer();
      gameStarted = true;
    }

    // تشغيل صوت القلب
    playFlipSound();

    // قلب البطاقة
    card.classList.add('flipped');

    if (!firstCard) {
      // البطاقة الأولى المقلوبة
      firstCard = card;
    } else {
      // البطاقة الثانية المقلوبة
      secondCard = card;
      incrementMoves();
      checkForMatch();
    }
  }

  /**
   * فحص تطابق البطاقتين المقلوبتين
   */
  function checkForMatch() {
    const isMatch = firstCard.dataset.icon === secondCard.dataset.icon;

    if (isMatch) {
      disableMatchedCards();
    } else {
      unflipMismatchedCards();
    }
  }

  /**
   * في حالة المطابقة: الحفاظ على البطاقات مكشوفة وزيادة النتيجة
   */
  function disableMatchedCards() {
    playMatchSound();

    firstCard.classList.add('matched');
    secondCard.classList.add('matched');

    // زيادة السلسلة المتتالية
    streak++;
    streakDisplay.textContent = `${streak}x`;

    matchedPairs++;
    resetTurn();

    // التحقق من حالة الفوز (إنهاء اللعبة)
    if (matchedPairs === totalPairs) {
      setTimeout(handleWin, 600);
    }
  }

  /**
   * في حالة عدم المطابقة: قفل اللوحة وإعادة قلب البطاقات للخلف بعد تأخير قصير
   */
  function unflipMismatchedCards() {
    lockBoard = true;
    streak = 0; // إعادة تعيين السلسلة عند الخطأ
    streakDisplay.textContent = '0x';

    playErrorSound();

    // إضافة تأثير الاهتزاز للإشارة للخطأ
    firstCard.classList.add('shake');
    secondCard.classList.add('shake');

    setTimeout(() => {
      if (firstCard && secondCard) {
        firstCard.classList.remove('flipped', 'shake');
        secondCard.classList.remove('flipped', 'shake');
      }
      resetTurn();
    }, 850);
  }

  /**
   * إعادة تعيين متغيرات الدور
   */
  function resetTurn() {
    firstCard = null;
    secondCard = null;
    lockBoard = false;
  }

  // --------------------------------------------------------------------------
  // 9. المؤقت والعدادات والتقييم (Timer, Moves & Star Rating)
  // --------------------------------------------------------------------------
  function startTimer() {
    stopTimer();
    timerInterval = setInterval(() => {
      secondsElapsed++;
      timerDisplay.textContent = formatTime(secondsElapsed);
    }, 1000);
  }

  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function formatTime(totalSeconds) {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function incrementMoves() {
    moves++;
    movesDisplay.textContent = moves;
    updateStarsRating();
  }

  function updateStarsRating() {
    const config = DIFFICULTIES[currentDifficulty];
    let starsCount = 3;

    if (moves > config.maxMovesFor2Stars) {
      starsCount = 1;
    } else if (moves > config.maxMovesFor3Stars) {
      starsCount = 2;
    }

    const starElements = starsDisplay.querySelectorAll('.star');
    starElements.forEach((star, index) => {
      if (index < starsCount) {
        star.classList.add('active');
      } else {
        star.classList.remove('active');
      }
    });

    return starsCount;
  }

  function getStarsString(count) {
    return '★'.repeat(count) + '☆'.repeat(3 - count);
  }

  // --------------------------------------------------------------------------
  // 10. معالجة حالة الفوز وحفظ الأرقام القياسية (Win Handling & Highscores)
  // --------------------------------------------------------------------------
  function handleWin() {
    stopTimer();
    playWinSound();

    const finalStars = updateStarsRating();
    const isNewRecord = saveBestScore(secondsElapsed);

    // تحديث بيانات نافذة الفوز المنبثقة
    modalTime.textContent = formatTime(secondsElapsed);
    modalMoves.textContent = moves;
    modalStars.textContent = getStarsString(finalStars);

    if (isNewRecord) {
      newRecordBadge.classList.remove('hidden');
    } else {
      newRecordBadge.classList.add('hidden');
    }

    // إظهار نافذة الفوز وإطلاق الألعاب النارية / الكونفيتي
    winModal.classList.remove('hidden');
    triggerConfetti();
  }

  function saveBestScore(timeSec) {
    const key = `memory_best_time_${currentDifficulty}`;
    const previousBest = localStorage.getItem(key);

    if (!previousBest || timeSec < parseInt(previousBest, 10)) {
      localStorage.setItem(key, timeSec);
      loadBestScore();
      return true; // قياسي جديد
    }
    return false;
  }

  function loadBestScore() {
    const key = `memory_best_time_${currentDifficulty}`;
    const bestSec = localStorage.getItem(key);
    if (bestSec) {
      bestScoreDisplay.textContent = formatTime(parseInt(bestSec, 10));
    } else {
      bestScoreDisplay.textContent = '--:--';
    }
  }

  // --------------------------------------------------------------------------
  // 11. تأثير احتفالية الفوز (Canvas Confetti Particle System)
  // --------------------------------------------------------------------------
  function triggerConfetti() {
    const ctx = confettiCanvas.getContext('2d');
    confettiCanvas.width = winModal.clientWidth;
    confettiCanvas.height = winModal.clientHeight;

    const particles = [];
    const colors = ['#6366f1', '#06b6d4', '#ec4899', '#f59e0b', '#10b981', '#ffffff'];

    for (let i = 0; i < 90; i++) {
      particles.push({
        x: confettiCanvas.width / 2,
        y: confettiCanvas.height / 2 - 50,
        vx: (Math.random() - 0.5) * 12,
        vy: (Math.random() - 0.7) * 14,
        size: Math.random() * 8 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        rSpeed: (Math.random() - 0.5) * 10,
        gravity: 0.35,
        opacity: 1
      });
    }

    let animationFrame;
    function animate() {
      ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      let alive = false;

      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.rotation += p.rSpeed;
        p.opacity -= 0.008;

        if (p.opacity > 0) {
          alive = true;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rotation * Math.PI) / 180);
          ctx.globalAlpha = Math.max(0, p.opacity);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
          ctx.restore();
        }
      });

      if (alive) {
        animationFrame = requestAnimationFrame(animate);
      }
    }

    animate();
  }

  // --------------------------------------------------------------------------
  // 12. الأحداث والمستمعات (Event Listeners)
  // --------------------------------------------------------------------------
  difficultySelect.addEventListener('change', (e) => {
    currentDifficulty = e.target.value;
    initGame();
  });

  themeSelect.addEventListener('change', (e) => {
    currentTheme = e.target.value;
    initGame();
  });

  restartBtn.addEventListener('click', () => {
    initGame();
  });

  modalRestartBtn.addEventListener('click', () => {
    initGame();
  });

  soundBtn.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    soundIcon.textContent = soundEnabled ? '🔊' : '🔇';
  });

  // تشغيل الصوت لأول مرة عند التفاعل مع الصفحة لوضع المتصفح الأمن
  document.body.addEventListener('click', () => {
    initAudio();
  }, { once: true });

  // --------------------------------------------------------------------------
  // بدء اللعبة لأول مرة عند تحميل الصفحة
  // --------------------------------------------------------------------------
  initGame();
});

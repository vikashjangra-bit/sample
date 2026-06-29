(function() {
    "use strict";

    // ============================================
    // 1. AUDIO MANAGER - MULTIPLE SONGS PER PAGE
    // ============================================
    const audioElements = {
        home: document.getElementById('bgMusicHome'),
        memories: document.getElementById('bgMusicMemories'),
        fun: document.getElementById('bgMusicFun'),
        rakhi: document.getElementById('bgMusicRakhi')
    };

    const soundEffects = {
        pop: document.getElementById('popSound'),
        blow: document.getElementById('blowSound'),
        surprise: document.getElementById('surpriseSound'),
        confetti: document.getElementById('confettiSound'),
        heart: document.getElementById('heartSound')
    };

    const musicToggle = document.getElementById('musicToggle');
    let currentMusic = null;
    let musicPlaying = false;
    let currentPageIndex = 0;

    // Page to music mapping
    const pageMusicMap = {
        0: 'home',
        1: 'memories',
        2: 'fun',
        3: 'rakhi'
    };

    // Music display names
    const musicNames = {
        home: '🎵 Birthday Celebration',
        memories: '🎵 Sweet Memories',
        fun: '🎵 Party Beats',
        rakhi: '🎵 Heartfelt Melody'
    };

    function getAudioForPage(pageIndex) {
        const key = pageMusicMap[pageIndex];
        return audioElements[key] || audioElements.home;
    }

    function switchMusic(pageIndex) {
        const newAudio = getAudioForPage(pageIndex);
        
        // If same audio, don't switch
        if (currentMusic === newAudio && musicPlaying) {
            return;
        }

        // Fade out current
        if (currentMusic && musicPlaying) {
            let volume = currentMusic.volume;
            const fadeOut = setInterval(() => {
                if (volume > 0.05) {
                    volume -= 0.05;
                    currentMusic.volume = volume;
                } else {
                    clearInterval(fadeOut);
                    currentMusic.pause();
                    currentMusic.currentTime = 0;
                    currentMusic.volume = 0.3;
                    
                    // Start new
                    startNewAudio(newAudio);
                }
            }, 50);
        } else {
            startNewAudio(newAudio);
        }
    }

    function startNewAudio(audio) {
        if (!audio) return;
        
        audio.volume = 0.3;
        audio.currentTime = 0;
        audio.play().then(() => {
            currentMusic = audio;
            musicPlaying = true;
            musicToggle.classList.add('playing');
            musicToggle.innerHTML = '<i class="fas fa-volume-up"></i>';
            
            // Show music name toast
            const pageKey = pageMusicMap[currentPageIndex];
            const name = musicNames[pageKey] || '🎵 Music';
            showToast(`🎵 Now Playing: ${name}`);
        }).catch(() => {
            // Autoplay blocked
            console.log('Music autoplay blocked');
        });
    }

    // Toggle music
    musicToggle.addEventListener('click', function(e) {
        e.stopPropagation();
        
        if (musicPlaying && currentMusic) {
            currentMusic.pause();
            musicPlaying = false;
            this.classList.remove('playing');
            this.innerHTML = '<i class="fas fa-music"></i>';
            showToast('⏸️ Music Paused');
        } else {
            const audio = getAudioForPage(currentPageIndex);
            startNewAudio(audio);
        }
    });

    // Try autoplay on first interaction
    function tryAutoplay() {
        if (!musicPlaying) {
            const audio = getAudioForPage(0);
            startNewAudio(audio);
        }
    }

    document.addEventListener('click', tryAutoplay, { once: true });
    document.addEventListener('touchstart', tryAutoplay, { once: true });

    // ============================================
    // 2. SOUND EFFECTS
    // ============================================
    function playSound(effectName) {
        try {
            const audio = soundEffects[effectName];
            if (audio) {
                audio.currentTime = 0;
                audio.volume = 0.4;
                audio.play().catch(() => {});
            }
        } catch(e) {}
    }

    function playPop() { playSound('pop'); }
    function playBlowSound() { playSound('blow'); }
    function playSurpriseSound() { playSound('surprise'); }
    function playConfettiSound() { playSound('confetti'); }
    function playHeartSound() { playSound('heart'); }

    // ============================================
    // 3. PAGE NAVIGATION WITH MUSIC SWITCH
    // ============================================
    const pages = [
        document.getElementById('pageHome'),
        document.getElementById('pageMemories'),
        document.getElementById('pageFun'),
        document.getElementById('pageRakhi')
    ];

    const tabBtns = document.querySelectorAll('.tab-btn');
    const dots = document.querySelectorAll('.dot');

    function setActivePage(index) {
        currentPageIndex = index;
        
        pages.forEach((p, i) => {
            p.classList.toggle('active', i === index);
        });

        tabBtns.forEach((btn, i) => {
            btn.classList.toggle('active', i === index);
        });

        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === index);
        });

        // Switch music for this page
        if (musicPlaying || currentMusic) {
            switchMusic(index);
        }

        playPop();
        if (navigator.vibrate) navigator.vibrate(8);
    }

    function navigateTo(index) {
        if (index >= 0 && index < pages.length) {
            setActivePage(index);
        }
    }

    tabBtns.forEach((btn, idx) => {
        btn.addEventListener('click', () => navigateTo(idx));
    });

    dots.forEach((dot, idx) => {
        dot.addEventListener('click', () => navigateTo(idx));
    });

    // ============================================
    // 4. COUNTDOWN TIMER
    // ============================================
    const hoursEl = document.getElementById('hours');
    const minutesEl = document.getElementById('minutes');
    const secondsEl = document.getElementById('seconds');

    function updateCountdown() {
        const now = new Date();
        const nextMidnight = new Date(now);
        nextMidnight.setHours(24, 0, 0, 0);

        const diff = nextMidnight - now;

        if (diff <= 0) {
            hoursEl.textContent = '00';
            minutesEl.textContent = '00';
            secondsEl.textContent = '00';
            return;
        }

        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        hoursEl.textContent = String(hours).padStart(2, '0');
        minutesEl.textContent = String(minutes).padStart(2, '0');
        secondsEl.textContent = String(seconds).padStart(2, '0');
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);

    // ============================================
    // 5. CANDLE SYSTEM
    // ============================================
    const candle = document.getElementById('candle');
    const flame = document.getElementById('flame');
    const candleMessage = document.getElementById('candleMessage');
    const blowBtn = document.getElementById('blowCandleBtn');
    const wishReveal = document.getElementById('wishReveal');
    const candleHint = candleMessage.querySelector('.candle-hint');
    const blowHint = candleMessage.querySelector('.blow-hint');
    const wishHint = candleMessage.querySelector('.wish-hint');

    let candleLit = false;
    let candleBlown = false;

    candle.addEventListener('click', function(e) {
        e.stopPropagation();
        if (!candleLit && !candleBlown) {
            candleLit = true;
            flame.classList.remove('extinguished');
            candleHint.classList.add('hidden');
            blowHint.classList.remove('hidden');
            playPop();
            showToast('🕯️ Candle lit! Now blow it out!');
        }
    });

    blowBtn.addEventListener('click', function() {
        if (candleLit && !candleBlown) {
            candleBlown = true;
            candleLit = false;
            
            flame.classList.add('extinguished');
            playBlowSound();
            
            blowHint.classList.add('hidden');
            wishHint.classList.remove('hidden');
            
            setTimeout(() => {
                wishReveal.classList.add('show');
                playSurpriseSound();
                createConfettiBurst(50);
                createFloatingHearts(20);
                showToast('🎉 Wish granted, Dholi! 🎉');
                
                setTimeout(() => {
                    navigateTo(2);
                }, 1500);
            }, 1000);
            
            this.innerHTML = '<i class="fas fa-check-circle"></i> Wish Made! ✨';
            this.style.background = 'linear-gradient(135deg, #fbbf24, #f59e0b)';
            this.style.color = '#0f0e17';
        } else if (!candleLit && !candleBlown) {
            showToast('🕯️ First light the candle! Tap the flame!');
        } else if (candleBlown) {
            showToast('🎉 You already made a wish, Dholi!');
        }
    });

    // ============================================
    // 6. HOME SURPRISE BUTTON
    // ============================================
    const homeSurpriseBtn = document.getElementById('homeSurpriseBtn');
    const surpriseMsg = document.getElementById('surpriseMsg');

    if (homeSurpriseBtn && surpriseMsg) {
        homeSurpriseBtn.addEventListener('click', function() {
            const isShown = surpriseMsg.classList.contains('show');

            if (!isShown) {
                surpriseMsg.classList.add('show');
                this.innerHTML = '<i class="fas fa-check-circle"></i> Surprise Revealed!';
                playSurpriseSound();
                createConfettiBurst(50);
                createFloatingHearts(20);

                const frame = document.querySelector('.phone-frame');
                frame.style.boxShadow = '0 0 80px rgba(251, 191, 36, 0.4), 0 20px 60px rgba(0,0,0,0.6)';
                setTimeout(() => {
                    frame.style.boxShadow = '0 20px 60px rgba(0,0,0,0.6), 0 0 40px rgba(251,191,36,0.1)';
                }, 2000);

            } else {
                surpriseMsg.classList.remove('show');
                this.innerHTML = '<i class="fas fa-gift"></i> Reveal Surprise';
            }
        });
    }

    // ============================================
    // 7. QUICK ACTION BUTTONS
    // ============================================
    document.getElementById('btnHug').addEventListener('click', function() {
        const messages = [
            '🤗 Sending a warm hug to Dholi!',
            '💛 Dholi, you deserve all the hugs!',
            '🤗 Virtual hug coming your way, Madam!',
            '💖 Hugs and love for Dholi!'
        ];
        showToast(messages[Math.floor(Math.random() * messages.length)]);
        createFloatingHearts(10);
        playHeartSound();
        if (navigator.vibrate) navigator.vibrate(30);
    });

    document.getElementById('btnCake').addEventListener('click', function() {
        const messages = [
            '🕯️ Make a wish, Dholi! 🎂',
            '🎂 Happy Birthday, Dholi! You\'re amazing!',
            '✨ Your wish has been granted, Madam!',
            '🎉 Party time for Dholi!'
        ];
        showToast(messages[Math.floor(Math.random() * messages.length)]);
        createConfettiBurst(30);
        playPop();
        if (navigator.vibrate) navigator.vibrate([10, 30, 10]);
    });

    document.getElementById('btnRakhi').addEventListener('click', function() {
        const messages = [
            '🌸 Rakhi vibes! Miss you, Dholi!',
            '💫 Even far, this rakhi connects us!',
            '❤️ Sending rakhi love to Dholi!',
            '✨ Happy Rakhi, Madam!'
        ];
        showToast(messages[Math.floor(Math.random() * messages.length)]);
        createFloatingHearts(12);
        playHeartSound();
        if (navigator.vibrate) navigator.vibrate(15);
    });

    // ============================================
    // 8. SURPRISE REVEAL BUTTON
    // ============================================
    const surpriseRevealBtn = document.getElementById('surpriseRevealBtn');
    const surpriseRevealArea = document.getElementById('surpriseRevealArea');

    const surpriseMessages = [
        { emoji: '🎁', title: 'A Special Gift for Dholi!', desc: 'You deserve the world, Madam! ❤️' },
        { emoji: '💎', title: 'You\'re a Diamond!', desc: 'Rare, precious, and absolutely beautiful, Dholi! ✨' },
        { emoji: '🌟', title: 'Star of the Day!', desc: 'Shine bright, Dholi! Today and always! ⭐' },
        { emoji: '🌈', title: 'Rainbow After Rain', desc: 'You bring color to everyone\'s life, Dholi! 🌈' },
        { emoji: '🦋', title: 'Beautiful Butterfly', desc: 'You\'ve grown into such a beautiful soul, Madam! 🦋' }
    ];

    surpriseRevealBtn.addEventListener('click', function() {
        const surprise = surpriseMessages[Math.floor(Math.random() * surpriseMessages.length)];
        surpriseRevealArea.innerHTML = `
            <div class="surprise-content">
                <div style="font-size: 3rem;">${surprise.emoji}</div>
                <h3>${surprise.title}</h3>
                <p>${surprise.desc}</p>
                <div style="margin-top: 8px; font-size: 0.7rem; color: var(--text-muted);">
                    🎉 For Dholi, with love
                </div>
            </div>
        `;

        playSurpriseSound();
        createConfettiBurst(60);
        createFloatingHearts(15);
        showToast('🎁 Surprise revealed for Dholi!');
        if (navigator.vibrate) navigator.vibrate([10, 20, 10]);
    });

    // ============================================
    // 9. MEMORIES: UNLOCK RANDOM MEMORY
    // ============================================
    const memoryBtn = document.getElementById('memorySurpriseBtn');
    const memoryArea = document.getElementById('memorySurpriseArea');

    const memoryMessages = [
        { emoji: '📸', text: 'Remember that time Dholi laughed until she couldn\'t breathe? Priceless!' },
        { emoji: '🎵', text: 'Dholi\'s karaoke skills are unmatched! She always wins!' },
        { emoji: '🍕', text: '2 AM pizza with Dholi — the best decision ever, Madam!' },
        { emoji: '🌅', text: 'That sunset drive with Dholi, windows down, music up!' },
        { emoji: '🎬', text: 'Movie marathon with Dholi — we watched all 3 back-to-back!' },
        { emoji: '☕', text: 'Coffee dates with Dholi — solving all the world\'s problems.' },
        { emoji: '🛍️', text: 'Shopping with Dholi — bought nothing but had the best time!' },
        { emoji: '📚', text: 'Study sessions with Dholi that turned into gossip sessions.' },
        { emoji: '🎂', text: 'Every birthday cake we\'ve shared with Dholi since forever.' },
        { emoji: '💃', text: 'Dholi\'s random dance parties at midnight — iconic!' },
        { emoji: '🌧️', text: 'Rainy days with Dholi — Netflix, snacks, and unlimited laughs.' },
        { emoji: '✈️', text: 'Our first trip together with Dholi — so many unforgettable memories!' }
    ];

    memoryBtn.addEventListener('click', function() {
        const memory = memoryMessages[Math.floor(Math.random() * memoryMessages.length)];
        memoryArea.innerHTML = `
            <div class="reveal-content">
                <div style="font-size: 2rem; text-align: center;">${memory.emoji}</div>
                <p style="text-align: center; margin-top: 6px; font-weight: 500;">${memory.text}</p>
                <div style="text-align: center; margin-top: 6px; font-size: 0.7rem; color: var(--text-muted);">
                    ❤️ Dholi Memory Unlocked
                </div>
            </div>
        `;

        playPop();
        if (navigator.vibrate) navigator.vibrate(15);
        createFloatingHearts(8);
        showToast('✨ Dholi Memory Revealed! ✨');
    });

    // ============================================
    // 10. SHUFFLE MEMORIES CAROUSEL
    // ============================================
    document.getElementById('shuffleMemoriesBtn').addEventListener('click', function() {
        const track = document.getElementById('memoriesCarousel');
        const cards = Array.from(track.children);
        const shuffled = cards.sort(() => Math.random() - 0.5);

        track.innerHTML = '';
        shuffled.forEach(card => {
            track.appendChild(card);
            card.style.animation = 'popIn 0.3s ease';
            setTimeout(() => { card.style.animation = ''; }, 300);
        });

        playPop();
        showToast('🔄 Dholi\'s memories shuffled!');
        if (navigator.vibrate) navigator.vibrate(10);
    });

    // ============================================
    // 11. WISH GENERATOR
    // ============================================
    const wishButton = document.getElementById('wishButton');
    const wishDisplay = document.getElementById('wishDisplay');

    const wishes = [
        '🌟 May all your dreams come true, Dholi!',
        '💫 You deserve all the happiness in the universe, Madam!',
        '🌈 Your future is as bright as your smile, Dholi!',
        '🌺 May today bring you endless joy, Dholi!',
        '✨ You are amazing, never forget that, Dholi!',
        '🎈 Wishing you a year full of adventure, Dholi!',
        '💖 May your heart always be full of love, Madam!',
        '🌟 You are a star — keep shining, Dholi!',
        '🌸 May every day bring you a new reason to smile, Dholi!',
        '🎉 Cheers to you, the best sister in the universe, Dholi!'
    ];

    wishButton.addEventListener('click', function() {
        const wish = wishes[Math.floor(Math.random() * wishes.length)];
        wishDisplay.innerHTML = `
            <span class="wish-text">
                <i class="fas fa-sparkles" style="color: #fbbf24; margin-right: 6px;"></i>
                ${wish}
                <i class="fas fa-sparkles" style="color: #fbbf24; margin-left: 6px;"></i>
            </span>
        `;

        playPop();
        if (navigator.vibrate) navigator.vibrate(12);
        createConfettiBurst(20);
        showToast('✨ Wish made for Dholi! ✨');
    });

    // ============================================
    // 12. DICE ROLL
    // ============================================
    const rollBtn = document.getElementById('rollDiceBtn');
    const rollAnimBtn = document.getElementById('rollDiceAnimBtn');
    const diceDisplay = document.getElementById('diceResult');
    const diceMsg = document.getElementById('diceMessage');

    const diceEmojis = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
    const diceFortunes = [
        '🤔 Not Dholi\'s lucky day... try again!',
        '🌟 Lucky day for Dholi! Something great is coming!',
        '💪 Dholi\'s got this! Power is in her hands!',
        '✨ Great energy surrounds Dholi!',
        '🎉 Dholi wins! Celebrate, Madam!',
        '👑 Queen Dholi energy! You rule today!'
    ];

    function rollDice(animated = false) {
        const value = Math.floor(Math.random() * 6) + 1;

        if (animated) {
            diceDisplay.classList.add('rolling');
            let count = 0;
            const interval = setInterval(() => {
                diceDisplay.textContent = diceEmojis[Math.floor(Math.random() * 6)];
                count++;
                if (count > 10) {
                    clearInterval(interval);
                    diceDisplay.textContent = diceEmojis[value - 1];
                    diceDisplay.classList.remove('rolling');
                    diceMsg.textContent = `🎲 Dholi: ${diceFortunes[value - 1]}`;
                    playPop();
                    if (navigator.vibrate) navigator.vibrate([10, 20, 10]);
                }
            }, 60);
        } else {
            diceDisplay.textContent = diceEmojis[value - 1];
            diceMsg.textContent = `🎲 Dholi: ${diceFortunes[value - 1]}`;
            playPop();
            if (navigator.vibrate) navigator.vibrate(10);
        }

        diceMsg.style.animation = 'popIn 0.3s ease';
        setTimeout(() => { diceMsg.style.animation = ''; }, 300);
    }

    rollBtn.addEventListener('click', () => rollDice(false));
    rollAnimBtn.addEventListener('click', () => rollDice(true));

    // ============================================
    // 13. FORTUNE TELLER
    // ============================================
    const fortuneBtn = document.getElementById('fortuneBtn');
    const fortuneDisplay = document.getElementById('fortuneDisplay');

    const fortunes = [
        '🔮 Dholi will receive a beautiful surprise today!',
        '🔮 Someone is thinking of Dholi right now.',
        '🔮 Dholi\'s kindness will come back tenfold.',
        '🔮 Adventure is calling Dholi\'s name this week.',
        '🔮 Someone Dholi loves is proud of her.',
        '🔮 Today is the start of something wonderful for Dholi.',
        '🔮 Dholi is exactly where she needs to be.',
        '🔮 A message of love is coming to Dholi.',
        '🔮 Dholi\'s creativity will shine bright today.',
        '🔮 The universe has big plans for Dholi!'
    ];

    fortuneBtn.addEventListener('click', function() {
        const fortune = fortunes[Math.floor(Math.random() * fortunes.length)];
        fortuneDisplay.innerHTML = `
            <span class="fortune-text">
                <i class="fas fa-moon" style="color: #8b5cf6; margin-right: 8px;"></i>
                ${fortune}
                <i class="fas fa-moon" style="color: #8b5cf6; margin-left: 8px;"></i>
            </span>
        `;

        playPop();
        if (navigator.vibrate) navigator.vibrate(15);
        createFloatingStars(12);
        showToast('🔮 Dholi\'s fortune revealed!');
    });

    // ============================================
    // 14. CONFETTI BURST
    // ============================================
    const confettiBurstBtn = document.getElementById('confettiBurstBtn');

    confettiBurstBtn.addEventListener('click', function() {
        createConfettiBurst(100);
        showToast('🎉 PARTY TIME, DHOLI! 🎉');
        createFloatingHearts(15);
        playConfettiSound();

        if (navigator.vibrate) navigator.vibrate([20, 30, 20, 30, 20]);
    });

    // ============================================
    // 15. RAKHI BUTTON
    // ============================================
    const sendRakhiBtn = document.getElementById('sendRakhiBtn');
    const rakhiResponse = document.getElementById('rakhiResponse');

    const rakhiMessages = [
        '🌸 Rakhi sent to Dholi! Distance can\'t break our bond ❤️',
        '💫 Virtual rakhi tied with love! Miss you, Dholi!',
        '✨ Sending all my love through this rakhi, Madam!',
        '❤️ This rakhi connects us even across the miles!',
        '🌟 Happy Rakhi, Dholi! You\'re the best sister!'
    ];

    sendRakhiBtn.addEventListener('click', function() {
        const msg = rakhiMessages[Math.floor(Math.random() * rakhiMessages.length)];
        rakhiResponse.innerHTML = `
            <div class="response-text">
                <i class="fas fa-rakhi" style="color: #fbbf24; margin-right: 8px;"></i>
                ${msg}
                <i class="fas fa-heart" style="color: #f43f5e; margin-left: 8px;"></i>
            </div>
        `;

        createConfettiBurst(30);
        createFloatingHearts(15);
        playSurpriseSound();
        if (navigator.vibrate) navigator.vibrate([10, 20, 10]);
        showToast('🌸 Rakhi sent to Dholi! 🌸');
    });

    // ============================================
    // 16. PHOTO UPLOAD
    // ============================================
    function setupPhotoUpload(uploadId, frameId) {
        const upload = document.getElementById(uploadId);
        const frame = document.getElementById(frameId);

        if (!upload || !frame) return;

        frame.addEventListener('click', function() {
            upload.click();
        });

        upload.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(event) {
                    const img = document.createElement('img');
                    img.src = event.target.result;
                    img.alt = 'Dholi\'s Photo';
                    
                    frame.innerHTML = '';
                    frame.appendChild(img);
                    
                    playPop();
                    showToast('📸 Photo uploaded! Beautiful Dholi! ✨');
                };
                reader.readAsDataURL(file);
            }
        });
    }

    setupPhotoUpload('photoUpload', 'photoPlaceholder');

    // ============================================
    // 17. TOAST NOTIFICATION
    // ============================================
    function showToast(message) {
        const existing = document.querySelector('.toast-notification');
        if (existing) existing.remove();

        const toast = document.createElement('div');
        toast.className = 'toast-notification';
        toast.style.cssText = `
            position: fixed;
            bottom: 100px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(26, 25, 50, 0.95);
            backdrop-filter: blur(20px);
            border: 1px solid rgba(251, 191, 36, 0.2);
            border-radius: 16px;
            padding: 12px 24px;
            font-weight: 600;
            font-size: 0.85rem;
            color: #e2e8f0;
            z-index: 99999;
            box-shadow: 0 20px 60px rgba(0,0,0,0.5);
            max-width: 90%;
            text-align: center;
            animation: slideUpToast 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
            font-family: 'Inter', sans-serif;
        `;

        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(-50%) translateY(20px)';
            toast.style.transition = 'all 0.4s ease';
            setTimeout(() => toast.remove(), 400);
        }, 2500);
    }

    const styleSheet = document.createElement('style');
    styleSheet.textContent = `
        @keyframes slideUpToast {
            0% { opacity: 0; transform: translateX(-50%) translateY(40px) scale(0.9); }
            100% { opacity: 1; transform: translateX(-50%) translateY(0) scale(1); }
        }
    `;
    document.head.appendChild(styleSheet);

    // ============================================
    // 18. FLOATING ELEMENTS
    // ============================================
    function createFloatingHearts(count = 5) {
        const container = document.getElementById('floatingHearts');
        for (let i = 0; i < count; i++) {
            const heart = document.createElement('i');
            heart.className = 'fas fa-heart';
            heart.style.cssText = `
                position: absolute;
                left: ${Math.random() * 100}%;
                bottom: -20px;
                color: ${['#f43f5e', '#fda4af', '#fb7185', '#f472b6', '#ec4899'][Math.floor(Math.random() * 5)]};
                font-size: ${Math.random() * 16 + 12}px;
                animation: floatUp ${Math.random() * 2 + 2}s ease-in forwards;
                animation-delay: ${Math.random() * 0.5}s;
            `;
            container.appendChild(heart);

            setTimeout(() => {
                heart.remove();
            }, 4000);
        }
    }

    function createFloatingStars(count = 8) {
        const container = document.getElementById('floatingStars');
        for (let i = 0; i < count; i++) {
            const star = document.createElement('i');
            star.className = 'fas fa-star';
            star.style.cssText = `
                position: absolute;
                left: ${Math.random() * 100}%;
                bottom: -20px;
                color: ${['#fbbf24', '#fde68a', '#f59e0b', '#d97706'][Math.floor(Math.random() * 4)]};
                font-size: ${Math.random() * 14 + 8}px;
                animation: floatUp ${Math.random() * 2.5 + 1.5}s ease-in forwards;
                animation-delay: ${Math.random() * 0.5}s;
            `;
            container.appendChild(star);

            setTimeout(() => {
                star.remove();
            }, 4500);
        }
    }

    window.createFloatingHeart = () => createFloatingHearts(1);

    // ============================================
    // 19. CONFETTI BURST
    // ============================================
    function createConfettiBurst(count = 40) {
        const colors = ['#fbbf24', '#f43f5e', '#8b5cf6', '#3b82f6', '#22c55e', '#ec4899', '#f59e0b', '#06b6d4'];

        const overlay = document.createElement('div');
        overlay.className = 'confetti-overlay';
        document.body.appendChild(overlay);

        for (let i = 0; i < count; i++) {
            const piece = document.createElement('div');
            piece.className = 'confetti-piece';
            const color = colors[Math.floor(Math.random() * colors.length)];
            const size = Math.random() * 8 + 4;
            const left = Math.random() * 100;
            const duration = Math.random() * 2 + 1.5;
            const delay = Math.random() * 0.5;

            piece.style.cssText = `
                left: ${left}%;
                width: ${size}px;
                height: ${size * (Math.random() * 0.5 + 0.5)}px;
                background: ${color};
                border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
                --duration: ${duration}s;
                animation-delay: ${delay}s;
                transform: rotate(${Math.random() * 360}deg);
            `;

            overlay.appendChild(piece);

            setTimeout(() => {
                piece.remove();
            }, (duration + delay) * 1000 + 200);
        }

        setTimeout(() => {
            overlay.remove();
        }, 4000);

        if (count > 30) {
            setTimeout(() => createFloatingHearts(8), 200);
        }
    }

    // ============================================
    // 20. KEYBOARD SHORTCUTS
    // ============================================
    document.addEventListener('keydown', function(e) {
        if (e.key >= '1' && e.key <= '4') {
            navigateTo(parseInt(e.key) - 1);
        }
        if (e.key === 's' || e.key === 'S') {
            surpriseRevealBtn.click();
        }
        if (e.key === 'c' || e.key === 'C') {
            createConfettiBurst(80);
        }
        if (e.key === 'h' || e.key === 'H') {
            createFloatingHearts(20);
        }
        if (e.key === 'r' || e.key === 'R') {
            sendRakhiBtn.click();
        }
        if (e.key === 'b' || e.key === 'B') {
            blowBtn.click();
        }
        if (e.key === 'l' || e.key === 'L') {
            candle.click();
        }
        if (e.key === 'm' || e.key === 'M') {
            musicToggle.click();
        }
    });

    // ============================================
    // 21. INITIAL GREETING
    // ============================================
    console.log('🎂 Happy Birthday, Dholi! 🎂');
    console.log('💛 You are the best sister in the universe! 💛');
    console.log('✨ Today is YOUR day, 29 June! ✨');
    console.log('❤️ Love you, Madam! ❤️');
    console.log('🎵 Multiple songs playing on each page! 🎵');

    setTimeout(() => {
        showToast('🎂 Happy Birthday, Dholi! 🎂');
    }, 800);

    setTimeout(() => {
        createFloatingHearts(15);
    }, 1200);

    setTimeout(() => {
        createFloatingStars(12);
    }, 1500);

    // ============================================
    // 22. SWIPE SUPPORT
    // ============================================
    let touchStartX = 0;
    let touchEndX = 0;

    const frame = document.querySelector('.phone-frame');

    frame.addEventListener('touchstart', function(e) {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    frame.addEventListener('touchend', function(e) {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, { passive: true });

    function handleSwipe() {
        const diff = touchStartX - touchEndX;
        const threshold = 50;

        let currentIndex = 0;
        pages.forEach((p, i) => {
            if (p.classList.contains('active')) {
                currentIndex = i;
            }
        });

        if (Math.abs(diff) > threshold) {
            if (diff > 0 && currentIndex < pages.length - 1) {
                navigateTo(currentIndex + 1);
                playPop();
                if (navigator.vibrate) navigator.vibrate(5);
            } else if (diff < 0 && currentIndex > 0) {
                navigateTo(currentIndex - 1);
                playPop();
                if (navigator.vibrate) navigator.vibrate(5);
            }
        }
    }

    // ============================================
    // 23. DISTANCE MESSAGE
    // ============================================
    function updateDistance() {
        const messages = [
            'Miles apart, but always in my heart 💛',
            'Distance means nothing when love is everything ❤️',
            'Though far, we\'re closer than ever ✨',
            'Missing you, Dholi! 🌟',
            'You\'re always in my thoughts, Madam 💕',
            'Love knows no distance 🌈'
        ];

        const display = document.getElementById('distanceDisplay');
        if (display) {
            const randomMsg = messages[Math.floor(Math.random() * messages.length)];
            display.textContent = randomMsg;
        }
    }

    updateDistance();
    setInterval(updateDistance, 10000);

})();
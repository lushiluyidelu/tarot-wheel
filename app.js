/*
================================================================================
【重要提示】本项目需用户自行下载塔罗牌图片资源，图片路径要求：
- 卡牌背面图：/images/back/back1.png ~ /images/back/back7.png（至少7张循环使用）
- 卡牌正面图：/images/front/[卡牌id].png
  例如：/images/front/00-TheFool.png、/images/front/Cups-01.png

所有图片路径仅为示例，需用户根据实际文件结构调整
================================================================================
*/

/**
 * 塔罗牌3D命运之轮 - 主应用逻辑
 * 实现功能：3D环形布局、拖拽旋转、长按选牌、能量环动画、卡牌飞行动画
 * 仪式感增强：开场动画、选牌特效、过渡动画、结果呈现
 */

// ==================== 配置参数 ====================
const CONFIG = {
    cardCount: 28,          // 环形卡牌数量（从78张中随机选取）
    ringRadius: 580,        // 环半径（像素）
    ringTilt: -17,          // X轴倾斜角度（度）
    dragSensitivity: 0.22,  // 拖拽灵敏度
    inertiaCoeff: 0.92,     // 惯性系数（越小惯性越小）
    cardWidth: 110,         // 卡牌宽度
    cardHeight: 187,        // 卡牌高度
    longPressDuration: 1400, // 长按触发时间（毫秒）
    snapAngle: 360 / 28,    // 单张卡牌的角度间隔
    circleHoldTime: 1000,   // 画圈后保持时间触发散牌
    scatterDelay: 200       // 每张牌散开间隔
};

// ==================== 状态管理 ====================
const state = {
    currentRotation: 0,         // 当前旋转角度
    isDragging: false,          // 是否正在拖拽
    dragStartX: 0,              // 拖拽起始X位置
    dragVelocity: 0,            // 拖拽速度
    focusedCardIndex: 0,        // 聚焦的卡牌索引
    selectedCards: [],          // 已选中的卡牌（最多3张）
    slots: ['past', 'present', 'future'], // 三个卡槽
    currentSlotIndex: 0,        // 当前填充的卡槽索引
    longPressTimer: null,       // 长按计时器
    longPressProgress: 0,       // 长按进度
    isLongPressing: false,      // 是否正在长按
    ringCards: [],              // 环形上的卡牌数据
    animationRunning: false,    // 动画是否正在运行
    introComplete: false,       // 开场动画是否完成
    isMuted: false,             // 是否静音
    // 牌堆页状态
    stackPageActive: false,     // 牌堆页是否激活
    cardsScattered: false,      // 牌是否已散开
    circleProgress: 0,          // 画圈进度
    circleComplete: false,      // 画圈是否完成
    circleHoldStartTime: null,  // 画圈完成后的保持开始时间
    stackTightness: 0.5,        // 牌堆紧凑度 (0=散开, 1=聚拢)
    // 洗牌仪式状态机
    stackPhase: 'idle',         // 牌堆阶段: 'idle' | 'activated' | 'shuffling' | 'expanded' | 'selecting'
    shuffleCount: 0,            // 洗牌次数计数
    hasGathered: false,         // 是否已完成聚拢（用于洗牌计数）
    lastTightness: 0.5,         // 上一次紧凑度（用于检测聚拢/散开变化）
    // 选牌相关状态
    highlightedCardIndex: -1,   // 当前高亮的卡牌索引 (-1 表示无高亮)
    grabReady: false,           // 是否进入抓取准备状态
    grabReadyStartTime: null,   // 抓取准备开始时间
    grabReadyCardIndex: -1      // 抓取准备对应的卡牌索引
};

// 导出state到全局（供手势模块使用）
window.tarotState = state;

// ==================== DOM元素引用 ====================
let elements = {};
let audioElement = null;        // 背景音乐元素
let introCanvas = null;         // 开场粒子画布
let introCtx = null;

// ==================== 初始化 ====================
document.addEventListener('DOMContentLoaded', () => {
    initElements();
    // 导出elements到全局（必须在initElements之后）
    window.elements = elements;
    initIntroAnimation();       // 初始化开场动画
    initAudio();                // 初始化音频
});

/**
 * 初始化DOM元素引用
 */
function initElements() {
    elements = {
        selectionPage: document.getElementById('selection-page'),
        readingPage: document.getElementById('reading-page'),
        cardRing: document.getElementById('card-ring'),
        cardRingContainer: document.getElementById('card-ring-container'),
        cardSlots: document.querySelectorAll('.slot'),
        longPressHint: document.getElementById('long-press-hint'),
        hintProgress: document.querySelector('.hint-progress'),
        energyRingCanvas: document.getElementById('energy-ring-canvas'),
        particleCanvas: document.getElementById('particle-canvas'),
        gestureToggle: document.getElementById('gesture-toggle'),
        fullscreenToggle: document.getElementById('fullscreen-toggle'),
        restartBtn: document.getElementById('restart-btn'),
        // 新增元素
        introOverlay: document.getElementById('intro-overlay'),
        introCanvas: document.getElementById('intro-canvas'),
        introStartBtn: document.getElementById('intro-start-btn'),
        transitionOverlay: document.getElementById('transition-overlay'),
        transitionCanvas: document.getElementById('transition-canvas'),
        soundToggle: document.getElementById('sound-toggle'),
        // 牌堆页元素
        stackPage: document.getElementById('stack-page'),
        cardStack: document.getElementById('card-stack'),
        stackParticleCanvas: document.getElementById('stack-particle-canvas'),
        circleTrailCanvas: document.getElementById('circle-trail-canvas'),
        circleProgress: document.querySelector('.circle-progress'),
        progressText: document.querySelector('.progress-text')
    };

    // 获取音频元素
    audioElement = document.getElementById('background-audio');
}

/**
 * 初始化环形卡牌数据（从78张中随机选取28张）
 */
function initRingCards() {
    const allCards = getAllTarotCards();
    // 随机选取28张牌用于环形展示
    const shuffled = [...allCards].sort(() => Math.random() - 0.5);
    state.ringCards = shuffled.slice(0, CONFIG.cardCount);
}

/**
 * 创建3D卡牌环形布局
 */
function createCardRing() {
    elements.cardRing.innerHTML = '';

    const angleStep = 360 / CONFIG.cardCount;

    state.ringCards.forEach((card, index) => {
        const angle = index * angleStep;
        const cardElement = createCardElement(card, index, angle);
        elements.cardRing.appendChild(cardElement);
    });

    updateCardPositions();
}

/**
 * 创建单张卡牌元素
 */
function createCardElement(card, index, angle) {
    const cardDiv = document.createElement('div');
    cardDiv.className = 'tarot-card';
    cardDiv.dataset.index = index;
    cardDiv.dataset.angle = angle;
    cardDiv.dataset.cardId = card.id;

    // 卡牌背面
    const cardBack = document.createElement('div');
    cardBack.className = 'card-face card-back';
    const backImg = document.createElement('img');
    backImg.src = getCardBackImage(index);
    backImg.alt = 'Card Back';
    backImg.onerror = () => {
        // 图片加载失败时显示占位
        cardBack.innerHTML = `<div style="width:100%;height:100%;background:linear-gradient(135deg,#2a1a4a,#1a0a2e);display:flex;align-items:center;justify-content:center;color:#d4af37;font-size:12px;">塔罗牌</div>`;
    };
    cardBack.appendChild(backImg);

    // 卡牌正面
    const cardFront = document.createElement('div');
    cardFront.className = 'card-face card-front';
    const frontImg = document.createElement('img');
    frontImg.src = getCardFrontImage(card);
    frontImg.alt = card.nameCN;
    frontImg.onerror = () => {
        // 图片加载失败时显示文字
        cardFront.innerHTML = `
            <div style="padding:15px;text-align:center;color:#d4af37;">
                <div style="font-size:14px;margin-bottom:10px;">${card.nameCN}</div>
                <div style="font-size:10px;opacity:0.7;">${card.nameEN}</div>
            </div>
        `;
    };
    cardFront.appendChild(frontImg);

    cardDiv.appendChild(cardBack);
    cardDiv.appendChild(cardFront);

    return cardDiv;
}

/**
 * 更新卡牌位置（3D环形布局）
 */
function updateCardPositions() {
    const cards = elements.cardRing.querySelectorAll('.tarot-card');
    const angleStep = 360 / CONFIG.cardCount;
    const radius = CONFIG.ringRadius;
    const tiltRad = CONFIG.ringTilt * Math.PI / 180;

    // 计算当前聚焦的卡牌索引
    const normalizedRotation = ((state.currentRotation % 360) + 360) % 360;
    state.focusedCardIndex = Math.round(normalizedRotation / angleStep) % CONFIG.cardCount;

    cards.forEach((card, index) => {
        const baseAngle = parseFloat(card.dataset.angle);
        const totalAngle = baseAngle - state.currentRotation;
        const angleRad = totalAngle * Math.PI / 180;

        // 计算3D位置
        const x = Math.cos(angleRad) * radius;
        const y = Math.sin(angleRad) * radius * Math.sin(tiltRad);
        const z = Math.sin(angleRad) * radius * Math.cos(tiltRad);

        // 计算透明度（正前方最清晰，远处渐变透明）
        const distanceFromFocus = Math.abs(index - state.focusedCardIndex);
        const maxDistance = CONFIG.cardCount / 2;
        const opacity = Math.max(0.3, 1 - (distanceFromFocus / maxDistance) * 0.7);

        // 计算缩放（聚焦卡牌放大）
        const scale = index === state.focusedCardIndex ? 1.15 : 1;

        // 计算旋转角度
        const rotateY = -totalAngle;

        // 应用变换
        card.style.transform = `
            translateX(${x}px)
            translateY(${y}px)
            translateZ(${z}px)
            rotateY(${rotateY}deg)
            scale(${scale})
        `;
        card.style.opacity = opacity;

        // 聚焦卡牌高亮
        if (index === state.focusedCardIndex && !state.isDragging) {
            card.classList.add('focused');
        } else {
            card.classList.remove('focused');
        }
    });
}

// ==================== 拖拽控制 ====================
/**
 * 初始化拖拽控制
 */
function initDragControls() {
    const container = elements.cardRingContainer;

    // 鼠标事件
    container.addEventListener('mousedown', handleDragStart);
    document.addEventListener('mousemove', handleDragMove);
    document.addEventListener('mouseup', handleDragEnd);

    // 触摸事件
    container.addEventListener('touchstart', handleDragStart, { passive: false });
    document.addEventListener('touchmove', handleDragMove, { passive: false });
    document.addEventListener('touchend', handleDragEnd);

    // 长按事件监听（仅聚焦卡牌）
    container.addEventListener('mousedown', handleLongPressStart);
    container.addEventListener('touchstart', handleLongPressStart);
    document.addEventListener('mouseup', handleLongPressEnd);
    document.addEventListener('touchend', handleLongPressEnd);
}

/**
 * 处理拖拽开始
 */
function handleDragStart(e) {
    if (state.selectedCards.length >= 3) return;

    state.isDragging = true;
    state.dragVelocity = 0;

    if (e.type === 'touchstart') {
        state.dragStartX = e.touches[0].clientX;
    } else {
        state.dragStartX = e.clientX;
    }

    // 清除长按状态
    if (state.longPressTimer) {
        clearTimeout(state.longPressTimer);
        state.longPressTimer = null;
    }
    state.isLongPressing = false;
    state.longPressProgress = 0;
    elements.longPressHint.classList.add('hidden');
    clearEnergyRing();
}

/**
 * 处理拖拽移动
 */
function handleDragMove(e) {
    if (!state.isDragging) return;

    let currentX;
    if (e.type === 'touchmove') {
        currentX = e.touches[0].clientX;
        e.preventDefault();
    } else {
        currentX = e.clientX;
    }

    const deltaX = currentX - state.dragStartX;
    state.dragVelocity = deltaX * CONFIG.dragSensitivity;
    state.currentRotation += state.dragVelocity;
    state.dragStartX = currentX;

    updateCardPositions();
}

/**
 * 处理拖拽结束
 */
function handleDragEnd(e) {
    if (!state.isDragging) return;

    state.isDragging = false;

    // 开始惯性动画
    startInertiaAnimation();

    // 自动吸附到最近的卡牌
    snapToNearestCard();
}

/**
 * 惯性动画
 */
function startInertiaAnimation() {
    state.animationRunning = true;

    const animate = () => {
        if (!state.animationRunning || Math.abs(state.dragVelocity) < 0.01) {
            state.animationRunning = false;
            snapToNearestCard();
            return;
        }

        state.dragVelocity *= CONFIG.inertiaCoeff;
        state.currentRotation += state.dragVelocity;
        updateCardPositions();

        requestAnimationFrame(animate);
    };

    animate();
}

/**
 * 自动吸附到最近的卡牌
 */
function snapToNearestCard() {
    const angleStep = 360 / CONFIG.cardCount;
    const normalizedRotation = ((state.currentRotation % 360) + 360) % 360;
    const nearestCardIndex = Math.round(normalizedRotation / angleStep) % CONFIG.cardCount;
    const targetRotation = nearestCardIndex * angleStep;

    // 平滑吸附动画
    const startRotation = state.currentRotation;
    const duration = 300;
    const startTime = performance.now();

    const snapAnimate = (currentTime) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // 缓动函数
        const easeProgress = 1 - Math.pow(1 - progress, 3);
        state.currentRotation = startRotation + (targetRotation - startRotation) * easeProgress;

        updateCardPositions();

        if (progress < 1) {
            requestAnimationFrame(snapAnimate);
        } else {
            state.animationRunning = false;
            // 更新聚焦卡牌
            state.focusedCardIndex = nearestCardIndex;
            updateCardPositions();
        }
    };

    requestAnimationFrame(snapAnimate);
}

// ==================== 长按选牌 ====================
/**
 * 处理长按开始
 */
function handleLongPressStart(e) {
    if (state.isDragging || state.selectedCards.length >= 3) return;

    // 检查是否点击在聚焦卡牌上
    const focusedCard = elements.cardRing.querySelector('.tarot-card.focused');
    if (!focusedCard) return;

    // 确定点击位置是否在卡牌上
    const rect = focusedCard.getBoundingClientRect();
    let clientX, clientY;

    if (e.type === 'touchstart') {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
    } else {
        clientX = e.clientX;
        clientY = e.clientY;
    }

    // 检查点击是否在卡牌范围内
    if (clientX < rect.left || clientX > rect.right ||
        clientY < rect.top || clientY > rect.bottom) {
        return;
    }

    // 开始长按计时
    state.isLongPressing = true;
    state.longPressProgress = 0;

    elements.longPressHint.classList.remove('hidden');
    startEnergyRingAnimation(focusedCard);

    // 进度动画
    const progressInterval = setInterval(() => {
        if (!state.isLongPressing) {
            clearInterval(progressInterval);
            return;
        }

        state.longPressProgress += 100 / CONFIG.longPressDuration * 100;
        elements.hintProgress.style.setProperty('--progress', state.longPressProgress + '%');
        const progressBar = elements.hintProgress.querySelector('::after') ||
                           elements.hintProgress;
        elements.hintProgress.style.background = `linear-gradient(90deg, #d4af37 ${state.longPressProgress}%, rgba(212,175,55,0.2) ${state.longPressProgress}%)`;
    }, 100);

    state.longPressTimer = setTimeout(() => {
        clearInterval(progressInterval);
        if (state.isLongPressing) {
            selectFocusedCard();
        }
    }, CONFIG.longPressDuration);
}

/**
 * 处理长按结束
 */
function handleLongPressEnd(e) {
    if (state.longPressTimer) {
        clearTimeout(state.longPressTimer);
        state.longPressTimer = null;
    }
    state.isLongPressing = false;
    state.longPressProgress = 0;
    elements.longPressHint.classList.add('hidden');
    clearEnergyRing();
}

/**
 * 根据索引选牌（用于手势抓取选牌）
 * @param {number} index - 卡牌索引
 */
function selectCardByIndex(index) {
    if (state.selectedCards.length >= 3) return;

    const elements = window.elements;
    const cards = elements.cardRing.querySelectorAll('.tarot-card');
    const targetCard = cards[index];

    if (!targetCard) return;

    const cardData = state.ringCards[index];

    // 检查是否已选中
    if (state.selectedCards.some(c => c.id === cardData.id)) return;

    // 添加正逆位信息
    const selectedCard = {
        ...cardData,
        isReversed: Math.random() > 0.5,
        slot: state.slots[state.currentSlotIndex]
    };

    state.selectedCards.push(selectedCard);

    // 清除高亮状态
    targetCard.classList.remove('highlighted', 'grab-ready');

    // 执行飞行动画
    flyCardToSlot(targetCard, selectedCard, state.currentSlotIndex);

    // 更新卡槽索引
    state.currentSlotIndex++;

    // 更新状态为 selecting
    state.stackPhase = 'selecting';

    console.log(`[选牌] 已选择 ${state.selectedCards.length}/3 张牌`);

    // 检查是否选满3张
    if (state.selectedCards.length >= 3) {
        setTimeout(() => {
            goToReadingPage();
        }, 1000);
    }
}

/**
 * 选中聚焦的卡牌
 */
function selectFocusedCard() {
    if (state.selectedCards.length >= 3) return;

    const focusedCard = elements.cardRing.querySelector('.tarot-card.focused');
    if (!focusedCard) return;

    const cardIndex = parseInt(focusedCard.dataset.index);
    const cardData = state.ringCards[cardIndex];

    // 检查是否已选中
    if (state.selectedCards.some(c => c.id === cardData.id)) return;

    // 添加正逆位信息
    const selectedCard = {
        ...cardData,
        isReversed: Math.random() > 0.5,  // 使用isReversed字段，不覆盖reversed解读文本
        slot: state.slots[state.currentSlotIndex]
    };

    state.selectedCards.push(selectedCard);

    // 执行飞行动画
    flyCardToSlot(focusedCard, selectedCard, state.currentSlotIndex);

    // 更新卡槽索引
    state.currentSlotIndex++;

    // 清除状态
    state.isLongPressing = false;
    elements.longPressHint.classList.add('hidden');
    clearEnergyRing();

    // 检查是否选满3张
    if (state.selectedCards.length >= 3) {
        setTimeout(() => {
            goToReadingPage();
        }, 1000);
    }
}

// ==================== 能量环动画 ====================
let energyRingCtx = null;
let energyParticles = [];
let energyRingAnimationId = null;

/**
 * 初始化能量环画布
 */
function initEnergyRingCanvas() {
    const canvas = elements.energyRingCanvas;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    energyRingCtx = canvas.getContext('2d');

    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
}

/**
 * 开始能量环动画
 */
function startEnergyRingAnimation(cardElement) {
    const rect = cardElement.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const radius = Math.max(rect.width, rect.height) / 2 + 20;

    energyParticles = [];

    // 创建粒子
    for (let i = 0; i < 60; i++) {
        const angle = (i / 60) * Math.PI * 2;
        energyParticles.push({
            angle: angle,
            baseRadius: radius,
            speed: 0.02 + Math.random() * 0.02,
            size: 2 + Math.random() * 3,
            color: `rgba(${212 + Math.random() * 50}, ${175 + Math.random() * 50}, ${55}, ${0.5 + Math.random() * 0.5})`,
            offset: Math.random() * 10
        });
    }

    // 动画循环
    const animate = () => {
        if (!state.isLongPressing) {
            clearEnergyRing();
            return;
        }

        energyRingCtx.clearRect(0, 0, elements.energyRingCanvas.width, elements.energyRingCanvas.height);

        // 绘制粒子
        energyParticles.forEach(particle => {
            particle.angle += particle.speed;

            const x = centerX + Math.cos(particle.angle) * (particle.baseRadius + particle.offset);
            const y = centerY + Math.sin(particle.angle) * (particle.baseRadius + particle.offset);

            energyRingCtx.beginPath();
            energyRingCtx.arc(x, y, particle.size, 0, Math.PI * 2);
            energyRingCtx.fillStyle = particle.color;
            energyRingCtx.fill();

            // 绘制粒子轨迹
            energyRingCtx.beginPath();
            energyRingCtx.arc(centerX, centerY, particle.baseRadius, particle.angle - 0.1, particle.angle + 0.1);
            energyRingCtx.strokeStyle = `rgba(212, 175, 55, ${0.1 + state.longPressProgress / 200})`;
            energyRingCtx.lineWidth = 2;
            energyRingCtx.stroke();
        });

        // 绘制能量环主环
        energyRingCtx.beginPath();
        energyRingCtx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        energyRingCtx.strokeStyle = `rgba(212, 175, 55, ${0.3 + state.longPressProgress / 100})`;
        energyRingCtx.lineWidth = 2;
        energyRingCtx.stroke();

        energyRingAnimationId = requestAnimationFrame(animate);
    };

    animate();
}

/**
 * 清除能量环
 */
function clearEnergyRing() {
    if (energyRingAnimationId) {
        cancelAnimationFrame(energyRingAnimationId);
        energyRingAnimationId = null;
    }
    if (energyRingCtx) {
        energyRingCtx.clearRect(0, 0, elements.energyRingCanvas.width, elements.energyRingCanvas.height);
    }
    energyParticles = [];
}

// ==================== 卡牌飞行动画 ====================
/**
 * 卡牌飞入卡槽动画
 */
function flyCardToSlot(cardElement, cardData, slotIndex) {
    const slot = elements.cardSlots[slotIndex];
    const slotCard = slot.querySelector('.slot-card');
    const slotRect = slotCard.getBoundingClientRect();
    const cardRect = cardElement.getBoundingClientRect();

    // 标记卡牌为选中状态
    cardElement.classList.add('selected', 'flying');

    // 计算目标位置（相对于视口）
    const targetX = slotRect.left;
    const targetY = slotRect.top;

    // 计算起始位置（相对于视口）
    const startX = cardRect.left;
    const startY = cardRect.top;

    // 创建飞行卡牌克隆
    const flyingCard = cardElement.cloneNode(true);
    flyingCard.style.position = 'fixed';
    flyingCard.style.left = startX + 'px';
    flyingCard.style.top = startY + 'px';
    flyingCard.style.width = cardRect.width + 'px';
    flyingCard.style.height = cardRect.height + 'px';
    flyingCard.style.zIndex = '1000';
    flyingCard.style.transform = 'none';
    flyingCard.style.transition = 'all 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
    flyingCard.style.opacity = '1';
    document.body.appendChild(flyingCard);

    // 翻转显示正面
    const frontFace = flyingCard.querySelector('.card-front');
    if (frontFace) {
        frontFace.style.transform = 'rotateY(0deg)';
    }
    const backFace = flyingCard.querySelector('.card-back');
    if (backFace) {
        backFace.style.transform = 'rotateY(180deg)';
    }

    // 执行飞行
    setTimeout(() => {
        flyingCard.style.left = targetX + 'px';
        flyingCard.style.top = targetY + 'px';
        flyingCard.style.width = CONFIG.cardWidth + 'px';
        flyingCard.style.height = CONFIG.cardHeight + 'px';
        flyingCard.style.opacity = '0.9';

        if (cardData.isReversed) {
            flyingCard.style.transform = 'rotate(180deg)';
        }
    }, 50);

    // 飞行完成后更新卡槽
    setTimeout(() => {
        flyingCard.remove();
        cardElement.style.visibility = 'hidden';

        updateSlotDisplay(slot, cardData);
    }, 850);
}

/**
 * 更新卡槽显示
 */
function updateSlotDisplay(slot, cardData) {
    const slotCard = slot.querySelector('.slot-card');
    slotCard.innerHTML = `
        <div class="selected-card-display">
            <img src="${getCardFrontImage(cardData)}" alt="${cardData.nameCN}"
                 onerror="this.style.display='none';this.parentElement.innerHTML='<div style=\\'width:100%;height:100%;background:linear-gradient(135deg,#2a1a4a,#1a0a2e);display:flex;align-items:center;justify-content:center;color:#d4af37;font-size:12px;\\'>${cardData.nameCN}</div>'">
            <div class="card-name">${cardData.nameCN}</div>
            ${cardData.isReversed ? '<div class="reversed-badge">逆位</div>' : ''}
        </div>
    `;
    slotCard.style.border = '2px solid #d4af37';
}

// ==================== 解读页 ====================
/**
 * 生成整体解读
 */
function generateOverallInterpretation() {
    const past = state.selectedCards[0];
    const present = state.selectedCards[1];
    const future = state.selectedCards[2];

    // 关键词汇总
    const allKeywords = [
        ...past.keywords,
        ...present.keywords,
        ...future.keywords
    ];

    const interpretation = `
        根据三张牌的组合，你的命运之线呈现出这样的轨迹：<br><br>

        在<strong>过去</strong>，${past.nameCN}${past.isReversed ? '（逆位）' : ''}的影响深远，
        它代表着「${past.keywords.join('、')}」的能量曾经或正在你的生命中发挥作用。<br><br>

        而在<strong>现在</strong>，${present.nameCN}${present.isReversed ? '（逆位）' : ''}正在指引你的道路，
        它的关键词「${present.keywords.join('、')}」反映了当前阶段的核心议题。<br><br>

        <strong>未来</strong>的${future.nameCN}${future.isReversed ? '（逆位）' : ''}预示着方向，
        「${future.keywords.join('、')}」将成为接下来发展的关键元素。<br><br>

        整体而言，这是一个关于「${allKeywords.slice(0, 5).join('、')}」的命运篇章。
        ${past.isReversed || present.isReversed || future.isReversed ?
            '牌阵中存在逆位牌，提醒你需要关注内在的阻碍或反思某些层面。' :
            '三张牌均为正位，预示着相对顺畅的能量流动。'}
        保持觉察，顺应命运的指引，星光照耀你的前行之路。
    `;

    return interpretation;
}

// ==================== 控制按钮 ====================
/**
 * 初始化控制按钮
 */
function initControlButtons() {
    // 手势模式开关（仅UI）
    elements.gestureToggle.addEventListener('click', () => {
        elements.gestureToggle.classList.toggle('active');
    });

    // 全屏按钮
    elements.fullscreenToggle.addEventListener('click', toggleFullscreen);

    // 重新占卜按钮
    elements.restartBtn.addEventListener('click', restartDivination);
}

/**
 * 切换全屏
 */
function toggleFullscreen() {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => {
            console.log('全屏请求失败:', err);
        });
        elements.fullscreenToggle.classList.add('active');
    } else {
        document.exitFullscreen();
        elements.fullscreenToggle.classList.remove('active');
    }
}

/**
 * 重新开始占卜
 */
function restartDivination() {
    // 重置状态
    state.currentRotation = 0;
    state.selectedCards = [];
    state.currentSlotIndex = 0;
    state.focusedCardIndex = 0;

    // 重置卡槽显示
    elements.cardSlots.forEach(slot => {
        const slotCard = slot.querySelector('.slot-card');
        const slotIndex = slot.dataset.slot === 'past' ? 1 :
                          slot.dataset.slot === 'present' ? 2 : 3;
        slotCard.innerHTML = `
            <div class="slot-placeholder">
                <span class="slot-number">${slotIndex}</span>
            </div>
        `;
        slotCard.style.border = '2px dashed rgba(212, 175, 55, 0.4)';
    });

    // 重新初始化环形卡牌
    initRingCards();
    createCardRing();

    // 切换回选牌页
    elements.readingPage.classList.remove('active');
    elements.selectionPage.classList.add('active');
}

// ==================== 背景粒子画布（占位） ====================
/**
 * 初始化粒子画布（仅占位）
 */
function initParticleCanvas() {
    const canvas = elements.particleCanvas;
    if (!canvas) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const ctx = canvas.getContext('2d');

    // 简单的静态占位绘制
    ctx.fillStyle = 'rgba(26, 10, 46, 0.5)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 添加一些静态星点作为占位
    for (let i = 0; i < 50; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        const size = Math.random() * 2;

        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(212, 175, 55, ${Math.random() * 0.3})`;
        ctx.fill();
    }

    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        initParticleCanvas();
    });
}

// ==================== 窗口调整处理 ====================
window.addEventListener('resize', () => {
    if (elements.energyRingCanvas) {
        elements.energyRingCanvas.width = window.innerWidth;
        elements.energyRingCanvas.height = window.innerHeight;
    }
});

// ==================== 导出关键函数到全局（供手势模块使用） ====================
// 注意：elements已在DOMContentLoaded中导出
window.updateCardPositions = updateCardPositions;
window.selectFocusedCard = selectFocusedCard;
window.startEnergyRingAnimation = startEnergyRingAnimation;
window.clearEnergyRing = clearEnergyRing;
window.snapToNearestCard = snapToNearestCard;
window.startExperience = startExperience; // 开场按钮调用
// 牌堆页新增导出
window.updateCircleProgress = updateCircleProgress;
window.triggerCircleComplete = triggerCircleComplete;
window.updateStackSpread = updateStackSpread;
window.updateShuffleProgress = updateShuffleProgress;
window.activateStack = activateStack;
window.triggerExpand = triggerExpand;
window.selectCardByIndex = selectCardByIndex;
window.burstShuffleParticles = burstShuffleParticles;
window.burstParticles = burstParticles;

// ==================== 开场动画 ====================
/**
 * 初始化开场动画
 */
function initIntroAnimation() {
    const canvas = elements.introCanvas;
    if (!canvas) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    introCtx = canvas.getContext('2d');

    // 开始星辰汇聚动画
    startStarGatheringAnimation();
}

/**
 * 星辰汇聚动画 - 粒子从四周汇聚到中心
 */
function startStarGatheringAnimation() {
    const canvas = elements.introCanvas;
    const ctx = introCtx;
    if (!canvas || !ctx) return;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const particles = [];

    // 创建150个粒子
    for (let i = 0; i < 150; i++) {
        // 粒子从屏幕四周随机位置开始
        const startX = Math.random() * canvas.width;
        const startY = Math.random() * canvas.height;
        // 目标是中心区域环形
        const targetAngle = Math.random() * Math.PI * 2;
        const targetRadius = 200 + Math.random() * 100;
        const targetX = centerX + Math.cos(targetAngle) * targetRadius;
        const targetY = centerY + Math.sin(targetAngle) * targetRadius;

        particles.push({
            x: startX,
            y: startY,
            targetX: targetX,
            targetY: targetY,
            speed: 0.01 + Math.random() * 0.02,
            size: 1 + Math.random() * 3,
            alpha: 0.3 + Math.random() * 0.7,
            progress: 0
        });
    }

    // 动画循环
    const animate = () => {
        if (state.introComplete) return;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        let allComplete = true;

        particles.forEach(p => {
            if (p.progress < 1) {
                p.progress += p.speed;
                allComplete = false;

                // 计算当前位置（从起点到目标）
                p.x = p.x + (p.targetX - p.x) * p.speed * 2;
                p.y = p.y + (p.targetY - p.y) * p.speed * 2;
            }

            // 绘制粒子
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            const alpha = Math.min(p.alpha, p.alpha * p.progress);
            ctx.fillStyle = `rgba(212, 175, 55, ${alpha})`;
            ctx.fill();
        });

        // 绘制中心的魔法阵光环
        const ringAlpha = allComplete ? 0.6 : 0.2;
        ctx.beginPath();
        ctx.arc(centerX, centerY, 200, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(212, 175, 55, ${ringAlpha})`;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(centerX, centerY, 280, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(212, 175, 55, ${ringAlpha * 0.5})`;
        ctx.lineWidth = 1;
        ctx.stroke();

        requestAnimationFrame(animate);
    };

    animate();
}

/**
 * 开始体验 - 点击开场按钮后调用
 * 流程：开场 → 牌堆页（画圈散牌） → 选牌页（手势控制） → 解读页
 */
function startExperience() {
    state.introComplete = true;

    // 隐藏开场遮罩
    elements.introOverlay.classList.add('hidden');

    // 初始化牌堆数据
    initRingCards();

    // 显示牌堆页 - 需要添加 active 类才能显示
    elements.stackPage.classList.remove('hidden');
    elements.stackPage.classList.add('active');
    state.stackPageActive = true;

    // 创建螺旋牌堆
    createCardStack();

    // 初始化牌堆页粒子背景
    initStackParticleCanvas();

    // 自动启动牌堆页的手势模式
    setTimeout(() => {
        if (window.gestureModule && window.gestureModule.enableForStackPage) {
            console.log('[牌堆页] 启动手势模块');
            window.gestureModule.enableForStackPage();
        } else {
            console.error('[牌堆页] 手势模块未加载');
        }
    }, 100);

    // 播放背景音乐
    if (audioElement && !state.isMuted) {
        audioElement.volume = 0.3;
        audioElement.play().catch(() => {
            console.log('自动播放被阻止，需要用户手动开启');
        });
    }

    console.log('[牌堆页] 已激活，等待手势画圈');
}

/**
 * 初始化牌堆页粒子背景
 */
function initStackParticleCanvas() {
    const canvas = elements.stackParticleCanvas;
    if (!canvas) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const ctx = canvas.getContext('2d');
    const particles = [];

    // 创建漂浮粒子
    for (let i = 0; i < 50; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: 1 + Math.random() * 3,
            speedX: (Math.random() - 0.5) * 0.5,
            speedY: (Math.random() - 0.5) * 0.5,
            alpha: 0.2 + Math.random() * 0.3
        });
    }

    const animate = () => {
        if (!state.stackPageActive) return;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        particles.forEach(p => {
            p.x += p.speedX;
            p.y += p.speedY;

            // 边界处理
            if (p.x < 0) p.x = canvas.width;
            if (p.x > canvas.width) p.x = 0;
            if (p.y < 0) p.y = canvas.height;
            if (p.y > canvas.height) p.y = 0;

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(212, 175, 55, ${p.alpha})`;
            ctx.fill();
        });

        requestAnimationFrame(animate);
    };

    animate();
}

// ==================== 音频控制 ====================
/**
 * 初始化音频
 */
function initAudio() {
    if (!audioElement) return;

    // 静音按钮事件
    if (elements.soundToggle) {
        elements.soundToggle.addEventListener('click', toggleMute);
    }
}

/**
 * 切换静音
 */
function toggleMute() {
    if (!audioElement) return;

    state.isMuted = !state.isMuted;
    audioElement.muted = state.isMuted;

    if (elements.soundToggle) {
        elements.soundToggle.classList.toggle('muted', state.isMuted);
    }

    // 如果取消静音且已开始体验，尝试播放
    if (!state.isMuted && state.introComplete) {
        audioElement.play().catch(() => {});
    }
}

// ==================== 增强能量环动画 ====================
/**
 * 开始增强能量环动画（多层+更多粒子）
 */
function startEnergyRingAnimation(cardElement) {
    const rect = cardElement.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const baseRadius = Math.max(rect.width, rect.height) / 2 + 30;

    energyParticles = [];

    // 创建150个粒子（原60个）
    for (let i = 0; i < 150; i++) {
        // 分配到三层环
        const layer = Math.floor(i / 50); // 0, 1, 2 三层
        const layerRadius = baseRadius + layer * 15;

        const angle = (i / 150) * Math.PI * 2 + layer * 0.5;
        const speed = 0.02 + Math.random() * 0.02 + layer * 0.01;

        // 颜色渐变：金色→白色→紫色
        const colorIndex = layer;
        const colors = [
            `rgba(212, 175, 55, ${0.6 + Math.random() * 0.4})`,
            `rgba(244, 228, 166, ${0.5 + Math.random() * 0.5})`,
            `rgba(180, 140, 220, ${0.4 + Math.random() * 0.4})`
        ];

        energyParticles.push({
            angle: angle,
            baseRadius: layerRadius,
            speed: speed,
            size: 2 + Math.random() * 3,
            color: colors[colorIndex],
            offset: Math.random() * 10,
            layer: layer
        });
    }

    // 动画循环
    const animate = () => {
        if (!state.isLongPressing) {
            clearEnergyRing();
            return;
        }

        energyRingCtx.clearRect(0, 0, elements.energyRingCanvas.width, elements.energyRingCanvas.height);

        // 绘制三层主环
        for (let layer = 0; layer < 3; layer++) {
            const layerRadius = baseRadius + layer * 15;
            const layerAlpha = 0.2 + state.longPressProgress / 150;

            energyRingCtx.beginPath();
            energyRingCtx.arc(centerX, centerY, layerRadius, 0, Math.PI * 2);
            energyRingCtx.strokeStyle = `rgba(212, 175, 55, ${layerAlpha})`;
            energyRingCtx.lineWidth = 1 + layer;
            energyRingCtx.stroke();
        }

        // 绘制粒子
        energyParticles.forEach(particle => {
            particle.angle += particle.speed;

            const x = centerX + Math.cos(particle.angle) * (particle.baseRadius + particle.offset);
            const y = centerY + Math.sin(particle.angle) * (particle.baseRadius + particle.offset);

            energyRingCtx.beginPath();
            energyRingCtx.arc(x, y, particle.size, 0, Math.PI * 2);
            energyRingCtx.fillStyle = particle.color;
            energyRingCtx.fill();
        });

        energyRingAnimationId = requestAnimationFrame(animate);
    };

    animate();
}

// ==================== 过渡动画 ====================
/**
 * 切换到解读页（带过渡动画）
 */
function goToReadingPage() {
    // 显示过渡遮罩
    const transitionOverlay = elements.transitionOverlay;
    if (transitionOverlay) {
        transitionOverlay.classList.remove('hidden');
        transitionOverlay.classList.add('active');

        // 开始过渡粒子动画
        startTransitionAnimation();
    }

    // 1秒后切换页面
    setTimeout(() => {
        elements.selectionPage.classList.remove('active');
        elements.readingPage.classList.add('active');
        renderReadingPage();
    }, 1000);

    // 2秒后隐藏过渡遮罩
    setTimeout(() => {
        if (transitionOverlay) {
            transitionOverlay.classList.remove('active');
            transitionOverlay.classList.add('hidden');
        }
    }, 2000);
}

/**
 * 过渡粒子动画
 */
function startTransitionAnimation() {
    const canvas = elements.transitionCanvas;
    if (!canvas) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const ctx = canvas.getContext('2d');

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const particles = [];

    // 创建从中心向外扩散的粒子
    for (let i = 0; i < 80; i++) {
        const angle = Math.random() * Math.PI * 2;
        particles.push({
            x: centerX,
            y: centerY,
            angle: angle,
            speed: 5 + Math.random() * 10,
            distance: 0,
            size: 2 + Math.random() * 4,
            alpha: 1
        });
    }

    const animate = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        particles.forEach(p => {
            p.distance += p.speed;
            p.alpha = Math.max(0, 1 - p.distance / 400);

            const x = centerX + Math.cos(p.angle) * p.distance;
            const y = centerY + Math.sin(p.angle) * p.distance;

            ctx.beginPath();
            ctx.arc(x, y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(212, 175, 55, ${p.alpha})`;
            ctx.fill();
        });

        if (particles.some(p => p.alpha > 0)) {
            requestAnimationFrame(animate);
        }
    };

    animate();
}

// ==================== 结果呈现仪式 ====================
/**
 * 渲染解读页内容（带依次呈现动画）
 */
function renderReadingPage() {
    // 渲染选中的卡牌展示
    const cardsDisplay = document.querySelector('.selected-cards-display');
    cardsDisplay.innerHTML = '';

    state.selectedCards.forEach((card, index) => {
        const cardDiv = document.createElement('div');
        cardDiv.className = 'reading-card';
        // 添加延迟显示
        cardDiv.style.animationDelay = `${index * 0.8}s`;
        cardDiv.classList.add('reveal');

        const positionLabels = ['过去', '现在', '未来'];

        cardDiv.innerHTML = `
            <div class="card-image ${card.isReversed ? 'reversed' : ''}">
                <img src="${getCardFrontImage(card)}" alt="${card.nameCN}"
                     onerror="this.style.display='none';this.parentElement.innerHTML='<div style=\\'width:100%;height:100%;background:linear-gradient(135deg,#2a1a4a,#1a0a2e);display:flex;align-items:center;justify-content:center;color:#d4af37;padding:20px;text-align:center;\\'>${card.nameCN}</div>'">
            </div>
            <div class="position-label">${positionLabels[index]}</div>
            <div class="card-title">
                ${card.nameCN}
                <small class="en-name">${card.nameEN}</small>
            </div>
            ${card.isReversed ? '<div class="reversed-indicator">逆位</div>' : ''}
        `;

        cardsDisplay.appendChild(cardDiv);
    });

    // 渲染单卡解读（延迟显示）
    const interpretations = document.querySelector('.card-interpretations');
    interpretations.innerHTML = '';

    state.selectedCards.forEach((card, index) => {
        const positionLabels = ['过去', '现在', '未来'];
        const itemDiv = document.createElement('div');
        itemDiv.className = 'interpretation-item';
        // 延迟：卡牌显示后再显示解读
        itemDiv.style.animationDelay = `${(index + 3) * 0.8}s`;
        itemDiv.classList.add('reveal');

        itemDiv.innerHTML = `
            <div class="interpretation-header">
                <span class="position">${positionLabels[index]}</span>
                <span class="card-name">
                    ${card.nameCN}
                    <small>${card.nameEN}${card.isReversed ? ' · 逆位' : ''}</small>
                </span>
            </div>
            <div class="interpretation-text">
                ${getCardInterpretation(card)}
            </div>
        `;

        interpretations.appendChild(itemDiv);
    });

    // 渲染整体解读（最后显示）
    const overallText = document.querySelector('.overall-text');
    overallText.innerHTML = generateOverallInterpretation();
}

/**
 * 创建光柱特效
 */
function createLightPillar(targetElement) {
    const rect = targetElement.getBoundingClientRect();
    const pillar = document.createElement('div');
    pillar.className = 'light-pillar';
    pillar.style.left = rect.left + rect.width / 2 + 'px';
    document.body.appendChild(pillar);

    // 动画结束后移除
    setTimeout(() => {
        pillar.remove();
    }, 1000);
}

// ==================== 牌堆页功能 ====================
/**
 * 创建螺旋牌堆
 */
// ==================== 洗牌仪式控制 ====================
/**
 * 激活牌堆
 * 画圈触发激活，牌堆开始发光
 */
function activateStack() {
    if (state.stackPhase !== 'idle') return;

    console.log('[洗牌仪式] 牌堆激活');
    state.stackPhase = 'activated';

    // 添加激活发光效果
    const stackCards = elements.cardStack.querySelectorAll('.card-stack-item');
    stackCards.forEach(card => {
        card.classList.add('activated');
    });

    // 更新提示文字
    const hintMain = document.querySelector('.hint-main');
    const hintSub = document.querySelector('.hint-sub');
    if (hintMain) hintMain.textContent = '开始洗牌';
    if (hintSub) hintSub.textContent = '张开手掌靠近/远离来洗牌';
}

/**
 * 触发环形展开（丝滑过渡）
 */
function triggerExpand() {
    const tarotState = window.tarotState;
    if (!tarotState || (tarotState.stackPhase !== 'activated' && tarotState.stackPhase !== 'shuffling')) return;

    console.log('[洗牌仪式] 洗牌完成，触发展开动画');
    tarotState.stackPhase = 'expanded';

    // 隐藏洗牌进度提示
    const hint = document.querySelector('.stack-hint');
    if (hint) {
        hint.style.transition = 'opacity 0.5s ease';
        hint.style.opacity = '0';
    }

    // 动画序列：展开 → 粒子爆发 → 牌堆直接变形为环形
    // 1. 先展开牌堆（视觉高潮）
    if (window.gestureModule && window.gestureModule.setShuffleTarget) {
        window.gestureModule.setShuffleTarget(1);
    }

    // 2. 800ms 后收拢 + 粒子爆发
    setTimeout(() => {
        // 收拢
        if (window.gestureModule && window.gestureModule.setShuffleTarget) {
            window.gestureModule.setShuffleTarget(0.05);
        }
        // 粒子爆发
        burstParticles(28);
    }, 800);

    // 3. 1400ms 后直接过渡到选牌页（牌堆变形为环形）
    setTimeout(() => {
        morphStackToRing();
    }, 1400);
}

/**
 * 牌堆直接变形为环形（丝滑过渡）
 */
function morphStackToRing() {
    console.log('[过渡] 牌堆变形为环形');

    const stackCards = elements.cardStack.querySelectorAll('.card-stack-item');
    const cardCount = stackCards.length;

    // 选牌页环形半径
    const ringRadius = CONFIG.ringRadius;
    const ringTilt = CONFIG.ringTilt * Math.PI / 180;
    const angleStep = 360 / cardCount;

    // 停止洗牌动画循环
    if (window.gestureModule && window.gestureModule.stopShuffleLoop) {
        window.gestureModule.stopShuffleLoop();
    }

    // 添加过渡类（启用平滑动画）
    stackCards.forEach(card => {
        card.classList.add('morphing');
    });

    // 计算每张牌的目标位置
    stackCards.forEach((card, index) => {
        const angle = index * angleStep;
        const angleRad = angle * Math.PI / 180;

        // 3D环形位置
        const x = Math.cos(angleRad) * ringRadius;
        const y = Math.sin(angleRad) * ringRadius * Math.sin(ringTilt);
        const z = Math.sin(angleRad) * ringRadius * Math.cos(ringTilt);
        const rotateY = -angle;

        // 应用变换（带过渡动画）
        card.style.transition = 'transform 1.2s cubic-bezier(0.25, 0.46, 0.45, 0.94), opacity 0.6s ease';
        card.style.transform = `
            translateX(${x}px)
            translateY(${y}px)
            translateZ(${z}px)
            rotateY(${rotateY}deg)
        `;
        card.style.opacity = '1';
        card.style.left = '50%';
        card.style.top = '50%';
        card.style.marginLeft = '0';
        card.style.marginTop = '0';
    });

    // 1200ms 后切换到选牌页
    setTimeout(() => {
        transitionToSelectionPageSmooth();
    }, 1200);
}

/**
 * 粒子爆发效果（洗牌时触发）
 */
function burstShuffleParticles(count) {
    if (!elements.cardStack) return;

    // 获取牌堆中心位置
    const stackRect = elements.cardStack.getBoundingClientRect();
    const cx = stackRect.left + stackRect.width / 2;
    const cy = stackRect.top + stackRect.height / 2;

    for (let i = 0; i < count; i++) {
        const particle = document.createElement('div');
        particle.className = 'shuffle-particle';
        const size = 0.8 + Math.random() * 1.2;  // 更小的粒子
        const angle = Math.random() * Math.PI * 2;
        const speed = 25 + Math.random() * 50;

        particle.style.cssText = `
            width: ${size}px;
            height: ${size}px;
            left: ${cx + (Math.random() - 0.5) * 20}px;
            top: ${cy + (Math.random() - 0.5) * 30}px;
        `;
        document.body.appendChild(particle);

        // 动画
        particle.animate([
            { opacity: 0.7, transform: 'translate(0, 0) scale(1)' },
            { opacity: 0, transform: `translate(${Math.cos(angle) * speed}px, ${Math.sin(angle) * speed}px) scale(0.2)` }
        ], {
            duration: 300 + Math.random() * 300,
            easing: 'ease-out'
        }).onfinish = () => particle.remove();
    }
}

/**
 * 丝滑过渡到选牌页
 */
function transitionToSelectionPageSmooth() {
    console.log('[过渡] 切换到选牌页');

    // 设置选牌状态
    state.stackPhase = 'selecting';

    // 获取牌堆页卡牌的当前位置（已变形为环形）
    const stackCards = elements.cardStack.querySelectorAll('.card-stack-item');
    const stackPositions = [];
    stackCards.forEach((card, i) => {
        const rect = card.getBoundingClientRect();
        stackPositions.push({
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2,
            rotation: card.style.transform.match(/rotateY\(([-\d.]+)deg\)/)?.[1] || 0
        });
    });

    // 快速淡出牌堆页背景
    elements.stackPage.style.transition = 'opacity 0.3s ease';
    elements.stackPage.style.opacity = '0';

    // 300ms 后切换页面
    setTimeout(() => {
        // 隐藏牌堆页
        elements.stackPage.classList.remove('active');
        elements.stackPage.classList.add('hidden');
        elements.stackPage.style.opacity = '1';
        state.stackPageActive = false;

        // 显示选牌页
        elements.selectionPage.classList.remove('hidden');
        elements.selectionPage.classList.add('active');

        // 创建选牌页卡牌（从牌堆位置飞入）
        createCardRingFromPositions(stackPositions);

        // 初始化选牌页功能
        initEnergyRingCanvas();
        initControlButtons();
        initParticleCanvas();

        // 切换手势模块
        if (window.gestureModule && window.gestureModule.switchToSelectionPage) {
            window.gestureModule.switchToSelectionPage();
        }

        console.log('[选牌页] 已激活');
    }, 300);
}

/**
 * 从位置创建环形卡牌（丝滑飞入）
 */
function createCardRingFromPositions(startPositions) {
    elements.cardRing.innerHTML = '';

    const angleStep = 360 / CONFIG.cardCount;

    state.ringCards.forEach((card, index) => {
        const angle = index * angleStep;
        const cardElement = createCardElement(card, index, angle);

        // 设置起始位置（从牌堆页的当前位置）
        if (startPositions[index]) {
            const pos = startPositions[index];
            const startX = pos.x - window.innerWidth / 2;
            const startY = pos.y - window.innerHeight / 2;

            cardElement.style.transition = 'none';
            cardElement.style.transform = `
                translateX(${startX}px)
                translateY(${startY}px)
                translateZ(0)
                rotateY(${pos.rotation}deg)
                scale(1)
            `;
        }

        elements.cardRing.appendChild(cardElement);
    });

    // 立即设置初始位置
    updateCardPositions();

    // 短暂延迟后启用过渡，让卡牌平滑飞到环形位置
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            const cards = elements.cardRing.querySelectorAll('.tarot-card');
            cards.forEach(card => {
                card.style.transition = 'transform 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94), opacity 0.8s ease';
                card.classList.add('ready');
            });
            // 强制更新位置触发动画
            updateCardPositions();
        });
    });
}

/**
 * 粒子爆发效果（完成时）
 */
function burstParticles(count) {
    const cx = window.innerWidth * 0.5;
    const cy = window.innerHeight * 0.5;

    for (let i = 0; i < count; i++) {
        const particle = document.createElement('div');
        particle.className = 'shuffle-particle';
        const size = 1.2 + Math.random() * 2;
        const angle = Math.random() * Math.PI * 2;
        const speed = 50 + Math.random() * 100;

        particle.style.cssText = `
            width: ${size}px;
            height: ${size}px;
            left: ${cx + (Math.random() - 0.5) * 50}px;
            top: ${cy + (Math.random() - 0.5) * 70}px;
        `;
        document.body.appendChild(particle);

        particle.animate([
            { opacity: 0.85, transform: 'translate(0, 0) scale(1)' },
            { opacity: 0, transform: `translate(${Math.cos(angle) * speed}px, ${Math.sin(angle) * speed}px) scale(0)` }
        ], {
            duration: 600 + Math.random() * 600,
            easing: 'ease-out'
        }).onfinish = () => particle.remove();
    }
}

/**
 * 更新牌堆紧凑度
 * @param {number} tightness - 紧凑度值 (0=散开, 1=聚拢)
 */
/**
 * 更新牌堆散开程度（参考参考文件的方法）
 * @param {number} spread - 散开程度 (0=聚拢, 1=完全散开)
 */
function updateStackSpread(spread) {
    if (!elements.cardStack) return;

    const stackCards = elements.cardStack.querySelectorAll('.card-stack-item');
    const cardCount = stackCards.length;

    // 预计算每张牌的轨道位置（稳定）
    if (!state.stackSlots || state.stackSlots.length !== cardCount) {
        state.stackSlots = Array.from({ length: cardCount }, (_, i) => {
            const baseAngle = (i / cardCount) * Math.PI * 2;
            const jitter = (Math.random() - 0.5) * 0.22;
            const rScale = 0.85 + Math.random() * 0.3;
            const selfRot = (Math.random() - 0.5) * 90;
            return { angle: baseAngle + jitter, rScale, selfRot };
        });
    }

    // 环形半径参数 - 增大散开幅度
    const rx = 220;  // 水平半径（散开时最大）
    const ry = 140;  // 垂直半径（椭圆）

    stackCards.forEach((cardDiv, i) => {
        const { angle, rScale, selfRot } = state.stackSlots[i];
        const r = spread * rScale;

        const x = Math.cos(angle) * rx * r;
        const y = Math.sin(angle) * ry * r;
        const rot = selfRot * spread;

        // 堆叠偏移（聚拢时有深度层次）
        const stackY = (cardCount - 1 - i) * 1.5 * (1 - spread);

        cardDiv.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y + stackY}px)) rotate(${rot}deg)`;
    });
}

/**
 * 更新洗牌进度显示
 * @param {number} progress - 进度值 (0-100)
 */
function updateShuffleProgress(progress) {
    if (elements.progressText) {
        elements.progressText.textContent = Math.round(progress) + '%';
    }

    // 更新进度环
    if (elements.circleProgress) {
        const ring = elements.circleProgress.querySelector('.progress-ring');
        if (ring) {
            // stroke-dasharray 计算：2 * PI * radius
            const circumference = 2 * Math.PI * 28; // 假设半径28px
            ring.style.strokeDashoffset = circumference * (1 - progress / 100);
        }
    }
}

/**
 * 创建8角星SVG图案
 */
function createStarSVG() {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '-24 -24 48 48');
    svg.style.cssText = 'position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:44px;height:44px;opacity:.55;filter:drop-shadow(0 0 6px rgba(212,175,55,.8));';

    // 四个菱形瓣
    const pts = [
        '0,-20 3,-3 0,20 -3,-3',   // 垂直
        '-20,0 -3,-3 20,0 3,3',    // 水平
        '-14,-14 -2,-2 14,14 2,2', // 对角
        '14,-14 2,-2 -14,14 -2,2'  // 反对角
    ];
    pts.forEach(p => {
        const poly = document.createElementNS(ns, 'polygon');
        poly.setAttribute('points', p);
        poly.setAttribute('fill', '#F0C96A');
        svg.appendChild(poly);
    });

    // 中心点
    const c = document.createElementNS(ns, 'circle');
    c.setAttribute('r', '2.5');
    c.setAttribute('fill', '#fff');
    c.setAttribute('opacity', '.9');
    svg.appendChild(c);

    return svg;
}

/**
 * 创建螺旋牌堆
 */
function createCardStack() {
    const stackContainer = elements.cardStack;
    if (!stackContainer) return;

    stackContainer.innerHTML = '';

    // 为每张牌创建螺旋堆叠效果
    state.ringCards.forEach((card, index) => {
        const cardDiv = document.createElement('div');
        cardDiv.className = 'card-stack-item' + (index === CONFIG.cardCount - 1 ? ' top' : '');
        cardDiv.dataset.index = index;
        cardDiv.dataset.cardId = card.id;

        // 螺旋偏移：每张牌在Y轴上有轻微高度差，并在水平方向有轻微偏移
        const spiralAngle = (index / CONFIG.cardCount) * Math.PI * 4;
        const yOffset = -index * 1.5;
        const xOffset = Math.sin(spiralAngle) * 5;
        const rotation = spiralAngle * 10;

        cardDiv.style.transform = `translateY(${yOffset}px) translateX(${xOffset}px) rotateZ(${rotation}deg)`;
        cardDiv.style.zIndex = CONFIG.cardCount - index;

        // 添加星形图案（替代图片）
        cardDiv.appendChild(createStarSVG());

        stackContainer.appendChild(cardDiv);
    });

    console.log('[牌堆页] 螺旋牌堆已创建');
}

/**
 * 散牌动画 - 牌依次飞出形成环形
 */
function scatterCards() {
    if (state.cardsScattered) return;

    state.cardsScattered = true;
    console.log('[牌堆页] 开始散牌动画');

    const stackContainer = elements.cardStack;
    const stackCards = stackContainer.querySelectorAll('.card-stack-item');

    // 隐藏牌堆页的提示
    const hint = document.querySelector('.stack-hint');
    if (hint) hint.style.opacity = '0';

    // 每张牌依次飞出
    stackCards.forEach((card, index) => {
        setTimeout(() => {
            // 散牌动画：向四周散开
            const scatterAngle = (index / CONFIG.cardCount) * Math.PI * 2;
            const scatterDistance = 300 + Math.random() * 100;
            const scatterX = Math.cos(scatterAngle) * scatterDistance;
            const scatterY = Math.sin(scatterAngle) * scatterDistance;

            card.style.setProperty('--scatter-x', scatterX + 'px');
            card.style.setProperty('--scatter-y', scatterY + 'px');
            card.classList.add('scattering');
        }, index * CONFIG.scatterDelay);
    });

    // 散牌完成后切换到选牌页
    setTimeout(() => {
        transitionToSelectionPage();
    }, CONFIG.cardCount * CONFIG.scatterDelay + 600);
}

/**
 * 从牌堆页过渡到选牌页
 */
function transitionToSelectionPage() {
    console.log('[牌堆页] 过渡到选牌页');

    // 设置选牌状态
    state.stackPhase = 'selecting';

    // 隐藏牌堆页 - 需要移除 active 类
    elements.stackPage.classList.remove('active');
    elements.stackPage.classList.add('hidden');
    state.stackPageActive = false;

    // 显示选牌页
    elements.selectionPage.classList.remove('hidden');
    elements.selectionPage.classList.add('active');

    // 切换手势模块到选牌页元素
    if (window.gestureModule && window.gestureModule.switchToSelectionPage) {
        window.gestureModule.switchToSelectionPage();
    }

    // 创建环形卡牌（带有飞入动画）
    createCardRingFromStack();

    // 初始化选牌页的控制功能
    initEnergyRingCanvas();
    initControlButtons();
    initParticleCanvas();

    console.log('[选牌页] 已激活，stackPhase:', state.stackPhase);
}

/**
 * 创建环形卡牌（从牌堆飞入动画）
 */
function createCardRingFromStack() {
    elements.cardRing.innerHTML = '';

    const angleStep = 360 / CONFIG.cardCount;

    state.ringCards.forEach((card, index) => {
        const angle = index * angleStep;
        const cardElement = createCardElement(card, index, angle);

        elements.cardRing.appendChild(cardElement);
    });

    // 立即设置初始位置（无过渡动画）
    updateCardPositions();

    // 短暂延迟后添加过渡类，让后续手势旋转有动画效果
    setTimeout(() => {
        const cards = elements.cardRing.querySelectorAll('.tarot-card');
        cards.forEach(card => card.classList.add('ready'));
    }, 100);

    console.log('[选牌页] 环形卡牌已创建，共', CONFIG.cardCount, '张');
}

/**
 * 更新画圈进度显示
 */
function updateCircleProgress(progress) {
    state.circleProgress = progress;

    if (elements.circleProgress && elements.progressText) {
        elements.circleProgress.classList.add('active');
        elements.progressText.textContent = Math.round(progress * 100) + '%';

        // 更新进度环样式
        const ring = elements.circleProgress.querySelector('.progress-ring');
        if (ring) {
            ring.style.borderTopColor = `rgba(212, 175, 55, ${progress})`;
        }
    }
}

/**
 * 画圈完成触发散牌
 */
function triggerCircleComplete() {
    if (state.circleComplete) return;

    state.circleComplete = true;
    console.log('[牌堆页] 画圈完成，触发散牌');

    // 显示进度100%
    updateCircleProgress(1);

    // 开始散牌
    setTimeout(() => {
        scatterCards();
    }, 500);
}

// ==================== 窗口调整处理 ====================
window.addEventListener('resize', () => {
    if (elements.energyRingCanvas) {
        elements.energyRingCanvas.width = window.innerWidth;
        elements.energyRingCanvas.height = window.innerHeight;
    }
    if (elements.introCanvas) {
        elements.introCanvas.width = window.innerWidth;
        elements.introCanvas.height = window.innerHeight;
    }
    if (elements.transitionCanvas) {
        elements.transitionCanvas.width = window.innerWidth;
        elements.transitionCanvas.height = window.innerHeight;
    }
});
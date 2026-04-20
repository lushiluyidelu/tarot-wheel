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
 * 塔罗牌3D命运之轮 - 手势识别模块
 * 使用MediaPipe Hands实现手势控制：
 * - 手掌左右移动：控制卡牌环旋转
 * - 五指张开 + 保持：触发选牌（类似长按效果）
 * - 握拳：取消选牌操作
 */

// ==================== 手势模块状态 ====================
const gestureState = {
    enabled: false,             // 手势模式是否启用
    hands: null,                // MediaPipe Hands实例
    camera: null,               // 摄像头实例
    videoElement: null,         // 视频元素
    canvasElement: null,        // 绘制画布
    canvasCtx: null,            // 画布上下文
    indicatorElement: null,     // 手势指示器

    // 手势追踪状态
    lastHandX: null,            // 上一次手掌X位置
    handVelocity: 0,            // 手掌移动速度
    isHandOpen: false,          // 手掌是否张开
    openHandStartTime: null,    // 张开手掌开始时间
    openHandDuration: 0,        // 张开手掌持续时间
    gestureHoldTime: 1400,      // 选牌触发时间（毫秒）

    // 冷却时间：选牌后需要等待才能再次选牌
    cooldownTime: 1000,         // 冷却时间（毫秒）
    lastSelectionTime: 0,       // 上次选牌时间

    // 平滑处理
    smoothingFactor: 0.3,       // 位置平滑系数
    smoothedHandX: null,        // 平滑后的手掌X位置

    // 画圈检测状态
    circleTrailPoints: [],      // 画圈轨迹点
    circleTrailCanvas: null,    // 轨迹绘制画布
    circleTrailCtx: null,       // 轨迹画布上下文
    circleDetectionEnabled: false, // 画圈检测是否启用
    circleProgress: 0,          // 画圈进度
    circleStartTime: null,      // 画圈开始时间
    lastCirclePoint: null,      // 上一个轨迹点

    // 当前使用的页面模式
    currentPage: 'stack'        // 'stack' 或 'selection'
};

// ==================== 牌堆紧凑度控制参数 ====================
const PALM_SIZE_CONFIG = {
    min: 0.15,                  // 手远离时的手掌大小（散开状态）
    max: 0.35,                  // 手靠近时的手掌大小（聚拢状态）
    default: 0.25               // 默认值（中间状态）
};

// ==================== 手势类型定义 ====================
const GESTURE_TYPES = {
    NONE: 'none',
    OPEN_HAND: 'open_hand',     // 五指张开 - 用于选牌
    CLOSED_HAND: 'closed_hand', // 握拳 - 取消选牌
    MOVING: 'moving',           // 手掌移动 - 控制旋转
};

// ==================== 手指连接关系定义 ====================
const FINGER_CONNECTIONS = [
    [0, 1], [1, 2], [2, 3], [3, 4],           // 拇指
    [0, 5], [5, 6], [6, 7], [7, 8],           // 食指
    [0, 9], [9, 10], [10, 11], [11, 12],      // 中指
    [0, 13], [13, 14], [14, 15], [15, 16],    // 无名指
    [0, 17], [17, 18], [18, 19], [19, 20],    // 小指
    [5, 9], [9, 13], [13, 17]                 // 手掌连接
];

// ==================== DOM元素引用 ====================
let gestureElements = {};

// ==================== 初始化 ====================
/**
 * 初始化手势识别模块
 */
function initGestureModule() {
    gestureElements = {
        // 全局摄像头容器（跨页面共用）
        container: document.getElementById('global-camera-container'),
        video: document.getElementById('global-camera-video'),
        canvas: document.getElementById('global-gesture-canvas'),
        indicator: document.getElementById('global-gesture-indicator'),
        toggleBtn: document.getElementById('gesture-toggle')
    };

    // 初始化画布上下文
    gestureState.canvasElement = gestureElements.canvas;
    gestureState.canvasCtx = gestureElements.canvas.getContext('2d');

    // 初始化画圈轨迹画布
    gestureState.circleTrailCanvas = document.getElementById('circle-trail-canvas');
    if (gestureState.circleTrailCanvas) {
        gestureState.circleTrailCanvas.width = window.innerWidth;
        gestureState.circleTrailCanvas.height = window.innerHeight;
        gestureState.circleTrailCtx = gestureState.circleTrailCanvas.getContext('2d');
    }

    // 设置按钮事件
    if (gestureElements.toggleBtn) {
        gestureElements.toggleBtn.addEventListener('click', toggleGestureMode);
    }

    // 窗口大小调整
    window.addEventListener('resize', () => {
        if (gestureState.circleTrailCanvas) {
            gestureState.circleTrailCanvas.width = window.innerWidth;
            gestureState.circleTrailCanvas.height = window.innerHeight;
        }
    });

    console.log('[手势模块] 初始化完成');
}

/**
 * 为牌堆页启动手势模式（使用全局摄像头）
 */
async function enableGestureForStackPage() {
    console.log('[牌堆页] 启动手势模式');
    gestureState.currentPage = 'stack';

    try {
        await enableGestureMode();
    } catch (error) {
        console.error('牌堆页手势启动失败:', error);
        if (gestureElements.indicator) {
            gestureElements.indicator.textContent = '摄像头启动失败: ' + error.message;
        }
    }
}

/**
 * 切换到选牌页模式（摄像头继续工作）
 */
function switchToSelectionPageElements() {
    console.log('[选牌页] 切换手势模式');
    gestureState.currentPage = 'selection';
    gestureState.circleTrailPoints = [];
    clearCircleTrail();

    // 更新提示
    if (gestureElements.indicator) {
        gestureElements.indicator.textContent = '握拳移动控制旋转';
    }
}

/**
 * 切换手势模式
 */
async function toggleGestureMode() {
    if (gestureState.enabled) {
        // 关闭手势模式
        disableGestureMode();
        gestureElements.toggleBtn.classList.remove('active');
    } else {
        // 开启手势模式
        try {
            updateGestureIndicator('正在初始化...');
            await enableGestureMode();
            gestureElements.toggleBtn.classList.add('active');
        } catch (error) {
            console.error('无法启用手势模式:', error);
            showGestureError('无法访问摄像头: ' + error.message);
        }
    }
}

/**
 * 启用手势模式
 */
async function enableGestureMode() {
    gestureState.enabled = true;
    gestureElements.container.classList.remove('hidden');
    updateGestureIndicator('正在加载模型...');

    // 初始化MediaPipe Hands
    await initMediaPipeHands();

    // 启动摄像头
    await startCamera();
}

/**
 * 禁用手势模式
 */
function disableGestureMode() {
    gestureState.enabled = false;
    gestureElements.container.classList.add('hidden');

    // 停止摄像头
    if (gestureState.camera) {
        gestureState.camera.stop();
        gestureState.camera = null;
    }

    // 停止视频流
    if (gestureState.videoElement && gestureState.videoElement.srcObject) {
        const tracks = gestureState.videoElement.srcObject.getTracks();
        tracks.forEach(track => track.stop());
        gestureState.videoElement.srcObject = null;
    }

    // 重置状态
    gestureState.lastHandX = null;
    gestureState.smoothedHandX = null;
    gestureState.isHandOpen = false;
    gestureState.openHandStartTime = null;

    updateGestureIndicator('手势模式已关闭');
}

// ==================== MediaPipe Hands 初始化 ====================
/**
 * 初始化MediaPipe Hands
 */
async function initMediaPipeHands() {
    // 检查MediaPipe Hands是否已加载
    if (typeof Hands === 'undefined') {
        throw new Error('MediaPipe Hands库未加载，请检查网络连接');
    }

    gestureState.hands = new Hands({
        locateFile: (file) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/${file}`;
        }
    });

    // 设置检测参数
    gestureState.hands.setOptions({
        maxNumHands: 1,              // 只检测一只手
        modelComplexity: 1,         // 模型复杂度（0-1）
        minDetectionConfidence: 0.6, // 最小检测置信度
        minTrackingConfidence: 0.6   // 最小追踪置信度
    });

    // 设置结果回调
    gestureState.hands.onResults(onHandsResults);

    console.log('MediaPipe Hands已初始化');
}

/**
 * 启动摄像头
 */
async function startCamera() {
    gestureState.videoElement = gestureElements.video;
    gestureState.canvasElement = gestureElements.canvas;
    gestureState.canvasCtx = gestureElements.canvas.getContext('2d');

    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            video: {
                width: { ideal: 320 },
                height: { ideal: 240 },
                facingMode: 'user'  // 使用前置摄像头
            }
        });

        gestureState.videoElement.srcObject = stream;

        // 等待视频加载
        await new Promise((resolve, reject) => {
            gestureState.videoElement.onloadedmetadata = () => {
                resolve();
            };
            gestureState.videoElement.onerror = (e) => {
                reject(e);
            };
            // 添加超时
            setTimeout(() => {
                if (gestureState.videoElement.readyState >= 1) {
                    resolve();
                }
            }, 2000);
        });

        // 等待视频数据准备好
        await gestureState.videoElement.play();

        // 设置画布尺寸
        gestureState.canvasElement.width = gestureState.videoElement.videoWidth || 320;
        gestureState.canvasElement.height = gestureState.videoElement.videoHeight || 240;

        updateGestureIndicator('摄像头已启动，请伸出手掌');

        // 开始持续发送帧给MediaPipe
        startFrameLoop();

    } catch (error) {
        console.error('摄像头启动失败:', error);
        throw error;
    }
}

/**
 * 开始帧处理循环
 */
function startFrameLoop() {
    const processFrame = async () => {
        if (!gestureState.enabled) {
            return;
        }

        if (gestureState.hands && gestureState.videoElement && gestureState.videoElement.readyState >= 2) {
            try {
                await gestureState.hands.send({ image: gestureState.videoElement });
            } catch (e) {
                // 静默处理错误，避免日志过多
            }
        }

        requestAnimationFrame(processFrame);
    };

    console.log('手势识别已启动');
    requestAnimationFrame(processFrame);
}

// ==================== 手势检测结果处理 ====================
/**
 * 处理MediaPipe Hands检测结果
 */
function onHandsResults(results) {
    // 清空画布
    gestureState.canvasCtx.save();
    gestureState.canvasCtx.clearRect(
        0, 0,
        gestureState.canvasElement.width,
        gestureState.canvasElement.height
    );

    // 绘制手势连接线和关键点
    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        const landmarks = results.multiHandLandmarks[0];

        // 绘制手势骨架
        drawHandSkeleton(landmarks);

        // 分析手势
        analyzeGesture(landmarks);
    } else {
        // 未检测到手
        handleNoHandDetected();
    }

    gestureState.canvasCtx.restore();
}

/**
 * 绘制手势骨架（自定义实现）
 */
function drawHandSkeleton(landmarks) {
    const ctx = gestureState.canvasCtx;
    const width = gestureState.canvasElement.width;
    const height = gestureState.canvasElement.height;

    // 绘制连接线
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 2;

    FINGER_CONNECTIONS.forEach(([start, end]) => {
        const startPoint = landmarks[start];
        const endPoint = landmarks[end];

        ctx.beginPath();
        ctx.moveTo(startPoint.x * width, startPoint.y * height);
        ctx.lineTo(endPoint.x * width, endPoint.y * height);
        ctx.stroke();
    });

    // 绘制关键点
    ctx.fillStyle = '#f4e4a6';

    landmarks.forEach((point, index) => {
        // 指尖点更大
        const isTip = [4, 8, 12, 16, 20].includes(index);
        const radius = isTip ? 5 : 3;

        ctx.beginPath();
        ctx.arc(point.x * width, point.y * height, radius, 0, 2 * Math.PI);
        ctx.fill();
    });
}

/**
 * 分析手势
 */
function analyzeGesture(landmarks) {
    // 计算手掌中心位置（使用手腕和中指根部）
    const wrist = landmarks[0];
    const middleMcp = landmarks[9];

    // 手掌中心点
    const palmCenterX = (wrist.x + middleMcp.x) / 2;
    const palmCenterY = (wrist.y + middleMcp.y) / 2;

    // 获取食指指尖位置（用于画圈）
    const indexTip = landmarks[8];

    // 检查是否在牌堆页（需要画圈检测）
    const tarotState = window.tarotState;
    if (tarotState && tarotState.stackPageActive && !tarotState.cardsScattered) {
        // 牌堆页：检测画圈手势 + 紧凑度控制

        // 先检测手掌是否张开（用于紧凑度控制）
        const isOpenForTightness = detectOpenHand(landmarks);

        if (isOpenForTightness) {
            // 张开手掌：计算紧凑度
            const palmSize = calculatePalmSize(landmarks);
            const tightness = calculateTightness(palmSize);

            console.log('[牌堆紧凑度] palmSize:', palmSize.toFixed(3), 'tightness:', tightness.toFixed(2));

            // 调用更新函数
            if (window.updateStackTightness) {
                window.updateStackTightness(tightness);
            }
        }

        // 画圈检测继续进行（不影响紧凑度）
        detectCircleGesture(indexTip);
        return;
    }

    // 选牌页：正常手势控制
    // 先检测手指张开/握拳状态
    const isOpen = detectOpenHand(landmarks);
    const gestureType = isOpen ? GESTURE_TYPES.OPEN_HAND : GESTURE_TYPES.CLOSED_HAND;

    // 计算手掌移动（用于控制旋转）
    if (gestureState.lastHandX !== null && !isOpen) {
        const deltaX = palmCenterX - gestureState.lastHandX;

        // 降低灵敏度系数，让旋转更平滑（原150改为80）
        const velocity = -deltaX * 80;

        // 触发阈值
        if (Math.abs(deltaX) > 0.002) {
            handleGestureMove(velocity);
        }
    }
    // 每次都更新lastHandX
    gestureState.lastHandX = palmCenterX;

    // 处理手势状态变化
    handleGestureStateChange(gestureType, landmarks);
}

/**
 * 检测手掌是否张开（五指张开）
 * 使用指尖到手掌中心的距离来判断
 */
function detectOpenHand(landmarks) {
    // 手掌中心（使用手腕和中指根部的平均值）
    const wrist = landmarks[0];
    const middleMcp = landmarks[9];
    const palmCenterY = (wrist.y + middleMcp.y) / 2;
    const palmCenterX = (wrist.x + middleMcp.x) / 2;

    // 各手指指尖
    const fingerTips = [4, 8, 12, 16, 20];

    let extendedCount = 0;

    // 计算每个指尖到手掌中心的距离
    for (let i = 0; i < 5; i++) {
        const tip = landmarks[fingerTips[i]];

        // 计算指尖到手掌中心的距离
        const distX = Math.abs(tip.x - palmCenterX);
        const distY = palmCenterY - tip.y; // y值越小（越靠上）距离越大

        // 对于拇指，主要看水平距离
        if (i === 0) {
            // 拇指伸展时，水平距离应该较大
            if (distX > 0.15) {
                extendedCount++;
            }
        } else {
            // 其他手指：指尖必须在手掌中心之上（y值更小）
            // 且距离要足够大才算伸展
            // 握拳时指尖会弯曲向下，y值会变大（超过手掌中心）
            if (distY > 0.1 && tip.y < palmCenterY) {
                extendedCount++;
            }
        }
    }

    // 放宽检测条件：只需3根手指伸展即可触发紧凑度控制
    // 这样用户张开手掌时更容易触发聚拢效果
    return extendedCount >= 3;
}

/**
 * 处理手势状态变化
 */
function handleGestureStateChange(gestureType, landmarks) {
    const now = Date.now();

    // 检查是否在冷却期内
    const inCooldown = (now - gestureState.lastSelectionTime) < gestureState.cooldownTime;

    if (gestureType === GESTURE_TYPES.OPEN_HAND) {
        // 如果在冷却期内，不处理张开手势
        if (inCooldown) {
            updateGestureIndicator('冷却中...请握拳后再次张开');
            return;
        }

        if (!gestureState.isHandOpen) {
            // 从其他状态变为张开手掌
            gestureState.isHandOpen = true;
            gestureState.openHandStartTime = now;
            gestureState.openHandDuration = 0;
            updateGestureIndicator('张开手掌 - 保持以选牌', true);
        } else {
            // 持续张开手掌
            if (gestureState.openHandStartTime) {
                gestureState.openHandDuration = now - gestureState.openHandStartTime;

                // 显示进度
                const progress = Math.min(gestureState.openHandDuration / gestureState.gestureHoldTime, 1);
                const percent = Math.round(progress * 100);

                updateGestureIndicator(`选牌进度: ${percent}%`, true);

                // 达到触发时间
                if (gestureState.openHandDuration >= gestureState.gestureHoldTime) {
                    // 触发选牌
                    triggerGestureSelection();
                    // 记录选牌时间，开始冷却
                    gestureState.lastSelectionTime = now;
                    // 重置状态
                    gestureState.isHandOpen = false;
                    gestureState.openHandStartTime = null;
                    gestureState.openHandDuration = 0;
                    gestureState.lastHandX = null;
                }
            }
        }
    } else {
        if (gestureState.isHandOpen) {
            // 从张开变为握拳
            gestureState.isHandOpen = false;
            gestureState.openHandStartTime = null;
            gestureState.openHandDuration = 0;
            updateGestureIndicator('握拳 - 移动控制旋转');
        } else if (!inCooldown) {
            // 正常移动状态
            updateGestureIndicator('移动手掌控制旋转');
        }
    }
}

/**
 * 未检测到手时的处理
 */
function handleNoHandDetected() {
    gestureState.lastHandX = null;
    gestureState.smoothedHandX = null;
    gestureState.isHandOpen = false;
    gestureState.openHandStartTime = null;
    gestureState.openHandDuration = 0;

    // 触发惯性动画
    if (Math.abs(gestureVelocity) > 0.5) {
        startGestureInertia();
    }

    // 重置画圈状态（仅在牌堆页）
    if (gestureState.circleTrailPoints.length > 0 && gestureState.currentPage === 'stack') {
        gestureState.circleTrailPoints = [];
        clearCircleTrail();
    }

    updateGestureIndicator('等待手势...');
}

// ==================== 画圈手势检测 ====================
/**
 * 检测画圈手势
 */
function detectCircleGesture(indexTip) {
    const canvas = gestureState.circleTrailCanvas;
    const ctx = gestureState.circleTrailCtx;

    if (!canvas || !ctx) return;

    // 转换为屏幕坐标（镜像翻转）
    const screenX = (1 - indexTip.x) * canvas.width;
    const screenY = indexTip.y * canvas.height;

    // 记录轨迹点
    const point = { x: screenX, y: screenY, time: Date.now() };

    // 检查与上一个点的距离，过滤掉过近的点
    if (gestureState.lastCirclePoint) {
        const dist = Math.sqrt(
            Math.pow(point.x - gestureState.lastCirclePoint.x, 2) +
            Math.pow(point.y - gestureState.lastCirclePoint.y, 2)
        );

        // 只记录移动足够距离的点（至少10px）
        if (dist < 10) {
            return;
        }
    }

    gestureState.circleTrailPoints.push(point);
    gestureState.lastCirclePoint = point;

    // 限制轨迹点数量（保留最近50个点）
    if (gestureState.circleTrailPoints.length > 50) {
        gestureState.circleTrailPoints.shift();
    }

    // 绘制轨迹
    drawCircleTrail();

    // 检测是否形成完整的圆
    const circleProgress = calculateCircleProgress();

    // 更新进度显示
    if (window.updateCircleProgress) {
        window.updateCircleProgress(circleProgress);
    }

    // 如果画圈完成（进度>0.7），触发散牌
    if (circleProgress > 0.7 && window.tarotState && !window.tarotState.circleComplete) {
        console.log('[画圈检测] 画圈完成，进度:', circleProgress);
        if (window.triggerCircleComplete) {
            window.triggerCircleComplete();
        }
    }
}

/**
 * 绘制画圈轨迹
 */
function drawCircleTrail() {
    const ctx = gestureState.circleTrailCtx;
    const canvas = gestureState.circleTrailCanvas;

    if (!ctx || !canvas) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const points = gestureState.circleTrailPoints;

    if (points.length < 2) return;

    // 绘制轨迹线
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);

    for (let i = 1; i < points.length; i++) {
        const point = points[i];
        ctx.lineTo(point.x, point.y);
    }

    // 渐变金色轨迹
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.8)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();

    // 绘制轨迹上的发光点
    points.forEach((point, index) => {
        const alpha = 0.3 + (index / points.length) * 0.7;
        const size = 3 + (index / points.length) * 5;

        ctx.beginPath();
        ctx.arc(point.x, point.y, size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(212, 175, 55, ${alpha})`;
        ctx.fill();
    });

    // 如果轨迹接近闭合，绘制一个中心光环
    const circleProgress = calculateCircleProgress();
    if (circleProgress > 0.5) {
        const center = getEstimatedCircleCenter();
        if (center) {
            const radius = getEstimatedCircleRadius();

            ctx.beginPath();
            ctx.arc(center.x, center.y, radius, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(212, 175, 55, ${circleProgress * 0.5})`;
            ctx.lineWidth = 2;
            ctx.stroke();
        }
    }
}

/**
 * 清除画圈轨迹
 */
function clearCircleTrail() {
    const ctx = gestureState.circleTrailCtx;
    const canvas = gestureState.circleTrailCanvas;

    if (ctx && canvas) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
}

/**
 * 计算画圈进度（基于轨迹的闭合度和圆度）
 * 简化版：重点检查闭合度和轨迹长度
 */
function calculateCircleProgress() {
    const points = gestureState.circleTrailPoints;

    if (points.length < 15) {
        console.log('[画圈] 轨迹点不足:', points.length);
        return 0;
    }

    // 计算起点和终点之间的距离（闭合度）
    const startPoint = points[0];
    const endPoint = points[points.length - 1];
    const closeDistance = Math.sqrt(
        Math.pow(endPoint.x - startPoint.x, 2) +
        Math.pow(endPoint.y - startPoint.y, 2)
    );

    // 计算轨迹的总长度
    let totalLength = 0;
    for (let i = 1; i < points.length; i++) {
        totalLength += Math.sqrt(
            Math.pow(points[i].x - points[i-1].x, 2) +
            Math.pow(points[i].y - points[i-1].y, 2)
        );
    }

    // 获取轨迹中心
    const center = getEstimatedCircleCenter();
    if (!center) return 0;

    // 计算平均半径（从中心到各点的平均距离）
    const distances = points.map(p =>
        Math.sqrt(Math.pow(p.x - center.x, 2) + Math.pow(p.y - center.y, 2))
    );
    const avgRadius = distances.reduce((a, b) => a + b, 0) / distances.length;

    // 闭合度：起点终点距离应该小于平均半径的1.5倍
    const closeness = Math.max(0, 1 - closeDistance / (avgRadius * 1.5));

    // 轨迹长度检查：至少画了半圈以上（轨迹长度 > π * avgRadius）
    const lengthRatio = Math.min(1, totalLength / (Math.PI * avgRadius * 2));
    const lengthProgress = lengthRatio > 0.5 ? 1 : lengthRatio * 2;

    // 综合进度 = 闭合度 * 长度进度
    const progress = closeness * lengthProgress;

    console.log('[画圈] 轨迹点:', points.length, '长度:', totalLength, '闭合距离:', closeDistance, '平均半径:', avgRadius, '闭合度:', closeness, '进度:', progress);

    return progress;
}

/**
 * 估算圆的中心点
 */
function getEstimatedCircleCenter() {
    const points = gestureState.circleTrailPoints;

    if (points.length < 10) return null;

    // 使用所有点的平均值作为中心
    const avgX = points.reduce((a, p) => a + p.x, 0) / points.length;
    const avgY = points.reduce((a, p) => a + p.y, 0) / points.length;

    return { x: avgX, y: avgY };
}

/**
 * 估算圆的半径
 */
function getEstimatedCircleRadius() {
    const points = gestureState.circleTrailPoints;
    const center = getEstimatedCircleCenter();

    if (!center || points.length < 10) return 100;

    // 计算所有点到中心的平均距离
    const distances = points.map(p =>
        Math.sqrt(Math.pow(p.x - center.x, 2) + Math.pow(p.y - center.y, 2))
    );

    return distances.reduce((a, b) => a + b, 0) / distances.length;
}

// ==================== 牌堆紧凑度计算 ====================
/**
 * 计算手掌大小（作为手与摄像头距离的近似值）
 * 使用 wrist[0] 到 middleMcp[9] 的距离
 */
function calculatePalmSize(landmarks) {
    const wrist = landmarks[0];
    const middleMcp = landmarks[9];

    // 计算欧氏距离
    const distance = Math.sqrt(
        Math.pow(wrist.x - middleMcp.x, 2) +
        Math.pow(wrist.y - middleMcp.y, 2)
    );

    return distance;
}

/**
 * 将手掌大小映射到紧凑度值 (0-1)
 * palmSize 范围: 0.15 (远) ~ 0.35 (近)
 * tightness 范围: 0 (散开) ~ 1 (聚拢)
 */
function calculateTightness(palmSize) {
    const { min, max } = PALM_SIZE_CONFIG;

    // 线性映射 + clamp
    const tightness = (palmSize - min) / (max - min);

    // 限制范围 [0, 1]
    return Math.max(0, Math.min(1, tightness));
}

// ==================== 手势动作处理 ====================
// 惯性相关状态
let gestureVelocity = 0;
let inertiaAnimationId = null;
let lastGestureTime = 0;
let inertiaCheckTimer = null;

/**
 * 处理手掌移动（控制旋转）
 */
function handleGestureMove(velocity) {
    // 停止惯性动画
    if (inertiaAnimationId) {
        cancelAnimationFrame(inertiaAnimationId);
        inertiaAnimationId = null;
    }

    // 清除惯性检查定时器
    if (inertiaCheckTimer) {
        clearTimeout(inertiaCheckTimer);
        inertiaCheckTimer = null;
    }

    // 记录速度用于惯性
    gestureVelocity = velocity;
    lastGestureTime = Date.now();

    // 直接操作window.tarotState
    if (window.tarotState) {
        window.tarotState.currentRotation += velocity;

        if (window.updateCardPositions) {
            window.updateCardPositions();
        }
    }

    // 设置定时器：200ms无新移动则触发惯性
    inertiaCheckTimer = setTimeout(() => {
        startGestureInertia();
    }, 200);
}

/**
 * 启动惯性动画（手势停止后）
 */
function startGestureInertia() {
    if (Math.abs(gestureVelocity) < 1) {
        gestureVelocity = 0;
        return;
    }

    console.log('[惯性] 启动，初始速度:', gestureVelocity);

    const animate = () => {
        if (Math.abs(gestureVelocity) < 0.5) {
            gestureVelocity = 0;
            // 吸附到最近的卡牌
            if (window.snapToNearestCard) {
                window.snapToNearestCard();
            }
            console.log('[惯性] 结束，吸附');
            return;
        }

        // 惯性衰减（0.95比0.92衰减更慢，能滑更远）
        gestureVelocity *= 0.95;

        if (window.tarotState) {
            window.tarotState.currentRotation += gestureVelocity;

            if (window.updateCardPositions) {
                window.updateCardPositions();
            }
        }

        inertiaAnimationId = requestAnimationFrame(animate);
    };

    inertiaAnimationId = requestAnimationFrame(animate);
}

/**
 * 触发手势选牌
 */
function triggerGestureSelection() {
    updateGestureIndicator('正在选牌...', true);

    // 调用app.js中的选牌函数
    if (typeof window.selectFocusedCard === 'function') {
        window.selectFocusedCard();
    }

    // 短暂显示能量环 - 添加空值检查
    if (window.elements && window.elements.cardRing && typeof window.startEnergyRingAnimation === 'function') {
        const focusedCard = window.elements.cardRing.querySelector('.tarot-card.focused');
        if (focusedCard) {
            window.startEnergyRingAnimation(focusedCard);
            setTimeout(() => {
                if (typeof window.clearEnergyRing === 'function') {
                    window.clearEnergyRing();
                }
            }, 500);
        }
    }

    // 选牌完成后更新提示
    setTimeout(() => {
        if (window.tarotState && window.tarotState.selectedCards.length < 3) {
            updateGestureIndicator('继续选择下一张牌');
        } else {
            updateGestureIndicator('选牌完成！');
        }
    }, 800);
}

/**
 * 取消手势选牌
 */
function cancelGestureSelection() {
    if (typeof window.clearEnergyRing === 'function') {
        window.clearEnergyRing();
    }
}

// ==================== 辅助函数 ====================
/**
 * 更新手势指示器
 */
function updateGestureIndicator(message, active = false) {
    if (gestureElements.indicator) {
        gestureElements.indicator.textContent = message;
        gestureElements.indicator.classList.toggle('active', active);
    }
}

/**
 * 显示手势错误信息
 */
function showGestureError(message) {
    updateGestureIndicator(message);
    gestureElements.toggleBtn.classList.remove('active');
}

// ==================== 页面加载后初始化 ====================
document.addEventListener('DOMContentLoaded', () => {
    // 等待其他模块加载完成后初始化手势模块
    setTimeout(() => {
        initGestureModule();
    }, 500);
});

// ==================== 导出函数供外部调用 ====================
window.gestureModule = {
    enable: enableGestureMode,
    disable: disableGestureMode,
    toggle: toggleGestureMode,
    getState: () => gestureState,
    // 画圈检测相关
    clearCircleTrail: clearCircleTrail,
    getCircleProgress: calculateCircleProgress,
    // 牌堆页专用
    enableForStackPage: enableGestureForStackPage,
    switchToSelectionPage: switchToSelectionPageElements
};
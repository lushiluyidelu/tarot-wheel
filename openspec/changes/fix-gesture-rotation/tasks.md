## 1. 全局摄像头容器

- [x] 1.1 在 index.html 创建 #global-camera-container，包含 video、canvas、indicator 元素
- [x] 1.2 删除选牌页原有的 #camera-container 元素
- [x] 1.3 更新 CSS 确保全局容器固定定位，z-index 高于页面层

## 2. 手势模块重构

- [x] 2.1 更新 gesture.js initGestureModule() 使用全局摄像头元素
- [x] 2.2 实现 enableGestureForStackPage() 函数启动手势模式
- [x] 2.3 实现 switchToSelectionPageElements() 函数切换页面模式（不改变元素引用）
- [x] 2.4 在 analyzeGesture() 中根据 currentPage 状态决定检测模式

## 3. 惯性动画实现

- [x] 3.1 在 gesture.js 添加 gestureVelocity、inertiaAnimationId 状态变量
- [x] 3.2 实现 handleGestureMove() 记录速度并设置惯性触发定时器
- [x] 3.3 实现 startGestureInertia() 使用 requestAnimationFrame 和衰减系数 0.95
- [x] 3.4 在 handleNoHandDetected() 中触发惯性动画
- [x] 3.5 灵敏度系数调整为 80，触发阈值为 0.002

## 4. CSS 过渡动画修复

- [x] 4.1 在 styles.css 添加 .tarot-card.ready 类，启用过渡动画
- [x] 4.2 修改 .tarot-card 默认样式移除 transition 属性
- [x] 4.3 在 createCardRingFromStack() 先设置位置，100ms 后添加 ready 类

## 5. 页面切换集成

- [x] 5.1 在 app.js startExperience() 调用 gestureModule.enableForStackPage()
- [x] 5.2 在 transitionToSelectionPage() 调用 gestureModule.switchToSelectionPage()
- [x] 5.3 确保 gesture.js 导出的函数名正确

## 6. 验证测试

- [x] 6.1 启动服务器测试开场动画
- [x] 6.2 测试牌堆页摄像头启动和画圈散牌
- [x] 6.3 测试选牌页手势旋转和惯性效果
- [x] 6.4 测试选牌后解读页面流程
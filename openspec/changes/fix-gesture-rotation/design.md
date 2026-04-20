## Context

当前塔罗牌3D命运之轮项目实现了牌堆页画圈散牌功能，但存在以下问题：
1. 页面切换后手势检测失效 - 摄像头元素引用丢失
2. 缺乏惯性动画 - 手势停止后卡牌立即停止，体验不流畅
3. 环形布局渲染时机问题 - CSS transition 与 JS transform 冲突

项目架构：
- `gesture.js`: MediaPipe Hands 手势检测模块
- `app.js`: 主应用逻辑、页面切换、卡牌渲染
- `styles.css`: CSS 动画和样式

## Goals / Non-Goals

**Goals:**
- 实现跨页面手势连续性（摄像头容器不随页面切换）
- 添加惯性旋转动画（手势停止后继续滑动约半圈）
- 确保环形布局正确显示并响应手势控制

**Non-Goals:**
- 不修改 MediaPipe Hands 配置参数
- 不添加新的手势类型（仅修复现有握拳移动控制）

## Decisions

### 1. 全局摄像头容器 vs 页面级摄像头容器

**决定：使用全局摄像头容器**

理由：
- 摄像头视频流是连续的，切换页面时不应中断
- MediaPipe Hands 实例初始化后持续运行
- 避免页面切换时重新请求摄像头权限

实现：
- 在 `index.html` 创建 `#global-camera-container`，置于 body 下而非页面内
- 固定定位，z-index 高于所有页面层
- `gesture.js` 始终引用全局元素，不随页面切换改变

### 2. 惯性动画实现方式

**决定：requestAnimationFrame + 衰减系数**

理由：
- CSS transition 无法实现动态惯性（需要根据手势速度计算）
- requestAnimationFrame 提供平滑动画循环

实现：
- 记录最后手势速度 `gestureVelocity`
- 手势停止 200ms 后启动惯性动画
- 衰减系数 0.95（比 0.92 滑得更远，约半圈）
- 速度低于 0.5 时停止，调用 `snapToNearestCard()` 吸附

### 3. CSS 过渡动画时机

**决定：分离初始化渲染与交互动画**

理由：
- CSS `transition` 会延迟初始位置设置
- 导致环形布局渲染时卡牌位置错乱

实现：
- 新增 `.tarot-card.ready` 类，仅在有此类时启用过渡
- `createCardRingFromStack()` 先设置位置，100ms 后添加 `ready` 类

## Risks / Trade-offs

### Risk 1: 摄像头权限丢失
→ 用户首次授权后权限保持，全局容器不改变这一行为

### Risk 2: 惯性动画帧率问题
→ requestAnimationFrame 与浏览器刷新率同步，无明显性能问题

### Risk 3: 吸附时机问题
→ 惯性停止后立即吸附，用户体验流畅

## Open Questions

- 无待解决的技术问题，可直接实施
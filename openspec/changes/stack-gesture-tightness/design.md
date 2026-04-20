## Context

当前牌堆页实现了螺旋堆叠展示和画圈散牌功能。用户通过画圈触发散牌，但缺乏手掌距离的动态反馈。

现有架构：
- `gesture.js`: MediaPipe Hands 检测，`detectCircleGesture()` 画圈检测
- `app.js`: `createCardStack()` 创建螺旋牌堆，每张牌有固定的 yOffset、xOffset、rotation
- 牌堆页手势状态通过 `gestureState.currentPage === 'stack'` 区分

## Goals / Non-Goals

**Goals:**
- 实现手掌距离检测，估算手与摄像头的相对距离
- 动态调整牌堆紧凑度：靠近聚拢、远离散开
- 仅在张开手掌时触发，握拳时不响应
- 平滑过渡动画，视觉效果自然

**Non-Goals:**
- 不修改画圈检测逻辑
- 不修改散牌触发机制
- 不在选牌页实现此功能

## Decisions

### 1. 距离检测方法

**决定：使用手掌宽度（wrist[0] 到 middleMcp[9] 的距离）**

理由：
- 这两点稳定且易于计算
- 单值计算简单，性能好
- 范围约 0.15-0.35，足够区分远近

备选方案：
- 手掌面积计算（所有手掌 landmark 组成的多边形面积）- 计算复杂
- 手指张开时的指尖最大间距 - 受手指状态影响

### 2. 紧凑度映射公式

**决定：线性映射 + clamp**

```javascript
// palmSize 范围: 0.15 (远) ~ 0.35 (近)
// tightness 范围: 0 (散开) ~ 1 (聚拢)
const tightness = clamp((palmSize - 0.15) / (0.35 - 0.15), 0, 1);
```

理由：
- 简单直观，易于调试
- 用户可通过手势幅度直观感知效果变化

### 3. 触发条件

**决定：仅张开手掌时触发**

理由：
- 握拳时用户可能正在准备画圈或做其他操作
- 避免与旋转控制冲突（握拳用于选牌页旋转）
- 张开手掌状态稳定，适合控制牌堆状态

实现：
- 在 `analyzeGesture()` 中先检测 `detectOpenHand()`
- 仅当 isOpen 为 true 时计算 palmSize 并调用聚拢函数

### 4. 平滑过渡

**决定：CSS transition 0.3s ease**

理由：
- 0.3s 是感知流畅的黄金时间
- ease 缓动函数符合物理直觉
- 无需 JavaScript 动画循环，性能好

## Risks / Trade-offs

### Risk 1: palmSize 范围因人而异
→ 设置可调参数 palmSizeMin/palmSizeMax，后续可根据用户反馈调整

### Risk 2: 张开手掌可能干扰画圈检测
→ 聚拢效果仅在牌堆页生效，画圈进度独立计算，两者互不影响

### Risk 3: 过度聚拢导致牌重叠严重
→ 设置最小牌间距约束，tightness=1 时牌高度差不低于 10px

## Open Questions

- 无待解决的技术问题，可直接实施
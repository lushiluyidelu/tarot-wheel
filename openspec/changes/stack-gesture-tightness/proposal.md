## Why

牌堆页当前只有画圈触发散牌的交互，缺乏手掌距离感知的动态反馈。用户无法通过手靠近/远离摄像头来控制牌堆的聚拢/散开状态，体验不够直观和沉浸。

## What Changes

- 新增手掌距离检测功能：通过计算手掌在画面中的占比估算手与摄像头的距离
- 实现牌堆紧凑度动态控制：手靠近时牌堆聚拢，手远离时牌堆散开
- 仅在张开手掌时触发聚拢效果，握拳时不响应（避免与旋转控制冲突）
- 新增 CSS 过渡动画确保聚拢/散开效果平滑

## Capabilities

### New Capabilities
- `palm-distance-detection`: 手掌距离检测 - 通过 MediaPipe Hands landmark 点间距计算手掌在画面中的占比，估算手与摄像头的相对距离
- `stack-tightness-control`: 牌堆紧凑度控制 - 根据手掌距离动态调整牌堆的垂直间距、螺旋半径和偏移量

### Modified Capabilities
- 无现有规范变更

## Impact

- **gesture.js**: 新增 `calculatePalmSize()` 函数，在 `analyzeGesture()` 中检测手掌张开并计算距离
- **app.js**: 新增 `updateStackTightness()` 函数，动态更新牌堆每张牌的 transform 样式
- **styles.css**: 为 `.card-stack-item` 添加过渡动画
- **index.html**: 无结构变更
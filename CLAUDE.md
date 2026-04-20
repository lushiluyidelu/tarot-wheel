# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

塔罗牌3D命运之轮 (Tarot 3D Wheel of Fortune) - An interactive web application for tarot card divination with 3D card ring visualization and gesture recognition.

## Running the Project

```bash
# Start local server
python3 -m http.server 8080

# Access at http://localhost:8080
```

No build step required - this is a pure frontend project with static HTML/CSS/JS files.

## Architecture

### Page Flow (仪式感增强版)

```
开场页 → 牌堆页(画圈激活→手势洗牌→自动展开) → 选牌页(手势选牌) → 过渡页 → 解读页
```

- **Intro Page** (`#intro-overlay`): 星辰汇聚动画，点击"开始占卜"
- **Stack Page** (`#stack-page`): 28张牌螺旋堆叠，画圈激活 → 手势洗牌(聚拢/散开) → 自动环形展开
- **Selection Page** (`#selection-page`): 3D环形布局，手势控制旋转和抓取选牌
- **Transition Page** (`#transition-overlay`): 粒子扩散神秘过渡
- **Reading Page** (`#reading-page`): 卡牌依次呈现，命运解读

### Key JavaScript Modules

| File | Purpose |
|------|---------|
| `app.js` | Main app logic: 3D ring, card stack, scatter animation, page transitions |
| `gesture.js` | MediaPipe Hands: circle detection, gesture rotation with inertia |
| `tarot-data.js` | 78 tarot card data (22 Major + 56 Minor Arcana) with interpretations |

### Global Camera Container

摄像头容器 `#global-camera-container` 置于 body 下，跨页面共用：
- 牌堆页和选牌页共用同一摄像头视频流
- 页面切换时无需重新请求摄像头权限
- `gestureState.currentPage` 标记当前页面模式

### Inter-Module Communication

`app.js` exports to `window`:
- `window.tarotState` - shared state object
- `window.elements` - DOM references
- `window.updateCardPositions`, `window.selectFocusedCard`
- `window.updateCircleProgress`, `window.triggerCircleComplete`

`gesture.js` exports via `window.gestureModule`:
- `enableForStackPage()` - 牌堆页启动手势
- `switchToSelectionPage()` - 切换到选牌页模式

### 3D Ring Implementation

- Cards arranged in CSS 3D ring using `transform-style: preserve-3d`
- `CONFIG` in `app.js`: ring radius (580px), tilt (-17°), 28 cards
- CSS `.tarot-card.ready` class enables transition after position set
- Initial position set first, then transition enabled 100ms later

### Gesture Recognition (gesture.js)

**牌堆页激活:**
- 食指画圈检测（不显示轨迹）→ 闭合后触发激活
- 检测算法: 点闭合距离 + 平均半径判断

**牌堆页洗牌:**
- **手靠近** (bounding box 大) → 牌堆聚拢 (spread=0)
- **手远离** (bounding box 小) → 牌堆散开 (spread=1)
- 洗牌进度累积，满 10 秒触发自动展开
- 每次散开触发金色粒子散射
- `shuffleLoop` 使用 lerp 平滑 (lerpK=0.18)

**牌堆页→选牌页过渡:**
- `morphStackToRing()` 直接变形动画 (1.2s)
- 卡牌从螺旋堆叠位置平滑过渡到环形布局

**选牌页:**
- **张开/握拳左右滑动** = 控制卡牌环旋转 (灵敏度 80)
- **张开手掌 + 保持1.4s** = 选中聚焦卡牌
- **惯性动画**: 手势停止后继续滑动，衰减系数 0.95，约滑半圈
- **自动吸附**: 惯性结束后吸附到最近卡牌

### State Machine

`tarotState.stackPhase` 状态流转:
```
idle → activated → shuffling → expanded → selecting
```

## Required External Resources

User must provide tarot card images:
- Back images: `images/back/back1.png` through `back7.png`
- Front images: `images/front/{card-id}.png` (78 files)

See `images/README.html` for complete naming convention. Cards display fallback text when images missing.

## Key Configuration Points

- `CONFIG` in `app.js`: ring parameters, scatter delay (200ms)
- `HAND_SIZE_CONFIG` in `app.js`: 洗牌阈值 (far=0.14, near=0.52), 目标时长 10秒, lerpK=0.18
- `gestureState.gestureHoldTime` in `gesture.js`: 1400ms
- 灵敏度系数: 80 (在 `analyzeGesture`)
- 惯性衰减: 0.95 (在 `startGestureInertia`)
- 洗牌散开幅度: rx=220px, ry=140px
- CSS variables: `--gold-primary`, `--ring-radius`, `--card-width`

## OpenSpec Workflow

项目使用 OpenSpec 进行变更管理：
- 变更目录: `openspec/changes/<change-name>/`
- 创建变更: `/opsx:propose <description>`
- 实施变更: `/opsx:apply`
- 归档变更: `/opsx:archive`

## 语言要求

- 所有对话使用中文。
- 所有文档使用中文。
- 所有代码注释使用中文。
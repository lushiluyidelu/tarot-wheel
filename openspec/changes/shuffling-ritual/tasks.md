## 1. 状态机框架

- [x] 1.1 在 app.js state 添加 stackPhase 状态：'idle' | 'activated' | 'shuffling' | 'expanded' | 'selecting'
- [x] 1.2 添加激活相关状态：shuffleCount, hasGathered, lastTightness
- [x] 1.3 添加选牌相关状态：highlightedCardIndex, grabReady, grabReadyStartTime, grabReadyCardIndex
- [x] 1.4 导出新增状态到 window.tarotState

## 2. 牌堆激活

- [x] 2.1 修改画圈检测：半径小于 150px 时触发激活而非散牌
- [x] 2.2 实现 activateStack() 函数：状态变为 activated，添加发光效果
- [x] 2.3 CSS：添加 .card-stack-item.activated 发光样式
- [x] 2.4 修改提示文字：激活后显示"开始洗牌"

## 3. 手势洗牌

- [x] 3.1 修改 gesture.js analyzeGesture()：仅在 activated/shuffling 状态响应聚拢/散开
- [x] 3.2 实现洗牌计数逻辑：紧凑度 <0.3 → >0.7 记录聚拢，>0.7 → <0.3 记录散开并计数
- [x] 3.3 洗牌满 2 次后调用 triggerExpand() 触发环形展开
- [x] 3.4 在手势检测中更新洗牌状态为 shuffling

## 4. 环形展开

- [x] 4.1 实现 triggerExpand() 函数：状态变为 expanded，触发散牌动画
- [x] 4.2 散牌动画后切换到选牌页（保持摄像头）
- [x] 4.3 修改提示文字：展开后显示"选择三张牌"

## 5. 卡牌高亮

- [x] 5.1 gesture.js：计算手掌中心对应的卡牌索引（基于屏幕位置映射）
- [x] 5.2 实现 highlightCardFromHandPosition() 函数：添加/移除高亮类
- [x] 5.3 添加 300ms 高亮切换延迟避免抖动
- [x] 5.4 CSS：添加 .tarot-card.highlighted 高亮发光样式

## 6. 抓取选牌

- [x] 6.1 张开手掌靠近高亮牌 0.5 秒后进入抓取准备状态
- [x] 6.2 抓取准备状态下握拳触发选牌
- [x] 6.3 实现 selectCardByIndex() 函数
- [x] 6.4 选牌飞出动画：从环形位置飞向卡槽
- [x] 6.5 选满 3 张后触发过渡到解读页

## 7. CSS 效果

- [x] 7.1 激活发光：牌堆整体呼吸发光动画
- [x] 7.2 高亮发光：单张牌金色边框 + 放大
- [x] 7.3 抓取准备发光：更强的发光效果
- [x] 7.4 洗牌聚拢/散开过渡动画优化

## 8. 集成测试

- [x] 8.1 测试激活流程：画圈激活牌堆
- [x] 8.2 测试洗牌流程：手靠近/远离聚拢散开，计数达 2 次展开
- [x] 8.3 测试高亮流程：手靠近牌高亮切换
- [x] 8.4 测试抓取选牌：张开手掌靠近 → 握拳选牌
- [x] 8.5 测试完整流程：洗牌 → 选牌 → 解读
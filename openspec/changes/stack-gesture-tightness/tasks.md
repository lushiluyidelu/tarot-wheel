## 1. 手掌距离检测

- [x] 1.1 在 gesture.js 添加 palmSize、palmSizeMin、palmSizeMax 状态变量
- [x] 1.2 实现 calculatePalmSize() 函数，计算 wrist[0] 到 middleMcp[9] 的距离
- [x] 1.3 实现 calculateTightness() 函数，将 palmSize 映射到 0-1 范围
- [x] 1.4 在 analyzeGesture() 中检测张开手掌时调用距离计算
- [x] 1.5 调用 window.updateStackTightness(tightness) 更新牌堆

## 2. 牌堆紧凑度控制

- [x] 2.1 在 app.js state 添加 stackTightness 状态变量（默认值 0.5）
- [x] 2.2 实现 updateStackTightness(tightness) 函数
- [x] 2.3 动态计算 yOffset: baseYOffset * (1 - tightness * 0.5)
- [x] 2.4 动态计算 xOffset: baseXOffset * (1 - tightness * 0.7)
- [x] 2.5 动态计算 rotation: baseRotation * (1 - tightness * 0.75)
- [x] 2.6 导出 updateStackTightness 到 window

## 3. CSS 过渡动画

- [x] 3.1 为 .card-stack-item 添加 transition: transform 0.3s ease
- [x] 3.2 确保 transition 不影响初始位置设置

## 4. 集成测试

- [ ] 4.1 启动服务器测试牌堆页
- [ ] 4.2 测试张开手掌靠近摄像头 → 牌堆聚拢
- [ ] 4.3 测试张开手掌远离摄像头 → 牌堆散开
- [ ] 4.4 测试握拳时牌堆不受影响
- [ ] 4.5 测试画圈触发散牌功能仍正常工作
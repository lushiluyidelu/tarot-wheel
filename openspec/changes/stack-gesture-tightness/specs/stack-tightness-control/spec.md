## ADDED Requirements

### Requirement: 牌堆紧凑度动态调整
系统 SHALL 根据紧凑度值动态调整每张牌的位置参数。

#### Scenario: 紧凑度影响牌堆高度
- **WHEN** tightness = 0 (散开)
- **THEN** 每张牌的 yOffset = -index * 3px (牌堆高度约 84px)
- **WHEN** tightness = 1 (聚拢)
- **THEN** 每张牌的 yOffset = -index * 1.5px (牌堆高度约 42px)

#### Scenario: 紧凑度影响螺旋半径
- **WHEN** tightness = 0 (散开)
- **THEN** 螺旋 xOffset 范围 = ±10px
- **WHEN** tightness = 1 (聚拢)
- **THEN** 螺旋 xOffset 范围 = ±3px

#### Scenario: 紧凑度影响旋转角度
- **WHEN** tightness = 0 (散开)
- **THEN** 螺旋 rotation 最大值 = 20deg
- **WHEN** tightness = 1 (聚拢)
- **THEN** 螺旋 rotation 最大值 = 5deg

### Requirement: 平滑过渡动画
系统 SHALL 在紧凑度变化时提供平滑的过渡效果。

#### Scenario: CSS 过渡启用
- **WHEN** 紧凑度值发生变化
- **THEN** 每张牌应用 CSS transition: transform 0.3s ease
- **AND** 视觉效果连续流畅

### Requirement: 牌堆最小间距约束
系统 SHALL 确保牌不会过度重叠。

#### Scenario: 最小高度差
- **WHEN** tightness = 1 (最大聚拢)
- **THEN** 相邻牌的高度差不低于 1.5px
- **AND** 牌堆总高度不低于 42px

### Requirement: 函数导出
系统 SHALL 导出紧凑度更新函数供手势模块调用。

#### Scenario: 导出 updateStackTightness
- **WHEN** gesture.js 检测到 palmSize 变化
- **THEN** 调用 window.updateStackTightness(tightness)
- **AND** app.js 实现该函数并导出到 window
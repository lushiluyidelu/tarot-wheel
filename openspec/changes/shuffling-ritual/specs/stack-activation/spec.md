## ADDED Requirements

### Requirement: 牌堆激活状态
系统 SHALL 在点击开始占卜后显示牌堆，牌堆初始为"未激活"状态。

#### Scenario: 初始状态
- **WHEN** 用户点击"开始占卜"进入牌堆页
- **THEN** 牌堆显示为螺旋堆叠
- **AND** 牌堆状态为 idle（未激活）
- **AND** 牌堆无发光效果

### Requirement: 画圈激活牌堆
系统 SHALL 通过画小圈激活牌堆。

#### Scenario: 激活触发
- **WHEN** 用户在牌堆页画一个完整的圆圈
- **AND** 圆圈半径小于 150px
- **AND** 画圈进度超过 0.8
- **THEN** 牌堆状态变为 activated（已激活）
- **AND** 牌堆添加发光 CSS 效果
- **AND** 提示文字变为"开始洗牌"

#### Scenario: 未激活时不响应洗牌
- **WHEN** 牌堆状态为 idle
- **THEN** 手靠近/远离不触发聚拢/散开效果

### Requirement: 激活视觉效果
系统 SHALL 为激活的牌堆添加发光效果。

#### Scenario: 激活发光
- **WHEN** 牌堆状态变为 activated
- **THEN** 每张牌添加金色光晕边框
- **AND** 牌堆整体添加呼吸发光动画
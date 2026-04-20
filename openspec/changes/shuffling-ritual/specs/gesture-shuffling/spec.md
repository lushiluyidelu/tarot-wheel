## ADDED Requirements

### Requirement: 手势洗牌触发条件
系统 SHALL 仅在洗牌阶段响应聚拢/散开手势。

#### Scenario: 洗牌阶段判断
- **WHEN** 牌堆状态为 activated 或 shuffling
- **AND** 用户张开手掌
- **THEN** 根据手距离计算紧凑度并更新牌堆
- **WHEN** 牌堆状态为 expanded 或 selecting
- **THEN** 不响应聚拢/散开手势

### Requirement: 洗牌计数
系统 SHALL 记录洗牌次数并在洗满2次后触发展开。

#### Scenario: 聚拢计数
- **WHEN** 紧凑度从 < 0.3 变为 > 0.7
- **THEN** 记录一次"聚拢"事件
- **AND** 洗牌状态变为 shuffling

#### Scenario: 散开计数
- **WHEN** 紧凑度从 > 0.7 变为 < 0.3
- **AND** 已有聚拢记录
- **THEN** 洗牌次数 +1
- **AND** 清除聚拢记录

#### Scenario: 洗牌完成触发
- **WHEN** 洗牌次数达到 2 次
- **THEN** 牌堆状态变为 expanded
- **AND** 自动触发环形展开动画
- **AND** 提示文字变为"选择三张牌"

### Requirement: 洗牌视觉效果
系统 SHALL 为洗牌添加平滑动画。

#### Scenario: 聚拢效果
- **WHEN** 紧凑度为 1.0（最大聚拢）
- **THEN** 牌堆高度压缩为 42px
- **AND** 螺旋半径减小为 3px
- **AND** 过渡动画时长 0.3s

#### Scenario: 敕开效果
- **WHEN** 紧凑度为 0.0（最大散开）
- **THEN** 牌堆高度拉伸为 84px
- **AND** 螺旋半径增大为 10px
- **AND** 过渡动画时长 0.3s
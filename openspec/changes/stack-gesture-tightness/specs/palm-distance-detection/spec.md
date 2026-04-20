## ADDED Requirements

### Requirement: 手掌距离检测
系统 SHALL 计算手掌在画面中的相对大小来估算手与摄像头的距离。

#### Scenario: 手掌大小计算
- **WHEN** MediaPipe Hands 检测到手掌 landmark
- **THEN** 计算 wrist[0] 与 middleMcp[9] 的欧氏距离作为 palmSize
- **AND** palmSize 范围约 0.15-0.35

#### Scenario: 仅张开手掌时检测距离
- **WHEN** 手掌为张开状态（detectOpenHand 返回 true）
- **THEN** 执行 palmSize 计算并触发紧凑度更新
- **WHEN** 手掌为握拳状态
- **THEN** 不计算 palmSize，不触发紧凑度更新

### Requirement: 紧凑度映射
系统 SHALL 将 palmSize 映射到紧凑度值 (0-1)。

#### Scenario: 线性映射
- **WHEN** palmSize = 0.15 (手远离)
- **THEN** tightness = 0 (散开状态)
- **WHEN** palmSize = 0.35 (手靠近)
- **THEN** tightness = 1 (聚拢状态)
- **WHEN** palmSize 在 0.15-0.35 之间
- **THEN** tightness = (palmSize - 0.15) / (0.35 - 0.15)

#### Scenario: 边界约束
- **WHEN** palmSize 小于 0.15
- **THEN** tightness = 0
- **WHEN** palmSize 大于 0.35
- **THEN** tightness = 1
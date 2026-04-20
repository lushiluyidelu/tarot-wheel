## ADDED Requirements

### Requirement: 卡牌高亮检测
系统 SHALL 在选牌阶段根据手掌位置高亮最近的卡牌。

#### Scenario: 高亮触发条件
- **WHEN** 牌堆状态为 expanded 或 selecting
- **AND** 用户张开手掌
- **THEN** 计算手掌中心对应的卡牌索引
- **AND** 最近卡牌添加高亮效果

#### Scenario: 高亮位置计算
- **WHEN** 手掌中心在屏幕中央
- **THEN** 高亮正前方的卡牌（索引 0）
- **WHEN** 手掌中心在屏幕左侧
- **THEN** 高亮左侧的卡牌（索引递增）
- **WHEN** 手掌中心在屏幕右侧
- **THEN** 高亮右侧的卡牌（索引递减）

### Requirement: 高亮视觉效果
系统 SHALL 为高亮卡牌添加发光和放大效果。

#### Scenario: 高亮样式
- **WHEN** 卡牌被高亮
- **THEN** 卡牌添加金色发光边框
- **AND** 卡牌轻微放大（scale 1.1）
- **AND** 卡牌透明度提高为 1.0
- **WHEN** 卡牌取消高亮
- **THEN** 发光效果移除
- **AND** 卡牌恢复原始大小和透明度

### Requirement: 高亮切换平滑
系统 SHALL 添加延迟避免高亮切换过于频繁。

#### Scenario: 切换延迟
- **WHEN** 手掌位置变化导致高亮目标改变
- **AND** 距离上次切换不足 300ms
- **THEN** 不立即切换高亮
- **AND** 等待延迟结束后切换
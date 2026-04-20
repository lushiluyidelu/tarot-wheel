## ADDED Requirements

### Requirement: 抓取选牌触发条件
系统 SHALL 通过握拳动作触发选牌。

#### Scenario: 抓取准备状态
- **WHEN** 牌堆状态为 expanded 或 selecting
- **AND** 用户张开手掌靠近高亮牌
- **AND** 持续时间超过 0.5 秒
- **THEN** 进入"抓取准备"状态
- **AND** 高亮牌添加更强的发光效果

#### Scenario: 抓取触发
- **WHEN** 用户处于抓取准备状态
- **AND** 用户做握拳动作
- **THEN** 触发选牌
- **AND** 该牌飞向卡槽
- **AND** 已选牌数 +1

#### Scenario: 取消抓取准备
- **WHEN** 用户处于抓取准备状态
- **AND** 用户手掌离开高亮牌区域
- **THEN** 取消抓取准备状态
- **AND** 发光效果恢复为普通高亮

### Requirement: 选牌限制
系统 SHALL 限制最多选择 3 张牌。

#### Scenario: 选牌完成
- **WHEN** 已选牌数达到 3 张
- **THEN** 禁用后续选牌
- **AND** 自动进入过渡动画
- **AND** 切换到解读页

### Requirement: 选牌飞出动画
系统 SHALL 为选出的牌添加飞出动画。

#### Scenario: 飞出效果
- **WHEN** 触发选牌
- **THEN** 高亮牌从环形位置飞向底部卡槽
- **AND** 飞行路径带有金色轨迹
- **AND** 飞行时长 0.8 秒
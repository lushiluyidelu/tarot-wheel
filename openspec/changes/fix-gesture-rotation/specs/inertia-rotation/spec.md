## ADDED Requirements

### Requirement: 手势停止后惯性动画
系统 SHALL 在手势停止后启动惯性动画，让卡牌环继续滑动。

#### Scenario: 惯性动画启动
- **WHEN** 手势移动停止超过200毫秒
- **AND** 最后手势速度绝对值大于1
- **THEN** 启动惯性动画，卡牌环继续滑动

#### Scenario: 惯性衰减
- **WHEN** 惯性动画运行中
- **THEN** 每帧速度衰减为前一帧的95%
- **AND** 约可滑动半圈（180度）

#### Scenario: 惯性停止吸附
- **WHEN** 惯性速度衰减至绝对值小于0.5
- **THEN** 停止惯性动画
- **AND** 调用吸附函数将卡牌环吸附到最近的卡牌

### Requirement: 手势灵敏度控制
系统 SHALL 使用适度的灵敏度系数响应手势移动。

#### Scenario: 灵敏度系数设置
- **WHEN** 用户握拳左右移动控制旋转
- **THEN** 使用灵敏度系数80计算旋转速度
- **AND** 触发阈值为deltaX大于0.002

### Requirement: 手势速度记录
系统 SHALL 记录每次手势移动的速度值用于后续惯性计算。

#### Scenario: 速度记录
- **WHEN** 手势移动被检测到
- **THEN** 当前速度值存储在 gestureVelocity 变量
- **AND** 清除惯性检查定时器
- **AND** 设置200ms后触发惯性的定时器
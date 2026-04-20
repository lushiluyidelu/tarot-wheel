## ADDED Requirements

### Requirement: 全局摄像头容器跨页面持续
系统 SHALL 使用全局摄像头容器，在牌堆页和选牌页之间切换时摄像头视频流不中断。

#### Scenario: 牌堆页启动摄像头
- **WHEN** 用户点击"开始占卜"进入牌堆页
- **THEN** 摄像头自动启动并显示在全局摄像头容器中

#### Scenario: 页面切换摄像头持续
- **WHEN** 牌堆页画圈完成后散牌过渡到选牌页
- **THEN** 摄像头容器持续显示，视频流不中断

#### Scenario: 选牌页手势检测工作
- **WHEN** 用户在选牌页握拳左右移动
- **THEN** 手势检测正常识别并控制卡牌环旋转

### Requirement: 手势模块状态切换
系统 SHALL 在页面切换时更新手势模块的当前页面状态，而不改变摄像头元素引用。

#### Scenario: 切换到选牌页模式
- **WHEN** 调用 switchToSelectionPage()
- **THEN** currentPage 状态变为 'selection'
- **AND** 摄像头元素引用不变
- **AND** 画圈轨迹清空

### Requirement: 画圈轨迹绘制
系统 SHALL 在牌堆页显示用户手指画圈的轨迹，轨迹使用金色线条绘制。

#### Scenario: 画圈轨迹显示
- **WHEN** 用户在牌堆页用食指画圈
- **THEN** 屏幕上显示金色轨迹线
- **AND** 轨迹点随手指移动实时更新
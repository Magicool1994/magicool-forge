# Motion Kits · Apple × Linear 级视频动效组件库

这里沉淀 **Magicool** 频道实战验证过的高质感 Remotion / React 动效组件，核心追求三个标准：

1. **去 PPT 感**：拒绝机械淡入淡出，全部采用指数/临界阻尼曲线与遮罩基线生长；
2. **零 1px 文字微抽搐**：所有文字入场落位后立即释放 `transform: undefined`，锁死整数像素网格；
3. **无多余外溢裁切**：避免在 `overflow: hidden` 内部叠加脏外发光，静止态保持锐利干净。

## 已开源组件

| 组件包 | 帧率标准 | 核心亮点 | 适用场景 |
| :--- | :--- | :--- | :--- |
| **[`cinetic-60fps-starter/`](./cinetic-60fps-starter/)** | `60fps CFR` | 机械数字滚轮 `Odometer60`、光学柔焦扫字 `BlurSweep60`、双峰高光 `GlyphSheen60`、居中重构 `KineticBuild60`、荧光扫亮 `Marker60`、发丝切裂 `SliceShift60` + 黑曜石精密卡片 `ObsidianCard` | 科技口播开场前 3 秒钩子、数据核爆页、产品发布会字幕包装 |

> 后续每期新片中的精品通用动效（如对称水晶放大镜、液态玻璃交互条、锚点寄生转场示例）都会随视频更新持续开源进本目录。

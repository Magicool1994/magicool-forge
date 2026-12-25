# Cinetic 60fps Starter Kit（EP09 同款开源底座）

> **零私有依赖**，仅依赖 `react` 与 `remotion`，直接复制两个 `.tsx` 文件即可接入任意 60fps Remotion 项目。

## 包含文件

- [`CineticKit60.tsx`](./CineticKit60.tsx)：9 个原生 60fps 丝滑文字与镜头动效原语
  - `Odometer60`：清晰机械数字滚轮（无糊脸运动模糊，落位自动锁整数）
  - `BlurSweep60`：左到右光学对焦扫字波 + 落位自动切换单层防抽搐
  - `GlyphSheen60`：双峰镜面扫光穿透文字
  - `MaskedRiseWord60`：指数遮罩基线滑升（静止态自动切换 `overflow: visible` 杜绝阴影外溢裁切）
  - `KineticBuild60`：临界阻尼多词动态居中重构 + 词位原地翻滚替换
  - `KineticSwap60`：行内无缝翻滚词槽
  - `Marker60`：左到右高光底色荧光扫亮
  - `Scramble60`：短链接/英文密文字符解码（自动跳过中文字符防乱码）
  - `SliceShift60`：1px 极细发丝分割线画面切裂
  - 曲线工具：`cAt`、`cEase`（`expoOut / expoInOut / glide`）、`logScale`、`mixColor`
- [`ObsidianCard.tsx`](./ObsidianCard.tsx)：Apple × Linear 风格阳极氧化黑曜石表面组件 + 流动顶棱扫光 + 35mm 超细胶片颗粒（去塑料平涂感）

## 极简用法示例

```tsx
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BlurSweep60, GlyphSheen60, Odometer60} from './CineticKit60';
import {ObsidianCard, OpticalFilmGrain} from './ObsidianCard';

export const Demo60fps: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: '#07080b', justifyContent: 'center', alignItems: 'center'}}>
    <ObsidianCard rimSheenPct={62} style={{width: 960, padding: '52px 60px'}}>
      <Odometer60
        value={9000}
        from={0}
        start={0}
        dur={36}
        suffix="+"
        style={{fontSize: 120, fontWeight: 800, color: '#f58b3c'}}
      />
      <div style={{marginTop: 18}}>
        <BlurSweep60
          text="丝滑 60 帧动效开场"
          at={24}
          color="#f8fafc"
          born="#f58b3c"
          sheenAt={66}
          style={{fontSize: 64, fontWeight: 700}}
        />
      </div>
    </ObsidianCard>
    <OpticalFilmGrain opacity={0.03} />
  </AbsoluteFill>
);
```

## Magicool 工程避坑 3 条铁律
1. **防 1px 文字抽搐**：文字静止后务必保证父容器无极缓缩放，且动画 `p >= 0.998` 时释放 `transform: undefined`；
2. **防方框外溢裁切**：严禁在 `overflow: hidden` 滚轮或窄容器内部放超大 `drop-shadow` / `blur`；
3. **字体克制分级**：正文/字幕用 `300 Light`、常规标题用 `700 Bold`、仅全屏视觉爆点用 `800 ExtraBold`（避免 `900 Heavy` 肥厚发闷）。

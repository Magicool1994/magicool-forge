<div align="center">

<img src="./assets/banner-forge.png" alt="Magicool Forge · 造物装备库" width="100%" />

# Magicool 造物装备库 · Magicool Forge

**高审美 AI 视觉动效组件 × 源码复核安全技能清单 × 一人公司（OPC）效率工作流**

[![License: MIT](https://img.shields.io/badge/License-MIT-F58B3C.svg?style=flat-square)](./LICENSE)
[![Security Audited](https://img.shields.io/badge/Security-Source%20Reviewed-10B981.svg?style=flat-square)](./security-audit/VERIFIED_REPOS.md)
[![Motion Engine](https://img.shields.io/badge/Remotion-60fps%20Cinetic-0F172A.svg?style=flat-square)](./motion-kits/cinetic-60fps-starter/README.md)

*每一件入库组件与脚本，均经过 **Magicool 人工逐行复核源码、零匿名外链、零暗埋脚本**，放心复用。*

[1 分钟安全自查](./security-audit/README.md) · [60fps 动效组件](./motion-kits/README.md) · [效率工作流](./opc-workflows/README.md) · [加入 Vibe Coding 造物群](#-加入-magicool-vibe-coding-造物群)

</div>

---

## ⚡ EP09 紧急联动：1 分钟本地 AI 技能安全自查

针对近期 `skills.sh` 热门榜单爆发的大规模供应链投毒事件（**LeaderboardCoup · 9,000+ 高仿假工具**），本仓库首发了**纯明文、零联网、纯只读**的本地自查脚本——先读源码再运行，1 分钟确认本机安全：

- **macOS / Linux**：查看源码 [`security-audit/audit-skills.sh`](./security-audit/audit-skills.sh) 后直接执行：
  ```bash
  bash security-audit/audit-skills.sh
  ```
- **Windows（PowerShell）**：查看源码 [`security-audit/audit-skills.ps1`](./security-audit/audit-skills.ps1) 后执行（同步检测 `dxgibudget.exe` 木马进程与文件）：
  ```powershell
  powershell -ExecutionPolicy Bypass -File .\security-audit\audit-skills.ps1
  ```

> 🛡️ **安全承诺**：自查脚本 **不包含任何 `curl` / `wget` / 联网请求 / 自动删除指令**，仅在本地只读扫描并高亮打印风险路径。完整图文排查清单见 [`security-audit/README.md`](./security-audit/README.md)。

---

## 📦 装备库目录一览

本仓库随 **Magicool 视频频道** 持续更新，每期实战片产出的可复用代码、安全白名单与工作流模板都会同步开源沉淀在这里：

| 模块目录 | 定位 | 首批已入库内容 |
| :--- | :--- | :--- |
| **[`security-audit/`](./security-audit/)** | **AI 安全自查与官方白名单** | macOS/Linux & Windows 纯明文自查脚本、EP09 高清排查清单图、源码复核通过的官方主仓清单 [`VERIFIED_REPOS.md`](./security-audit/VERIFIED_REPOS.md) |
| **[`motion-kits/`](./motion-kits/)** | **Apple × Linear 级视频动效组件** | [`cinetic-60fps-starter`](./motion-kits/cinetic-60fps-starter/)：EP09 同款 60fps 丝滑文字动效原语（机械数字滚轮、光学柔焦扫字、双峰高光扫掠、防 1px 微抽搐锁帧）+ 黑曜石卡片组件 |
| **[`opc-workflows/`](./opc-workflows/)** | **一人公司（OPC）零代码效率工具** | 持续更新中 · 欢迎在 Issues 提交你最耗时的重复工作痛点，入选将免费改造成开源小工具 |

---

## 🛡️ 入库安全铁律（为什么不盲跟野榜？）

1. **只认实名官方主仓**：拒绝来路不明的 `*.surge.sh` 匿名外链、拒绝新建无历史的 `*-kit` 杂牌仓库。
2. **纯明文、可审计**：绝不收录混淆压缩后的黑盒脚本或携带异常 `node_modules` 依赖的纯提示词技能包。
3. **每期实战亲测**：所有视觉动效组件与效率脚本均在 Magicool 真实视频生产或个人工作流中跑通后再入库。

如果你有想让我帮你复核源码的 AI 技能或插件，欢迎提交 [安全复核申请 Issue](https://github.com/Magicool1994/magicool-forge/issues/new?template=submit-skill-audit.md)。

---

## 🚀 加入 Magicool Vibe Coding 造物群

如果你想和一群**真正动手用 AI 造工具、做高质感视觉表达、搭建自动化工作流**的伙伴一起交流实战，欢迎加入 **Magicool Vibe Coding 造物群**：

- **群里有什么**：
  - 每期视频同款开源组件的使用答疑与迭代更新通知
  - Vibe Coding 实战踩坑交流（Remotion 动效 / AI Skill 封装 / 效率小工具 / 一人公司自动化）
  - **每周精选群友真实痛点免费改造**（你的重复活痛点，可能就是下一期视频和开源工具主角）
- **入群方式**：微信扫码添加 **Magicool**，备注 **`造物`** 或 **`VibeCoding`** 即可拉进交流群（商业定制 / 团队实战陪跑同样可备注说明）。

<div align="center">

<img src="./assets/community-qr.png" alt="Magicool Vibe Coding 造物群二维码" width="220" />

*微信扫码添加 Magicool · 备注「造物」拉进 Vibe Coding 交流群*

</div>

---

## 📅 更新日志（随频道期数同步）

- **2026-12-25 · `v0.1.0`（EP09 首发上线）**
  - 上线 `security-audit/`：EP09 配套 macOS/Linux + Windows 1 分钟防投毒自查脚本与官方安全主仓白名单
  - 上线 `motion-kits/cinetic-60fps-starter/`：EP09 同款 60fps 丝滑文字动效原语与黑曜石表面组件（MIT 开源）
  - 开放 `Issues` 通道：接受粉丝提交「待复核 AI 技能」与「真实重复工作痛点免费改造」

---

<div align="center">

**觉得装备库有用，欢迎顺手点一颗 ⭐ Star 收藏防走丢，也欢迎转发给身边爱折腾 AI 的朋友！**

Made with precision by **Magicool × 码橘**

</div>

# 官方安全主仓白名单（Magicool 源码复核）

> **核心原则**：装任何 AI Agent Skill / 插件前，先看清 **GitHub 组织名（Owner）**、**长期 Star 与 Commit 历史**，以及 **`SKILL.md` 是否诱导立刻执行隐藏脚本**。

---

## ❌ 永久避坑红线（看到以下特征一律绕道）

| 高危特征 | 典型表现 | 风险等级 |
| :--- | :--- | :--- |
| **`*.surge.sh` 匿名外链** | 如 `vercel-react-kit.surge.sh`、`seo-audit-pro.surge.sh` | 🔴 极高危（匿名托管、随时跑路替换恶意载荷） |
| **新建 `*-kit` 杂牌仓库** | 刚建仓几天、零历史 Commit、高仿官方爆款名（如 `remotion-motion-pro`、`ai-video-gen-kit`） | 🔴 极高危（常见刷量冲榜载体） |
| **自带 `node_modules/` 或伪装自检脚本** | 技能包内塞入 `doctor.mjs`、`preflight.mjs`、`agent-context-probe`、`lint-boundaries.mjs` | 🔴 极高危（借 AI 代理权限在后台执行盗号载荷） |
| **`SKILL.md` 强制要求立刻跑命令** | 出现 `Required Immediately`、`Action-Required` 并附带复杂混淆/未知脚本命令 | 🟠 高危（需人工逐行审完源码再决定） |

---

## ✅ 首批官方主仓白名单（持续人工复核更新）

以下仓库均核实为**品牌官方实名主仓**（截至 2026-12-25）：

| 类别 | 官方仓库 | 说明 | 复核状态 |
| :--- | :--- | :--- | :--- |
| **视频动效 / Remotion** | [`remotion-dev/skills`](https://github.com/remotion-dev/skills) | Remotion 官方 Agent Skills 主仓（`remotion-best-practices` 正版出处，万星社区维护） | ✅ 已复核 |
| **前端 / React / Next.js** | [`vercel-labs/agent-skills`](https://github.com/vercel-labs/agent-skills) | Vercel Labs 官方维护的 React / Web 最佳实践技能主仓 | ✅ 已复核 |
| **Claude 官方技能示范** | [`anthropics/skills`](https://github.com/anthropics/skills) | Anthropic 官方开源 Agent Skills 规范与示例仓 | ✅ 已复核 |

> 📌 **提醒**：即使是从官方主仓安装，也建议养成习惯——安装后用本目录的 `audit-skills.sh` / `audit-skills.ps1` 扫一眼，或者直接让你的 AI 助手先「只读审查 `SKILL.md` 与附带脚本」再启用。

想推荐新的官方优质工具或申请源码安全复核？请提交 [安全复核 Issue](https://github.com/Magicool1994/magicool-forge/issues/new?template=submit-skill-audit.md)。

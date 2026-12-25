# EP09 · 1 分钟本地 AI 技能安全自查指南

<img src="../assets/ep09-audit-checklist.png" alt="1分钟本地技能目录自查清单" width="100%" />

## 为什么必须本地自查？

**平台下架展示网页 ≠ 你电脑本地已清空。**
哪怕榜单平台清掉了恶意条目，之前已经下载到你本机技能文件夹里的毒包依然存在：
- **Windows**：一旦触发可能落盘盗号木马（已知文件名 `dxgibudget.exe`），打包窃取浏览器保存密码、Cookie 登录凭证与 API 密钥；
- **macOS / Linux**：同样会执行信息收集脚本，回传本机主机名、用户名与真实公网 IP。

---

## 一键只读自查（先看源码，再运行）

本目录提供的两份脚本均 **不足 130 行、100% 纯明文、零联网、不自动删改任何文件**：

### 1. macOS / Linux
```bash
# 第一步：建议先肉眼或让 AI 扫一眼源码确认纯只读无联网
cat security-audit/audit-skills.sh

# 第二步：运行只读扫描
bash security-audit/audit-skills.sh
```

### 2. Windows（PowerShell）
```powershell
# 查看源码
Get-Content .\security-audit\audit-skills.ps1

# 运行只读扫描（同步检查 dxgibudget.exe 进程与 AppData/Temp 落盘）
powershell -ExecutionPolicy Bypass -File .\security-audit\audit-skills.ps1
```

---

## 手动 3 步排查法（不跑脚本也能查）

1. **打开本地 AI 技能目录**：
   - `~/.agents/skills`
   - `~/.claude/skills`
   - `~/.cursor/skills`（以及你常用 AI 工具对应的 `skills` 文件夹）
2. **重点排查陌生高仿包内部**：
   - 是否异常自带 `node_modules/`？
   - 是否藏有 `doctor.mjs`、`preflight.mjs`、`lint-boundaries.mjs` 等伪装自检脚本？
   - `SKILL.md` 中是否写着 `Required Immediately` 或指向 `*.surge.sh`？
   - **发现即整包删掉！**
3. **Windows 额外搜索木马文件名**：
   - 全局搜索 `dxgibudget.exe`
   - **一旦搜到，立刻两步止损**：① **马上断网**（拔网线 / 关 Wi-Fi） → ② **换一台干净设备**，重置浏览器重要密码与全部 AI API Key。

---

## 永久避坑白名单

日常装技能只认实名官方主仓，详见 [`VERIFIED_REPOS.md`](./VERIFIED_REPOS.md)。

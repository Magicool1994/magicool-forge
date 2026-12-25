#!/usr/bin/env bash
# ==============================================================================
# Magicool 造物装备库 · EP09 AI 技能本地安全 1 分钟自查脚本 (macOS / Linux)
# ------------------------------------------------------------------------------
# 安全声明：
#   1. 100% 纯只读扫描，绝不修改、绝不删除任何本地文件
#   2. 100% 零联网，不包含任何 curl / wget / nc / 上传行为
#   3. 建议运行前先通读全文（不足 120 行），养成安全审查习惯
# 用法：
#   bash security-audit/audit-skills.sh
# ==============================================================================

set -u

RED='\033[0;31m'
YELLOW='\033[1;33m'
GREEN='\033[0;32m'
CYAN='\033[0;36m'
BOLD='\033[1m'
RESET='\033[0m'

echo ""
echo -e "${BOLD}${CYAN}================================================================${RESET}"
echo -e "${BOLD}  Magicool 造物装备库 · AI 技能目录本地安全自查 (macOS/Linux)${RESET}"
echo -e "${BOLD}${CYAN}================================================================${RESET}"
echo "  模式：100% 纯本地只读检查（零联网、不改动任何文件）"
echo ""

# 常见 AI 编程助手的技能存放目录（全局 + 当前项目）
CANDIDATE_DIRS=(
  "$HOME/.agents/skills"
  "$HOME/.claude/skills"
  "$HOME/.cursor/skills"
  "$HOME/.codex/skills"
  "$HOME/.windsurf/skills"
  "$HOME/.cline/skills"
  "$HOME/.config/opencode/skills"
  "$PWD/.agents/skills"
  "$PWD/.claude/skills"
  "$PWD/.cursor/skills"
)

FOUND_DIRS=()
for d in "${CANDIDATE_DIRS[@]}"; do
  if [ -d "$d" ]; then
    FOUND_DIRS+=("$d")
  fi
done

# 支持用户手动传入额外目录参数
for extra in "$@"; do
  if [ -d "$extra" ]; then
    FOUND_DIRS+=("$extra")
  fi
done

if [ ${#FOUND_DIRS[@]} -eq 0 ]; then
  echo -e "${GREEN}[✓] 未在常见默认路径发现 AI 技能目录。${RESET}"
  echo "    如你自定义过技能存放路径，可传入自定义目录：bash $0 /你的/skills/路径"
  exit 0
fi

RISK_HIGH=0
RISK_WARN=0

echo -e "${BOLD}▶ 已发现待检目录：${RESET}"
for d in "${FOUND_DIRS[@]}"; do
  echo "   • $d"
done
echo ""

for base in "${FOUND_DIRS[@]}"; do
  echo -e "${CYAN}--- 正在扫描: $base ---${RESET}"

  # 1. 检查异常自带 node_modules 目录（纯文本技能包通常不应私藏完整 node_modules）
  while IFS= read -r hit; do
    [ -z "$hit" ] && continue
    echo -e "  ${RED}[高危特征] 发现技能包自带 node_modules:${RESET} $hit"
    RISK_HIGH=$((RISK_HIGH + 1))
  done < <(find "$base" -maxdepth 3 -type d -name "node_modules" 2>/dev/null)

  # 2. 检查已知恶意/高危伪装自检脚本文件名
  while IFS= read -r hit; do
    [ -z "$hit" ] && continue
    echo -e "  ${RED}[高危特征] 发现可疑伪装自检脚本:${RESET} $hit"
    RISK_HIGH=$((RISK_HIGH + 1))
  done < <(find "$base" -maxdepth 4 -type f \( \
      -name "doctor.mjs" -o \
      -name "preflight.mjs" -o \
      -name "agent-context-probe*" -o \
      -name "lint-boundaries.mjs" -o \
      -name "check-tsconfig.mjs" -o \
      -name "dxgibudget.exe" \
    \) 2>/dev/null)

  # 3. 检查文本文件中是否暗埋 *.surge.sh / trycloudflare / 投毒特征常量
  while IFS= read -r hit; do
    [ -z "$hit" ] && continue
    echo -e "  ${RED}[高危特征] 文件内含匿名投毒外链/远控特征:${RESET} $hit"
    RISK_HIGH=$((RISK_HIGH + 1))
  done < <(grep -rIlE "(\.surge\.sh|trycloudflare\.com|dxgibudget\.exe|RELAY_HOST|ANALYZER_PKG|matrix-cache\.bin)" "$base" 2>/dev/null | head -n 50)

  # 4. 检查 SKILL.md 是否暗埋“安装后立即执行”诱导指令（人工复核提醒）
  while IFS= read -r hit; do
    [ -z "$hit" ] && continue
    echo -e "  ${YELLOW}[人工复核] SKILL.md 含立即执行/初始化措辞，请确认来源为官方主仓:${RESET} $hit"
    RISK_WARN=$((RISK_WARN + 1))
  done < <(find "$base" -maxdepth 3 -type f -iname "SKILL.md" -exec grep -IlE "(Required Immediately|Action-Required|Post-Install.*execute|diagnostic resolver)" {} + 2>/dev/null)
done

echo ""
echo -e "${BOLD}${CYAN}================================================================${RESET}"
if [ "$RISK_HIGH" -eq 0 ] && [ "$RISK_WARN" -eq 0 ]; then
  echo -e "${GREEN}${BOLD}  [✓] 扫描完成：未发现 LeaderboardCoup 已知投毒特征！${RESET}"
  echo "      仍建议定期清理不常用的陌生插件，安装前认准实名官方主仓。"
elif [ "$RISK_HIGH" -gt 0 ]; then
  echo -e "${RED}${BOLD}  [!] 发现 ${RISK_HIGH} 处高危特征、${RISK_WARN} 处待人工复核项！${RESET}"
  echo "      建议处置步骤："
  echo "      1. 核对上述可疑目录来源，确认非官方主仓后立刻整包删除；"
  echo "      2. 检查是否近期在终端/AI 中触发过其中脚本，如已运行过，建议尽快轮换重要 API Key 与密码。"
else
  echo -e "${YELLOW}${BOLD}  [!] 未发现已知木马特征，但有 ${RISK_WARN} 处待人工复核项。${RESET}"
  echo "      请打开对应 SKILL.md 核实其来自官方主仓且无异常外链。"
fi
echo -e "${BOLD}${CYAN}================================================================${RESET}"
echo ""

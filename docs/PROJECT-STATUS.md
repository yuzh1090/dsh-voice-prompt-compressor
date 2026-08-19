# 项目状态记录 — dsh-voice-prompt-compressor

> 更新时间：2026-08-19（本文件随项目进展更新）

## 项目概要

| 项 | 值 |
|---|---|
| 名称 | `dsh-voice-prompt-compressor`（cordis 插件名 / skill 名：`voice-prompt-compressor`） |
| 仓库 | https://github.com/yuzh1090/dsh-voice-prompt-compressor（`main`，SSH 推送） |
| 本地目录 | `/Users/yuan/Documents/Personal/voice-prompt-compressor` |
| 许可证 | MIT（clean-room 重写，不复制上游 VoiceRefine 表达） |
| 定位 | DSH 插件：把啰嗦的语音口述/听写文本压缩成精炼 Prompt，纯本地、零 token |

## 功能

- **`compress_voice_text` 工具**——确定性本地压缩：规整 → 去填充词 → 去客套 → 去重；中英双语词表、auto 语言检测、`light`/`balanced`/`aggressive` 三档、`keepPoliteness` 开关；返回压缩文本 + 节省统计（`estimatedTokensSaved`/`ratio`/`removedCategories`）。
- **内置 skill `voice-prompt-compressor`**——用户粘贴啰嗦口述文本时自动触发，先调工具压缩，再按 背景/目标/约束/交付物 四段式组织 prompt。
- 压缩动作 100% 本地规则算法，无 LLM 调用、零推理 token。

## 质量状态

- 测试：**14/14 通过**（12 算法用例 + 2 provider 用例），`npm run typecheck` 干净。
- 审查：逐任务审查全部通过；**最终整体审查 APPROVE**；修复波（`566a0f5`）针对性复审 **F1/F2a/F2b/F2c 全部 ADDRESSED**，无未决项。
- 集成验证：headless 冒烟真实调用工具（40→25 字、~38% 压缩比）；web profile 安装后插件已生效（会话技能列表可见 `voice-prompt-compressor`）。

## 部署状态

- **已安装**进本机 web profile（本地 link 引用 `~/Documents/Personal/voice-prompt-compressor`）。
- GitHub 已推送全部提交（截至本文 8 个；见 `git log`）。

## dshmarket 登记状态（详见 docs/DSHMARKET.md）

| 门槛 | 状态 |
|---|---|
| `dsh.bundle` 声明 | ✅ |
| `dsh-plugin` topic | ✅ |
| 真实可用代码 | ✅ |
| 仓库满 1 天 | ⏳ 最早 2026-08-20 晚 |
| 提交数 ≥ 10 | ⏳ 当前 7/10 |

达标后按 `docs/DSHMARKET.md` 提交 PR（fork 收录仓库 → 加条目 YAML → 重新生成 README → 开 PR）。

## 待办

1. **dshmarket PR**——仓库达标后提交（最早 2026-08-20 晚）。
2. **删除作废仓库** `yuzh1090/voice-prompt-compressor`——当前 token 缺 `delete_repo` 权限，需 `gh auth refresh -h github.com -s delete_repo` 或网页删除。
3. **可选：npm publish**——发布后安装命令变为标准 `dsh plugin --profile web add dsh-voice-prompt-compressor`。

## 已知事项（最终审查留，均可接受）

- 纯标点输入（如 `！！！`）压缩为空串且 ratio 1.0（规格措辞可日后对齐）。
- 英文词表未按长度降序（`yeah` 在 `so yeah` 前），`so yeah` 会残留 `so`——外观级。
- `dist/` 不入库、无 `prepare` 脚本——已在 README 注明"克隆后先 build"。
- provider 测试的 `!content.includes('---')` 断言对正文未来出现 `---` 较敏感（当前正文无）。

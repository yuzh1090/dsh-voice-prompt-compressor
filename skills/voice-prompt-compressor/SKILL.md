---
name: voice-prompt-compressor
description: Use when 用户粘贴啰嗦的口述/听写/语音转写文本（含"嗯、那个、就是说"等填充词、重复、客套语），或用户明确要求"压缩/精简这段语音文本"。先调用 compress_voice_text 工具压缩，再按背景/目标/约束/交付物四段式组织 prompt。
---

# Voice Prompt Compressor

把啰嗦的语音口述文本压缩成精炼、结构化的 Prompt，降低 token 消耗。

## 何时使用

- 用户粘贴的是口述/听写/语音转写产物，包含填充词、重复、客套语或跑题内容
- 文本较长（约 150 字/词以上）且口语化明显
- 用户说"压缩一下""精简这段""帮我整理成 prompt"

## 何时不要使用

- 文本本身就是精炼的书面语（直接使用，不调用工具）
- 文本很短（少于约 80 字）——压缩收益可忽略
- 用户要的是逐字转写或原文保留

## 标准流程

1. 调用工具 `compress_voice_text`，传入 `text`（完整原文）；可按需传 `language`、`mode`、`keepPoliteness`。
2. 用工具返回的 `compressed` 作为内容，按四段式组织最终 prompt：
   - **背景（Context）**：项目/场景上下文，与任务相关的已知信息
   - **目标（Goal）**：一句话说明要做什么
   - **约束（Constraints）**：技术栈、边界条件、必须遵守的规则
   - **交付物（Deliverables）**：期望的输出形态（文件、格式、测试等）
3. 若返回的 `estimatedTokensSaved` 大于 0，向用户展示一句节省说明。

## 语言策略

- 输出语言跟随输入语言；用户明确要求英文时用英文组织。
- 压缩词表自动按中/英检测，无需手动指定。

## 示例（中文）

用户输入："嗯，就是说，那个我们想把登录页的按钮样式改一下，然后呢这个颜色跟品牌色不太一致，麻烦你帮我看看，谢谢。"

处理后组织为：

```markdown
## 背景
登录页按钮样式与品牌色不一致。

## 目标
调整登录页按钮样式，使其符合品牌色。

## 约束
- 颜色取自品牌色板
- 仅改样式，不动布局与逻辑

## 交付物
修改后的按钮样式代码/说明
```

## 示例（英文）

User input: "So like, um, we basically need to add pagination to the table, you know? And, uh, there are thousands of rows so it's sort of required, please."

Organized output:

```markdown
## Context
Table displays thousands of rows.

## Goal
Add pagination to the table.

## Constraints
- Required due to large row count

## Deliverables
Pagination implementation for the table
```

## 注意

- 压缩是机械性的（去填充/去重/去客套），不做语义改写；保留技术要求、约束、边界条件与业务规则。
- 不要用 LLM 重新"润色"压缩结果——那会抵消省下的 token。

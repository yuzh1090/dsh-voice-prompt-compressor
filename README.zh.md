# dsh-voice-prompt-compressor

把啰嗦的语音口述/听写文本压缩成精炼 Prompt——纯本地执行，零 LLM token 消耗。

DeepSeek Harness（DSH）插件：去除语音转写文本中的填充词、重复与客套语，并把结果组织成
结构化 Prompt（背景 / 目标 / 约束 / 交付物）。

## 特性

- **确定性本地压缩**——规整 → 去填充词 → 去客套 → 去重。无网络、无 LLM 调用、不消耗 token。
- **中英双语词表**——中文与英文的填充词、插入语、客套语；按 CJK 占比自动检测语言。
- **`compress_voice_text` 工具**——agent 可直接调用；返回压缩文本与节省统计
  （`estimatedTokensSaved`、`ratio`、各类删除计数）。
- **内置 skill `voice-prompt-compressor`**——用户粘贴啰嗦口述文本时自动触发，并把压缩结果
  组织成四段式 Prompt。
- **可配置**——`mode`（light / balanced / aggressive）与 `keepPoliteness` 可在 profile 的
  patch 层覆盖。

## 安装

```bash
# 本地开发安装（file: 引用）
dsh plugin --profile web add /path/to/dsh-voice-prompt-compressor
# 发布 npm 之后
dsh plugin --profile web add dsh-voice-prompt-compressor
```

**注意：** `dist/` 未入库——克隆后请先运行 `npm install && npm run build` 再安装。

安装后刷新页面。插件会注册一个工具与一个 skill，新会话中即可使用。

## 用法

**Skill（推荐）：** 在会话中直接粘贴啰嗦的口述文本。agent 会加载 `voice-prompt-compressor`
skill，调用 `compress_voice_text`，然后给出压缩后的四段式 Prompt（背景 / 目标 / 约束 / 交付物）。

**工具：** agent 可直接调用 `compress_voice_text`，参数如下：

| 参数             | 类型                    | 默认      | 说明                       |
| ---------------- | ----------------------- | --------- | -------------------------- |
| `text`           | string（必填）           | —         | 待压缩的口述/转写文本      |
| `language`       | `auto` \| `zh` \| `en` | `auto`    | 词表语言；auto 按 CJK 占比检测 |
| `mode`           | `light` \| `balanced` \| `aggressive` | 插件配置 | 压缩强度 |
| `keepPoliteness` | boolean                 | 插件配置  | 为 true 时保留客套语       |

工具返回：

```json
{
  "compressed": "…",
  "originalLength": 512,
  "compressedLength": 210,
  "estimatedTokensSaved": 76,
  "ratio": 0.59,
  "removedCategories": { "fillers": 18, "repeats": 3, "politeness": 2 }
}
```

## 配置

在 profile 的 patch 层用同 id 覆盖：

```yaml
- insert:
    - id: voice-prompt-compressor
      config:
        mode: balanced      # light | balanced | aggressive
        keepPoliteness: false
```

## 工作原理

压缩管线是纯机械、确定性的：

1. **规整**——全角字母数字转半角、统一空白。
2. **去填充词**——删除填充词与话语标记（`嗯`、`那个`、`就是说`、`然后`、`um`、`like`、
   `you know`、`basically` 等）。有实义歧义的指示词（`那个`/`这个`/`就是`）在 balanced 模式
   下只删标点/空白邻接处；aggressive 模式任意位置删除，并额外删除插入语（`说实话`、`frankly` 等）。
3. **去客套**——删除客套语（`麻烦你`、`please`、`could you`、`thanks` 等），
   除非 `keepPoliteness: true`。
4. **去重**——折叠相邻重复（`不对不对` → `不对`、`very very` → `very`）。

压缩只做机械删减，不做语义改写；技术要求、约束、边界条件与业务规则原样保留。

## 开发

```bash
npm install
npm test        # 先构建再跑 node --test
npm run typecheck
```

## 上架

1. 推送仓库到 GitHub。
2. （可选）`npm publish`。
3. 提交 DSH 插件市场登记：向 [dsh-market/dsh-market](https://github.com/dsh-market/dsh-market)
   提 issue/PR，或在 https://awesome-dsh-plugin.com 登记。

## License

MIT

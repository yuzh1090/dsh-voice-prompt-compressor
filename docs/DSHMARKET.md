# DSH 插件市场（dshmarket）登记清单

> 收录仓库：https://github.com/awesome-dsh-plugin/awesome-dsh-plugin
> 合并后，DSH 插件市场随**每日 registry 刷新**自动展示本插件，无需改动 dshmarket 应用本身。

## 提交资格（CI 自动检查，不达标会被打回）

- [x] 仓库 `package.json` 声明 `dsh.bundle`（已有 `dsh.bundle.patch`）——已满足
- [x] 仓库添加 `dsh-plugin` topic——已满足（`gh api` 已设置）
- [ ] 仓库创建**满 1 天**——本仓库创建于 2026-08-19，**最早 2026-08-20 晚可提**
- [ ] 仓库**提交数 ≥ 10**——当前 5 个；缺的提交可用正当维护工作补齐（见下）
- [x] 真实可用的代码、非占位仓库——已满足（14/14 测试 + 集成验证通过）

> 指南明确：重提不受影响，未达标时继续完善代码后重新提交即可。

## 提交步骤（达标后执行）

```bash
# 1. fork 收录仓库并克隆（SSH）
gh repo fork awesome-dsh-plugin/awesome-dsh-plugin --clone

# 2. 新建分支
cd awesome-dsh-plugin
git checkout -b add-dsh-voice-prompt-compressor

# 3. 新增条目文件（一个插件一个文件，文件名 <owner>__<repo>.yml）
#    内容见下方「条目内容」；README 由脚本生成，禁止手改
mkdir -p data/plugins
# 写入 data/plugins/yuzh1090__dsh-voice-prompt-compressor.yml

# 4. 重新生成两个 README（npm registry 不可达时用 npm_config_cache 换缓存目录）
npm ci
node scripts/generate-readme.mjs

# 5. 只提交自己的条目文件 + 重新生成的 README（勿动其他条目）
git add data/plugins/yuzh1090__dsh-voice-prompt-compressor.yml README.md README.zh.md
git commit -m "add: yuzh1090/dsh-voice-prompt-compressor (voice)"

# 6. 推送并开 PR
git push -u origin add-dsh-voice-prompt-compressor
gh pr create --repo awesome-dsh-plugin/awesome-dsh-plugin \
  --title "add: yuzh1090/dsh-voice-prompt-compressor" \
  --body "DSH plugin that compresses verbose voice-dictation text into token-efficient prompts, fully local. Category: voice."
```

> ⚠️ 开 PR 前请**重新执行第 4 步**（收录列表每日变动，README 需要基于最新目录生成）。

## 条目内容

`data/plugins/yuzh1090__dsh-voice-prompt-compressor.yml`：

```yaml
url: https://github.com/yuzh1090/dsh-voice-prompt-compressor
name: yuzh1090/dsh-voice-prompt-compressor
category: voice
description:
  en: 'Compress verbose voice-dictation text into token-efficient prompts: strip filler words, repeats, and politeness locally with zero LLM tokens.'
  zh: 把啰嗦的语音口述/听写文本压缩成精炼 Prompt：本地去除填充词、重复与客套语，零 token 消耗。
```

- 分类 `voice` 已存在（如 `0nt-one/dsh-voice-input`；本插件做的是**转写文本压缩**而非语音输入，无重复冲突）
- 描述含 `: `（英文 "prompts: strip"）必须加引号，否则 YAML 解析为嵌套键
- 描述须与实际功能一致（评审会对照代码核验）

## 凑足 10 个提交的正当途径（可选）

- [ ] 补 provider 测试断言（frontmatter 剥离，`assert.ok(!content.includes('---'))`）——最终审查遗留
- [ ] README 安装节补"先 `npm run build`"提示 + 管线顺序措辞与实现对齐——最终审查遗留
- [ ] 后续正常维护（bug 修复、词表扩充、CI 工作流等）

import type { Context } from '@deepseek-ai/cordis'
// type-only: loads the Context.tools / Context.skills augmentations from the
// dsh capability packages (dev/peer deps, erased at runtime)
import type {} from '@deepseek-ai/dsh-tools'
import type {} from '@deepseek-ai/dsh-skill'
import Schema from '@deepseek-ai/schemastery'
import { compressVoiceText } from './compress.js'
import { registerVoiceSkillProvider } from './skill-provider.js'

export interface Config {
  mode: 'light' | 'balanced' | 'aggressive'
  keepPoliteness: boolean
}

export const Config = Schema.object({
  mode: Schema.union(['light', 'balanced', 'aggressive'])
    .default('balanced')
    .description('压缩强度：light 只规整/去重；balanced 去填充词与客套语；aggressive 额外删除插入语'),
  keepPoliteness: Schema.boolean()
    .default(false)
    .description('是否保留客套语（默认删除）'),
})

export const name = 'voice-prompt-compressor'
export const inject = ['tools', 'skills'] as const

export function apply(ctx: Context, config: Config): void {
  ctx.effect(() => {
    const disposers: Array<() => void> = []

    disposers.push(ctx.tools.register({
      name: 'compress_voice_text',
      description:
        '压缩口述/听写/语音转写文本：去除填充词、重复、客套语，返回精炼文本与节省统计。纯本地执行，零 token 消耗。',
      parameters: {
        type: 'object',
        required: ['text'],
        properties: {
          text: { type: 'string', description: '待压缩的语音转写/口述文本' },
          language: { type: 'string', enum: ['auto', 'zh', 'en'], description: '词表语言；auto 自动检测（默认）' },
          mode: { type: 'string', enum: ['light', 'balanced', 'aggressive'], description: '压缩强度；缺省用插件配置' },
          keepPoliteness: { type: 'boolean', description: '保留客套语；缺省用插件配置' },
        },
      },
      output: {
        schema: {
          type: 'object',
          required: [
            'compressed', 'originalLength', 'compressedLength',
            'estimatedTokensSaved', 'ratio', 'removedCategories',
          ],
          properties: {
            compressed: { type: 'string' },
            originalLength: { type: 'integer' },
            compressedLength: { type: 'integer' },
            estimatedTokensSaved: { type: 'integer' },
            ratio: { type: 'number' },
            removedCategories: {
              type: 'object',
              required: ['fillers', 'repeats', 'politeness'],
              properties: {
                fillers: { type: 'integer' },
                repeats: { type: 'integer' },
                politeness: { type: 'integer' },
              },
            },
          },
        },
        // content 必须是 blocks 数组（tool-result 契约），裸字符串会被 dsh-session 拒绝
        render(_args, value) {
          return [{ type: 'text', text: JSON.stringify(value, null, 2) }]
        },
      },
      isConcurrencySafe() {
        return true
      },
      async execute(args) {
        const a = (args ?? {}) as {
          text?: string
          language?: 'auto' | 'zh' | 'en'
          mode?: 'light' | 'balanced' | 'aggressive'
          keepPoliteness?: boolean
        }
        if (typeof a.text !== 'string' || a.text.length === 0) {
          return compressVoiceText('', {})
        }
        return compressVoiceText(a.text, {
          language: a.language,
          mode: a.mode ?? config.mode,
          keepPoliteness: a.keepPoliteness ?? config.keepPoliteness,
        })
      },
    }))

    disposers.push(registerVoiceSkillProvider(ctx))

    return () => {
      for (const dispose of disposers) dispose()
    }
  })
}

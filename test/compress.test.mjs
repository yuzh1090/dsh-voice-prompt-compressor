import test from 'node:test'
import assert from 'node:assert/strict'
import { compressVoiceText, detectLanguage } from '../dist/compress.js'

test('zh: 去除强填充词与标点邻接的歧义填充词', () => {
  const r = compressVoiceText('嗯，就是说那个，我们要优化一下这个功能。')
  assert.equal(r.compressed, '我们要优化一下这个功能。')
  assert.equal(r.removedCategories.fillers, 3)
})

test('en: 去除 like/um/basically/you know', () => {
  const r = compressVoiceText('So like, um, we basically need to fix this bug, you know?')
  assert.equal(r.compressed, 'So, we need to fix this bug?')
  assert.equal(r.removedCategories.fillers, 4)
})

test('zh: 相邻重复折叠（不对不对、非常非常）', () => {
  const r = compressVoiceText('不对不对，这个方案非常非常好。')
  assert.equal(r.compressed, '不对，这个方案非常好。')
  assert.equal(r.removedCategories.repeats, 2)
})

test('zh: 客套语删除（默认）', () => {
  const r = compressVoiceText('麻烦你帮我看一下这个报错，谢谢。')
  assert.equal(r.compressed, '帮我看一下这个报错。')
  assert.equal(r.removedCategories.politeness, 2)
})

test('zh: keepPoliteness=true 保留客套语', () => {
  const r = compressVoiceText('麻烦你帮我看一下这个报错，谢谢。', { keepPoliteness: true })
  assert.equal(r.compressed, '麻烦你帮我看一下这个报错，谢谢。')
  assert.equal(r.removedCategories.politeness, 0)
})

test('language: auto 检测中文/英文', () => {
  assert.equal(detectLanguage('Hello, this is a test message'), 'en')
  assert.equal(detectLanguage('你好，请帮我看看这个报错'), 'zh')
})

test('mode: light 只做规整与去重', () => {
  const r = compressVoiceText('嗯，然后就是说我们要加一个分页，然后非常非常多的数据。', { mode: 'light' })
  assert.equal(r.compressed, '嗯，然后就是说我们要加一个分页，然后非常多的数据。')
  assert.equal(r.removedCategories.fillers, 0)
  assert.equal(r.removedCategories.repeats, 1)
})

test('mode: aggressive 额外删除插入语与全部歧义填充词', () => {
  const r = compressVoiceText('说实话，那个功能有点复杂。', { mode: 'aggressive' })
  assert.equal(r.compressed, '功能有点复杂。')
  assert.equal(r.removedCategories.fillers, 2)
})

test('en: 客套语与填充词混合', () => {
  const r = compressVoiceText('Could you please, like, check this error, thanks.')
  assert.equal(r.compressed, 'check this error.')
  assert.equal(r.removedCategories.politeness, 3)
  assert.equal(r.removedCategories.fillers, 1)
})

test('边界: 空输入', () => {
  const r = compressVoiceText('')
  assert.equal(r.compressed, '')
  assert.equal(r.originalLength, 0)
  assert.equal(r.ratio, 0)
  assert.equal(r.estimatedTokensSaved, 0)
})

test('边界: 干净文本几乎不变', () => {
  const r = compressVoiceText('请修复登录页面的按钮样式。')
  assert.equal(r.compressed, '请修复登录页面的按钮样式。')
  assert.equal(r.removedCategories.fillers + r.removedCategories.repeats + r.removedCategories.politeness, 0)
})

test('统计: estimatedTokensSaved 与 ratio', () => {
  const r = compressVoiceText('嗯嗯，就是说，那个我们非常非常需要把这个分页功能加上，然后呢麻烦你尽快处理，谢谢。')
  assert.equal(r.originalLength, 41)
  assert.equal(r.compressed, '那个我们非常需要把这个分页功能加上，尽快处理。')
  assert.equal(r.compressedLength, 23)
  assert.equal(r.removedCategories.fillers, 3)
  assert.equal(r.removedCategories.repeats, 1)
  assert.equal(r.removedCategories.politeness, 2)
  assert.equal(r.estimatedTokensSaved, Math.ceil((41 - 23) / 4))
  assert.equal(r.ratio, 0.44)
})

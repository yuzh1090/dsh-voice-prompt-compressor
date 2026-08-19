import test from 'node:test'
import assert from 'node:assert/strict'
import { createVoiceSkillProvider } from '../dist/skill-provider.js'

test('skill provider: list() 返回内置 skill candidate', async () => {
  const provider = createVoiceSkillProvider()
  const candidates = await provider.list()
  assert.equal(candidates.length, 1)
  const c = candidates[0]
  assert.equal(c.name, 'voice-prompt-compressor')
  assert.ok(c.description.includes('口述'))
  assert.equal(c.source, 'bundled')
  assert.equal(c.rank, 450)
})

test('skill provider: get() 返回完整 body（frontmatter 已剥离）', async () => {
  const provider = createVoiceSkillProvider()
  const [candidate] = await provider.list()
  const def = await provider.get(candidate, {})
  assert.ok(def)
  assert.ok(def.content.includes('# Voice Prompt Compressor'))
  assert.ok(def.content.includes('compress_voice_text'))
  assert.ok(!def.content.includes('---'))
  assert.equal(def.resourceBase.kind, 'directory')
})

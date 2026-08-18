import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Context } from '@deepseek-ai/cordis'
import type { SkillCandidate, SkillDefinition, SkillProvider } from '@deepseek-ai/dsh-skill'
import { parse } from 'yaml'

const SKILL_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'skills', 'voice-prompt-compressor')
const SKILL_FILE = join(SKILL_DIR, 'SKILL.md')

function readSkillBody(): string {
  return readFileSync(SKILL_FILE, 'utf8')
}

function parseFrontmatter(body: string): { name: string; description: string } {
  const m = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(body)
  if (!m) throw new Error('voice-prompt-compressor: SKILL.md missing YAML frontmatter')
  const data = parse(m[1]) as Record<string, unknown>
  const name = data.name
  const description = data.description
  if (typeof name !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) {
    throw new Error('voice-prompt-compressor: SKILL.md frontmatter requires a valid kebab-case name')
  }
  if (typeof description !== 'string' || description.length === 0) {
    throw new Error('voice-prompt-compressor: SKILL.md frontmatter requires description')
  }
  return { name, description }
}

function stripFrontmatter(body: string): string {
  return body.replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, '')
}

export function createVoiceSkillProvider(): SkillProvider {
  return {
    name: 'voice-prompt-compressor-bundled',
    async list() {
      const body = readSkillBody()
      const { name, description } = parseFrontmatter(body)
      const candidate: SkillCandidate = {
        name,
        description,
        invocation: { modelInvocable: true, userInvocable: true },
        source: 'bundled',
        provider: 'voice-prompt-compressor-bundled',
        rank: 450,
        locator: SKILL_FILE,
        path: SKILL_FILE,
      }
      return [candidate]
    },
    async get(candidate: SkillCandidate): Promise<SkillDefinition | undefined> {
      const body = readSkillBody()
      const { name, description } = parseFrontmatter(body)
      return {
        name,
        description,
        invocation: { modelInvocable: true, userInvocable: true },
        source: 'bundled',
        provider: 'voice-prompt-compressor-bundled',
        resourceBase: { kind: 'directory', path: SKILL_DIR },
        content: stripFrontmatter(body),
        path: SKILL_FILE,
        metadata: candidate.metadata,
      }
    },
  }
}

export function registerVoiceSkillProvider(ctx: Context): () => void {
  return ctx.skills.registerProvider(() => createVoiceSkillProvider())
}

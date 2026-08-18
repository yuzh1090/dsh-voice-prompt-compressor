import {
  EN_FILLERS, EN_HEDGES, EN_POLITENESS,
  ZH_AMBIGUOUS_FILLERS, ZH_HEDGES, ZH_POLITENESS, ZH_STRONG_FILLERS,
} from './wordlists.js'

export type Language = 'auto' | 'zh' | 'en'
export type Mode = 'light' | 'balanced' | 'aggressive'

export interface CompressOptions {
  language?: Language
  mode?: Mode
  keepPoliteness?: boolean
}

export interface RemovedCategories {
  fillers: number   // 填充词 + 插入语（aggressive）
  repeats: number   // 相邻重复折叠次数
  politeness: number
}

export interface CompressResult {
  compressed: string
  originalLength: number
  compressedLength: number
  estimatedTokensSaved: number
  ratio: number
  removedCategories: RemovedCategories
}

const SENTENCE_FINAL = new Set(['。', '！', '？', '.', '!', '?'])
const PUNCT_OR_SPACE = '[，。！？；：、,.!?;:\\s]'

/** CJK 字符占比决定语言；无 CJK 视为英文。 */
export function detectLanguage(text: string): 'zh' | 'en' {
  let zh = 0
  let en = 0
  for (const ch of text) {
    if (/[\u4e00-\u9fff]/.test(ch)) zh++
    else if (/[a-zA-Z]/.test(ch)) en++
  }
  return zh > 0 && zh >= en ? 'zh' : 'en'
}

/** 全角字母数字→半角（保留中文标点），统一空白。 */
function normalize(text: string): string {
  return text
    .replace(/[０-９]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
    .replace(/[Ａ-Ｚａ-ｚ]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
    .replace(/[\u3000]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** 英文词条按词边界删除，返回剩余文本与删除次数。 */
function removeEnTerms(text: string, terms: string[]): { text: string; count: number } {
  let t = text
  let count = 0
  for (const term of terms) {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+')
    const re = new RegExp(`(?<![\\w-])(?:${escaped})(?![\\w-])`, 'gi')
    const matches = t.match(re)
    if (matches) {
      count += matches.length
      t = t.replace(re, ' ')
    }
  }
  return { text: t, count }
}

/** 中文词条按子串删除（仅用于独立性强、无实义歧义的词条）；按长度降序避免长词条被短词条截断。 */
function removeZhTerms(text: string, terms: string[]): { text: string; count: number } {
  let t = text
  let count = 0
  for (const term of [...terms].sort((a, b) => b.length - a.length)) {
    let n = 0
    t = t.split(term).map((part, i, arr) => {
      if (i === arr.length - 1) return part
      n++
      return `${part} `
    }).join('')
    count += n
  }
  return { text: t, count }
}

/** 中文歧义填充词：仅删标点/空白邻接处（balanced）或全删（aggressive）。 */
function removeZhAmbiguous(text: string, all: boolean): { text: string; count: number } {
  let t = text
  let count = 0
  const terms = ZH_AMBIGUOUS_FILLERS.join('|')
  if (all) {
    const re = new RegExp(`(?:${terms})`, 'g')
    const matches = t.match(re)
    if (matches) {
      count = matches.length
      t = t.replace(re, ' ')
    }
  } else {
    const re = new RegExp(`(^|[${PUNCT_OR_SPACE.slice(1, -1)}])(?:${terms})(?=[${PUNCT_OR_SPACE.slice(1, -1)}]|$)`, 'g')
    const matches = t.match(re)
    if (matches) {
      count = matches.length
      t = t.replace(re, '$1')
    }
  }
  return { text: t, count }
}

/** 相邻重复折叠：中文按 2-4 字片段，英文按单词。 */
function dedupeRuns(text: string, lang: 'zh' | 'en'): { text: string; count: number } {
  if (lang === 'zh') {
    let count = 0
    const t = text.replace(/([\u4e00-\u9fff]{2,4})\1+/g, (_m, group: string) => {
      count++
      return group
    })
    return { text: t, count }
  }
  const words = text.split(/\s+/).filter(Boolean)
  const out: string[] = []
  for (const w of words) {
    const key = w.toLowerCase()
    if (out.length > 0 && out[out.length - 1].toLowerCase() === key) continue
    out.push(w)
  }
  const before = words.length
  const after = out.length
  return { text: out.join(' '), count: before - after }
}

/** 收尾：标点前后空格、连续标点、多余空格、首尾标点。 */
function cleanup(text: string): string {
  let t = text
    .replace(/[ \t]+([，。！？；：、,.!?;:])/g, '$1')
    .replace(/([，。！？；：、])[ \t]+/g, '$1')
    .replace(/([，。！？；：、,.!?;:])\s+(?=[，。！？；：、,.!?;:])/g, '$1')
    .replace(/([，。！？；：、,.!?;:])\1+/g, '$1')
    .replace(/[ \t]{2,}/g, ' ')
    .trim()
  t = t.replace(/^[，。！？；：、,.!?;:\s]+/, '')
  t = t.replace(/[，。！？；：、,.!?;:]+$/, (m) => (m.split('').some((c) => SENTENCE_FINAL.has(c)) ? m[m.length - 1] : ''))
  return t.trim()
}

/** 主入口：确定性压缩，纯本地、零 token。 */
export function compressVoiceText(text: string, options: CompressOptions = {}): CompressResult {
  const originalLength = text.length
  const lang = options.language && options.language !== 'auto' ? options.language : detectLanguage(text)
  const mode = options.mode ?? 'balanced'
  const keepPoliteness = options.keepPoliteness ?? false
  const removed: RemovedCategories = { fillers: 0, repeats: 0, politeness: 0 }

  let t = normalize(text)
  if (originalLength === 0) {
    return {
      compressed: '', originalLength: 0, compressedLength: 0,
      estimatedTokensSaved: 0, ratio: 0, removedCategories: removed,
    }
  }

  if (mode !== 'light') {
    if (lang === 'zh') {
      const strong = removeZhTerms(t, ZH_STRONG_FILLERS)
      t = strong.text; removed.fillers += strong.count
      const amb = removeZhAmbiguous(t, mode === 'aggressive')
      t = amb.text; removed.fillers += amb.count
      if (mode === 'aggressive') {
        const hedges = removeZhTerms(t, ZH_HEDGES)
        t = hedges.text; removed.fillers += hedges.count
      }
      if (!keepPoliteness) {
        const pol = removeZhTerms(t, ZH_POLITENESS)
        t = pol.text; removed.politeness += pol.count
      }
    } else {
      const fillers = removeEnTerms(t, EN_FILLERS)
      t = fillers.text; removed.fillers += fillers.count
      if (mode === 'aggressive') {
        const hedges = removeEnTerms(t, EN_HEDGES)
        t = hedges.text; removed.fillers += hedges.count
      }
      if (!keepPoliteness) {
        const pol = removeEnTerms(t, EN_POLITENESS)
        t = pol.text; removed.politeness += pol.count
      }
    }
  }

  const dup = dedupeRuns(t, lang)
  t = dup.text
  removed.repeats = dup.count

  t = cleanup(t)
  const compressedLength = t.length
  const saved = originalLength - compressedLength
  return {
    compressed: t,
    originalLength,
    compressedLength,
    estimatedTokensSaved: Math.ceil(saved / 4),
    ratio: originalLength === 0 ? 0 : Math.round((saved / originalLength) * 100) / 100,
    removedCategories: removed,
  }
}

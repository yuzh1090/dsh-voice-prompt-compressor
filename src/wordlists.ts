/** 独立性强、几乎无实义歧义的中文填充词：任意位置删除。 */
export const ZH_STRONG_FILLERS = [
  '然后呢', '嗯', '呃', '额', '然后', '就是说', '也就是说', '其实', '反正',
  '对吧', '是吧', '怎么说呢', '你知道吗', '你知道吧', '嗯嗯', '对对',
  '哦对', '那什么', '嗯对', '这样这样',
]

/** 有实义歧义的中文填充词：balanced 只删标点/空白邻接处；aggressive 全删。 */
export const ZH_AMBIGUOUS_FILLERS = ['那个', '这个', '就是']

/** 仅 aggressive 模式删除的中文插入语/口头禅。 */
export const ZH_HEDGES = ['说实话', '坦率讲', '讲真', '说白了', '不是我说']

/** 中文客套语。 */
export const ZH_POLITENESS = [
  '麻烦你', '麻烦您', '帮我一下', '帮我个忙', '谢谢', '感谢', '辛苦了', '拜托', '劳驾',
]

/** 英文填充词/话语标记（词边界匹配）。 */
export const EN_FILLERS = [
  'um', 'uh', 'er', 'hmm', 'like', 'you know', 'basically', 'actually',
  'sort of', 'kind of', 'I mean', 'well', 'right', 'yeah', 'so yeah',
  'you see', 'I guess',
]

/** 仅 aggressive 模式删除的英文插入语。 */
export const EN_HEDGES = ['frankly', 'honestly', 'to be honest']

/** 英文客套语。 */
export const EN_POLITENESS = ['please', 'could you', 'would you mind', 'thanks', 'thank you']

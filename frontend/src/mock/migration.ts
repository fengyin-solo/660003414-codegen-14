import type { MigrationNode, MigrationStep } from '../types'

// 语系迁徙剧场：以代表词「母亲」(*mātér) 为主线，
// 呈现原始印欧语从黑海草原分化、迁徙、演变为现代语言的关键节点。

export const MIGRATION_STEPS: MigrationStep[] = [
  {
    id: 0, era: '约前4500年', year: -4500,
    title: '起源 · 原始印欧语',
    event: '颜那亚文化牧民在黑海北岸草原驯化马匹',
    description: '语言学家通过比较法构拟出原始印欧语（PIE）。*mātér 一词由此出发，将在六千年里随迁徙扩散至整个欧亚大陆。',
  },
  {
    id: 1, era: '约前3300年', year: -3300,
    title: '首轮迁徙 · 南北分离',
    event: '安纳托利亚语族南迁，吐火罗语族东进',
    description: '最早脱离祖语的两支：一支越过高加索进入安纳托利亚，日后写下赫梯楔形文字；另一支向东深入塔里木盆地，成为丝绸之路上的吐火罗语。',
  },
  {
    id: 2, era: '约前2500年', year: -2500,
    title: '语族大分化',
    event: '战车与农耕扩散，五大语族雏形确立',
    description: '青铜时代的迁徙浪潮中，祖语分化为日耳曼、意大利、斯拉夫、印度-伊朗、希腊五大语族，*mātér 在各支中开始独立的音变旅程。',
  },
  {
    id: 3, era: '约前1000年', year: -1000,
    title: '古典语言登场',
    event: '文字记录出现，语音定律开始留痕',
    description: '拉丁语在台伯河畔成形，古希腊语写下荷马史诗，梵语诵出《梨俱吠陀》。同一词根在三种文字中留下最早的实证。',
  },
  {
    id: 4, era: '约公元800年', year: 800,
    title: '中世纪演变',
    event: 'Grimm 定律塑造日耳曼诸语，罗曼语自拉丁语脱胎',
    description: 'p→f、t→θ 的链式音变让日耳曼语独树一帜；通俗拉丁语在高卢演变为古法语；斯拉夫语随传教活动获得文字。',
  },
  {
    id: 5, era: '现代', year: 2025,
    title: '现代语言格局',
    event: '殖民、印刷与全球化将同源词播向世界',
    description: 'mother、Mutter、mère、madre、мать、माँ —— 六个看似迥异的词，都是 *mātér 跨越六千年的直系后裔。',
  },
]

// 节点按「地理西→东」的前序遍历排列，保证剧场树形布局连线不交叉
export const MIGRATION_NODES: MigrationNode[] = [
  // 祖语
  { id: 'pie', name: '原始印欧语', word: '*mātér', gloss: '母亲（构拟形）', region: '黑海北岸草原', step: 0, parent: null },
  // 日耳曼支（北欧）
  { id: 'pgmc', name: '原始日耳曼语', word: '*mōdēr', gloss: '母亲', region: '北欧·日德兰半岛', step: 2, parent: 'pie' },
  { id: 'oenglish', name: '古英语', word: 'mōdor', gloss: '母亲', region: '不列颠岛', step: 4, parent: 'pgmc' },
  { id: 'english', name: '英语', word: 'mother', gloss: '母亲', region: '西欧·全球', step: 5, parent: 'oenglish' },
  { id: 'ohgerman', name: '古高地德语', word: 'muoter', gloss: '母亲', region: '中欧高地', step: 4, parent: 'pgmc' },
  { id: 'german', name: '德语', word: 'Mutter', gloss: '母亲', region: '中欧', step: 5, parent: 'ohgerman' },
  // 意大利-罗曼支（南欧）
  { id: 'pital', name: '原始意大利语', word: '*mātēr', gloss: '母亲', region: '亚平宁半岛', step: 2, parent: 'pie' },
  { id: 'latin', name: '拉丁语', word: 'māter', gloss: '母亲', region: '拉丁姆·罗马', step: 3, parent: 'pital' },
  { id: 'ofrench', name: '古法语', word: 'mere', gloss: '母亲', region: '高卢地区', step: 4, parent: 'latin' },
  { id: 'french', name: '法语', word: 'mère', gloss: '母亲', region: '西欧', step: 5, parent: 'ofrench' },
  { id: 'spanish', name: '西班牙语', word: 'madre', gloss: '母亲', region: '伊比利亚·拉美', step: 5, parent: 'latin' },
  // 希腊支（巴尔干）
  { id: 'pgreek', name: '原始希腊语', word: '*mātḗr', gloss: '母亲', region: '巴尔干半岛', step: 2, parent: 'pie' },
  { id: 'greek', name: '古希腊语', word: 'μήτηρ', gloss: '母亲 (mḗtēr)', region: '爱琴海沿岸', step: 3, parent: 'pgreek' },
  // 斯拉夫支（东欧）
  { id: 'pslav', name: '原始斯拉夫语', word: '*mati', gloss: '母亲', region: '东欧平原', step: 2, parent: 'pie' },
  { id: 'ocslav', name: '古教会斯拉夫语', word: 'мати', gloss: '母亲 (mati)', region: '巴尔干·摩拉维亚', step: 4, parent: 'pslav' },
  { id: 'russian', name: '俄语', word: 'мать', gloss: '母亲 (matʹ)', region: '东欧·北亚', step: 5, parent: 'ocslav' },
  // 安纳托利亚支（小亚细亚，已消亡）
  { id: 'hittite', name: '赫梯语', word: 'annas', gloss: '母亲', region: '安纳托利亚高原', step: 1, parent: 'pie' },
  // 印度-伊朗支（中亚→南亚）
  { id: 'piir', name: '原始印度-伊朗语', word: '*mātā́', gloss: '母亲', region: '中亚草原', step: 2, parent: 'pie' },
  { id: 'sanskrit', name: '梵语', word: 'मातृ́', gloss: '母亲 (mātṛ́)', region: '印度河流域', step: 3, parent: 'piir' },
  { id: 'hindi', name: '印地语', word: 'माँ', gloss: '母亲 (mā̃)', region: '南亚', step: 5, parent: 'sanskrit' },
  // 吐火罗支（最东端，已消亡）
  { id: 'tocharian', name: '吐火罗语', word: 'mācar', gloss: '母亲', region: '塔里木盆地', step: 1, parent: 'pie' },
]

export const STEP_COLORS = ['#f59e0b', '#ef4444', '#8b5cf6', '#3b82f6', '#22c55e', '#06b6d4']

export function nodesUpToStep(step: number): MigrationNode[] {
  return MIGRATION_NODES.filter(n => n.step <= step)
}

export function newNodesAtStep(step: number): MigrationNode[] {
  return MIGRATION_NODES.filter(n => n.step === step)
}

// 从某节点回溯到祖语的代表词演变链
export function wordChainTo(nodeId: string): MigrationNode[] {
  const byId = new Map(MIGRATION_NODES.map(n => [n.id, n]))
  const chain: MigrationNode[] = []
  let cur = byId.get(nodeId)
  while (cur) {
    chain.unshift(cur)
    cur = cur.parent ? byId.get(cur.parent) : undefined
  }
  return chain
}

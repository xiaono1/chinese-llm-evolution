export type FamilyId =
  | 'deepseek'
  | 'qwen'
  | 'glm'
  | 'kimi'
  | 'minimax'
  | 'mimo'

export type ChapterId =
  | 'all'
  | 'dense-origin'
  | 'moe-capacity'
  | 'long-context'
  | 'hybrid-attention'
  | 'reasoning-posttrain'

export type DemoType =
  | 'moe-routing'
  | 'kv-attention'
  | 'hybrid-linear'
  | 'reasoning-ttc'

export type ViewMode = 'overview' | 'lineage' | 'sources'

export interface ModelFamily {
  id: FamilyId
  name: string
  zhName: string
  shortMark: string
  color: string
  tagline: string
  originYear: string
}

export interface TechnicalChapter {
  id: ChapterId
  order: string
  title: string
  subtitle: string
  description: string
  keyTakeaway: string
}

export interface ModelSpecs {
  totalParams: string
  activeParams: string
  totalParamsB: number | null
  activeParamsB: number | null
  contextWindow: string
  attention: string
  ffn: string
  license: string
  highlightTag: string
}

export interface ModelAnalysis {
  problem: string
  mechanism: string
  impact: string
  tradeoff: string
}

export interface ModelChangeItem {
  label: string
  detail: string
  isNew?: boolean
}

export interface ModelDemoProfile {
  defaultType: DemoType
  moe?: {
    totalExperts: number
    activeExperts: number
    sharedExperts: number
    officialActivePct: string
    promptA: string
    promptB: string
    indicesA: number[]
    indicesB: number[]
  }
  kv?: {
    label: string
    kvBytesFactor: number
    summary: string
  }
  hybrid?: {
    linearPct: number
    fullPct: number
    summary: string
  }
  reasoning?: {
    baseScore: number
    rlScore: number
    thinkingTokens: string
    summary: string
  }
}

export interface EvidenceLink {
  label: string
  kind: '技术报告' | '开源仓库' | '模型权重' | '技术博客'
  url: string
}

export interface ModelNode {
  id: string
  family: FamilyId
  name: string
  fullName: string
  date: string
  sortKey: number
  isMilestone: boolean
  isPendingWeights?: boolean
  parentNodeId?: string
  branchLabel?: string
  deltaSummary: string
  chapters: Exclude<ChapterId, 'all'>[]
  compareToId?: string
  specs: ModelSpecs
  analysis: ModelAnalysis
  changes: ModelChangeItem[]
  demo: ModelDemoProfile
  evidence: EvidenceLink[]
}

import { useEffect, useState } from 'react'
import { Cpu, Database, Layers, Zap } from 'lucide-react'
import type { DemoType, ModelNode } from '../types/model'

interface MechanismDemoProps {
  node: ModelNode
}

const DEMO_TABS: { id: DemoType; label: string; icon: typeof Cpu }[] = [
  { id: 'moe-routing', label: '专家选择', icon: Cpu },
  { id: 'kv-attention', label: '上下文读取', icon: Database },
  { id: 'hybrid-linear', label: '混合注意力', icon: Layers },
  { id: 'reasoning-ttc', label: '思考计算', icon: Zap },
]

const CONTEXT_STEPS = [
  { label: '8K', scale: 1 },
  { label: '32K', scale: 4 },
  { label: '128K', scale: 16 },
  { label: '256K', scale: 32 },
  { label: '1M', scale: 128 },
]

export function MechanismDemo({ node }: MechanismDemoProps) {
  const [activeTab, setActiveTab] = useState<DemoType>(node.demo.defaultType)
  const [sampleInput, setSampleInput] = useState<'A' | 'B'>('A')
  const [ctxStepIndex, setCtxStepIndex] = useState(2) // default 128K
  const [thinkingBudgetIdx, setThinkingBudgetIdx] = useState(2) // 0..3

  useEffect(() => {
    setActiveTab(node.demo.defaultType)
    setSampleInput('A')
  }, [node.id, node.demo.defaultType])

  const moe = node.demo.moe
  const kv = node.demo.kv
  const hybrid = node.demo.hybrid
  const reasoning = node.demo.reasoning

  const displayExpertsCount = moe ? Math.min(moe.totalExperts, 256) : 64
  const rawActiveIndices = moe
    ? sampleInput === 'A'
      ? moe.indicesA
      : moe.indicesB
    : []
  const mappedActiveSet = new Set(
    rawActiveIndices.map((idx) =>
      moe && moe.totalExperts > 256
        ? Math.floor((idx / moe.totalExperts) * 256)
        : idx,
    ),
  )

  const ctxScale = CONTEXT_STEPS[ctxStepIndex].scale
  const modelKvFactor = kv?.kvBytesFactor ?? (hybrid ? Number(((100 - hybrid.linearPct) / 100 * 0.25).toFixed(2)) : 0.125)

  const budgetProfiles = [
    { label: '0K (直接作答)', speedFactor: '1.0×', gain: 0 },
    { label: '4K (轻量思考)', speedFactor: '2.1×', gain: 0.45 },
    { label: '16K (深度推理)', speedFactor: '4.6×', gain: 0.85 },
    { label: '32K+ (复杂验证)', speedFactor: '8.2×', gain: 1.0 },
  ]
  const currentBudget = budgetProfiles[thinkingBudgetIdx]
  const baseScore = reasoning?.baseScore ?? 45
  const topScore = reasoning?.rlScore ?? 82
  const simulatedScore = Math.round(baseScore + (topScore - baseScore) * currentBudget.gain)

  return (
    <div
      className="rounded-2xl border p-4 sm:p-5"
      style={{
        backgroundColor: 'var(--bg-page)',
        borderColor: 'var(--border-hairline)',
      }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-text)' }}>
            INTERACTIVE MECHANISM / 让机制动起来
          </div>
          <div className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            切换不同维度观察稀疏路由、KV 压缩、混合层配比或思考预算的变化规律
          </div>
        </div>
      </div>

      {/* Tab selector */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {DEMO_TABS.map((tab) => {
          const Icon = tab.icon
          const active = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer"
              style={{
                backgroundColor: active ? 'var(--accent)' : 'var(--bg-surface)',
                color: active ? 'var(--accent-ink)' : 'var(--text-secondary)',
                border: `1px solid ${active ? 'var(--accent)' : 'var(--border-hairline)'}`,
              }}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>

      {/* Tab 1: MoE Routing */}
      {activeTab === 'moe-routing' && (
        <div className="mt-4 space-y-3">
          {moe ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex rounded-lg p-0.5 border text-xs" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}>
                  <button
                    type="button"
                    onClick={() => setSampleInput('A')}
                    className="px-2.5 py-1 rounded-md font-medium cursor-pointer"
                    style={{
                      backgroundColor: sampleInput === 'A' ? 'var(--accent-soft)' : 'transparent',
                      color: sampleInput === 'A' ? 'var(--accent-text)' : 'var(--text-secondary)',
                    }}
                  >
                    输入 A
                  </button>
                  <button
                    type="button"
                    onClick={() => setSampleInput('B')}
                    className="px-2.5 py-1 rounded-md font-medium cursor-pointer"
                    style={{
                      backgroundColor: sampleInput === 'B' ? 'var(--accent-soft)' : 'transparent',
                      color: sampleInput === 'B' ? 'var(--accent-text)' : 'var(--text-secondary)',
                    }}
                  >
                    输入 B
                  </button>
                </div>

                <div className="text-[11px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                  路由专家激活 {moe.activeExperts}/{moe.totalExperts} (
                  {((moe.activeExperts / moe.totalExperts) * 100).toFixed(1)}%) · 整模激活约 {moe.officialActivePct}
                </div>
              </div>

              <div
                className="rounded-xl px-3 py-2 text-xs border"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--text-primary)',
                }}
              >
                <span className="font-semibold mr-1.5" style={{ color: 'var(--accent-text)' }}>
                  示例 Prompt {sampleInput}:
                </span>
                {sampleInput === 'A' ? moe.promptA : moe.promptB}
              </div>

              <div
                className="grid gap-1"
                style={{
                  gridTemplateColumns: `repeat(${displayExpertsCount <= 64 ? 16 : 16}, minmax(0, 1fr))`,
                }}
              >
                {Array.from({ length: displayExpertsCount }).map((_, idx) => {
                  const active = mappedActiveSet.has(idx)
                  return (
                    <div
                      key={idx}
                      className="h-2.5 rounded-[3px] transition-all duration-300"
                      style={{
                        backgroundColor: active ? 'var(--accent)' : 'var(--border-hairline)',
                        transform: active ? 'scale(1.12)' : 'scale(1)',
                      }}
                      title={`专家槽位 #${idx + 1}${active ? ' (已激活)' : ''}`}
                    />
                  )
                })}
              </div>

              {moe.sharedExperts > 0 && (
                <div className="flex items-center gap-2 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  <span
                    className="px-2 py-0.5 rounded-md font-medium"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' }}
                  >
                    +{moe.sharedExperts} 常驻共享专家 (每个 Token 必经)
                  </span>
                  <span>+ {moe.activeExperts} 个按语义动态唤醒的路由专家</span>
                </div>
              )}
            </>
          ) : (
            <div
              className="rounded-xl p-3.5 border text-xs leading-relaxed"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-secondary)',
              }}
            >
              <strong style={{ color: 'var(--text-primary)' }}>{node.fullName}</strong> 属于稠密或非典型细粒度 MoE 节点（FFN 配置：{node.specs.ffn}）。
              切换到 DeepSeek-V3、Qwen3、GLM-5 或 Kimi K2 可观察细粒度路由专家矩阵对比。
            </div>
          )}
        </div>
      )}

      {/* Tab 2: KV Cache & Attention */}
      {activeTab === 'kv-attention' && (
        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <label className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
              模拟上下文长度：<span className="tabular-nums font-semibold" style={{ color: 'var(--accent-text)' }}>{CONTEXT_STEPS[ctxStepIndex].label}</span>
            </label>
            <input
              type="range"
              min={0}
              max={CONTEXT_STEPS.length - 1}
              value={ctxStepIndex}
              onChange={(e) => setCtxStepIndex(Number(e.target.value))}
              className="w-40 accent-[var(--accent)] cursor-pointer"
              aria-label="模拟上下文长度"
            />
          </div>

          <div className="space-y-2.5 text-xs">
            {[
              { name: '传统 MHA 基线 (1.00×)', ratio: 1.0, highlight: false },
              { name: '标准 GQA 分组共享 (0.125×)', ratio: 0.125, highlight: false },
              {
                name: `${node.name} · ${kv?.label ?? node.specs.attention} (${modelKvFactor}×)`,
                ratio: modelKvFactor,
                highlight: true,
              },
            ].map((bar) => {
              const widthPct = Math.max(4, Math.min(100, bar.ratio * 100))
              const relativeUnits = (bar.ratio * ctxScale * 10).toFixed(1)
              return (
                <div key={bar.name} className="space-y-1">
                  <div className="flex justify-between gap-2">
                    <span style={{ color: bar.highlight ? 'var(--accent-text)' : 'var(--text-secondary)', fontWeight: bar.highlight ? 600 : 400 }}>
                      {bar.name}
                    </span>
                    <span className="tabular-nums" style={{ color: 'var(--text-muted)' }}>
                      相对 KV 压力 {relativeUnits} 单位
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${widthPct}%`,
                        backgroundColor: bar.highlight ? 'var(--accent)' : 'var(--border-strong)',
                      }}
                    />
                  </div>
                </div>
              )
            })}
          </div>

          <p className="text-[11px] leading-relaxed pt-1" style={{ color: 'var(--text-secondary)' }}>
            {kv?.summary ?? `当前模型采用 ${node.specs.attention}，通过减少或压缩 KV 表示以换取更低的长文本显存占用。`}
          </p>
        </div>
      )}

      {/* Tab 3: Hybrid Linear Attention */}
      {activeTab === 'hybrid-linear' && (
        <div className="mt-4 space-y-3">
          {(() => {
            const linearPct = hybrid?.linearPct ?? 0
            const fullPct = hybrid?.fullPct ?? 100
            const totalSlots = 8
            const linearSlots = Math.round((linearPct / 100) * totalSlots)
            return (
              <>
                <div className="flex items-center justify-between text-xs">
                  <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                    层间结构配比（8 层示意周期）
                  </span>
                  <span className="tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                    线性/局部层 {linearPct}% · 全局注意力 {fullPct}%
                  </span>
                </div>

                <div className="grid grid-cols-8 gap-1.5">
                  {Array.from({ length: totalSlots }).map((_, idx) => {
                    const isLinear = idx < linearSlots
                    return (
                      <div
                        key={idx}
                        className="rounded-lg py-2.5 text-center text-[10px] font-semibold border"
                        style={{
                          backgroundColor: isLinear ? 'var(--accent-soft)' : 'var(--bg-surface)',
                          borderColor: isLinear ? 'var(--accent)' : 'var(--border-strong)',
                          color: isLinear ? 'var(--accent-text)' : 'var(--text-primary)',
                        }}
                      >
                        L{idx + 1}
                        <div className="text-[9px] font-normal mt-0.5 opacity-80">
                          {isLinear ? '线性/窗' : '全Attn'}
                        </div>
                      </div>
                    )
                  })}
                </div>

                <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {hybrid?.summary ??
                    `${node.fullName} 当前主要依赖传统或压缩全局注意力；而在 Qwen3.5、Kimi Linear、MiniMax-01 等混合路线中，高比例线性层可将长序列吞吐保持近 O(N) 增长。`}
                </p>
              </>
            )
          })()}
        </div>
      )}

      {/* Tab 4: Reasoning Test-Time Compute */}
      {activeTab === 'reasoning-ttc' && (
        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <label className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
              思考预算：<span className="font-semibold" style={{ color: 'var(--accent-text)' }}>{currentBudget.label}</span>
            </label>
            <input
              type="range"
              min={0}
              max={budgetProfiles.length - 1}
              value={thinkingBudgetIdx}
              onChange={(e) => setThinkingBudgetIdx(Number(e.target.value))}
              className="w-40 accent-[var(--accent)] cursor-pointer"
              aria-label="思考预算滑块"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border p-3" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}>
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>复杂推理示意得分</div>
              <div className="mt-1 text-xl font-semibold tabular-nums" style={{ color: 'var(--accent-text)' }}>
                {simulatedScore}%
              </div>
              <div className="mt-2 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                <div className="h-full rounded-full transition-all duration-300" style={{ width: `${simulatedScore}%`, backgroundColor: 'var(--accent)' }} />
              </div>
            </div>

            <div className="rounded-xl border p-3" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}>
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>相对 Token 耗时倍数</div>
              <div className="mt-1 text-xl font-semibold tabular-nums" style={{ color: 'var(--text-primary)' }}>
                {currentBudget.speedFactor}
              </div>
              <div className="mt-1 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                {reasoning?.thinkingTokens ?? '按任务动态分配思维链'}
              </div>
            </div>
          </div>

          <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {reasoning?.summary ??
              '延长 Test-Time Compute 允许模型进行步骤回溯与自我校验，代价比则是更高的总输出 Token 与响应等待时间。'}
          </p>
        </div>
      )}
    </div>
  )
}

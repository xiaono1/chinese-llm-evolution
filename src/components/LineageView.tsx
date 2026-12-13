import { ArrowUpRight } from 'lucide-react'
import { MODEL_FAMILIES, MODEL_NODES } from '../data/models'
import type { ModelNode } from '../types/model'

interface LineageViewProps {
  onSelectModel: (node: ModelNode) => void
}

export function LineageView({ onSelectModel }: LineageViewProps) {
  return (
    <div className="space-y-8 pb-8">
      <section className="pt-2">
        <div className="text-[11px] font-medium tracking-[0.16em] uppercase" style={{ color: 'var(--text-muted)' }}>
          LINEAGE / 家族纵向谱系
        </div>
        <h1 className="font-editorial text-3xl font-semibold mt-2" style={{ color: 'var(--text-primary)' }}>
          六个家族如何各自完成架构跃迁
        </h1>
        <p className="mt-2 text-sm max-w-2xl leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          按家族纵向铺开每一代代表版本的参数规模、注意力演进与核心定位，点击任意卡片即可打开完整拆解抽屉。
        </p>
      </section>

      <div className="space-y-6">
        {MODEL_FAMILIES.map((family) => {
          const nodes = MODEL_NODES.filter((n) => n.family === family.id).sort((a, b) => a.sortKey - b.sortKey)
          return (
            <section
              key={family.id}
              className="rounded-3xl border p-5 sm:p-6"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center font-semibold text-base"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      color: family.color,
                    }}
                  >
                    {family.shortMark}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
                        {family.name} · {family.zhName}
                      </h2>
                      <span className="text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
                        起始 {family.originYear}
                      </span>
                    </div>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                      {family.tagline}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-medium tabular-nums shrink-0" style={{ color: 'var(--text-muted)' }}>
                  共 {nodes.length} 个收录版本
                </span>
              </div>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {nodes.map((node) => (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => onSelectModel(node)}
                    className="text-left rounded-2xl border p-4 transition-all cursor-pointer group hover:border-[var(--accent)]"
                    style={{
                      backgroundColor: 'var(--bg-page)',
                      borderColor: 'var(--border-hairline)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] tabular-nums font-medium" style={{ color: 'var(--text-muted)' }}>
                        {node.date}
                        {node.branchLabel ? ` · ↳ ${node.branchLabel}` : ''}
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 opacity-40 group-hover:opacity-100 transition-opacity" style={{ color: 'var(--accent-text)' }} />
                    </div>

                    <div className="mt-1.5 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: family.color }} />
                      <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                        {node.fullName}
                      </span>
                    </div>

                    <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {node.deltaSummary}
                    </p>

                    <div className="mt-3 pt-2.5 border-t grid grid-cols-2 gap-2 text-[11px]" style={{ borderColor: 'var(--border-hairline)' }}>
                      <div>
                        <span style={{ color: 'var(--text-muted)' }}>总参 / 激活：</span>
                        <span className="font-medium tabular-nums" style={{ color: 'var(--text-primary)' }}>
                          {node.specs.totalParams} / {node.specs.activeParams}
                        </span>
                      </div>
                      <div className="truncate">
                        <span style={{ color: 'var(--text-muted)' }}>窗口：</span>
                        <span className="font-medium tabular-nums" style={{ color: 'var(--text-primary)' }}>
                          {node.specs.contextWindow}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}

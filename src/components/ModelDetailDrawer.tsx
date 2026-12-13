import { useEffect } from 'react'
import { ArrowLeft, ArrowRight, ExternalLink, X } from 'lucide-react'
import { MODEL_FAMILIES, MODEL_NODES } from '../data/models'
import type { ModelNode } from '../types/model'
import { MechanismDemo } from './MechanismDemo'

interface ModelDetailDrawerProps {
  node: ModelNode | null
  onClose: () => void
  onSelectNode: (node: ModelNode) => void
}

export function ModelDetailDrawer({ node, onClose, onSelectNode }: ModelDetailDrawerProps) {
  useEffect(() => {
    if (!node) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [node, onClose])

  if (!node) return null

  const family = MODEL_FAMILIES.find((f) => f.id === node.family)
  const compareNode = node.compareToId ? MODEL_NODES.find((m) => m.id === node.compareToId) : undefined

  const familySequence = MODEL_NODES.filter((m) => m.family === node.family).sort(
    (a, b) => a.sortKey - b.sortKey,
  )
  const currentIdx = familySequence.findIndex((m) => m.id === node.id)
  const prevNode = currentIdx > 0 ? familySequence[currentIdx - 1] : null
  const nextNode = currentIdx >= 0 && currentIdx < familySequence.length - 1 ? familySequence[currentIdx + 1] : null

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={node.fullName}>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/35 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <div
        className="relative z-10 w-full max-w-2xl h-full overflow-y-auto border-l p-5 sm:p-7 space-y-6"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-strong)',
          boxShadow: 'var(--shadow-drawer)',
        }}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-medium"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  color: family?.color,
                }}
              >
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: family?.color }} />
                {family?.name} · {family?.zhName}
              </span>
              <span className="tabular-nums font-medium" style={{ color: 'var(--text-muted)' }}>
                {node.date}
              </span>
              {node.branchLabel && (
                <span
                  className="px-2 py-0.5 rounded-full text-[11px] font-medium"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' }}
                >
                  ↳ {node.branchLabel}
                </span>
              )}
              <span
                className="px-2 py-0.5 rounded-full border text-[11px]"
                style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
              >
                {node.specs.license}
              </span>
            </div>

            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold mt-2.5" style={{ color: 'var(--text-primary)' }}>
              {node.fullName}
            </h2>
            <p className="mt-1 text-xs sm:text-sm font-medium" style={{ color: 'var(--accent-text)' }}>
              {node.specs.highlightTag}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl border transition-colors cursor-pointer shrink-0"
            style={{
              backgroundColor: 'var(--bg-page)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-secondary)',
            }}
            aria-label="关闭详情抽屉"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Specs Snapshot */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {[
            { label: '总参数规模', value: node.specs.totalParams },
            { label: '单步激活参数', value: node.specs.activeParams },
            { label: '上下文窗口', value: node.specs.contextWindow },
            { label: '注意力机制', value: node.specs.attention },
          ].map((spec) => (
            <div
              key={spec.label}
              className="rounded-xl border p-3"
              style={{
                backgroundColor: 'var(--bg-page)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {spec.label}
              </div>
              <div className="mt-1 text-xs sm:text-sm font-semibold tabular-nums leading-snug" style={{ color: 'var(--text-primary)' }}>
                {spec.value}
              </div>
            </div>
          ))}
        </div>

        {/* Comparison vs Reference Node */}
        {compareNode && (
          <div
            className="rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            style={{
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'color-mix(in srgb, var(--accent) 35%, var(--border-hairline))',
            }}
          >
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-text)' }}>
                对比参考节点：{compareNode.fullName}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs tabular-nums" style={{ color: 'var(--text-primary)' }}>
                <span>
                  总参：{compareNode.specs.totalParams} → <strong>{node.specs.totalParams}</strong>
                </span>
                <span>
                  激活：{compareNode.specs.activeParams} → <strong>{node.specs.activeParams}</strong>
                </span>
                <span>
                  窗口：{compareNode.specs.contextWindow} → <strong>{node.specs.contextWindow}</strong>
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSelectNode(compareNode)}
              className="px-3 py-1.5 rounded-xl text-xs font-medium shrink-0 cursor-pointer border"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            >
              查看 {compareNode.name}
            </button>
          </div>
        )}

        {/* 4 Structured Analysis Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            { num: '01 / 问题', title: '要解决什么瓶颈', body: node.analysis.problem },
            { num: '02 / 机制', title: '核心技术做法', body: node.analysis.mechanism },
            { num: '03 / 影响', title: '带来的代际跃迁', body: node.analysis.impact },
            { num: '04 / 代价', title: '取舍与工程边界', body: node.analysis.tradeoff },
          ].map((card) => (
            <div
              key={card.num}
              className="rounded-2xl border p-4"
              style={{
                backgroundColor: 'var(--bg-page)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              <div className="text-[11px] font-semibold tracking-wider uppercase" style={{ color: 'var(--accent-text)' }}>
                {card.num}
              </div>
              <div className="text-xs font-semibold mt-0.5" style={{ color: 'var(--text-primary)' }}>
                {card.title}
              </div>
              <p className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {card.body}
              </p>
            </div>
          ))}
        </div>

        {/* Key Changes List */}
        <div
          className="rounded-2xl border p-4 space-y-2.5"
          style={{
            backgroundColor: 'var(--bg-page)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <div className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
            核心模块变化 · FFN / {node.specs.ffn}
          </div>
          <div className="space-y-2">
            {node.changes.map((c) => (
              <div key={c.label} className="flex items-start gap-2.5 text-xs">
                <span
                  className="px-1.5 py-0.5 rounded text-[10px] font-semibold shrink-0 mt-0.5"
                  style={{
                    backgroundColor: c.isNew ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                    color: c.isNew ? 'var(--accent-text)' : 'var(--text-muted)',
                  }}
                >
                  {c.isNew ? 'NEW' : '演进'}
                </span>
                <div>
                  <span className="font-semibold mr-1.5" style={{ color: 'var(--text-primary)' }}>
                    {c.label}：
                  </span>
                  <span style={{ color: 'var(--text-secondary)' }}>{c.detail}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive Mechanism Simulator */}
        <MechanismDemo node={node} />

        {/* Evidence Links */}
        <div className="space-y-2">
          <div className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
            公开资料与原始出处
          </div>
          <div className="flex flex-wrap gap-2">
            {node.evidence.map((ev) => (
              <a
                key={ev.url + ev.label}
                href={ev.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs transition-colors hover:border-[var(--accent)]"
                style={{
                  backgroundColor: 'var(--bg-page)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--text-primary)',
                }}
              >
                <span className="text-[10px] px-1.5 py-0.5 rounded" style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-muted)' }}>
                  {ev.kind}
                </span>
                <span>{ev.label}</span>
                <ExternalLink className="w-3 h-3 opacity-60" />
              </a>
            ))}
          </div>
        </div>

        {/* Prev / Next Navigation */}
        <div className="pt-4 border-t flex items-center justify-between gap-3" style={{ borderColor: 'var(--border-hairline)' }}>
          {prevNode ? (
            <button
              type="button"
              onClick={() => onSelectNode(prevNode)}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-medium cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-page)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>上一代：{prevNode.name}</span>
            </button>
          ) : (
            <div />
          )}

          {nextNode ? (
            <button
              type="button"
              onClick={() => onSelectNode(nextNode)}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium cursor-pointer"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-ink)',
              }}
            >
              <span>下一代：{nextNode.name}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <div />
          )}
        </div>
      </div>
    </div>
  )
}

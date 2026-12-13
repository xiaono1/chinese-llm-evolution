import { useEffect, useMemo, useRef, useState } from 'react'
import { Moon, Search, Sun, X } from 'lucide-react'
import { MODEL_FAMILIES, MODEL_NODES } from '../data/models'
import type { ModelNode, ViewMode } from '../types/model'

interface TopBarProps {
  activeView: ViewMode
  theme: 'light' | 'dark'
  onToggleTheme: () => void
  onSelectModel: (model: ModelNode) => void
}

const VIEW_LABELS: Record<ViewMode, string> = {
  overview: '演进全景',
  lineage: '模型谱系',
  sources: '资料与口径',
}

export function TopBar({ activeView, theme, onToggleTheme, onSelectModel }: TopBarProps) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
        setOpen(true)
      } else if (e.key === 'Escape') {
        setOpen(false)
        inputRef.current?.blur()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return MODEL_NODES.filter((m) => {
      const fam = MODEL_FAMILIES.find((f) => f.id === m.family)
      const haystack = [
        m.name,
        m.fullName,
        m.deltaSummary,
        m.specs.attention,
        m.specs.ffn,
        m.specs.highlightTag,
        fam?.name ?? '',
        fam?.zhName ?? '',
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    }).slice(0, 8)
  }, [query])

  return (
    <div
      className="sticky top-0 lg:top-0 z-20 border-b px-4 sm:px-8 py-3 backdrop-blur-md"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-page) 88%, transparent)',
        borderColor: 'var(--border-hairline)',
      }}
    >
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
          <span>探索</span>
          <span>/</span>
          <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
            {VIEW_LABELS[activeView]}
          </span>
        </div>

        <div className="flex items-center gap-2.5 flex-1 justify-end max-w-md">
          <div ref={containerRef} className="relative flex-1 max-w-xs">
            <div
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-colors"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: open ? 'var(--accent)' : 'var(--border-hairline)',
              }}
            >
              <Search className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--text-muted)' }} />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onFocus={() => setOpen(true)}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setOpen(true)
                }}
                placeholder="搜索模型或技术 (如 MLA、KDA)"
                className="w-full bg-transparent text-xs sm:text-sm outline-none"
                style={{ color: 'var(--text-primary)' }}
                aria-label="搜索模型或技术"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="p-0.5 rounded hover:opacity-75 cursor-pointer"
                  aria-label="清空搜索"
                >
                  <X className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} />
                </button>
              ) : (
                <kbd
                  className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] rounded border font-mono whitespace-nowrap shrink-0"
                  style={{
                    color: 'var(--text-muted)',
                    borderColor: 'var(--border-hairline)',
                    backgroundColor: 'var(--bg-subtle)',
                  }}
                >
                  ⌘ K
                </kbd>
              )}
            </div>

            {open && query.trim() && (
              <div
                className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border p-2 shadow-xl z-40"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-strong)',
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                {matches.length === 0 ? (
                  <div className="px-3 py-4 text-xs text-center" style={{ color: 'var(--text-muted)' }}>
                    没有找到匹配「{query}」的模型或技术关键词
                  </div>
                ) : (
                  <div className="space-y-1 max-h-80 overflow-y-auto">
                    {matches.map((node) => {
                      const fam = MODEL_FAMILIES.find((f) => f.id === node.family)
                      return (
                        <button
                          key={node.id}
                          type="button"
                          onClick={() => {
                            onSelectModel(node)
                            setOpen(false)
                            setQuery('')
                          }}
                          className="w-full text-left px-3 py-2 rounded-xl flex items-center justify-between gap-3 transition-colors cursor-pointer hover:bg-[var(--bg-subtle)]"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{ backgroundColor: fam?.color }}
                              />
                              <span className="text-xs font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                                {node.fullName}
                              </span>
                            </div>
                            <div className="text-[11px] truncate mt-0.5 pl-4" style={{ color: 'var(--text-secondary)' }}>
                              {node.specs.attention} · {node.deltaSummary}
                            </div>
                          </div>
                          <span
                            className="text-[11px] tabular-nums shrink-0 font-medium px-2 py-0.5 rounded-md"
                            style={{
                              backgroundColor: 'var(--bg-subtle)',
                              color: 'var(--text-secondary)',
                            }}
                          >
                            {node.specs.totalParams} / {node.specs.activeParams}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            className="p-2 rounded-xl border transition-colors cursor-pointer shrink-0"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-secondary)',
            }}
            title={theme === 'light' ? '切换深色模式' : '切换浅色模式'}
            aria-label={theme === 'light' ? '切换深色模式' : '切换浅色模式'}
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  )
}

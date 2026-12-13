import { BookOpen, Compass, GitBranch, Layers } from 'lucide-react'
import type { ViewMode } from '../types/model'

interface SidebarProps {
  activeView: ViewMode
  onSelectView: (view: ViewMode) => void
  onStartTour: () => void
}

const NAV_ITEMS: { id: ViewMode; label: string; index: string; icon: typeof Compass; desc: string }[] = [
  { id: 'overview', label: '演进全景', index: '01', icon: Compass, desc: '六大路线时间地图' },
  { id: 'lineage', label: '模型谱系', index: '02', icon: GitBranch, desc: '按家族纵览代际变化' },
  { id: 'sources', label: '资料与口径', index: '03', icon: BookOpen, desc: '收录标准与 GitHub 部署' },
]

export function Sidebar({ activeView, onSelectView, onStartTour }: SidebarProps) {
  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside
        className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:justify-between border-r px-5 py-6 sticky top-0 h-screen"
        style={{
          backgroundColor: 'var(--bg-page)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div>
          <button
            type="button"
            onClick={() => onSelectView('overview')}
            className="flex items-center gap-3 text-left group cursor-pointer w-full"
          >
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center font-editorial text-lg font-semibold shrink-0 transition-transform group-hover:scale-105"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent-text)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              a°
            </div>
            <div>
              <div className="text-base font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                开源模型图谱
              </div>
              <div className="text-[10px] tracking-[0.18em] uppercase font-medium" style={{ color: 'var(--text-muted)' }}>
                OPEN MODEL ATLAS
              </div>
            </div>
          </button>

          <div className="mt-8">
            <div
              className="px-2.5 mb-2.5 text-[11px] font-medium tracking-[0.12em] uppercase"
              style={{ color: 'var(--text-muted)' }}
            >
              主要导航
            </div>
            <nav className="space-y-1.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon
                const isActive = activeView === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectView(item.id)}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition-all cursor-pointer"
                    style={{
                      backgroundColor: isActive ? 'var(--accent)' : 'transparent',
                      color: isActive ? 'var(--accent-ink)' : 'var(--text-primary)',
                    }}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 shrink-0 opacity-90" />
                      <div className="min-w-0">
                        <div className="text-sm font-medium leading-tight">{item.label}</div>
                        <div
                          className="text-[11px] truncate mt-0.5"
                          style={{
                            color: isActive ? 'var(--accent-ink)' : 'var(--text-muted)',
                            opacity: isActive ? 0.82 : 1,
                          }}
                        >
                          {item.desc}
                        </div>
                      </div>
                    </div>
                    <span
                      className="text-[11px] tabular-nums font-medium ml-2"
                      style={{
                        color: isActive ? 'var(--accent-ink)' : 'var(--text-muted)',
                        opacity: isActive ? 0.85 : 1,
                      }}
                    >
                      {item.index}
                    </span>
                  </button>
                )
              })}
            </nav>
          </div>

          <div
            className="mt-7 rounded-2xl p-4 border"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--accent-text)' }}>
              <Layers className="w-3.5 h-3.5" />
              <span>路线主线导览</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              从 Dense 起点出发，用 5 个技术章节串起 MoE、MLA 压缩、混合线性注意力与推理 RL。
            </p>
            <button
              type="button"
              onClick={onStartTour}
              className="mt-3 w-full py-2 px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent-text)',
              }}
            >
              开启一分钟导览 →
            </button>
          </div>
        </div>

        <div className="pt-4 border-t text-[11px] leading-relaxed" style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-muted)' }}>
          <div>纯静态架构 · 支持 GitHub Pages</div>
          <div className="mt-0.5">聚焦中国开源大模型技术演进</div>
        </div>
      </aside>

      {/* Mobile / Tablet Header Nav */}
      <header
        className="lg:hidden border-b px-4 py-3 sticky top-0 z-30 backdrop-blur-md"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-page) 90%, transparent)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelectView('overview')}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <span
              className="w-8 h-8 rounded-lg flex items-center justify-center font-editorial text-base font-semibold"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent-text)',
              }}
            >
              a°
            </span>
            <div>
              <div className="text-sm font-semibold leading-none" style={{ color: 'var(--text-primary)' }}>
                开源模型图谱
              </div>
              <div className="text-[9px] tracking-[0.16em] uppercase mt-1" style={{ color: 'var(--text-muted)' }}>
                OPEN MODEL ATLAS
              </div>
            </div>
          </button>

          <nav className="flex items-center gap-1.5 overflow-x-auto">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              const isActive = activeView === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectView(item.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer transition-colors"
                  style={{
                    backgroundColor: isActive ? 'var(--accent)' : 'var(--bg-surface)',
                    color: isActive ? 'var(--accent-ink)' : 'var(--text-secondary)',
                    border: `1px solid ${isActive ? 'var(--accent)' : 'var(--border-hairline)'}`,
                  }}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              )
            })}
          </nav>
        </div>
      </header>
    </>
  )
}

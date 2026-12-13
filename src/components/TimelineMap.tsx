import { useMemo, useState } from 'react'
import { ArrowRight, Check, ChevronLeft, ChevronRight, Link2, Sparkles, X } from 'lucide-react'
import { MODEL_FAMILIES, MODEL_NODES, SNAPSHOT_META, TECHNICAL_CHAPTERS } from '../data/models'
import type { ChapterId, FamilyId, ModelNode } from '../types/model'

interface TimelineMapProps {
  activeChapter: ChapterId
  onChangeChapter: (chapter: ChapterId) => void
  selectedModelId: string | null
  onSelectModel: (node: ModelNode) => void
  tourOpen: boolean
  onToggleTour: (open: boolean) => void
  onSwitchToSources: () => void
}

export function TimelineMap({
  activeChapter,
  onChangeChapter,
  selectedModelId,
  onSelectModel,
  tourOpen,
  onToggleTour,
  onSwitchToSources,
}: TimelineMapProps) {
  const [nodeDensity, setNodeDensity] = useState<'milestones' | 'all'>('milestones')
  const [familyFilter, setFamilyFilter] = useState<FamilyId | 'all'>('all')
  const [showBranches, setShowBranches] = useState(true)
  const [copied, setCopied] = useState(false)

  const storyChapters = TECHNICAL_CHAPTERS.filter((c) => c.id !== 'all')
  const activeStoryIndex = storyChapters.findIndex((c) => c.id === activeChapter)
  const currentStoryChapter = activeStoryIndex >= 0 ? storyChapters[activeStoryIndex] : null

  const visibleFamilies = useMemo(() => {
    if (familyFilter === 'all') return MODEL_FAMILIES
    return MODEL_FAMILIES.filter((f) => f.id === familyFilter)
  }, [familyFilter])

  const familyLanes = useMemo(() => {
    return visibleFamilies.map((family) => {
      const familyNodes = MODEL_NODES.filter((n) => n.family === family.id).sort(
        (a, b) => a.sortKey - b.sortKey,
      )
      const mainNodes = familyNodes.filter(
        (n) => !n.parentNodeId && (nodeDensity === 'all' || n.isMilestone),
      )
      const branchByParent = new Map<string, ModelNode[]>()
      if (showBranches) {
        familyNodes
          .filter((n) => Boolean(n.parentNodeId) && (nodeDensity === 'all' || n.isMilestone))
          .forEach((b) => {
            const pid = b.parentNodeId!
            const arr = branchByParent.get(pid) ?? []
            arr.push(b)
            branchByParent.set(pid, arr)
          })
      }
      return {
        family,
        mainNodes,
        branchByParent,
      }
    })
  }, [visibleFamilies, nodeDensity, showBranches])

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // Fallback ignored if clipboard blocked
    }
  }

  const handleStepStory = (dir: -1 | 1) => {
    const cur = activeStoryIndex >= 0 ? activeStoryIndex : 0
    const next = Math.max(0, Math.min(storyChapters.length - 1, cur + dir))
    onChangeChapter(storyChapters[next].id)
  }

  const getChapterNodeCount = (chapterId: ChapterId) => {
    if (chapterId === 'all') return MODEL_NODES.length
    return MODEL_NODES.filter((n) => n.chapters.includes(chapterId)).length
  }

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <section className="pt-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-[11px] font-medium tracking-[0.16em] uppercase" style={{ color: 'var(--text-muted)' }}>
            <span className="inline-block w-5 h-px" style={{ backgroundColor: 'var(--border-strong)' }} />
            <span>OPEN MODEL ATLAS / 中国开源模型演进</span>
          </div>
          <span
            className="text-[11px] px-2.5 py-1 rounded-full border font-medium"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-secondary)',
            }}
          >
            GitHub Pages 静态可部署
          </span>
        </div>

        <div className="mt-4 flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div className="max-w-2xl">
            <h1
              className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight leading-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              六条路线，看清每一代的改变。
            </h1>
            <p className="mt-3 text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              沿家族看历史，沿技术主线看共性。先看关键代际转折，再点开任意节点拆解问题、机制、演进影响与代价取舍。
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onToggleTour(true)
                if (activeChapter === 'all') onChangeChapter(storyChapters[0].id)
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-ink)',
              }}
            >
              <span>一分钟导览</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <div className="text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
              {SNAPSHOT_META.familiesCount} 个家族 · {MODEL_NODES.length} 个代表版本 · {SNAPSHOT_META.snapshotDate} 快照
            </div>
          </div>
        </div>

        {/* Technical Chapter Filter Cards */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2.5">
          {TECHNICAL_CHAPTERS.map((chapter) => {
            const isActive = activeChapter === chapter.id
            const count = getChapterNodeCount(chapter.id)
            return (
              <button
                key={chapter.id}
                type="button"
                onClick={() => {
                  onChangeChapter(chapter.id)
                  if (chapter.id === 'all') {
                    onToggleTour(false)
                  }
                }}
                className="text-left rounded-2xl border p-3.5 transition-all cursor-pointer group"
                style={{
                  backgroundColor: isActive ? 'var(--accent-soft)' : 'var(--bg-surface)',
                  borderColor: isActive ? 'var(--accent)' : 'var(--border-hairline)',
                }}
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold">
                  <span
                    className="tabular-nums"
                    style={{ color: isActive ? 'var(--accent-text)' : 'var(--text-muted)' }}
                  >
                    {chapter.order}
                  </span>
                  <span
                    className="truncate"
                    style={{ color: isActive ? 'var(--accent-text)' : 'var(--text-primary)' }}
                  >
                    {chapter.title}
                  </span>
                </div>
                <div className="mt-1 text-[11px] leading-snug line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                  {chapter.id === 'all' ? chapter.subtitle : `${count} 个节点 · ${chapter.subtitle}`}
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* Guided Tour / Active Chapter Banner */}
      {(tourOpen || currentStoryChapter) && currentStoryChapter && (
        <section
          className="rounded-2xl border p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
          style={{
            backgroundColor: 'var(--accent-soft)',
            borderColor: 'color-mix(in srgb, var(--accent) 45%, var(--border-hairline))',
          }}
        >
          <div className="space-y-1 max-w-3xl">
            <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--accent-text)' }}>
              <Sparkles className="w-3.5 h-3.5" />
              <span className="tabular-nums">
                导览主线 {currentStoryChapter.order} / 0{storyChapters.length} · {currentStoryChapter.title}
              </span>
            </div>
            <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
              {currentStoryChapter.description}
            </p>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              核心结论：{currentStoryChapter.keyTakeaway}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={activeStoryIndex <= 0}
              onClick={() => handleStepStory(-1)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border text-xs font-medium disabled:opacity-40 cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>上一章</span>
            </button>
            <button
              type="button"
              disabled={activeStoryIndex >= storyChapters.length - 1}
              onClick={() => handleStepStory(1)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-medium disabled:opacity-40 cursor-pointer"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-ink)',
              }}
            >
              <span>下一章</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                onToggleTour(false)
                onChangeChapter('all')
              }}
              className="p-1.5 rounded-xl border cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-muted)',
              }}
              title="回到全部路线"
              aria-label="退出导览"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>
      )}

      {/* Main Swimlane Timeline Card */}
      <section
        className="rounded-3xl border p-5 sm:p-7"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
              中国开源模型演进地图
            </h2>
            <p className="mt-1 text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
              节点写明关键架构变化；旁支记录公开确认的推理强化、代码特化或原生多模态衍生路线。点击任意节点打开右侧深解抽屉。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div
              className="inline-flex rounded-xl p-1 border text-xs"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              <button
                type="button"
                onClick={() => setNodeDensity('milestones')}
                className="px-3 py-1 rounded-lg font-medium transition-colors cursor-pointer"
                style={{
                  backgroundColor: nodeDensity === 'milestones' ? 'var(--bg-surface)' : 'transparent',
                  color: nodeDensity === 'milestones' ? 'var(--text-primary)' : 'var(--text-muted)',
                }}
              >
                关键里程碑
              </button>
              <button
                type="button"
                onClick={() => setNodeDensity('all')}
                className="px-3 py-1 rounded-lg font-medium transition-colors cursor-pointer"
                style={{
                  backgroundColor: nodeDensity === 'all' ? 'var(--bg-surface)' : 'transparent',
                  color: nodeDensity === 'all' ? 'var(--text-primary)' : 'var(--text-muted)',
                }}
              >
                全部代表节点
              </button>
            </div>

            <button
              type="button"
              onClick={handleCopyShareLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-secondary)',
              }}
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Link2 className="w-3.5 h-3.5" />}
              <span>{copied ? '已复制链接' : '复制链接'}</span>
            </button>
          </div>
        </div>

        {/* Family Pills + Branch Checkbox */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pb-5 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setFamilyFilter('all')}
              className="px-3 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer"
              style={{
                backgroundColor: familyFilter === 'all' ? 'var(--text-primary)' : 'var(--bg-subtle)',
                color: familyFilter === 'all' ? 'var(--bg-page)' : 'var(--text-secondary)',
              }}
            >
              六个家族
            </button>
            {MODEL_FAMILIES.map((fam) => {
              const isSelected = familyFilter === fam.id
              return (
                <button
                  key={fam.id}
                  type="button"
                  onClick={() => setFamilyFilter(isSelected ? 'all' : fam.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer"
                  style={{
                    backgroundColor: isSelected ? 'var(--accent-soft)' : 'var(--bg-surface)',
                    borderColor: isSelected ? fam.color : 'var(--border-hairline)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: fam.color }} />
                  <span>{fam.name}</span>
                </button>
              )
            })}
          </div>

          <label className="inline-flex items-center gap-2 text-xs cursor-pointer select-none" style={{ color: 'var(--text-secondary)' }}>
            <input
              type="checkbox"
              checked={showBranches}
              onChange={(e) => setShowBranches(e.target.checked)}
              className="rounded accent-[var(--accent)] w-3.5 h-3.5 cursor-pointer"
            />
            <span>显示训练与模态分支</span>
          </label>
        </div>

        {/* Swimlane Rows */}
        <div className="divide-y" style={{ borderColor: 'var(--border-hairline)' }}>
          {familyLanes.map(({ family, mainNodes, branchByParent }) => (
            <div key={family.id} className="py-6 first:pt-6 last:pb-2 flex flex-col lg:flex-row lg:items-start gap-5">
              {/* Left Family Identity */}
              <div className="lg:w-44 shrink-0 flex items-center gap-3">
                <div
                  className="w-9 h-9 rounded-xl border flex items-center justify-center text-sm font-semibold shrink-0"
                  style={{
                    borderColor: 'var(--border-hairline)',
                    backgroundColor: 'var(--bg-subtle)',
                    color: family.color,
                  }}
                >
                  {family.shortMark}
                </div>
                <div>
                  <div className="text-sm font-semibold leading-tight" style={{ color: 'var(--text-primary)' }}>
                    {family.name}
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    {family.zhName}
                  </div>
                </div>
              </div>

              {/* Horizontal Scrollable Track */}
              <div className="flex-1 overflow-x-auto pb-2">
                <div className="relative flex items-start gap-3.5 min-w-max pr-3">
                  {mainNodes.map((node, idx) => {
                    const isMatchChapter =
                      activeChapter === 'all' || node.chapters.includes(activeChapter)
                    const isSelected = selectedModelId === node.id
                    const branches = branchByParent.get(node.id) ?? []

                    return (
                      <div key={node.id} className="relative flex flex-col items-start w-36 shrink-0">
                        {/* Connecting Line to Next Node */}
                        {idx < mainNodes.length - 1 && (
                          <div
                            className="absolute top-[25px] left-2 right-[-16px] h-px pointer-events-none"
                            style={{ backgroundColor: 'var(--border-strong)' }}
                          />
                        )}

                        {/* Main Clickable Node */}
                        <button
                          type="button"
                          onClick={() => onSelectModel(node)}
                          className="group text-left w-full rounded-2xl p-2 -m-2 transition-all cursor-pointer"
                          style={{
                            opacity: isMatchChapter ? 1 : 0.32,
                            backgroundColor: isSelected ? 'var(--accent-soft)' : 'transparent',
                          }}
                        >
                          <div className="text-[11px] tabular-nums font-medium" style={{ color: 'var(--text-muted)' }}>
                            {node.date}
                          </div>

                          <div className="mt-1.5 flex items-center gap-2 relative z-10">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0 transition-transform group-hover:scale-125"
                              style={{
                                backgroundColor: family.color,
                                boxShadow: isSelected
                                  ? `0 0 0 4px color-mix(in srgb, ${family.color} 28%, transparent)`
                                  : '0 0 0 3px var(--bg-surface)',
                              }}
                            />
                            <span
                              className="text-sm font-semibold tracking-tight group-hover:underline"
                              style={{ color: 'var(--text-primary)' }}
                            >
                              {node.name}
                            </span>
                          </div>

                          <div
                            className="mt-1.5 text-xs leading-snug line-clamp-2"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            {node.deltaSummary}
                          </div>

                          <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                            <span
                              className="text-[10px] tabular-nums px-1.5 py-0.5 rounded-md font-medium"
                              style={{
                                backgroundColor: 'var(--bg-subtle)',
                                color: 'var(--text-secondary)',
                              }}
                            >
                              {node.specs.totalParams} / {node.specs.activeParams}
                            </span>
                          </div>
                        </button>

                        {/* Sub-branches (R1, K2.5, M1, Coder-Next...) */}
                        {branches.length > 0 && (
                          <div className="mt-3 pl-2.5 border-l space-y-1.5 w-full" style={{ borderColor: 'var(--border-strong)' }}>
                            {branches.map((branch) => {
                              const branchMatches =
                                activeChapter === 'all' || branch.chapters.includes(activeChapter)
                              const branchSelected = selectedModelId === branch.id
                              return (
                                <button
                                  key={branch.id}
                                  type="button"
                                  onClick={() => onSelectModel(branch)}
                                  className="w-full text-left px-2 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer block"
                                  style={{
                                    opacity: branchMatches ? 1 : 0.35,
                                    backgroundColor: branchSelected
                                      ? 'var(--accent-soft)'
                                      : 'color-mix(in srgb, var(--bg-subtle) 65%, transparent)',
                                    color: family.color,
                                  }}
                                >
                                  ↳ {branch.name} · {branch.branchLabel ?? branch.deltaSummary}
                                </button>
                              )
                            })}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom Quick-Action & Methodology Strip */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 pb-6">
        <div
          className="rounded-2xl border p-5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <div className="text-[11px] font-semibold tracking-wider uppercase" style={{ color: 'var(--accent-text)' }}>
            01 / 看懂一次变化
          </div>
          <h3 className="mt-1.5 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            四段式技术拆解
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            每个版本都按「解决什么问题 → 核心机制 → 演进影响 → 代价与取舍」结构化呈现，避免参数堆砌。
          </p>
        </div>

        <div
          className="rounded-2xl border p-5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <div className="text-[11px] font-semibold tracking-wider uppercase" style={{ color: 'var(--accent-text)' }}>
            02 / 理解计算原理
          </div>
          <h3 className="mt-1.5 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            交互式机制演示
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            抽屉内置 MoE 专家路由网格、MHA/GQA/MLA 显存滑块、混合注意力层级配比与测试时推理计算演示。
          </p>
        </div>

        <div
          className="rounded-2xl border p-5 flex flex-col justify-between"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <div>
            <div className="text-[11px] font-semibold tracking-wider uppercase" style={{ color: 'var(--accent-text)' }}>
              03 / 阅读资料边界
            </div>
            <h3 className="mt-1.5 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              公开口径与 GitHub 部署
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              所有规格附带技术报告或开源仓库来源，且整站为纯静态构建，可直接免费托管至 GitHub Pages。
            </p>
          </div>
          <button
            type="button"
            onClick={onSwitchToSources}
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold cursor-pointer self-start"
            style={{ color: 'var(--accent-text)' }}
          >
            <span>查看资料与部署说明</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>
    </div>
  )
}

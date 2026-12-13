import { CheckCircle2, Database, GitBranch, Globe } from 'lucide-react'
import { MODEL_FAMILIES, MODEL_NODES } from '../data/models'

export function SourcesView() {
  return (
    <div className="space-y-8 pb-10 max-w-4xl">
      <section className="pt-2">
        <div className="text-[11px] font-medium tracking-[0.16em] uppercase" style={{ color: 'var(--text-muted)' }}>
          METHODOLOGY & DEPLOYMENT / 资料口径与部署
        </div>
        <h1 className="font-editorial text-3xl font-semibold mt-2" style={{ color: 'var(--text-primary)' }}>
          资料边界、统计口径与 GitHub 托管方案
        </h1>
        <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          本站聚焦中国开源大模型公开可验证的技术演进轨迹，所有数据均以静态 TypeScript 模块维护，零后端依赖，可一键部署到 GitHub Pages。
        </p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          className="rounded-2xl border p-5"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
        >
          <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            <Database className="w-4 h-4" style={{ color: 'var(--accent-text)' }} />
            <span>收录范围与口径</span>
          </div>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            <li>• 收录 {MODEL_FAMILIES.length} 个主流开源家族共 {MODEL_NODES.length} 个代表版本与核心衍生分支。</li>
            <li>• 仅依据官方技术报告（arXiv）、官方博客、GitHub 仓库及 Hugging Face 模型卡片公开披露的参数口径。</li>
            <li>• 交互式演示（如 MoE 路由网格与 KV 显存估算）用于直观理解机制比例与缩放趋势，不替代真实硬件基准实测。</li>
          </ul>
        </div>

        <div
          className="rounded-2xl border p-5"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
        >
          <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            <Globe className="w-4 h-4" style={{ color: 'var(--accent-text)' }} />
            <span>GitHub Pages 免费部署步骤</span>
          </div>
          <ol className="mt-3 space-y-2 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            <li>1. 项目已配置 <code>base: './'</code> 相对路径与 Hash 路由，构建产物可直接作为静态站点托管。</li>
            <li>2. 可直接通过 <code>gh-pages</code> 分支托管构建产物，在 <strong>Settings → Pages</strong> 中选择该分支即可上线。</li>
            <li>3. 如需 Actions 自动部署，可在 GitHub 网页端将 <code>docs/github-pages-workflow.yml</code> 移入 <code>.github/workflows/</code>。</li>
          </ol>
        </div>
      </div>

      <section
        className="rounded-3xl border p-5 sm:p-6"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
      >
        <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
          <GitBranch className="w-4 h-4" style={{ color: 'var(--accent-text)' }} />
          <span>如何扩展新模型节点</span>
        </div>
        <p className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          所有模型卡片均声明式存储在 <code>src/data/models.ts</code> 中。新增一个版本只需向 <code>MODEL_NODES</code> 数组追加一条记录（含日期、家族、参数规格、四段式解析与演示参数），时间轴、搜索、谱系视图与详情抽屉会自动联动更新。
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {MODEL_FAMILIES.map((f) => (
            <span
              key={f.id}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs"
              style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
            >
              <CheckCircle2 className="w-3.5 h-3.5" style={{ color: f.color }} />
              <span>{f.name}</span>
            </span>
          ))}
        </div>
      </section>
    </div>
  )
}

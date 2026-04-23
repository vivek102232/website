import { cn } from "../utils/cn"

const menu = [
  { id: "dashboard", label: "Dashboard", icon: "◆", badge: null },
  { id: "report", label: "New report", icon: "＋", badgeKey: "reports" },
  { id: "history", label: "History", icon: "📜", badgeKey: null },
  { id: "reports", label: "Summary", icon: "📊", badgeKey: null },
]

function scrollToSection(sectionId) {
  const el = document.getElementById(`section-${sectionId}`)
  el?.scrollIntoView({ behavior: "smooth", block: "start" })
}

export function DashboardSidebar({
  activeSection = "overview",
  onNavigate = scrollToSection,
  reportCount = 0,
  userEmail = "",
  onLogout,
}) {
  return (
    <aside className="flex h-full min-h-0 w-[min(20vw,280px)] min-w-[220px] shrink-0 flex-col border-r border-white/30 bg-white/45 px-4 py-6 backdrop-blur-xl">
      <div className="flex items-center gap-3 px-2">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-green-400 to-green-600 text-lg font-bold text-white shadow-lg shadow-emerald-600/30">
          +
        </span>
        <div className="min-w-0">
          <p className="truncate text-base font-bold text-slate-800">TriDosha AI</p>
          <p className="truncate text-xs text-gray-500">Wellness</p>
        </div>
      </div>

      <nav className="mt-8 flex-1 space-y-6 overflow-y-auto pr-1">
        <div>
          <p className="px-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-gray-400">Menu</p>
          <ul className="mt-3 space-y-1">
            {menu.map((item) => {
              const isActive = activeSection === item.id
              const badge =
                item.badgeKey === "reports" && reportCount > 0 ? reportCount : item.badge
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    className={cn(
                      "relative flex w-full items-center gap-3 rounded-xl py-2.5 pl-3 pr-2 text-left text-sm font-medium transition",
                      isActive
                        ? "bg-emerald-50/90 text-emerald-900 shadow-sm"
                        : "text-gray-600 hover:bg-white/50 hover:text-slate-800"
                    )}
                  >
                    {isActive ? (
                      <span className="absolute left-0 top-1/2 h-8 w-1 -translate-y-1/2 rounded-full bg-gradient-to-b from-green-400 to-green-600" />
                    ) : null}
                    <span className="text-base opacity-80">{item.icon}</span>
                    <span className="flex-1">{item.label}</span>
                    {badge != null ? (
                      <span className="rounded-lg bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                        {badge}
                      </span>
                    ) : null}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      </nav>

      <div className="relative mt-auto overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-900 via-emerald-800 to-slate-900 p-4 text-white shadow-lg">
        <p className="text-xs font-medium text-emerald-100/90">Tip</p>
        <p className="mt-1 text-sm font-semibold leading-snug">Regular reports make patterns easier to spot early.</p>
      </div>

      <div className="mt-4 border-t border-emerald-100/60 pt-4">
        <p className="truncate px-2 text-xs text-gray-500">{userEmail}</p>
        <button
          type="button"
          onClick={onLogout}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-full border border-emerald-200/80 bg-white/60 py-2.5 text-sm font-semibold text-emerald-900 shadow-sm transition hover:bg-white"
        >
          Logout
        </button>
      </div>
    </aside>
  )
}

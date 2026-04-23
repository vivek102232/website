import { useCallback, useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { DashboardSidebar } from "../components/DashboardSidebar"
import SymptomForm from "../components/SymptomForm"
import RecommendationPanel from "../components/RecommendationPanel"
import ReportSection from "../components/ReportSection"
import { cn } from "../utils/cn"
import {
  computeFitnessScore,
  fitnessStatusLabel,
  getFrequentBuckets,
  getPatternMessages,
  getPreventiveInsight,
  getRecommendationForInput,
  isHistoryEntryFlagged,
  loadHistory,
  saveHistory,
  symptomForStorage,
} from "../utils/recommendationEngine"

function last7DaysSeries(history) {
  const days = []
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    d.setDate(d.getDate() - i)
    const start = d.getTime()
    const end = start + 86400000
    const count = history.filter((h) => {
      const t = new Date(h.date).getTime()
      return t >= start && t < end
    }).length
    days.push({
      count,
      weekday: d.toLocaleDateString(undefined, { weekday: "short" }),
      dateLabel: d.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
    })
  }
  const max = Math.max(1, ...days.map((x) => x.count))
  return { days, max }
}

function scrollToSection(sectionId) {
  const el = document.getElementById(`section-${sectionId}`)
  el?.scrollIntoView({ behavior: "smooth", block: "start" })
}

function ProgressGraph({ history }) {
  const { days, max } = useMemo(() => last7DaysSeries(history), [history])
  const chartMaxPx = 132

  return (
    <div
      id="section-progress"
      className="flex h-full min-h-[15rem] w-full flex-col rounded-3xl border border-white/30 bg-white/40 p-6 shadow-sm backdrop-blur-md lg:min-h-0"
    >
      <div>
        <h2 className="text-lg font-bold text-slate-800">Progress</h2>
        <p className="mt-0.5 text-sm text-gray-500">Reports logged per day · last 7 days</p>
      </div>

      <div className="mt-6 flex min-h-0 flex-1 flex-col">
        <div className="relative flex-1 rounded-2xl bg-emerald-50/40 px-2 pb-3 pt-3 sm:px-4">
          <div className="pointer-events-none absolute inset-x-3 top-3 flex h-[132px] flex-col justify-between sm:inset-x-5">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="border-t border-emerald-100/60" />
            ))}
          </div>

          <div className="relative z-10 flex items-end justify-between gap-1 sm:gap-2">
            {days.map((day, i) => {
              const barPx =
                day.count === 0 ? 6 : Math.round(14 + (day.count / max) * (chartMaxPx - 14))
              return (
                <div key={`${day.weekday}-${i}`} className="flex min-w-0 flex-1 flex-col items-center">
                  <div
                    className="flex h-[152px] w-full flex-col items-center justify-end"
                    title={`${day.count} report${day.count === 1 ? "" : "s"}`}
                  >
                    <span
                      className={cn(
                        "mb-1 text-xs font-bold tabular-nums",
                        day.count > 0 ? "text-emerald-800" : "text-gray-300"
                      )}
                    >
                      {day.count > 0 ? day.count : "–"}
                    </span>
                    <div
                      className={cn(
                        "w-full max-w-[2.5rem] rounded-full bg-gradient-to-t from-emerald-700 via-emerald-500 to-lime-400 shadow-md shadow-emerald-900/10 transition-all duration-500 sm:max-w-11",
                        day.count === 0 && "from-emerald-200/90 via-emerald-100 to-emerald-50 shadow-none"
                      )}
                      style={{ height: `${barPx}px` }}
                    />
                  </div>
                  <p className="mt-2 text-center text-[11px] font-semibold text-slate-600 sm:text-xs">{day.weekday}</p>
                  <p className="text-center text-[10px] text-gray-400">{day.dateLabel}</p>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

function FitnessScoreRing({ percent, status }) {
  const p = Math.min(100, Math.max(0, percent))
  const r = 36
  const dash = 2 * Math.PI * r
  const offset = dash - (dash * p) / 100

  const toneClass =
    status.tone === "emerald"
      ? "text-emerald-700 ring-emerald-100 bg-emerald-50"
      : status.tone === "amber"
        ? "text-amber-800 ring-amber-100 bg-amber-50"
        : "text-rose-700 ring-rose-100 bg-rose-50"

  return (
    <div className="flex min-h-0 flex-1 flex-col rounded-3xl border border-white/30 bg-white/40 p-6 shadow-sm backdrop-blur-md">
      <h2 className="text-lg font-bold text-slate-800">Fitness score</h2>
      <p className="mt-0.5 text-sm text-gray-500">Rule-based score from your reports and repeat patterns</p>
      <div className="mt-5 flex flex-1 flex-col items-center justify-center">
        <div className="relative h-40 w-40 transition-all duration-500 sm:h-44 sm:w-44">
          <svg className="-rotate-90 transform" viewBox="0 0 100 100" aria-hidden>
            <circle cx="50" cy="50" r={r} fill="none" className="text-emerald-100" stroke="currentColor" strokeWidth="10" />
            <circle
              cx="50"
              cy="50"
              r={r}
              fill="none"
              stroke="url(#fitnessScoreGrad)"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={dash}
              strokeDashoffset={offset}
              className="transition-all duration-700 ease-out"
            />
            <defs>
              <linearGradient id="fitnessScoreGrad" x1="0" x2="1" y1="0" y2="1">
                <stop offset="0%" stopColor="#4ade80" />
                <stop offset="100%" stopColor="#059669" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold text-slate-800">{p}%</span>
            <span className="text-xs text-gray-500">Fitness</span>
          </div>
        </div>
        <span
          className={cn(
            "mt-4 rounded-full px-4 py-1.5 text-sm font-semibold ring-1 transition-colors duration-300",
            toneClass
          )}
        >
          {status.label}
        </span>
      </div>
    </div>
  )
}

function HistoryBlock({ history, frequentBuckets, onAddReport }) {
  return (
    <div
      id="section-history"
      className="flex h-full min-h-[15rem] flex-col rounded-3xl border border-white/30 bg-white/40 p-6 shadow-sm backdrop-blur-md lg:min-h-0"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-800">History</h2>
          <p className="mt-0.5 text-sm text-gray-500">Loaded from device · newest first</p>
        </div>
        <button
          type="button"
          onClick={onAddReport}
          className="shrink-0 self-start rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 sm:self-auto"
        >
          + Add report
        </button>
      </div>

      <ul className="mt-4 min-h-0 flex-1 space-y-2 overflow-y-auto pr-1 [-ms-overflow-style:none] [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5">
        {history.length === 0 ? (
          <li className="rounded-2xl border border-dashed border-emerald-200/60 bg-emerald-50/30 px-4 py-8 text-center text-sm text-gray-500">
            No history yet. Add a report above.
          </li>
        ) : (
          history.map((item, index) => {
            const alert = isHistoryEntryFlagged(item, frequentBuckets)
            return (
              <li
                key={`${item.date}-${index}`}
                className="flex items-center gap-3 rounded-2xl border border-emerald-100/50 bg-white/50 px-3 py-2.5 sm:gap-4 sm:px-4 sm:py-3"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-100 to-lime-100 text-sm font-bold text-emerald-800">
                  {(item.symptom || "?").slice(0, 1).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold capitalize text-slate-800">{item.symptom}</p>
                  <p className="truncate text-xs text-gray-500">
                    {new Date(item.date).toLocaleString(undefined, {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                </div>
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold sm:px-3",
                    alert ? "bg-red-50 text-red-700 ring-1 ring-red-100" : "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-100"
                  )}
                >
                  {alert ? "Flagged" : "OK"}
                </span>
              </li>
            )
          })
        )}
      </ul>
    </div>
  )
}

function PatternInsightCards({ messages }) {
  if (!messages.length) return null
  return (
    <div className="space-y-2">
      {messages.map((m) => (
        <div
          key={m.key}
          className="rounded-2xl border border-orange-200/70 bg-orange-50/90 px-4 py-3 text-sm font-medium text-orange-950 shadow-sm"
          role="status"
        >
          {m.message}
        </div>
      ))}
    </div>
  )
}

function PreventiveInsightCard({ text }) {
  if (!text) return null
  return (
    <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/80 px-4 py-3 text-sm leading-relaxed text-emerald-950 shadow-sm">
      <span className="font-semibold text-emerald-900">Insight: </span>
      {text}
    </div>
  )
}

const MOBILE_NAV = [
  { id: "dashboard", label: "Dashboard" },
  { id: "report", label: "Report" },
  { id: "history", label: "History" },
  { id: "reports", label: "Summary" },
]

export default function Dashboard() {
  const navigate = useNavigate()
  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "{}")
    } catch {
      return {}
    }
  }, [])

  const [history, setHistory] = useState([])
  const [lastSubmittedRaw, setLastSubmittedRaw] = useState(null)
  const [activeSection, setActiveSection] = useState("dashboard")

  useEffect(() => {
    setHistory(loadHistory())
  }, [])

  const handleAnalyze = useCallback((rawInput) => {
    const storedSymptom = symptomForStorage(rawInput)
    if (!storedSymptom) return
    const entry = { symptom: storedSymptom, date: new Date().toISOString() }
    setHistory((prev) => {
      const next = [entry, ...prev]
      saveHistory(next)
      return next
    })
    setLastSubmittedRaw(String(rawInput).trim())
  }, [])

  const frequentBuckets = useMemo(() => getFrequentBuckets(history, 3), [history])

  const patternMessages = useMemo(() => getPatternMessages(history, 3), [history])

  const preventiveInsight = useMemo(() => getPreventiveInsight(history), [history])

  const fitnessScore = useMemo(() => computeFitnessScore(history), [history])

  const fitnessStatus = useMemo(() => fitnessStatusLabel(fitnessScore), [fitnessScore])

  const recommendation = useMemo(() => {
    if (lastSubmittedRaw) return getRecommendationForInput(lastSubmittedRaw)
    if (history[0]) return getRecommendationForInput(history[0].symptom)
    return null
  }, [lastSubmittedRaw, history])

  const handleLogout = () => {
    localStorage.removeItem("user")
    navigate("/login", { replace: true })
  }

  const navigateSection = useCallback((id) => {
    setActiveSection(id)
    if (id === "settings" || id === "help") {
      scrollToSection("reports")
      return
    }
    scrollToSection(id)
  }, [])

  const focusReportForm = () => {
    setActiveSection("report")
    scrollToSection("report")
    requestAnimationFrame(() => document.getElementById("symptom-input")?.focus())
  }

  const exportReport = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      history: loadHistory(),
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `tridosha-export-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_50%_18%,#dcfce7_0%,#f0fdf4_40%,#ffffff_88%)]">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-24 top-24 h-80 w-80 rounded-full bg-emerald-200/25 blur-3xl" />
        <div className="absolute right-0 top-0 h-96 w-96 rounded-full bg-lime-200/20 blur-3xl" />
      </div>

      <div className="relative flex min-h-screen flex-col lg:flex-row lg:items-start">
        <div className="hidden shrink-0 lg:sticky lg:top-0 lg:z-30 lg:block lg:h-screen">
          <DashboardSidebar
            activeSection={activeSection}
            onNavigate={navigateSection}
            reportCount={history.length}
            userEmail={user.email || "Guest"}
            onLogout={handleLogout}
          />
        </div>

        <div className="border-b border-emerald-100/60 bg-white/50 px-4 py-3 backdrop-blur-md lg:hidden">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-green-400 to-green-600 text-sm font-bold text-white">
                +
              </span>
              <span className="truncate font-bold text-slate-800">TriDosha AI</span>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="shrink-0 rounded-full border border-emerald-200/80 bg-white/80 px-3 py-1.5 text-xs font-semibold text-emerald-900"
            >
              Logout
            </button>
          </div>
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1 text-xs font-medium">
            {MOBILE_NAV.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => navigateSection(id)}
                className={cn(
                  "shrink-0 rounded-full px-3 py-1.5 transition",
                  activeSection === id ? "bg-emerald-600 text-white" : "bg-white/70 text-gray-600"
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <main className="relative min-w-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-5xl space-y-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-800 sm:text-4xl">Dashboard</h1>
                <p className="mt-1 text-sm text-gray-500">
                  Smart preventive tracking — rules, patterns, and scores on your device.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={focusReportForm}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-700 to-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-900/20 transition hover:brightness-105"
                >
                  <span className="text-lg leading-none">+</span>
                  Add report
                </button>
                <button
                  type="button"
                  onClick={exportReport}
                  className="inline-flex items-center rounded-full border border-emerald-200/80 bg-white/60 px-5 py-2.5 text-sm font-semibold text-emerald-900 shadow-sm backdrop-blur-sm transition hover:bg-white"
                >
                  Export JSON
                </button>
              </div>
            </header>

            <section id="section-dashboard" className="space-y-8">
              <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2">
                <div id="section-report" className="flex h-full min-h-0 min-w-0">
                  <SymptomForm onAnalyze={handleAnalyze} inputId="symptom-input" />
                </div>
                <div className="flex h-full min-h-0 min-w-0">
                  <HistoryBlock history={history} frequentBuckets={frequentBuckets} onAddReport={focusReportForm} />
                </div>
              </div>

              <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2">
                <div id="section-fitness" className="flex h-full min-h-0 min-w-0 flex-col space-y-4">
                  <PatternInsightCards messages={patternMessages} />
                  <PreventiveInsightCard text={preventiveInsight} />
                  <FitnessScoreRing percent={fitnessScore} status={fitnessStatus} />
                </div>
                <div id="section-recommendations" className="flex h-full min-h-0 min-w-0">
                  <RecommendationPanel recommendation={recommendation} />
                </div>
              </div>

              <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2">
                <div className="flex h-full min-h-0 min-w-0">
                  <ProgressGraph history={history} />
                </div>
                <div id="section-reports" className="flex h-full min-h-0 min-w-0">
                  <ReportSection history={history} />
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  )
}

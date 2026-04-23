function ReportSection({ history }) {
  const total = history.length

  const counts = history.reduce((acc, entry) => {
    const key = String(entry.symptom || "").trim().toLowerCase()
    if (!key) return acc
    acc[key] = (acc[key] || 0) + 1
    return acc
  }, {})

  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1])
  const top = sorted[0]

  return (
    <div className="flex h-full w-full min-h-[15rem] flex-col rounded-3xl border border-white/30 bg-white/40 p-6 shadow-sm backdrop-blur-md lg:min-h-0">
      <h2 className="text-xl font-semibold text-slate-800">Summary report</h2>
      <p className="mt-1 text-sm text-gray-600">Quick stats from your saved history.</p>

      <div className="mt-5 grid min-h-0 flex-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-emerald-100/50 bg-emerald-50/70 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">Total logged</p>
          <p className="mt-2 text-3xl font-bold text-slate-800">{total}</p>
          <p className="mt-1 text-sm text-gray-600">Symptom entries in your timeline.</p>
        </div>

        <div className="rounded-xl border border-emerald-100/50 bg-white/80 p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">Most frequent</p>
          {top ? (
            <>
              <p className="mt-2 text-2xl font-semibold capitalize text-slate-800">{top[0]}</p>
              <p className="mt-1 text-sm text-gray-600">Logged {top[1]} time{top[1] === 1 ? "" : "s"}.</p>
            </>
          ) : (
            <p className="mt-3 text-sm text-gray-600">Log symptoms to see patterns here.</p>
          )}
        </div>
      </div>

      <p className="mt-5 text-sm leading-relaxed text-gray-600">
        {total === 0
          ? "Start by logging a symptom. Consistent tracking helps surface repeat signals early."
          : top
            ? `Your most repeated signal is “${top[0]}”. Consider immunity-friendly routines, steady sleep, and warm nourishing meals when it shows up often.`
            : "Keep logging symptoms to strengthen your preventive picture over time."}
      </p>
    </div>
  )
}

export default ReportSection

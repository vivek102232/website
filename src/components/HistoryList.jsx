function formatEntryDate(isoString) {
  try {
    const d = new Date(isoString)
    if (Number.isNaN(d.getTime())) return isoString
    return d.toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    })
  } catch {
    return isoString
  }
}

function HistoryList({ history }) {
  return (
    <div className="rounded-2xl border border-emerald-100/60 bg-white/70 p-6 shadow-lg backdrop-blur-md">
      <h2 className="text-xl font-semibold text-slate-800">Health history</h2>
      <p className="mt-1 text-sm text-gray-600">Latest entries first.</p>

      {history.length === 0 ? (
        <p className="mt-4 text-gray-600">No symptom entries yet.</p>
      ) : (
        <ul className="mt-4 max-h-80 space-y-3 overflow-y-auto pr-1">
          {history.map((item, index) => (
            <li
              key={`${item.date}-${index}`}
              className="flex items-center justify-between rounded-xl border border-emerald-100/50 bg-white/60 px-4 py-3 shadow-sm transition hover:border-emerald-200/80 hover:shadow-md"
            >
              <div>
                <p className="font-medium capitalize text-slate-800">{item.symptom}</p>
                <p className="text-xs text-gray-600">{formatEntryDate(item.date)}</p>
              </div>
              <span className="rounded-full bg-gradient-to-r from-green-400 to-green-600 px-3 py-1 text-xs font-semibold text-white shadow-sm">
                Logged
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default HistoryList

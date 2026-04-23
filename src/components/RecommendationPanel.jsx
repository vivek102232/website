import { useEffect, useState } from "react"

function RecommendationPanel({ recommendation }) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!recommendation) {
      setVisible(false)
      return
    }
    setVisible(false)
    const id = requestAnimationFrame(() => setVisible(true))
    return () => cancelAnimationFrame(id)
  }, [recommendation])

  if (!recommendation) {
    return (
      <div className="flex h-full w-full min-h-[15rem] flex-col rounded-3xl border border-white/30 bg-white/40 p-6 shadow-sm backdrop-blur-md lg:min-h-0">
        <h2 className="text-xl font-semibold text-slate-800">Recommendations</h2>
        <p className="mt-2 flex-1 text-base leading-relaxed text-gray-600">
          Save a report on the left to see rule-based remedies, diet, and precautions tailored to your input.
        </p>
      </div>
    )
  }

  const isGeneral = recommendation.type === "general"

  return (
    <div
      className={`flex h-full w-full min-h-[15rem] flex-col rounded-3xl border border-white/30 bg-white/40 p-6 shadow-sm backdrop-blur-md transition-all duration-500 lg:min-h-0 ${
        visible ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0"
      }`}
    >
      <h2 className="text-xl font-semibold text-slate-800">Recommendations</h2>
      <p className="mt-1 text-sm leading-snug text-gray-600">
        Based on <span className="font-semibold text-slate-800">{recommendation.displayLabel}</span>
        {isGeneral ? <span className="text-gray-500"> (general match)</span> : null}
      </p>

      {isGeneral && recommendation.generalMessage ? (
        <p className="mt-3 rounded-xl border border-amber-200/70 bg-amber-50/90 px-3 py-2.5 text-sm font-medium leading-snug text-amber-950">
          {recommendation.generalMessage}
        </p>
      ) : null}

      <div className="mt-5 flex flex-col gap-3">
        <SectionBlock icon="✅" title="Remedies" items={recommendation.remedies} />
        <SectionBlock icon="🥗" title="Diet" items={recommendation.diet} />
        <SectionBlock icon="⚠️" title="Precautions" items={recommendation.precautions} />
      </div>
    </div>
  )
}

function SectionBlock({ icon, title, items }) {
  return (
    <div className="rounded-xl border border-emerald-100/50 bg-emerald-50/80 p-4 shadow-sm">
      <p className="text-sm font-semibold text-emerald-900">
        <span className="mr-1.5" aria-hidden>
          {icon}
        </span>
        {title}
      </p>
      <ul className="mt-3 space-y-2 text-sm leading-relaxed text-gray-600">
        {items.map((item) => (
          <li key={item} className="flex gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-emerald-500" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default RecommendationPanel

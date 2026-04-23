import { useState } from "react"

function SymptomForm({ onAnalyze, inputId = "symptom-input" }) {
  const [symptom, setSymptom] = useState("")

  const handleSubmit = (event) => {
    event.preventDefault()
    const trimmed = symptom.trim()
    if (!trimmed) return
    onAnalyze(trimmed)
    setSymptom("")
  }

  return (
    <div className="flex h-full w-full min-h-[15rem] flex-col rounded-3xl border border-white/30 bg-white/40 p-6 shadow-sm backdrop-blur-md transition-shadow hover:shadow-md lg:min-h-0">
      <h2 className="text-xl font-semibold text-slate-800">Add report</h2>
      <p className="mt-1 text-sm text-gray-600">
        Describe how you feel. We will suggest remedies, diet, and precautions.
      </p>

      <form className="mt-5 flex min-h-0 flex-1 flex-col gap-4" onSubmit={handleSubmit}>
        <textarea
          id={inputId}
          value={symptom}
          onChange={(event) => setSymptom(event.target.value)}
          placeholder="e.g. cold, cough, fatigue…"
          autoComplete="off"
          rows={5}
          className="min-h-[11rem] w-full flex-1 resize-y rounded-xl border border-emerald-100/80 bg-white/80 px-4 py-4 text-base leading-relaxed text-slate-800 shadow-sm outline-none ring-emerald-100 transition placeholder:text-slate-400 focus:border-emerald-400 focus:ring-2 lg:min-h-[12rem]"
        />
        <button
          type="submit"
          className="mt-auto w-full shrink-0 rounded-xl bg-gradient-to-r from-green-400 to-green-600 px-4 py-3.5 text-base font-semibold text-white shadow-md shadow-emerald-600/25 transition hover:brightness-105 active:scale-[0.99]"
        >
          Save report
        </button>
      </form>
    </div>
  )
}

export default SymptomForm

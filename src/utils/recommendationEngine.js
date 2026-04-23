/**
 * Rule-based preventive health logic for TriDosha AI (no backend / no ML).
 */

export const HISTORY_KEY = "tridosha_history"

export const RECOMMENDATION_DATA = {
  cold: {
    remedies: ["Warm water", "Ginger kadha", "Steam inhalation"],
    diet: ["Light soups", "Turmeric", "Avoid cold food"],
    precautions: ["Keep warm", "Early sleep"],
  },
  fever: {
    remedies: ["Tulsi tea", "Rest"],
    diet: ["Khichdi", "Fluids"],
    precautions: ["Stay hydrated"],
  },
  fatigue: {
    remedies: ["Ashwagandha", "Rest"],
    diet: ["Protein-rich food"],
    precautions: ["Avoid overwork"],
  },
}

const SYNONYM_GROUPS = [
  {
    canonical: "cold",
    patterns: [
      "cold",
      "cough",
      "runny nose",
      "runny",
      "sneeze",
      "sneezing",
      "congestion",
      "stuffy nose",
      "stuffy",
      "sore throat",
      "chill",
      "chills",
      "flu-like",
      "sniffle",
    ],
  },
  {
    canonical: "fever",
    patterns: ["fever", "temperature", "high temp", "burning up", "febrile", "hot and cold"],
  },
  {
    canonical: "fatigue",
    patterns: ["fatigue", "tired", "tiredness", "exhausted", "exhaustion", "weakness", "low energy", "no energy", "drowsy"],
  },
]

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

function textMatchesPattern(s, p) {
  if (s === p) return true
  if (p.includes(" ")) return s.includes(p)
  return new RegExp(`\\b${escapeRegex(p)}\\b`, "i").test(s)
}

export function normalizeInput(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
}

export function resolveCanonicalSymptom(raw) {
  const s = normalizeInput(raw)
  if (!s) return null
  if (RECOMMENDATION_DATA[s]) return s
  const sortedGroups = [...SYNONYM_GROUPS].sort((a, b) => {
    const maxA = Math.max(...a.patterns.map((p) => p.length))
    const maxB = Math.max(...b.patterns.map((p) => p.length))
    return maxB - maxA
  })
  for (const group of sortedGroups) {
    const patterns = [...group.patterns].sort((a, b) => b.length - a.length)
    for (const p of patterns) {
      if (textMatchesPattern(s, p)) return group.canonical
    }
  }
  return null
}

export function symptomForStorage(rawInput) {
  const trimmed = String(rawInput || "").trim()
  if (!trimmed) return ""
  return resolveCanonicalSymptom(trimmed) || normalizeInput(trimmed)
}

export function getRecommendationForInput(rawInput) {
  const trimmed = String(rawInput || "").trim()
  if (!trimmed) return null

  const canonical = resolveCanonicalSymptom(trimmed)
  if (canonical && RECOMMENDATION_DATA[canonical]) {
    const data = RECOMMENDATION_DATA[canonical]
    return {
      type: "known",
      canonical,
      displayLabel: trimmed,
      remedies: data.remedies,
      diet: data.diet,
      precautions: data.precautions,
    }
  }

  return {
    type: "general",
    canonical: null,
    displayLabel: trimmed,
    remedies: ["Stay hydrated", "Gentle movement", "Fresh warm meals"],
    diet: ["Balanced meals", "Warm fluids", "Whole foods"],
    precautions: ["Rest well", "Monitor changes", "Seek care if symptoms worsen"],
    generalMessage: "General wellness advice: stay hydrated, eat warm food, rest well.",
  }
}

function bucketKeyForEntry(symptom) {
  return resolveCanonicalSymptom(symptom) || normalizeInput(symptom) || ""
}

export function countSymptomsByBucket(history) {
  return history.reduce((acc, entry) => {
    const key = bucketKeyForEntry(entry.symptom)
    if (!key) return acc
    acc[key] = (acc[key] || 0) + 1
    return acc
  }, {})
}

export function getFrequentBuckets(history, threshold = 3) {
  const counts = countSymptomsByBucket(history)
  return Object.entries(counts)
    .filter(([, n]) => n >= threshold)
    .map(([key]) => key)
}

export function getPatternMessages(history, threshold = 3) {
  return getFrequentBuckets(history, threshold).map((key) => ({
    key,
    message: `Frequent ${key} detected – improve immunity`,
  }))
}

export function getPreventiveInsight(history) {
  const frequent = getFrequentBuckets(history, 3)
  if (frequent.includes("cold"))
    return "Your immunity may be low. Focus on warm diet and routine."
  if (frequent.includes("fatigue"))
    return "Your body indicates rest deficiency. Improve sleep cycle."
  if (frequent.includes("fever"))
    return "Repeated fever signals need hydration, rest, and medical follow-up if symptoms persist."
  if (frequent.length)
    return `Repeated ${frequent.join(", ")} patterns — strengthen prevention and daily routine.`
  return null
}

export function computeFitnessScore(history) {
  let score = 100
  score -= history.length * 5

  const counts = countSymptomsByBucket(history)
  for (const n of Object.values(counts)) {
    if (n >= 3) score -= 15
  }

  if (history.length > 0) {
    const last = new Date(history[0].date).getTime()
    const daysSince = (Date.now() - last) / 86400000
    if (daysSince >= 2) score += 5
  }

  return Math.max(0, Math.min(100, Math.round(score)))
}

export function fitnessStatusLabel(score) {
  if (score >= 80) return { label: "Good", tone: "emerald" }
  if (score >= 50) return { label: "Moderate", tone: "amber" }
  return { label: "Needs Attention", tone: "rose" }
}

export function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((item) => item && typeof item.symptom === "string" && typeof item.date === "string")
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  } catch {
    return []
  }
}

export function saveHistory(entries) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(entries))
}

export function isHistoryEntryFlagged(entry, frequentBuckets) {
  const key = bucketKeyForEntry(entry.symptom)
  return Boolean(key && frequentBuckets.includes(key))
}
